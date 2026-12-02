const { store } = require('../data/store');
const { AppError } = require('../utils/errors');
const { registerStudent } = require('./auth.service');
const { getStudentHistory, getStudentProgress } = require('./attempt.service');
const { getLeaderboard } = require('./leaderboard.service');

function getDashboardStats() {
  const students = store.users.filter((u) => u.role === 'student');
  const teachers = store.users.filter((u) => u.role === 'teacher');
  const totalAttempts = store.attempts.length;
  const correctAttempts = store.attempts.filter((a) => a.isCorrect).length;

  const questionsPerLevel = store.levels
    .slice()
    .sort((a, b) => a.levelNumber - b.levelNumber)
    .map((lvl) => {
      const qCount = store.questions.filter((q) => q.levelId === lvl.id).length;
      const lvlAttempts = store.attempts.filter((a) => a.levelId === lvl.id);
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
    summary: {
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalLevels: store.levels.length,
      totalQuestions: store.questions.length,
      totalAttempts,
      overallAccuracyPercent:
        totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0,
    },
    studentsByGrade,
    questionsPerLevel,
    topStudents: getLeaderboard({ limit: 5 }),
  };
}

function listStudents({ grade, className } = {}) {
  let students = store.users.filter((u) => u.role === 'student');
  if (grade !== undefined && grade !== null && grade !== '') {
    students = students.filter((s) => s.grade === Number(grade));
  }
  if (className) {
    students = students.filter((s) => s.className.toLowerCase() === String(className).toLowerCase());
  }

  return students.map((student) => {
    const progress = getStudentProgress(student.id);
    return {
      id: student.id,
      name: student.name,
      email: student.email,
      username: student.username,
      grade: student.grade,
      className: student.className,
      createdAt: student.createdAt,
      totalScore: progress.totalScore,
      solvedQuestionsCount: progress.solvedQuestionsCount,
      totalAttempts: progress.totalAttempts,
      accuracyPercent: progress.accuracyPercent,
    };
  });
}

function getStudentDetail(studentId) {
  const student = store.users.find((u) => u.id === studentId && u.role === 'student');
  if (!student) {
    throw new AppError(`Siswa dengan id '${studentId}' tidak ditemukan.`, 404);
  }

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
    progress: getStudentProgress(student.id),
    recentAttempts: getStudentHistory(student.id, { limit: 30 }),
  };
}

function createStudentByTeacher(payload) {
  const { user } = registerStudent({
    ...payload,
    password: payload.password || 'password123',
  });
  return user;
}

function deleteStudent(studentId) {
  const index = store.users.findIndex((u) => u.id === studentId && u.role === 'student');
  if (index === -1) {
    throw new AppError(`Siswa dengan id '${studentId}' tidak ditemukan.`, 404);
  }

  const [removed] = store.users.splice(index, 1);
  // Bersihkan riwayat pengerjaan siswa terkait
  for (let i = store.attempts.length - 1; i >= 0; i -= 1) {
    if (store.attempts[i].userId === studentId) {
      store.attempts.splice(i, 1);
    }
  }
  store.save();

  return {
    id: removed.id,
    name: removed.name,
    username: removed.username,
  };
}

function getQuestionAnalytics(questionId) {
  const question = store.questions.find((q) => q.id === questionId);
  if (!question) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }

  const attempts = store.attempts.filter((a) => a.questionId === questionId);
  const correctAttempts = attempts.filter((a) => a.isCorrect);

  // Distribusi jawaban benar mana yang paling sering dipakai siswa (multi-answer analytics)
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

function resetStudentAttempts(studentId, { questionId = null, levelId = null } = {}) {
  const student = store.users.find((u) => u.id === studentId && u.role === 'student');
  if (!student) {
    throw new AppError(`Siswa dengan id '${studentId}' tidak ditemukan.`, 404);
  }

  let removedCount = 0;
  for (let i = store.attempts.length - 1; i >= 0; i -= 1) {
    const att = store.attempts[i];
    if (att.userId !== studentId) continue;
    if (questionId && att.questionId !== questionId) continue;
    if (levelId && att.levelId !== levelId) continue;
    store.attempts.splice(i, 1);
    removedCount += 1;
  }
  store.save();

  return {
    studentId: student.id,
    studentName: student.name,
    removedAttempts: removedCount,
  };
}

function resetSeedData() {
  store.reset();
  return {
    users: store.users.length,
    levels: store.levels.length,
    questions: store.questions.length,
    attempts: store.attempts.length,
  };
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
