import React from 'react';
import { History, Clock, ArrowRight, Bookmark } from 'lucide-react';
import { useNews } from '../context/NewsContext';
import { formatRelativeDate, getCategoryBadgeClass } from '../utils/formatters';

export default function HistoryPage() {
  const { history, openReadingMode, isBookmarked, toggleBookmark, setActiveNav } = useNews();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-2xl bg-navy-900 text-white flex items-center justify-center shadow-sm">
          <History className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Reading History
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Recently viewed articles ({history.length} unique {history.length === 1 ? 'story' : 'stories'})
          </p>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center max-w-lg mx-auto my-10 shadow-sm">
          <div className="h-14 w-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <History className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-bold text-navy-900">Your reading history is empty</h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Articles you open in Reading Mode appear here with timestamps so you can revisit them anytime.
          </p>
          <button
            type="button"
            onClick={() => setActiveNav('home')}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-navy-900 text-white hover:bg-blue-700 transition-colors"
          >
            Explore Stories
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => {
            const id = item.id || item.articleId;
            const bookmarked = isBookmarked(id);
            return (
              <div
                key={id}
                onClick={() => openReadingMode(item)}
                className="cursor-pointer bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md hover:border-slate-300 transition-all"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-16 w-24 rounded-xl object-cover shrink-0 bg-slate-100 hidden sm:block"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadgeClass(
                          item.category
                        )}`}
                      >
                        {item.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">{item.source}</span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Viewed {formatRelativeDate(item.viewedAt || item.publishedAt)}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-navy-900 line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(item);
                    }}
                    className={`p-2 rounded-xl border transition-colors ${
                      bookmarked
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                    aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
                  >
                    <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
                  </button>
                  <span className="text-xs font-semibold text-blue-600 px-2">Read</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
