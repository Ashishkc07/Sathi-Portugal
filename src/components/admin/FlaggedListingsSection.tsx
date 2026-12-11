import React, { useState } from 'react';
import { Check, Flag, ShieldAlert, Trash2 } from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type { AdminTranslationBlock } from '../../i18n/adminTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import type { HousingListing, JobListing } from '../../types';

export type FlaggedItem =
  | ({ kind: 'housing' } & HousingListing)
  | ({ kind: 'job' } & JobListing);

interface FlaggedListingsSectionProps {
  flaggedItems: FlaggedItem[];
  loading: boolean;
  t: TranslationDictionary;
  at: AdminTranslationBlock;
}

export function FlaggedListingsSection({
  flaggedItems,
  loading,
  t,
  at,
}: FlaggedListingsSectionProps) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const handleDismissFlag = async (item: FlaggedItem) => {
    const colName = item.kind === 'housing' ? 'housing_listings' : 'job_listings';
    const key = `${item.kind}:${item.id}`;
    setBusyKey(key);
    setFeedback('');
    try {
      await updateDoc(doc(db, colName, item.id), {
        reportCount: 0,
        updatedAt: serverTimestamp(),
      });
      setFeedback(at.flagged.dismissedSuccess);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${colName}/${item.id}`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteListing = async (item: FlaggedItem) => {
    const colName = item.kind === 'housing' ? 'housing_listings' : 'job_listings';
    const key = `${item.kind}:${item.id}`;
    setBusyKey(key);
    setFeedback('');
    try {
      await deleteDoc(doc(db, colName, item.id));
      setFeedback(at.flagged.deletedSuccess);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${colName}/${item.id}`);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
          <span>{at.flagged.title}</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {at.flagged.subtitle}
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-emerald-900">
          {feedback}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500 py-4">{t.common.loading}</p>
      ) : flaggedItems.length === 0 ? (
        <p className="text-sm text-slate-500 py-4">{at.flagged.empty}</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {flaggedItems.map((item) => {
            const key = `${item.kind}:${item.id}`;
            const isBusy = busyKey === key;
            return (
              <article
                key={key}
                className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#0F2342]">
                      {item.kind === 'housing'
                        ? at.flagged.housingBadge
                        : at.flagged.jobBadge}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.cities[item.city] || item.city}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-700 font-mono-tabular">
                      <Flag className="w-3.5 h-3.5 shrink-0" />
                      <span>{at.flagged.reportCountLabel(item.reportCount)}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {item.title}
                  </h3>

                  <div className="text-xs sm:text-sm text-slate-700 flex flex-wrap items-center gap-2">
                    {item.kind === 'housing' ? (
                      <>
                        <span>{item.neighborhood}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          €{item.monthlyRent}/mo
                        </span>
                      </>
                    ) : (
                      <>
                        <span>{item.companyName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {item.payRate}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span>
                      {at.flagged.posterLabel}: {item.posterName}
                    </span>
                    {item.posterVerified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-700">
                          {at.flagged.verifiedPoster}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{item.posterId}</span>
                  </div>

                  {item.description && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDismissFlag(item)}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 active:scale-[0.99] transition-all disabled:opacity-50 whitespace-nowrap"
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{at.flagged.dismissFlagBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDeleteListing(item)}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-700 text-white text-xs sm:text-sm font-semibold hover:bg-rose-800 active:scale-[0.99] transition-all disabled:opacity-50 whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>{at.flagged.deleteListingBtn}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
