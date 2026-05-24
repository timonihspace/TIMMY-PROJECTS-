// Curated RSS feeds covering AI, robotics, startups, big tech, security, and emerging tech.
// Free, public feeds — no API keys required.
module.exports = [
  // AI / ML focused
  { name: 'MIT Technology Review',     url: 'https://www.technologyreview.com/feed/' },
  { name: 'Google AI Blog',            url: 'https://blog.google/technology/ai/rss/' },
  { name: 'OpenAI Blog',               url: 'https://openai.com/blog/rss.xml' },
  { name: 'DeepMind Blog',             url: 'https://deepmind.google/blog/rss.xml' },
  { name: 'Hugging Face Blog',         url: 'https://huggingface.co/blog/feed.xml' },
  { name: 'VentureBeat AI',            url: 'https://venturebeat.com/category/ai/feed/' },

  // Big Tech / general tech
  { name: 'TechCrunch',                url: 'https://techcrunch.com/feed/' },
  { name: 'The Verge',                 url: 'https://www.theverge.com/rss/index.xml' },
  { name: 'Wired',                     url: 'https://www.wired.com/feed/rss' },
  { name: 'Ars Technica',              url: 'https://feeds.arstechnica.com/arstechnica/index' },
  { name: 'Engadget',                  url: 'https://www.engadget.com/rss.xml' },

  // Cybersecurity
  { name: 'The Hacker News',           url: 'https://feeds.feedburner.com/TheHackersNews' },
  { name: 'Krebs on Security',         url: 'https://krebsonsecurity.com/feed/' },
  { name: 'Bleeping Computer',         url: 'https://www.bleepingcomputer.com/feed/' },

  // Robotics / emerging tech
  { name: 'IEEE Spectrum',             url: 'https://spectrum.ieee.org/feeds/feed.rss' },
  { name: 'Robohub',                   url: 'https://robohub.org/feed/' },

  // Startups
  { name: 'Hacker News (Front)',       url: 'https://hnrss.org/frontpage' },
];
