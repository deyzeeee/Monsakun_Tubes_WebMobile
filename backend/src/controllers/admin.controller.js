const adminService = require('../services/admin.service');
const { sendSuccess } = require('../utils/response');

async function dashboard(req, res, next) {
  try {
    const stats = await adminService.getDashboardStats(req.user);
    return sendSuccess(res, 'Data dashboard guru berhasil diambil.', stats);
  } catch (err) {
    return next(err);
  }
}

async function listStudents(req, res, next) {
  try {
    const students = await adminService.listStudents(req.user, {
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

async function studentDetail(req, res, next) {
  try {
    const data = await adminService.getStudentDetail(req.user, req.params.id);
    return sendSuccess(res, 'Detail performa siswa berhasil diambil.', data);
  } catch (err) {
    return next(err);
  }
}

async function createStudent(req, res, next) {
  try {
    const created = await adminService.createStudentByTeacher(req.user, req.body || {});
    return sendSuccess(res, 'Akun siswa baru berhasil ditambahkan.', created, 201);
  } catch (err) {
    return next(err);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const removed = await adminService.deleteStudent(req.user, req.params.id);
    return sendSuccess(res, 'Akun siswa berhasil dihapus.', removed);
  } catch (err) {
    return next(err);
  }
}

async function resetStudentAttempts(req, res, next) {
  try {
    const result = await adminService.resetStudentAttempts(req.user, req.params.id, {
      questionId: req.query.questionId || null,
      levelId: req.query.levelId || null,
    });
    return sendSuccess(res, 'Riwayat pengerjaan siswa berhasil di-reset oleh guru.', result);
  } catch (err) {
    return next(err);
  }
}

async function questionStats(req, res, next) {
  try {
    const stats = await adminService.getQuestionAnalytics(req.user, req.params.id);
    return sendSuccess(res, 'Statistik soal berhasil diambil.', stats);
  } catch (err) {
    return next(err);
  }
}

async function resetSeed(_req, res, next) {
  try {
    const summary = await adminService.resetSeedData();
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
