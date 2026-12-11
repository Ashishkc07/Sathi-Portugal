import React, { useState } from 'react';
import { Check, Pencil, ShoppingBasket, Trash2, X } from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type { AdminTranslationBlock } from '../../i18n/adminTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  SUPERMARKET_IDS,
  type SupermarketId,
  type SupermarketProduct,
} from '../../types';

interface PriceReviewSectionProps {
  products: SupermarketProduct[];
  loading: boolean;
  t: TranslationDictionary;
  at: AdminTranslationBlock;
}

export function isCommunityPendingProduct(product: SupermarketProduct): boolean {
  if (product.priceReviewStatus === 'pending') return true;
  if (product.priceReviewStatus === 'verified') return false;
  return !product.isSample || product.lastUpdatedBy !== 'system_seed';
}

export function PriceReviewSection({
  products,
  loading,
  t,
  at,
}: PriceReviewSectionProps) {
  const [filterMode, setFilterMode] = useState<'community' | 'all'>('community');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrices, setEditPrices] = useState<Record<SupermarketId, string>>({
    Continente: '0',
    'Pingo Doce': '0',
    Lidl: '0',
    Aldi: '0',
    Auchan: '0',
  });
  const [editPromos, setEditPromos] = useState<Set<SupermarketId>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filtered =
    filterMode === 'community'
      ? products.filter(isCommunityPendingProduct)
      : products;

  const startEditing = (product: SupermarketProduct) => {
    setEditingId(product.id);
    setEditPrices({
      Continente: String(product.prices.Continente ?? 0),
      'Pingo Doce': String(product.prices['Pingo Doce'] ?? 0),
      Lidl: String(product.prices.Lidl ?? 0),
      Aldi: String(product.prices.Aldi ?? 0),
      Auchan: String(product.prices.Auchan ?? 0),
    });
    setEditPromos(new Set(product.promoStores || []));
    setErrorMsg('');
    setFeedback('');
  };

  const handleVerifyEntry = async (product: SupermarketProduct) => {
    setBusyId(product.id);
    setFeedback('');
    setErrorMsg('');
    try {
      await updateDoc(doc(db, 'supermarket_products', product.id), {
        priceReviewStatus: 'verified',
        updatedAt: serverTimestamp(),
      });
      setFeedback(at.priceReview.verifiedSuccess);
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `supermarket_products/${product.id}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSavePrices = async (product: SupermarketProduct) => {
    setErrorMsg('');
    setFeedback('');
    const parsedPrices = {} as Record<SupermarketId, number>;
    for (const store of SUPERMARKET_IDS) {
      const val = Math.round(Number(editPrices[store]) * 100) / 100;
      if (Number.isNaN(val) || val < 0.05 || val > 500) {
        setErrorMsg(`Invalid price for ${store} (must be between €0.05 and €500).`);
        return;
      }
      parsedPrices[store] = val;
    }

    setBusyId(product.id);
    try {
      await updateDoc(doc(db, 'supermarket_products', product.id), {
        prices: parsedPrices,
        promoStores: Array.from(editPromos),
        priceReviewStatus: 'verified',
        updatedAt: serverTimestamp(),
      });
      setEditingId(null);
      setFeedback(at.priceReview.savedSuccess);
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `supermarket_products/${product.id}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteEntry = async (product: SupermarketProduct) => {
    setBusyId(product.id);
    setFeedback('');
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'supermarket_products', product.id));
      if (editingId === product.id) setEditingId(null);
      setFeedback(at.priceReview.deletedSuccess);
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `supermarket_products/${product.id}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const togglePromoStore = (store: SupermarketId) => {
    setEditPromos((prev) => {
      const next = new Set(prev);
      if (next.has(store)) {
        next.delete(store);
      } else {
        next.add(store);
      }
      return next;
    });
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShoppingBasket className="w-5 h-5 text-[#0F2342] shrink-0" />
            <span>{at.priceReview.title}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {at.priceReview.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterMode('community')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              filterMode === 'community'
                ? 'bg-white text-[#0F2342] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {at.priceReview.filterCommunity}
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              filterMode === 'all'
                ? 'bg-white text-[#0F2342] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {at.priceReview.filterAll}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-emerald-900">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-rose-900">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500 py-4">{t.common.loading}</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-500 py-4">
          {filterMode === 'community'
            ? at.priceReview.emptyCommunity
            : at.priceReview.emptyAll}
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {filtered.map((product) => {
            const isEditing = editingId === product.id;
            const needsReview = isCommunityPendingProduct(product);
            const statusText = needsReview
              ? at.priceReview.needsReviewTag
              : product.priceReviewStatus === 'verified'
              ? at.priceReview.verifiedTag
              : at.priceReview.sampleTag;
            const isBusy = busyId === product.id;

            return (
              <article key={product.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={
                          needsReview
                            ? 'font-semibold text-amber-700'
                            : product.priceReviewStatus === 'verified'
                            ? 'font-semibold text-emerald-700'
                            : 'font-semibold text-slate-600'
                        }
                      >
                        {statusText}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.packageSize}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                      {product.namePt} ({product.nameEn})
                    </h3>

                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span>{product.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {at.priceReview.updatedByLabel}:{' '}
                        <span className="font-mono-tabular text-slate-800">
                          {product.lastUpdatedBy}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {needsReview && !isEditing && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleVerifyEntry(product)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>{at.priceReview.verifyBtn}</span>
                      </button>
                    )}

                    {!isEditing && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEditing(product)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5 shrink-0" />
                        <span>{at.priceReview.editBtn}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDeleteEntry(product)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-rose-700 text-xs font-semibold hover:bg-rose-50 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{at.priceReview.deleteBtn}</span>
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      {SUPERMARKET_IDS.map((store) => (
                        <div key={store} className="space-y-1.5">
                          <label className="block text-[11px] font-semibold text-slate-700">
                            {store} (€)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0.05"
                            max="500"
                            value={editPrices[store]}
                            onChange={(e) =>
                              setEditPrices((prev) => ({
                                ...prev,
                                [store]: e.target.value,
                              }))
                            }
                            className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-mono-tabular"
                          />
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editPromos.has(store)}
                              onChange={() => togglePromoStore(store)}
                              className="w-3.5 h-3.5 rounded border-slate-300"
                            />
                            <span>{at.priceReview.promoLabel}</span>
                          </label>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleSavePrices(product)}
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2342] text-white text-xs font-semibold hover:bg-[#16315C] disabled:opacity-50"
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{at.priceReview.savePricesBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
                      >
                        <X className="w-4 h-4 shrink-0" />
                        <span>{t.common.cancel}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {SUPERMARKET_IDS.map((store) => {
                      const val = product.prices[store];
                      const isPromo = product.promoStores?.includes(store);
                      return (
                        <div
                          key={store}
                          className="rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 bg-slate-50/50"
                        >
                          <span className="text-slate-600 truncate">
                            {store}
                          </span>
                          <span className="font-mono-tabular font-bold text-slate-900 shrink-0">
                            €{Number(val ?? 0).toFixed(2)}
                            {isPromo ? '*' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
