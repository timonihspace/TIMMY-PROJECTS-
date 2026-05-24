'use client';

import { useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import type { Article } from '@/lib/types';

export function BreakingToast({
  article,
  onDismiss,
}: {
  article: Article | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!article) return;
    const t = setTimeout(onDismiss, 6000);
    return () => clearTimeout(t);
  }, [article, onDismiss]);

  if (!article) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[92%] max-w-md -translate-x-1/2 animate-slide-up">
      <div className="flex items-start gap-3 rounded-xl border border-brand-500/30 bg-white p-3 shadow-2xl dark:border-brand-400/30 dark:bg-slate-900">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-500/15 text-brand-600 dark:text-brand-400">
          <Bell className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400">
            Breaking · {article.category}
          </div>
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 line-clamp-2 text-sm font-medium hover:underline"
          >
            {article.title}
          </a>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{article.source}</p>
        </div>
        <button
          onClick={onDismiss}
          aria-label="Dismiss"
          className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
