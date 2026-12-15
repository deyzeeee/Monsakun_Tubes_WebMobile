const express = require('express');
const schoolController = require('../controllers/school.controller');
const { createRateLimiter } = require('../middlewares/rateLimit.middleware');

const router = express.Router();

const lookupLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Terlalu banyak percobaan pengecekan kode sekolah. Coba lagi sebentar.',
});

router.get('/lookup', lookupLimiter, schoolController.lookup);

module.exports = router;
