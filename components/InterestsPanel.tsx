'use client';

import clsx from 'clsx';
import { Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import type { Category } from '@/lib/types';

const ALL: Exclude<Category, 'All'>[] = [
  'AI',
  'Robotics',
  'Startups',
  'BigTech',
  'Cybersecurity',
  'EmergingTech',
];

const LABELS: Record<Exclude<Category, 'All'>, string> = {
  AI: 'AI',
  Robotics: 'Robotics',
  Startups: 'Startups',
  BigTech: 'Big Tech',
  Cybersecurity: 'Cybersecurity',
  EmergingTech: 'Emerging Tech',
};

export function InterestsPanel() {
  const interests = useAppStore((s) => s.interests);
  const toggle = useAppStore((s) => s.toggleInterest);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-brand-500" />
        <h3 className="text-sm font-semibold uppercase tracking-wide">Your interests</h3>
      </div>
      <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
        Pick topics you care about — your feed and notifications will prioritize them.
      </p>
      <div className="flex flex-wrap gap-2">
        {ALL.map((c) => {
          const on = interests.includes(c);
          return (
            <button
              key={c}
              onClick={() => toggle(c)}
              className={clsx(
                'rounded-full px-3 py-1 text-xs font-medium transition',
                on
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              )}
            >
              {LABELS[c]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
