import React from 'react';
import { Clock, Minus, Plus, ShoppingCart, Tag } from 'lucide-react';
import type { PricesTranslationBlock } from '../../i18n/pricesTranslations';
import {
  SUPERMARKET_IDS,
  type LanguageCode,
  type SupermarketId,
  type SupermarketProduct,
} from '../../types';
import { formatUnitPrice, getLowestPriceStore } from './sampleProducts';

interface ProductComparisonCardProps {
  product: SupermarketProduct;
  language: LanguageCode;
  selectedStore: 'All' | SupermarketId;
  basketQuantity: number;
  onAddToBasket: (productId: string) => void;
  onAdjustQuantity: (productId: string, delta: number) => void;
  pt: PricesTranslationBlock;
}

export function ProductComparisonCard({
  product,
  language,
  selectedStore,
  basketQuantity,
  onAddToBasket,
  onAdjustQuantity,
  pt,
}: ProductComparisonCardProps) {
  const { store: cheapestStore, price: cheapestPrice } =
    getLowestPriceStore(product);

  const primaryName =
    language === 'pt'
      ? product.namePt
      : language === 'ne'
      ? product.nameNe
      : product.nameEn;

  const secondarySubtitle =
    language === 'pt'
      ? product.nameEn
      : `${product.namePt} · ${product.nameEn}`;

  const referencePrice =
    selectedStore === 'All' ? cheapestPrice : product.prices[selectedStore];
  const unitPriceLabel = formatUnitPrice(
    referencePrice,
    product.unitQuantity,
    product.unitMeasure
  );

  const formattedUpdated = (() => {
    if (!product.updatedAt?.toDate) return pt.updatedToday;
    const date = product.updatedAt.toDate();
    const now = new Date();
    if (
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    ) {
      return pt.updatedToday;
    }
    return pt.updatedLabel(
      date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    );
  })();

  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {/* Title, Brand & Unit Price */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {pt.categories[product.category]} · {product.brand} ·{' '}
              {product.packageSize}
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              {primaryName}
            </h3>
            <p className="text-xs text-slate-500 truncate">{secondarySubtitle}</p>
          </div>

          <div className="text-right shrink-0 rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5">
            <div className="text-[10px] font-semibold text-slate-500 uppercase">
              {pt.unitPricePrefix}
            </div>
            <div className="font-mono-tabular text-xs font-bold text-[#0F2342]">
              {unitPriceLabel}
            </div>
          </div>
        </div>

        {/* Side-by-Side 5 Supermarket Price Comparison */}
        <div className="grid grid-cols-5 gap-1.5">
          {SUPERMARKET_IDS.map((store) => {
            const val = product.prices[store];
            const isCheapest = store === cheapestStore;
            const isPromo = product.promoStores.includes(store);
            const isHighlightedStore =
              selectedStore !== 'All' && selectedStore === store;

            return (
              <div
                key={store}
                className={`rounded-xl border p-2 flex flex-col items-center justify-between text-center gap-1 transition-colors ${
                  isCheapest
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : isHighlightedStore
                    ? 'bg-slate-100 border-[#0F2342] text-slate-900'
                    : 'bg-slate-50/70 border-slate-200 text-slate-800'
                }`}
              >
                <span className="text-[10px] font-semibold leading-tight truncate max-w-full">
                  {store === 'Pingo Doce' ? 'P. Doce' : store}
                </span>

                <span
                  className={`font-mono-tabular text-xs sm:text-sm font-bold ${
                    isCheapest ? 'text-emerald-800' : 'text-slate-900'
                  }`}
                >
                  €{val.toFixed(2)}
                </span>

                {isCheapest ? (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[9px] font-bold leading-none whitespace-nowrap">
                    {pt.bestPriceTag}
                  </span>
                ) : isPromo ? (
                  <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-bold leading-none">
                    <Tag className="w-2.5 h-2.5 shrink-0" />
                    <span>{pt.promoTag}</span>
                  </span>
                ) : (
                  <span className="h-[14px]" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer: Timestamp & Smart Basket Action */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{formattedUpdated}</span>
        </div>

        {basketQuantity > 0 ? (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 p-1">
            <button
              type="button"
              onClick={() => onAdjustQuantity(product.id, -1)}
              aria-label="Decrease quantity"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-bold text-emerald-950 font-mono-tabular whitespace-nowrap">
              {pt.inBasketLabel(basketQuantity)}
            </span>
            <button
              type="button"
              onClick={() => onAdjustQuantity(product.id, 1)}
              aria-label="Increase quantity"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-emerald-700 text-white hover:bg-emerald-800"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAddToBasket(product.id)}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F2342] text-white text-xs font-semibold px-3.5 py-2 hover:bg-[#16315C] active:scale-[0.99] transition-all whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span>+ {pt.addToBasketBtn}</span>
          </button>
        )}
      </div>
    </article>
  );
}
