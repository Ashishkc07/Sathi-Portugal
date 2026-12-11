import React, { useState } from 'react';
import { Check, ImagePlus, Plus, X } from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { HousingTranslationBlock } from '../../i18n/housingTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  JOB_LANGUAGE_OPTIONS,
  PORTUGAL_CITIES,
  ROOM_TYPES,
  type HousingSubTabId,
  type JobLanguageRequirement,
  type PortugalCity,
  type RoomType,
  type TabId,
} from '../../types';
import { SAMPLE_HOUSING_LISTINGS } from './RoomsMarketplaceSection';
import { SAMPLE_JOB_LISTINGS } from './JobsBoardSection';

interface CreateListingModalProps {
  initialType: HousingSubTabId;
  hasFirestoreRooms: boolean;
  hasFirestoreJobs: boolean;
  onClose: () => void;
  onPublished: (targetType: HousingSubTabId, message: string) => Promise<void>;
  onNavigate: (tab: TabId) => void;
  t: TranslationDictionary;
  ht: HousingTranslationBlock;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.65);
        if (compressed.length > 195000) {
          resolve(canvas.toDataURL('image/jpeg', 0.45));
        } else {
          resolve(compressed);
        }
      };
      img.onerror = () => reject(new Error('Unable to read image file'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Unable to load image file'));
    reader.readAsDataURL(file);
  });
}

export function CreateListingModal({
  initialType,
  hasFirestoreRooms,
  hasFirestoreJobs,
  onClose,
  onPublished,
  onNavigate,
  t,
  ht,
}: CreateListingModalProps) {
  const { user, profile, isAdmin } = useAuth();
  const [listingType, setListingType] = useState<HousingSubTabId>(initialType);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Room form state
  const [roomTitle, setRoomTitle] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [roomCity, setRoomCity] = useState<PortugalCity>(
    profile?.city || 'Lisbon'
  );
  const [monthlyRent, setMonthlyRent] = useState('450');
  const [roomType, setRoomType] = useState<RoomType>('Private Room');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadedCompressedPhoto, setUploadedCompressedPhoto] = useState('');
  const [compressingPhoto, setCompressingPhoto] = useState(false);
  const [whatsapp, setWhatsapp] = useState(profile?.phone || '+351 ');
  const [roomDescription, setRoomDescription] = useState('');
  const [billsIncluded, setBillsIncluded] = useState(true);
  const [writtenContract, setWrittenContract] = useState(true);
  const [juntaAllowed, setJuntaAllowed] = useState(true);

  // Job form state
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobCity, setJobCity] = useState<PortugalCity>(
    profile?.city || 'Lisbon'
  );
  const [payRate, setPayRate] = useState('€920/month');
  const [languageRequirement, setLanguageRequirement] =
    useState<JobLanguageRequirement>('English OK');
  const [workContract, setWorkContract] = useState(true);
  const [immediateStart, setImmediateStart] = useState(true);
  const [jobDescription, setJobDescription] = useState('');

  const handlePhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressingPhoto(true);
    setErrorMsg('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      if (dataUrl.length > 199000) {
        setErrorMsg('Compressed image is still too large. Please choose a smaller photo or paste an image URL.');
      } else {
        setUploadedCompressedPhoto(dataUrl);
      }
    } catch {
      setErrorMsg('Could not process the selected image.');
    } finally {
      setCompressingPhoto(false);
    }
  };

  const seedMissingSamples = async (target: 'rooms' | 'jobs') => {
    if (target === 'rooms' && !hasFirestoreRooms) {
      const batch = writeBatch(db);
      let pending = 0;
      for (const s of SAMPLE_HOUSING_LISTINGS) {
        const ref = doc(db, 'housing_listings', s.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          batch.set(ref, {
            title: s.title,
            neighborhood: s.neighborhood,
            city: s.city,
            monthlyRent: s.monthlyRent,
            roomType: s.roomType,
            photoUrl: s.photoUrl,
            billsIncluded: s.billsIncluded,
            writtenContract: s.writtenContract,
            juntaAllowed: s.juntaAllowed,
            description: s.description,
            whatsapp: s.whatsapp,
            posterId: s.posterId,
            posterName: s.posterName,
            posterVerified: s.posterVerified,
            reportCount: 0,
            isSample: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          pending += 1;
        }
      }
      if (pending > 0) await batch.commit();
    }

    if (target === 'jobs' && !hasFirestoreJobs) {
      const batch = writeBatch(db);
      let pending = 0;
      for (const s of SAMPLE_JOB_LISTINGS) {
        const ref = doc(db, 'job_listings', s.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          batch.set(ref, {
            title: s.title,
            companyName: s.companyName,
            city: s.city,
            payRate: s.payRate,
            workContract: s.workContract,
            languageRequirement: s.languageRequirement,
            immediateStart: s.immediateStart,
            description: s.description,
            posterId: s.posterId,
            posterName: s.posterName,
            posterVerified: s.posterVerified,
            reportCount: 0,
            isSample: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          pending += 1;
        }
      }
      if (pending > 0) await batch.commit();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      setErrorMsg(t.common.signInRequired);
      return;
    }

    const posterName = (
      profile?.fullName ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'Community Member'
    ).slice(0, 100);
    const posterVerified = Boolean(
      isAdmin || profile?.verificationStatus === 'verified'
    );

    setSubmitting(true);
    setErrorMsg('');

    try {
      if (listingType === 'rooms') {
        const cleanTitle = roomTitle.trim().slice(0, 120);
        const cleanNeighborhood = neighborhood.trim().slice(0, 80);
        const rentNum = Number(monthlyRent);
        const cleanWhatsapp = whatsapp.trim().slice(0, 30);
        const finalPhoto = (uploadedCompressedPhoto || photoUrl.trim()).slice(
          0,
          200000
        );

        if (
          cleanTitle.length < 3 ||
          cleanNeighborhood.length < 2 ||
          Number.isNaN(rentNum) ||
          rentNum < 50 ||
          rentNum > 5000 ||
          cleanWhatsapp.length < 5
        ) {
          setErrorMsg(
            'Please provide a valid title, neighborhood, rent (€50–€5000), and WhatsApp number.'
          );
          setSubmitting(false);
          return;
        }

        await seedMissingSamples('rooms');

        await addDoc(collection(db, 'housing_listings'), {
          title: cleanTitle,
          neighborhood: cleanNeighborhood,
          city: roomCity,
          monthlyRent: Math.round(rentNum),
          roomType,
          photoUrl: finalPhoto,
          billsIncluded,
          writtenContract,
          juntaAllowed,
          description: roomDescription.trim().slice(0, 500),
          whatsapp: cleanWhatsapp,
          posterId: user.uid,
          posterName,
          posterVerified,
          reportCount: 0,
          isSample: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await onPublished('rooms', ht.postModal.roomPublishedMsg);
        onClose();
      } else {
        const cleanTitle = jobTitle.trim().slice(0, 120);
        const cleanCompany = companyName.trim().slice(0, 120);
        const cleanPay = payRate.trim().slice(0, 40);

        if (
          cleanTitle.length < 3 ||
          cleanCompany.length < 2 ||
          cleanPay.length < 2
        ) {
          setErrorMsg(
            'Please enter a job title, business/company name, and pay rate.'
          );
          setSubmitting(false);
          return;
        }

        await seedMissingSamples('jobs');

        await addDoc(collection(db, 'job_listings'), {
          title: cleanTitle,
          companyName: cleanCompany,
          city: jobCity,
          payRate: cleanPay,
          workContract,
          languageRequirement,
          immediateStart,
          description: jobDescription.trim().slice(0, 500),
          posterId: user.uid,
          posterName,
          posterVerified,
          reportCount: 0,
          isSample: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await onPublished('jobs', ht.postModal.jobPublishedMsg);
        onClose();
      }
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.CREATE,
        listingType === 'rooms' ? 'housing_listings' : 'job_listings'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-listing-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3
              id="create-listing-title"
              className="text-lg font-bold text-slate-900"
            >
              {ht.postModal.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              {ht.postModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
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
                onClose();
                onNavigate('profile');
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold"
            >
              {t.common.goToProfile}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Category Toggle */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                {ht.postModal.typeLabel}
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setListingType('rooms')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    listingType === 'rooms'
                      ? 'bg-[#0F2342] text-white'
                      : 'text-slate-700'
                  }`}
                >
                  {ht.postModal.typeRoom}
                </button>
                <button
                  type="button"
                  onClick={() => setListingType('jobs')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    listingType === 'jobs'
                      ? 'bg-[#0F2342] text-white'
                      : 'text-slate-700'
                  }`}
                >
                  {ht.postModal.typeJob}
                </button>
              </div>
            </div>

            {listingType === 'rooms' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {ht.postModal.roomTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    value={roomTitle}
                    onChange={(e) => setRoomTitle(e.target.value)}
                    placeholder={ht.postModal.roomTitlePlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.neighborhoodLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder={ht.postModal.neighborhoodPlaceholder}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.cityLabel}
                    </label>
                    <select
                      value={roomCity}
                      onChange={(e) =>
                        setRoomCity(e.target.value as PortugalCity)
                      }
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white"
                    >
                      {PORTUGAL_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {t.cities[c]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.monthlyRentLabel}
                    </label>
                    <input
                      type="number"
                      required
                      min={50}
                      max={5000}
                      value={monthlyRent}
                      onChange={(e) => setMonthlyRent(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.roomTypeLabel}
                    </label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value as RoomType)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white"
                    >
                      {ROOM_TYPES.map((rt) => (
                        <option key={rt} value={rt}>
                          {ht.rooms.roomTypes[rt]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Photo URL or Compressed Upload */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700">
                    {ht.postModal.photoMethodLabel}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 cursor-pointer hover:bg-slate-100">
                      <ImagePlus className="w-4 h-4 text-[#0F2342]" />
                      <span>
                        {compressingPhoto
                          ? t.common.loading
                          : ht.postModal.photoUploadLabel}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePhotoFileChange(e)}
                        className="sr-only"
                      />
                    </label>
                    <span className="text-[11px] text-slate-500">
                      {uploadedCompressedPhoto
                        ? ht.postModal.photoReadyLabel
                        : ht.postModal.photoUploadHint}
                    </span>
                  </div>
                  {uploadedCompressedPhoto ? (
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{ht.postModal.photoReadyLabel}</span>
                      <button
                        type="button"
                        onClick={() => setUploadedCompressedPhoto('')}
                        className="underline text-slate-600 ml-auto"
                      >
                        {t.common.close}
                      </button>
                    </div>
                  ) : (
                    <input
                      type="url"
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      placeholder={ht.postModal.photoUrlPlaceholder}
                      className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {ht.postModal.whatsappLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={5}
                    maxLength={30}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder={ht.postModal.whatsappPlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                  />
                </div>

                {/* Legal & Practical Checkboxes */}
                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs sm:text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={billsIncluded}
                      onChange={(e) => setBillsIncluded(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0F2342]"
                    />
                    <span>{ht.rooms.billsIncluded}</span>
                  </label>
                  <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs sm:text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={writtenContract}
                      onChange={(e) => setWrittenContract(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0F2342]"
                    />
                    <span>{ht.rooms.writtenContract}</span>
                  </label>
                  <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs sm:text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={juntaAllowed}
                      onChange={(e) => setJuntaAllowed(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0F2342]"
                    />
                    <span>{ht.rooms.juntaAllowed}</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {ht.postModal.descriptionLabel}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={roomDescription}
                    onChange={(e) => setRoomDescription(e.target.value)}
                    placeholder={ht.postModal.descriptionPlaceholder}
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {ht.postModal.jobTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder={ht.postModal.jobTitlePlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.companyLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder={ht.postModal.companyPlaceholder}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.cityLabel}
                    </label>
                    <select
                      value={jobCity}
                      onChange={(e) =>
                        setJobCity(e.target.value as PortugalCity)
                      }
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white"
                    >
                      {PORTUGAL_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {t.cities[c]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.payRateLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={40}
                      value={payRate}
                      onChange={(e) => setPayRate(e.target.value)}
                      placeholder={ht.postModal.payRatePlaceholder}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ht.postModal.languageReqLabel}
                    </label>
                    <select
                      value={languageRequirement}
                      onChange={(e) =>
                        setLanguageRequirement(
                          e.target.value as JobLanguageRequirement
                        )
                      }
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white"
                    >
                      {JOB_LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {ht.jobs.languages[opt]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs sm:text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={workContract}
                      onChange={(e) => setWorkContract(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0F2342]"
                    />
                    <span>{ht.jobs.workContract}</span>
                  </label>
                  <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs sm:text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={immediateStart}
                      onChange={(e) => setImmediateStart(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0F2342]"
                    />
                    <span>{ht.jobs.immediateStart}</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {ht.postModal.descriptionLabel}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder={ht.postModal.descriptionPlaceholder}
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                  />
                </div>
              </>
            )}

            {errorMsg && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                {errorMsg}
              </p>
            )}

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[46px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting || compressingPhoto}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>
                  {submitting
                    ? t.common.submitting
                    : listingType === 'rooms'
                    ? ht.postModal.publishRoomBtn
                    : ht.postModal.publishJobBtn}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
