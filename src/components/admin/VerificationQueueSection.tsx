import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { AdminTranslationBlock } from '../../i18n/adminTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import type { VerificationRequest } from '../../types';

interface VerificationQueueSectionProps {
  requests: VerificationRequest[];
  loading: boolean;
  t: TranslationDictionary;
  at: AdminTranslationBlock;
}

export function VerificationQueueSection({
  requests,
  loading,
  t,
  at,
}: VerificationQueueSectionProps) {
  const { adminReviewVerification } = useAuth();
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filtered =
    filterMode === 'pending'
      ? requests.filter((r) => r.status === 'pending')
      : requests;

  const handleDecision = async (
    req: VerificationRequest,
    decision: 'approved' | 'rejected'
  ) => {
    setBusyUid(req.userId);
    setFeedback('');
    setErrorMsg('');
    try {
      await adminReviewVerification(req.userId, decision);
      setFeedback(
        decision === 'approved'
          ? at.verification.approvedSuccess(req.applicantName)
          : at.verification.rejectedSuccess(req.applicantName)
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to update verification.'
      );
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0F2342] shrink-0" />
            <span>{at.verification.title}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {at.verification.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterMode('pending')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              filterMode === 'pending'
                ? 'bg-white text-[#0F2342] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {at.verification.filterPending}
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
            {at.verification.filterAll}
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
          {filterMode === 'pending'
            ? at.verification.emptyPending
            : at.verification.emptyAll}
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {filtered.map((req) => {
            const isLawyer = req.requestedRole === 'Verified Lawyer';
            const credentialLabel = isLawyer
              ? at.verification.oaCedulaLabel
              : at.verification.nifOrRegLabel;
            const statusText =
              req.status === 'approved'
                ? at.verification.statusApproved
                : req.status === 'rejected'
                ? at.verification.statusRejected
                : at.verification.statusPending;

            return (
              <article
                key={req.userId}
                className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#0F2342]">
                      {t.roles[req.requestedRole] || req.requestedRole}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.cities[req.city] || req.city}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        req.status === 'approved'
                          ? 'font-semibold text-emerald-700'
                          : req.status === 'rejected'
                          ? 'font-semibold text-rose-700'
                          : 'font-semibold text-amber-700'
                      }
                    >
                      {statusText}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {req.applicantName}
                  </h3>

                  <div className="text-xs sm:text-sm text-slate-700 flex flex-wrap items-center gap-2">
                    <span className="text-slate-500">{credentialLabel}:</span>
                    <span className="font-mono-tabular font-semibold text-slate-900">
                      {req.nifOrRegistration}
                    </span>
                  </div>

                  {req.notes && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {req.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {req.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busyUid === req.userId}
                      onClick={() => void handleDecision(req, 'approved')}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-800 active:scale-[0.99] transition-all disabled:opacity-50 whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{at.verification.approveBtn}</span>
                    </button>
                  )}
                  {req.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busyUid === req.userId}
                      onClick={() => void handleDecision(req, 'rejected')}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 bg-white text-rose-700 text-xs sm:text-sm font-semibold hover:bg-rose-50 active:scale-[0.99] transition-all disabled:opacity-50 whitespace-nowrap"
                    >
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>{at.verification.rejectBtn}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
