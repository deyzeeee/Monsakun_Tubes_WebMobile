const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

// Semua endpoint admin hanya untuk role 'teacher'
router.use(authenticate, authorize('teacher'));

router.get('/dashboard', adminController.dashboard);
router.get('/students', adminController.listStudents);
router.post('/students', adminController.createStudent);
router.get('/students/:id', adminController.studentDetail);
router.delete('/students/:id', adminController.deleteStudent);
router.delete('/students/:id/attempts', adminController.resetStudentAttempts);
router.get('/questions/:id/stats', adminController.questionStats);
router.post('/reset-seed', adminController.resetSeed);

module.exports = router;
