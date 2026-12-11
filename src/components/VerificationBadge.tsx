import React from 'react';
import { CheckCircle2, Clock3, ShieldAlert, XCircle } from 'lucide-react';
import type { VerificationStatus } from '../types';

interface VerificationBadgeProps {
  status: VerificationStatus;
  label: string;
}

export function VerificationBadge({ status, label }: VerificationBadgeProps) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold whitespace-nowrap">
        <Clock3 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-xs font-semibold whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold whitespace-nowrap">
      <ShieldAlert className="w-3.5 h-3.5 text-slate-500 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
