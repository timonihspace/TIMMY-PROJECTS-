'use client';

import { Bookmark, Moon, Sun, Zap, Bell, BellOff } from 'lucide-react';
import { useAppStore } from '@/lib/store';

interface HeaderProps {
  liveCount: number;
  onOpenBookmarks: () => void;
}

export function Header({ liveCount, onOpenBookmarks }: HeaderProps) {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const notifications = useAppStore((s) => s.notificationsEnabled);
  const setNotifications = useAppStore((s) => s.setNotifications);
  const bookmarkCount = useAppStore((s) => Object.keys(s.bookmarks).length);

  return (
    <header className="sticky top-0 z-40 glass">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">TIMMYAI STREAM</h1>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                Real-time AI & tech intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 sm:inline-flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              {liveCount} live
            </span>

            <button
              onClick={() => setNotifications(!notifications)}
              aria-label="Toggle notifications"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {notifications ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
            </button>

            <button
              onClick={onOpenBookmarks}
              aria-label="Bookmarks"
              className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Bookmark className="h-5 w-5" />
              {bookmarkCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                  {bookmarkCount}
                </span>
              )}
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
