# NewsHub — Personalized AI News Aggregator

A full-stack **MERN** (MongoDB, Express, React, Node.js) news aggregation platform that consolidates news feeds into a distraction-free editorial dashboard with category filtering, infinite scroll, reading mode, smart bookmarking, reading history, 3-bullet AI/extractive summarization, personalized recommendations, and an AI News Assistant.

---

## Key Features

1. **Modern Responsive Dashboard UI**: Clean light editorial theme built with React, Vite, Tailwind CSS, and Lucide icons. Includes fixed sidebar navigation (`Home Feed`, `Bookmarks`, `Reading History`, `AI Assistant`), search bar, notification highlights, and responsive mobile drawer.
2. **Sticky Category Filtering**: Filter dynamically across `All`, `Technology`, `Business`, `Finance`, `World`, `Sports`, `Health`, and `Science` (with backend alias support for `Tech`, `Global`, etc.).
3. **Infinite Scroll & Backend Pagination**: `IntersectionObserver`-driven progressive loading backed by `page` and `limit` parameters with strict ID/title deduplication.
4. **Distraction-Free Reading Mode**: Clicking any article opens a reading modal with hero media, author, source, published date, full content, **Bookmark**, **Add to Reading History**, and **Summarize** controls.
5. **Persistent Bookmarks & Reading History**: Persisted in **MongoDB** via Mongoose when configured, with automatic **local JSON + `localStorage` fallback** so bookmarks and history survive page refreshes even without a database connection. History prevents duplicate entries by upserting on `articleId` and refreshing `viewedAt`.
6. **3-Bullet Summarization Engine**: Every article card and reading modal includes a **Summarize** button that sends article text to `POST /api/news/:id/summarize`. Uses Gemini (`GEMINI_API_KEY`) or OpenAI (`OPENAI_API_KEY`) when configured, or a deterministic extractive NLP sentence-scoring fallback (`Extractive Summary (Demo Fallback)`) — transparently labeled without faking external AI calls.
7. **Chatbot-Inspired Features**:
   - **AI News Assistant (`POST /api/chat`)**: Interactive chat interface with suggested prompts (`"What are today's major technology trends?"`, `"Summarize the latest business news."`) that answers using real articles from the feed and cites clickable stories.
   - **Personalized Recommendations (`GET /api/recommendations`)**: Scores unread articles based on category affinity derived from bookmarks (weight `3`) and reading history (weight `2` + recency decay), displayed in the **Recommended For You** section.
8. **Debounced Search**: Real-time debounced search across titles, descriptions, categories, and sources with clear empty states.
9. **Zero-Config Demo Mode**: Ships with 24 realistic articles across 7 categories and runs seamlessly without external API keys or MongoDB. Supports **NewsData.io**, **GNews API**, and **NewsAPI** when keys are provided in `.env`.

---

## Project Architecture

```text
Quantiphi/
├── .env.example
├── package.json
├── README.md
├── server/
│   ├── config/
│   │   ├── db.js              # MongoDB connection + fallback state
│   │   └── env.js             # Environment configuration
│   ├── controllers/           # Express request/response handlers
│   ├── data/
│   │   └── mockNews.js        # 24 realistic demo articles
│   ├── middleware/
│   │   └── errorHandler.js    # Centralized AppError & 404 handlers
│   ├── models/                # Mongoose schemas (Article, Bookmark, History)
│   ├── routes/                # Express route definitions
│   ├── services/
│   │   ├── aiClient.js              # Shared Gemini / OpenAI completion client
│   │   ├── newsService.js           # NewsData.io / GNews / NewsAPI aggregation + normalization
│   │   ├── storeService.js          # MongoDB / local JSON persistence abstraction
│   │   ├── summarizerService.js     # AI / deterministic extractive summarizer
│   │   ├── recommendationService.js # Category affinity scoring engine
│   │   └── chatService.js           # Contextual news assistant
│   └── server.js
└── client/
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── components/        # Sidebar, Header, CategoryTabs, ArticleCard, ReadingModal, ChatAssistant, RecommendedSection
        ├── context/           # NewsContext (global state + localStorage sync)
        ├── hooks/             # useDebounce, useInfiniteScroll
        ├── pages/             # HomePage, BookmarksPage, HistoryPage, AssistantPage
        ├── services/          # Axios API client
        ├── utils/             # Formatters & category styles
        ├── App.jsx
        └── main.jsx
```

---

## Setup & Run Instructions

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env` (or `server/.env`) and optionally add your keys:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/newshub
NEWSDATA_API_KEY=
GNEWS_API_KEY=
NEWS_API_KEY=
GEMINI_API_KEY=
OPENAI_API_KEY=
```
> **Note:** Leaving keys blank runs NewsHub cleanly in **Demo Mode** with local persistence fallback.

### 3. Run Development Servers
Run both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently:
```bash
npm run dev
```

Or run separately:
```bash
npm run dev:server
npm run dev:client
```

### 4. Production Build (Frontend)
```bash
npm run build:client
```

---

## REST API Documentation

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Runtime mode diagnostics (`newsMode`, `aiMode`, `storageMode`) |
| `GET` | `/api/news` | Paginated feed (`?category=All&page=1&limit=6&search=...`) |
| `GET` | `/api/news/categories` | List of supported category tabs |
| `GET` | `/api/news/search` | Search articles (`?q=keyword&category=All&page=1&limit=12`) |
| `GET` | `/api/news/:id` | Fetch single normalized article |
| `POST` | `/api/news/:id/summarize` | Condense article into 3 concise bullet points |
| `GET` | `/api/bookmarks` | Retrieve saved bookmarks |
| `POST` | `/api/bookmarks` | Save/upsert a bookmark |
| `DELETE` | `/api/bookmarks/:id` | Remove a bookmark by `articleId` |
| `GET` | `/api/history` | Retrieve deduplicated reading history sorted by latest view |
| `POST` | `/api/history` | Log or refresh an article view timestamp |
| `GET` | `/api/recommendations` | Personalized recommendations + top category preference scores |
| `POST` | `/api/chat` | AI News Assistant contextual Q&A (`{ "message": "..." }`) |
