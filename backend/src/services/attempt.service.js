const crypto = require('crypto');
const { repository } = require('../data/repository');
const { AppError } = require('../utils/errors');
const questionService = require('./question.service');
const schoolService = require('./school.service');
const { getWeeklyCycleInfo, resolveUserPeriodKey } = require('../utils/weeklyCycle');

async function resolveEnrichedStudent(userOrId) {
  if (!userOrId) return null;
  if (typeof userOrId === 'string') {
    const raw = await repository.findUserById(userOrId);
    return raw ? schoolService.enrichUser(raw) : null;
  }
  if (userOrId.isGeneral !== undefined) {
    return userOrId;
  }
  return schoolService.enrichUser(userOrId);
}

function formatCorrectAnswers(question) {
  const cardMap = new Map(question.cards.map((c) => [c.id, c.text]));
  return question.validAnswers.map((seq) =>
    seq.map((cid) => cardMap.get(cid)).filter(Boolean)
  );
}

/**
 * Evaluasi jawaban Monsakun (mendukung >1 jawaban benar / validAnswers)
 * dan menghasilkan feedback diagnostik berbasis validAnswers & struktur kartu.
 */
function evaluateMonsakunAnswer(question, selectedCardIds) {
  const matchedAnswerIndex = question.validAnswers.findIndex(
    (validSeq) =>
      validSeq.length === selectedCardIds.length &&
      validSeq.every((cardId, idx) => cardId === selectedCardIds[idx])
  );

  if (matchedAnswerIndex !== -1) {
    return {
      isCorrect: true,
      matchedAnswerIndex,
      diagnosis: 'CORRECT',
      feedback: 'Ceritanya sudah pas!',
    };
  }

  // Diagnosis berbasis validAnswers (berlaku baik dengan maupun tanpa kolom role)
  const cardMap = new Map(question.cards.map((c) => [c.id, c]));
  const usedInAnyValid = new Set(question.validAnswers.flat());
  const selectedSet = new Set(selectedCardIds);

  // 1. Cek kartu pengecoh (distractor)
  const hasDistractor = selectedCardIds.some((cid) => {
    const card = cardMap.get(cid);
    return (card && card.role === 'distractor') || !usedInAnyValid.has(cid);
  });
  if (hasDistractor) {
    return {
      isCorrect: false,
      matchedAnswerIndex: -1,
      diagnosis: 'CONTAINS_DISTRACTOR',
      feedback: 'Masih ada kartu yang kurang cocok dengan ceritanya.',
    };
  }

  // 2. Cek apakah himpunan kartu sudah benar namun urutannya tertukar
  const sameCardSetWrongOrder = question.validAnswers.some(
    (validSeq) =>
      validSeq.length === selectedCardIds.length &&
      validSeq.every((cid) => selectedSet.has(cid))
  );
  if (sameCardSetWrongOrder) {
    return {
      isCorrect: false,
      matchedAnswerIndex: -1,
      diagnosis: 'WRONG_CARD_ORDER',
      feedback: 'Kartunya sudah pas, tapi urutannya masih tertukar.',
    };
  }

  return {
    isCorrect: false,
    matchedAnswerIndex: -1,
    diagnosis: 'INVALID_STRUCTURE',
    feedback: 'Urutan ceritanya belum sesuai dengan soal.',
  };
}

async function submitAnswer(
  user,
  { questionId, selectedCardIds, durationSeconds = 0, clientAttemptId = null, submittedAt = null }
) {
  if (!questionId || !Array.isArray(selectedCardIds)) {
    throw new AppError('questionId dan selectedCardIds (array) wajib diisi.', 400);
  }

  const enrichedUser = await resolveEnrichedStudent(user);
  if (!enrichedUser) {
    throw new AppError('Pengguna tidak ditemukan.', 404);
  }

  const question = await repository.findQuestionById(questionId);
  if (!question) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }

  const visibleInLevel = await questionService.getVisibleQuestionsForUser(enrichedUser, {
    levelId: question.levelId,
  });
  if (!visibleInLevel.some((q) => q.id === question.id)) {
    throw new AppError('Soal ini tidak tersedia untuk akun Anda.', 403);
  }

  const periodKey = resolveUserPeriodKey(enrichedUser);

  // Idempotensi untuk sinkronisasi offline: jika clientAttemptId sudah pernah masuk, kembalikan hasil tersimpan
  if (clientAttemptId) {
    const existing = await repository.findAttemptByClientId(enrichedUser.id, clientAttemptId, periodKey);
    if (existing) {
      const cardMap = new Map(question.cards.map((c) => [c.id, c.text]));
      const posedStory = existing.selectedCardIds.map((cid) => cardMap.get(cid)).filter(Boolean);
      return {
        attemptId: existing.id,
        clientAttemptId: existing.clientAttemptId,
        duplicateSkipped: true,
        questionId: existing.questionId,
        targetEquation: question.targetEquation,
        selectedCardIds: existing.selectedCardIds,
        posedStory,
        isCorrect: existing.isCorrect,
        diagnosis: existing.isCorrect ? 'CORRECT' : 'SYNCED_PREVIOUSLY',
        feedback: existing.feedback,
        matchedAnswerIndex: existing.matchedAnswerIndex,
        totalValidAnswers: question.validAnswers.length,
        scoreEarned: existing.scoreEarned,
        alreadySolvedBefore: false,
        correctAnswers: formatCorrectAnswers(question),
        explanation: question.explanation || null,
        periodKey,
        submittedAt: existing.submittedAt,
      };
    }
  }

  if (selectedCardIds.length !== question.requiredCards) {
    throw new AppError(
      `Kamu harus memilih tepat ${question.requiredCards} kartu kalimat.`,
      400
    );
  }

  const uniqueSelected = new Set(selectedCardIds);
  if (uniqueSelected.size !== selectedCardIds.length) {
    throw new AppError('Kartu kalimat yang sama tidak boleh dipilih lebih dari satu kali.', 400);
  }

  const validCardIds = new Set(question.cards.map((c) => c.id));
  for (const cid of selectedCardIds) {
    if (!validCardIds.has(cid)) {
      throw new AppError(`Kartu dengan id '${cid}' tidak valid untuk soal ini.`, 400);
    }
  }

  // Pengaman 1 user hanya 1x mengerjakan per soal (pada periode aktif)
  const alreadyAttempted = await repository.findAttemptByUserAndQuestion(
    enrichedUser.id,
    question.id,
    periodKey
  );
  if (alreadyAttempted) {
    throw new AppError(
      'Kamu sudah pernah mengerjakan soal ini. Setiap siswa hanya diperbolehkan mengerjakan 1 kali.',
      409
    );
  }

  const evaluation = evaluateMonsakunAnswer(question, selectedCardIds);
  const scoreEarned = evaluation.isCorrect ? question.points : 0;

  const validTimestamp =
    submittedAt && !Number.isNaN(Date.parse(submittedAt))
      ? new Date(submittedAt).toISOString()
      : new Date().toISOString();

  const attemptPayload = {
    id: `att-${crypto.randomBytes(4).toString('hex')}`,
    ...(clientAttemptId ? { clientAttemptId: String(clientAttemptId) } : {}),
    userId: enrichedUser.id,
    levelId: question.levelId,
    questionId: question.id,
    selectedCardIds,
    isCorrect: evaluation.isCorrect,
    matchedAnswerIndex: evaluation.matchedAnswerIndex,
    scoreEarned,
    durationSeconds: Math.max(0, Number(durationSeconds) || 0),
    periodKey,
    feedback: evaluation.feedback,
    submittedAt: validTimestamp,
    syncedAt: new Date().toISOString(),
  };

  const savedAttempt = await repository.createAttempt(attemptPayload);

  const cardMap = new Map(question.cards.map((c) => [c.id, c.text]));
  const posedStory = selectedCardIds.map((cid) => cardMap.get(cid)).filter(Boolean);

  return {
    attemptId: savedAttempt.id,
    ...(clientAttemptId ? { clientAttemptId: savedAttempt.clientAttemptId || clientAttemptId } : {}),
    duplicateSkipped: false,
    questionId: question.id,
    targetEquation: question.targetEquation,
    selectedCardIds,
    posedStory,
    isCorrect: evaluation.isCorrect,
    diagnosis: evaluation.diagnosis,
    feedback: evaluation.feedback,
    matchedAnswerIndex: evaluation.matchedAnswerIndex,
    totalValidAnswers: question.validAnswers.length,
    scoreEarned,
    alreadySolvedBefore: false,
    // Kunci jawaban hanya dikirim setelah siswa men-submit & mengunci soal ini
    correctAnswers: formatCorrectAnswers(question),
    explanation: question.explanation || null,
    periodKey,
    submittedAt: savedAttempt.submittedAt,
  };
}

async function getStudentHistory(userOrId, { levelId, limit = 50 } = {}) {
  const student = await resolveEnrichedStudent(userOrId);
  if (!student) return [];
  const periodKey = resolveUserPeriodKey(student);

  const list = await repository.listAttempts({ userId: student.id, levelId, periodKey });
  list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  const questions = await repository.listQuestions();
  const qMap = new Map(questions.map((q) => [q.id, q]));

  return list.slice(0, Number(limit) || 50).map((att) => {
    const q = qMap.get(att.questionId);
    return {
      ...att,
      questionTitle: q ? q.title : null,
      targetEquation: q ? q.targetEquation : null,
    };
  });
}

async function getStudentProgress(userOrId) {
  const student = await resolveEnrichedStudent(userOrId);
  const periodKey = resolveUserPeriodKey(student);

  const [userAttempts, allLevels, visibleQuestions] = await Promise.all([
    student ? repository.listAttempts({ userId: student.id, periodKey }) : Promise.resolve([]),
    repository.listLevels(),
    questionService.getVisibleQuestionsForUser(student),
  ]);

  const totalAttempts = userAttempts.length;
  const correctAttempts = userAttempts.filter((a) => a.isCorrect).length;
  const solvedQuestionIds = [
    ...new Set(userAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)),
  ];
  const attemptedQuestionIds = [...new Set(userAttempts.map((a) => a.questionId))];

  const qMap = new Map(visibleQuestions.map((q) => [q.id, q]));
  const totalScore = solvedQuestionIds.reduce((acc, qId) => {
    const q = qMap.get(qId);
    return acc + (q ? q.points : 0);
  }, 0);

  const levels = allLevels
    .slice()
    .sort((a, b) => a.levelNumber - b.levelNumber)
    .map((level) => {
      const levelQuestionIds = visibleQuestions
        .filter((q) => q.levelId === level.id)
        .map((q) => q.id);
      const solvedInLevel = solvedQuestionIds.filter((qId) => levelQuestionIds.includes(qId));
      const attemptedInLevel = attemptedQuestionIds.filter((qId) =>
        levelQuestionIds.includes(qId)
      );

      return {
        levelId: level.id,
        levelNumber: level.levelNumber,
        title: level.title,
        totalQuestions: levelQuestionIds.length,
        attemptedQuestions: attemptedInLevel.length,
        solvedQuestions: solvedInLevel.length,
        completionPercent:
          levelQuestionIds.length > 0
            ? Math.round((attemptedInLevel.length / levelQuestionIds.length) * 100)
            : 0,
      };
    });

  return {
    totalScore,
    totalAttempts,
    correctAttempts,
    accuracyPercent: totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0,
    solvedQuestionsCount: solvedQuestionIds.length,
    attemptedQuestionsCount: attemptedQuestionIds.length,
    totalAvailableQuestions: visibleQuestions.length,
    levels,
    periodKey,
    weeklyCycle: student?.isGeneral ? getWeeklyCycleInfo() : null,
  };
}

module.exports = {
  submitAnswer,
  getStudentHistory,
  getStudentProgress,
};
