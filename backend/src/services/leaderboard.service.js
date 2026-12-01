const { store } = require('../data/store');

/**
 * Menghitung papan peringkat (Ranking / Leaderboard) siswa.
 * Mendukung filter: grade (4/5/6), className (mis. '4A'), levelId (mis. 'lvl-1'), limit.
 */
function getLeaderboard({ grade, className, levelId, limit = 20 } = {}) {
  let students = store.users.filter((u) => u.role === 'student');

  if (grade !== undefined && grade !== null && grade !== '') {
    students = students.filter((s) => s.grade === Number(grade));
  }
  if (className) {
    students = students.filter((s) => s.className.toLowerCase() === String(className).toLowerCase());
  }

  const questionMap = new Map(store.questions.map((q) => [q.id, q]));

  const rankings = students.map((student) => {
    let attempts = store.attempts.filter((a) => a.userId === student.id);
    if (levelId) {
      attempts = attempts.filter((a) => a.levelId === levelId);
    }

    const totalAttempts = attempts.length;
    const correctAttempts = attempts.filter((a) => a.isCorrect);
    const uniqueSolvedIds = [...new Set(correctAttempts.map((a) => a.questionId))];

    const totalScore = uniqueSolvedIds.reduce((sum, qId) => {
      const q = questionMap.get(qId);
      return sum + (q ? q.points : 0);
    }, 0);

    const avgDurationSeconds =
      correctAttempts.length > 0
        ? Math.round(
            correctAttempts.reduce((sum, a) => sum + (a.durationSeconds || 0), 0) /
              correctAttempts.length
          )
        : 0;

    return {
      userId: student.id,
      name: student.name,
      username: student.username,
      grade: student.grade,
      className: student.className,
      totalScore,
      solvedQuestions: uniqueSolvedIds.length,
      totalAttempts,
      accuracyPercent:
        totalAttempts > 0 ? Math.round((correctAttempts.length / totalAttempts) * 100) : 0,
      avgDurationSeconds,
    };
  });

  // Urutkan: skor tertinggi -> akurasi tertinggi -> waktu pengerjaan tercepat -> nama
  rankings.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.accuracyPercent !== a.accuracyPercent) return b.accuracyPercent - a.accuracyPercent;
    if (a.avgDurationSeconds !== b.avgDurationSeconds) {
      if (a.avgDurationSeconds === 0) return 1;
      if (b.avgDurationSeconds === 0) return -1;
      return a.avgDurationSeconds - b.avgDurationSeconds;
    }
    return a.name.localeCompare(b.name);
  });

  const maxLimit = Math.max(1, Number(limit) || 20);
  return rankings.slice(0, maxLimit).map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }));
}

module.exports = { getLeaderboard };
