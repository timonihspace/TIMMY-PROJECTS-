// Custom Next.js server.
// - Boots Next in standalone mode
// - Mounts Socket.io for real-time article pushes
// - Exposes a small REST surface alongside Next routes
// - Starts the RSS aggregator loop and broadcasts fresh articles

const http = require('http');
const next = require('next');
const { Server } = require('socket.io');
const { parse } = require('url');

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);
const hostname = process.env.HOSTNAME || '0.0.0.0';

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const store = require('./server/store');
const aggregator = require('./server/aggregator');
const { CATEGORIES } = require('./server/categorize');

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'public, max-age=10, s-maxage=10');
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

app.prepare().then(() => {
  const server = http.createServer(async (req, res) => {
    const parsedUrl = parse(req.url, true);
    const { pathname, query } = parsedUrl;

    try {
      // ---- REST API ----
      if (pathname === '/api/health') {
        return json(res, 200, { ok: true, articles: store.size(), uptime: process.uptime() });
      }

      if (pathname === '/api/categories') {
        return json(res, 200, { categories: ['All', ...CATEGORIES] });
      }

      if (pathname === '/api/articles') {
        const category = query.category || 'All';
        const limit = Math.min(parseInt(query.limit || '50', 10), 200);
        const offset = parseInt(query.offset || '0', 10);
        return json(res, 200, { articles: store.list({ category, limit, offset }) });
      }

      if (pathname === '/api/search') {
        const q = (query.q || '').toString();
        return json(res, 200, { articles: store.search(q, { limit: 50 }) });
      }

      if (pathname === '/api/trending') {
        const limit = Math.min(parseInt(query.limit || '10', 10), 50);
        return json(res, 200, { articles: store.trending({ limit }) });
      }

      if (pathname === '/api/engage' && req.method === 'POST') {
        const body = await readBody(req);
        if (body.id && ['views', 'shares', 'bookmarks'].includes(body.kind)) {
          store.recordEngagement(body.id, body.kind);
          return json(res, 200, { ok: true });
        }
        return json(res, 400, { ok: false, error: 'invalid payload' });
      }

      // ---- Next.js handler ----
      return handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Request error:', err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  });

  // ---- Socket.io ----
  const io = new Server(server, {
    cors: { origin: '*' },
    path: '/socket.io',
  });

  io.on('connection', (socket) => {
    socket.emit('hello', { articles: store.size() });

    // Allow clients to subscribe to per-category rooms
    socket.on('subscribe', (categories = []) => {
      for (const c of categories) socket.join(`cat:${c}`);
    });
    socket.on('unsubscribe', (categories = []) => {
      for (const c of categories) socket.leave(`cat:${c}`);
    });

    socket.on('engage', ({ id, kind }) => {
      if (id && ['views', 'shares', 'bookmarks'].includes(kind)) {
        store.recordEngagement(id, kind);
      }
    });
  });

  // ---- Aggregator loop ----
  const intervalSeconds = parseInt(process.env.POLL_INTERVAL_SECONDS || '60', 10);
  aggregator.start({
    intervalSeconds,
    onFresh: (fresh) => {
      // Broadcast to everyone
      io.emit('articles:new', fresh);
      // And to per-category rooms (for finer-grained notifications)
      for (const a of fresh) {
        io.to(`cat:${a.category}`).emit('articles:category', a);
      }
    },
  });

  server.listen(port, hostname, () => {
    console.log(`> TIMMYAI STREAM ready on http://${hostname}:${port}`);
    console.log(`> Polling RSS every ${intervalSeconds}s`);
  });
});
