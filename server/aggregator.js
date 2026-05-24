// Polls every configured RSS source, normalizes entries into a uniform
// Article shape, categorizes them, and pushes new ones into the store.
// Returns the freshly-inserted articles so the caller can broadcast them.

const Parser = require('rss-parser');
const crypto = require('crypto');
const sources = require('./sources');
const { categorize } = require('./categorize');
const store = require('./store');

const parser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'TIMMYAI-STREAM/1.0 (+https://timmyai.stream)' },
});

function makeId(link, title) {
  return crypto
    .createHash('sha1')
    .update(`${link || ''}::${title || ''}`)
    .digest('hex')
    .slice(0, 16);
}

function clean(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickImage(item) {
  if (item.enclosure?.url) return item.enclosure.url;
  const media = item['media:content'] || item['media:thumbnail'];
  if (media?.$?.url) return media.$.url;
  const m = (item['content:encoded'] || item.content || '').match(
    /<img[^>]+src=["']([^"']+)["']/i
  );
  return m ? m[1] : null;
}

async function fetchOne(source) {
  try {
    const feed = await parser.parseURL(source.url);
    return (feed.items || []).map((item) => {
      const title = clean(item.title || '');
      const link = item.link || item.guid || '';
      const description = clean(item.contentSnippet || item.summary || item.content || '');
      const publishedAt = item.isoDate
        ? new Date(item.isoDate).getTime()
        : item.pubDate
        ? new Date(item.pubDate).getTime()
        : Date.now();
      const base = {
        id: makeId(link, title),
        title,
        description: description.slice(0, 400),
        link,
        image: pickImage(item),
        author: item.creator || item.author || null,
        source: source.name,
        publishedAt,
      };
      const { category, tags } = categorize(base);
      return { ...base, category, tags };
    });
  } catch (err) {
    console.warn(`[aggregator] ${source.name} failed: ${err.message}`);
    return [];
  }
}

async function pollAll() {
  const extra = (process.env.EXTRA_FEEDS || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean)
    .map((url) => ({ name: new URL(url).hostname, url }));

  const all = [...sources, ...extra];
  const results = await Promise.all(all.map(fetchOne));
  const flat = results.flat().filter((a) => a.title && a.link);
  const fresh = store.upsertMany(flat);
  return fresh;
}

function start({ intervalSeconds = 60, onFresh } = {}) {
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const fresh = await pollAll();
      if (fresh.length) {
        console.log(`[aggregator] +${fresh.length} new articles (total ${store.size()})`);
        if (onFresh) onFresh(fresh);
      }
    } catch (err) {
      console.error('[aggregator] tick error:', err);
    } finally {
      running = false;
    }
  };
  // Kick off immediately, then on interval.
  tick();
  return setInterval(tick, intervalSeconds * 1000);
}

module.exports = { start, pollAll };
