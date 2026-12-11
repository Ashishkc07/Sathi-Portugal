import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, Upload, X } from 'lucide-react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { PricesTranslationBlock } from '../../i18n/pricesTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  SUPERMARKET_IDS,
  type SupermarketId,
  type SupermarketProduct,
} from '../../types';
import { ensureSampleProductsInFirestore } from './sampleProducts';

interface ParsedPriceRow {
  productId: string;
  storeName: SupermarketId;
  priceEur: number;
  isPromotion: boolean;
}

interface BulkPriceImportModalProps {
  products: SupermarketProduct[];
  hasFirestoreData: boolean;
  onClose: () => void;
  onImported: (message: string) => Promise<void>;
  t: TranslationDictionary;
  pt: PricesTranslationBlock;
}

const SAMPLE_CSV_TEMPLATE = `productId,storeName,priceEur,isPromotion
sample_prod_arroz_carolino,Lidl,1.29,true
sample_prod_leite_mimosa,Continente,0.84,true
sample_prod_azeite_gallo,Auchan,6.79,true
sample_prod_peito_frango,Pingo Doce,5.69,true`;

function normalizeStore(raw: string): SupermarketId | null {
  const s = raw.trim().toLowerCase();
  if (s === 'continente') return 'Continente';
  if (s === 'pingo doce') return 'Pingo Doce';
  if (s === 'lidl') return 'Lidl';
  if (s === 'aldi') return 'Aldi';
  if (s === 'auchan') return 'Auchan';
  return null;
}

function parseFeedInput(
  rawText: string,
  products: SupermarketProduct[]
): ParsedPriceRow[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  const validIds = new Set(products.map((p) => p.id));

  const resolveId = (candidate: string): string | null => {
    const clean = candidate.trim();
    if (validIds.has(clean)) return clean;
    const byName = products.find(
      (p) =>
        p.namePt.toLowerCase() === clean.toLowerCase() ||
        p.nameEn.toLowerCase() === clean.toLowerCase()
    );
    return byName ? byName.id : null;
  };

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsedJson = JSON.parse(trimmed);
      const arr = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
      const results: ParsedPriceRow[] = [];
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pid = resolveId(String(item.productId || item.productName || ''));
        const store = normalizeStore(String(item.storeName || ''));
        const price = Math.round(Number(item.priceEur) * 100) / 100;
        if (
          pid &&
          store &&
          !Number.isNaN(price) &&
          price >= 0.05 &&
          price <= 500
        ) {
          results.push({
            productId: pid,
            storeName: store,
            priceEur: price,
            isPromotion: Boolean(item.isPromotion),
          });
        }
      }
      return results;
    } catch {
      return [];
    }
  }

  // CSV lines
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const rows: ParsedPriceRow[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (i === 0 && cols[0]?.toLowerCase().includes('product')) continue;
    if (cols.length < 3) continue;

    const pid = resolveId(cols[0]);
    const store = normalizeStore(cols[1]);
    const price = Math.round(Number(cols[2]) * 100) / 100;
    const promo =
      cols[3]?.toLowerCase() === 'true' || cols[3] === '1';

    if (
      pid &&
      store &&
      !Number.isNaN(price) &&
      price >= 0.05 &&
      price <= 500
    ) {
      rows.push({
        productId: pid,
        storeName: store,
        priceEur: price,
        isPromotion: promo,
      });
    }
  }
  return rows;
}

export function BulkPriceImportModal({
  products,
  hasFirestoreData,
  onClose,
  onImported,
  t,
  pt,
}: BulkPriceImportModalProps) {
  const { user, isAdmin } = useAuth();
  const [rawFeed, setRawFeed] = useState('');
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const parsedRows = useMemo(
    () => parseFeedInput(rawFeed, products),
    [rawFeed, products]
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setRawFeed(text);
      setErrorMsg('');
    } catch {
      setErrorMsg('Unable to read the uploaded file.');
    }
  };

  const handleBatchApply = async () => {
    if (!user || !isAdmin) return;
    if (parsedRows.length === 0) {
      setErrorMsg(pt.bulkImport.invalidInputMsg);
      return;
    }

    setImporting(true);
    setErrorMsg('');

    try {
      if (!hasFirestoreData) {
        await ensureSampleProductsInFirestore();
      }

      // Group row updates by productId so each doc receives one clean merged write
      const grouped = new Map<
        string,
        {
          prices: Record<SupermarketId, number>;
          promoSet: Set<SupermarketId>;
        }
      >();

      for (const row of parsedRows) {
        const base = products.find((p) => p.id === row.productId);
        if (!base) continue;
        if (!grouped.has(row.productId)) {
          grouped.set(row.productId, {
            prices: { ...base.prices },
            promoSet: new Set(base.promoStores),
          });
        }
        const entry = grouped.get(row.productId)!;
        entry.prices[row.storeName] = row.priceEur;
        if (row.isPromotion) {
          entry.promoSet.add(row.storeName);
        } else {
          entry.promoSet.delete(row.storeName);
        }
      }

      const batch = writeBatch(db);
      for (const [productId, data] of grouped.entries()) {
        const ref = doc(db, 'supermarket_products', productId);
        batch.update(ref, {
          prices: data.prices,
          promoStores: Array.from(data.promoSet).filter((s) =>
            SUPERMARKET_IDS.includes(s)
          ),
          lastUpdatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await onImported(pt.bulkImport.successMsg(parsedRows.length));
      onClose();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        'supermarket_products'
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-import-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3
              id="bulk-import-title"
              className="text-lg font-bold text-slate-900 flex items-center gap-2"
            >
              <FileSpreadsheet className="w-5 h-5 text-[#0F2342] shrink-0" />
              <span>{pt.bulkImport.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {pt.bulkImport.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setRawFeed(SAMPLE_CSV_TEMPLATE);
              setErrorMsg('');
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            {pt.bulkImport.loadTemplateBtn}
          </button>

          <label className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 cursor-pointer hover:bg-slate-50">
            <Upload className="w-3.5 h-3.5 text-[#0F2342]" />
            <span>{pt.bulkImport.uploadFileLabel}</span>
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={(e) => void handleFileUpload(e)}
              className="sr-only"
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {pt.bulkImport.pasteLabel}
          </label>
          <textarea
            rows={6}
            value={rawFeed}
            onChange={(e) => setRawFeed(e.target.value)}
            placeholder={pt.bulkImport.pastePlaceholder}
            className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
          />
        </div>

        <div className="text-xs font-semibold text-[#0F2342]">
          {pt.bulkImport.previewCount(parsedRows.length)}
        </div>

        {errorMsg && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            {errorMsg}
          </p>
        )}

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[46px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            disabled={importing || parsedRows.length === 0}
            onClick={() => void handleBatchApply()}
            className="flex-1 min-h-[46px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
          >
            {importing ? t.common.submitting : pt.bulkImport.applyBatchBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
