import React from 'react';
import {
  Building2,
  Home,
  Scale,
  ShoppingBasket,
  UserCircle2,
} from 'lucide-react';
import type { TabId } from '../types';
import type { TranslationDictionary } from '../i18n/translations';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  t: TranslationDictionary;
}

export function BottomNav({ activeTab, onSelectTab, t }: BottomNavProps) {
  const navItems: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: 'home', label: t.tabs.home, icon: Home },
    { id: 'housing', label: t.tabs.housing, icon: Building2 },
    { id: 'services', label: t.tabs.services, icon: Scale },
    { id: 'prices', label: t.tabs.prices, icon: ShoppingBasket },
    { id: 'profile', label: t.tabs.profile, icon: UserCircle2 },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-5 h-[60px] items-center px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2342] ${
                active
                  ? 'text-[#0F2342]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 w-6 h-0.5 rounded-full bg-[#0F2342]"
                />
              )}
              <Icon
                className="w-[21px] h-[21px] shrink-0"
                strokeWidth={active ? 2.4 : 1.8}
              />
              <span
                className={`text-[11px] leading-tight whitespace-nowrap truncate max-w-full ${
                  active ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
