const express = require('express');
const leaderboardController = require('../controllers/leaderboard.controller');
const { optionalAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', optionalAuth, leaderboardController.getRanking);

module.exports = router;
