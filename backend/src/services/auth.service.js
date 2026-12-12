const crypto = require('crypto');
const config = require('../config/env');
const { repository } = require('../data/repository');
const { hashPassword, verifyPassword } = require('../utils/password');
const { signToken } = require('../utils/token');
const { AppError } = require('../utils/errors');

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

  const token = signToken({
    sub: user.id,
    role: user.role,
    name: user.name,
  });

  return {
    token,
    user: sanitizeUser(user),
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

  const newUserPayload = {
    id: `${targetRole === 'teacher' ? 'teacher' : 'student'}-${crypto.randomBytes(4).toString('hex')}`,
    name: cleanName,
    email: normalizedEmail,
    username: normalizedUsername,
    passwordHash: hashPassword(cleanPassword),
    role: targetRole,
    grade: targetRole === 'student' ? parsedGrade : null,
    className: targetRole === 'student' ? String(className || `${parsedGrade}A`).trim() : 'Wali Kelas 4',
    createdAt: new Date().toISOString(),
  };

  const created = await repository.createUser(newUserPayload);

  const token = signToken({
    sub: created.id,
    role: created.role,
    name: created.name,
  });

  return {
    token,
    user: sanitizeUser(created),
  };
}

async function getProfile(userId) {
  const user = await repository.findUserById(userId);
  if (!user) {
    throw new AppError('Pengguna tidak ditemukan.', 404);
  }
  return sanitizeUser(user);
}

module.exports = {
  sanitizeUser,
  login,
  register,
  registerStudent: register,
  getProfile,
};
