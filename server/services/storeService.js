const fs = require('fs');
const path = require('path');
const { isDbConnected } = require('../config/db');
const Bookmark = require('../models/Bookmark');
const History = require('../models/History');

const STORE_FILE = path.resolve(__dirname, '../data/store.json');

let memoryStore = {
  bookmarks: [],
  history: [],
};

function loadStoreFromDisk() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      memoryStore = {
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
      };
    }
  } catch (err) {
    console.warn('[StoreService] Could not read local store file, using empty store:', err.message);
  }
}

function saveStoreToDisk() {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[StoreService] Could not write local store file:', err.message);
  }
}

loadStoreFromDisk();

function sanitizeArticlePayload(article) {
  return {
    articleId: String(article.articleId || article.id),
    title: String(article.title || 'Untitled'),
    description: String(article.description || ''),
    content: String(article.content || ''),
    url: String(article.url || ''),
    imageUrl: String(article.imageUrl || ''),
    source: String(article.source || 'NewsHub'),
    author: String(article.author || 'Staff Reporter'),
    category: String(article.category || 'World'),
    publishedAt: String(article.publishedAt || new Date().toISOString()),
    readTime: String(article.readTime || '3 min read'),
  };
}

function toClientShape(doc) {
  return {
    id: doc.articleId,
    articleId: doc.articleId,
    title: doc.title,
    description: doc.description,
    content: doc.content,
    url: doc.url,
    imageUrl: doc.imageUrl,
    source: doc.source,
    author: doc.author,
    category: doc.category,
    publishedAt: doc.publishedAt,
    readTime: doc.readTime,
    bookmarkedAt: doc.bookmarkedAt || null,
    viewedAt: doc.viewedAt || null,
  };
}

// --- Bookmarks ---

async function getBookmarks(userId = 'default-user') {
  if (isDbConnected()) {
    const docs = await Bookmark.find({ userId }).sort({ bookmarkedAt: -1 }).lean();
    return { items: docs.map(toClientShape), storage: 'mongodb' };
  }
  const items = memoryStore.bookmarks
    .filter((b) => b.userId === userId)
    .sort((a, b) => new Date(b.bookmarkedAt) - new Date(a.bookmarkedAt))
    .map(toClientShape);
  return { items, storage: 'local-fallback' };
}

async function addBookmark(article, userId = 'default-user') {
  const clean = sanitizeArticlePayload(article);
  const now = new Date().toISOString();

  if (isDbConnected()) {
    const doc = await Bookmark.findOneAndUpdate(
      { userId, articleId: clean.articleId },
      { ...clean, userId, bookmarkedAt: now },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
    return { item: toClientShape(doc), storage: 'mongodb' };
  }

  const existingIdx = memoryStore.bookmarks.findIndex(
    (b) => b.userId === userId && b.articleId === clean.articleId
  );
  const record = { ...clean, userId, bookmarkedAt: now };
  if (existingIdx >= 0) {
    memoryStore.bookmarks[existingIdx] = record;
  } else {
    memoryStore.bookmarks.unshift(record);
  }
  saveStoreToDisk();
  return { item: toClientShape(record), storage: 'local-fallback' };
}

async function removeBookmark(articleId, userId = 'default-user') {
  if (isDbConnected()) {
    const res = await Bookmark.findOneAndDelete({ userId, articleId });
    return { deleted: Boolean(res), storage: 'mongodb' };
  }

  const before = memoryStore.bookmarks.length;
  memoryStore.bookmarks = memoryStore.bookmarks.filter(
    (b) => !(b.userId === userId && b.articleId === articleId)
  );
  saveStoreToDisk();
  return { deleted: memoryStore.bookmarks.length < before, storage: 'local-fallback' };
}

// --- Reading History ---

async function getHistory(userId = 'default-user') {
  if (isDbConnected()) {
    const docs = await History.find({ userId }).sort({ viewedAt: -1 }).lean();
    return { items: docs.map(toClientShape), storage: 'mongodb' };
  }
  const items = memoryStore.history
    .filter((h) => h.userId === userId)
    .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt))
    .map(toClientShape);
  return { items, storage: 'local-fallback' };
}

async function addHistory(article, userId = 'default-user') {
  const clean = sanitizeArticlePayload(article);
  const now = new Date().toISOString();

  if (isDbConnected()) {
    // Upsert by (userId, articleId) prevents duplicate history entries while refreshing timestamp
    const doc = await History.findOneAndUpdate(
      { userId, articleId: clean.articleId },
      { ...clean, userId, viewedAt: now },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
    return { item: toClientShape(doc), storage: 'mongodb' };
  }

  const existingIdx = memoryStore.history.findIndex(
    (h) => h.userId === userId && h.articleId === clean.articleId
  );
  const record = { ...clean, userId, viewedAt: now };
  if (existingIdx >= 0) {
    memoryStore.history[existingIdx] = record;
  } else {
    memoryStore.history.unshift(record);
  }
  // Keep latest 100 entries in local fallback
  if (memoryStore.history.length > 100) {
    memoryStore.history = memoryStore.history.slice(0, 100);
  }
  saveStoreToDisk();
  return { item: toClientShape(record), storage: 'local-fallback' };
}

module.exports = {
  getBookmarks,
  addBookmark,
  removeBookmark,
  getHistory,
  addHistory,
};
