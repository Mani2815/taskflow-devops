const mongoose = require('mongoose');

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/taskflow';
const STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting'
};

let listenersRegistered = false;

/**
 * Pause execution for the given duration in milliseconds.
 * @param {number} ms
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Register Mongoose connection lifecycle listeners once.
 */
function registerConnectionListeners() {
  if (listenersRegistered) {
    return;
  }
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log('[DB] Connected to MongoDB');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] Disconnected from MongoDB');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] MongoDB connection error: ${err.message}`);
  });
}

/**
 * Connect to MongoDB with automatic retry logic so the app handles
 * delayed database startup gracefully in container environments.
 * @param {object} [options]
 * @param {string} [options.uri]
 * @param {number} [options.maxRetries]
 * @param {number} [options.retryDelayMs]
 * @returns {Promise<boolean>}
 */
async function connectDatabase(options = {}) {
  const uri = options.uri || process.env.MONGODB_URI || DEFAULT_MONGODB_URI;
  const maxRetries = Number(options.maxRetries ?? process.env.DB_MAX_RETRIES ?? 10);
  const retryDelayMs = Number(options.retryDelayMs ?? process.env.DB_RETRY_DELAY_MS ?? 3000);

  registerConnectionListeners();

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
      });
      return true;
    } catch (error) {
      console.error(
        `[DB] Connection attempt ${attempt}/${maxRetries} failed: ${error.message}`
      );
      if (attempt < maxRetries) {
        await delay(retryDelayMs);
      }
    }
  }

  console.error('[DB] Exhausted MongoDB connection retries. API will report not ready.');
  return false;
}

/**
 * Return current database readiness details.
 * @returns {{ connected: boolean, readyState: number, statusText: string }}
 */
function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    readyState,
    statusText: STATE_LABELS[readyState] || 'unknown'
  };
}

/**
 * Gracefully close the MongoDB connection.
 * @returns {Promise<void>}
 */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDatabase,
  getDatabaseStatus,
  disconnectDatabase
};
