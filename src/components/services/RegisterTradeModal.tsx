import React, { useState } from 'react';
import { Check, Wrench, X } from 'lucide-react';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { TradesTranslationBlock } from '../../i18n/tradesTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  TRADE_CATEGORIES,
  type PortugalCity,
  type TabId,
  type TradeCategory,
} from '../../types';

const TRADE_CITIES: Exclude<PortugalCity, 'Other'>[] = [
  'Lisbon',
  'Porto',
  'Braga',
  'Faro',
  'Setúbal',
  'Coimbra',
];

interface RegisterTradeModalProps {
  onClose: () => void;
  onSuccess: (message: string) => Promise<void>;
  onNavigate: (tab: TabId) => void;
  t: TranslationDictionary;
  tt: TradesTranslationBlock;
}

export function RegisterTradeModal({
  onClose,
  onSuccess,
  onNavigate,
  t,
  tt,
}: RegisterTradeModalProps) {
  const { user, profile } = useAuth();
  const [providerName, setProviderName] = useState(
    profile?.fullName || user?.displayName || ''
  );
  const [category, setCategory] = useState<TradeCategory>('Electrician');
  const [citiesServed, setCitiesServed] = useState<PortugalCity[]>([
    profile?.city && profile.city !== 'Other' ? profile.city : 'Lisbon',
  ]);
  const [languagesInput, setLanguagesInput] = useState(
    'Nepali, English, Portuguese'
  );
  const [callOutFee, setCallOutFee] = useState('20');
  const [hourlyRate, setHourlyRate] = useState('25');
  const [rateLabel, setRateLabel] = useState('Hourly: €25/hr');
  const [phone, setPhone] = useState(profile?.phone || '+351 ');
  const [whatsapp, setWhatsapp] = useState(profile?.phone || '+351 ');
  const [nifNumber, setNifNumber] = useState('');
  const [bio, setBio] = useState('');
  const [emergencyAvailable, setEmergencyAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleCity = (city: PortugalCity) => {
    setCitiesServed((prev) => {
      if (prev.includes(city)) {
        return prev.length > 1 ? prev.filter((c) => c !== city) : prev;
      }
      return [...prev, city];
    });
  };

  const handleCategoryChange = (nextCat: TradeCategory) => {
    setCategory(nextCat);
    if (nextCat === 'Movers & Van') {
      setRateLabel(`Van + Driver: €${hourlyRate || '35'}/hr`);
    } else {
      setRateLabel(`Hourly: €${hourlyRate || '25'}/hr`);
    }
  };

  const handleHourlyChange = (val: string) => {
    setHourlyRate(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num > 0) {
      setRateLabel(
        category === 'Movers & Van'
          ? `Van + Driver: €${num}/hr`
          : `Hourly: €${num}/hr`
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user || !user.emailVerified) {
      setErrorMsg(t.common.signInRequired);
      return;
    }

    const cleanName = providerName.trim().slice(0, 100);
    const cleanPhone = phone.trim().slice(0, 30);
    const cleanWhatsapp = whatsapp.trim().slice(0, 30);
    const cleanNif = nifNumber.trim().slice(0, 40);
    const cleanCallOut = Number(callOutFee);
    const cleanHourly = Number(hourlyRate);
    const cleanRateLabel = rateLabel.trim().slice(0, 60);
    const parsedLangs = languagesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    if (!cleanName) {
      setErrorMsg(t.profile.validationNameRequired);
      return;
    }
    if (!/^[a-zA-Z0-9\-\s/]{4,40}$/.test(cleanNif)) {
      setErrorMsg(t.profile.validationNifInvalid);
      return;
    }
    if (
      cleanPhone.length < 5 ||
      cleanWhatsapp.length < 5 ||
      Number.isNaN(cleanCallOut) ||
      cleanCallOut < 0 ||
      cleanCallOut > 500 ||
      Number.isNaN(cleanHourly) ||
      cleanHourly < 1 ||
      cleanHourly > 500 ||
      parsedLangs.length === 0 ||
      citiesServed.length === 0
    ) {
      setErrorMsg(
        'Please complete valid call-out/hourly rates, phone/WhatsApp, languages, and at least one city.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const batch = writeBatch(db);
      const tradeRef = doc(db, 'tradespeople', user.uid);
      const reqRef = doc(db, 'verificationRequests', user.uid);
      const userRef = doc(db, 'users', user.uid);

      const [existingTradeSnap, existingReqSnap, existingUserSnap] =
        await Promise.all([
          getDoc(tradeRef),
          getDoc(reqRef),
          getDoc(userRef),
        ]);

      if (!existingUserSnap.exists()) {
        batch.set(userRef, {
          uid: user.uid,
          fullName: cleanName,
          email: (user.email ?? '').slice(0, 160),
          phone: cleanPhone,
          city: citiesServed[0],
          role: 'Local Technician/Tradesperson',
          verificationStatus: 'unverified',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(userRef, {
          fullName: cleanName,
          phone: cleanPhone,
          city: citiesServed[0],
          role: 'Local Technician/Tradesperson',
          updatedAt: serverTimestamp(),
        });
      }

      const reqNotes = `Trade: ${category} | Cities: ${citiesServed.join(', ')}${
        bio.trim() ? ` | ${bio.trim()}` : ''
      }`.slice(0, 400);

      if (!existingReqSnap.exists()) {
        batch.set(reqRef, {
          userId: user.uid,
          applicantName: cleanName,
          requestedRole: 'Local Technician/Tradesperson',
          city: citiesServed[0],
          nifOrRegistration: cleanNif,
          notes: reqNotes,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(reqRef, {
          applicantName: cleanName,
          requestedRole: 'Local Technician/Tradesperson',
          city: citiesServed[0],
          nifOrRegistration: cleanNif,
          notes: reqNotes,
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
      }

      if (!existingTradeSnap.exists()) {
        batch.set(tradeRef, {
          providerId: user.uid,
          providerName: cleanName,
          category,
          citiesServed,
          languages: parsedLangs,
          callOutFee: Math.round(cleanCallOut),
          hourlyRate: Math.round(cleanHourly),
          rateLabel: cleanRateLabel || `Hourly: €${Math.round(cleanHourly)}/hr`,
          emergencyAvailable,
          phone: cleanPhone,
          whatsapp: cleanWhatsapp,
          bio: bio.trim().slice(0, 400),
          verificationStatus: 'pending',
          averageRating: 0,
          reviewCount: 0,
          isSample: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(tradeRef, {
          providerName: cleanName,
          category,
          citiesServed,
          languages: parsedLangs,
          callOutFee: Math.round(cleanCallOut),
          hourlyRate: Math.round(cleanHourly),
          rateLabel: cleanRateLabel || `Hourly: €${Math.round(cleanHourly)}/hr`,
          emergencyAvailable,
          phone: cleanPhone,
          whatsapp: cleanWhatsapp,
          bio: bio.trim().slice(0, 400),
          verificationStatus: 'pending',
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await onSuccess(tt.registerModal.submittedSuccessMsg);
      onClose();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `tradespeople/${user.uid}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-trade-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3
              id="register-trade-title"
              className="text-lg font-bold text-slate-900"
            >
              {tt.registerModal.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {tt.registerModal.subtitle}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.providerNameLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  placeholder={tt.registerModal.providerNamePlaceholder}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as TradeCategory)
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white"
                >
                  {TRADE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {tt.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                {tt.registerModal.citiesServedLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TRADE_CITIES.map((city) => {
                  const selected = citiesServed.includes(city);
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => toggleCity(city)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border transition-colors ${
                        selected
                          ? 'bg-[#0F2342] text-white border-[#0F2342]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{t.cities[city]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.callOutFeeLabel}
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={500}
                  value={callOutFee}
                  onChange={(e) => setCallOutFee(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.hourlyRateLabel}
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={500}
                  value={hourlyRate}
                  onChange={(e) => handleHourlyChange(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-mono-tabular"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.rateUnitLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={rateLabel}
                  onChange={(e) => setRateLabel(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.phoneLabel}
                </label>
                <input
                  type="tel"
                  required
                  minLength={5}
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.whatsappLabel}
                </label>
                <input
                  type="tel"
                  required
                  minLength={5}
                  maxLength={30}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.nifLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={40}
                  value={nifNumber}
                  onChange={(e) => setNifNumber(e.target.value)}
                  placeholder={tt.registerModal.nifPlaceholder}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tt.registerModal.languagesLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={languagesInput}
                  onChange={(e) => setLanguagesInput(e.target.value)}
                  placeholder={tt.registerModal.languagesPlaceholder}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {tt.registerModal.bioLabel}
              </label>
              <textarea
                rows={2}
                maxLength={400}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={tt.registerModal.bioPlaceholder}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <label className="flex items-center gap-2.5 min-h-[38px] cursor-pointer text-xs sm:text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={emergencyAvailable}
                onChange={(e) => setEmergencyAvailable(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#0F2342]"
              />
              <span>{tt.registerModal.emergencyCheckboxLabel}</span>
            </label>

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
                disabled={submitting}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
              >
                <Wrench className="w-4 h-4 shrink-0" />
                <span>
                  {submitting
                    ? t.common.submitting
                    : tt.registerModal.submitBtn}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
