const crypto = require('crypto');
const config = require('../config/env');
const { repository } = require('../data/repository');
const { hashPassword, verifyPassword } = require('../utils/password');
const { signToken } = require('../utils/token');
const { AppError } = require('../utils/errors');
const schoolService = require('./school.service');

const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,30}$/;

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username,
    role: user.role,
    grade: user.grade,
    className: user.className,
    schoolId: user.schoolId || null,
    schoolName: user.schoolName || 'Umum',
    schoolCode: user.schoolCode || 'UMUM',
    isGeneral: Boolean(user.isGeneral),
    teacherId: user.teacherId || null,
    teacherName: user.teacherName || null,
    createdAt: user.createdAt,
  };
}

async function login({ identifier, email, username, password }) {
  const loginId = String(identifier || email || username || '').trim().toLowerCase();
  if (!loginId || !password) {
    throw new AppError('Email/username dan password wajib diisi.', 400);
  }

  const user = await repository.findUserByIdentifier(loginId);
  if (!user) {
    throw new AppError('Email/username atau password salah.', 401);
  }

  const verification = verifyPassword(password, user.passwordHash);
  if (!verification.valid) {
    throw new AppError('Email/username atau password salah.', 401);
  }

  // Upgrade legacy plaintext/sha256 hash ke scrypt otomatis saat login berhasil
  if (verification.needsRehash) {
    await repository.updateUserPassword(user.id, user.role, hashPassword(password));
  }

  const enriched = await schoolService.enrichUser(user);
  const token = signToken({
    sub: enriched.id,
    role: enriched.role,
    name: enriched.name,
  });

  return {
    token,
    user: sanitizeUser(enriched),
  };
}

async function register({
  name,
  email,
  username,
  password,
  role = 'student',
  grade = 4,
  className = '4A',
  inviteCode = '',
  schoolMode = '',
  schoolName = '',
  schoolCode = '',
  teacherId = '',
  _overrideSchoolId = null,
  _overrideTeacherId = null,
}) {
  const cleanName = String(name || '').trim();
  const cleanPassword = String(password || '');

  if (cleanName.length < 2 || cleanName.length > 60) {
    throw new AppError('Nama lengkap harus terdiri dari 2 hingga 60 karakter.', 400);
  }
  if (cleanPassword.length < 6) {
    throw new AppError('Password minimal terdiri dari 6 karakter.', 400);
  }
  if (!username && !email) {
    throw new AppError('Username atau email wajib diisi.', 400);
  }

  const normalizedUsername = String(username || email.split('@')[0]).trim().toLowerCase();
  if (!USERNAME_REGEX.test(normalizedUsername)) {
    throw new AppError(
      'Username harus 3–30 karakter dan hanya boleh berisi huruf, angka, titik, garis bawah (_), atau tanda hubung (-).',
      400
    );
  }

  const targetRole = role === 'teacher' ? 'teacher' : 'student';

  if (targetRole === 'teacher') {
    if (!inviteCode || String(inviteCode).trim() !== config.teacherInviteCode) {
      throw new AppError('Kode undangan guru tidak valid.', 403);
    }
  }

  const parsedGrade = Number(grade) || 4;
  if (targetRole === 'student' && ![4, 5, 6].includes(parsedGrade)) {
    throw new AppError('Kelas siswa harus berupa 4, 5, atau 6.', 400);
  }

  const normalizedEmail = String(
    email || `${normalizedUsername}@${targetRole === 'teacher' ? 'monsakun.id' : 'siswa.monsakun.id'}`
  )
    .trim()
    .toLowerCase();

  const existingByUsername = await repository.findUserByIdentifier(normalizedUsername);
  const existingByEmail = await repository.findUserByIdentifier(normalizedEmail);
  if (existingByUsername || existingByEmail) {
    throw new AppError('Email atau username sudah terdaftar.', 409);
  }

  let resolvedSchoolId = null;
  let resolvedTeacherId = null;
  let resolvedClassName = targetRole === 'student' ? String(className || `${parsedGrade}A`).trim() : 'Wali Kelas 4';

  if (targetRole === 'teacher') {
    const cleanSchoolName = String(schoolName || '').trim();
    const cleanSchoolCode = String(schoolCode || '').trim();
    const effectiveMode =
      schoolMode ||
      (cleanSchoolCode && !cleanSchoolName ? 'join_school' : cleanSchoolName ? 'create_school' : '');

    if (effectiveMode === 'join_school') {
      if (!cleanSchoolCode) {
        throw new AppError('Kode sekolah wajib diisi untuk bergabung ke sekolah.', 400);
      }
      const { school } = await schoolService.lookupSchoolByCode(cleanSchoolCode);
      resolvedSchoolId = school.id;
    } else if (effectiveMode === 'create_school') {
      schoolService.validateSchoolName(cleanSchoolName);
      const createdSchool = await schoolService.createUniqueSchool(cleanSchoolName);
      resolvedSchoolId = createdSchool.id;
    } else {
      throw new AppError('Nama sekolah baru atau kode sekolah wajib diisi.', 400);
    }
  } else if (_overrideSchoolId && _overrideTeacherId) {
    resolvedSchoolId = _overrideSchoolId;
    resolvedTeacherId = _overrideTeacherId;
  } else {
    const cleanSchoolCode = String(schoolCode || '').trim();
    const wantsSchool = schoolMode === 'school' || Boolean(cleanSchoolCode);

    if (wantsSchool) {
      if (!cleanSchoolCode) {
        throw new AppError('Kode sekolah wajib diisi.', 400);
      }
      const { school, teachers } = await schoolService.lookupSchoolByCode(cleanSchoolCode);
      if (teachers.length === 0) {
        throw new AppError('Sekolah ini belum memiliki guru terdaftar.', 400);
      }

      const cleanTeacherId = String(teacherId || '').trim();
      if (!cleanTeacherId) {
        if (teachers.length === 1) {
          resolvedTeacherId = teachers[0].id;
        } else {
          throw new AppError('Silakan pilih guru pembimbing Anda.', 400);
        }
      } else {
        const validTeacher = teachers.find((t) => t.id === cleanTeacherId);
        if (!validTeacher) {
          throw new AppError('Guru yang dipilih tidak terdaftar di sekolah tersebut.', 400);
        }
        resolvedTeacherId = validTeacher.id;
      }
      resolvedSchoolId = school.id;
    } else {
      const publicSchool = await repository.getPublicSchool();
      resolvedSchoolId = publicSchool.id;
      resolvedTeacherId = null;
      resolvedClassName = 'Umum';
    }
  }

  const newUserPayload = {
    id: `${targetRole === 'teacher' ? 'teacher' : 'student'}-${crypto.randomBytes(4).toString('hex')}`,
    name: cleanName,
    email: normalizedEmail,
    username: normalizedUsername,
    passwordHash: hashPassword(cleanPassword),
    role: targetRole,
    grade: targetRole === 'student' ? parsedGrade : null,
    className: resolvedClassName,
    schoolId: resolvedSchoolId,
    teacherId: resolvedTeacherId,
    createdAt: new Date().toISOString(),
  };

  const created = await repository.createUser(newUserPayload);
  const enriched = await schoolService.enrichUser(created);

  const token = signToken({
    sub: enriched.id,
    role: enriched.role,
    name: enriched.name,
  });

  return {
    token,
    user: sanitizeUser(enriched),
  };
}

async function getProfile(userId) {
  const user = await repository.findUserById(userId);
  if (!user) {
    throw new AppError('Pengguna tidak ditemukan.', 404);
  }
  const enriched = await schoolService.enrichUser(user);
  return sanitizeUser(enriched);
}

module.exports = {
  sanitizeUser,
  login,
  register,
  registerStudent: register,
  getProfile,
};
