const axios = require('axios');
const crypto = require('crypto');
const env = require('../config/env');
const mockNews = require('../data/mockNews');

const CATEGORIES = ['All', 'Technology', 'Business', 'Finance', 'World', 'Sports', 'Health', 'Science'];

const CATEGORY_ALIASES = {
  all: 'All',
  tech: 'Technology',
  technology: 'Technology',
  business: 'Business',
  finance: 'Finance',
  global: 'World',
  world: 'World',
  general: 'World',
  sports: 'Sports',
  sport: 'Sports',
  health: 'Health',
  science: 'Science',
};

// Simple in-memory cache for live API responses (5 minutes TTL)
let liveCache = {
  articles: [],
  fetchedAt: 0,
  provider: null,
};
const CACHE_TTL_MS = 5 * 60 * 1000;

function normalizeCategory(input = 'All') {
  const key = String(input || 'All').trim().toLowerCase();
  return CATEGORY_ALIASES[key] || 'World';
}

function estimateReadTime(text = '') {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(2, Math.ceil(words / 180) + 1);
  return `${minutes} min read`;
}

function makeStableId(prefix, raw) {
  return `${prefix}-${crypto.createHash('sha1').update(String(raw)).digest('hex').slice(0, 12)}`;
}

function inferCategoryFromText(text = '') {
  const lower = text.toLowerCase();
  if (/(ai|chip|software|cyber|cloud|tech|code|quantum|gpu|robot)/.test(lower)) return 'Technology';
  if (/(stock|bond|yield|bank|fed|inflation|crypto|market|currency|fintech)/.test(lower)) return 'Finance';
  if (/(retail|supply chain|ceo|merger|startup|enterprise|revenue|manufacturing)/.test(lower)) return 'Business';
  if (/(football|cricket|nba|olympic|match|league|tournament|athlete|racing)/.test(lower)) return 'Sports';
  if (/(vaccine|hospital|clinical|health|medical|patient|therapy|disease)/.test(lower)) return 'Health';
  if (/(space|nasa|webb|battery|ocean|climate|physics|genome|chemistry)/.test(lower)) return 'Science';
  return 'World';
}

function normalizeNewsDataArticle(item) {
  const rawCategories = Array.isArray(item.category) ? item.category : [];
  const mappedHint = rawCategories.find((c) => c && c.toLowerCase() !== 'top' && c.toLowerCase() !== 'other');
  const textForCategory = `${item.title || ''} ${item.description || ''}`;
  const category = mappedHint ? normalizeCategory(mappedHint) : inferCategoryFromText(textForCategory);

  const rawContent = item.content && !/ONLY AVAILABLE IN/i.test(item.content) ? item.content : '';
  const description = item.description || item.title || '';
  const content = rawContent || description;

  return {
    id: makeStableId('newsdata', item.article_id || item.link || item.title),
    title: item.title || 'Untitled Story',
    description,
    content,
    url: item.link || '',
    imageUrl: item.image_url || '',
    source: item.source_name || item.source_id || 'NewsData',
    author: Array.isArray(item.creator) && item.creator[0] ? item.creator[0] : item.source_name || 'Wire Desk',
    category,
    publishedAt: item.pubDate ? new Date(item.pubDate.replace(' ', 'T') + 'Z').toISOString() : new Date().toISOString(),
    readTime: estimateReadTime(content),
    isDemo: false,
  };
}

function normalizeGNewsArticle(item, categoryHint) {
  const textForCategory = `${item.title || ''} ${item.description || ''}`;
  const category = categoryHint && categoryHint !== 'All'
    ? normalizeCategory(categoryHint)
    : inferCategoryFromText(textForCategory);
  const content = item.content || item.description || '';
  return {
    id: makeStableId('gnews', item.url || item.title),
    title: item.title || 'Untitled Story',
    description: item.description || '',
    content,
    url: item.url || '',
    imageUrl: item.image || '',
    source: item.source?.name || 'GNews',
    author: item.source?.name || 'Wire Desk',
    category,
    publishedAt: item.publishedAt || new Date().toISOString(),
    readTime: estimateReadTime(content),
    isDemo: false,
  };
}

function normalizeNewsApiArticle(item, categoryHint) {
  const textForCategory = `${item.title || ''} ${item.description || ''}`;
  const category = categoryHint && categoryHint !== 'All'
    ? normalizeCategory(categoryHint)
    : inferCategoryFromText(textForCategory);
  const content = (item.content || item.description || '').replace(/\[\+\d+\schars\]$/, '').trim();
  return {
    id: makeStableId('newsapi', item.url || item.title),
    title: item.title || 'Untitled Story',
    description: item.description || '',
    content: content || item.description || '',
    url: item.url || '',
    imageUrl: item.urlToImage || '',
    source: item.source?.name || 'NewsAPI',
    author: item.author || item.source?.name || 'Staff Reporter',
    category,
    publishedAt: item.publishedAt || new Date().toISOString(),
    readTime: estimateReadTime(content),
    isDemo: false,
  };
}

function deduplicateArticles(articles) {
  const seenIds = new Set();
  const seenTitles = new Set();
  const result = [];
  for (const art of articles) {
    const titleKey = (art.title || '').trim().toLowerCase();
    if (!art.id || seenIds.has(art.id) || (titleKey && seenTitles.has(titleKey))) continue;
    seenIds.add(art.id);
    if (titleKey) seenTitles.add(titleKey);
    result.push(art);
  }
  return result;
}

async function fetchLiveArticles() {
  const now = Date.now();
  if (liveCache.articles.length > 0 && now - liveCache.fetchedAt < CACHE_TTL_MS) {
    return { articles: liveCache.articles, mode: 'live', provider: liveCache.provider };
  }

  // Prefer NewsData.io if configured, then GNews, then NewsAPI
  if (env.newsdataApiKey) {
    try {
      const firstResp = await axios.get('https://newsdata.io/api/1/latest', {
        params: { apikey: env.newsdataApiKey, language: 'en' },
        timeout: 7000,
      });
      let rawResults = firstResp.data?.results || [];
      if (firstResp.data?.nextPage && rawResults.length > 0) {
        try {
          const secondResp = await axios.get('https://newsdata.io/api/1/latest', {
            params: { apikey: env.newsdataApiKey, language: 'en', page: firstResp.data.nextPage },
            timeout: 7000,
          });
          rawResults = rawResults.concat(secondResp.data?.results || []);
        } catch {
          // Keep page 1 results if page 2 fails
        }
      }
      const normalized = rawResults
        .filter((a) => a && a.title)
        .map((a) => normalizeNewsDataArticle(a));
      const deduped = deduplicateArticles(normalized);
      if (deduped.length > 0) {
        liveCache = { articles: deduped, fetchedAt: now, provider: 'NewsData.io' };
        return { articles: deduped, mode: 'live', provider: 'NewsData.io' };
      }
    } catch (err) {
      console.warn(`[NewsService] NewsData.io failed (${err.message}). Falling back.`);
    }
  }

  if (env.gnewsApiKey) {
    try {
      const resp = await axios.get('https://gnews.io/api/v4/top-headlines', {
        params: { lang: 'en', max: 25, apikey: env.gnewsApiKey },
        timeout: 6000,
      });
      const normalized = (resp.data?.articles || []).map((a) => normalizeGNewsArticle(a, 'All'));
      const deduped = deduplicateArticles(normalized);
      if (deduped.length > 0) {
        liveCache = { articles: deduped, fetchedAt: now, provider: 'GNews' };
        return { articles: deduped, mode: 'live', provider: 'GNews' };
      }
    } catch (err) {
      console.warn(`[NewsService] GNews API failed (${err.message}). Falling back to demo dataset.`);
    }
  }

  if (env.newsApiKey) {
    try {
      const resp = await axios.get('https://newsapi.org/v2/top-headlines', {
        params: { language: 'en', pageSize: 30, apiKey: env.newsApiKey },
        timeout: 6000,
      });
      const normalized = (resp.data?.articles || [])
        .filter((a) => a.title && a.title !== '[Removed]')
        .map((a) => normalizeNewsApiArticle(a, 'All'));
      const deduped = deduplicateArticles(normalized);
      if (deduped.length > 0) {
        liveCache = { articles: deduped, fetchedAt: now, provider: 'NewsAPI' };
        return { articles: deduped, mode: 'live', provider: 'NewsAPI' };
      }
    } catch (err) {
      console.warn(`[NewsService] NewsAPI failed (${err.message}). Falling back to demo dataset.`);
    }
  }

  return { articles: mockNews, mode: 'demo', provider: 'DemoFeed' };
}

async function getAllArticles() {
  const { articles, mode, provider } = await fetchLiveArticles();
  const sorted = [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  return { articles: deduplicateArticles(sorted), mode, provider };
}

async function getNews({ category = 'All', page = 1, limit = 8, search = '' } = {}) {
  const { articles, mode, provider } = await getAllArticles();
  const normalizedCategory = category === 'All' || !category ? 'All' : normalizeCategory(category);

  let filtered = articles;
  if (normalizedCategory !== 'All') {
    filtered = filtered.filter((a) => a.category.toLowerCase() === normalizedCategory.toLowerCase());
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
    );
  }

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(30, Math.max(1, parseInt(limit, 10) || 8));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const start = (safePage - 1) * safeLimit;
  const items = filtered.slice(start, start + safeLimit);

  return {
    articles: items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
      hasMore: safePage < totalPages,
    },
    category: normalizedCategory,
    mode,
    provider,
  };
}

async function getArticleById(id) {
  const { articles, mode, provider } = await getAllArticles();
  const found = articles.find((a) => a.id === id);
  return found ? { article: found, mode, provider } : null;
}

function getCategories() {
  return CATEGORIES;
}

module.exports = {
  CATEGORIES,
  normalizeCategory,
  getAllArticles,
  getNews,
  getArticleById,
  getCategories,
};
