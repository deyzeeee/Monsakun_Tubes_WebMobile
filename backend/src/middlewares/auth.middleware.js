const { verifyToken } = require('../utils/token');
const { AppError } = require('../utils/errors');
const { repository } = require('../data/repository');
const schoolService = require('../services/school.service');

function buildReqUser(enrichedUser) {
  return {
    id: enrichedUser.id,
    name: enrichedUser.name,
    email: enrichedUser.email,
    username: enrichedUser.username,
    role: enrichedUser.role,
    grade: enrichedUser.grade,
    className: enrichedUser.className,
    schoolId: enrichedUser.schoolId,
    schoolName: enrichedUser.schoolName,
    schoolCode: enrichedUser.schoolCode,
    isGeneral: enrichedUser.isGeneral,
    teacherId: enrichedUser.teacherId,
    teacherName: enrichedUser.teacherName,
  };
}

/**
 * Wajib login (Bearer Token di header Authorization).
 */
async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new AppError('Token autentikasi tidak ditemukan. Silakan login terlebih dahulu.', 401));
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyToken(token);
    if (!payload) {
      return next(new AppError('Token tidak valid atau sudah kedaluwarsa.', 401));
    }

    const user = await repository.findUserById(payload.sub);
    if (!user) {
      return next(new AppError('Akun pengguna tidak ditemukan.', 401));
    }

    const enriched = await schoolService.enrichUser(user);
    req.user = buildReqUser(enriched);
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Opsional login: jika token valid maka req.user diisi, jika tidak tetap lanjut.
 */
async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      const user = await repository.findUserById(payload.sub);
      if (user) {
        const enriched = await schoolService.enrichUser(user);
        req.user = buildReqUser(enriched);
      }
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Batasi akses berdasarkan role ('teacher' | 'student').
 */
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Autentikasi diperlukan.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Anda tidak memiliki izin untuk mengakses resource ini.', 403));
    }
    return next();
  };
}

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
};
