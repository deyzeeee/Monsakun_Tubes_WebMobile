const crypto = require('crypto');
const { repository } = require('../data/repository');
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
 */
function hashAnswerSequence(questionId, cardIds) {
  return crypto
    .createHash('sha256')
    .update(`${questionId}:${cardIds.join(',')}`)
    .digest('hex');
}

async function getLeaderboardSnapshot({ grade, className, levelId, limit = 50 } = {}) {
  const rankings = await leaderboardService.getLeaderboard({ grade, className, levelId, limit });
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
 * - Semua soal + kartu kalimat + answerHashes (tanpa membocorkan validAnswers mentah)
 * - Snapshot leaderboard terbaru
 * - Progress siswa + status isAttempted/isSolved (bila login)
 */
async function getOfflineBundle({ grade = 4, includeAnswerHashes = true, user = null } = {}) {
  const [levels, allQuestions, leaderboardSnapshot] = await Promise.all([
    levelService.listLevels({ grade, user }),
    repository.listQuestions(),
    getLeaderboardSnapshot({ grade, limit: 50 }),
  ]);

  const levelIds = new Set(levels.map((l) => l.id));
  const userAttempts =
    user && user.role === 'student' ? await repository.listAttempts({ userId: user.id }) : [];
  const attemptMap = new Map(userAttempts.map((a) => [a.questionId, a]));

  const questions = allQuestions
    .filter((q) => levelIds.has(q.levelId))
    .sort((a, b) => (a.levelId !== b.levelId ? a.levelId.localeCompare(b.levelId) : (a.order || 0) - (b.order || 0)))
    .map((q) => {
      const att = attemptMap.get(q.id);
      return {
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
        ...(user && user.role === 'student'
          ? {
              isAttempted: Boolean(att),
              isSolved: Boolean(att && att.isCorrect),
            }
          : {}),
        ...(includeAnswerHashes
          ? {
              answerHashes: q.validAnswers.map((seq) => hashAnswerSequence(q.id, seq)),
              explanation: q.explanation,
            }
          : {}),
      };
    });

  const studentProgress =
    user && user.role === 'student' ? await attemptService.getStudentProgress(user.id) : null;

  const contentVersion = computeVersionHash({
    levels: levels.map((l) => ({ id: l.id, title: l.title, totalQuestions: l.totalQuestions })),
    questions: questions.map((q) => ({
      id: q.id,
      targetEquation: q.targetEquation,
      cards: q.cards,
      isAttempted: q.isAttempted || false,
    })),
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
 */
async function syncBatchAttempts(user, { attempts, grade = 4, className = null } = {}) {
  if (!Array.isArray(attempts) || attempts.length === 0) {
    throw new AppError('Field attempts wajib berupa array tidak kosong.', 400);
  }
  if (attempts.length > 100) {
    throw new AppError('Maksimal 100 attempt per sekali sinkronisasi batch.', 400);
  }

  let syncedCount = 0;
  let duplicateCount = 0;
  let failedCount = 0;
  const results = [];

  // Proses berurutan agar pengecekan duplikat dan update skor di DB konsisten
  for (let idx = 0; idx < attempts.length; idx += 1) {
    const item = attempts[idx];
    try {
      const res = await attemptService.submitAnswer(user, {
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

      results.push({
        index: idx,
        clientAttemptId: item.clientAttemptId || null,
        status: res.duplicateSkipped ? 'duplicate_skipped' : 'synced',
        result: res,
      });
    } catch (err) {
      failedCount += 1;
      results.push({
        index: idx,
        clientAttemptId: item.clientAttemptId || null,
        status: 'failed',
        error: err.message,
      });
    }
  }

  const [latestProgress, leaderboardSnapshot] = await Promise.all([
    attemptService.getStudentProgress(user.id),
    getLeaderboardSnapshot({
      grade: grade || user.grade || 4,
      className,
      limit: 50,
    }),
  ]);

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
