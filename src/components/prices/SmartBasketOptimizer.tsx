import React from 'react';
import {
  Award,
  Minus,
  Plus,
  ShoppingBasket,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { PricesTranslationBlock } from '../../i18n/pricesTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  SUPERMARKET_IDS,
  type LanguageCode,
  type SupermarketId,
  type SupermarketProduct,
} from '../../types';
import { getLowestPriceStore } from './sampleProducts';

interface SmartBasketOptimizerProps {
  products: SupermarketProduct[];
  basket: Record<string, number>;
  onAdjustQuantity: (productId: string, delta: number) => void;
  onClearBasket: () => void;
  onBrowsePrices: () => void;
  language: LanguageCode;
  t: TranslationDictionary;
  pt: PricesTranslationBlock;
}

export function SmartBasketOptimizer({
  products,
  basket,
  onAdjustQuantity,
  onClearBasket,
  onBrowsePrices,
  language,
  t,
  pt,
}: SmartBasketOptimizerProps) {
  const { user } = useAuth();

  const basketEntries = Object.entries(basket)
    .filter(([, qty]) => qty > 0)
    .map(([productId, quantity]) => ({
      product: products.find((p) => p.id === productId),
      productId,
      quantity,
    }))
    .filter(
      (
        entry
      ): entry is {
        product: SupermarketProduct;
        productId: string;
        quantity: number;
      } => Boolean(entry.product)
    );

  const totalUnits = basketEntries.reduce((sum, e) => sum + e.quantity, 0);

  if (basketEntries.length === 0) {
    return (
      <section className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0F2342] flex items-center justify-center mx-auto">
          <ShoppingBasket className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          {pt.basket.emptyTitle}
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          {pt.basket.emptyBody}
        </p>
        <button
          type="button"
          onClick={onBrowsePrices}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C]"
        >
          {pt.subTabs.browse}
        </button>
      </section>
    );
  }

  // Compute total cost per store
  const storeTotals = SUPERMARKET_IDS.map((store) => {
    const total = basketEntries.reduce(
      (sum, entry) => sum + entry.product.prices[store] * entry.quantity,
      0
    );
    return { store, total };
  }).sort((a, b) => a.total - b.total);

  const cheapestSingle = storeTotals[0];
  const highestSingle = storeTotals[storeTotals.length - 1];
  const savingsVsHighest = highestSingle.total - cheapestSingle.total;

  // Compute Smart Split Option
  const splitByStore: Partial<
    Record<
      SupermarketId,
      { name: string; qty: number; price: number; lineTotal: number }[]
    >
  > = {};
  let smartSplitTotal = 0;

  for (const entry of basketEntries) {
    const best = getLowestPriceStore(entry.product);
    const lineTotal = best.price * entry.quantity;
    smartSplitTotal += lineTotal;

    const itemName =
      language === 'pt'
        ? entry.product.namePt
        : language === 'ne'
        ? entry.product.nameNe
        : entry.product.nameEn;

    if (!splitByStore[best.store]) {
      splitByStore[best.store] = [];
    }
    splitByStore[best.store]!.push({
      name: itemName,
      qty: entry.quantity,
      price: best.price,
      lineTotal,
    });
  }

  const extraSplitSavings = Math.max(0, cheapestSingle.total - smartSplitTotal);

  return (
    <div className="space-y-4">
      {/* Summary Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-slate-900">
              {pt.basket.title}
            </h2>
            <p className="text-xs text-slate-500">
              {user && user.emailVerified
                ? pt.basket.syncedNote
                : pt.basket.guestNote}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearBasket}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>{pt.basket.clearBasketBtn}</span>
          </button>
        </div>

        {/* Cheapest Single Store Highlight */}
        <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 flex items-start gap-2.5">
          <Award className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm font-bold text-emerald-950 leading-snug">
            {pt.basket.cheapestSingleLabel(
              cheapestSingle.store,
              `€${cheapestSingle.total.toFixed(2)}`,
              `€${savingsVsHighest.toFixed(2)}`
            )}
          </div>
        </div>

        {/* Smart Split Option Highlight */}
        <div className="rounded-xl bg-[#0F2342] text-white p-3.5 flex items-start gap-2.5">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {pt.basket.smartSplitTitle}
            </div>
            <p className="text-xs sm:text-sm text-slate-100 leading-snug">
              {pt.basket.smartSplitBody(
                `€${smartSplitTotal.toFixed(2)}`,
                `€${extraSplitSavings.toFixed(2)}`
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Store Ranking List */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            {pt.basket.storeRankingTitle}
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            {pt.basket.itemsCount(totalUnits)}
          </span>
        </div>

        <div className="space-y-2">
          {storeTotals.map((row, idx) => {
            const isWinner = idx === 0;
            return (
              <div
                key={row.store}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                  isWinner
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono-tabular shrink-0 ${
                      isWinner
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {pt.basket.rankLabel(idx + 1)}
                  </span>
                  <span className="text-sm font-bold truncate">{row.store}</span>
                </div>
                <span className="font-mono-tabular text-sm sm:text-base font-bold shrink-0">
                  €{row.total.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Smart Split Pickup Breakdown */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          {pt.basket.splitPickupByStore}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUPERMARKET_IDS.filter((s) => (splitByStore[s]?.length ?? 0) > 0).map(
            (store) => {
              const picks = splitByStore[store]!;
              const subTotal = picks.reduce((sum, p) => sum + p.lineTotal, 0);
              return (
                <div
                  key={store}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <span className="text-xs font-bold text-[#0F2342]">
                      {store}
                    </span>
                    <span className="font-mono-tabular text-xs font-bold text-emerald-800">
                      €{subTotal.toFixed(2)}
                    </span>
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {picks.map((item, i) => (
                      <li
                        key={`${store}-${i}`}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate">
                          {item.qty}× {item.name}
                        </span>
                        <span className="font-mono-tabular font-semibold shrink-0">
                          €{item.lineTotal.toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
          )}
        </div>
      </section>

      {/* Basket Items & Quantity Controls */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="divide-y divide-slate-100">
          {basketEntries.map(({ product, quantity }) => {
            const label =
              language === 'pt'
                ? product.namePt
                : language === 'ne'
                ? product.nameNe
                : product.nameEn;
            const best = getLowestPriceStore(product);

            return (
              <div
                key={product.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {label}
                  </div>
                  <div className="text-xs text-slate-500">
                    {product.brand} · {product.packageSize} ·{' '}
                    <span className="font-mono-tabular font-semibold text-emerald-800">
                      {best.store} €{best.price.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAdjustQuantity(product.id, -1)}
                    aria-label={t.common.cancel}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center font-mono-tabular text-sm font-bold text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdjustQuantity(product.id, 1)}
                    aria-label="Add one"
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#0F2342] text-white hover:bg-[#16315C]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
