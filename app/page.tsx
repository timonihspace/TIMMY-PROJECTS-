'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { CategoryFilter } from '@/components/CategoryFilter';
import { SearchBar } from '@/components/SearchBar';
import { NewsCard } from '@/components/NewsCard';
import { TrendingSection } from '@/components/TrendingSection';
import { InterestsPanel } from '@/components/InterestsPanel';
import { BookmarksDrawer } from '@/components/BookmarksDrawer';
import { BreakingToast } from '@/components/Toast';
import { api } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useAppStore } from '@/lib/store';
import type { Article, Category } from '@/lib/types';

const ALL_CATEGORIES: Category[] = [
  'All', 'AI', 'Robotics', 'Startups', 'BigTech', 'Cybersecurity', 'EmergingTech',
];

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [trending, setTrending] = useState<Article[]>([]);
  const [category, setCategory] = useState<Category>('All');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Article[] | null>(null);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [toast, setToast] = useState<Article | null>(null);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const interests = useAppStore((s) => s.interests);
  const notificationsEnabled = useAppStore((s) => s.notificationsEnabled);

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initial load + on category change
  useEffect(() => {
    let cancel = false;
    setLoading(true);
    api
      .articles(category, 80)
      .then((a) => !cancel && setArticles(a))
      .catch(() => !cancel && setArticles([]))
      .finally(() => !cancel && setLoading(false));
    return () => {
      cancel = true;
    };
  }, [category]);

  // Trending refresh every 30s
  useEffect(() => {
    const load = () => api.trending(8).then(setTrending).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  // Debounced search
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    searchTimer.current = setTimeout(() => {
      api.search(query).then(setSearchResults).catch(() => setSearchResults([]));
    }, 250);
  }, [query]);

  // Real-time updates via Socket.io
  useEffect(() => {
    const socket = getSocket();

    const onNew = (fresh: Article[]) => {
      setArticles((prev) => {
        const seen = new Set(prev.map((a) => a.id));
        const additions = fresh.filter((a) => !seen.has(a.id));
        if (!additions.length) return prev;
        // mark new ids for the highlight animation
        setNewIds((s) => {
          const next = new Set(s);
          additions.forEach((a) => next.add(a.id));
          return next;
        });
        // Filter additions by selected category before merging into view
        const visible =
          category === 'All' ? additions : additions.filter((a) => a.category === category);
        return [...visible, ...prev];
      });

      // Toast for the most relevant breaking article if notifications are on
      if (notificationsEnabled) {
        const relevant =
          fresh.find((a) => interests.includes(a.category as Exclude<Category, 'All'>)) ?? fresh[0];
        if (relevant) setToast(relevant);
      }
    };

    socket.on('articles:new', onNew);
    return () => {
      socket.off('articles:new', onNew);
    };
  }, [category, interests, notificationsEnabled]);

  // Clear "new" highlight after a delay so the cards settle
  useEffect(() => {
    if (newIds.size === 0) return;
    const t = setTimeout(() => setNewIds(new Set()), 4000);
    return () => clearTimeout(t);
  }, [newIds]);

  // Personalized "For you" feed: interest articles first, then the rest
  const displayed = useMemo(() => {
    if (searchResults) return searchResults;
    if (category !== 'All' || interests.length === 0) return articles;
    const inSet = new Set<string>(interests);
    const matches = articles.filter((a) => inSet.has(a.category));
    const rest = articles.filter((a) => !inSet.has(a.category));
    return [...matches, ...rest];
  }, [articles, searchResults, category, interests]);

  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <>
      <Header liveCount={articles.length} onOpenBookmarks={() => setBookmarksOpen(true)} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            The pulse of AI & technology
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Aggregated from {17}+ sources. Updated in real time.
          </p>
        </section>

        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <SearchBar value={query} onChange={setQuery} />
          <CategoryFilter
            categories={ALL_CATEGORIES}
            active={category}
            onChange={(c) => {
              setCategory(c);
              setQuery('');
            }}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div>
            {loading && articles.length === 0 ? (
              <SkeletonGrid />
            ) : displayed.length === 0 ? (
              <EmptyState query={query} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
                {displayed.map((a) => (
                  <NewsCard key={a.id} article={a} isNew={newIds.has(a.id)} />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            <InterestsPanel />
            <TrendingSection articles={trending} />
            <FooterMini />
          </div>
        </div>
      </main>

      <BookmarksDrawer open={bookmarksOpen} onClose={() => setBookmarksOpen(false)} />
      <BreakingToast article={toast} onDismiss={dismissToast} />
    </>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-3 h-44 w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="mb-2 h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mb-2 h-5 w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {query
          ? `No articles match “${query}”. Try a different keyword.`
          : 'No articles yet — the aggregator is fetching the first batch. Hang tight.'}
      </p>
    </div>
  );
}

function FooterMini() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      <p>
        TIMMYAI STREAM aggregates public RSS feeds from leading tech publications. Articles link
        to the original source.
      </p>
    </div>
  );
}
