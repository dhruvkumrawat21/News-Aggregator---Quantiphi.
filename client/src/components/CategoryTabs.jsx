import React from 'react';
import { useNews } from '../context/NewsContext';

export default function CategoryTabs() {
  const { categories, selectedCategory, setSelectedCategory } = useNews();

  return (
    <div className="sticky top-16 z-20 bg-slate-50/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          className="flex items-center gap-2 py-3 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="News categories"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                  active
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-navy-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
