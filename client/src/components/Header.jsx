import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Menu,
  X,
  Newspaper,
  Sparkles,
  User,
} from 'lucide-react';
import { useNews } from '../context/NewsContext';
import { formatRelativeDate } from '../utils/formatters';

export default function Header() {
  const {
    searchInput,
    setSearchInput,
    activeNav,
    setActiveNav,
    setMobileSidebarOpen,
    recommendations,
    openReadingMode,
    systemStatus,
  } = useNews();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
    if (activeNav !== 'home') {
      setActiveNav('home');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu + Compact Logo */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('home')}
            className="flex items-center gap-2"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Newspaper className="h-4 w-4" />
            </div>
            <span className="font-bold text-navy-900 tracking-tight">NewsHub</span>
          </button>
        </div>

        {/* Center/Left: Search Bar */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search headlines, topics, or sources..."
              aria-label="Search news articles"
              className="w-full pl-10 pr-9 py-2 text-sm bg-slate-100/80 border border-slate-200 rounded-xl text-navy-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Quick AI button, Notification Bell, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setActiveNav('assistant')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-100 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-navy-900 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50">
                <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    Top Highlights
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {systemStatus.newsMode === 'live' ? 'Live Feed' : 'Demo Feed'}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {recommendations.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        openReadingMode(item);
                      }}
                      className="w-full text-left p-2.5 hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      <span className="text-[11px] font-semibold text-blue-600">
                        {item.category} · {formatRelativeDate(item.publishedAt)}
                      </span>
                      <p className="text-xs font-semibold text-navy-900 line-clamp-2 mt-0.5">
                        {item.title}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Badge */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-navy-900 to-blue-700 text-white flex items-center justify-center text-xs font-bold shadow-sm">
              <User className="h-4 w-4" />
            </div>
            <div className="hidden md:block leading-tight">
              <p className="text-xs font-semibold text-navy-900">Reader Pro</p>
              <p className="text-[11px] text-slate-500">Personalized</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
