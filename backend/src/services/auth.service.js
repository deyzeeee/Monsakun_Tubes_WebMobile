const crypto = require('crypto');
const { store } = require('../data/store');
const { hashPassword } = require('../data/seed/users.seed');
const { signToken } = require('../utils/token');
const { AppError } = require('../utils/errors');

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

function login({ identifier, email, username, password }) {
  const loginId = (identifier || email || username || '').trim().toLowerCase();
  if (!loginId || !password) {
    throw new AppError('Email/username dan password wajib diisi.', 400);
  }

  const user = store.users.find(
    (u) => u.email.toLowerCase() === loginId || u.username.toLowerCase() === loginId
  );

  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new AppError('Email/username atau password salah.', 401);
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

function registerStudent({ name, email, username, password, grade, className }) {
  if (!name || !password || (!email && !username)) {
    throw new AppError('Nama, password, dan email atau username wajib diisi.', 400);
  }

  const parsedGrade = Number(grade);
  if (![4, 5, 6].includes(parsedGrade)) {
    throw new AppError('Kelas siswa harus berupa 4, 5, atau 6.', 400);
  }

  const normalizedUsername = (username || email.split('@')[0]).trim().toLowerCase();
  const normalizedEmail = (email || `${normalizedUsername}@siswa.monsakun.id`).trim().toLowerCase();

  const exists = store.users.some(
    (u) => u.email.toLowerCase() === normalizedEmail || u.username.toLowerCase() === normalizedUsername
  );
  if (exists) {
    throw new AppError('Email atau username sudah terdaftar.', 409);
  }

  const newUser = {
    id: `usr-student-${crypto.randomBytes(4).toString('hex')}`,
    name: name.trim(),
    email: normalizedEmail,
    username: normalizedUsername,
    passwordHash: hashPassword(password),
    role: 'student',
    grade: parsedGrade,
    className: (className || `${parsedGrade}A`).trim(),
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);
  store.save();

  const token = signToken({
    sub: newUser.id,
    role: newUser.role,
    name: newUser.name,
  });

  return {
    token,
    user: sanitizeUser(newUser),
  };
}

function getProfile(userId) {
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    throw new AppError('Pengguna tidak ditemukan.', 404);
  }
  return sanitizeUser(user);
}

module.exports = {
  sanitizeUser,
  login,
  registerStudent,
  getProfile,
};
