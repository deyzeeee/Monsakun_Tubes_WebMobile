const crypto = require('crypto');
const { repository } = require('../data/repository');
const { AppError } = require('../utils/errors');
const levelService = require('./level.service');
const questionService = require('./question.service');
const attemptService = require('./attempt.service');
const leaderboardService = require('./leaderboard.service');
const { getWeeklyCycleInfo, resolveUserPeriodKey } = require('../utils/weeklyCycle');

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

async function getLeaderboardSnapshot({
  grade,
  className,
  levelId,
  limit = 50,
  user = null,
  scope = 'teacher',
} = {}) {
  const { rankings, meta } = await leaderboardService.getLeaderboardWithMeta({
    grade,
    className,
    levelId,
    limit,
    user,
    scope,
  });

  const version = computeVersionHash({
    scope: meta.scope,
    periodKey: meta.periodKey,
    schoolName: meta.schoolName,
    rankings,
  });

  return {
    version,
    snapshotAt: new Date().toISOString(),
    scope: meta.scope,
    isGeneral: meta.isGeneral,
    schoolName: meta.schoolName,
    teacherName: meta.teacherName,
    periodKey: meta.periodKey,
    weeklyCycle: meta.weeklyCycle,
    filters: {
      grade: grade !== undefined && grade !== null && grade !== '' ? Number(grade) : null,
      className: className || null,
      levelId: levelId || null,
      scope: meta.scope,
    },
    total: rankings.length,
    rankings,
  };
}

/**
 * Paket lengkap Offline Bundle dalam 1 kali request hemat kuota:
 * - Daftar level bertingkat
 * - Soal yang terlihat bagi user + kartu kalimat + answerHashes
 * - Snapshot leaderboard terbaru (terisolasi sesuai sekolah/guru atau Umum)
 * - Progress siswa + status isAttempted/isSolved (pada periode aktif)
 */
async function getOfflineBundle({ grade = 4, includeAnswerHashes = true, user = null } = {}) {
  const periodKey = resolveUserPeriodKey(user);
  const weeklyCycle = user && user.isGeneral ? getWeeklyCycleInfo() : null;

  const [levels, visibleQuestions, leaderboardSnapshot] = await Promise.all([
    levelService.listLevels({ grade, user }),
    questionService.getVisibleQuestionsForUser(user, { grade }),
    getLeaderboardSnapshot({ grade, limit: 50, user, scope: 'teacher' }),
  ]);

  const levelIds = new Set(levels.map((l) => l.id));
  const userAttempts =
    user && user.role === 'student'
      ? await repository.listAttempts({ userId: user.id, periodKey })
      : [];
  const attemptMap = new Map(userAttempts.map((a) => [a.questionId, a]));

  const questions = visibleQuestions
    .filter((q) => levelIds.has(q.levelId))
    .sort((a, b) =>
      a.levelId !== b.levelId ? a.levelId.localeCompare(b.levelId) : (a.order || 0) - (b.order || 0)
    )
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
    user && user.role === 'student' ? await attemptService.getStudentProgress(user) : null;

  const contentVersion = computeVersionHash({
    periodKey,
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
    periodKey,
    weeklyCycle,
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
    attemptService.getStudentProgress(user),
    getLeaderboardSnapshot({
      grade: grade || user.grade || 4,
      className,
      limit: 50,
      user,
      scope: 'teacher',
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
