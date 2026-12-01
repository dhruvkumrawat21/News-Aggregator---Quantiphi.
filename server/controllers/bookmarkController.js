const storeService = require('../services/storeService');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const listBookmarks = asyncHandler(async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default-user';
  const result = await storeService.getBookmarks(userId);
  res.json({ success: true, bookmarks: result.items, storage: result.storage });
});

const createBookmark = asyncHandler(async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default-user';
  const article = req.body;
  if (!article || (!article.id && !article.articleId) || !article.title) {
    throw new AppError('Bookmark payload must include article id and title', 400);
  }
  const result = await storeService.addBookmark(article, userId);
  res.status(201).json({ success: true, bookmark: result.item, storage: result.storage });
});

const deleteBookmark = asyncHandler(async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default-user';
  const { id } = req.params;
  if (!id) throw new AppError('Bookmark article id is required', 400);
  const result = await storeService.removeBookmark(id, userId);
  res.json({ success: true, deleted: result.deleted, articleId: id, storage: result.storage });
});

module.exports = {
  listBookmarks,
  createBookmark,
  deleteBookmark,
};
