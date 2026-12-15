const { repository } = require('../data/repository');
const { AppError } = require('../utils/errors');
const { register } = require('./auth.service');
const { getStudentHistory, getStudentProgress } = require('./attempt.service');
const { getLeaderboard } = require('./leaderboard.service');
const questionService = require('./question.service');
const { PERMANENT_PERIOD } = require('../utils/weeklyCycle');

async function assertTeacherOwnsStudent(teacher, studentId) {
  const student = await repository.findUserById(studentId);
  if (!student || student.role !== 'student') {
    throw new AppError(`Siswa dengan id '${studentId}' tidak ditemukan.`, 404);
  }
  if (!student.teacherId || student.teacherId !== teacher.id) {
    throw new AppError('Anda tidak memiliki akses ke data siswa guru lain.', 403);
  }
  return student;
}

async function getDashboardStats(teacher) {
  const [students, teachersInSchool, levels, questions, rawAttempts, topStudents] = await Promise.all([
    repository.listUsers({ role: 'student', schoolId: teacher.schoolId, teacherId: teacher.id }),
    repository.listUsers({ role: 'teacher', schoolId: teacher.schoolId }),
    repository.listLevels(),
    questionService.getVisibleQuestionsForUser(teacher),
    repository.listAttempts({ periodKey: PERMANENT_PERIOD }),
    getLeaderboard({ limit: 5, user: teacher, scope: 'teacher' }),
  ]);

  const studentIds = new Set(students.map((s) => s.id));
  const attempts = rawAttempts.filter((a) => studentIds.has(a.userId));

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
    school: {
      id: teacher.schoolId,
      name: teacher.schoolName,
      code: teacher.schoolCode,
    },
    summary: {
      totalStudents: students.length,
      totalTeachers: teachersInSchool.length,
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

async function listStudents(teacher, { grade, className } = {}) {
  const [students, questions, rawAttempts] = await Promise.all([
    repository.listUsers({
      role: 'student',
      grade,
      className,
      schoolId: teacher.schoolId,
      teacherId: teacher.id,
    }),
    questionService.getVisibleQuestionsForUser(teacher),
    repository.listAttempts({ periodKey: PERMANENT_PERIOD }),
  ]);

  const qMap = new Map(questions.map((q) => [q.id, q]));

  return students.map((student) => {
    const attempts = rawAttempts.filter((a) => a.userId === student.id);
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
      schoolId: student.schoolId,
      teacherId: student.teacherId,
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

async function getStudentDetail(teacher, studentId) {
  const student = await assertTeacherOwnsStudent(teacher, studentId);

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
      schoolId: student.schoolId,
      teacherId: student.teacherId,
      createdAt: student.createdAt,
    },
    progress,
    recentAttempts,
  };
}

async function createStudentByTeacher(teacher, payload) {
  const { user } = await register({
    ...payload,
    role: 'student',
    password: payload.password || 'password123',
    _overrideSchoolId: teacher.schoolId,
    _overrideTeacherId: teacher.id,
  });
  return user;
}

async function deleteStudent(teacher, studentId) {
  await assertTeacherOwnsStudent(teacher, studentId);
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

async function resetStudentAttempts(teacher, studentId, { questionId = null, levelId = null } = {}) {
  const student = await assertTeacherOwnsStudent(teacher, studentId);

  const removedCount = await repository.deleteAttemptsByUser(studentId, {
    questionId,
    levelId,
    periodKey: PERMANENT_PERIOD,
  });

  return {
    studentId: student.id,
    studentName: student.name,
    removedAttempts: removedCount,
  };
}

async function getQuestionAnalytics(teacher, questionId) {
  const question = await repository.findQuestionById(questionId);
  if (!question) {
    throw new AppError(`Soal dengan id '${questionId}' tidak ditemukan.`, 404);
  }
  if (question.createdByTeacherId && question.createdByTeacherId !== teacher.id) {
    throw new AppError('Anda tidak memiliki akses ke statistik soal milik guru lain.', 403);
  }

  const [students, rawAttempts] = await Promise.all([
    repository.listUsers({ role: 'student', schoolId: teacher.schoolId, teacherId: teacher.id }),
    repository.listAttempts({ questionId, periodKey: PERMANENT_PERIOD }),
  ]);

  const studentIds = new Set(students.map((s) => s.id));
  const attempts = rawAttempts.filter((a) => studentIds.has(a.userId));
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
