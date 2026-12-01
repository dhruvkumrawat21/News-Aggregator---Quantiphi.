import React from 'react';
import { Bookmark, ArrowRight } from 'lucide-react';
import { useNews } from '../context/NewsContext';
import ArticleCard from '../components/ArticleCard';

export default function BookmarksPage() {
  const { bookmarks, setActiveNav } = useNews();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Bookmark className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Saved Bookmarks
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {bookmarks.length} {bookmarks.length === 1 ? 'article' : 'articles'} saved for offline & persistent reading
            </p>
          </div>
        </div>
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center max-w-lg mx-auto my-10 shadow-sm">
          <div className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <Bookmark className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-bold text-navy-900">No bookmarks yet</h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Tap the bookmark icon on any article card or inside Reading Mode to save stories here.
          </p>
          <button
            type="button"
            onClick={() => setActiveNav('home')}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-navy-900 text-white hover:bg-blue-700 transition-colors"
          >
            Browse News Feed
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {bookmarks.map((article) => (
            <ArticleCard key={article.id || article.articleId} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
