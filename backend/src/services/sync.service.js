const crypto = require('crypto');
const { store } = require('../data/store');
const { AppError } = require('../utils/errors');
const levelService = require('./level.service');
const attemptService = require('./attempt.service');
const leaderboardService = require('./leaderboard.service');

function computeVersionHash(payload) {
  const digest = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  return `v-${digest.slice(0, 12)}`;
}

/**
 * Hash satu kombinasi jawaban benar agar aplikasi Web/Mobile dapat memverifikasi
 * jawaban siswa secara OFFLINE tanpa menyimpan kunci jawaban mentah (validAnswers).
 * Klien cukup menghitung SHA-256 dari `${questionId}:${selectedCardIds.join(',')}`
 * lalu mencocokkannya dengan array `answerHashes`.
 */
function hashAnswerSequence(questionId, cardIds) {
  return crypto
    .createHash('sha256')
    .update(`${questionId}:${cardIds.join(',')}`)
    .digest('hex');
}

function getLeaderboardSnapshot({ grade, className, levelId, limit = 50 } = {}) {
  const rankings = leaderboardService.getLeaderboard({ grade, className, levelId, limit });
  const version = computeVersionHash(rankings);

  return {
    version,
    snapshotAt: new Date().toISOString(),
    filters: {
      grade: grade !== undefined && grade !== null && grade !== '' ? Number(grade) : null,
      className: className || null,
      levelId: levelId || null,
    },
    total: rankings.length,
    rankings,
  };
}

/**
 * Paket lengkap Offline Bundle dalam 1 kali request hemat kuota:
 * - Daftar level bertingkat
 * - Semua soal + kartu kalimat + answerHashes (untuk grading offline)
 * - Snapshot leaderboard terbaru (agar tetap tampil saat offline)
 * - Progress siswa (bila login)
 */
function getOfflineBundle({ grade = 4, includeAnswerHashes = true, user = null } = {}) {
  const levels = levelService.listLevels({ grade, user });
  const levelIds = new Set(levels.map((l) => l.id));

  const questions = store.questions
    .filter((q) => levelIds.has(q.levelId))
    .sort((a, b) => (a.levelId !== b.levelId ? a.levelId.localeCompare(b.levelId) : a.order - b.order))
    .map((q) => ({
      id: q.id,
      levelId: q.levelId,
      order: q.order,
      grade: q.grade,
      difficulty: q.difficulty || null,
      operationType: q.operationType || null,
      title: q.title,
      instruction: q.instruction,
      targetEquation: q.targetEquation,
      requiredCards: q.requiredCards,
      points: q.points,
      totalValidAnswers: q.validAnswers.length,
      cards: q.cards.map(({ id, text }) => ({ id, text })),
      ...(includeAnswerHashes
        ? {
            answerHashes: q.validAnswers.map((seq) => hashAnswerSequence(q.id, seq)),
            explanation: q.explanation,
          }
        : {}),
    }));

  const leaderboardSnapshot = getLeaderboardSnapshot({ grade, limit: 50 });
  const studentProgress =
    user && user.role === 'student' ? attemptService.getStudentProgress(user.id) : null;

  const contentVersion = computeVersionHash({
    levels: levels.map((l) => ({ id: l.id, title: l.title, totalQuestions: l.totalQuestions })),
    questions: questions.map((q) => ({ id: q.id, targetEquation: q.targetEquation, cards: q.cards })),
    leaderboardVersion: leaderboardSnapshot.version,
    studentScore: studentProgress ? studentProgress.totalScore : null,
  });

  return {
    version: contentVersion,
    generatedAt: new Date().toISOString(),
    offlineGradingFormula: 'SHA-256(`${questionId}:${selectedCardIds.join(",")}`)',
    levels,
    questions,
    leaderboardSnapshot,
    studentProgress,
  };
}

/**
 * Sinkronisasi batch attempt dari antrean offline klien (idempotent via clientAttemptId).
 * Mengembalikan hasil per item + progress terbaru + snapshot leaderboard terbaru dalam 1 round-trip.
 */
function syncBatchAttempts(user, { attempts, grade = 4, className = null } = {}) {
  if (!Array.isArray(attempts) || attempts.length === 0) {
    throw new AppError('Field attempts wajib berupa array tidak kosong.', 400);
  }
  if (attempts.length > 100) {
    throw new AppError('Maksimal 100 attempt per sekali sinkronisasi batch.', 400);
  }

  let syncedCount = 0;
  let duplicateCount = 0;
  let failedCount = 0;

  const results = attempts.map((item, idx) => {
    try {
      const res = attemptService.submitAnswer(user, {
        questionId: item.questionId,
        selectedCardIds: item.selectedCardIds,
        durationSeconds: item.durationSeconds,
        clientAttemptId: item.clientAttemptId || null,
        submittedAt: item.submittedAt || null,
      });

      if (res.duplicateSkipped) {
        duplicateCount += 1;
      } else {
        syncedCount += 1;
      }

      return {
        index: idx,
        clientAttemptId: item.clientAttemptId || null,
        status: res.duplicateSkipped ? 'duplicate_skipped' : 'synced',
        result: res,
      };
    } catch (err) {
      failedCount += 1;
      return {
        index: idx,
        clientAttemptId: item.clientAttemptId || null,
        status: 'failed',
        error: err.message,
      };
    }
  });

  const latestProgress = attemptService.getStudentProgress(user.id);
  const leaderboardSnapshot = getLeaderboardSnapshot({
    grade: grade || user.grade || 4,
    className,
    limit: 50,
  });

  return {
    summary: {
      totalReceived: attempts.length,
      syncedCount,
      duplicateCount,
      failedCount,
    },
    results,
    latestProgress,
    leaderboardSnapshot,
  };
}

module.exports = {
  hashAnswerSequence,
  getLeaderboardSnapshot,
  getOfflineBundle,
  syncBatchAttempts,
};
