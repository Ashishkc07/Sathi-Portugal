import React, { useState } from 'react';
import { Award, Camera, Check, Sparkles, X } from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  increment,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { PricesTranslationBlock } from '../../i18n/pricesTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  GROCERY_CATEGORIES,
  SUPERMARKET_IDS,
  type GroceryCategory,
  type ScannedPriceTag,
  type SupermarketId,
  type SupermarketProduct,
  type TabId,
} from '../../types';
import { ensureSampleProductsInFirestore } from './sampleProducts';

interface SnapPriceTagModalProps {
  products: SupermarketProduct[];
  hasFirestoreData: boolean;
  onClose: () => void;
  onUpdated: (message: string) => Promise<void>;
  onNavigate: (tab: TabId) => void;
  t: TranslationDictionary;
  pt: PricesTranslationBlock;
}

async function prepareImagePayload(file: File): Promise<{
  imageBase64: string;
  mimeType: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        resolve({ imageBase64: dataUrl, mimeType: 'image/jpeg' });
      };
      img.onerror = () => reject(new Error('Could not read uploaded photo.'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Could not load uploaded file.'));
    reader.readAsDataURL(file);
  });
}

function findBestMatchingProductId(
  scanned: ScannedPriceTag,
  products: SupermarketProduct[]
): string {
  const targetTokens = `${scanned.productName} ${scanned.brand}`
    .toLowerCase()
    .split(/[^a-z0-9çãõáéíóúâêô]+/)
    .filter((tok) => tok.length >= 3);

  let bestId = products[0]?.id ?? '';
  let bestScore = -1;

  for (const prod of products) {
    const haystack = `${prod.namePt} ${prod.nameEn} ${prod.brand}`.toLowerCase();
    let score = 0;
    for (const tok of targetTokens) {
      if (haystack.includes(tok)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = prod.id;
    }
  }
  return bestId;
}

export function SnapPriceTagModal({
  products,
  hasFirestoreData,
  onClose,
  onUpdated,
  onNavigate,
  t,
  pt,
}: SnapPriceTagModalProps) {
  const { user } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  // Editable extracted state
  const [extracted, setExtracted] = useState<ScannedPriceTag | null>(null);
  const [matchMode, setMatchMode] = useState<'existing' | 'new'>('existing');
  const [selectedProductId, setSelectedProductId] = useState(
    products[0]?.id ?? ''
  );
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [packageSize, setPackageSize] = useState('');
  const [category, setCategory] = useState<GroceryCategory>('Rice & Grains');
  const [storeName, setStoreName] = useState<SupermarketId>('Continente');
  const [priceEur, setPriceEur] = useState('1.49');
  const [unitPrice, setUnitPrice] = useState('');
  const [isPromotion, setIsPromotion] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanError('');
    setSubmitError('');
    setScanning(true);

    try {
      const { imageBase64, mimeType } = await prepareImagePayload(file);
      setPreviewUrl(imageBase64);

      const response = await fetch('/api/gemini/scan-price-tag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType }),
      });

      const data = (await response.json()) as ScannedPriceTag & {
        error?: string;
      };

      if (!response.ok) {
        setScanError(
          data.error ||
            'Unable to read price tag automatically. Please try another photo.'
        );
        setScanning(false);
        return;
      }

      setExtracted(data);
      setProductName(data.productName);
      setBrand(data.brand);
      setPackageSize(data.packageSize);
      setStoreName(data.storeName);
      setPriceEur(String(data.priceEur));
      setUnitPrice(data.unitPrice);
      setIsPromotion(data.isPromotion);

      const matchedId = findBestMatchingProductId(data, products);
      if (matchedId) {
        setSelectedProductId(matchedId);
        setMatchMode('existing');
      } else {
        setMatchMode('new');
      }
    } catch (err) {
      setScanError(
        err instanceof Error
          ? err.message
          : 'Network error while analyzing price tag.'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleConfirmUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!user || !user.emailVerified) {
      setSubmitError(t.common.signInRequired);
      return;
    }

    const numericPrice = Math.round(Number(priceEur) * 100) / 100;
    if (
      Number.isNaN(numericPrice) ||
      numericPrice < 0.05 ||
      numericPrice > 500
    ) {
      setSubmitError('Enter a valid Euro price between €0.05 and €500.00.');
      return;
    }

    setSubmitting(true);
    try {
      if (!hasFirestoreData) {
        await ensureSampleProductsInFirestore();
      }

      if (matchMode === 'existing' && selectedProductId) {
        const target = products.find((p) => p.id === selectedProductId);
        if (!target) {
          throw new Error('Selected product not found.');
        }
        const nextPrices = {
          ...target.prices,
          [storeName]: numericPrice,
        };
        const promoSet = new Set(target.promoStores);
        if (isPromotion) {
          promoSet.add(storeName);
        } else {
          promoSet.delete(storeName);
        }

        await updateDoc(doc(db, 'supermarket_products', target.id), {
          prices: nextPrices,
          promoStores: Array.from(promoSet).slice(0, 5),
          lastUpdatedBy: user.uid,
          priceReviewStatus: 'pending',
          updatedAt: serverTimestamp(),
        });
      } else {
        const cleanName = productName.trim().slice(0, 100) || 'Grocery Item';
        const cleanBrand = brand.trim().slice(0, 60) || 'Store Brand';
        const cleanPkg = packageSize.trim().slice(0, 40) || '1 un';

        await addDoc(collection(db, 'supermarket_products'), {
          namePt: cleanName,
          nameEn: cleanName,
          nameNe: cleanName,
          brand: cleanBrand,
          packageSize: cleanPkg,
          unitQuantity: 1,
          unitMeasure: 'un',
          category,
          prices: {
            Continente: numericPrice,
            'Pingo Doce': numericPrice,
            Lidl: numericPrice,
            Aldi: numericPrice,
            Auchan: numericPrice,
            [storeName]: numericPrice,
          },
          promoStores: isPromotion ? [storeName] : [],
          lastUpdatedBy: user.uid,
          priceReviewStatus: 'pending',
          isSample: false,
          updatedAt: serverTimestamp(),
        });
      }

      // Award Community Price Contributor badge on user profile
      await updateDoc(doc(db, 'users', user.uid), {
        isPriceContributor: true,
        priceContributionsCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      await onUpdated(pt.scanner.successMsg);
      onClose();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        'supermarket_products'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="snap-price-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3
              id="snap-price-title"
              className="text-lg font-bold text-slate-900 flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
              <span>{pt.scanner.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {pt.scanner.subtitle}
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

        {/* Camera / Upload Trigger */}
        <label className="w-full min-h-[52px] rounded-2xl border-2 border-dashed border-[#0F2342]/40 bg-slate-50 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-semibold text-[#0F2342] transition-colors">
          <Camera className="w-5 h-5 shrink-0" />
          <span>
            {scanning
              ? pt.scanner.analyzingLabel
              : pt.scanner.uploadOrSnapBtn}
          </span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            disabled={scanning}
            onChange={(e) => void handleFileSelected(e)}
            className="sr-only"
          />
        </label>

        {previewUrl && (
          <div className="rounded-xl overflow-hidden border border-slate-200 max-h-40 bg-slate-100">
            <img
              src={previewUrl}
              alt="Scanned shelf tag preview"
              referrerPolicy="no-referrer"
              className="w-full h-40 object-contain"
            />
          </div>
        )}

        {scanError && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs sm:text-sm text-red-800">
            {scanError}
          </div>
        )}

        {/* Confirmation Form once Gemini extracts tag details */}
        {extracted && (
          <form
            onSubmit={handleConfirmUpdate}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">
                {pt.scanner.reviewTitle}
              </h4>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                <Award className="w-3 h-3 shrink-0" />
                <span>{pt.contributorBadge}</span>
              </span>
            </div>

            {!user || !user.emailVerified ? (
              <div className="space-y-2.5">
                <p className="text-xs sm:text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  {t.common.signInRequired}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('profile');
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold"
                >
                  {t.common.goToProfile}
                </button>
              </div>
            ) : (
              <>
                {/* Apply mode */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-white border border-slate-200 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setMatchMode('existing')}
                    className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                      matchMode === 'existing'
                        ? 'bg-[#0F2342] text-white'
                        : 'text-slate-700'
                    }`}
                  >
                    {pt.scanner.matchExistingOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMatchMode('new')}
                    className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                      matchMode === 'new'
                        ? 'bg-[#0F2342] text-white'
                        : 'text-slate-700'
                    }`}
                  >
                    {pt.scanner.createNewOption}
                  </button>
                </div>

                {matchMode === 'existing' ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {pt.scanner.selectProductLabel}
                    </label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.namePt} ({p.brand} · {p.packageSize})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {pt.scanner.productNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {pt.scanner.brandLabel}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {pt.scanner.packageSizeLabel}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={packageSize}
                        onChange={(e) => setPackageSize(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {pt.scanner.categoryLabel}
                      </label>
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as GroceryCategory)
                        }
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      >
                        {GROCERY_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {pt.categories[cat]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {pt.scanner.storeLabel}
                    </label>
                    <select
                      value={storeName}
                      onChange={(e) =>
                        setStoreName(e.target.value as SupermarketId)
                      }
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      {SUPERMARKET_IDS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {pt.scanner.priceEurLabel}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.05"
                      max="500"
                      required
                      value={priceEur}
                      onChange={(e) => setPriceEur(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {pt.scanner.unitPriceLabel}
                    </label>
                    <input
                      type="text"
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs sm:text-sm font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={isPromotion}
                    onChange={(e) => setIsPromotion(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#0F2342]"
                  />
                  <span>{pt.scanner.promotionCheckbox}</span>
                </label>

                {submitError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {submitting
                      ? t.common.submitting
                      : pt.scanner.submitUpdateBtn}
                  </span>
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
