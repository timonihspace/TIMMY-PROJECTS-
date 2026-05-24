import type { Article, Category } from './types';

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: 'no-store' });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  articles: (category: Category = 'All', limit = 60) =>
    jsonFetch<{ articles: Article[] }>(
      `/api/articles?category=${encodeURIComponent(category)}&limit=${limit}`
    ).then((d) => d.articles),

  search: (q: string) =>
    jsonFetch<{ articles: Article[] }>(`/api/search?q=${encodeURIComponent(q)}`).then(
      (d) => d.articles
    ),

  trending: (limit = 8) =>
    jsonFetch<{ articles: Article[] }>(`/api/trending?limit=${limit}`).then((d) => d.articles),

  categories: () =>
    jsonFetch<{ categories: Category[] }>('/api/categories').then((d) => d.categories),

  engage: (id: string, kind: 'views' | 'shares' | 'bookmarks') =>
    fetch('/api/engage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, kind }),
    }).catch(() => {}),
};
