import { PRACTICE_LEVELS, PRACTICE_QUESTIONS } from '../data/practiceSeed';
import { safeStorage } from '../utils/storage';

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

const DEFAULT_GUEST_STUDENTS = [
  {
    id: 'sandbox-1',
    name: 'Nadia Putri',
    username: 'nadia4a',
    className: '4A',
    totalScore: 400,
    solvedQuestionsCount: 4,
    totalAttempts: 4,
    accuracyPercent: 100,
    isLocked: true,
  },
  {
    id: 'sandbox-2',
    name: 'Andi Pratama',
    username: 'andi4a',
    className: '4A',
    totalScore: 200,
    solvedQuestionsCount: 2,
    totalAttempts: 3,
    accuracyPercent: 67,
    isLocked: true,
  },
  {
    id: 'sandbox-3',
    name: 'Citra Dewi',
    username: 'citra4b',
    className: '4B',
    totalScore: 300,
    solvedQuestionsCount: 3,
    totalAttempts: 3,
    accuracyPercent: 100,
    isLocked: true,
  },
  {
    id: 'sandbox-4',
    name: 'Dimas Saputra',
    username: 'dimas4b',
    className: '4B',
    totalScore: 0,
    solvedQuestionsCount: 0,
    totalAttempts: 0,
    accuracyPercent: 0,
    isLocked: false,
  },
];

let guestAttempts = [];
let guestQuestions = clone(PRACTICE_QUESTIONS);
let guestStudents = clone(DEFAULT_GUEST_STUDENTS);

export function resetGuestStore() {
  guestAttempts = [];
  guestQuestions = clone(PRACTICE_QUESTIONS);
  guestStudents = clone(DEFAULT_GUEST_STUDENTS);
  safeStorage.remove('monsakun_practice_questions_v2');
  safeStorage.remove('monsakun_practice_students_v2');
}

export function getGuestAttempts() {
  return clone(guestAttempts);
}

export function recordGuestAttempt(attempt) {
  const existing = guestAttempts.find((a) => a.questionId === attempt.questionId);
  if (existing) {
    return clone(existing);
  }
  const saved = clone(attempt);
  guestAttempts.push(saved);
  return clone(saved);
}

export function getGuestQuestions() {
  return clone(guestQuestions);
}

export function setGuestQuestions(nextList) {
  guestQuestions = clone(nextList);
}

export function getGuestStudents() {
  return clone(guestStudents);
}

export function setGuestStudents(nextList) {
  guestStudents = clone(nextList);
}

export function getGuestQuestionsForLevel(levelId) {
  const attemptMap = new Map(guestAttempts.map((a) => [a.questionId, a]));
  return clone(
    guestQuestions
      .filter((q) => q.levelId === levelId)
      .map((q) => {
        const att = attemptMap.get(q.id);
        return {
          ...q,
          isAttempted: Boolean(att),
          isSolved: Boolean(att?.isCorrect),
        };
      })
  );
}

export function getGuestLevelsWithProgress() {
  const levels = PRACTICE_LEVELS.map((lvl) => {
    const qsInLvl = guestQuestions.filter((q) => q.levelId === lvl.id);
    const qIds = new Set(qsInLvl.map((q) => q.id));
    const lvlAttempts = guestAttempts.filter((a) => qIds.has(a.questionId));
    const totalQuestions = qsInLvl.length;
    const attemptedQuestions = lvlAttempts.length;
    const solvedQuestions = lvlAttempts.filter((a) => Boolean(a.isCorrect)).length;
    const completionPercent =
      totalQuestions > 0 ? Math.round((attemptedQuestions / totalQuestions) * 100) : 0;

    return {
      ...clone(lvl),
      totalQuestions,
      progress: {
        totalQuestions,
        attemptedQuestions,
        solvedQuestions,
        completionPercent,
      },
    };
  });

  const totalScore = guestAttempts.reduce((sum, a) => sum + (Number(a.scoreEarned) || 0), 0);
  const attemptedTotal = guestAttempts.length;
  const availableTotal = guestQuestions.length;

  return {
    levels,
    totalScore,
    attemptedTotal,
    availableTotal,
  };
}

export function getGuestTeacherSummary() {
  const totalAttempts = guestStudents.reduce((sum, st) => sum + (Number(st.totalAttempts) || 0), 0);
  const totalSolved = guestStudents.reduce(
    (sum, st) => sum + (Number(st.solvedQuestionsCount) || 0),
    0
  );
  const overallAccuracyPercent =
    totalAttempts > 0 ? Math.round((totalSolved / totalAttempts) * 100) : 0;

  return {
    totalStudents: guestStudents.length,
    totalQuestions: guestQuestions.length,
    totalAttempts,
    overallAccuracyPercent,
  };
}

export function mergeGuestIntoLeaderboard(
  rankings = [],
  user,
  { className = '', levelId = '' } = {}
) {
  if (!user || !user.isGuest || user.role !== 'student') return rankings;
  if (className && String(className).toLowerCase() !== String(user.className || '').toLowerCase()) {
    return rankings;
  }

  const relevantAttempts = levelId
    ? guestAttempts.filter((a) => a.levelId === levelId)
    : guestAttempts;

  const totalAttempts = relevantAttempts.length;
  const solvedQuestions = relevantAttempts.filter((a) => Boolean(a.isCorrect)).length;
  const totalScore = relevantAttempts.reduce((sum, a) => sum + (Number(a.scoreEarned) || 0), 0);
  const accuracyPercent =
    totalAttempts > 0 ? Math.round((solvedQuestions / totalAttempts) * 100) : 0;

  const guestRow = {
    userId: user.id,
    name: user.name,
    username: user.username,
    grade: 4,
    className: user.className || 'Latihan',
    totalScore,
    solvedQuestions,
    totalAttempts,
    accuracyPercent,
    isGuestRow: true,
  };

  const merged = (rankings || []).filter((row) => row.userId !== user.id);
  merged.push(guestRow);
  merged.sort(
    (a, b) =>
      b.totalScore - a.totalScore ||
      b.accuracyPercent - a.accuracyPercent ||
      String(a.name || '').localeCompare(String(b.name || ''))
  );

  return merged.map((row, idx) => ({ ...row, rank: idx + 1 }));
}
