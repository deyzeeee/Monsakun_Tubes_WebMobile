const attemptService = require('../services/attempt.service');
const { sendSuccess } = require('../utils/response');

function submit(req, res, next) {
  try {
    const result = attemptService.submitAnswer(req.user, req.body || {});
    const message = result.isCorrect
      ? 'Jawaban benar! Soal cerita berhasil disusun.'
      : 'Jawaban belum tepat. Silakan coba lagi.';
    return sendSuccess(res, message, result, 201);
  } catch (err) {
    return next(err);
  }
}

function history(req, res, next) {
  try {
    const items = attemptService.getStudentHistory(req.user.id, {
      levelId: req.query.levelId,
      limit: req.query.limit,
    });
    return sendSuccess(res, 'Riwayat pengerjaan berhasil diambil.', {
      total: items.length,
      attempts: items,
    });
  } catch (err) {
    return next(err);
  }
}

function progress(req, res, next) {
  try {
    const summary = attemptService.getStudentProgress(req.user.id);
    return sendSuccess(res, 'Ringkasan progress belajar berhasil diambil.', summary);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  submit,
  history,
  progress,
};
