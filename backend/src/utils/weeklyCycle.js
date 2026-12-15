const crypto = require('crypto');

const PERMANENT_PERIOD = 'PERMANENT';
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const ONE_WEEK_MS = 7 * ONE_DAY_MS;

function getWeeklyCycleInfo(now = new Date()) {
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  const safeNowMs = Number.isFinite(nowMs) ? nowMs : Date.now();
  const wibWall = new Date(safeNowMs + WIB_OFFSET_MS);

  const dayOfWeek = wibWall.getUTCDay(); // 0 = Min, 1 = Sen, ..., 6 = Sab
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const wibMondayMidnightMs = Date.UTC(
    wibWall.getUTCFullYear(),
    wibWall.getUTCMonth(),
    wibWall.getUTCDate() - daysSinceMonday,
    0,
    0,
    0,
    0
  );

  const weekStartMs = wibMondayMidnightMs - WIB_OFFSET_MS;
  const nextResetMs = weekStartMs + ONE_WEEK_MS;

  // ISO-8601 week key dihitung dari hari Kamis pada minggu WIB berjalan
  const thursday = new Date(wibMondayMidnightMs + 3 * ONE_DAY_MS);
  const isoYear = thursday.getUTCFullYear();
  const jan1Ms = Date.UTC(isoYear, 0, 1);
  const dayIndex = Math.floor((thursday.getTime() - jan1Ms) / ONE_DAY_MS);
  const isoWeek = Math.floor(dayIndex / 7) + 1;

  const periodKey = `${isoYear}-W${String(isoWeek).padStart(2, '0')}`;

  return {
    periodKey,
    weekStartAt: new Date(weekStartMs).toISOString(),
    nextResetAt: new Date(nextResetMs).toISOString(),
    timezone: 'Asia/Jakarta',
    resetScheduleLabel: 'Setiap Senin pukul 00:00 WIB',
  };
}

function getPreviousWeeklyCycleInfo(now = new Date()) {
  const current = getWeeklyCycleInfo(now);
  return getWeeklyCycleInfo(new Date(Date.parse(current.weekStartAt) - 1000));
}

function resolveUserPeriodKey(user, now = new Date()) {
  if (user && user.role === 'student' && user.isGeneral) {
    return getWeeklyCycleInfo(now).periodKey;
  }
  return PERMANENT_PERIOD;
}

function scoreHash(seed, questionId) {
  return crypto.createHash('sha256').update(`${seed}:${questionId}`).digest('hex');
}

function sortByDeterministicHash(questions, seed) {
  return questions
    .slice()
    .sort((a, b) => {
      const ha = scoreHash(seed, a.id);
      const hb = scoreHash(seed, b.id);
      if (ha !== hb) return ha.localeCompare(hb);
      return String(a.id).localeCompare(String(b.id));
    });
}

function selectWeeklyQuestionsForLevel(
  levelQuestions = [],
  periodKey,
  previousPeriodKey = null,
  maxPerLevel = 10
) {
  if (!Array.isArray(levelQuestions) || levelQuestions.length === 0) {
    return [];
  }

  const limit = Math.max(1, Number(maxPerLevel) || 10);
  if (levelQuestions.length <= limit) {
    return sortByDeterministicHash(levelQuestions, periodKey).map((q, idx) => ({
      ...q,
      order: idx + 1,
    }));
  }

  let picked;
  if (previousPeriodKey) {
    const prevIds = new Set(
      sortByDeterministicHash(levelQuestions, previousPeriodKey)
        .slice(0, limit)
        .map((q) => q.id)
    );
    const fresh = sortByDeterministicHash(
      levelQuestions.filter((q) => !prevIds.has(q.id)),
      periodKey
    );
    const repeated = sortByDeterministicHash(
      levelQuestions.filter((q) => prevIds.has(q.id)),
      periodKey
    );
    picked = [...fresh, ...repeated].slice(0, limit);
  } else {
    picked = sortByDeterministicHash(levelQuestions, periodKey).slice(0, limit);
  }

  return sortByDeterministicHash(picked, `${periodKey}:display`).map((q, idx) => ({
    ...q,
    order: idx + 1,
  }));
}

module.exports = {
  PERMANENT_PERIOD,
  WIB_OFFSET_MS,
  getWeeklyCycleInfo,
  getPreviousWeeklyCycleInfo,
  resolveUserPeriodKey,
  selectWeeklyQuestionsForLevel,
};
