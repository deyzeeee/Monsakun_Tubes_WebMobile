const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body || {});
    return sendSuccess(res, 'Login berhasil.', result, 200);
  } catch (err) {
    return next(err);
  }
}

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body || {});
    const label = result.user.role === 'teacher' ? 'guru' : 'siswa';
    return sendSuccess(res, `Registrasi akun ${label} berhasil.`, result, 201);
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.id);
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
