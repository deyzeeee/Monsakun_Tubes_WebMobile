const crypto = require('crypto');
const { repository } = require('../data/repository');
const { AppError } = require('../utils/errors');
const {
  getWeeklyCycleInfo,
  getPreviousWeeklyCycleInfo,
  resolveUserPeriodKey,
  selectWeeklyQuestionsForLevel,
} = require('../utils/weeklyCycle');

async function getVisibleQuestionsForUser(user = null, { levelId, grade } = {}) {
  const all = await repository.listQuestions({ levelId, grade });

  let visible = [];
  if (!user) {
    visible = all.filter((q) => !q.createdByTeacherId);
  } else if (user.role === 'teacher') {
    visible = all.filter((q) => !q.createdByTeacherId || q.createdByTeacherId === user.id);
  } else if (user.role === 'student' && !user.isGeneral) {
    visible = all.filter(
      (q) => !q.createdByTeacherId || (user.teacherId && q.createdByTeacherId === user.teacherId)
    );
  } else {
    // Siswa Umum: rotasi mingguan dari seluruh pool bank soal (maksimal 10 soal per level)
    const curr = getWeeklyCycleInfo();
    const prev = getPreviousWeeklyCycleInfo();

    const groups = new Map();
    for (const q of all) {
      if (!groups.has(q.levelId)) groups.set(q.levelId, []);
      groups.get(q.levelId).push(q);
    }

    const sortedLevelIds = [...groups.keys()].sort((a, b) => a.localeCompare(b));
    for (const lvlId of sortedLevelIds) {
      const selected = selectWeeklyQuestionsForLevel(
        groups.get(lvlId),
        curr.periodKey,
        prev.periodKey,
        10
      );
      visible.push(...selected);
    }
    return visible;
  }

  visible.sort((a, b) => {
    if (a.levelId !== b.levelId) return a.levelId.localeCompare(b.levelId);
    return (a.order || 0) - (b.order || 0);
  });

  const counters = {};
  return visible.map((q) => {
    counters[q.levelId] = (counters[q.levelId] || 0) + 1;
    return {
      ...q,
      order: counters[q.levelId],
    };
  });
}

/**
 * Untuk siswa, sembunyikan validAnswers dan label role kartu ('distractor', dll)
 * agar tidak bocor di response API.
 * Guru ('teacher') mendapatkan data lengkap termasuk validAnswers untuk manajemen soal.
 */
function formatQuestionForRole(question, user = null, userAttempts = []) {
  const isTeacher = user && user.role === 'teacher';
  if (isTeacher) {
    return {
      ...question,
      totalValidAnswers: question.validAnswers.length,
      createdByTeacherId: question.createdByTeacherId || null,
      isSystemDefault: !question.createdByTeacherId,
      canManage: Boolean(question.createdByTeacherId && question.createdByTeacherId === user.id),
    };
  }

  const base = {
    id: question.id,
    levelId: question.levelId,
    order: question.order,
    grade: question.grade,
    difficulty: question.difficulty || null,
    operationType: question.operationType || null,
    title: question.title,
    instruction: question.instruction,
    targetEquation: question.targetEquation,
    requiredCards: question.requiredCards,
    points: question.points,
    totalValidAnswers: question.validAnswers.length,
    cards: question.cards.map(({ id, text }) => ({ id, text })),
  };

  if (user && user.role === 'student') {
    const qAttempts = userAttempts.filter((a) => a.questionId === question.id);
    base.isAttempted = qAttempts.length > 0;
    base.isSolved = qAttempts.some((a) => a.isCorrect);
  }

  return base;
}

async function validateQuestionPayload({
  levelId,
  title,
  instruction,
  targetEquation,
  cards,
  validAnswers,
  requiredCards = 3,
}) {
  if (!levelId || (!title && !instruction && !targetEquation)) {
    throw new AppError('levelId dan pertanyaan/persamaan soal wajib diisi.', 400);
  }

  const level = await repository.findLevelById(levelId);
  if (!level) {
    throw new AppError(`Level dengan id '${levelId}' tidak ditemukan.`, 404);
  }

  if (!Array.isArray(cards) || cards.length < requiredCards) {
    throw new AppError(`Minimal harus ada ${requiredCards} kartu kalimat (cards).`, 400);
  }

  const cardIds = new Set();
  for (const card of cards) {
    if (!card.id || !card.text) {
      throw new AppError('Setiap kartu wajib memiliki id dan text.', 400);
    }
    if (cardIds.has(card.id)) {
      throw new AppError(`Duplikat card id '${card.id}' ditemukan.`, 400);
    }
    cardIds.add(card.id);
  }

  if (!Array.isArray(validAnswers) || validAnswers.length === 0) {
    throw new AppError('validAnswers wajib berupa array dengan minimal 1 kombinasi jawaban benar.', 400);
  }

  for (const answer of validAnswers) {
    if (!Array.isArray(answer) || answer.length !== Number(requiredCards)) {
      throw new AppError(
        `Setiap kombinasi di validAnswers harus berupa array berisi tepat ${requiredCards} cardId.`,
        400
      );
    }
    for (const cid of answer) {
      if (!cardIds.has(cid)) {
        throw new AppError(`cardId '${cid}' pada validAnswers tidak ada di daftar cards.`, 400);
      }
    }
  }

  return level;
}

async function listQuestions({ levelId, grade, operationType, difficulty, user = null } = {}) {
  let list = await getVisibleQuestionsForUser(user, { levelId, grade });

  if (operationType) {
    list = list.filter((q) => q.operationType === operationType);
  }
  if (difficulty) {
    list = list.filter((q) => q.difficulty === difficulty);
  }

  const periodKey = resolveUserPeriodKey(user);
  const userAttempts =
    user && user.role === 'student'
      ? await repository.listAttempts({ userId: user.id, periodKey })
      : [];

  return list.map((q) => formatQuestionForRole(q, user, userAttempts));
}

async function getQuestionById(questionId, user = null) {
  const question = await repository.findQuestionById(questionId);
  if (!question) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }

  const visible = await getVisibleQuestionsForUser(user, { levelId: question.levelId });
  const visibleMatch = visible.find((q) => q.id === question.id);
  if (!visibleMatch) {
    throw new AppError('Soal ini tidak tersedia untuk akun Anda.', 403);
  }

  const periodKey = resolveUserPeriodKey(user);
  const userAttempts =
    user && user.role === 'student'
      ? await repository.listAttempts({ userId: user.id, questionId, periodKey })
      : [];
  return formatQuestionForRole(visibleMatch, user, userAttempts);
}

async function createQuestion(payload, user = null) {
  const requiredCards = Number(payload.requiredCards || 3);
  const level = await validateQuestionPayload({ ...payload, requiredCards });

  const existingInLevel = await repository.listQuestions({ levelId: payload.levelId });
  const promptText = String(payload.instruction || payload.targetEquation || payload.title || '').trim();
  const shortEq = String(payload.targetEquation || promptText).trim();

  const usedInValid = new Set((payload.validAnswers || []).flat());
  const finalCards = new Set((payload.validAnswers || []).map((seq) => seq[seq.length - 1]));

  const newQuestion = {
    id: `q-${crypto.randomBytes(4).toString('hex')}`,
    levelId: payload.levelId,
    order: payload.order ? Number(payload.order) : existingInLevel.length + 1,
    grade: payload.grade ? Number(payload.grade) : level.targetGrade,
    difficulty: payload.difficulty || level.difficulty || 'mudah',
    operationType: payload.operationType || 'campuran',
    title: String(payload.title || `Soal ${existingInLevel.length + 1}`).trim(),
    instruction: promptText,
    targetEquation: shortEq,
    requiredCards,
    points: payload.points ? Number(payload.points) : level.pointsPerQuestion,
    cards: payload.cards.map((c) => {
      let inferredRole = 'distractor';
      if (finalCards.has(c.id)) inferredRole = 'conclusion';
      else if (usedInValid.has(c.id)) inferredRole = 'story';
      return {
        id: String(c.id).trim(),
        text: String(c.text).trim(),
        role: c.role || inferredRole,
      };
    }),
    validAnswers: payload.validAnswers,
    explanation: String(payload.explanation || '').trim(),
    createdByTeacherId: user ? user.id : null,
    createdAt: new Date().toISOString(),
  };

  const created = await repository.createQuestion(newQuestion);
  return {
    ...created,
    totalValidAnswers: created.validAnswers.length,
    isSystemDefault: !created.createdByTeacherId,
    canManage: Boolean(user && created.createdByTeacherId === user.id),
  };
}

function assertQuestionOwnership(question, user) {
  if (!question.createdByTeacherId) {
    throw new AppError('Soal bawaan sistem tidak dapat diubah atau dihapus.', 403);
  }
  if (!user || question.createdByTeacherId !== user.id) {
    throw new AppError('Anda hanya dapat mengubah atau menghapus soal buatan Anda sendiri.', 403);
  }
}

async function updateQuestion(questionId, payload, user = null) {
  const current = await repository.findQuestionById(questionId);
  if (!current) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }
  assertQuestionOwnership(current, user);

  const merged = {
    ...current,
    ...(payload.levelId !== undefined && { levelId: payload.levelId }),
    ...(payload.order !== undefined && { order: Number(payload.order) }),
    ...(payload.grade !== undefined && { grade: Number(payload.grade) }),
    ...(payload.difficulty !== undefined && { difficulty: payload.difficulty }),
    ...(payload.operationType !== undefined && { operationType: payload.operationType }),
    ...(payload.title !== undefined && { title: String(payload.title).trim() }),
    ...(payload.instruction !== undefined && { instruction: String(payload.instruction).trim() }),
    ...(payload.targetEquation !== undefined && {
      targetEquation: String(payload.targetEquation).trim(),
    }),
    ...(payload.requiredCards !== undefined && { requiredCards: Number(payload.requiredCards) }),
    ...(payload.points !== undefined && { points: Number(payload.points) }),
    ...(payload.cards !== undefined && { cards: payload.cards }),
    ...(payload.validAnswers !== undefined && { validAnswers: payload.validAnswers }),
    ...(payload.explanation !== undefined && { explanation: String(payload.explanation).trim() }),
  };

  await validateQuestionPayload(merged);

  const updated = await repository.updateQuestion(questionId, merged);
  return {
    ...updated,
    totalValidAnswers: updated.validAnswers.length,
    isSystemDefault: false,
    canManage: true,
  };
}

async function deleteQuestion(questionId, user = null) {
  const current = await repository.findQuestionById(questionId);
  if (!current) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }
  assertQuestionOwnership(current, user);
  return repository.deleteQuestion(questionId);
}

module.exports = {
  getVisibleQuestionsForUser,
  listQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
