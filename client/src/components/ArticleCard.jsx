import React, { useState } from 'react';
import {
  Bookmark,
  Sparkles,
  Clock,
  Loader2,
  ChevronUp,
  Newspaper,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { useNews } from '../context/NewsContext';
import { summarizeArticleApi } from '../services/api';
import {
  formatRelativeDate,
  getCategoryBadgeClass,
  getCategoryGradient,
} from '../utils/formatters';

export default function ArticleCard({ article, badgeLabel }) {
  const { isBookmarked, toggleBookmark, openReadingMode } = useNews();
  const bookmarked = isBookmarked(article.id || article.articleId);

  const [imgError, setImgError] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const handleBookmarkClick = (e) => {
    e.stopPropagation();
    toggleBookmark(article);
  };

  const handleSummarizeClick = async (e) => {
    e.stopPropagation();
    if (summaryData) {
      setSummaryOpen((prev) => !prev);
      return;
    }

    setSummarizing(true);
    setSummaryError('');
    setSummaryOpen(true);

    try {
      const res = await summarizeArticleApi(article);
      setSummaryData(res);
    } catch (err) {
      setSummaryError(err?.response?.data?.error || 'Could not generate summary right now.');
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <article
      onClick={() => openReadingMode(article)}
      className="group cursor-pointer bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
    >
      {/* Thumbnail */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        {!imgError && article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className={`h-full w-full bg-gradient-to-br ${getCategoryGradient(
              article.category
            )} flex flex-col items-center justify-center text-white/90 p-4`}
          >
            <Newspaper className="h-9 w-9 mb-2 opacity-80" />
            <span className="text-xs font-semibold uppercase tracking-wider opacity-90">
              {article.category}
            </span>
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-sm backdrop-blur-sm ${getCategoryBadgeClass(
              article.category
            )}`}
          >
            {article.category}
          </span>

          <button
            type="button"
            onClick={handleBookmarkClick}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
            className={`p-2 rounded-full backdrop-blur-md transition-colors shadow-sm ${
              bookmarked
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-white/90 text-slate-700 hover:bg-white hover:text-blue-600'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {badgeLabel && (
            <p className="text-[11px] font-semibold text-blue-600 mb-1.5 flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              {badgeLabel}
            </p>
          )}

          {/* Meta line */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2 gap-2">
            <span className="font-semibold text-slate-700 truncate">{article.source}</span>
            <span className="flex items-center gap-1 shrink-0">
              <Clock className="h-3 w-3" />
              {formatRelativeDate(article.publishedAt)}
            </span>
          </div>

          {/* Headline */}
          <h3 className="text-base font-bold text-navy-900 leading-snug group-hover:text-blue-700 transition-colors line-clamp-2">
            {article.title}
          </h3>

          {/* Expandable 3-Bullet Summary OR Snippet */}
          {summaryOpen ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-3 rounded-xl bg-slate-50 border border-blue-100 p-3.5 text-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-blue-700 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  3-Point Summary
                </span>
                <button
                  type="button"
                  onClick={() => setSummaryOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-0.5"
                  aria-label="Collapse summary"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
              </div>

              {summarizing && (
                <div className="flex items-center gap-2 text-slate-500 py-2">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span>Condensing key takeaways...</span>
                </div>
              )}

              {summaryError && (
                <div className="flex items-start gap-2 text-rose-600 py-1">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{summaryError}</span>
                </div>
              )}

              {summaryData?.bullets && (
                <>
                  <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                    {summaryData.bullets.map((bullet, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-200/70">
                    {summaryData.mode === 'ai'
                      ? `AI Summary (${summaryData.provider})`
                      : 'Extractive Summary (Demo Fallback)'}
                  </p>
                </>
              )}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
              {article.description}
            </p>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleSummarizeClick}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              summaryOpen && summaryData
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {summarizing ? 'Summarizing...' : summaryOpen && summaryData ? 'Hide Summary' : 'Summarize'}
          </button>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 group-hover:text-navy-900 transition-colors">
            <BookOpen className="h-3.5 w-3.5" />
            {article.readTime || '3 min read'}
          </span>
        </div>
      </div>
    </article>
  );
}
