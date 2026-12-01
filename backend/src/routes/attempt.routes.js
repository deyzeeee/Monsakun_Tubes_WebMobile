const express = require('express');
const attemptController = require('../controllers/attempt.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/', authenticate, attemptController.submit);
router.get('/history', authenticate, attemptController.history);
router.get('/progress', authenticate, attemptController.progress);

module.exports = router;
