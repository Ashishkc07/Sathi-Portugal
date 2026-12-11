import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Home,
  Plus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { HOUSING_TRANSLATIONS } from '../i18n/housingTranslations';
import type { TranslationDictionary } from '../i18n/translations';
import type {
  HousingListing,
  HousingSubTabId,
  JobListing,
  LanguageCode,
  PortugalCity,
  TabId,
} from '../types';
import { RoomsMarketplaceSection } from './housing/RoomsMarketplaceSection';
import { JobsBoardSection } from './housing/JobsBoardSection';
import { CreateListingModal } from './housing/CreateListingModal';

const HOUSING_CITIES: ('All' | Exclude<PortugalCity, 'Other'>)[] = [
  'All',
  'Lisbon',
  'Porto',
  'Braga',
  'Faro',
  'Setúbal',
  'Coimbra',
];

interface HousingTabProps {
  language: LanguageCode;
  t: TranslationDictionary;
  onNavigate: (tab: TabId) => void;
}

export function HousingTab({ language, t, onNavigate }: HousingTabProps) {
  const ht = HOUSING_TRANSLATIONS[language];

  const [subTab, setSubTab] = useState<HousingSubTabId>('rooms');
  const [cityFilter, setCityFilter] = useState<'All' | PortugalCity>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [safetyExpanded, setSafetyExpanded] = useState(true);

  const [housingListings, setHousingListings] = useState<HousingListing[]>([]);
  const [hasFirestoreRooms, setHasFirestoreRooms] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(true);

  const [jobListings, setJobListings] = useState<JobListing[]>([]);
  const [hasFirestoreJobs, setHasFirestoreJobs] = useState(false);
  const [loadingJobs, setLoadingJobs] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState('');

  const loadHousingListings = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'housing_listings'),
        orderBy('createdAt', 'desc'),
        limit(30)
      );
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<HousingListing, 'id'>),
      }));
      setHousingListings(docs);
      setHasFirestoreRooms(docs.length > 0);
    } catch (error) {
      console.warn('Housing listings read issue:', error);
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  const loadJobListings = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'job_listings'),
        orderBy('createdAt', 'desc'),
        limit(30)
      );
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<JobListing, 'id'>),
      }));
      setJobListings(docs);
      setHasFirestoreJobs(docs.length > 0);
    } catch (error) {
      console.warn('Job listings read issue:', error);
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    void loadHousingListings();
    void loadJobListings();
  }, [loadHousingListings, loadJobListings]);

  const handlePublished = async (
    targetType: HousingSubTabId,
    message: string
  ) => {
    setPublishFeedback(message);
    setSubTab(targetType);
    if (targetType === 'rooms') {
      await loadHousingListings();
    } else {
      await loadJobListings();
    }
  };

  const cityLabel = (city: 'All' | Exclude<PortugalCity, 'Other'>) => {
    if (city === 'All') return ht.allCitiesLabel;
    return t.cities[city];
  };

  return (
    <div className="space-y-4 pb-16">
      {/* Header & Segmented Toggle */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {ht.headerTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {ht.headerSubtitle}
          </p>
        </div>

        {/* Segmented Toggle: Rooms & Houses vs Local Jobs */}
        <div
          role="tablist"
          aria-label={ht.headerTitle}
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'rooms'}
            onClick={() => setSubTab('rooms')}
            className={`min-h-[44px] px-3 py-2 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              subTab === 'rooms'
                ? 'bg-[#0F2342] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>{ht.subTabs.rooms}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'jobs'}
            onClick={() => setSubTab('jobs')}
            className={`min-h-[44px] px-3 py-2 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              subTab === 'jobs'
                ? 'bg-[#0F2342] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" />
            <span>{ht.subTabs.jobs}</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={ht.searchPlaceholder}
            aria-label={ht.searchPlaceholder}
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

        {/* Horizontal Scrollable City Filter Bar */}
        <div
          role="group"
          aria-label={t.housing.cityFilterLabel}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          {HOUSING_CITIES.map((city) => {
            const active = cityFilter === city;
            return (
              <button
                key={city}
                type="button"
                aria-pressed={active}
                onClick={() => setCityFilter(city)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F2342] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {cityLabel(city)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Collapsible Anti-Scam Safety Banner */}
      <section className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-950 font-bold text-xs sm:text-sm">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{ht.safetyBannerTitle}</span>
          </div>
          <button
            type="button"
            aria-expanded={safetyExpanded}
            onClick={() => setSafetyExpanded((prev) => !prev)}
            className="min-h-[36px] inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100/80 whitespace-nowrap"
          >
            <span>
              {safetyExpanded ? ht.safetyHideBtn : ht.safetyShowBtn}
            </span>
            {safetyExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
        </div>

        {safetyExpanded && (
          <p className="text-xs sm:text-sm text-amber-950/90 leading-relaxed">
            {ht.safetyBannerBody}
          </p>
        )}
      </section>

      {publishFeedback && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-medium text-emerald-900">
          <span>{publishFeedback}</span>
          <button
            type="button"
            onClick={() => setPublishFeedback('')}
            aria-label={t.common.close}
            className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg hover:bg-emerald-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active Marketplace / Jobs Feed */}
      {subTab === 'rooms' ? (
        loadingRooms && housingListings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
            {t.common.loading}
          </div>
        ) : (
          <RoomsMarketplaceSection
            listings={housingListings}
            hasFirestoreData={hasFirestoreRooms}
            cityFilter={cityFilter}
            searchQuery={searchQuery}
            onRefresh={loadHousingListings}
            onNavigate={onNavigate}
            t={t}
            ht={ht}
          />
        )
      ) : loadingJobs && jobListings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
          {t.common.loading}
        </div>
      ) : (
        <JobsBoardSection
          listings={jobListings}
          hasFirestoreData={hasFirestoreJobs}
          cityFilter={cityFilter}
          searchQuery={searchQuery}
          onRefresh={loadJobListings}
          onNavigate={onNavigate}
          t={t}
          ht={ht}
        />
      )}

      {/* Floating + Post Listing Action Button */}
      <button
        type="button"
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-[76px] right-4 z-30 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#0F2342] text-white shadow-lg border border-[#1E3A6D] inline-flex items-center gap-2 text-sm font-semibold hover:bg-[#16315C] active:scale-[0.98] transition-all"
      >
        <Plus className="w-4 h-4 shrink-0" />
        <span>{ht.postListingFab}</span>
      </button>

      {/* Create New Listing Modal */}
      {showCreateModal && (
        <CreateListingModal
          initialType={subTab}
          hasFirestoreRooms={hasFirestoreRooms}
          hasFirestoreJobs={hasFirestoreJobs}
          onClose={() => setShowCreateModal(false)}
          onPublished={handlePublished}
          onNavigate={onNavigate}
          t={t}
          ht={ht}
        />
      )}
    </div>
  );
}
