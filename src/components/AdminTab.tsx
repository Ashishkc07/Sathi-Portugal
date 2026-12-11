import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  ShoppingBasket,
  UserCheck,
} from 'lucide-react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { ADMIN_TRANSLATIONS } from '../i18n/adminTranslations';
import type { TranslationDictionary } from '../i18n/translations';
import type {
  AdminSubTabId,
  Announcement,
  HousingListing,
  JobListing,
  LanguageCode,
  SupermarketProduct,
  TabId,
  VerificationRequest,
} from '../types';
import { VerificationQueueSection } from './admin/VerificationQueueSection';
import {
  FlaggedListingsSection,
  type FlaggedItem,
} from './admin/FlaggedListingsSection';
import {
  isCommunityPendingProduct,
  PriceReviewSection,
} from './admin/PriceReviewSection';
import { AnnouncementsPublisherSection } from './admin/AnnouncementsPublisherSection';

interface AdminTabProps {
  language: LanguageCode;
  t: TranslationDictionary;
  onNavigate: (tab: TabId) => void;
}

export function AdminTab({ language, t, onNavigate }: AdminTabProps) {
  const { user, authReady, isAdmin } = useAuth();
  const at = ADMIN_TRANSLATIONS[language];

  const [activeSubTab, setActiveSubTab] =
    useState<AdminSubTabId>('verification');

  // Queue 1: Verification requests
  const [verificationRequests, setVerificationRequests] = useState<
    VerificationRequest[]
  >([]);
  const [loadingVerifications, setLoadingVerifications] = useState(true);

  // Queue 2: Flagged housing & jobs
  const [flaggedHousing, setFlaggedHousing] = useState<HousingListing[]>([]);
  const [flaggedJobs, setFlaggedJobs] = useState<JobListing[]>([]);
  const [loadingFlagged, setLoadingFlagged] = useState(true);

  // Queue 3: Supermarket Price Review
  const [products, setProducts] = useState<SupermarketProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Queue 4: Community Announcements
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);

  // Extra defense: immediately redirect back to Home if non-admin renders AdminTab
  useEffect(() => {
    if (authReady && !isAdmin) {
      onNavigate('home');
    }
  }, [authReady, isAdmin, onNavigate]);

  // Real-time listeners for all 4 queues while authenticated as Admin
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;

    const unsubVerifications = onSnapshot(
      query(collection(db, 'verificationRequests'), limit(50)),
      (snap) => {
        const docs = snap.docs.map((d) => d.data() as VerificationRequest);
        docs.sort(
          (a, b) =>
            (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0)
        );
        setVerificationRequests(docs);
        setLoadingVerifications(false);
      },
      (error) => {
        setLoadingVerifications(false);
        handleFirestoreError(error, OperationType.LIST, 'verificationRequests');
      }
    );

    const unsubFlaggedHousing = onSnapshot(
      query(
        collection(db, 'housing_listings'),
        where('reportCount', '>=', 1),
        limit(30)
      ),
      (snap) => {
        setFlaggedHousing(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<HousingListing, 'id'>),
          }))
        );
        setLoadingFlagged(false);
      },
      (error) => {
        setLoadingFlagged(false);
        handleFirestoreError(error, OperationType.LIST, 'housing_listings');
      }
    );

    const unsubFlaggedJobs = onSnapshot(
      query(
        collection(db, 'job_listings'),
        where('reportCount', '>=', 1),
        limit(30)
      ),
      (snap) => {
        setFlaggedJobs(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<JobListing, 'id'>),
          }))
        );
        setLoadingFlagged(false);
      },
      (error) => {
        setLoadingFlagged(false);
        handleFirestoreError(error, OperationType.LIST, 'job_listings');
      }
    );

    const unsubProducts = onSnapshot(
      query(
        collection(db, 'supermarket_products'),
        orderBy('updatedAt', 'desc'),
        limit(50)
      ),
      (snap) => {
        setProducts(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SupermarketProduct, 'id'>),
          }))
        );
        setLoadingProducts(false);
      },
      (error) => {
        setLoadingProducts(false);
        handleFirestoreError(error, OperationType.LIST, 'supermarket_products');
      }
    );

    const unsubAnnouncements = onSnapshot(
      query(
        collection(db, 'announcements'),
        orderBy('publishedAt', 'desc'),
        limit(30)
      ),
      (snap) => {
        setAnnouncements(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Announcement, 'id'>),
          }))
        );
        setLoadingAnnouncements(false);
      },
      (error) => {
        setLoadingAnnouncements(false);
        handleFirestoreError(error, OperationType.LIST, 'announcements');
      }
    );

    return () => {
      unsubVerifications();
      unsubFlaggedHousing();
      unsubFlaggedJobs();
      unsubProducts();
      unsubAnnouncements();
    };
  }, [authReady, user, isAdmin]);

  const flaggedItems = useMemo<FlaggedItem[]>(() => {
    const combined: FlaggedItem[] = [
      ...flaggedHousing.map((item) => ({ ...item, kind: 'housing' as const })),
      ...flaggedJobs.map((item) => ({ ...item, kind: 'job' as const })),
    ];
    combined.sort((a, b) => (b.reportCount ?? 0) - (a.reportCount ?? 0));
    return combined;
  }, [flaggedHousing, flaggedJobs]);

  if (!authReady || !isAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">
        {t.common.loading}
      </div>
    );
  }

  const pendingVerificationCount = verificationRequests.filter(
    (r) => r.status === 'pending'
  ).length;
  const pendingPricesCount = products.filter(isCommunityPendingProduct).length;
  const activeAlertsCount = announcements.filter(
    (a) => a.isArchived !== true
  ).length;

  const subTabs: {
    id: AdminSubTabId;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'verification',
      label: at.subTabs.verification,
      count: pendingVerificationCount,
      icon: UserCheck,
    },
    {
      id: 'flagged',
      label: at.subTabs.flagged,
      count: flaggedItems.length,
      icon: ShieldAlert,
    },
    {
      id: 'priceReview',
      label: at.subTabs.priceReview,
      count: pendingPricesCount,
      icon: ShoppingBasket,
    },
    {
      id: 'announcements',
      label: at.subTabs.announcements,
      count: activeAlertsCount,
      icon: Megaphone,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header & KPI Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-[#0F2342] shrink-0" />
              <span>{at.headerTitle}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {at.headerSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{at.backToProfileBtn}</span>
          </button>
        </div>

        {/* 4-Column Summary Counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <div className="text-xs text-slate-500 truncate">
              {at.stats.pendingVerifications}
            </div>
            <div className="text-xl font-bold text-slate-900 font-mono-tabular mt-0.5">
              {pendingVerificationCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <div className="text-xs text-slate-500 truncate">
              {at.stats.flaggedListings}
            </div>
            <div className="text-xl font-bold text-rose-700 font-mono-tabular mt-0.5">
              {flaggedItems.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <div className="text-xs text-slate-500 truncate">
              {at.stats.pricesNeedReview}
            </div>
            <div className="text-xl font-bold text-amber-700 font-mono-tabular mt-0.5">
              {pendingPricesCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <div className="text-xs text-slate-500 truncate">
              {at.stats.activeAlerts}
            </div>
            <div className="text-xl font-bold text-emerald-700 font-mono-tabular mt-0.5">
              {activeAlertsCount}
            </div>
          </div>
        </div>

        {/* 4-Tab Admin Switcher */}
        <div
          role="tablist"
          aria-label={at.headerTitle}
          className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl"
        >
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSubTab(tab.id)}
                className={`min-h-[44px] px-3 py-2 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0F2342] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
                <span
                  className={`font-mono-tabular text-xs ${
                    active ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Moderation Queue */}
      {activeSubTab === 'verification' && (
        <VerificationQueueSection
          requests={verificationRequests}
          loading={loadingVerifications}
          t={t}
          at={at}
        />
      )}

      {activeSubTab === 'flagged' && (
        <FlaggedListingsSection
          flaggedItems={flaggedItems}
          loading={loadingFlagged}
          t={t}
          at={at}
        />
      )}

      {activeSubTab === 'priceReview' && (
        <PriceReviewSection
          products={products}
          loading={loadingProducts}
          t={t}
          at={at}
        />
      )}

      {activeSubTab === 'announcements' && (
        <AnnouncementsPublisherSection
          announcements={announcements}
          loading={loadingAnnouncements}
          language={language}
          t={t}
          at={at}
        />
      )}
    </div>
  );
}
