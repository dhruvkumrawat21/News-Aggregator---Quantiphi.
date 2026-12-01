const dotenv = require('dotenv');
const path = require('path');

// Load from server/.env first, then root .env if present
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || '',
  newsdataApiKey: process.env.NEWSDATA_API_KEY || '',
  gnewsApiKey: process.env.GNEWS_API_KEY || '',
  newsApiKey: process.env.NEWS_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
};
