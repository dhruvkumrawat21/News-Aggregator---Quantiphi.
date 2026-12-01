const storeService = require('../services/storeService');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const listHistory = asyncHandler(async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default-user';
  const result = await storeService.getHistory(userId);
  res.json({ success: true, history: result.items, storage: result.storage });
});

const recordHistory = asyncHandler(async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default-user';
  const article = req.body;
  if (!article || (!article.id && !article.articleId) || !article.title) {
    throw new AppError('History payload must include article id and title', 400);
  }
  const result = await storeService.addHistory(article, userId);
  res.status(201).json({ success: true, entry: result.item, storage: result.storage });
});

module.exports = {
  listHistory,
  recordHistory,
};
