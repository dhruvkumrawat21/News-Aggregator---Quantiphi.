const axios = require('axios');
const env = require('../config/env');
const newsService = require('./newsService');
const storeService = require('./storeService');

const CATEGORY_KEYWORDS = {
  Technology: ['tech', 'technology', 'ai', 'chip', 'webgpu', 'quantum', 'software', 'code', 'encryption', 'camera'],
  Business: ['business', 'retail', 'supply chain', 'robotics', 'real estate', 'corporate', 'enterprise', 'industry'],
  Finance: ['finance', 'financial', 'bond', 'yield', 'bank', 'rate', 'settlement', 'market', 'green bond', 'economy'],
  World: ['world', 'global', 'mediterranean', 'pacific', 'shipping', 'rail', 'urban', 'climate', 'energy'],
  Sports: ['sports', 'sport', 'football', 'champions league', 'cricket', 'baseball', 'racing', 'athlete'],
  Health: ['health', 'medical', 'vaccine', 'cancer', 'hospital', 'wearable', 'patient', 'sleep'],
  Science: ['science', 'space', 'exoplanet', 'webb', 'battery', 'sodium', 'ocean', 'research'],
};

function findMatchingArticles(query, articles) {
  const q = query.toLowerCase();
  const matchedCategories = [];

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => q.includes(kw))) {
      matchedCategories.push(cat);
    }
  }

  const tokens = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !['what', 'are', 'the', 'latest', 'today', 'todays', 'about', 'news', 'tell', 'summarize', 'summary', 'give', 'show'].includes(t));

  const scored = articles.map((article) => {
    let score = 0;
    if (matchedCategories.includes(article.category)) score += 6;
    const haystack = `${article.title} ${article.description} ${article.source} ${article.category}`.toLowerCase();
    for (const token of tokens) {
      if (haystack.includes(token)) score += 2.5;
    }
    // Slight recency tie-breaker
    const ageHours = Math.max(1, (Date.now() - new Date(article.publishedAt).getTime()) / 3600000);
    score += 2 / Math.sqrt(ageHours);
    return { article, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return {
    matchedCategories,
    topArticles: scored.slice(0, 4).map((s) => s.article),
  };
}

function buildRuleBasedReply(message, articles, bookmarks, history) {
  const q = message.toLowerCase();

  if (/(bookmark|saved|reading list)/.test(q)) {
    if (bookmarks.length === 0) {
      return {
        reply: 'You have not bookmarked any articles yet. Click the bookmark icon on any story card or inside Reading Mode to save articles for later.',
        citations: articles.slice(0, 3),
      };
    }
    const listText = bookmarks
      .slice(0, 3)
      .map((b, i) => `${i + 1}. **${b.title}** (${b.source} · ${b.category})`)
      .join('\n');
    return {
      reply: `You currently have **${bookmarks.length}** bookmarked article(s). Here are your most recent saves:\n\n${listText}`,
      citations: bookmarks.slice(0, 3),
    };
  }

  if (/(history|recently read|already read)/.test(q)) {
    if (history.length === 0) {
      return {
        reply: 'Your reading history is currently empty. Open any article to read it in Reading Mode and it will be logged automatically.',
        citations: articles.slice(0, 3),
      };
    }
    const listText = history
      .slice(0, 3)
      .map((h, i) => `${i + 1}. **${h.title}** (${h.category})`)
      .join('\n');
    return {
      reply: `You have read **${history.length}** article(s) recently:\n\n${listText}`,
      citations: history.slice(0, 3),
    };
  }

  const { matchedCategories, topArticles } = findMatchingArticles(message, articles);
  const isSummaryRequest = /(summarize|summary|digest|brief|recap|overview|trends|trending)/.test(q);

  if (matchedCategories.length > 0) {
    const catLabel = matchedCategories.join(' & ');
    const bullets = topArticles
      .slice(0, 3)
      .map((a) => `• **${a.title}** (${a.source}): ${a.description}`)
      .join('\n');
    return {
      reply: isSummaryRequest
        ? `Here is a briefing on the latest **${catLabel}** coverage from your feed:\n\n${bullets}`
        : `Here are the top **${catLabel}** stories matching your question:\n\n${bullets}`,
      citations: topArticles.slice(0, 3),
    };
  }

  // General news digest / fallback
  const digestBullets = topArticles
    .slice(0, 3)
    .map((a) => `• **[${a.category}] ${a.title}** — ${a.description} (${a.source})`)
    .join('\n');

  return {
    reply: `Based on the current NewsHub feed (${articles.length} stories aggregated), here are the most relevant highlights:\n\n${digestBullets}\n\nYou can ask about specific categories like *Technology*, *Finance*, *Business*, *World*, *Sports*, *Health*, or *Science*, or check your bookmarks and reading history.`,
    citations: topArticles.slice(0, 3),
  };
}

async function generateChatResponse({ message, userId = 'default-user' }) {
  const [{ articles }, { items: bookmarks }, { items: history }] = await Promise.all([
    newsService.getAllArticles(),
    storeService.getBookmarks(userId),
    storeService.getHistory(userId),
  ]);

  if (env.openaiApiKey) {
    try {
      const { topArticles } = findMatchingArticles(message, articles);
      const contextBlock = topArticles
        .map((a, i) => `[${i + 1}] (${a.category}) ${a.title} - ${a.source}: ${a.description}`)
        .join('\n');

      const resp = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'You are NewsHub AI Assistant. Answer concisely using ONLY the provided news articles context. Cite article titles clearly.',
            },
            {
              role: 'user',
              content: `News Context:\n${contextBlock}\n\nUser Question: ${message}`,
            },
          ],
          temperature: 0.4,
          max_tokens: 300,
        },
        {
          headers: { Authorization: `Bearer ${env.openaiApiKey}` },
          timeout: 8000,
        }
      );

      const aiText = resp.data?.choices?.[0]?.message?.content?.trim();
      if (aiText) {
        return {
          reply: aiText,
          citations: topArticles.slice(0, 3),
          mode: 'ai',
          provider: 'OpenAI',
        };
      }
    } catch (err) {
      console.warn(`[ChatService] OpenAI chat failed (${err.message}). Using contextual fallback.`);
    }
  }

  const fallback = buildRuleBasedReply(message, articles, bookmarks, history);
  return {
    ...fallback,
    mode: 'contextual-fallback',
    provider: 'Rule-Based News Context Engine',
  };
}

module.exports = {
  generateChatResponse,
};
