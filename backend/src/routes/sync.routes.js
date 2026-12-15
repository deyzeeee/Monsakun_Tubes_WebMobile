const express = require('express');
const syncController = require('../controllers/sync.controller');
const { authenticate, optionalAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

// 1-request offline bundle (levels + 30 soal + answerHashes + leaderboard snapshot)
router.get('/bundle', optionalAuth, syncController.getBundle);

// Lightweight leaderboard snapshot dengan ETag / 304 Not Modified
router.get('/leaderboard', optionalAuth, syncController.getLeaderboardSnapshot);

// Batch sync antrean pengerjaan offline siswa (idempotent via clientAttemptId)
router.post('/attempts', authenticate, syncController.syncAttempts);

module.exports = router;
