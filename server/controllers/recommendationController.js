const recommendationService = require('../services/recommendationService');
const { asyncHandler } = require('../middleware/errorHandler');

const listRecommendations = asyncHandler(async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default-user';
  const limit = Math.min(12, Math.max(1, parseInt(req.query.limit, 10) || 4));
  const data = await recommendationService.getRecommendations({ limit, userId });
  res.json({ success: true, ...data });
});

module.exports = {
  listRecommendations,
};
