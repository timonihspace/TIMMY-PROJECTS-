'use client';

import { Bookmark, BookmarkCheck, Copy, ExternalLink, Share2, Check } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';
import type { Article } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { timeAgo, buildShareText } from '@/lib/format';
import { api } from '@/lib/api';

const CATEGORY_COLORS: Record<string, string> = {
  AI: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  Robotics: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  Startups: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  BigTech: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  Cybersecurity: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  EmergingTech: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
};

export function NewsCard({ article, isNew = false }: { article: Article; isNew?: boolean }) {
  const isBookmarked = useAppStore((s) => Boolean(s.bookmarks[article.id]));
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);
  const [copied, setCopied] = useState(false);

  const handleBookmark = () => {
    toggleBookmark(article);
    if (!isBookmarked) api.engage(article.id, 'bookmarks');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText(article));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      api.engage(article.id, 'shares');
    } catch {
      /* ignore */
    }
  };

  const handleShare = async () => {
    const text = buildShareText(article);
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, text, url: article.link });
        api.engage(article.id, 'shares');
        return;
      } catch {
        /* user cancelled */
      }
    }
    handleCopy();
  };

  const handleOpen = () => api.engage(article.id, 'views');

  return (
    <article
      className={clsx(
        'group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900',
        isNew && 'animate-slide-up ring-2 ring-brand-500/40'
      )}
    >
      {article.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.image}
          alt=""
          loading="lazy"
          className="h-44 w-full object-cover"
          onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
        />
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={clsx(
              'rounded-full px-2 py-0.5 font-medium',
              CATEGORY_COLORS[article.category] || 'bg-slate-500/10 text-slate-600'
            )}
          >
            {article.category}
          </span>
          <span className="text-slate-500 dark:text-slate-400">{article.source}</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-500 dark:text-slate-400">{timeAgo(article.publishedAt)}</span>
        </div>

        <h2 className="text-base font-semibold leading-snug line-clamp-3">
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpen}
            className="hover:text-brand-600 dark:hover:text-brand-400"
          >
            {article.title}
          </a>
        </h2>

        {article.description && (
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
            {article.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpen}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            Read more <ExternalLink className="h-3 w-3" />
          </a>
          <div className="flex items-center gap-1">
            <IconButton onClick={handleCopy} label={copied ? 'Copied!' : 'Copy for social'}>
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            </IconButton>
            <IconButton onClick={handleShare} label="Share">
              <Share2 className="h-4 w-4" />
            </IconButton>
            <IconButton onClick={handleBookmark} label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}>
              {isBookmarked ? (
                <BookmarkCheck className="h-4 w-4 text-brand-500" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </IconButton>
          </div>
        </div>
      </div>
    </article>
  );
}

function IconButton({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
    >
      {children}
    </button>
  );
}
