const express = require('express');
const leaderboardController = require('../controllers/leaderboard.controller');

const router = express.Router();

router.get('/', leaderboardController.getRanking);

module.exports = router;
