const mongoose = require('mongoose');

const historySchema = new mongoose.Schema(
  {
    userId: { type: String, default: 'default-user', index: true },
    articleId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    content: { type: String, default: '' },
    url: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    source: { type: String, default: 'NewsHub' },
    author: { type: String, default: 'Staff Reporter' },
    category: { type: String, default: 'Technology' },
    publishedAt: { type: String, default: '' },
    readTime: { type: String, default: '4 min read' },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

historySchema.index({ userId: 1, articleId: 1 }, { unique: true });

module.exports = mongoose.model('History', historySchema);
