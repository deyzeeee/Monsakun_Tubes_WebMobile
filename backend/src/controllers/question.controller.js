const questionService = require('../services/question.service');
const { sendSuccess } = require('../utils/response');

async function list(req, res, next) {
  try {
    const questions = await questionService.listQuestions({
      levelId: req.query.levelId,
      grade: req.query.grade,
      operationType: req.query.operationType,
      difficulty: req.query.difficulty,
      user: req.user || null,
    });
    return sendSuccess(res, 'Daftar soal Monsakun berhasil diambil.', {
      total: questions.length,
      questions,
    });
  } catch (err) {
    return next(err);
  }
}

async function detail(req, res, next) {
  try {
    const question = await questionService.getQuestionById(req.params.id, req.user || null);
    return sendSuccess(res, 'Detail soal berhasil diambil.', question);
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await questionService.createQuestion(req.body || {}, req.user);
    return sendSuccess(res, 'Soal Monsakun baru berhasil dibuat.', created, 201);
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const updated = await questionService.updateQuestion(req.params.id, req.body || {}, req.user);
    return sendSuccess(res, 'Soal Monsakun berhasil diperbarui.', updated);
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const removed = await questionService.deleteQuestion(req.params.id, req.user);
    return sendSuccess(res, 'Soal Monsakun berhasil dihapus.', removed);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  detail,
  create,
  update,
  remove,
};
