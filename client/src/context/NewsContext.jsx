import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchHealth,
  fetchCategories,
  fetchBookmarksApi,
  addBookmarkApi,
  removeBookmarkApi,
  fetchHistoryApi,
  addHistoryApi,
  fetchRecommendationsApi,
} from '../services/api';
import { useDebounce } from '../hooks/useDebounce';

const NewsContext = createContext(null);

const LS_BOOKMARKS_KEY = 'newshub_bookmarks_v1';
const LS_HISTORY_KEY = 'newshub_history_v1';

const DEFAULT_CATEGORIES = [
  'All',
  'Technology',
  'Business',
  'Finance',
  'World',
  'Sports',
  'Health',
  'Science',
];

function readLocalJson(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function NewsProvider({ children }) {
  const [activeNav, setActiveNav] = useState('home'); // 'home' | 'bookmarks' | 'history' | 'assistant'
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 350);

  const [bookmarks, setBookmarks] = useState(() => readLocalJson(LS_BOOKMARKS_KEY, []));
  const [history, setHistory] = useState(() => readLocalJson(LS_HISTORY_KEY, []));
  const [recommendations, setRecommendations] = useState([]);
  const [recPreferences, setRecPreferences] = useState([]);
  const [recLoading, setRecLoading] = useState(false);

  const [activeArticle, setActiveArticle] = useState(null);
  const [systemStatus, setSystemStatus] = useState({
    newsMode: 'demo',
    aiMode: 'fallback',
    storageMode: 'local-fallback',
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Sync initial data from backend
  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const [health, cats, bmRes, histRes] = await Promise.allSettled([
          fetchHealth(),
          fetchCategories(),
          fetchBookmarksApi(),
          fetchHistoryApi(),
        ]);

        if (!mounted) return;

        if (health.status === 'fulfilled' && health.value) {
          setSystemStatus(health.value);
        }
        if (cats.status === 'fulfilled' && cats.value.length > 0) {
          setCategories(cats.value);
        }
        if (bmRes.status === 'fulfilled' && Array.isArray(bmRes.value?.bookmarks)) {
          const serverBookmarks = bmRes.value.bookmarks;
          const localBookmarks = readLocalJson(LS_BOOKMARKS_KEY, []);
          const merged = mergeByArticleId(serverBookmarks, localBookmarks);
          setBookmarks(merged);
          writeLocalJson(LS_BOOKMARKS_KEY, merged);
        }
        if (histRes.status === 'fulfilled' && Array.isArray(histRes.value?.history)) {
          const serverHistory = histRes.value.history;
          const localHistory = readLocalJson(LS_HISTORY_KEY, []);
          const merged = mergeByArticleId(serverHistory, localHistory);
          setHistory(merged);
          writeLocalJson(LS_HISTORY_KEY, merged);
        }
      } catch {
        // LocalStorage state remains active
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  const refreshRecommendations = useCallback(async () => {
    setRecLoading(true);
    try {
      const data = await fetchRecommendationsApi(4);
      setRecommendations(data.recommendations || []);
      setRecPreferences(data.preferences || []);
    } catch {
      // Keep previous recommendations on transient error
    } finally {
      setRecLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshRecommendations();
  }, [bookmarks.length, history.length, refreshRecommendations]);

  const isBookmarked = useCallback(
    (articleId) => bookmarks.some((b) => (b.id || b.articleId) === articleId),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    async (article) => {
      const articleId = article.id || article.articleId;
      const exists = bookmarks.some((b) => (b.id || b.articleId) === articleId);

      if (exists) {
        const updated = bookmarks.filter((b) => (b.id || b.articleId) !== articleId);
        setBookmarks(updated);
        writeLocalJson(LS_BOOKMARKS_KEY, updated);
        try {
          await removeBookmarkApi(articleId);
        } catch {
          // LocalStorage fallback already updated
        }
        return false;
      } else {
        const newEntry = {
          ...article,
          id: articleId,
          articleId,
          bookmarkedAt: new Date().toISOString(),
        };
        const updated = [newEntry, ...bookmarks.filter((b) => (b.id || b.articleId) !== articleId)];
        setBookmarks(updated);
        writeLocalJson(LS_BOOKMARKS_KEY, updated);
        try {
          await addBookmarkApi(newEntry);
        } catch {
          // LocalStorage fallback already updated
        }
        return true;
      }
    },
    [bookmarks]
  );

  const addToHistory = useCallback(async (article) => {
    const articleId = article.id || article.articleId;
    const entry = {
      ...article,
      id: articleId,
      articleId,
      viewedAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const deduped = [entry, ...prev.filter((h) => (h.id || h.articleId) !== articleId)].slice(0, 100);
      writeLocalJson(LS_HISTORY_KEY, deduped);
      return deduped;
    });
    try {
      await addHistoryApi(entry);
    } catch {
      // LocalStorage fallback already updated
    }
  }, []);

  const openReadingMode = useCallback(
    (article) => {
      setActiveArticle(article);
      addToHistory(article);
    },
    [addToHistory]
  );

  const closeReadingMode = useCallback(() => {
    setActiveArticle(null);
  }, []);

  const value = {
    activeNav,
    setActiveNav,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchInput,
    setSearchInput,
    debouncedSearch,
    bookmarks,
    isBookmarked,
    toggleBookmark,
    history,
    addToHistory,
    recommendations,
    recPreferences,
    recLoading,
    refreshRecommendations,
    activeArticle,
    openReadingMode,
    closeReadingMode,
    systemStatus,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  };

  return <NewsContext.Provider value={value}>{children}</NewsContext.Provider>;
}

function mergeByArticleId(primary = [], secondary = []) {
  const map = new Map();
  for (const item of [...primary, ...secondary]) {
    const id = item.id || item.articleId;
    if (id && !map.has(id)) {
      map.set(id, { ...item, id, articleId: id });
    }
  }
  return Array.from(map.values());
}

export function useNews() {
  const ctx = useContext(NewsContext);
  if (!ctx) throw new Error('useNews must be used inside NewsProvider');
  return ctx;
}
