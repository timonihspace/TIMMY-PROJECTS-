// Lightweight keyword-based categorizer. Each article is scored against
// every category; the highest-scoring category wins. Multi-label tags
// are also returned so the UI can show them.
//
// Categories: AI, Robotics, Startups, BigTech, Cybersecurity, EmergingTech.

const CATEGORIES = {
  AI: [
    'artificial intelligence', 'machine learning', 'deep learning', 'neural network',
    'llm', 'large language model', 'gpt', 'chatgpt', 'gemini', 'claude', 'anthropic',
    'openai', 'transformer', 'generative ai', 'genai', 'diffusion', 'stable diffusion',
    'mistral', 'llama', 'foundation model', 'rag', 'agent', 'multimodal',
  ],
  Robotics: [
    'robot', 'robotics', 'humanoid', 'drone', 'autonomous vehicle', 'self-driving',
    'boston dynamics', 'tesla bot', 'optimus', 'figure ai', 'manipulation',
  ],
  Startups: [
    'startup', 'series a', 'series b', 'series c', 'seed round', 'funding round',
    'venture capital', 'raised', 'valuation', 'y combinator', 'yc', 'unicorn',
    'ipo', 'acquisition', 'acquires',
  ],
  BigTech: [
    'google', 'alphabet', 'microsoft', 'apple', 'meta', 'facebook', 'amazon', 'aws',
    'nvidia', 'intel', 'tesla', 'tiktok', 'bytedance', 'samsung', 'oracle',
  ],
  Cybersecurity: [
    'security', 'cybersecurity', 'breach', 'hack', 'hacker', 'ransomware', 'malware',
    'phishing', 'zero-day', 'cve', 'exploit', 'vulnerability', 'data leak',
    'encryption', 'patch tuesday',
  ],
  EmergingTech: [
    'quantum', 'blockchain', 'web3', 'crypto', 'ar/vr', 'augmented reality',
    'virtual reality', 'metaverse', 'biotech', 'crispr', 'fusion', 'space',
    'satellite', 'spacex', 'nuclear', 'battery', 'graphene', '6g',
  ],
};

function score(text, keywords) {
  let s = 0;
  for (const kw of keywords) {
    // word-boundary-ish match, case-insensitive
    const re = new RegExp(`(^|\\W)${kw.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}(\\W|$)`, 'i');
    if (re.test(text)) s += 1;
  }
  return s;
}

function categorize(article) {
  const haystack = `${article.title || ''} \n ${article.description || ''} \n ${article.content || ''}`;
  const tags = [];
  let best = { name: 'AI', score: 0 };

  for (const [name, keywords] of Object.entries(CATEGORIES)) {
    const s = score(haystack, keywords);
    if (s > 0) tags.push({ name, score: s });
    if (s > best.score) best = { name, score: s };
  }

  // If nothing matched, default to "BigTech" for general tech news
  const category = best.score === 0 ? 'BigTech' : best.name;
  const sortedTags = tags.sort((a, b) => b.score - a.score).map((t) => t.name);

  return { category, tags: sortedTags };
}

module.exports = { categorize, CATEGORIES: Object.keys(CATEGORIES) };
