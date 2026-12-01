const chatService = require('../services/chatService');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const handleChat = asyncHandler(async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default-user';
  const { message } = req.body || {};
  if (!message || !String(message).trim()) {
    throw new AppError('A non-empty message is required', 400);
  }
  const result = await chatService.generateChatResponse({
    message: String(message).trim(),
    userId,
  });
  res.json({ success: true, ...result });
});

module.exports = {
  handleChat,
};
