const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

function login(req, res, next) {
  try {
    const result = authService.login(req.body || {});
    return sendSuccess(res, 'Login berhasil.', result, 200);
  } catch (err) {
    return next(err);
  }
}

function register(req, res, next) {
  try {
    const result = authService.registerStudent(req.body || {});
    return sendSuccess(res, 'Registrasi siswa berhasil.', result, 201);
  } catch (err) {
    return next(err);
  }
}

function me(req, res, next) {
  try {
    const user = authService.getProfile(req.user.id);
    return sendSuccess(res, 'Profil pengguna berhasil diambil.', user, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  register,
  me,
};
