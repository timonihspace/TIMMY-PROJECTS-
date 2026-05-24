'use client';

import { TrendingUp, ExternalLink } from 'lucide-react';
import type { Article } from '@/lib/types';
import { timeAgo } from '@/lib/format';
import { api } from '@/lib/api';

export function TrendingSection({ articles }: { articles: Article[] }) {
  if (!articles.length) return null;
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-brand-500" />
        <h3 className="text-sm font-semibold uppercase tracking-wide">Trending now</h3>
      </div>
      <ol className="space-y-3">
        {articles.map((a, i) => (
          <li key={a.id} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-brand-500/10 text-xs font-bold text-brand-600 dark:text-brand-400">
              {i + 1}
            </span>
            <div className="min-w-0">
              <a
                href={a.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => api.engage(a.id, 'views')}
                className="line-clamp-2 text-sm font-medium hover:text-brand-600 dark:hover:text-brand-400"
              >
                {a.title}
              </a>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{a.source}</span>
                <span>·</span>
                <span>{timeAgo(a.publishedAt)}</span>
                <ExternalLink className="h-3 w-3" />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
