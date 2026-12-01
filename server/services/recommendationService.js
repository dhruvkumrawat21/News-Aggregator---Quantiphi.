const newsService = require('./newsService');
const storeService = require('./storeService');

/**
 * Computes category preference weights from bookmarks (weight 3)
 * and reading history (weight 2, newest items weighted slightly higher),
 * then ranks unread articles first by category affinity and recency.
 */
async function getRecommendations({ limit = 6, userId = 'default-user' } = {}) {
  const [{ articles, mode }, { items: bookmarks }, { items: history }] = await Promise.all([
    newsService.getAllArticles(),
    storeService.getBookmarks(userId),
    storeService.getHistory(userId),
  ]);

  const categoryScores = {};
  const interactedIds = new Set();

  bookmarks.forEach((b) => {
    interactedIds.add(b.articleId);
    const cat = b.category || 'World';
    categoryScores[cat] = (categoryScores[cat] || 0) + 3;
  });

  history.forEach((h, idx) => {
    interactedIds.add(h.articleId);
    const cat = h.category || 'World';
    const recencyWeight = Math.max(1, 2.5 - idx * 0.15);
    categoryScores[cat] = (categoryScores[cat] || 0) + recencyWeight;
  });

  const hasSignals = Object.keys(categoryScores).length > 0;

  // Score every article
  const scored = articles.map((article) => {
    const affinity = categoryScores[article.category] || 0;
    const isUnread = !interactedIds.has(article.id);
    const ageHours = Math.max(
      1,
      (Date.now() - new Date(article.publishedAt).getTime()) / (3600 * 1000)
    );
    const freshnessScore = 10 / Math.sqrt(ageHours);
    const unreadBoost = isUnread ? 4 : -5;
    const totalScore = affinity * 2.5 + freshnessScore + unreadBoost;

    let reason = `Trending in ${article.category}`;
    if (hasSignals && affinity > 0) {
      reason = `Because you read & saved ${article.category} stories`;
    } else if (hasSignals) {
      reason = `Explore fresh coverage in ${article.category}`;
    }

    return {
      ...article,
      recommendationScore: Number(totalScore.toFixed(2)),
      recommendationReason: reason,
    };
  });

  scored.sort((a, b) => b.recommendationScore - a.recommendationScore);

  const topCategories = Object.entries(categoryScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([category, score]) => ({ category, score: Number(score.toFixed(1)) }));

  return {
    recommendations: scored.slice(0, limit),
    preferences: topCategories,
    hasUserSignals: hasSignals,
    mode,
  };
}

module.exports = {
  getRecommendations,
};
