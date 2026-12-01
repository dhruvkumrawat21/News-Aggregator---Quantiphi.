const express = require('express');
const fs = require('fs');
const path = require('path');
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
  const hasNewsApi = Boolean(env.newsdataApiKey || env.gnewsApiKey || env.newsApiKey);
  const hasAiApi = Boolean(env.geminiApiKey || env.openaiApiKey);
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

// Serve built frontend in production when client/dist exists
const clientDistDir = path.resolve(__dirname, '../client/dist');
if (env.nodeEnv === 'production' && fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`[Server] NewsHub API running at http://localhost:${env.port}`);
    console.log(
      `[Server] Mode: ${
        env.newsdataApiKey || env.gnewsApiKey || env.newsApiKey ? 'Live News API' : 'Demo News Feed'
      }`
    );
  });
}

startServer();
