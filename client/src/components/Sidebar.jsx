import React from 'react';
import {
  Home,
  Bookmark,
  History,
  BotMessageSquare,
  Newspaper,
  Database,
  Radio,
  X,
} from 'lucide-react';
import { useNews } from '../context/NewsContext';

export default function Sidebar() {
  const {
    activeNav,
    setActiveNav,
    bookmarks,
    history,
    systemStatus,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useNews();

  const navItems = [
    { id: 'home', label: 'Home Feed', icon: Home },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, count: bookmarks.length },
    { id: 'history', label: 'Reading History', icon: History, count: history.length },
    { id: 'assistant', label: 'AI Assistant', icon: BotMessageSquare, badge: 'Smart' },
  ];

  const handleSelect = (id) => {
    setActiveNav(id);
    setMobileSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80 px-4 py-5">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2 mb-7">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm group-hover:bg-blue-600 transition-colors">
              <Newspaper className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-navy-900 leading-none">
                NewsHub
              </span>
              <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
                AI News Aggregator
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5" aria-label="Primary Sidebar Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
                {item.badge && (
                  <span
                    className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-blue-500/20 text-blue-200'
                        : 'bg-blue-50 text-blue-600 border border-blue-100'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Environment Status Pill */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          System Runtime
        </p>
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-slate-600">
            <Radio className="h-3.5 w-3.5 text-emerald-500" />
            Feed Source
          </span>
          <span className="font-semibold text-navy-900 capitalize">
            {systemStatus.newsMode === 'live' ? 'Live API' : 'Demo Mode'}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-slate-600">
            <Database className="h-3.5 w-3.5 text-blue-500" />
            Persistence
          </span>
          <span className="font-semibold text-navy-900">
            {systemStatus.storageMode === 'mongodb' ? 'MongoDB' : 'Local + Cache'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[80vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
