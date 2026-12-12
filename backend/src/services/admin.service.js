const { repository } = require('../data/repository');
const { AppError } = require('../utils/errors');
const { register } = require('./auth.service');
const { getStudentHistory, getStudentProgress } = require('./attempt.service');
const { getLeaderboard } = require('./leaderboard.service');

async function getDashboardStats() {
  const [students, teachers, levels, questions, attempts, topStudents] = await Promise.all([
    repository.listUsers({ role: 'student' }),
    repository.listUsers({ role: 'teacher' }),
    repository.listLevels(),
    repository.listQuestions(),
    repository.listAttempts(),
    getLeaderboard({ limit: 5 }),
  ]);

  const totalAttempts = attempts.length;
  const correctAttempts = attempts.filter((a) => a.isCorrect).length;

  const questionsPerLevel = levels
    .slice()
    .sort((a, b) => a.levelNumber - b.levelNumber)
    .map((lvl) => {
      const qCount = questions.filter((q) => q.levelId === lvl.id).length;
      const lvlAttempts = attempts.filter((a) => a.levelId === lvl.id);
      const lvlCorrect = lvlAttempts.filter((a) => a.isCorrect).length;
      return {
        levelId: lvl.id,
        levelNumber: lvl.levelNumber,
        title: lvl.title,
        targetGrade: lvl.targetGrade,
        totalQuestions: qCount,
        totalAttempts: lvlAttempts.length,
        accuracyPercent:
          lvlAttempts.length > 0 ? Math.round((lvlCorrect / lvlAttempts.length) * 100) : 0,
      };
    });

  const studentsByGrade = {
    grade4: students.filter((s) => s.grade === 4).length,
    grade5: students.filter((s) => s.grade === 5).length,
    grade6: students.filter((s) => s.grade === 6).length,
  };

  return {
    databaseMode: repository.getMode(),
    summary: {
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalLevels: levels.length,
      totalQuestions: questions.length,
      totalAttempts,
      overallAccuracyPercent:
        totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0,
    },
    studentsByGrade,
    questionsPerLevel,
    topStudents,
  };
}

async function listStudents({ grade, className } = {}) {
  const [students, questions, allAttempts] = await Promise.all([
    repository.listUsers({ role: 'student', grade, className }),
    repository.listQuestions(),
    repository.listAttempts(),
  ]);

  const qMap = new Map(questions.map((q) => [q.id, q]));

  return students.map((student) => {
    const attempts = allAttempts.filter((a) => a.userId === student.id);
    const totalAttempts = attempts.length;
    const correctAttempts = attempts.filter((a) => a.isCorrect);
    const solvedIds = [...new Set(correctAttempts.map((a) => a.questionId))];
    const totalScore = solvedIds.reduce((sum, qId) => {
      const q = qMap.get(qId);
      return sum + (q ? q.points : 0);
    }, 0);

    return {
      id: student.id,
      name: student.name,
      email: student.email,
      username: student.username,
      grade: student.grade,
      className: student.className,
      createdAt: student.createdAt,
      totalScore,
      solvedQuestionsCount: solvedIds.length,
      totalAttempts,
      isLocked: totalAttempts > 0,
      accuracyPercent:
        totalAttempts > 0 ? Math.round((correctAttempts.length / totalAttempts) * 100) : 0,
    };
  });
}

async function getStudentDetail(studentId) {
  const student = await repository.findUserById(studentId);
  if (!student || student.role !== 'student') {
    throw new AppError(`Siswa dengan id '${studentId}' tidak ditemukan.`, 404);
  }

  const [progress, recentAttempts] = await Promise.all([
    getStudentProgress(student.id),
    getStudentHistory(student.id, { limit: 30 }),
  ]);

  return {
    student: {
      id: student.id,
      name: student.name,
      email: student.email,
      username: student.username,
      grade: student.grade,
      className: student.className,
      createdAt: student.createdAt,
    },
    progress,
    recentAttempts,
  };
}

async function createStudentByTeacher(payload) {
  const { user } = await register({
    ...payload,
    role: 'student',
    password: payload.password || 'password123',
  });
  return user;
}

async function deleteStudent(studentId) {
  const removed = await repository.deleteStudent(studentId);
  if (!removed) {
    throw new AppError(`Siswa dengan id '${studentId}' tidak ditemukan.`, 404);
  }

  return {
    id: removed.id,
    name: removed.name,
    username: removed.username,
  };
}

async function resetStudentAttempts(studentId, { questionId = null, levelId = null } = {}) {
  const student = await repository.findUserById(studentId);
  if (!student || student.role !== 'student') {
    throw new AppError(`Siswa dengan id '${studentId}' tidak ditemukan.`, 404);
  }

  const removedCount = await repository.deleteAttemptsByUser(studentId, { questionId, levelId });

  return {
    studentId: student.id,
    studentName: student.name,
    removedAttempts: removedCount,
  };
}

async function getQuestionAnalytics(questionId) {
  const question = await repository.findQuestionById(questionId);
  if (!question) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }

  const attempts = await repository.listAttempts({ questionId });
  const correctAttempts = attempts.filter((a) => a.isCorrect);

  const answerDistribution = question.validAnswers.map((seq, idx) => ({
    answerIndex: idx,
    sequence: seq,
    timesChosen: correctAttempts.filter((a) => a.matchedAnswerIndex === idx).length,
  }));

  return {
    questionId: question.id,
    title: question.title,
    targetEquation: question.targetEquation,
    totalAttempts: attempts.length,
    correctAttempts: correctAttempts.length,
    accuracyPercent:
      attempts.length > 0 ? Math.round((correctAttempts.length / attempts.length) * 100) : 0,
    answerDistribution,
  };
}

async function resetSeedData() {
  return repository.resetSeed();
}

module.exports = {
  getDashboardStats,
  listStudents,
  getStudentDetail,
  createStudentByTeacher,
  deleteStudent,
  resetStudentAttempts,
  getQuestionAnalytics,
  resetSeedData,
};
