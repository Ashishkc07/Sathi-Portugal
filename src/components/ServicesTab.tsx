import React, { useEffect, useState } from 'react';
import { Car, ClipboardCheck, Scale, Wrench } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { LanguageCode, ServiceSubTabId, TabId } from '../types';
import { AimaChecklistSection } from './services/AimaChecklistSection';
import { VerifiedLawyersSection } from './services/VerifiedLawyersSection';
import { AimaRidesSection } from './services/AimaRidesSection';
import { LocalTradesSection } from './services/LocalTradesSection';

export type ServiceTopicKey = ServiceSubTabId;

interface ServicesTabProps {
  language: LanguageCode;
  t: TranslationDictionary;
  initialTopic?: ServiceTopicKey | null;
  onClearInitialTopic?: () => void;
  onNavigate: (tab: TabId) => void;
}

export function ServicesTab({
  language,
  t,
  initialTopic,
  onClearInitialTopic,
  onNavigate,
}: ServicesTabProps) {
  const [subTab, setSubTab] = useState<ServiceSubTabId>('aimaChecklist');

  useEffect(() => {
    if (initialTopic) {
      if (
        initialTopic === 'aimaChecklist' ||
        initialTopic === 'lawyers' ||
        initialTopic === 'transport' ||
        initialTopic === 'trades'
      ) {
        setSubTab(initialTopic);
      }
      onClearInitialTopic?.();
    }
  }, [initialTopic, onClearInitialTopic]);

  const subTabs: {
    id: ServiceSubTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'aimaChecklist',
      label: t.services.subTabs.aimaChecklist,
      icon: ClipboardCheck,
    },
    {
      id: 'lawyers',
      label: t.services.subTabs.lawyers,
      icon: Scale,
    },
    {
      id: 'transport',
      label: t.services.subTabs.transport,
      icon: Car,
    },
    {
      id: 'trades',
      label: t.services.subTabs.trades,
      icon: Wrench,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header + 4 Sub-Navigation Filter Tabs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t.services.headerTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t.services.headerSubtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.services.headerTitle}
          className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl"
        >
          {subTabs.map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(item.id)}
                className={`min-h-[44px] px-2 py-2 rounded-lg flex items-center justify-center gap-1.5 text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2342] ${
                  active
                    ? 'bg-[#0F2342] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold leading-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {subTab === 'aimaChecklist' && <AimaChecklistSection t={t} />}
      {subTab === 'lawyers' && (
        <VerifiedLawyersSection t={t} onNavigate={onNavigate} />
      )}
      {subTab === 'transport' && (
        <AimaRidesSection t={t} onNavigate={onNavigate} />
      )}
      {subTab === 'trades' && (
        <LocalTradesSection
          language={language}
          t={t}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
