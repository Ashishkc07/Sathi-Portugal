import React, { useCallback, useEffect, useState } from 'react';
import { Send, Star, X } from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { TradesTranslationBlock } from '../../i18n/tradesTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import type { TabId, TradeReview, Tradesperson } from '../../types';

interface TradeReviewsModalProps {
  trade: Tradesperson;
  hasFirestoreData: boolean;
  onEnsureSamples: () => Promise<void>;
  onRefreshTrades: () => Promise<void>;
  onClose: () => void;
  onNavigate: (tab: TabId) => void;
  t: TranslationDictionary;
  tt: TradesTranslationBlock;
}

export function TradeReviewsModal({
  trade,
  hasFirestoreData,
  onEnsureSamples,
  onRefreshTrades,
  onClose,
  onNavigate,
  t,
  tt,
}: TradeReviewsModalProps) {
  const { user, profile } = useAuth();
  const [reviews, setReviews] = useState<TradeReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [localStats, setLocalStats] = useState({
    averageRating: trade.averageRating,
    reviewCount: trade.reviewCount,
  });

  useEffect(() => {
    setLocalStats({
      averageRating: trade.averageRating,
      reviewCount: trade.reviewCount,
    });
  }, [trade.averageRating, trade.reviewCount]);

  const loadReviews = useCallback(async () => {
    setLoadingReviews(true);
    try {
      const q = query(
        collection(db, 'trade_reviews'),
        where('tradeId', '==', trade.id),
        limit(30)
      );
      const snap = await getDocs(q);
      const docs = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TradeReview, 'id'>),
      }));
      docs.sort((a, b) => {
        const tA = a.createdAt?.toMillis?.() ?? 0;
        const tB = b.createdAt?.toMillis?.() ?? 0;
        return tB - tA;
      });
      setReviews(docs);
    } catch (error) {
      console.warn('Trade reviews read issue:', error);
    } finally {
      setLoadingReviews(false);
    }
  }, [trade.id]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const userAlreadyReviewed = Boolean(
    user && reviews.some((r) => r.reviewerId === user.uid)
  );

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!user || !user.emailVerified) {
      setErrorMsg(t.common.signInRequired);
      return;
    }

    const cleanComment = comment.trim().slice(0, 500);
    if (cleanComment.length < 3) {
      setErrorMsg('Please write at least 3 characters in your review.');
      return;
    }

    setSubmitting(true);
    try {
      if (!hasFirestoreData) {
        await onEnsureSamples();
      }

      const tradeRef = doc(db, 'tradespeople', trade.id);
      const reviewId = `${trade.id}__${user.uid}`;
      const reviewRef = doc(db, 'trade_reviews', reviewId);
      const reviewerName = (
        profile?.fullName ||
        user.displayName ||
        user.email?.split('@')[0] ||
        'Community Member'
      ).slice(0, 100);

      let updatedAvg = localStats.averageRating;
      let updatedCount = localStats.reviewCount;

      await runTransaction(db, async (tx) => {
        const tradeSnap = await tx.get(tradeRef);
        if (!tradeSnap.exists()) {
          throw new Error('Tradesperson record not found.');
        }
        const existingReviewSnap = await tx.get(reviewRef);
        if (existingReviewSnap.exists()) {
          throw new Error(tt.reviewsModal.alreadyReviewedMsg);
        }

        const data = tradeSnap.data();
        const currentCount =
          typeof data.reviewCount === 'number' ? data.reviewCount : 0;
        const currentAvg =
          typeof data.averageRating === 'number' ? data.averageRating : 0;

        updatedCount = currentCount + 1;
        updatedAvg =
          Math.round(((currentAvg * currentCount + rating) / updatedCount) * 10) /
          10;

        tx.set(reviewRef, {
          tradeId: trade.id,
          reviewerId: user.uid,
          reviewerName,
          rating,
          comment: cleanComment,
          createdAt: serverTimestamp(),
        });

        tx.update(tradeRef, {
          averageRating: updatedAvg,
          reviewCount: updatedCount,
          updatedAt: serverTimestamp(),
        });
      });

      setLocalStats({
        averageRating: updatedAvg,
        reviewCount: updatedCount,
      });
      setComment('');
      setSuccessMsg(tt.reviewsModal.reviewSavedMsg);
      await loadReviews();
      await onRefreshTrades();
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === tt.reviewsModal.alreadyReviewedMsg
      ) {
        setErrorMsg(error.message);
      } else {
        handleFirestoreError(error, OperationType.WRITE, 'trade_reviews');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trade-reviews-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3
              id="trade-reviews-title"
              className="text-lg font-bold text-slate-900"
            >
              {tt.reviewsModal.title(trade.providerName)}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              {tt.reviewsModal.subtitle}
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

        {/* Summary Rating Box */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {tt.reviewsModal.averageLabel}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500 shrink-0" />
              <span className="font-mono-tabular text-lg font-bold text-slate-900">
                {localStats.reviewCount > 0
                  ? localStats.averageRating.toFixed(1)
                  : '—'}
              </span>
              <span className="text-xs text-slate-600">
                ({tt.reviewsCountText(localStats.reviewCount)})
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0F2342]">
            {tt.categories[trade.category]}
          </span>
        </div>

        {/* Write a Review Form */}
        <div className="rounded-xl border border-slate-200 p-4 space-y-3">
          <h4 className="text-sm font-bold text-slate-900">
            {tt.reviewsModal.writeReviewTitle}
          </h4>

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
                className="w-full min-h-[44px] rounded-xl bg-[#0F2342] text-white text-xs sm:text-sm font-semibold"
              >
                {t.common.goToProfile}
              </button>
            </div>
          ) : userAlreadyReviewed ? (
            <p className="text-xs sm:text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 font-medium">
              {tt.reviewsModal.alreadyReviewedMsg}
            </p>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-3">
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {tt.reviewsModal.ratingLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} stars`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 hover:bg-amber-50 transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.reviewsModal.commentLabel}
                </label>
                <textarea
                  required
                  rows={2}
                  minLength={3}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={tt.reviewsModal.commentPlaceholder}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
                  {errorMsg}
                </p>
              )}

              {successMsg && (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 font-medium">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>
                  {submitting
                    ? t.common.submitting
                    : tt.reviewsModal.submitReviewBtn}
                </span>
              </button>
            </form>
          )}
        </div>

        {/* Existing Firestore Reviews */}
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-slate-900">
            {tt.reviewsModal.existingReviewsTitle}
          </h4>

          {loadingReviews ? (
            <p className="text-xs text-slate-500">{t.common.loading}</p>
          ) : reviews.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              {tt.reviewsModal.emptyReviews}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl px-3.5">
              {reviews.map((rev) => (
                <div key={rev.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {rev.reviewerName}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= rev.rating
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
