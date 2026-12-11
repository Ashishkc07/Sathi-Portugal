import { useCallback, useEffect, useState } from 'react';
import { AdminTab } from './components/AdminTab';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeTab } from './components/HomeTab';
import { HousingTab } from './components/HousingTab';
import { PricesTab } from './components/PricesTab';
import { ProfileTab } from './components/ProfileTab';
import { ServicesTab, type ServiceTopicKey } from './components/ServicesTab';
import { TopHeader } from './components/TopHeader';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TRANSLATIONS } from './i18n/translations';
import type { LanguageCode, TabId } from './types';

const LANG_STORAGE_KEY = 'saathi_portugal_lang';

function isAdminPathOrHash(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path === '/admin/' || hash === '#admin' || hash === '#/admin';
}

function SaathiAppContent() {
  const { authReady, isAdmin } = useAuth();

  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'pt' || saved === 'ne') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'en';
  });

  const [activeTab, setActiveTab] = useState<TabId>(() =>
    isAdminPathOrHash() ? 'admin' : 'home'
  );
  const [pendingServiceTopic, setPendingServiceTopic] =
    useState<ServiceTopicKey | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  // Guard Admin route strictly: redirect non-admins cleanly back to Home
  useEffect(() => {
    if (authReady && activeTab === 'admin' && !isAdmin) {
      setActiveTab('home');
      if (isAdminPathOrHash()) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [authReady, activeTab, isAdmin]);

  const handleNavigate = useCallback(
    (tab: TabId, serviceTopic?: ServiceTopicKey) => {
      if (tab === 'admin' && (!authReady || !isAdmin)) {
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (serviceTopic) {
        setPendingServiceTopic(serviceTopic);
      }
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [authReady, isAdmin]
  );

  const handleClearServiceTopic = useCallback(() => {
    setPendingServiceTopic(null);
  }, []);

  const t = TRANSLATIONS[language];

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col">
      <TopHeader
        language={language}
        onChangeLanguage={setLanguage}
        t={t}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-4 pb-24">
        {activeTab === 'home' && (
          <HomeTab
            language={language}
            t={t}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'housing' && (
          <HousingTab
            language={language}
            t={t}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'services' && (
          <ServicesTab
            language={language}
            t={t}
            initialTopic={pendingServiceTopic}
            onClearInitialTopic={handleClearServiceTopic}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'prices' && (
          <PricesTab
            language={language}
            t={t}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileTab
            language={language}
            t={t}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'admin' && isAdmin && (
          <AdminTab
            language={language}
            t={t}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        t={t}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SaathiAppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
