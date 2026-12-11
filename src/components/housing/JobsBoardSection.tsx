import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Briefcase,
  Check,
  Clock,
  Flag,
  Globe,
  MapPin,
  Send,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { HousingTranslationBlock } from '../../i18n/housingTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import type { JobApplication, JobListing, PortugalCity, TabId } from '../../types';

export const SAMPLE_JOB_LISTINGS: Omit<JobListing, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'sample_job_lisbon_kitchen',
    title: 'Hotel Kitchen Assistant',
    companyName: 'Hotel Avenida Parque',
    city: 'Lisbon',
    payRate: '€920/month',
    workContract: true,
    languageRequirement: 'English OK',
    immediateStart: true,
    description:
      'Morning breakfast prep and dishwashing support in central Lisbon hotel. Meals on shift included; NIF and NISS required for formal contract.',
    posterId: 'sample_employer_beatriz',
    posterName: 'Beatriz Sousa',
    posterVerified: true,
    reportCount: 0,
    isSample: true,
  },
  {
    id: 'sample_job_porto_construction',
    title: 'Construction Helper (Servente)',
    companyName: 'NorteBuild Obras Lda',
    city: 'Porto',
    payRate: '€980/month',
    workContract: true,
    languageRequirement: 'Portuguese Required',
    immediateStart: true,
    description:
      'Interior renovation projects across Porto and Gaia. Full safety gear provided with Segurança Social contributions from day one.',
    posterId: 'sample_employer_antonio',
    posterName: 'António Silva',
    posterVerified: true,
    reportCount: 0,
    isSample: true,
  },
  {
    id: 'sample_job_braga_delivery',
    title: 'Local Van Delivery Driver',
    companyName: 'Minho Express Logística',
    city: 'Braga',
    payRate: '€7.50/hour',
    workContract: true,
    languageRequirement: 'Nepali / English OK',
    immediateStart: false,
    description:
      'Category B Portuguese/EU driving license required. Fixed daytime routes around Braga and Guimarães in company van.',
    posterId: 'sample_employer_dipak',
    posterName: 'Dipak Gurung',
    posterVerified: true,
    reportCount: 0,
    isSample: true,
  },
  {
    id: 'sample_job_faro_server',
    title: 'Restaurant Server / Waitstaff',
    companyName: 'Restaurante Maré Alta',
    city: 'Faro',
    payRate: '€950/month',
    workContract: true,
    languageRequirement: 'English OK',
    immediateStart: true,
    description:
      'Year-round waterfront dining room near Faro Marina. Full-time schedule with 2 consecutive days off per week.',
    posterId: 'sample_employer_sofia',
    posterName: 'Sofia Marques',
    posterVerified: false,
    reportCount: 0,
    isSample: true,
  },
];

interface JobsBoardSectionProps {
  listings: JobListing[];
  hasFirestoreData: boolean;
  cityFilter: 'All' | PortugalCity;
  searchQuery: string;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: TabId) => void;
  t: TranslationDictionary;
  ht: HousingTranslationBlock;
}

export function JobsBoardSection({
  listings,
  hasFirestoreData,
  cityFilter,
  searchQuery,
  onRefresh,
  onNavigate,
  t,
  ht,
}: JobsBoardSectionProps) {
  const { user, authReady, profile } = useAuth();
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set());
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [syncingSamples, setSyncingSamples] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Quick Application Modal
  const [applyingJob, setApplyingJob] = useState<JobListing | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [availability, setAvailability] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);
  const [appError, setAppError] = useState('');
  const [myApplications, setMyApplications] = useState<JobApplication[]>([]);

  useEffect(() => {
    if (profile) {
      setApplicantName((prev) => prev || profile.fullName);
      setWhatsapp((prev) => prev || profile.phone);
    } else if (user?.displayName) {
      setApplicantName((prev) => prev || user.displayName || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (!authReady || !user) {
      setMyApplications([]);
      return;
    }

    const q = query(
      collection(db, 'job_applications'),
      where('applicantId', '==', user.uid),
      limit(20)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<JobApplication, 'id'>),
        }));
        docs.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() ?? 0;
          const tB = b.createdAt?.toMillis?.() ?? 0;
          return tB - tA;
        });
        setMyApplications(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'job_applications');
      }
    );
    return unsub;
  }, [authReady, user]);

  const ensureSamplesInFirestore = async () => {
    if (!user || !user.emailVerified) return;
    setSyncingSamples(true);
    try {
      const batch = writeBatch(db);
      let pending = 0;
      for (const sample of SAMPLE_JOB_LISTINGS) {
        const ref = doc(db, 'job_listings', sample.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          batch.set(ref, {
            title: sample.title,
            companyName: sample.companyName,
            city: sample.city,
            payRate: sample.payRate,
            workContract: sample.workContract,
            languageRequirement: sample.languageRequirement,
            immediateStart: sample.immediateStart,
            description: sample.description,
            posterId: sample.posterId,
            posterName: sample.posterName,
            posterVerified: sample.posterVerified,
            reportCount: 0,
            isSample: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          pending += 1;
        }
      }
      if (pending > 0) {
        await batch.commit();
        await onRefresh();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'job_listings');
    } finally {
      setSyncingSamples(false);
    }
  };

  const handleReportJob = async (job: JobListing) => {
    setFeedbackMsg('');
    setErrorMsg('');

    if (!user || !user.emailVerified) {
      setErrorMsg(t.common.signInRequired);
      return;
    }

    setReportingId(job.id);
    try {
      if (!hasFirestoreData) {
        await ensureSamplesInFirestore();
      }

      const jobRef = doc(db, 'job_listings', job.id);
      const reportRef = doc(db, 'job_listings', job.id, 'reports', user.uid);

      await runTransaction(db, async (tx) => {
        const jobSnap = await tx.get(jobRef);
        if (!jobSnap.exists()) throw new Error('Job listing not found.');
        const reportSnap = await tx.get(reportRef);
        if (reportSnap.exists()) {
          throw new Error('You have already reported this listing.');
        }
        const currentCount = (jobSnap.data().reportCount as number) || 0;
        tx.update(jobRef, {
          reportCount: currentCount + 1,
          updatedAt: serverTimestamp(),
        });
        tx.set(reportRef, {
          reporterId: user.uid,
          createdAt: serverTimestamp(),
        });
      });

      setReportedIds((prev) => new Set(prev).add(job.id));
      setFeedbackMsg(ht.jobs.reportSuccessMsg);
      await onRefresh();
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('already reported')
      ) {
        setReportedIds((prev) => new Set(prev).add(job.id));
        setErrorMsg(error.message);
      } else {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `job_listings/${job.id}`
        );
      }
    } finally {
      setReportingId(null);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;

    if (!user || !user.emailVerified) {
      setAppError(t.common.signInRequired);
      return;
    }

    const cleanName = applicantName.trim().slice(0, 100);
    const cleanWhatsapp = whatsapp.trim().slice(0, 30);
    const cleanExp = experienceSummary.trim().slice(0, 600);
    const cleanAvail = availability.trim().slice(0, 100);

    if (
      !cleanName ||
      cleanWhatsapp.length < 5 ||
      cleanExp.length < 5 ||
      cleanAvail.length < 2
    ) {
      setAppError(
        'Please complete all fields (WhatsApp and experience require at least 5 characters).'
      );
      return;
    }

    setSubmittingApp(true);
    setAppError('');
    try {
      if (!hasFirestoreData) {
        await ensureSamplesInFirestore();
      }

      await addDoc(collection(db, 'job_applications'), {
        applicantId: user.uid,
        jobId: applyingJob.id,
        jobTitle: applyingJob.title.slice(0, 120),
        companyName: applyingJob.companyName.slice(0, 120),
        posterId: applyingJob.posterId,
        applicantName: cleanName,
        whatsapp: cleanWhatsapp,
        experienceSummary: cleanExp,
        availability: cleanAvail,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setApplyingJob(null);
      setExperienceSummary('');
      setAvailability('');
      setFeedbackMsg(ht.jobs.applicationSuccessMsg);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'job_applications');
    } finally {
      setSubmittingApp(false);
    }
  };

  const activeJobs = hasFirestoreData ? listings : SAMPLE_JOB_LISTINGS;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = activeJobs.filter((item) => {
    if (cityFilter !== 'All' && item.city !== cityFilter) return false;
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.companyName.toLowerCase().includes(normalizedQuery) ||
      item.city.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="space-y-4">
      {!hasFirestoreData && user && user.emailVerified && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void ensureSamplesInFirestore()}
            disabled={syncingSamples}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            {syncingSamples ? t.common.loading : ht.jobs.syncSamplesBtn}
          </button>
        </div>
      )}

      {feedbackMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs sm:text-sm font-medium text-emerald-900">
          {feedbackMsg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
          <span>{errorMsg}</span>
          {(!user || !user.emailVerified) && (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0F2342] text-white text-xs font-semibold"
            >
              {t.common.goToProfile}
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
          {ht.jobs.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((job) => {
            const isFlagged = job.reportCount >= 3;
            const alreadyReported = reportedIds.has(job.id);

            return (
              <article
                key={job.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {isFlagged && (
                    <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-amber-950">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>{ht.jobs.flaggedWarning(job.reportCount)}</span>
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {job.title}
                      </h3>
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                          <Briefcase className="w-3.5 h-3.5 text-[#0F2342] shrink-0" />
                          <span>{job.companyName}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{t.cities[job.city]}</span>
                        </span>
                      </div>
                    </div>

                    <div className="font-mono-tabular text-xs sm:text-sm font-bold text-[#0F2342] bg-slate-100 px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0">
                      {job.payRate}
                    </div>
                  </div>

                  {job.description && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {job.description}
                    </p>
                  )}

                  {/* Contract & Language Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {job.workContract && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>{ht.jobs.workContract}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-800 text-xs font-medium">
                      <Globe className="w-3 h-3 text-[#0F2342] shrink-0" />
                      <span>{ht.jobs.languages[job.languageRequirement]}</span>
                    </span>
                    {job.immediateStart && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                        <Clock className="w-3 h-3 text-amber-700 shrink-0" />
                        <span>{ht.jobs.immediateStart}</span>
                      </span>
                    )}
                  </div>

                  {/* Poster Verification */}
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900">
                      {job.posterName}
                    </span>
                    {job.posterVerified ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{ht.jobs.verifiedEmployer}</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 font-medium">
                        {ht.jobs.memberEmployer}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAppError('');
                      setApplyingJob(job);
                    }}
                    className="flex-1 min-h-[46px] rounded-xl bg-[#0F2342] text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 hover:bg-[#16315C] active:scale-[0.99] transition-all whitespace-nowrap"
                  >
                    {ht.jobs.applyBtn}
                  </button>

                  <button
                    type="button"
                    disabled={alreadyReported || reportingId === job.id}
                    onClick={() => void handleReportJob(job)}
                    className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold px-3 py-2.5 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Flag className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {alreadyReported
                        ? ht.jobs.reportedBtn
                        : ht.jobs.reportListingBtn}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* User's Submitted Job Applications */}
      {myApplications.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            {ht.jobs.myApplicationsTitle}
          </h3>
          <div className="divide-y divide-slate-100">
            {myApplications.map((app) => (
              <div
                key={app.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {app.jobTitle}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{app.companyName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[220px]">
                      {app.availability}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  {ht.jobs.applicationPendingBadge}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Job Application Modal */}
      {applyingJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-apply-modal-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3
                  id="job-apply-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {ht.jobs.applyModalTitle(applyingJob.title)}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {ht.jobs.applyModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyingJob(null)}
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
                    setApplyingJob(null);
                    onNavigate('profile');
                  }}
                  className="w-full min-h-[48px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold"
                >
                  {t.common.goToProfile}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {ht.jobs.applicantNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder={ht.jobs.applicantNamePlaceholder}
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.jobs.whatsappLabel}
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={5}
                      maxLength={30}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder={ht.jobs.whatsappPlaceholder}
                      className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.jobs.availabilityLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      placeholder={ht.jobs.availabilityPlaceholder}
                      className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {ht.jobs.experienceLabel}
                  </label>
                  <textarea
                    required
                    rows={3}
                    minLength={5}
                    maxLength={600}
                    value={experienceSummary}
                    onChange={(e) => setExperienceSummary(e.target.value)}
                    placeholder={ht.jobs.experiencePlaceholder}
                    className="w-full rounded-xl border border-slate-300 p-3.5 text-sm"
                  />
                </div>

                {appError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                    {appError}
                  </p>
                )}

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setApplyingJob(null)}
                    className="flex-1 min-h-[46px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingApp}
                    className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>
                      {submittingApp
                        ? t.common.submitting
                        : ht.jobs.submitApplicationBtn}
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
