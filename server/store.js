// In-memory article store with optional disk persistence. Designed to be
// trivially swappable for Postgres/Mongo/Firestore later — every consumer
// only touches the methods on this object.

const fs = require('fs');
const path = require('path');

const CACHE_PATH = path.join(__dirname, '..', 'data', 'cache.json');
const MAX_ARTICLES = 2000;

class ArticleStore {
  constructor() {
    this.byId = new Map();        // id -> article
    this.order = [];              // newest-first ids
    this.engagement = new Map();  // id -> { views, shares, bookmarks }
    this._load();
  }

  _load() {
    try {
      if (fs.existsSync(CACHE_PATH)) {
        const raw = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
        for (const a of raw.articles || []) {
          this.byId.set(a.id, a);
          this.order.push(a.id);
        }
        for (const [id, eng] of Object.entries(raw.engagement || {})) {
          this.engagement.set(id, eng);
        }
        console.log(`[store] loaded ${this.byId.size} articles from cache`);
      }
    } catch (err) {
      console.warn('[store] could not load cache:', err.message);
    }
  }

  _persist() {
    try {
      fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
      const articles = this.order.map((id) => this.byId.get(id)).filter(Boolean);
      const engagement = Object.fromEntries(this.engagement);
      fs.writeFileSync(CACHE_PATH, JSON.stringify({ articles, engagement }));
    } catch (err) {
      console.warn('[store] could not persist cache:', err.message);
    }
  }

  /** Insert article if new. Returns true if inserted. */
  upsert(article) {
    if (this.byId.has(article.id)) return false;
    this.byId.set(article.id, article);
    this.order.unshift(article.id);

    // Cap memory: evict oldest beyond MAX_ARTICLES
    if (this.order.length > MAX_ARTICLES) {
      const evictId = this.order.pop();
      this.byId.delete(evictId);
      this.engagement.delete(evictId);
    }
    return true;
  }

  /** Add many; returns the array of newly-inserted articles (newest first). */
  upsertMany(articles) {
    const fresh = [];
    for (const a of articles) {
      if (this.upsert(a)) fresh.push(a);
    }
    // Re-sort `order` strictly by publishedAt to keep newest-first stable
    this.order.sort((a, b) => {
      const A = this.byId.get(a)?.publishedAt || 0;
      const B = this.byId.get(b)?.publishedAt || 0;
      return B - A;
    });
    if (fresh.length) this._persist();
    return fresh;
  }

  list({ category, limit = 50, offset = 0 } = {}) {
    let ids = this.order;
    if (category && category !== 'All') {
      ids = ids.filter((id) => this.byId.get(id)?.category === category);
    }
    return ids.slice(offset, offset + limit).map((id) => this._enrich(id));
  }

  search(query, { limit = 30 } = {}) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const id of this.order) {
      const a = this.byId.get(id);
      if (!a) continue;
      const hay = `${a.title} ${a.description} ${a.source}`.toLowerCase();
      if (hay.includes(q)) results.push(this._enrich(id));
      if (results.length >= limit) break;
    }
    return results;
  }

  /** Trending = recency-weighted engagement score. */
  trending({ limit = 10 } = {}) {
    const now = Date.now();
    const scored = this.order.map((id) => {
      const a = this.byId.get(id);
      const e = this.engagement.get(id) || { views: 0, shares: 0, bookmarks: 0 };
      // engagement weight: views * 1, shares * 5, bookmarks * 3
      const eng = e.views + e.shares * 5 + e.bookmarks * 3;
      // half-life of 6 hours
      const ageHours = (now - (a.publishedAt || now)) / 3.6e6;
      const recency = Math.pow(0.5, ageHours / 6);
      const score = (eng + 1) * recency;
      return { id, score };
    });
    scored.sort((x, y) => y.score - x.score);
    return scored.slice(0, limit).map(({ id }) => this._enrich(id));
  }

  recordEngagement(id, kind) {
    if (!this.byId.has(id)) return;
    const e = this.engagement.get(id) || { views: 0, shares: 0, bookmarks: 0 };
    if (kind in e) e[kind] += 1;
    this.engagement.set(id, e);
  }

  _enrich(id) {
    const a = this.byId.get(id);
    if (!a) return null;
    const e = this.engagement.get(id) || { views: 0, shares: 0, bookmarks: 0 };
    return { ...a, engagement: e };
  }

  size() {
    return this.byId.size;
  }
}

module.exports = new ArticleStore();
