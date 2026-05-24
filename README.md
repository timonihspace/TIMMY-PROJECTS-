# TIMMYAI STREAM

**Real-time AI & technology news, intelligently categorized.**

TIMMYAI STREAM aggregates articles from 17+ leading tech publications (TechCrunch,
MIT Tech Review, OpenAI, DeepMind, The Verge, Wired, Ars Technica, Hacker News,
The Hacker News, Krebs on Security, IEEE Spectrum, and more), categorizes them
into AI / Robotics / Startups / Big Tech / Cybersecurity / Emerging Tech, and
streams new articles to every connected client over WebSockets — no refresh
required.

## Features

- **Real-time feed** — Socket.io pushes new articles within seconds of
  publication; cards highlight on arrival.
- **Smart categorization** — keyword classifier tags each article and powers
  the category filter.
- **Personalized "For you"** — pick interests; matching articles float to the
  top of your feed and trigger breaking-news toasts.
- **Trending section** — recency-weighted engagement score (views x1, shares x5,
  bookmarks x3, half-life 6h).
- **Full-text search** — debounced search across title, description, and source.
- **Bookmarks** — persisted locally; quick drawer for saved articles.
- **One-click share / copy-for-social** — uses `navigator.share` where
  available, falls back to clipboard with a pre-formatted social caption.
- **Dark / light mode** — persisted across sessions.
- **Mobile-first responsive UI** — Tailwind + Lucide icons.
- **SEO-ready** — Next.js App Router with metadata, OpenGraph, and Twitter cards.

## Architecture

```
Browser  <-- WebSocket -->  Custom Node server (server.js)
   |                           |
   |  /api/articles, search,   |--> Aggregator (server/aggregator.js)
   |  trending, engage         |       polls RSS every 60s
   |                           |
   v                           v
Next.js (App Router)       In-memory + JSON store (server/store.js)
                              `-- swap for Postgres / Mongo / Firestore
```

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS,
  Zustand (persisted to `localStorage`), Socket.io client.
- **Backend:** Node http server fronting Next + Socket.io. RSS via `rss-parser`.
- **Data:** in-memory ring buffer (max 2000 articles) with disk snapshot to
  `data/cache.json` for warm restarts. Designed to swap to a real DB by
  replacing `server/store.js`.

## REST API

| Method | Path                | Description                                   |
| ------ | ------------------- | --------------------------------------------- |
| GET    | `/api/health`       | uptime + article count                        |
| GET    | `/api/categories`   | available categories                          |
| GET    | `/api/articles`     | `?category=AI&limit=50&offset=0`              |
| GET    | `/api/search`       | `?q=query`                                    |
| GET    | `/api/trending`     | `?limit=10`                                   |
| POST   | `/api/engage`       | body `{ id, kind: views \| shares \| bookmarks }` |

## Socket.io events

| Event                  | Direction       | Payload                  |
| ---------------------- | --------------- | ------------------------ |
| `hello`                | server -> client | `{ articles: number }`   |
| `articles:new`         | server -> client | `Article[]`              |
| `articles:category`    | server -> client | `Article` (room-scoped)  |
| `subscribe`            | client -> server | `Category[]`             |
| `unsubscribe`          | client -> server | `Category[]`             |
| `engage`               | client -> server | `{ id, kind }`           |

## Local development

```bash
# 1. Install deps
npm install

# 2. (Optional) configure
cp .env.example .env
# edit POLL_INTERVAL_SECONDS, EXTRA_FEEDS as desired

# 3. Run dev server (custom Next + Socket.io)
npm run dev

# 4. Open
# http://localhost:3000
```

The aggregator runs immediately on startup; expect the first batch within ~10s.

## Production build

```bash
npm run build
npm start
```

## Deployment notes

- **Vercel:** the custom `server.js` requires a Node target. Use a long-running
  host (Render, Railway, Fly.io, AWS App Runner, ECS, or a self-managed VM).
  Vercel serverless does not preserve WebSocket connections or the in-memory
  store, so for Vercel-only deploys, swap Socket.io for Pusher / Ably and
  swap `server/store.js` for a managed DB (Postgres on Neon, Mongo Atlas,
  or Firestore).
- **Environment variables:** see `.env.example`.
- **Caching:** REST responses set `Cache-Control: public, max-age=10` so a
  CDN in front (CloudFront / Vercel Edge / Cloudflare) absorbs read traffic.
- **Scaling:** to run multiple instances, replace the in-memory `store` with
  a shared DB and broadcast Socket.io events via the Redis adapter
  (`@socket.io/redis-adapter`).

## Roadmap (optional advanced features)

- AI summarization endpoint (`/api/articles/:id/summary`) backed by an LLM.
- Sentiment analysis pipeline that tags each article on ingestion.
- Voice playback via the Web Speech API.
- Multilingual UI + on-the-fly translation of titles/descriptions.
- Push notifications via the Push API + service worker.

## License

MIT
