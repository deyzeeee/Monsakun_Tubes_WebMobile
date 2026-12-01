const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const apiRoutes = require('./routes');
const { sendSuccess } = require('./utils/response');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

const app = express();

// Aktifkan CORS (allow all origin untuk development Web & Mobile, plus ETag untuk offline caching)
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'If-None-Match'],
    exposedHeaders: ['ETag'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Root info endpoint
app.get('/', (_req, res) => {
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
app.use('/api/v1', apiRoutes);

// 404 & Global error handler (format response konsisten)
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
