const levelService = require('../services/level.service');
const { sendSuccess } = require('../utils/response');

function list(req, res, next) {
  try {
    const includeInactive = req.user?.role === 'teacher' && req.query.includeInactive === 'true';
    const levels = levelService.listLevels({
      grade: req.query.grade,
      includeInactive,
      user: req.user || null,
    });
    return sendSuccess(res, 'Daftar level Monsakun berhasil diambil.', {
      total: levels.length,
      levels,
    });
  } catch (err) {
    return next(err);
  }
}

function detail(req, res, next) {
  try {
    const level = levelService.getLevelById(req.params.id, req.user || null);
    return sendSuccess(res, 'Detail level berhasil diambil.', level);
  } catch (err) {
    return next(err);
  }
}

function create(req, res, next) {
  try {
    const created = levelService.createLevel(req.body || {});
    return sendSuccess(res, 'Level baru berhasil dibuat.', created, 201);
  } catch (err) {
    return next(err);
  }
}

function update(req, res, next) {
  try {
    const updated = levelService.updateLevel(req.params.id, req.body || {});
    return sendSuccess(res, 'Level berhasil diperbarui.', updated);
  } catch (err) {
    return next(err);
  }
}

function remove(req, res, next) {
  try {
    const removed = levelService.deleteLevel(req.params.id);
    return sendSuccess(res, 'Level berhasil dihapus.', removed);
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
