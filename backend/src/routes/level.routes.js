const express = require('express');
const levelController = require('../controllers/level.controller');
const { authenticate, optionalAuth, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

// Siswa & Guru (opsional login agar progress ikut dikembalikan jika siswa login)
router.get('/', optionalAuth, levelController.list);
router.get('/:id', optionalAuth, levelController.detail);

// Khusus Admin Guru
router.post('/', authenticate, authorize('teacher'), levelController.create);
router.put('/:id', authenticate, authorize('teacher'), levelController.update);
router.delete('/:id', authenticate, authorize('teacher'), levelController.remove);

module.exports = router;
