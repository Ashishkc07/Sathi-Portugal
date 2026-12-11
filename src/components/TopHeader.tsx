import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { LanguageCode } from '../types';
import type { TranslationDictionary } from '../i18n/translations';

interface TopHeaderProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
}

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'pt', label: 'PT' },
  { code: 'ne', label: 'नेपाली' },
];

export function TopHeader({ language, onChangeLanguage, t }: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-5xl mx-auto h-full px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#0F2342] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F2342] whitespace-nowrap shrink-0">
            {t.brandName}
          </span>
        </div>

        <div
          role="group"
          aria-label="Language selector"
          className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-xl shrink-0"
        >
          {LANGUAGES.map((item) => {
            const active = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLanguage(item.code)}
                aria-pressed={active}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2342] ${
                  active
                    ? 'bg-[#0F2342] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
