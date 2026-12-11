import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Car,
  ChevronRight,
  ClipboardCheck,
  Megaphone,
  Plus,
  Scale,
  ShoppingBasket,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
  doc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { TranslationDictionary } from '../i18n/translations';
import type {
  Announcement,
  AnnouncementCity,
  AnnouncementUrgency,
  LanguageCode,
  TabId,
} from '../types';
import { VerificationBadge } from './VerificationBadge';

interface HomeTabProps {
  language: LanguageCode;
  t: TranslationDictionary;
  onNavigate: (tab: TabId, serviceTopic?: 'aimaChecklist' | 'lawyers' | 'transport' | 'trades') => void;
}

const BANNER_URL = '/src/assets/images/saathi_community_banner_1796972058821.jpg';

const ANNOUNCEMENT_CITIES: AnnouncementCity[] = [
  'All Portugal',
  'Lisbon',
  'Porto',
  'Braga',
  'Faro',
  'Setúbal',
  'Coimbra',
];

export function HomeTab({ language, t, onNavigate }: HomeTabProps) {
  const { user, profile, verificationRequest, isAdmin } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);
  const [announcementsError, setAnnouncementsError] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [publishError, setPublishError] = useState('');

  const [formState, setFormState] = useState({
    titleEn: '',
    titlePt: '',
    titleNe: '',
    bodyEn: '',
    bodyPt: '',
    bodyNe: '',
    city: 'All Portugal' as AnnouncementCity,
    urgency: 'urgent' as AnnouncementUrgency,
  });

  const loadAnnouncements = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'announcements'),
        orderBy('publishedAt', 'desc'),
        limit(20)
      );
      const snapshot = await getDocs(q);
      const docs = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Announcement, 'id'>),
        }))
        .filter((item) => item.isArchived !== true)
        .slice(0, 10);
      setAnnouncements(docs);
      setAnnouncementsError(false);
    } catch (error) {
      setAnnouncementsError(true);
      console.warn('Announcements read issue:', error);
    } finally {
      setLoadingAnnouncements(false);
    }
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  const firstName = profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0];

  const handleSeedInitialBulletins = async () => {
    if (!user || !isAdmin || seeding) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      const samples: Omit<Announcement, 'id' | 'publishedAt'>[] = [
        {
          titleEn: 'AIMA Biometrics: Carry Updated 6-Month Social Security Extract',
          titlePt: 'Biometria AIMA: Leve Extrato de Remunerações dos Últimos 6 Meses',
          titleNe: 'AIMA बायोमेट्रिक्स: पछिल्लो ६ महिनाको सामाजिक सुरक्षा विवरण साथमा लैजानुहोस्',
          bodyEn:
            'Regional AIMA desks in Lisbon, Setúbal, and Faro are requesting a freshly printed Segurança Social Direta extract along with Finanças NIF proof.',
          bodyPt:
            'Os balcões da AIMA em Lisboa, Setúbal e Faro estão a solicitar o extrato atualizado da Segurança Social Direta e comprovativo de NIF.',
          bodyNe:
            'लिस्बन, सेतुबल र फारोका AIMA केन्द्रहरूले हालै प्रिन्ट गरिएको Segurança Social Direta विवरण र NIF कागजात मागिरहेका छन्।',
          city: 'All Portugal',
          urgency: 'urgent',
          authorId: user.uid,
        },
        {
          titleEn: 'Official Fee Reminder: Never Pay Cash Brokers for Slots',
          titlePt: 'Aviso Oficial: Nunca Pague a Intermediários por Agendamentos',
          titleNe: 'आधिकारिक चेतावनी: अपोइन्टमेन्टका लागि दलाललाई नगद पैसा नदिनुहोस्',
          bodyEn:
            'Appointments are issued strictly through official AIMA channels. Report suspicious middlemen requesting upfront deposits in WhatsApp groups.',
          bodyPt:
            'Os agendamentos são feitos apenas pelos canais oficiais da AIMA. Denuncie intermediários que peçam pagamentos antecipados.',
          bodyNe:
            'सबै अपोइन्टमेन्टहरू आधिकारिक AIMA माध्यमबाट मात्र जारी हुन्छन्। अग्रिम पैसा माग्ने संदिग्ध बिचौलियाबाट सावधान रहनुहोस्।',
          city: 'Lisbon',
          urgency: 'advisory',
          authorId: user.uid,
        },
        {
          titleEn: 'Braga & Porto Municipal Citizen Desk Extended Hours',
          titlePt: 'Horário Alargado nas Lojas do Cidadão de Braga e Porto',
          titleNe: 'ब्रागा र पोर्टो नागरिक सेवा केन्द्रको समय विस्तार',
          bodyEn:
            'Local Espaço Cidadão counters in Braga and Porto are processing address updates and NISS consultations with morning walk-in tickets.',
          bodyPt:
            'Os balcões Espaço Cidadão em Braga e Porto estão a emitir senhas matinais para atualização de morada e consultas NISS.',
          bodyNe:
            'ब्रागा र पोर्टोका Espaço Cidadão काउन्टरहरूमा बिहानको टोकनमार्फत ठेगाना अद्यावधिक र NISS परामर्श सेवा उपलब्ध छ।',
          city: 'Porto',
          urgency: 'update',
          authorId: user.uid,
        },
      ];

      samples.forEach((item) => {
        const ref = doc(collection(db, 'announcements'));
        batch.set(ref, {
          ...item,
          publishedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      await loadAnnouncements();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'announcements');
    } finally {
      setSeeding(false);
    }
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;

    const titleEn = formState.titleEn.trim();
    const bodyEn = formState.bodyEn.trim();
    if (!titleEn || !bodyEn) {
      setPublishError('English title and message are required.');
      return;
    }

    setPublishing(true);
    setPublishError('');
    try {
      await addDoc(collection(db, 'announcements'), {
        titleEn: titleEn.slice(0, 120),
        titlePt: (formState.titlePt.trim() || titleEn).slice(0, 120),
        titleNe: (formState.titleNe.trim() || titleEn).slice(0, 160),
        bodyEn: bodyEn.slice(0, 500),
        bodyPt: (formState.bodyPt.trim() || bodyEn).slice(0, 500),
        bodyNe: (formState.bodyNe.trim() || bodyEn).slice(0, 600),
        city: formState.city,
        urgency: formState.urgency,
        authorId: user.uid,
        publishedAt: serverTimestamp(),
      });
      setShowPublishModal(false);
      await loadAnnouncements();
      setFormState({
        titleEn: '',
        titlePt: '',
        titleNe: '',
        bodyEn: '',
        bodyPt: '',
        bodyNe: '',
        city: 'All Portugal',
        urgency: 'urgent',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'announcements');
    } finally {
      setPublishing(false);
    }
  };

  const quickActions = [
    {
      id: 'aima',
      title: t.home.quickActions.aimaChecklist.title,
      subtitle: t.home.quickActions.aimaChecklist.subtitle,
      icon: ClipboardCheck,
      onClick: () => onNavigate('services', 'aimaChecklist'),
    },
    {
      id: 'lawyers',
      title: t.home.quickActions.findLawyers.title,
      subtitle: t.home.quickActions.findLawyers.subtitle,
      icon: Scale,
      onClick: () => onNavigate('services', 'lawyers'),
    },
    {
      id: 'ride',
      title: t.home.quickActions.bookRide.title,
      subtitle: t.home.quickActions.bookRide.subtitle,
      icon: Car,
      onClick: () => onNavigate('services', 'transport'),
    },
    {
      id: 'room',
      title: t.home.quickActions.findRoom.title,
      subtitle: t.home.quickActions.findRoom.subtitle,
      icon: BedDouble,
      onClick: () => onNavigate('housing'),
    },
    {
      id: 'prices',
      title: t.home.quickActions.comparePrices.title,
      subtitle: t.home.quickActions.comparePrices.subtitle,
      icon: ShoppingBasket,
      onClick: () => onNavigate('prices'),
    },
  ];

  const getLocalizedAnnouncement = (item: Announcement) => {
    if (language === 'pt') {
      return { title: item.titlePt || item.titleEn, body: item.bodyPt || item.bodyEn };
    }
    if (language === 'ne') {
      return { title: item.titleNe || item.titleEn, body: item.bodyNe || item.bodyEn };
    }
    return { title: item.titleEn, body: item.bodyEn };
  };

  const formatPublishedDate = (ts?: Announcement['publishedAt']) => {
    if (!ts || typeof ts.toDate !== 'function') return '';
    return ts.toDate().toLocaleDateString(
      language === 'pt' ? 'pt-PT' : language === 'ne' ? 'ne-NP' : 'en-GB',
      { day: 'numeric', month: 'short' }
    );
  };

  return (
    <div className="space-y-6">
      {/* Hero Dashboard Card */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0F2342] text-white border border-slate-800/40">
        {!bannerImgFailed && (
          <img
            src={BANNER_URL}
            alt="Praça do Comércio in Lisbon, Portugal"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B1B34] via-[#0F2342]/80 to-[#0F2342]/55"
        />
        <div className="relative p-5 sm:p-7 space-y-4">
          {profile && (() => {
            const heroVerificationStatus =
              profile.verificationStatus === 'verified'
                ? 'verified'
                : verificationRequest?.status === 'pending'
                ? 'pending'
                : profile.verificationStatus;
            return (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                <span>{t.cities[profile.city]}</span>
                <span aria-hidden="true">·</span>
                <span>{t.roles[profile.role]}</span>
                <span aria-hidden="true">·</span>
                <VerificationBadge
                  status={heroVerificationStatus}
                  label={t.verificationStatuses[heroVerificationStatus]}
                />
              </div>
            );
          })()}

          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {firstName ? t.home.greetingNamed(firstName) : t.home.greetingGuest}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {t.home.heroSubtitle}
            </p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-white text-[#0F2342] font-semibold text-sm px-4 py-2.5 hover:bg-slate-100 active:scale-[0.99] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>
                {user ? t.home.heroActionProfile : t.home.heroActionSignIn}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Safety Reminder Banner */}
      <section
        aria-label={t.home.safetyTitle}
        className="rounded-2xl bg-amber-50 border border-amber-200 p-4 sm:p-5 space-y-2.5"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <h2 className="text-sm sm:text-base font-bold text-amber-950">
              {t.home.safetyTitle}
            </h2>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              {t.home.safetyBody}
            </p>
          </div>
        </div>
        <div className="pl-12">
          <button
            type="button"
            onClick={() => onNavigate('services', 'lawyers')}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-900 underline underline-offset-4 hover:text-amber-950"
          >
            <span>{t.home.safetyAction}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </section>

      {/* Quick-Action Shortcuts */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          {t.home.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={action.onClick}
                className="min-h-[68px] w-full text-left bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3.5 hover:border-[#0F2342]/35 active:scale-[0.99] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2342]"
              >
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#0F2342] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {action.title}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    {action.subtitle}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Urgent Community Announcements (Firestore) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t.home.announcementsTitle}
            </h2>
            <p className="text-xs text-slate-500">
              {t.home.announcementsSubtitle}
            </p>
          </div>
          {isAdmin && (
            <div className="flex items-center gap-2">
              {announcements.length === 0 && (
                <button
                  type="button"
                  onClick={handleSeedInitialBulletins}
                  disabled={seeding}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  {seeding ? t.common.loading : t.home.adminSeedBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPublishModal(true)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2342] text-white text-xs font-semibold hover:bg-[#16315C]"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t.home.adminPublishBtn}</span>
              </button>
            </div>
          )}
        </div>

        {loadingAnnouncements ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 text-sm text-slate-500">
            {t.common.loading}
          </div>
        ) : announcementsError ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 text-sm text-slate-600">
            {t.home.announcementsError}
          </div>
        ) : announcements.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-3">
            <Megaphone className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.home.announcementsEmpty}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {announcements.map((item) => {
              const localized = getLocalizedAnnouncement(item);
              const dateLabel = formatPublishedDate(item.publishedAt);
              const urgencyLabel = t.home.urgencyLabels[item.urgency];
              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span
                      className={
                        item.urgency === 'urgent'
                          ? 'font-semibold text-amber-800'
                          : item.urgency === 'advisory'
                          ? 'font-semibold text-[#0F2342]'
                          : 'font-semibold text-emerald-700'
                      }
                    >
                      {urgencyLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.city === 'All Portugal'
                        ? t.common.allCities
                        : t.cities[item.city] || item.city}
                    </span>
                    {dateLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{dateLabel}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {localized.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {localized.body}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Admin Publish Announcement Modal */}
      {showPublishModal && isAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-announcement-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3
                id="publish-announcement-title"
                className="text-lg font-bold text-slate-900"
              >
                {t.home.publishModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                aria-label={t.common.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishAnnouncement} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.home.publishFields.city}
                  </label>
                  <select
                    value={formState.city}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        city: e.target.value as AnnouncementCity,
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
                  >
                    {ANNOUNCEMENT_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c === 'All Portugal' ? t.common.allCities : t.cities[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.home.publishFields.urgency}
                  </label>
                  <select
                    value={formState.urgency}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        urgency: e.target.value as AnnouncementUrgency,
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
                  >
                    <option value="urgent">{t.home.urgencyLabels.urgent}</option>
                    <option value="advisory">{t.home.urgencyLabels.advisory}</option>
                    <option value="update">{t.home.urgencyLabels.update}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.home.publishFields.titleEn}
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={formState.titleEn}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, titleEn: e.target.value }))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.home.publishFields.bodyEn}
                </label>
                <textarea
                  required
                  rows={2}
                  maxLength={500}
                  value={formState.bodyEn}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, bodyEn: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.home.publishFields.titlePt}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={formState.titlePt}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, titlePt: e.target.value }))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.home.publishFields.bodyPt}
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={formState.bodyPt}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, bodyPt: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.home.publishFields.titleNe}
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={formState.titleNe}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, titleNe: e.target.value }))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.home.publishFields.bodyNe}
                </label>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={formState.bodyNe}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, bodyNe: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>

              {publishError && (
                <p className="text-xs text-red-600 font-medium">{publishError}</p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="flex-1 min-h-[44px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
                >
                  {publishing ? t.common.submitting : t.common.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
