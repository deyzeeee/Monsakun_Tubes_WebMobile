const crypto = require('crypto');
const { store } = require('../data/store');
const { AppError } = require('../utils/errors');

function computeStudentLevelProgress(userId, levelId) {
  const levelQuestions = store.questions.filter((q) => q.levelId === levelId);
  const solvedSet = new Set(
    store.attempts
      .filter((a) => a.userId === userId && a.levelId === levelId && a.isCorrect)
      .map((a) => a.questionId)
  );
  const totalQuestions = levelQuestions.length;
  const solvedQuestions = solvedSet.size;

  return {
    totalQuestions,
    solvedQuestions,
    completionPercent: totalQuestions > 0 ? Math.round((solvedQuestions / totalQuestions) * 100) : 0,
  };
}

function listLevels({ grade, includeInactive = false, user = null } = {}) {
  let levels = [...store.levels].sort((a, b) => a.levelNumber - b.levelNumber);

  if (!includeInactive) {
    levels = levels.filter((l) => l.isActive !== false);
  }

  if (grade !== undefined && grade !== null && grade !== '') {
    const parsedGrade = Number(grade);
    levels = levels.filter((l) => l.targetGrade === parsedGrade);
  }

  return levels.map((level) => {
    const totalQuestions = store.questions.filter((q) => q.levelId === level.id).length;
    const item = {
      ...level,
      totalQuestions,
    };

    if (user && user.role === 'student') {
      item.progress = computeStudentLevelProgress(user.id, level.id);
    }

    return item;
  });
}

function getLevelById(levelId, user = null) {
  const level = store.levels.find((l) => l.id === levelId);
  if (!level) {
    throw new AppError(`Level dengan id '${levelId}' tidak ditemukan.`, 404);
  }

  const totalQuestions = store.questions.filter((q) => q.levelId === level.id).length;
  const result = { ...level, totalQuestions };

  if (user && user.role === 'student') {
    result.progress = computeStudentLevelProgress(user.id, level.id);
  }

  return result;
}

function createLevel(payload) {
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

  const duplicateNum = store.levels.some((l) => l.levelNumber === Number(levelNumber));
  if (duplicateNum) {
    throw new AppError(`Level nomor ${levelNumber} sudah ada.`, 409);
  }

  const newLevel = {
    id: `lvl-${crypto.randomBytes(3).toString('hex')}`,
    levelNumber: Number(levelNumber),
    title: title.trim(),
    description: description.trim(),
    targetGrade: parsedGrade,
    difficulty,
    minCorrectToUnlockNext: Number(minCorrectToUnlockNext),
    pointsPerQuestion: Number(pointsPerQuestion),
    isActive: Boolean(isActive),
    createdAt: new Date().toISOString(),
  };

  store.levels.push(newLevel);
  store.save();
  return { ...newLevel, totalQuestions: 0 };
}

function updateLevel(levelId, payload) {
  const index = store.levels.findIndex((l) => l.id === levelId);
  if (index === -1) {
    throw new AppError(`Level dengan id '${levelId}' tidak ditemukan.`, 404);
  }

  const current = store.levels[index];
  if (payload.targetGrade !== undefined && ![4, 5, 6].includes(Number(payload.targetGrade))) {
    throw new AppError('targetGrade harus 4, 5, atau 6.', 400);
  }

  const updated = {
    ...current,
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
    updatedAt: new Date().toISOString(),
  };

  store.levels[index] = updated;
  store.save();
  return {
    ...updated,
    totalQuestions: store.questions.filter((q) => q.levelId === updated.id).length,
  };
}

function deleteLevel(levelId) {
  const index = store.levels.findIndex((l) => l.id === levelId);
  if (index === -1) {
    throw new AppError(`Level dengan id '${levelId}' tidak ditemukan.`, 404);
  }

  const hasQuestions = store.questions.some((q) => q.levelId === levelId);
  if (hasQuestions) {
    throw new AppError(
      'Level tidak dapat dihapus karena masih memiliki soal. Hapus atau pindahkan soal terlebih dahulu.',
      400
    );
  }

  const [removed] = store.levels.splice(index, 1);
  store.save();
  return removed;
}

module.exports = {
  listLevels,
  getLevelById,
  createLevel,
  updateLevel,
  deleteLevel,
};
