const express = require('express');
const questionController = require('../controllers/question.controller');
const { authenticate, optionalAuth, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

// Siswa & Guru (validAnswers disembunyikan untuk siswa, ditampilkan untuk guru)
router.get('/', optionalAuth, questionController.list);
router.get('/:id', optionalAuth, questionController.detail);

// Khusus Admin Guru
router.post('/', authenticate, authorize('teacher'), questionController.create);
router.put('/:id', authenticate, authorize('teacher'), questionController.update);
router.delete('/:id', authenticate, authorize('teacher'), questionController.remove);

module.exports = router;
