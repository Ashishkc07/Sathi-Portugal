import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  Check,
  ExternalLink,
  Info,
  MapPin,
  Scale,
  Send,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { TranslationDictionary } from '../../i18n/translations';
import type { ConsultationRequest, LawyerProfile, TabId } from '../../types';

interface VerifiedLawyersSectionProps {
  t: TranslationDictionary;
  onNavigate: (tab: TabId) => void;
}

const SAMPLE_LAWYERS: Omit<LawyerProfile, 'createdAt'>[] = [
  {
    id: 'sample_lawyer_sofia_mendes',
    fullName: 'Dra. Sofia Mendes',
    lawFirm: 'Mendes & Associados Imigração',
    city: 'Lisbon',
    languages: ['Portuguese', 'English', 'Spanish'],
    consultationFee: '€50 / 30 min',
    cedulaNumber: '67185P',
    specialties: 'Art. 88/89, Residence Renewals, Family Reunification',
    isSample: true,
  },
  {
    id: 'sample_lawyer_rajesh_sharma',
    fullName: 'Dr. Rajesh Sharma',
    lawFirm: 'Lusitânia Global Legal',
    city: 'Lisbon',
    languages: ['English', 'Nepali', 'Hindi', 'Portuguese'],
    consultationFee: '€45 / 30 min',
    cedulaNumber: '59412L',
    specialties: 'Work Visas, AIMA Appeals, CPLP & Business Immigration',
    isSample: true,
  },
  {
    id: 'sample_lawyer_tiago_ferreira',
    fullName: 'Dr. Tiago Ferreira',
    lawFirm: 'Norte Direito & Mobilidade',
    city: 'Porto',
    languages: ['Portuguese', 'English', 'French'],
    consultationFee: '€55 / 45 min',
    cedulaNumber: '48209P',
    specialties: 'D2/D7 Visas, Nationality, Employer Compliance',
    isSample: true,
  },
  {
    id: 'sample_lawyer_beatriz_almeida',
    fullName: 'Dra. Beatriz Almeida',
    lawFirm: 'Almeida Costa Advogados',
    city: 'Faro',
    languages: ['Portuguese', 'English'],
    consultationFee: '€50 / 30 min',
    cedulaNumber: '61340F',
    specialties: 'Algarve Hospitality Contracts, AIMA Court Actions',
    isSample: true,
  },
];

type CityFilter = 'All' | 'Lisbon' | 'Porto' | 'Faro' | 'Braga';
const CITY_FILTERS: CityFilter[] = ['All', 'Lisbon', 'Porto', 'Faro', 'Braga'];

export function VerifiedLawyersSection({
  t,
  onNavigate,
}: VerifiedLawyersSectionProps) {
  const { user, authReady, profile } = useAuth();
  const [firestoreLawyers, setFirestoreLawyers] = useState<LawyerProfile[]>([]);
  const [hasFirestoreData, setHasFirestoreData] = useState(false);
  const [cityFilter, setCityFilter] = useState<CityFilter>('All');
  const [syncingSamples, setSyncingSamples] = useState(false);

  const [oaInfoLawyer, setOaInfoLawyer] = useState<LawyerProfile | null>(null);
  const [bookingLawyer, setBookingLawyer] = useState<LawyerProfile | null>(null);

  const [clientName, setClientName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [issueSummary, setIssueSummary] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  const [myRequests, setMyRequests] = useState<ConsultationRequest[]>([]);

  const loadLawyers = useCallback(async () => {
    try {
      const q = query(collection(db, 'lawyers'), limit(20));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LawyerProfile, 'id'>),
      }));
      setFirestoreLawyers(docs);
      setHasFirestoreData(docs.length > 0);
    } catch (error) {
      console.warn('Lawyers read issue:', error);
    }
  }, []);

  useEffect(() => {
    void loadLawyers();
  }, [loadLawyers]);

  useEffect(() => {
    if (!authReady || !user) {
      setMyRequests([]);
      return;
    }

    const q = query(
      collection(db, 'consultation_requests'),
      where('userId', '==', user.uid),
      limit(20)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ConsultationRequest, 'id'>),
        }));
        docs.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() ?? 0;
          const tB = b.createdAt?.toMillis?.() ?? 0;
          return tB - tA;
        });
        setMyRequests(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'consultation_requests');
      }
    );
    return unsub;
  }, [authReady, user]);

  useEffect(() => {
    if (profile) {
      setClientName((prev) => prev || profile.fullName);
      setWhatsapp((prev) => prev || profile.phone);
    } else if (user?.displayName) {
      setClientName((prev) => prev || user.displayName || '');
    }
  }, [profile, user]);

  const ensureSampleLawyersInFirestore = async () => {
    if (!user || !user.emailVerified) return;
    setSyncingSamples(true);
    try {
      const batch = writeBatch(db);
      let pendingWrites = 0;
      for (const sample of SAMPLE_LAWYERS) {
        const ref = doc(db, 'lawyers', sample.id);
        const existing = await getDoc(ref);
        if (!existing.exists()) {
          batch.set(ref, {
            fullName: sample.fullName,
            lawFirm: sample.lawFirm,
            city: sample.city,
            languages: sample.languages,
            consultationFee: sample.consultationFee,
            cedulaNumber: sample.cedulaNumber,
            specialties: sample.specialties,
            isSample: true,
            createdAt: serverTimestamp(),
          });
          pendingWrites += 1;
        }
      }
      if (pendingWrites > 0) {
        await batch.commit();
        await loadLawyers();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'lawyers');
    } finally {
      setSyncingSamples(false);
    }
  };

  const displayedLawyers: LawyerProfile[] = hasFirestoreData
    ? firestoreLawyers
    : SAMPLE_LAWYERS;

  const filteredLawyers =
    cityFilter === 'All'
      ? displayedLawyers
      : displayedLawyers.filter((l) => l.city === cityFilter);

  const openBookingModal = (lawyer: LawyerProfile) => {
    setBookingError('');
    setBookingSuccess('');
    setBookingLawyer(lawyer);
  };

  const handleSubmitConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingLawyer) return;

    if (!user || !user.emailVerified) {
      setBookingError(t.common.signInRequired);
      return;
    }

    const cleanName = clientName.trim().slice(0, 100);
    const cleanWhatsapp = whatsapp.trim().slice(0, 30);
    const cleanIssue = issueSummary.trim().slice(0, 600);
    const cleanDate = preferredDate.trim().slice(0, 20);

    if (!cleanName || cleanWhatsapp.length < 5 || cleanIssue.length < 5 || !cleanDate) {
      setBookingError('Please fill in all fields (WhatsApp and issue summary require at least 5 characters).');
      return;
    }

    setSubmittingBooking(true);
    setBookingError('');
    try {
      if (!hasFirestoreData) {
        await ensureSampleLawyersInFirestore();
      }

      await addDoc(collection(db, 'consultation_requests'), {
        userId: user.uid,
        lawyerId: bookingLawyer.id,
        lawyerName: bookingLawyer.fullName.slice(0, 100),
        cedulaNumber: bookingLawyer.cedulaNumber.slice(0, 20),
        clientName: cleanName,
        whatsapp: cleanWhatsapp,
        issueSummary: cleanIssue,
        preferredDate: cleanDate,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setBookingLawyer(null);
      setIssueSummary('');
      setBookingSuccess(t.services.lawyers.bookingSuccessMsg);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'consultation_requests');
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Directory Header & City Filter */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {t.services.lawyers.directoryTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t.services.lawyers.directorySubtitle}
            </p>
          </div>
          {!hasFirestoreData && user && user.emailVerified && (
            <button
              type="button"
              onClick={() => void ensureSampleLawyersInFirestore()}
              disabled={syncingSamples}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              {syncingSamples ? t.common.loading : t.services.lawyers.syncSamplesBtn}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {CITY_FILTERS.map((city) => {
            const active = cityFilter === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => setCityFilter(city)}
                aria-pressed={active}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0F2342] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {city === 'All' ? t.services.lawyers.cityFilterAll : t.cities[city]}
              </button>
            );
          })}
        </div>
      </section>

      {bookingSuccess && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-2.5 text-sm font-medium text-emerald-900">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{bookingSuccess}</span>
        </div>
      )}

      {/* Lawyer Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredLawyers.map((lawyer) => (
          <article
            key={lawyer.id}
            className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      {lawyer.fullName}
                    </h3>
                    <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
                    <span>{lawyer.lawFirm}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <MapPin className="w-3 h-3 text-[#0F2342]" />
                      {t.cities[lawyer.city]}
                    </span>
                  </div>
                </div>
                <div className="font-mono-tabular text-xs font-bold text-[#0F2342] bg-slate-100 px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0">
                  {lawyer.consultationFee}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {lawyer.specialties}
              </p>

              {/* Languages Spoken Badges */}
              <div className="flex flex-wrap gap-1.5">
                {lawyer.languages.map((lang) => (
                  <span
                    key={lang}
                    className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
                  >
                    {lang}
                  </span>
                ))}
              </div>

              {/* Mandatory OA Cédula + Verify Info Button */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <div className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-[#0F2342] shrink-0" />
                  <span>{t.services.lawyers.cedulaLabel}:</span>
                  <span className="font-mono-tabular font-bold text-slate-900">
                    {lawyer.cedulaNumber}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOaInfoLawyer(lawyer)}
                  className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-colors"
                >
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.services.lawyers.verifyOnOaBtn}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openBookingModal(lawyer)}
              className="w-full min-h-[46px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold px-4 py-2.5 hover:bg-[#16315C] active:scale-[0.99] transition-all"
            >
              {t.services.lawyers.requestConsultationBtn}
            </button>
          </article>
        ))}
      </section>

      {/* User's Submitted Consultation Requests */}
      {myRequests.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            {t.services.lawyers.myBookingsTitle}
          </h3>
          <div className="divide-y divide-slate-100">
            {myRequests.map((req) => (
              <div
                key={req.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {req.lawyerName}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-mono-tabular">{req.preferredDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[240px]">{req.issueSummary}</span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                  {t.services.lawyers.bookingStatusPending}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* OA Portal Verification Info Modal */}
      {oaInfoLawyer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="oa-verify-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="font-mono-tabular text-xs font-bold text-emerald-700">
                  {t.services.lawyers.cedulaLabel}: {oaInfoLawyer.cedulaNumber}
                </div>
                <h3
                  id="oa-verify-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {t.services.lawyers.oaModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOaInfoLawyer(null)}
                aria-label={t.common.close}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {t.services.lawyers.oaModalBody}
            </p>

            <ol className="space-y-2">
              {t.services.lawyers.oaModalSteps.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700"
                >
                  <span className="font-mono-tabular font-bold text-[#0F2342]">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="flex items-center justify-between gap-3 pt-1">
              <a
                href="https://portal.oa.pt/advogados/pesquisa-de-advogados/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2342] underline underline-offset-4"
              >
                <span>{t.services.lawyers.oaPortalLinkLabel}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
              <button
                type="button"
                onClick={() => setOaInfoLawyer(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F2342] text-white text-sm font-semibold"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Consultation Modal */}
      {bookingLawyer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="consultation-modal-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3
                  id="consultation-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {t.services.lawyers.modalTitle(bookingLawyer.fullName)}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {t.services.lawyers.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingLawyer(null)}
                aria-label={t.common.close}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!user || !user.emailVerified ? (
              <div className="space-y-3">
                <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-4">
                  {t.common.signInRequired}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingLawyer(null);
                    onNavigate('profile');
                  }}
                  className="w-full min-h-[48px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold"
                >
                  {t.common.goToProfile}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitConsultation} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.services.lawyers.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={t.services.lawyers.namePlaceholder}
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.services.lawyers.whatsappLabel}
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={5}
                      maxLength={30}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder={t.services.lawyers.whatsappPlaceholder}
                      className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.services.lawyers.dateLabel}
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular bg-white"
                      />
                      <Calendar className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-3.5 hidden" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.services.lawyers.issueLabel}
                  </label>
                  <textarea
                    required
                    rows={3}
                    minLength={5}
                    maxLength={600}
                    value={issueSummary}
                    onChange={(e) => setIssueSummary(e.target.value)}
                    placeholder={t.services.lawyers.issuePlaceholder}
                    className="w-full rounded-xl border border-slate-300 p-3.5 text-sm"
                  />
                </div>

                {bookingError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                    {bookingError}
                  </p>
                )}

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingLawyer(null)}
                    className="flex-1 min-h-[46px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingBooking}
                    className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>
                      {submittingBooking
                        ? t.common.submitting
                        : t.services.lawyers.submitBookingBtn}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
