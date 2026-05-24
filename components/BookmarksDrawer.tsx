'use client';

import { X, ExternalLink, Trash2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { timeAgo } from '@/lib/format';

export function BookmarksDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggle = useAppStore((s) => s.toggleBookmark);
  const list = Object.values(bookmarks).sort((a, b) => b.publishedAt - a.publishedAt);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="absolute right-0 top-0 h-full w-full max-w-md animate-fade-in border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="text-base font-semibold">Saved articles ({list.length})</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="h-[calc(100%-3.25rem)] overflow-y-auto p-4">
          {list.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No bookmarks yet. Tap the bookmark icon on any article to save it.
            </p>
          ) : (
            <ul className="space-y-3">
              {list.map((a) => (
                <li
                  key={a.id}
                  className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={a.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      {a.title}
                    </a>
                    <button
                      onClick={() => toggle(a)}
                      aria-label="Remove bookmark"
                      className="shrink-0 rounded p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{a.source}</span>
                    <span>·</span>
                    <span>{timeAgo(a.publishedAt)}</span>
                    <a
                      href={a.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-brand-600 dark:text-brand-400"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
