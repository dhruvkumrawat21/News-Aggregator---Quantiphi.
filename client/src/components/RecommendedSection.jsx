import React from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';
import { useNews } from '../context/NewsContext';
import ArticleCard from './ArticleCard';

export default function RecommendedSection() {
  const { recommendations, recPreferences, recLoading } = useNews();

  if (recLoading && recommendations.length === 0) {
    return (
      <section className="mb-8">
        <div className="h-6 w-52 bg-slate-200 rounded animate-pulse mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!recommendations || recommendations.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-navy-900 leading-tight">
              Recommended For You
            </h2>
            <p className="text-xs text-slate-500">
              {recPreferences.length > 0
                ? 'Tailored from your bookmarks and reading activity'
                : 'Curated highlights — read or bookmark stories to personalize'}
            </p>
          </div>
        </div>

        {recPreferences.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 mr-1">Top interests:</span>
            {recPreferences.map((pref) => (
              <span
                key={pref.category}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"
              >
                <Sparkles className="h-3 w-3" />
                {pref.category}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {recommendations.slice(0, 4).map((article) => (
          <ArticleCard
            key={`rec-${article.id}`}
            article={article}
            badgeLabel={article.recommendationReason}
          />
        ))}
      </div>
    </section>
  );
}
