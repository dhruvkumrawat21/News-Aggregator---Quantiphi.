import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Loader2,
  ExternalLink,
  Info,
} from 'lucide-react';
import { sendChatMessageApi } from '../services/api';
import { useNews } from '../context/NewsContext';
import { getCategoryBadgeClass } from '../utils/formatters';

const SUGGESTED_PROMPTS = [
  "What are today's major technology trends?",
  'Summarize the latest business news.',
  'What is happening in finance and global markets?',
  'Show me highlights from my bookmarks and reading history.',
];

export default function ChatAssistant() {
  const { openReadingMode } = useNews();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hello! I'm the **NewsHub AI Assistant**. Ask me about breaking trends, category briefings, or your saved stories and I'll ground answers in the current news feed.",
      citations: [],
      mode: 'ready',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const submitPrompt = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const res = await sendChatMessageApi(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          citations: res.citations || [],
          mode: res.mode,
          provider: res.provider,
        },
      ]);
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not reach AI News Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitPrompt(input);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[calc(100vh-11rem)] min-h-[500px] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-navy-900 text-white flex items-center justify-center shadow-sm">
            <Bot className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-900">AI News Assistant</h2>
            <p className="text-xs text-slate-500">
              Ask questions grounded in aggregated NewsHub articles
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
          <Info className="h-3.5 w-3.5 text-blue-500" />
          Contextual News Engine
        </span>
      </div>

      {/* Suggested Prompts */}
      <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar bg-white">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
          Try:
        </span>
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => submitPrompt(prompt)}
            disabled={loading}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3 text-blue-500" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/40">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser ? 'bg-blue-600 text-white' : 'bg-navy-900 text-white'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-blue-300" />}
              </div>

              <div className={`max-w-2xl space-y-2.5 ${isUser ? 'items-end text-right' : ''}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-tr-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                  }`}
                >
                  {renderFormattedText(msg.text)}
                </div>

                {/* Cited Articles */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    {msg.citations.map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => openReadingMode(art)}
                        className="text-left p-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all group"
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadgeClass(
                              art.category
                            )}`}
                          >
                            {art.category}
                          </span>
                          <ExternalLink className="h-3 w-3 text-slate-400 group-hover:text-blue-600" />
                        </div>
                        <p className="text-xs font-semibold text-navy-900 line-clamp-2 group-hover:text-blue-700">
                          {art.title}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1">{art.source}</p>
                      </button>
                    ))}
                  </div>
                )}

                {msg.mode && msg.mode !== 'ready' && (
                  <p className="text-[10px] text-slate-400 px-1">
                    {msg.mode === 'ai'
                      ? `Powered by ${msg.provider}`
                      : 'Mode: Transparent Contextual Rule-Based Fallback (no external LLM key)'}
                  </p>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <Bot className="h-4 w-4 text-blue-300" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm text-slate-500 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Searching feed context & composing answer...
            </div>
          </div>
        )}

        {error && (
          <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleFormSubmit}
        className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about tech trends, business news, finance, or your bookmarks..."
          className="flex-1 px-4 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl text-navy-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-navy-900 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}

function renderFormattedText(text = '') {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}
