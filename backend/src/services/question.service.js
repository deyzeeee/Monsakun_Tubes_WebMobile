const crypto = require('crypto');
const { store } = require('../data/store');
const { AppError } = require('../utils/errors');

/**
 * Untuk siswa, sembunyikan validAnswers dan label role kartu ('distractor', dll)
 * agar tidak bocor di response API.
 * Guru ('teacher') mendapatkan data lengkap termasuk validAnswers untuk manajemen soal.
 */
function formatQuestionForRole(question, user = null) {
  const isTeacher = user && user.role === 'teacher';
  if (isTeacher) {
    return {
      ...question,
      totalValidAnswers: question.validAnswers.length,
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
    const userAttempts = store.attempts.filter(
      (a) => a.userId === user.id && a.questionId === question.id
    );
    base.isAttempted = userAttempts.length > 0;
    base.isSolved = userAttempts.some((a) => a.isCorrect);
  }

  return base;
}

function validateQuestionPayload({ levelId, title, targetEquation, cards, validAnswers, requiredCards = 3 }) {
  if (!levelId || !title || !targetEquation) {
    throw new AppError('levelId, title, dan targetEquation wajib diisi.', 400);
  }

  const levelExists = store.levels.some((l) => l.id === levelId);
  if (!levelExists) {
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
}

function listQuestions({ levelId, grade, operationType, difficulty, user = null } = {}) {
  let list = [...store.questions];

  if (levelId) {
    list = list.filter((q) => q.levelId === levelId);
  }
  if (grade !== undefined && grade !== null && grade !== '') {
    list = list.filter((q) => q.grade === Number(grade));
  }
  if (operationType) {
    list = list.filter((q) => q.operationType === operationType);
  }
  if (difficulty) {
    list = list.filter((q) => q.difficulty === difficulty);
  }

  list.sort((a, b) => {
    if (a.levelId !== b.levelId) return a.levelId.localeCompare(b.levelId);
    return a.order - b.order;
  });

  return list.map((q) => formatQuestionForRole(q, user));
}

function getQuestionById(questionId, user = null) {
  const question = store.questions.find((q) => q.id === questionId);
  if (!question) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }
  return formatQuestionForRole(question, user);
}

function createQuestion(payload) {
  const requiredCards = Number(payload.requiredCards || 3);
  validateQuestionPayload({ ...payload, requiredCards });

  const level = store.levels.find((l) => l.id === payload.levelId);
  const existingInLevel = store.questions.filter((q) => q.levelId === payload.levelId);

  const newQuestion = {
    id: `q-${crypto.randomBytes(4).toString('hex')}`,
    levelId: payload.levelId,
    order: payload.order ? Number(payload.order) : existingInLevel.length + 1,
    grade: payload.grade ? Number(payload.grade) : level.targetGrade,
    title: payload.title.trim(),
    instruction:
      payload.instruction ||
      'Pilih dan susun 3 kartu kalimat menjadi soal cerita yang tepat untuk persamaan matematika berikut.',
    targetEquation: payload.targetEquation.trim(),
    requiredCards,
    points: payload.points ? Number(payload.points) : level.pointsPerQuestion,
    cards: payload.cards.map((c) => ({
      id: String(c.id).trim(),
      text: String(c.text).trim(),
      role: c.role || 'existence',
    })),
    validAnswers: payload.validAnswers,
    explanation: (payload.explanation || '').trim(),
    createdAt: new Date().toISOString(),
  };

  store.questions.push(newQuestion);
  store.save();
  return { ...newQuestion, totalValidAnswers: newQuestion.validAnswers.length };
}

function updateQuestion(questionId, payload) {
  const index = store.questions.findIndex((q) => q.id === questionId);
  if (index === -1) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }

  const current = store.questions[index];
  const merged = {
    ...current,
    ...(payload.levelId !== undefined && { levelId: payload.levelId }),
    ...(payload.order !== undefined && { order: Number(payload.order) }),
    ...(payload.grade !== undefined && { grade: Number(payload.grade) }),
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
    updatedAt: new Date().toISOString(),
  };

  validateQuestionPayload(merged);

  store.questions[index] = merged;
  store.save();
  return { ...merged, totalValidAnswers: merged.validAnswers.length };
}

function deleteQuestion(questionId) {
  const index = store.questions.findIndex((q) => q.id === questionId);
  if (index === -1) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }

  const [removed] = store.questions.splice(index, 1);
  store.save();
  return removed;
}

module.exports = {
  listQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
