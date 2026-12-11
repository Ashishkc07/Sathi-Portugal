import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Camera,
  FileSpreadsheet,
  Search,
  ShoppingBasket,
  Tag,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { PRICES_TRANSLATIONS } from '../i18n/pricesTranslations';
import type { TranslationDictionary } from '../i18n/translations';
import {
  GROCERY_CATEGORIES,
  SUPERMARKET_IDS,
  type GroceryCategory,
  type LanguageCode,
  type ShoppingBasketItem,
  type SupermarketId,
  type SupermarketProduct,
  type TabId,
} from '../types';
import {
  SAMPLE_SUPERMARKET_PRODUCTS,
  ensureSampleProductsInFirestore,
  getLowestPriceStore,
} from './prices/sampleProducts';
import { ProductComparisonCard } from './prices/ProductComparisonCard';
import { SmartBasketOptimizer } from './prices/SmartBasketOptimizer';
import { SnapPriceTagModal } from './prices/SnapPriceTagModal';
import { BulkPriceImportModal } from './prices/BulkPriceImportModal';

const STORE_DOT_COLORS: Record<SupermarketId, string> = {
  Continente: 'bg-red-600',
  'Pingo Doce': 'bg-emerald-600',
  Lidl: 'bg-[#0F2342]',
  Aldi: 'bg-sky-700',
  Auchan: 'bg-rose-700',
};

interface PricesTabProps {
  language: LanguageCode;
  t: TranslationDictionary;
  onNavigate: (tab: TabId) => void;
}

export function PricesTab({ language, t, onNavigate }: PricesTabProps) {
  const { user, authReady, profile, isAdmin } = useAuth();
  const pt = PRICES_TRANSLATIONS[language];

  const [subTab, setSubTab] = useState<'browse' | 'basket'>('browse');
  const [products, setProducts] = useState<SupermarketProduct[]>([]);
  const [hasFirestoreData, setHasFirestoreData] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [syncingSamples, setSyncingSamples] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | GroceryCategory>('All');
  const [storeFilter, setStoreFilter] = useState<'All' | SupermarketId>('All');
  const [dealsOnly, setDealsOnly] = useState(false);

  // Smart Basket state (productId -> qty)
  const [basket, setBasket] = useState<Record<string, number>>({});

  // Modals & notifications
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const loadProducts = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'supermarket_products'),
        orderBy('namePt', 'asc'),
        limit(60)
      );
      const snap = await getDocs(q);
      const docs = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SupermarketProduct, 'id'>),
      }));
      setProducts(docs);
      setHasFirestoreData(docs.length > 0);
    } catch (error) {
      console.warn('Supermarket products read issue:', error);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  // Real-time Smart Basket listener when authenticated
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'shoppingBasket'),
      limit(60)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const next: Record<string, number> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as ShoppingBasketItem;
          if (data.quantity > 0) {
            next[d.id] = data.quantity;
          }
        });
        setBasket(next);
      },
      (error) => {
        handleFirestoreError(
          error,
          OperationType.LIST,
          `users/${user.uid}/shoppingBasket`
        );
      }
    );
    return unsub;
  }, [authReady, user]);

  const handleSyncSamples = async () => {
    if (!user || !user.emailVerified || syncingSamples) return;
    setSyncingSamples(true);
    try {
      await ensureSampleProductsInFirestore();
      await loadProducts();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'supermarket_products');
    } finally {
      setSyncingSamples(false);
    }
  };

  const persistBasketQuantity = async (productId: string, nextQty: number) => {
    if (!user || !user.emailVerified) return;
    const itemRef = doc(db, 'users', user.uid, 'shoppingBasket', productId);
    try {
      if (nextQty <= 0) {
        await deleteDoc(itemRef);
      } else {
        await setDoc(itemRef, {
          productId,
          quantity: Math.min(99, nextQty),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `users/${user.uid}/shoppingBasket/${productId}`
      );
    }
  };

  const handleAddToBasket = (productId: string) => {
    const nextQty = Math.min(99, (basket[productId] || 0) + 1);
    setBasket((prev) => ({ ...prev, [productId]: nextQty }));
    void persistBasketQuantity(productId, nextQty);
  };

  const handleAdjustQuantity = (productId: string, delta: number) => {
    const current = basket[productId] || 0;
    const nextQty = Math.max(0, Math.min(99, current + delta));
    setBasket((prev) => {
      const copy = { ...prev };
      if (nextQty <= 0) {
        delete copy[productId];
      } else {
        copy[productId] = nextQty;
      }
      return copy;
    });
    void persistBasketQuantity(productId, nextQty);
  };

  const handleClearBasket = async () => {
    const existingIds = Object.keys(basket);
    setBasket({});
    if (!user || !user.emailVerified || existingIds.length === 0) return;

    try {
      const batch = writeBatch(db);
      for (const pid of existingIds) {
        batch.delete(doc(db, 'users', user.uid, 'shoppingBasket', pid));
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `users/${user.uid}/shoppingBasket`
      );
    }
  };

  const activeProducts = hasFirestoreData
    ? products
    : SAMPLE_SUPERMARKET_PRODUCTS;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = activeProducts.filter((prod) => {
    if (categoryFilter !== 'All' && prod.category !== categoryFilter) {
      return false;
    }

    if (dealsOnly) {
      if (storeFilter === 'All') {
        if (prod.promoStores.length === 0) return false;
      } else {
        const best = getLowestPriceStore(prod);
        const isStoreDeal =
          prod.promoStores.includes(storeFilter) || best.store === storeFilter;
        if (!isStoreDeal) return false;
      }
    }

    if (!normalizedQuery) return true;
    return (
      prod.nameEn.toLowerCase().includes(normalizedQuery) ||
      prod.namePt.toLowerCase().includes(normalizedQuery) ||
      prod.nameNe.toLowerCase().includes(normalizedQuery) ||
      prod.brand.toLowerCase().includes(normalizedQuery) ||
      prod.category.toLowerCase().includes(normalizedQuery)
    );
  });

  const totalBasketUnits = Object.values(basket).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );

  // Quick cheapest single store preview for sticky drawer bar
  const basketBestStoreSummary = (() => {
    if (totalBasketUnits === 0) return null;
    const entries = Object.entries(basket)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => ({
        qty,
        prod: activeProducts.find((p) => p.id === id),
      }))
      .filter((e): e is { qty: number; prod: SupermarketProduct } =>
        Boolean(e.prod)
      );
    if (entries.length === 0) return null;

    let bestStore: SupermarketId = SUPERMARKET_IDS[0];
    let bestTotal = Number.MAX_SAFE_INTEGER;
    for (const store of SUPERMARKET_IDS) {
      const total = entries.reduce(
        (sum, e) => sum + e.prod.prices[store] * e.qty,
        0
      );
      if (total < bestTotal) {
        bestTotal = total;
        bestStore = store;
      }
    }
    return { store: bestStore, total: bestTotal };
  })();

  return (
    <div className="space-y-4 pb-16">
      {/* Header + AI Camera Scanner + Admin Bulk Import + Sub-Tabs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                {pt.headerTitle}
              </h1>
              {profile?.isPriceContributor && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{pt.contributorBadge}</span>
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {pt.headerSubtitle}
            </p>
          </div>
        </div>

        {/* AI Snap Price Tag + Admin Import CTA Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowScannerModal(true)}
            className="flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 hover:bg-emerald-800 active:scale-[0.99] transition-all whitespace-nowrap"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>{pt.snapPriceBtn}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowBulkImportModal(true)}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold px-4 py-2.5 hover:bg-slate-50 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#0F2342] shrink-0" />
              <span>{pt.bulkImportBtn}</span>
            </button>
          )}
        </div>

        {/* Browse Prices vs Smart Basket Segmented Toggle */}
        <div
          role="tablist"
          aria-label={pt.headerTitle}
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'browse'}
            onClick={() => setSubTab('browse')}
            className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              subTab === 'browse'
                ? 'bg-[#0F2342] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {pt.subTabs.browse}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'basket'}
            onClick={() => setSubTab('basket')}
            className={`min-h-[44px] px-3 py-2 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors ${
              subTab === 'basket'
                ? 'bg-[#0F2342] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <ShoppingBasket className="w-4 h-4 shrink-0" />
            <span>
              {pt.subTabs.basket}
              {totalBasketUnits > 0 ? ` (${totalBasketUnits})` : ''}
            </span>
          </button>
        </div>
      </section>

      {feedbackMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-medium text-emerald-900">
          <span>{feedbackMsg}</span>
          <button
            type="button"
            onClick={() => setFeedbackMsg('')}
            aria-label={t.common.close}
            className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg hover:bg-emerald-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {subTab === 'browse' ? (
        <>
          {/* Search, Category Filter & Store Selector */}
          <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={pt.searchPlaceholder}
                aria-label={pt.searchPlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50/70 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F2342] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t.common.close}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                aria-pressed={categoryFilter === 'All'}
                onClick={() => setCategoryFilter('All')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  categoryFilter === 'All'
                    ? 'bg-[#0F2342] text-white'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {pt.allItemsLabel}
              </button>

              {GROCERY_CATEGORIES.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(cat)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#0F2342] text-white'
                        : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {pt.categories[cat]}
                  </button>
                );
              })}
            </div>

            {/* Store Filter Badges + Promoções Toggle */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                aria-pressed={storeFilter === 'All'}
                onClick={() => setStoreFilter('All')}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                  storeFilter === 'All'
                    ? 'bg-[#0F2342] text-white border-[#0F2342]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {pt.allStoresLabel}
              </button>

              {SUPERMARKET_IDS.map((store) => {
                const active = storeFilter === store;
                return (
                  <button
                    key={store}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStoreFilter(store)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0F2342] text-white border-[#0F2342]'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 rounded-xs shrink-0 ${
                        active ? 'bg-amber-400' : STORE_DOT_COLORS[store]
                      }`}
                    />
                    <span>{store}</span>
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={dealsOnly}
                onClick={() => setDealsOnly((prev) => !prev)}
                className={`min-h-[38px] sm:ml-auto px-3.5 py-1.5 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  dealsOnly
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Tag
                  className={`w-3.5 h-3.5 shrink-0 ${
                    dealsOnly ? 'text-amber-700' : 'text-slate-500'
                  }`}
                />
                <span>{pt.dealsOnlyLabel}</span>
              </button>
            </div>
          </section>

          {!hasFirestoreData && user && user.emailVerified && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleSyncSamples()}
                disabled={syncingSamples}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                {syncingSamples ? t.common.loading : pt.syncSamplesBtn}
              </button>
            </div>
          )}

          {/* Product Price Comparison Cards */}
          {loadingProducts && products.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
              {t.common.loading}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
              {pt.emptyState}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredProducts.map((prod) => (
                <ProductComparisonCard
                  key={prod.id}
                  product={prod}
                  language={language}
                  selectedStore={storeFilter}
                  basketQuantity={basket[prod.id] || 0}
                  onAddToBasket={handleAddToBasket}
                  onAdjustQuantity={handleAdjustQuantity}
                  pt={pt}
                />
              ))}
            </div>
          )}

          {/* Sticky Bottom Smart Basket Summary Drawer Trigger */}
          {basketBestStoreSummary && (
            <div className="fixed bottom-[74px] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-30">
              <div className="rounded-2xl bg-[#0F2342] text-white shadow-xl border border-[#1E3A6D] px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">
                    {pt.stickyBasketLabel(totalBasketUnits)}
                  </div>
                  <div className="text-[11px] text-emerald-300 font-semibold font-mono-tabular truncate">
                    {basketBestStoreSummary.store}: €
                    {basketBestStoreSummary.total.toFixed(2)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubTab('basket')}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 whitespace-nowrap shrink-0"
                >
                  {pt.openBasketBtn}
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <SmartBasketOptimizer
          products={activeProducts}
          basket={basket}
          onAdjustQuantity={handleAdjustQuantity}
          onClearBasket={() => void handleClearBasket()}
          onBrowsePrices={() => setSubTab('browse')}
          language={language}
          t={t}
          pt={pt}
        />
      )}

      {/* AI Snap Price Tag Scanner Modal */}
      {showScannerModal && (
        <SnapPriceTagModal
          products={activeProducts}
          hasFirestoreData={hasFirestoreData}
          onClose={() => setShowScannerModal(false)}
          onUpdated={async (msg) => {
            setFeedbackMsg(msg);
            await loadProducts();
          }}
          onNavigate={onNavigate}
          t={t}
          pt={pt}
        />
      )}

      {/* Admin Bulk CSV / JSON Import Modal */}
      {showBulkImportModal && isAdmin && (
        <BulkPriceImportModal
          products={activeProducts}
          hasFirestoreData={hasFirestoreData}
          onClose={() => setShowBulkImportModal(false)}
          onImported={async (msg) => {
            setFeedbackMsg(msg);
            await loadProducts();
          }}
          t={t}
          pt={pt}
        />
      )}
    </div>
  );
}
