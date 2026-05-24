'use client';

import clsx from 'clsx';
import type { Category } from '@/lib/types';

const LABELS: Record<Category, string> = {
  All: 'All',
  AI: 'AI',
  Robotics: 'Robotics',
  Startups: 'Startups',
  BigTech: 'Big Tech',
  Cybersecurity: 'Cybersecurity',
  EmergingTech: 'Emerging Tech',
};

interface Props {
  categories: Category[];
  active: Category;
  onChange: (c: Category) => void;
}

export function CategoryFilter({ categories, active, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {categories.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={clsx(
            'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition',
            active === c
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          )}
        >
          {LABELS[c]}
        </button>
      ))}
    </div>
  );
}
