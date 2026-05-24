// Client-side persistent store: theme, bookmarks, interests, notification prefs.
// Backed by zustand + localStorage so user state survives reloads.

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Article, Category } from './types';

type Theme = 'light' | 'dark';

interface AppState {
  theme: Theme;
  bookmarks: Record<string, Article>;
  interests: Exclude<Category, 'All'>[];
  notificationsEnabled: boolean;

  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
  toggleBookmark: (a: Article) => void;
  isBookmarked: (id: string) => boolean;
  setInterests: (c: Exclude<Category, 'All'>[]) => void;
  toggleInterest: (c: Exclude<Category, 'All'>) => void;
  setNotifications: (v: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      bookmarks: {},
      interests: ['AI', 'BigTech'],
      notificationsEnabled: true,

      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      setTheme: (theme) => set({ theme }),

      toggleBookmark: (a) =>
        set((s) => {
          const next = { ...s.bookmarks };
          if (next[a.id]) delete next[a.id];
          else next[a.id] = a;
          return { bookmarks: next };
        }),
      isBookmarked: (id) => Boolean(get().bookmarks[id]),

      setInterests: (interests) => set({ interests }),
      toggleInterest: (c) =>
        set((s) => ({
          interests: s.interests.includes(c)
            ? s.interests.filter((x) => x !== c)
            : [...s.interests, c],
        })),

      setNotifications: (notificationsEnabled) => set({ notificationsEnabled }),
    }),
    {
      name: 'timmyai-stream',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
