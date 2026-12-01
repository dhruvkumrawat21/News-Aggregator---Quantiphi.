const newsService = require('../services/newsService');
const summarizerService = require('../services/summarizerService');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const listNews = asyncHandler(async (req, res) => {
  const { category = 'All', page = 1, limit = 8, search = '' } = req.query;
  const data = await newsService.getNews({ category, page, limit, search });
  res.json({ success: true, ...data });
});

const searchNews = asyncHandler(async (req, res) => {
  const { q = '', query = '', category = 'All', page = 1, limit = 12 } = req.query;
  const search = (q || query).trim();
  if (!search) {
    return res.json({
      success: true,
      articles: [],
      pagination: { page: 1, limit: Number(limit) || 12, total: 0, totalPages: 1, hasMore: false },
      query: '',
    });
  }
  const data = await newsService.getNews({ category, page, limit, search });
  res.json({ success: true, query: search, ...data });
});

const getCategories = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    categories: newsService.getCategories(),
  });
});

const getNewsById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id) throw new AppError('Article id is required', 400);
  const found = await newsService.getArticleById(id);
  if (!found) throw new AppError('Article not found', 404);
  res.json({ success: true, ...found });
});

const summarizeNews = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const body = req.body || {};
  let articlePayload = null;

  const found = await newsService.getArticleById(id);
  if (found?.article) {
    articlePayload = found.article;
  } else if (body.title || body.content || body.description) {
    articlePayload = {
      id,
      title: body.title || '',
      description: body.description || '',
      content: body.content || '',
    };
  }

  if (!articlePayload) {
    throw new AppError('Article not found and no article text provided in request body', 404);
  }

  const summary = await summarizerService.summarizeArticle(articlePayload);
  res.json({
    success: true,
    articleId: id,
    ...summary,
  });
});

module.exports = {
  listNews,
  searchNews,
  getCategories,
  getNewsById,
  summarizeNews,
};
