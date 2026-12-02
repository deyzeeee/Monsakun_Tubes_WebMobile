const adminService = require('../services/admin.service');
const { sendSuccess } = require('../utils/response');

function dashboard(_req, res, next) {
  try {
    const stats = adminService.getDashboardStats();
    return sendSuccess(res, 'Data dashboard guru berhasil diambil.', stats);
  } catch (err) {
    return next(err);
  }
}

function listStudents(req, res, next) {
  try {
    const students = adminService.listStudents({
      grade: req.query.grade,
      className: req.query.className,
    });
    return sendSuccess(res, 'Daftar siswa berhasil diambil.', {
      total: students.length,
      students,
    });
  } catch (err) {
    return next(err);
  }
}

function studentDetail(req, res, next) {
  try {
    const data = adminService.getStudentDetail(req.params.id);
    return sendSuccess(res, 'Detail performa siswa berhasil diambil.', data);
  } catch (err) {
    return next(err);
  }
}

function createStudent(req, res, next) {
  try {
    const created = adminService.createStudentByTeacher(req.body || {});
    return sendSuccess(res, 'Akun siswa baru berhasil ditambahkan.', created, 201);
  } catch (err) {
    return next(err);
  }
}

function deleteStudent(req, res, next) {
  try {
    const removed = adminService.deleteStudent(req.params.id);
    return sendSuccess(res, 'Akun siswa berhasil dihapus.', removed);
  } catch (err) {
    return next(err);
  }
}

function questionStats(req, res, next) {
  try {
    const stats = adminService.getQuestionAnalytics(req.params.id);
    return sendSuccess(res, 'Statistik soal berhasil diambil.', stats);
  } catch (err) {
    return next(err);
  }
}

function resetStudentAttempts(req, res, next) {
  try {
    const result = adminService.resetStudentAttempts(req.params.id, {
      questionId: req.query.questionId || null,
      levelId: req.query.levelId || null,
    });
    return sendSuccess(res, 'Riwayat pengerjaan siswa berhasil di-reset oleh guru.', result);
  } catch (err) {
    return next(err);
  }
}

function resetSeed(_req, res, next) {
  try {
    const summary = adminService.resetSeedData();
    return sendSuccess(res, 'Data berhasil di-reset kembali ke seed awal.', summary);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  dashboard,
  listStudents,
  studentDetail,
  createStudent,
  deleteStudent,
  resetStudentAttempts,
  questionStats,
  resetSeed,
};
