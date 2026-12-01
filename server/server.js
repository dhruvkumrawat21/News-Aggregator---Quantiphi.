const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');
const { connectDB, isDbConnected } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const newsRoutes = require('./routes/newsRoutes');
const bookmarkRoutes = require('./routes/bookmarkRoutes');
const historyRoutes = require('./routes/historyRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();

app.use(cors({ origin: env.clientUrl === '*' ? '*' : [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  const hasNewsApi = Boolean(env.gnewsApiKey || env.newsApiKey);
  const hasAiApi = Boolean(env.openaiApiKey || env.geminiApiKey);
  res.json({
    success: true,
    status: 'ok',
    newsMode: hasNewsApi ? 'live' : 'demo',
    aiMode: hasAiApi ? 'ai' : 'fallback',
    storageMode: isDbConnected() ? 'mongodb' : 'local-fallback',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/news', newsRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/chat', chatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`[Server] NewsHub API running at http://localhost:${env.port}`);
    console.log(`[Server] Mode: ${env.gnewsApiKey || env.newsApiKey ? 'Live News API' : 'Demo News Feed'}`);
  });
}

startServer();
