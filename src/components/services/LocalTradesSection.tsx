import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Star,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { TRADES_TRANSLATIONS } from '../../i18n/tradesTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  TRADE_CATEGORIES,
  type LanguageCode,
  type PortugalCity,
  type TabId,
  type TradeCategory,
  type Tradesperson,
} from '../../types';
import { TradeReviewsModal } from './TradeReviewsModal';
import { RegisterTradeModal } from './RegisterTradeModal';

export const SAMPLE_TRADESPEOPLE: Omit<
  Tradesperson,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'sample_trade_lisbon_electrician',
    providerId: 'sample_provider_bikram',
    providerName: 'Bikram Tamang',
    category: 'Electrician',
    citiesServed: ['Lisbon', 'Setúbal'],
    languages: ['Nepali', 'English', 'Portuguese', 'Hindi'],
    callOutFee: 20,
    hourlyRate: 25,
    rateLabel: 'Hourly: €25/hr',
    emergencyAvailable: true,
    phone: '+351912340111',
    whatsapp: '+351912340111',
    bio: 'DGEG-certified electrician for breaker boxes, outlets, lighting, and urgent power fault diagnostics.',
    verificationStatus: 'verified',
    averageRating: 4.9,
    reviewCount: 14,
    isSample: true,
  },
  {
    id: 'sample_trade_porto_plumber',
    providerId: 'sample_provider_carlos',
    providerName: 'Carlos Oliveira',
    category: 'Plumber',
    citiesServed: ['Porto', 'Braga'],
    languages: ['Portuguese', 'English'],
    callOutFee: 25,
    hourlyRate: 30,
    rateLabel: 'Hourly: €30/hr',
    emergencyAvailable: true,
    phone: '+351912340222',
    whatsapp: '+351912340222',
    bio: 'Water heater (esquentador) repair, kitchen/bath leak detection, and blocked drain clearing across Grande Porto.',
    verificationStatus: 'verified',
    averageRating: 4.8,
    reviewCount: 11,
    isSample: true,
  },
  {
    id: 'sample_trade_lisbon_movers',
    providerId: 'sample_provider_ramesh',
    providerName: 'Ramesh Magar',
    category: 'Movers & Van',
    citiesServed: ['Lisbon', 'Porto', 'Setúbal'],
    languages: ['Nepali', 'English', 'Portuguese'],
    callOutFee: 15,
    hourlyRate: 35,
    rateLabel: 'Van + Driver: €35/hr',
    emergencyAvailable: false,
    phone: '+351912340333',
    whatsapp: '+351912340333',
    bio: 'Spacious cargo van for room moves, IKEA pickups, and inter-city apartment relocations.',
    verificationStatus: 'verified',
    averageRating: 4.9,
    reviewCount: 19,
    isSample: true,
  },
  {
    id: 'sample_trade_braga_handyman',
    providerId: 'sample_provider_nuno',
    providerName: 'Nuno Pereira',
    category: 'Handyman & Painting',
    citiesServed: ['Braga', 'Porto'],
    languages: ['Portuguese', 'English'],
    callOutFee: 15,
    hourlyRate: 22,
    rateLabel: 'Hourly: €22/hr',
    emergencyAvailable: false,
    phone: '+351912340444',
    whatsapp: '+351912340444',
    bio: 'Interior wall painting, door locks, curtains, and flat-pack furniture assembly with clean finish.',
    verificationStatus: 'verified',
    averageRating: 4.7,
    reviewCount: 8,
    isSample: true,
  },
  {
    id: 'sample_trade_lisbon_appliance',
    providerId: 'sample_provider_santosh',
    providerName: 'Santosh Lama',
    category: 'Appliance Repair',
    citiesServed: ['Lisbon', 'Faro'],
    languages: ['Nepali', 'Hindi', 'English', 'Portuguese'],
    callOutFee: 20,
    hourlyRate: 28,
    rateLabel: 'Hourly: €28/hr',
    emergencyAvailable: true,
    phone: '+351912340555',
    whatsapp: '+351912340555',
    bio: 'Washing machine, induction stove, and refrigerator repair for apartments and restaurants.',
    verificationStatus: 'verified',
    averageRating: 4.8,
    reviewCount: 9,
    isSample: true,
  },
];

const TRADE_CITY_FILTERS: ('All' | Exclude<PortugalCity, 'Coimbra' | 'Other'>)[] = [
  'All',
  'Lisbon',
  'Porto',
  'Braga',
  'Faro',
  'Setúbal',
];

interface LocalTradesSectionProps {
  language: LanguageCode;
  t: TranslationDictionary;
  onNavigate: (tab: TabId) => void;
}

export function LocalTradesSection({
  language,
  t,
  onNavigate,
}: LocalTradesSectionProps) {
  const { user } = useAuth();
  const tt = TRADES_TRANSLATIONS[language];

  const [tradespeople, setTradespeople] = useState<Tradesperson[]>([]);
  const [hasFirestoreData, setHasFirestoreData] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncingSamples, setSyncingSamples] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState<'All' | TradeCategory>('All');
  const [cityFilter, setCityFilter] = useState<'All' | PortugalCity>('All');
  const [emergencyOnly, setEmergencyOnly] = useState(false);

  const [activeReviewTrade, setActiveReviewTrade] =
    useState<Tradesperson | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const loadTradespeople = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'tradespeople'),
        orderBy('averageRating', 'desc'),
        limit(40)
      );
      const snap = await getDocs(q);
      const docs = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Tradesperson, 'id'>),
      }));
      setTradespeople(docs);
      setHasFirestoreData(docs.length > 0);
    } catch (error) {
      console.warn('Tradespeople read issue:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTradespeople();
  }, [loadTradespeople]);

  const ensureSamplesInFirestore = async () => {
    if (!user || !user.emailVerified) return;
    setSyncingSamples(true);
    try {
      const batch = writeBatch(db);
      let pending = 0;
      for (const sample of SAMPLE_TRADESPEOPLE) {
        const ref = doc(db, 'tradespeople', sample.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          batch.set(ref, {
            providerId: sample.providerId,
            providerName: sample.providerName,
            category: sample.category,
            citiesServed: sample.citiesServed,
            languages: sample.languages,
            callOutFee: sample.callOutFee,
            hourlyRate: sample.hourlyRate,
            rateLabel: sample.rateLabel,
            emergencyAvailable: sample.emergencyAvailable,
            phone: sample.phone,
            whatsapp: sample.whatsapp,
            bio: sample.bio,
            verificationStatus: sample.verificationStatus,
            averageRating: sample.averageRating,
            reviewCount: sample.reviewCount,
            isSample: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          pending += 1;
        }
      }
      if (pending > 0) {
        await batch.commit();
        await loadTradespeople();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tradespeople');
    } finally {
      setSyncingSamples(false);
    }
  };

  const activeList = hasFirestoreData ? tradespeople : SAMPLE_TRADESPEOPLE;

  const filtered = activeList.filter((item) => {
    if (categoryFilter !== 'All' && item.category !== categoryFilter) {
      return false;
    }
    if (cityFilter !== 'All' && !item.citiesServed.includes(cityFilter)) {
      return false;
    }
    if (emergencyOnly && !item.emergencyAvailable) {
      return false;
    }
    return true;
  });

  const buildWhatsappHref = (provider: Tradesperson) => {
    const digits = provider.whatsapp.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      tt.whatsappMessageTemplate(
        provider.providerName,
        tt.categories[provider.category]
      )
    );
    return `https://wa.me/${digits}?text=${msg}`;
  };

  const buildTelHref = (phone: string) => {
    return `tel:${phone.replace(/[^0-9+]/g, '')}`;
  };

  return (
    <div className="space-y-4">
      {/* Section Header + Register CTA */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">
              {tt.sectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {tt.sectionSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRegisterModal(true)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2342] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 hover:bg-[#16315C] active:scale-[0.99] transition-all shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{tt.listTradeBtn}</span>
          </button>
        </div>

        {/* Horizontal Category Filter Bar */}
        <div
          role="group"
          aria-label={tt.sectionTitle}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          <button
            type="button"
            aria-pressed={categoryFilter === 'All'}
            onClick={() => setCategoryFilter('All')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === 'All'
                ? 'bg-[#0F2342] text-white'
                : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            {tt.allTradesLabel}
          </button>

          {TRADE_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F2342] text-white'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {tt.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* City Dropdown + Emergency Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="sm:w-56">
            <select
              aria-label={tt.allCitiesLabel}
              value={cityFilter}
              onChange={(e) =>
                setCityFilter(e.target.value as 'All' | PortugalCity)
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800"
            >
              {TRADE_CITY_FILTERS.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? tt.allCitiesLabel : t.cities[c]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            aria-pressed={emergencyOnly}
            onClick={() => setEmergencyOnly((prev) => !prev)}
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
              emergencyOnly
                ? 'bg-amber-100 border-amber-400 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Zap
              className={`w-4 h-4 shrink-0 ${
                emergencyOnly ? 'text-amber-700' : 'text-slate-500'
              }`}
            />
            <span>{tt.emergencyToggleLabel}</span>
          </button>

          {!hasFirestoreData && user && user.emailVerified && (
            <button
              type="button"
              onClick={() => void ensureSamplesInFirestore()}
              disabled={syncingSamples}
              className="min-h-[44px] sm:ml-auto px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
            >
              {syncingSamples ? t.common.loading : tt.syncSamplesBtn}
            </button>
          )}
        </div>
      </section>

      {feedbackMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs sm:text-sm font-medium text-emerald-900">
          {feedbackMsg}
        </div>
      )}

      {/* Tradespeople Directory Cards */}
      {loading && tradespeople.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
          {t.common.loading}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
          {tt.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((pro) => (
            <article
              key={pro.id}
              className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {/* Top Name & Verification Row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {pro.providerName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0F2342]/8 text-[#0F2342] text-xs font-semibold">
                        <Wrench className="w-3 h-3 shrink-0" />
                        <span>{tt.categories[pro.category]}</span>
                      </span>

                      {pro.emergencyAvailable && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                          <Zap className="w-3 h-3 text-amber-700 shrink-0" />
                          <span>{tt.emergencyBadge}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {pro.verificationStatus === 'verified' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shrink-0">
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{tt.verifiedProBadge}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold shrink-0">
                      <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{tt.pendingProBadge}</span>
                    </span>
                  )}
                </div>

                {/* Cities Served & Languages */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0F2342] shrink-0" />
                    <span>
                      <strong className="text-slate-800">
                        {tt.citiesServedLabel}:
                      </strong>{' '}
                      {pro.citiesServed
                        .map((c) => t.cities[c] || c)
                        .join(', ')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-700">
                      {tt.languagesLabel}:
                    </span>
                    {pro.languages.map((lang) => (
                      <span
                        key={lang}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>

                {pro.bio && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {pro.bio}
                  </p>
                )}

                {/* Transparent Pricing Box */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {tt.pricingBoxTitle}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-600">
                        {tt.callOutLabel}:
                      </span>
                      <span className="font-mono-tabular font-bold text-slate-900">
                        €{pro.callOutFee}
                      </span>
                    </div>
                    <span className="text-slate-300" aria-hidden="true">
                      |
                    </span>
                    <div className="font-mono-tabular font-bold text-[#0F2342]">
                      {pro.rateLabel}
                    </div>
                  </div>
                </div>

                {/* Star Rating & Reviews Drawer Trigger */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                    {pro.reviewCount > 0 ? (
                      <>
                        <span className="font-mono-tabular font-bold text-slate-900 text-sm">
                          {pro.averageRating.toFixed(1)}
                        </span>
                        <span className="text-slate-500">
                          ({tt.reviewsCountText(pro.reviewCount)})
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-500 font-medium">
                        {tt.noReviewsYet}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveReviewTrade(pro)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0F2342] hover:bg-slate-50"
                  >
                    {tt.readWriteReviewsBtn}
                  </button>
                </div>
              </div>

              {/* Direct Call & WhatsApp Quote Buttons */}
              <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                <a
                  href={buildTelHref(pro.phone)}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#0F2342] shrink-0" />
                  <span>{tt.callBtn}</span>
                </a>

                <a
                  href={buildWhatsappHref(pro)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-emerald-800 active:scale-[0.99] transition-all whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{tt.whatsappQuoteBtn}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Peer Reviews Drawer / Modal */}
      {activeReviewTrade && (
        <TradeReviewsModal
          trade={activeReviewTrade}
          hasFirestoreData={hasFirestoreData}
          onEnsureSamples={ensureSamplesInFirestore}
          onRefreshTrades={loadTradespeople}
          onClose={() => setActiveReviewTrade(null)}
          onNavigate={onNavigate}
          t={t}
          tt={tt}
        />
      )}

      {/* List Your Trade Service Modal */}
      {showRegisterModal && (
        <RegisterTradeModal
          onClose={() => setShowRegisterModal(false)}
          onSuccess={async (msg) => {
            setFeedbackMsg(msg);
            await loadTradespeople();
          }}
          onNavigate={onNavigate}
          t={t}
          tt={tt}
        />
      )}
    </div>
  );
}
