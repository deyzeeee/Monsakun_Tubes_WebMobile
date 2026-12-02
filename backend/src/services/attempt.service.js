const crypto = require('crypto');
const { store } = require('../data/store');
const { AppError } = require('../utils/errors');

/**
 * Evaluasi jawaban Monsakun (mendukung >1 jawaban benar / validAnswers)
 * dan menghasilkan feedback diagnostik bila susunan kartu belum tepat.
 */
function evaluateMonsakunAnswer(question, selectedCardIds) {
  // 1. Cek kecocokan persis terhadap semua kemungkinan validAnswers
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
      feedback: 'Hebat! Susunan kartu kalimatmu tepat membentuk soal cerita yang sesuai.',
    };
  }

  // 2. Diagnosis kesalahan ala Monsakun
  const cardMap = new Map(question.cards.map((c) => [c.id, c]));
  const selectedCards = selectedCardIds.map((id) => cardMap.get(id)).filter(Boolean);

  // Cek apakah mengandung kartu pengecoh (distractor)
  const hasDistractor = selectedCards.some((c) => c.role === 'distractor');
  if (hasDistractor) {
    return {
      isCorrect: false,
      matchedAnswerIndex: -1,
      diagnosis: 'CONTAINS_DISTRACTOR',
      feedback:
        'Ada kartu kalimat pengecoh yang tidak sesuai dengan operasi pada persamaan target. Coba ganti kartu tersebut!',
    };
  }

  // Cek apakah kartu pertanyaan tidak berada di slot terakhir
  const lastCard = selectedCards[selectedCards.length - 1];
  const hasQuestionCard = selectedCards.some((c) => c.role === 'question');
  if (!hasQuestionCard) {
    return {
      isCorrect: false,
      matchedAnswerIndex: -1,
      diagnosis: 'MISSING_QUESTION_CARD',
      feedback: 'Soal cerita harus memiliki kartu kalimat pertanyaan (biasanya di urutan terakhir).',
    };
  }
  if (lastCard && lastCard.role !== 'question') {
    return {
      isCorrect: false,
      matchedAnswerIndex: -1,
      diagnosis: 'WRONG_CARD_ORDER',
      feedback:
        'Kartu yang kamu pilih sudah cukup tepat, tetapi letakkan kartu kalimat pertanyaan di urutan paling akhir.',
    };
  }

  return {
    isCorrect: false,
    matchedAnswerIndex: -1,
    diagnosis: 'INVALID_STRUCTURE',
    feedback:
      'Susunan kartu kalimat belum membentuk cerita yang sesuai dengan persamaan target. Periksa kembali alur ceritanya!',
  };
}

function submitAnswer(
  user,
  { questionId, selectedCardIds, durationSeconds = 0, clientAttemptId = null, submittedAt = null }
) {
  if (!questionId || !Array.isArray(selectedCardIds)) {
    throw new AppError('questionId dan selectedCardIds (array) wajib diisi.', 400);
  }

  // Idempotensi untuk sinkronisasi offline: jika clientAttemptId sudah pernah masuk, jangan duplikasi
  if (clientAttemptId) {
    const existing = store.attempts.find(
      (a) => a.userId === user.id && a.clientAttemptId === clientAttemptId
    );
    if (existing) {
      const q = store.questions.find((item) => item.id === existing.questionId);
      const posedStory = q
        ? existing.selectedCardIds
            .map((cid) => q.cards.find((c) => c.id === cid)?.text)
            .filter(Boolean)
        : [];
      return {
        attemptId: existing.id,
        clientAttemptId: existing.clientAttemptId,
        duplicateSkipped: true,
        questionId: existing.questionId,
        targetEquation: q ? q.targetEquation : null,
        selectedCardIds: existing.selectedCardIds,
        posedStory,
        isCorrect: existing.isCorrect,
        diagnosis: existing.isCorrect ? 'CORRECT' : 'SYNCED_PREVIOUSLY',
        feedback: existing.feedback,
        matchedAnswerIndex: existing.matchedAnswerIndex,
        totalValidAnswers: q ? q.validAnswers.length : 0,
        scoreEarned: existing.scoreEarned,
        alreadySolvedBefore: existing.scoreEarned === 0 && existing.isCorrect,
        explanation: existing.isCorrect && q ? q.explanation : null,
        submittedAt: existing.submittedAt,
      };
    }
  }

  const question = store.questions.find((q) => q.id === questionId);
  if (!question) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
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

  const alreadyAttempted = store.attempts.some(
    (a) => a.userId === user.id && a.questionId === question.id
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

  const attempt = {
    id: `att-${crypto.randomBytes(4).toString('hex')}`,
    ...(clientAttemptId ? { clientAttemptId: String(clientAttemptId) } : {}),
    userId: user.id,
    levelId: question.levelId,
    questionId: question.id,
    selectedCardIds,
    isCorrect: evaluation.isCorrect,
    matchedAnswerIndex: evaluation.matchedAnswerIndex,
    scoreEarned,
    durationSeconds: Math.max(0, Number(durationSeconds) || 0),
    feedback: evaluation.feedback,
    submittedAt: validTimestamp,
    syncedAt: new Date().toISOString(),
  };

  store.attempts.push(attempt);
  store.save();

  const posedStory = selectedCardIds
    .map((cid) => question.cards.find((c) => c.id === cid)?.text)
    .filter(Boolean);

  return {
    attemptId: attempt.id,
    ...(clientAttemptId ? { clientAttemptId: attempt.clientAttemptId } : {}),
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
    explanation: evaluation.isCorrect ? question.explanation : null,
    submittedAt: attempt.submittedAt,
  };
}

function getStudentHistory(userId, { levelId, limit = 50 } = {}) {
  let list = store.attempts.filter((a) => a.userId === userId);
  if (levelId) {
    list = list.filter((a) => a.levelId === levelId);
  }

  list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  return list.slice(0, Number(limit) || 50).map((att) => {
    const q = store.questions.find((item) => item.id === att.questionId);
    return {
      ...att,
      questionTitle: q ? q.title : null,
      targetEquation: q ? q.targetEquation : null,
    };
  });
}

function getStudentProgress(userId) {
  const userAttempts = store.attempts.filter((a) => a.userId === userId);
  const totalAttempts = userAttempts.length;
  const correctAttempts = userAttempts.filter((a) => a.isCorrect).length;
  const solvedQuestionIds = [...new Set(userAttempts.filter((a) => a.isCorrect).map((a) => a.questionId))];

  // Hitung total skor berdasarkan soal unik yang berhasil diselesaikan
  const totalScore = solvedQuestionIds.reduce((acc, qId) => {
    const q = store.questions.find((item) => item.id === qId);
    return acc + (q ? q.points : 0);
  }, 0);

  const levels = [...store.levels]
    .sort((a, b) => a.levelNumber - b.levelNumber)
    .map((level) => {
      const levelQuestionIds = store.questions
        .filter((q) => q.levelId === level.id)
        .map((q) => q.id);
      const solvedInLevel = solvedQuestionIds.filter((qId) => levelQuestionIds.includes(qId));

      return {
        levelId: level.id,
        levelNumber: level.levelNumber,
        title: level.title,
        totalQuestions: levelQuestionIds.length,
        solvedQuestions: solvedInLevel.length,
        completionPercent:
          levelQuestionIds.length > 0
            ? Math.round((solvedInLevel.length / levelQuestionIds.length) * 100)
            : 0,
      };
    });

  return {
    totalScore,
    totalAttempts,
    correctAttempts,
    accuracyPercent: totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0,
    solvedQuestionsCount: solvedQuestionIds.length,
    totalAvailableQuestions: store.questions.length,
    levels,
  };
}

module.exports = {
  submitAnswer,
  getStudentHistory,
  getStudentProgress,
};
