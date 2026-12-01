const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    articleId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    content: { type: String, default: '' },
    url: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    source: { type: String, default: 'Unknown Source' },
    author: { type: String, default: 'Editorial Staff' },
    category: {
      type: String,
      enum: ['Technology', 'Business', 'Finance', 'World', 'Sports', 'Health', 'Science'],
      default: 'World',
    },
    publishedAt: { type: Date, default: Date.now },
    readTime: { type: String, default: '3 min read' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Article', articleSchema);
