import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Check,
  LogOut,
  MailCheck,
  RefreshCw,
  Send,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile as updateAuthProfile,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
} from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { TranslationDictionary } from '../i18n/translations';
import {
  ACCOUNT_ROLES,
  PORTUGAL_CITIES,
  PROVIDER_ROLES,
  type AccountRole,
  type LanguageCode,
  type PortugalCity,
  type ProviderRole,
  type TabId,
  type VerificationStatus,
} from '../types';
import { VerificationBadge } from './VerificationBadge';

interface ProfileTabProps {
  language: LanguageCode;
  t: TranslationDictionary;
  onNavigate: (tab: TabId) => void;
}

export function ProfileTab({ language, t, onNavigate }: ProfileTabProps) {
  const {
    user,
    authReady,
    profile,
    profileLoading,
    verificationRequest,
    isAdmin,
    saveProfile,
    submitVerificationRequest,
    refreshAuthUser,
    signOut,
  } = useAuth();

  // Auth form state
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  // Email verification feedback
  const [verifyFeedback, setVerifyFeedback] = useState('');
  const [checkingVerify, setCheckingVerify] = useState(false);

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<PortugalCity>('Lisbon');
  const [role, setRole] = useState<AccountRole>('Regular Member');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Verification request modal state
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [requestedRole, setRequestedRole] = useState<ProviderRole>('Verified Lawyer');
  const [nifOrRegistration, setNifOrRegistration] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [requestSuccess, setRequestSuccess] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setPhone(profile.phone || '');
      setCity(profile.city || 'Lisbon');
      setRole(profile.role || 'Regular Member');
      if (profile.role !== 'Regular Member') {
        setRequestedRole(profile.role);
      }
    } else if (user) {
      setFullName(user.displayName || user.email?.split('@')[0] || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (verificationRequest) {
      setRequestedRole(verificationRequest.requestedRole);
      setNifOrRegistration(verificationRequest.nifOrRegistration);
      setNotes(verificationRequest.notes || '');
    }
  }, [verificationRequest]);

  const mapAuthError = (err: unknown): string => {
    if (err instanceof Error) {
      if (err.message.includes('auth/operation-not-allowed')) {
        return 'Email/Password sign-in is not yet enabled in Firebase Console -> Authentication -> Sign-in method. Use Google Sign-In or enable Email/Password.';
      }
      if (err.message.includes('auth/invalid-credential')) {
        return 'Invalid email or password.';
      }
      if (err.message.includes('auth/email-already-in-use')) {
        return 'An account with this email already exists.';
      }
      if (err.message.includes('auth/weak-password')) {
        return 'Password must be at least 6 characters.';
      }
      if (err.message.includes('auth/popup-closed-by-user')) {
        return 'Sign-in window was closed before completing.';
      }
      return err.message;
    }
    return 'Authentication failed. Please try again.';
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      if (authMode === 'signup') {
        const cleanName = authName.trim();
        if (!cleanName) {
          setAuthError(t.profile.validationNameRequired);
          setAuthBusy(false);
          return;
        }
        const cred = await createUserWithEmailAndPassword(
          auth,
          authEmail.trim(),
          authPassword
        );
        await updateAuthProfile(cred.user, { displayName: cleanName });
        await sendEmailVerification(cred.user);
      } else {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      }
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setCheckingVerify(true);
    setVerifyFeedback('');
    try {
      await sendEmailVerification(user);
      setVerifyFeedback(t.profile.verifyEmailSentMsg);
    } catch (err) {
      setVerifyFeedback(mapAuthError(err));
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleRefreshVerifyStatus = async () => {
    setCheckingVerify(true);
    setVerifyFeedback('');
    try {
      const verified = await refreshAuthUser();
      if (!verified) {
        setVerifyFeedback(t.profile.verifyEmailBannerBody);
      }
    } catch (err) {
      setVerifyFeedback(mapAuthError(err));
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileNotice('');
    setProfileError('');

    if (!fullName.trim()) {
      setProfileError(t.profile.validationNameRequired);
      return;
    }

    setSavingProfile(true);
    try {
      await saveProfile({
        fullName,
        phone,
        city,
        role,
        preferredLanguage: language,
      });
      setProfileNotice(t.profile.profileSavedMsg);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to save profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError('');
    setRequestSuccess('');

    const cleanNif = nifOrRegistration.trim();
    if (!/^[a-zA-Z0-9\-\s/]{4,40}$/.test(cleanNif)) {
      setRequestError(t.profile.validationNifInvalid);
      return;
    }

    const effectiveName = fullName.trim() || user?.displayName || 'Saathi Member';
    setSubmittingRequest(true);
    try {
      await submitVerificationRequest({
        applicantName: effectiveName,
        requestedRole,
        city,
        nifOrRegistration: cleanNif,
        notes,
      });
      setRole(requestedRole);
      setShowVerifyModal(false);
      setRequestSuccess(t.profile.requestSubmittedMsg);
    } catch (err) {
      setRequestError(
        err instanceof Error ? err.message : 'Unable to submit request.'
      );
    } finally {
      setSubmittingRequest(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">
        {t.common.loading}
      </div>
    );
  }

  // Signed-out Auth View
  if (!user) {
    return (
      <div className="max-w-lg mx-auto space-y-5">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {t.profile.authTitle}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.profile.authSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authBusy}
            className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold text-sm px-4 py-2.5 flex items-center justify-center gap-2.5 hover:bg-slate-50 active:scale-[0.99] transition-all disabled:opacity-50"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{t.profile.continueWithGoogle}</span>
          </button>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-slate-200" />
            <span className="bg-white px-3 text-xs text-slate-500 whitespace-nowrap">
              {t.profile.orDivider}
            </span>
            <span className="w-full border-t border-slate-200" />
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setAuthError('');
              }}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                authMode === 'signin'
                  ? 'bg-white text-[#0F2342] shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              {t.profile.modeSignIn}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setAuthError('');
              }}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                authMode === 'signup'
                  ? 'bg-white text-[#0F2342] shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              {t.profile.modeCreateAccount}
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            {authMode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profile.fullNameLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder={t.profile.fullNamePlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.profile.emailLabel}
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder={t.profile.emailPlaceholder}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.profile.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder={t.profile.passwordPlaceholder}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 leading-relaxed">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full min-h-[48px] rounded-xl bg-[#0F2342] text-white font-semibold text-sm px-4 py-2.5 hover:bg-[#16315C] active:scale-[0.99] transition-all disabled:opacity-50"
            >
              {authBusy
                ? t.common.loading
                : authMode === 'signup'
                ? t.profile.createAccountBtn
                : t.profile.signInBtn}
            </button>
          </form>
        </section>
      </div>
    );
  }

  const currentStatus: VerificationStatus =
    profile?.verificationStatus === 'verified'
      ? 'verified'
      : verificationRequest?.status === 'pending'
      ? 'pending'
      : profile?.verificationStatus ?? 'unverified';

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t.profile.headerTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 truncate">
            {user.email || t.profile.headerSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#0F2342]/25 bg-slate-50 text-sm font-semibold text-[#0F2342] hover:bg-slate-100 shrink-0 whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.profile.openAdminPanelBtn}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOut()}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 shrink-0 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t.profile.signOutBtn}</span>
          </button>
        </div>
      </section>

      {/* Email Verification Gate Banner (for Email/Password accounts before verification) */}
      {!user.emailVerified && (
        <section className="rounded-2xl bg-amber-50 border border-amber-200 p-4 sm:p-5 space-y-3">
          <div className="flex items-start gap-3">
            <MailCheck className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-amber-950">
                {t.profile.verifyEmailBannerTitle}
              </h2>
              <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                {t.profile.verifyEmailBannerBody}
              </p>
            </div>
          </div>
          {verifyFeedback && (
            <p className="text-xs font-medium text-amber-950 pl-8">
              {verifyFeedback}
            </p>
          )}
          <div className="flex flex-wrap gap-2 pl-8">
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={checkingVerify}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-amber-300 text-xs font-semibold text-amber-950 hover:bg-amber-100/60"
            >
              {t.profile.resendVerifyBtn}
            </button>
            <button
              type="button"
              onClick={handleRefreshVerifyStatus}
              disabled={checkingVerify}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2342] text-white text-xs font-semibold hover:bg-[#16315C]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.profile.refreshStatusBtn}</span>
            </button>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Verification Status & Provider Application Card */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              {t.profile.verificationCardTitle}
            </h2>
            <VerificationBadge
              status={currentStatus}
              label={t.verificationStatuses[currentStatus]}
            />
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {t.profile.verificationHints[currentStatus]}
          </p>

          {profile?.isPriceContributor && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {t.profile.priceContributorBadge}
                {typeof profile.priceContributionsCount === 'number' &&
                profile.priceContributionsCount > 0
                  ? ` (${profile.priceContributionsCount})`
                  : ''}
              </span>
            </div>
          )}

          {verificationRequest && (
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1 text-xs">
              <div className="font-semibold text-slate-800">
                {t.roles[verificationRequest.requestedRole]}
              </div>
              <div className="text-slate-600 flex items-center gap-2">
                <span>NIF / ID:</span>
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {verificationRequest.nifOrRegistration}
                </span>
              </div>
            </div>
          )}

          {requestSuccess && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-800">
              {requestSuccess}
            </div>
          )}

          {currentStatus !== 'verified' && (
            <button
              type="button"
              disabled={!user.emailVerified}
              onClick={() => {
                setRequestError('');
                setShowVerifyModal(true);
              }}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 hover:bg-emerald-800 active:scale-[0.99] transition-all disabled:opacity-45"
            >
              <BadgeCheck className="w-5 h-5 shrink-0" />
              <span>
                {currentStatus === 'pending'
                  ? t.profile.updateVerificationBtn
                  : t.profile.applyVerificationBtn}
              </span>
            </button>
          )}
        </section>

        {/* Editable Profile Form */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#0F2342] shrink-0" />
            <h2 className="text-base font-bold text-slate-900">
              {t.profile.formTitle}
            </h2>
          </div>

          {profileLoading && !profile ? (
            <p className="text-sm text-slate-500">{t.common.loading}</p>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profile.fullNameLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.profile.fullNamePlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profile.phoneLabel}
                </label>
                <input
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.profile.phonePlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.profile.cityLabel}
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value as PortugalCity)}
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                  >
                    {PORTUGAL_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {t.cities[c]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.profile.roleLabel}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as AccountRole)}
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                  >
                    {ACCOUNT_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {t.roles[r]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {profileError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                  {profileError}
                </p>
              )}

              {profileNotice && (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{profileNotice}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={savingProfile || !user.emailVerified}
                className="w-full min-h-[48px] rounded-xl bg-[#0F2342] text-white font-semibold text-sm px-4 py-2.5 hover:bg-[#16315C] active:scale-[0.99] transition-all disabled:opacity-45"
              >
                {savingProfile ? t.common.saving : t.profile.saveProfileBtn}
              </button>
            </form>
          )}
        </section>
      </div>

      {/* Subtle Admin Command Center Entry */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0F2342] shrink-0" />
              <h2 className="text-base font-bold text-slate-900">
                {t.profile.openAdminPanelBtn}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t.profile.openAdminPanelHint}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] shrink-0 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t.profile.openAdminPanelBtn}</span>
          </button>
        </section>
      )}

      {/* Service Provider Verification Modal / Bottom Sheet */}
      {showVerifyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-modal-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3
                  id="verify-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {t.profile.modalTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {t.profile.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowVerifyModal(false)}
                aria-label={t.common.close}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitVerification} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profile.providerRoleLabel}
                </label>
                <select
                  value={requestedRole}
                  onChange={(e) =>
                    setRequestedRole(e.target.value as ProviderRole)
                  }
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                >
                  {PROVIDER_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {t.roles[r]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profile.nifLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={40}
                  value={nifOrRegistration}
                  onChange={(e) => setNifOrRegistration(e.target.value)}
                  placeholder={t.profile.nifPlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profile.notesLabel}
                </label>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.profile.notesPlaceholder}
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
                />
              </div>

              {requestError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                  {requestError}
                </p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(false)}
                  className="flex-1 min-h-[46px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submittingRequest}
                  className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>
                    {submittingRequest ? t.common.submitting : t.common.submit}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
