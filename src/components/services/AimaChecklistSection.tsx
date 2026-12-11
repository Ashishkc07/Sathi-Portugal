import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  CloudCheck,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { TranslationDictionary } from '../../i18n/translations';
import type { AimaChecklistProgress, AimaRouteId } from '../../types';

interface AimaChecklistSectionProps {
  t: TranslationDictionary;
}

const ROUTE_IDS: AimaRouteId[] = [
  'first_permit',
  'renewal',
  'family_reunification',
  'cplp',
];

const LOCAL_STORAGE_PREFIX = 'saathi_aima_checklist_';

export function AimaChecklistSection({ t }: AimaChecklistSectionProps) {
  const { user, authReady, profile } = useAuth();
  const [selectedRoute, setSelectedRoute] = useState<AimaRouteId>('first_permit');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const items = t.services.checklist.itemsByRoute[selectedRoute];

  // Load checklist from Firestore when authenticated & profile exists, otherwise localStorage
  useEffect(() => {
    if (!authReady) return;

    if (!user || !user.emailVerified || !profile) {
      try {
        const raw = window.localStorage.getItem(
          `${LOCAL_STORAGE_PREFIX}${selectedRoute}`
        );
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) {
            setCompletedIds(parsed.filter((x): x is string => typeof x === 'string'));
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }
      setCompletedIds([]);
      return;
    }

    setLoadingRoute(true);
    const docPath = `users/${user.uid}/aimaChecklists/${selectedRoute}`;
    const unsub = onSnapshot(
      doc(db, 'users', user.uid, 'aimaChecklists', selectedRoute),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data() as AimaChecklistProgress;
          setCompletedIds(Array.isArray(data.completedIds) ? data.completedIds : []);
        } else {
          setCompletedIds([]);
        }
        setLoadingRoute(false);
      },
      (error) => {
        setLoadingRoute(false);
        handleFirestoreError(error, OperationType.GET, docPath);
      }
    );

    return unsub;
  }, [authReady, user, profile, selectedRoute]);

  const persistChecklist = async (nextIds: string[]) => {
    setCompletedIds(nextIds);

    if (!user || !user.emailVerified || !profile) {
      try {
        window.localStorage.setItem(
          `${LOCAL_STORAGE_PREFIX}${selectedRoute}`,
          JSON.stringify(nextIds)
        );
      } catch {
        // Ignore storage errors
      }
      return;
    }

    const docPath = `users/${user.uid}/aimaChecklists/${selectedRoute}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'aimaChecklists', selectedRoute), {
        routeId: selectedRoute,
        completedIds: nextIds.slice(0, 20),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  };

  const handleToggleItem = (itemId: string) => {
    const exists = completedIds.includes(itemId);
    const next = exists
      ? completedIds.filter((id) => id !== itemId)
      : [...completedIds, itemId];
    void persistChecklist(next);
  };

  const handleReset = () => {
    void persistChecklist([]);
  };

  const readyCount = items.filter((i) => completedIds.includes(i.id)).length;
  const totalCount = items.length;
  const progressPercent =
    totalCount > 0 ? Math.round((readyCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Route Selector & Progress Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <label
            htmlFor="aima-route-select"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.services.checklist.routeLabel}
          </label>
          <select
            id="aima-route-select"
            value={selectedRoute}
            onChange={(e) => {
              setSelectedRoute(e.target.value as AimaRouteId);
              setExpandedItemId(null);
            }}
            className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2342]"
          >
            {ROUTE_IDS.map((routeId) => (
              <option key={routeId} value={routeId}>
                {t.services.checklist.routes[routeId]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {t.services.checklist.progressText(readyCount, totalCount)}
            </span>
            <span className="font-mono-tabular text-xs font-semibold text-[#0F2342]">
              {progressPercent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              {user && user.emailVerified && profile ? (
                <>
                  <CloudCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{t.services.checklist.savedSyncNote}</span>
                </>
              ) : (
                <>
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{t.services.checklist.guestSyncNote}</span>
                </>
              )}
            </div>

            {readyCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[36px] inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 rounded-lg hover:bg-slate-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.services.checklist.resetRouteBtn}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Checklist Items */}
      {loadingRoute ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 text-sm text-slate-500">
          {t.common.loading}
        </div>
      ) : (
        <section className="space-y-2.5">
          {items.map((item) => {
            const checked = completedIds.includes(item.id);
            const expanded = expandedItemId === item.id;
            return (
              <div
                key={item.id}
                className={`bg-white border rounded-2xl transition-colors ${
                  checked ? 'border-emerald-200 bg-emerald-50/25' : 'border-slate-200'
                }`}
              >
                <div className="flex items-stretch">
                  <button
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    aria-pressed={checked}
                    className="flex-1 min-h-[60px] p-4 flex items-start gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2342] rounded-l-2xl"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                    </span>
                    <span
                      className={`text-sm font-semibold leading-snug ${
                        checked ? 'text-slate-600 line-through' : 'text-slate-900'
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedItemId(expanded ? null : item.id)
                    }
                    aria-expanded={expanded}
                    aria-label={t.services.checklist.expandHint}
                    className="min-w-[48px] px-3 flex items-center justify-center text-slate-400 hover:text-[#0F2342] rounded-r-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2342]"
                  >
                    {expanded ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {expanded && (
                  <div className="px-4 pb-4 pt-0 pl-[54px] text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
