import React from 'react';
import { NewsProvider, useNews } from './context/NewsContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ReadingModal from './components/ReadingModal';
import HomePage from './pages/HomePage';
import BookmarksPage from './pages/BookmarksPage';
import HistoryPage from './pages/HistoryPage';
import AssistantPage from './pages/AssistantPage';

function DashboardShell() {
  const { activeNav } = useNews();

  return (
    <div className="min-h-screen flex bg-slate-50 text-navy-900">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="flex-1">
          {activeNav === 'home' && <HomePage />}
          {activeNav === 'bookmarks' && <BookmarksPage />}
          {activeNav === 'history' && <HistoryPage />}
          {activeNav === 'assistant' && <AssistantPage />}
        </main>
      </div>

      <ReadingModal />
    </div>
  );
}

export default function App() {
  return (
    <NewsProvider>
      <DashboardShell />
    </NewsProvider>
  );
}
