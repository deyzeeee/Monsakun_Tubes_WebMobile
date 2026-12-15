const { repository } = require('../data/repository');
const { AppError } = require('../utils/errors');
const {
  PUBLIC_SCHOOL_CODE,
  buildSchoolCode,
  normalizeSchoolCode,
} = require('../utils/schoolCode');

async function enrichUser(user) {
  if (!user) return null;

  const school = user.schoolId
    ? (await repository.findSchoolById(user.schoolId)) || (await repository.getPublicSchool())
    : await repository.getPublicSchool();

  const teacher = user.teacherId ? await repository.findUserById(user.teacherId) : null;
  const isGeneral = Boolean(!school || school.isPublic || school.code === PUBLIC_SCHOOL_CODE);

  return {
    ...user,
    schoolId: school ? school.id : null,
    schoolName: school ? school.name : 'Umum',
    schoolCode: school ? school.code : PUBLIC_SCHOOL_CODE,
    isGeneral,
    teacherId: user.teacherId || null,
    teacherName: teacher && teacher.role === 'teacher' ? teacher.name : null,
  };
}

function validateSchoolName(schoolName) {
  const cleanName = String(schoolName || '').trim();
  if (cleanName.length < 3 || cleanName.length > 80) {
    throw new AppError('Nama sekolah harus terdiri dari 3 hingga 80 karakter.', 400);
  }
  return cleanName;
}

async function createUniqueSchool(schoolName) {
  const cleanName = validateSchoolName(schoolName);

  for (let attempt = 1; attempt <= 50; attempt += 1) {
    const candidateCode = buildSchoolCode(cleanName, attempt);
    const existing = await repository.findSchoolByCode(candidateCode);
    if (existing) continue;

    try {
      return await repository.createSchool({
        name: cleanName,
        code: candidateCode,
        isPublic: false,
      });
    } catch (err) {
      if (err && err.statusCode === 409) continue;
      throw err;
    }
  }

  throw new AppError('Gagal membuat kode sekolah unik. Silakan gunakan nama yang lebih spesifik.', 409);
}

async function lookupSchoolByCode(code) {
  const normalized = normalizeSchoolCode(code);
  if (!normalized || normalized === PUBLIC_SCHOOL_CODE) {
    throw new AppError('Kode sekolah tidak ditemukan.', 404);
  }

  const school = await repository.findSchoolByCode(normalized);
  if (!school || school.isPublic) {
    throw new AppError('Kode sekolah tidak ditemukan.', 404);
  }

  const teachers = await repository.listTeachersBySchool(school.id);
  return {
    school: {
      id: school.id,
      name: school.name,
      code: school.code,
    },
    teachers: teachers.map((t) => ({
      id: t.id,
      name: t.name,
    })),
  };
}

module.exports = {
  enrichUser,
  validateSchoolName,
  createUniqueSchool,
  lookupSchoolByCode,
};
