const mongoose = require('mongoose');
const env = require('./env');

let dbConnected = false;

/**
 * Connects to MongoDB if MONGO_URI is provided.
 * Gracefully falls back to local persistence if MongoDB is unavailable.
 */
async function connectDB() {
  if (!env.mongoUri) {
    console.log('[DB] MONGO_URI not configured. Running in local fallback persistence mode.');
    dbConnected = false;
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    dbConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);

    mongoose.connection.on('disconnected', () => {
      dbConnected = false;
      console.warn('[DB] MongoDB disconnected. Switching to local fallback.');
    });

    mongoose.connection.on('reconnected', () => {
      dbConnected = true;
      console.log('[DB] MongoDB reconnected.');
    });

    return true;
  } catch (err) {
    dbConnected = false;
    console.warn(`[DB] MongoDB connection failed (${err.message}). Running in local fallback mode.`);
    return false;
  }
}

function isDbConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDB,
  isDbConnected,
};
