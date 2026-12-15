const express = require('express');
const { sendSuccess } = require('../utils/response');
const { repository } = require('../data/repository');

const authRoutes = require('./auth.routes');
const schoolRoutes = require('./school.routes');
const levelRoutes = require('./level.routes');
const questionRoutes = require('./question.routes');
const attemptRoutes = require('./attempt.routes');
const leaderboardRoutes = require('./leaderboard.routes');
const adminRoutes = require('./admin.routes');
const syncRoutes = require('./sync.routes');

const router = express.Router();

router.get('/health', (_req, res) => {
  return sendSuccess(res, 'Monsakun API berjalan normal.', {
    service: 'monsakun-backend',
    version: '2.0.0',
    databaseMode: repository.getMode(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/schools', schoolRoutes);
router.use('/levels', levelRoutes);
router.use('/questions', questionRoutes);
router.use('/attempts', attemptRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/admin', adminRoutes);
router.use('/sync', syncRoutes);

module.exports = router;
