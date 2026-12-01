import React, { useState, useEffect } from 'react';
import {
  X,
  Bookmark,
  History,
  Sparkles,
  ExternalLink,
  Calendar,
  User,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Newspaper,
} from 'lucide-react';
import { useNews } from '../context/NewsContext';
import { summarizeArticleApi } from '../services/api';
import {
  formatFullDate,
  getCategoryBadgeClass,
  getCategoryGradient,
} from '../utils/formatters';

export default function ReadingModal() {
  const {
    activeArticle,
    closeReadingMode,
    isBookmarked,
    toggleBookmark,
    addToHistory,
  } = useNews();

  const [imgError, setImgError] = useState(false);
  const [historyFeedback, setHistoryFeedback] = useState(false);
  const [summary, setSummary] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  useEffect(() => {
    setImgError(false);
    setHistoryFeedback(false);
    setSummary(null);
    setSummarizing(false);
    setSummaryError('');
  }, [activeArticle?.id]);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeReadingMode();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle, closeReadingMode]);

  if (!activeArticle) return null;

  const bookmarked = isBookmarked(activeArticle.id || activeArticle.articleId);

  const handleAddHistory = async () => {
    await addToHistory(activeArticle);
    setHistoryFeedback(true);
    setTimeout(() => setHistoryFeedback(false), 2500);
  };

  const handleSummarize = async () => {
    if (summary) return;
    setSummarizing(true);
    setSummaryError('');
    try {
      const res = await summarizeArticleApi(activeArticle);
      setSummary(res);
    } catch (err) {
      setSummaryError(err?.response?.data?.error || 'Failed to summarize article.');
    } finally {
      setSummarizing(false);
    }
  };

  const bodyText =
    activeArticle.content && activeArticle.content.length > (activeArticle.description || '').length
      ? activeArticle.content
      : activeArticle.description;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm"
      onClick={closeReadingMode}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top sticky bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-7 py-4 bg-white/95 backdrop-blur border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getCategoryBadgeClass(
                activeArticle.category
              )}`}
            >
              {activeArticle.category}
            </span>
            <span className="text-xs font-semibold text-slate-600">{activeArticle.source}</span>
          </div>
          <button
            type="button"
            onClick={closeReadingMode}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 transition-colors"
            aria-label="Close reading mode"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Hero Image */}
        <div className="relative h-56 sm:h-72 w-full bg-slate-100">
          {!imgError && activeArticle.imageUrl ? (
            <img
              src={activeArticle.imageUrl}
              alt={activeArticle.title}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className={`h-full w-full bg-gradient-to-br ${getCategoryGradient(
                activeArticle.category
              )} flex flex-col items-center justify-center text-white`}
            >
              <Newspaper className="h-12 w-12 mb-2 opacity-80" />
              <span className="text-sm font-semibold uppercase tracking-wider">
                {activeArticle.source}
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h1
              id="reading-modal-title"
              className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-tight"
            >
              {activeArticle.title}
            </h1>

            {/* Metadata */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <User className="h-3.5 w-3.5 text-slate-400" />
                {activeArticle.author || 'Editorial Staff'}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {formatFullDate(activeArticle.publishedAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {activeArticle.readTime || '4 min read'}
              </span>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5 py-3 border-y border-slate-100">
            <button
              type="button"
              onClick={() => toggleBookmark(activeArticle)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                bookmarked
                  ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                  : 'bg-slate-100 text-navy-900 hover:bg-slate-200'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
              {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>

            <button
              type="button"
              onClick={handleAddHistory}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 text-navy-900 hover:bg-slate-200 transition-all"
            >
              {historyFeedback ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">Saved to History</span>
                </>
              ) : (
                <>
                  <History className="h-4 w-4 text-slate-600" />
                  <span>Add to Reading History</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSummarize}
              disabled={summarizing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-all disabled:opacity-60"
            >
              {summarizing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {summarizing ? 'Summarizing...' : summary ? 'Summary Ready' : 'Summarize'}
            </button>
          </div>

          {/* Expandable AI Summary Box */}
          {(summarizing || summary || summaryError) && (
            <div className="rounded-2xl bg-gradient-to-br from-blue-50/90 to-slate-50 border border-blue-200/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  Key Takeaways (3-Bullet Summary)
                </h2>
                {summary && (
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                    {summary.mode === 'ai' ? `AI (${summary.provider})` : 'Extractive Fallback'}
                  </span>
                )}
              </div>

              {summarizing && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  Analyzing article sentences...
                </div>
              )}

              {summaryError && (
                <div className="flex items-center gap-2 text-sm text-rose-600">
                  <AlertCircle className="h-4 w-4" />
                  {summaryError}
                </div>
              )}

              {summary?.bullets && (
                <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                  {summary.bullets.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Article Content */}
          <div className="space-y-4 text-slate-700 leading-relaxed text-base">
            {activeArticle.description && bodyText !== activeArticle.description && (
              <p className="text-lg font-medium text-navy-800 leading-relaxed">
                {activeArticle.description}
              </p>
            )}
            <p>{bodyText}</p>
          </div>

          {/* Original Source Link */}
          {activeArticle.url && (
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Published by <strong>{activeArticle.source}</strong>
              </span>
              <a
                href={activeArticle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                Read Original Source
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
