const crypto = require('crypto');
const { repository } = require('../data/repository');
const { AppError } = require('../utils/errors');
const questionService = require('./question.service');
const { resolveUserPeriodKey } = require('../utils/weeklyCycle');

function computeStudentLevelProgress(levelQuestions, userAttempts, levelId) {
  const attemptedSet = new Set(
    userAttempts.filter((a) => a.levelId === levelId).map((a) => a.questionId)
  );
  const solvedSet = new Set(
    userAttempts.filter((a) => a.levelId === levelId && a.isCorrect).map((a) => a.questionId)
  );
  const totalQuestions = levelQuestions.length;
  const solvedQuestions = solvedSet.size;
  const attemptedQuestions = attemptedSet.size;

  return {
    totalQuestions,
    attemptedQuestions,
    solvedQuestions,
    completionPercent:
      totalQuestions > 0 ? Math.round((attemptedQuestions / totalQuestions) * 100) : 0,
  };
}

async function listLevels({ grade, includeInactive = false, user = null } = {}) {
  let levels = (await repository.listLevels()).sort((a, b) => a.levelNumber - b.levelNumber);

  if (!includeInactive) {
    levels = levels.filter((l) => l.isActive !== false);
  }

  if (grade !== undefined && grade !== null && grade !== '') {
    const parsedGrade = Number(grade);
    levels = levels.filter((l) => l.targetGrade === parsedGrade);
  }

  const periodKey = resolveUserPeriodKey(user);
  const [allQuestions, userAttempts] = await Promise.all([
    questionService.getVisibleQuestionsForUser(user, { grade }),
    user && user.role === 'student'
      ? repository.listAttempts({ userId: user.id, periodKey })
      : Promise.resolve([]),
  ]);

  return levels.map((level) => {
    const levelQuestions = allQuestions.filter((q) => q.levelId === level.id);
    const item = {
      ...level,
      totalQuestions: levelQuestions.length,
    };

    if (user && user.role === 'student') {
      item.progress = computeStudentLevelProgress(levelQuestions, userAttempts, level.id);
    }

    return item;
  });
}

async function getLevelById(levelId, user = null) {
  const level = await repository.findLevelById(levelId);
  if (!level) {
    throw new AppError(`Level dengan id '${levelId}' tidak ditemukan.`, 404);
  }

  const periodKey = resolveUserPeriodKey(user);
  const levelQuestions = await questionService.getVisibleQuestionsForUser(user, { levelId: level.id });
  const result = { ...level, totalQuestions: levelQuestions.length };

  if (user && user.role === 'student') {
    const userAttempts = await repository.listAttempts({
      userId: user.id,
      levelId: level.id,
      periodKey,
    });
    result.progress = computeStudentLevelProgress(levelQuestions, userAttempts, level.id);
  }

  return result;
}

async function createLevel(payload) {
  const {
    levelNumber,
    title,
    description = '',
    targetGrade = 4,
    difficulty = 'mudah',
    minCorrectToUnlockNext = 7,
    pointsPerQuestion = 100,
    isActive = true,
  } = payload;

  if (!title || !levelNumber) {
    throw new AppError('levelNumber dan title wajib diisi.', 400);
  }

  const parsedGrade = Number(targetGrade);
  if (![4, 5, 6].includes(parsedGrade)) {
    throw new AppError('targetGrade harus 4, 5, atau 6.', 400);
  }

  const existingLevels = await repository.listLevels();
  const duplicateNum = existingLevels.some((l) => l.levelNumber === Number(levelNumber));
  if (duplicateNum) {
    throw new AppError(`Level nomor ${levelNumber} sudah ada.`, 409);
  }

  const newLevel = {
    id: `lvl-${crypto.randomBytes(3).toString('hex')}`,
    levelNumber: Number(levelNumber),
    title: String(title).trim(),
    description: String(description).trim(),
    targetGrade: parsedGrade,
    difficulty,
    minCorrectToUnlockNext: Number(minCorrectToUnlockNext),
    pointsPerQuestion: Number(pointsPerQuestion),
    isActive: Boolean(isActive),
    createdAt: new Date().toISOString(),
  };

  const created = await repository.createLevel(newLevel);
  return { ...created, totalQuestions: 0 };
}

async function updateLevel(levelId, payload) {
  const current = await repository.findLevelById(levelId);
  if (!current) {
    throw new AppError(`Level dengan id '${levelId}' tidak ditemukan.`, 404);
  }

  if (payload.targetGrade !== undefined && ![4, 5, 6].includes(Number(payload.targetGrade))) {
    throw new AppError('targetGrade harus 4, 5, atau 6.', 400);
  }

  const patch = {
    ...(payload.levelNumber !== undefined && { levelNumber: Number(payload.levelNumber) }),
    ...(payload.title !== undefined && { title: String(payload.title).trim() }),
    ...(payload.description !== undefined && { description: String(payload.description).trim() }),
    ...(payload.targetGrade !== undefined && { targetGrade: Number(payload.targetGrade) }),
    ...(payload.difficulty !== undefined && { difficulty: payload.difficulty }),
    ...(payload.minCorrectToUnlockNext !== undefined && {
      minCorrectToUnlockNext: Number(payload.minCorrectToUnlockNext),
    }),
    ...(payload.pointsPerQuestion !== undefined && {
      pointsPerQuestion: Number(payload.pointsPerQuestion),
    }),
    ...(payload.isActive !== undefined && { isActive: Boolean(payload.isActive) }),
  };

  const updated = await repository.updateLevel(levelId, patch);
  const levelQuestions = await repository.listQuestions({ levelId: updated.id });
  return {
    ...updated,
    totalQuestions: levelQuestions.length,
  };
}

async function deleteLevel(levelId) {
  const existing = await repository.findLevelById(levelId);
  if (!existing) {
    throw new AppError(`Level dengan id '${levelId}' tidak ditemukan.`, 404);
  }

  const levelQuestions = await repository.listQuestions({ levelId });
  if (levelQuestions.length > 0) {
    throw new AppError(
      'Level tidak dapat dihapus karena masih memiliki soal. Hapus atau pindahkan soal terlebih dahulu.',
      400
    );
  }

  return repository.deleteLevel(levelId);
}

module.exports = {
  listLevels,
  getLevelById,
  createLevel,
  updateLevel,
  deleteLevel,
};
