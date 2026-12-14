require('dotenv').config();

const path = require('path');
const express = require('express');
const {
  connectDatabase,
  getDatabaseStatus,
  disconnectDatabase
} = require('./config/database');
const taskRoutes = require('./routes/taskRoutes');
const pkg = require('./package.json');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'taskflow',
    uptime: Number(process.uptime().toFixed(2)),
    timestamp: new Date().toISOString()
  });
});

app.get('/ready', (_req, res) => {
  const dbStatus = getDatabaseStatus();
  const statusCode = dbStatus.connected ? 200 : 503;

  res.status(statusCode).json({
    status: dbStatus.connected ? 'ready' : 'not_ready',
    database: dbStatus.statusText,
    readyState: dbStatus.readyState
  });
});

app.get('/version', (_req, res) => {
  res.status(200).json({
    name: pkg.name,
    version: process.env.APP_VERSION || pkg.version,
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use('/api/tasks', taskRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found'
  });
});

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON payload'
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      success: false,
      error: messages.join('; ') || 'Validation failed'
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid identifier format'
    });
  }

  console.error('[App Error]', err);
  return res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

/**
 * Start the HTTP server on 0.0.0.0 and initiate MongoDB connection with retry.
 * @returns {Promise<import('http').Server>}
 */
async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';

  const server = app.listen(port, host, () => {
    console.log(`[App] TaskFlow listening on http://${host}:${port}`);
  });

  // Connect asynchronously with retry so /health stays responsive during DB startup
  connectDatabase().catch((error) => {
    console.error('[App] Unexpected database startup failure:', error.message);
  });

  const shutdown = async (signal) => {
    console.log(`[App] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.startServer = startServer;
