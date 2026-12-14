const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config/env');
const apiRoutes = require('./routes');
const { sendSuccess } = require('./utils/response');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { securityHeaders } = require('./middlewares/security.middleware');
const { createRateLimiter } = require('./middlewares/rateLimit.middleware');

const app = express();

app.disable('x-powered-by');
app.use(securityHeaders);

const corsOrigin =
  config.corsOrigin === '*'
    ? '*'
    : config.corsOrigin
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

// Aktifkan CORS (Web & Mobile, plus ETag untuk offline caching)
app.use(
  cors({
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'If-None-Match'],
    exposedHeaders: ['ETag'],
  })
);

app.use(express.json({ limit: '512kb' }));
app.use(express.urlencoded({ extended: true, limit: '512kb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 300,
  message: 'Terlalu banyak permintaan API. Coba lagi sebentar.',
});

// Root info endpoint
app.get(['/', '/api'], (_req, res) => {
  return sendSuccess(res, 'Selamat datang di Monsakun REST API.', {
    docs: '/api/v1/health',
    endpoints: {
      auth: '/api/v1/auth',
      levels: '/api/v1/levels',
      questions: '/api/v1/questions',
      attempts: '/api/v1/attempts',
      leaderboard: '/api/v1/leaderboard',
      sync: '/api/v1/sync',
      admin: '/api/v1/admin',
    },
  });
});

// Mount semua API v1
app.use('/api/v1', apiLimiter, apiRoutes);

// 404 & Global error handler (format response konsisten)
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
