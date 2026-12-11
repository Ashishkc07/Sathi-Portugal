import React, { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Megaphone,
  Send,
  Trash2,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { AdminTranslationBlock } from '../../i18n/adminTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import type {
  Announcement,
  AnnouncementCity,
  AnnouncementUrgency,
  LanguageCode,
} from '../../types';

const ANNOUNCEMENT_CITIES: AnnouncementCity[] = [
  'All Portugal',
  'Lisbon',
  'Porto',
  'Braga',
  'Faro',
  'Setúbal',
  'Coimbra',
];

interface AnnouncementsPublisherSectionProps {
  announcements: Announcement[];
  loading: boolean;
  language: LanguageCode;
  t: TranslationDictionary;
  at: AdminTranslationBlock;
}

export function AnnouncementsPublisherSection({
  announcements,
  loading,
  language,
  t,
  at,
}: AnnouncementsPublisherSectionProps) {
  const { user } = useAuth();
  const [city, setCity] = useState<AnnouncementCity>('All Portugal');
  const [urgency, setUrgency] = useState<AnnouncementUrgency>('urgent');
  const [titleEn, setTitleEn] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [titlePt, setTitlePt] = useState('');
  const [bodyPt, setBodyPt] = useState('');
  const [titleNe, setTitleNe] = useState('');
  const [bodyNe, setBodyNe] = useState('');

  const [publishing, setPublishing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const applyPreset = (preset: 'strike' | 'deadline' | 'holiday') => {
    setFeedback('');
    setErrorMsg('');
    if (preset === 'strike') {
      setCity('All Portugal');
      setUrgency('urgent');
      setTitleEn('AIMA Strike Alert: Expect Biometric Rescheduling');
      setBodyEn(
        'Public service union strike may delay morning AIMA appointments. Carry your appointment printout and check official e-mail notifications before traveling.'
      );
      setTitlePt('Alerta de Greve AIMA: Possíveis Reagendamentos');
      setBodyPt(
        'Greve na função pública pode atrasar atendimentos matinais na AIMA. Leve o comprovativo de agendamento e confirme notificações por e-mail.'
      );
      setTitleNe('AIMA हडताल सूचना: अपोइन्टमेन्ट सर्न सक्ने');
      setBodyNe(
        'सरकारी सेवा हडतालका कारण बिहानको AIMA बायोमेट्रिक सेवा ढिला हुन सक्छ। यात्रा गर्नुअघि इमेल सूचना र अपोइन्टमेन्ट प्रिन्ट साथमा राख्नुहोस्।'
      );
    } else if (preset === 'deadline') {
      setCity('All Portugal');
      setUrgency('advisory');
      setTitleEn('Residency Card Renewal Window & Document Reminder');
      setBodyEn(
        'Start gathering updated Finanças and Segurança Social non-debt declarations 30 days prior to your residence card expiry date.'
      );
      setTitlePt('Prazo de Renovação de Residência e Documentos');
      setBodyPt(
        'Reúna as certidões de não dívida das Finanças e Segurança Social 30 dias antes da data de validade do título de residência.'
      );
      setTitleNe('आवास कार्ड नवीकरण म्याद र कागजात रिमाइन्डर');
      setBodyNe(
        'आवास कार्ड म्याद सकिनु ३० दिनअघि Finanças र Segurança Social को कर चुक्ता प्रमाणपत्र तयार पार्नुहोस्।'
      );
    } else {
      setCity('Lisbon');
      setUrgency('update');
      setTitleEn('Public Holiday Metro, CP & Fertagus Schedule');
      setBodyEn(
        'Lisbon Metro, CP urban trains, and Fertagus are operating on Sunday/holiday timetables today. Allow extra travel time for early shifts.'
      );
      setTitlePt('Horário de Feriado no Metro, CP e Fertagus');
      setBodyPt(
        'Metro de Lisboa, comboios CP e Fertagus circulam hoje com horário de domingo/feriado. Planeie tempo extra de viagem.'
      );
      setTitleNe('सार्वजनिक बिदाको मेट्रो, CP र Fertagus तालिका');
      setBodyNe(
        'आज लिस्बन मेट्रो, CP ट्रेन र Fertagus आइतबार/बिदा तालिका अनुसार सञ्चालन भइरहेका छन्। काममा जाँदा अतिरिक्त समय राख्नुहोस्।'
      );
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback('');
    setErrorMsg('');

    const cleanTitleEn = titleEn.trim();
    const cleanBodyEn = bodyEn.trim();
    if (!cleanTitleEn || !cleanBodyEn) {
      setErrorMsg('English title and message are required.');
      return;
    }

    setPublishing(true);
    try {
      await addDoc(collection(db, 'announcements'), {
        titleEn: cleanTitleEn.slice(0, 120),
        titlePt: (titlePt.trim() || cleanTitleEn).slice(0, 120),
        titleNe: (titleNe.trim() || cleanTitleEn).slice(0, 160),
        bodyEn: cleanBodyEn.slice(0, 500),
        bodyPt: (bodyPt.trim() || cleanBodyEn).slice(0, 500),
        bodyNe: (bodyNe.trim() || cleanBodyEn).slice(0, 600),
        city,
        urgency,
        isArchived: false,
        authorId: user.uid,
        publishedAt: serverTimestamp(),
      });
      setTitleEn('');
      setBodyEn('');
      setTitlePt('');
      setBodyPt('');
      setTitleNe('');
      setBodyNe('');
      setFeedback(at.announcements.publishedSuccess);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'announcements');
    } finally {
      setPublishing(false);
    }
  };

  const handleToggleArchive = async (item: Announcement) => {
    setBusyId(item.id);
    setFeedback('');
    setErrorMsg('');
    const nextArchived = !item.isArchived;
    try {
      await updateDoc(doc(db, 'announcements', item.id), {
        isArchived: nextArchived,
      });
      setFeedback(
        nextArchived
          ? at.announcements.archivedSuccess
          : at.announcements.restoredSuccess
      );
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `announcements/${item.id}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: Announcement) => {
    setBusyId(item.id);
    setFeedback('');
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'announcements', item.id));
      setFeedback(at.announcements.deletedSuccess);
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `announcements/${item.id}`
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Publisher Form */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#0F2342] shrink-0" />
            <span>{at.announcements.title}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {at.announcements.subtitle}
          </p>
        </div>

        {/* Preset templates */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">
            {at.announcements.presetsLabel}:
          </span>
          <button
            type="button"
            onClick={() => applyPreset('strike')}
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            {at.announcements.presetStrike}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('deadline')}
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            {at.announcements.presetDeadline}
          </button>
          <button
            type="button"
            onClick={() => applyPreset('holiday')}
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            {at.announcements.presetHoliday}
          </button>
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

        <form onSubmit={handlePublish} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.home.publishFields.city}
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as AnnouncementCity)}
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
                value={urgency}
                onChange={(e) =>
                  setUrgency(e.target.value as AnnouncementUrgency)
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
              >
                <option value="urgent">{t.home.urgencyLabels.urgent}</option>
                <option value="advisory">{t.home.urgencyLabels.advisory}</option>
                <option value="update">{t.home.urgencyLabels.update}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.home.publishFields.titleEn}
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
              <label className="block text-xs font-semibold text-slate-700">
                {t.home.publishFields.bodyEn}
              </label>
              <textarea
                required
                rows={3}
                maxLength={500}
                value={bodyEn}
                onChange={(e) => setBodyEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.home.publishFields.titlePt}
              </label>
              <input
                type="text"
                maxLength={120}
                value={titlePt}
                onChange={(e) => setTitlePt(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
              <label className="block text-xs font-semibold text-slate-700">
                {t.home.publishFields.bodyPt}
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={bodyPt}
                onChange={(e) => setBodyPt(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.home.publishFields.titleNe}
              </label>
              <input
                type="text"
                maxLength={160}
                value={titleNe}
                onChange={(e) => setTitleNe(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
              <label className="block text-xs font-semibold text-slate-700">
                {t.home.publishFields.bodyNe}
              </label>
              <textarea
                rows={3}
                maxLength={600}
                value={bodyNe}
                onChange={(e) => setBodyNe(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={publishing}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>
              {publishing ? t.common.submitting : at.announcements.publishBtn}
            </span>
          </button>
        </form>
      </section>

      {/* Existing Published & Archived Announcements */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900">
          {at.announcements.listTitle}
        </h3>

        {loading ? (
          <p className="text-sm text-slate-500">{t.common.loading}</p>
        ) : announcements.length === 0 ? (
          <p className="text-sm text-slate-500">{at.announcements.emptyList}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {announcements.map((item) => {
              const title =
                language === 'pt'
                  ? item.titlePt || item.titleEn
                  : language === 'ne'
                  ? item.titleNe || item.titleEn
                  : item.titleEn;
              const body =
                language === 'pt'
                  ? item.bodyPt || item.bodyEn
                  : language === 'ne'
                  ? item.bodyNe || item.bodyEn
                  : item.bodyEn;
              const isBusy = busyId === item.id;

              return (
                <article
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={
                          item.isArchived
                            ? 'font-semibold text-slate-500'
                            : 'font-semibold text-emerald-700'
                        }
                      >
                        {item.isArchived
                          ? at.announcements.archivedStatus
                          : at.announcements.activeStatus}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.home.urgencyLabels[item.urgency]}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.city === 'All Portugal'
                          ? t.common.allCities
                          : t.cities[item.city] || item.city}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                      {title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {body}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleArchive(item)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                    >
                      {item.isArchived ? (
                        <>
                          <ArchiveRestore className="w-3.5 h-3.5 shrink-0" />
                          <span>{at.announcements.restoreBtn}</span>
                        </>
                      ) : (
                        <>
                          <Archive className="w-3.5 h-3.5 shrink-0" />
                          <span>{at.announcements.archiveBtn}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(item)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-rose-700 text-xs font-semibold hover:bg-rose-50 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{at.announcements.deleteBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
