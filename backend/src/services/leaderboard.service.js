const { repository } = require('../data/repository');
const schoolService = require('./school.service');
const { PERMANENT_PERIOD, getWeeklyCycleInfo } = require('../utils/weeklyCycle');

/**
 * Menghitung papan peringkat (Ranking / Leaderboard) siswa dengan isolasi:
 * - Siswa sekolah & guru: default scope 'teacher' (1 guru), opsional 'school' (1 sekolah)
 * - Siswa Umum / publik: khusus ruang Umum pada periode minggu berjalan
 */
async function getLeaderboardWithMeta({
  grade,
  className,
  levelId,
  limit = 20,
  user = null,
  scope = 'teacher',
} = {}) {
  const enrichedUser =
    user && user.isGeneral === undefined ? await schoolService.enrichUser(user) : user;

  let students = [];
  let periodKey = PERMANENT_PERIOD;
  let meta;

  if (enrichedUser && !enrichedUser.isGeneral && enrichedUser.schoolId) {
    const effectiveScope = scope === 'school' ? 'school' : 'teacher';
    const ownerTeacherId =
      enrichedUser.role === 'teacher' ? enrichedUser.id : enrichedUser.teacherId;

    if (effectiveScope === 'teacher' && ownerTeacherId) {
      students = await repository.listUsers({
        role: 'student',
        grade,
        className,
        schoolId: enrichedUser.schoolId,
        teacherId: ownerTeacherId,
      });
    } else {
      students = await repository.listUsers({
        role: 'student',
        grade,
        className,
        schoolId: enrichedUser.schoolId,
      });
    }

    meta = {
      scope: effectiveScope,
      isGeneral: false,
      schoolName: enrichedUser.schoolName || 'Sekolah',
      teacherName:
        effectiveScope === 'teacher'
          ? enrichedUser.role === 'teacher'
            ? enrichedUser.name
            : enrichedUser.teacherName || null
          : null,
      periodKey,
      weeklyCycle: null,
    };
  } else {
    const publicSchool = await repository.getPublicSchool();
    const weeklyCycle = getWeeklyCycleInfo();
    periodKey = weeklyCycle.periodKey;

    students = await repository.listUsers({
      role: 'student',
      grade,
      schoolId: publicSchool.id,
    });

    meta = {
      scope: 'general',
      isGeneral: true,
      schoolName: publicSchool.name || 'Umum',
      teacherName: null,
      periodKey,
      weeklyCycle,
    };
  }

  const [questions, allAttempts] = await Promise.all([
    repository.listQuestions(),
    repository.listAttempts({ levelId, periodKey }),
  ]);

  const questionMap = new Map(questions.map((q) => [q.id, q]));

  const rankings = students.map((student) => {
    const attempts = allAttempts.filter((a) => a.userId === student.id);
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
  return {
    rankings: rankings.slice(0, maxLimit).map((item, idx) => ({
      rank: idx + 1,
      ...item,
    })),
    meta,
  };
}

async function getLeaderboard(opts = {}) {
  const { rankings } = await getLeaderboardWithMeta(opts);
  return rankings;
}

module.exports = { getLeaderboard, getLeaderboardWithMeta };
