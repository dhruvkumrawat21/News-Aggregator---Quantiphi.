import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, SearchX, Newspaper, RefreshCw, AlertTriangle } from 'lucide-react';
import { useNews } from '../context/NewsContext';
import { fetchNews } from '../services/api';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import CategoryTabs from '../components/CategoryTabs';
import RecommendedSection from '../components/RecommendedSection';
import ArticleCard from '../components/ArticleCard';

const PAGE_SIZE = 6;

export default function HomePage() {
  const { selectedCategory, debouncedSearch, setSearchInput, setSelectedCategory } = useNews();

  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const loadPage = useCallback(
    async (targetPage, isReset) => {
      if (isReset) {
        setLoading(true);
        setError('');
      } else {
        setLoadingMore(true);
      }

      try {
        const res = await fetchNews({
          category: selectedCategory,
          page: targetPage,
          limit: PAGE_SIZE,
          search: debouncedSearch,
        });

        const incoming = res.articles || [];
        setArticles((prev) => {
          if (isReset) return deduplicateList(incoming);
          return deduplicateList([...prev, ...incoming]);
        });
        setPage(targetPage);
        setHasMore(Boolean(res.pagination?.hasMore));
        setTotal(res.pagination?.total ?? incoming.length);
      } catch (err) {
        setError(err?.response?.data?.error || 'Unable to load news feed. Please check server connection.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [selectedCategory, debouncedSearch]
  );

  // Reset feed whenever category or debounced search changes
  useEffect(() => {
    loadPage(1, true);
  }, [loadPage]);

  const handleLoadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore) {
      loadPage(page + 1, false);
    }
  }, [loading, loadingMore, hasMore, page, loadPage]);

  const sentinelRef = useInfiniteScroll({
    hasMore,
    loading: loading || loadingMore,
    onLoadMore: handleLoadMore,
  });

  const isSearching = Boolean(debouncedSearch && debouncedSearch.trim());

  return (
    <div>
      <CategoryTabs />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Personalized Recommendations (shown on Home when not actively searching) */}
        {!isSearching && selectedCategory === 'All' && <RecommendedSection />}

        {/* Feed Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 tracking-tight">
              {isSearching
                ? `Search results for "${debouncedSearch}"`
                : selectedCategory === 'All'
                ? 'Latest Headlines'
                : `${selectedCategory} News`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {loading
                ? 'Fetching curated stories...'
                : `Showing ${articles.length} of ${total} stories`}
            </p>
          </div>

          {isSearching && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-slate-200/80 text-navy-900 hover:bg-slate-300/80 transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-center space-y-3 mb-6">
            <AlertTriangle className="h-8 w-8 text-rose-500 mx-auto" />
            <p className="text-sm font-semibold text-rose-800">{error}</p>
            <button
              type="button"
              onClick={() => loadPage(1, true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Initial Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden h-96 animate-pulse"
              >
                <div className="h-48 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-slate-200 rounded" />
                  <div className="h-5 w-full bg-slate-200 rounded" />
                  <div className="h-4 w-4/5 bg-slate-200 rounded" />
                  <div className="h-12 w-full bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center max-w-lg mx-auto my-8 shadow-sm">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              {isSearching ? <SearchX className="h-7 w-7" /> : <Newspaper className="h-7 w-7" />}
            </div>
            <h3 className="text-lg font-bold text-navy-900">
              {isSearching ? 'No matching articles found' : 'No articles in this category'}
            </h3>
            <p className="text-sm text-slate-500 mt-1.5">
              {isSearching
                ? `We couldn't find any articles matching "${debouncedSearch}". Try a broader keyword or clear your filter.`
                : 'Try switching back to All categories to explore the full feed.'}
            </p>
            <div className="mt-5 flex justify-center gap-2">
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-navy-900 text-white hover:bg-blue-700"
                >
                  Clear Search
                </button>
              )}
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-navy-900 hover:bg-slate-200"
                >
                  Show All Categories
                </button>
              )}
            </div>
          </div>
        ) : (
          /* News Grid */
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            {/* Infinite Scroll Sentinel & Load More Controls */}
            <div ref={sentinelRef} className="py-10 flex flex-col items-center justify-center gap-3">
              {loadingMore && (
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                  Loading more stories...
                </div>
              )}

              {!loadingMore && hasMore && (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-navy-900 shadow-sm hover:bg-slate-50 transition-colors"
                >
                  Load More Stories
                </button>
              )}

              {!hasMore && articles.length > 0 && (
                <p className="text-xs font-medium text-slate-400">
                  You&apos;ve reached the end of the feed ({articles.length} stories loaded).
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function deduplicateList(items) {
  const seen = new Map();
  for (const item of items) {
    if (item?.id && !seen.has(item.id)) {
      seen.set(item.id, item);
    }
  }
  return Array.from(seen.values());
}
