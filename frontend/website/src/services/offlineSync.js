import { api } from './api';
import { safeStorage } from '../utils/storage';
import { sha256Hex } from '../utils/sha256';
import { PRACTICE_LEVELS, PRACTICE_QUESTIONS } from '../data/practiceSeed';

const KEYS = {
  bundle: 'monsakun_offline_bundle_v2',
  bundleUser: 'monsakun_offline_bundle_user_v2',
  queue: 'monsakun_offline_queue_v2',
  leaderboard: 'monsakun_leaderboard_cache_v2',
  practiceQuestions: 'monsakun_practice_questions_v2',
  practiceStudents: 'monsakun_practice_students_v2',
};

export function createClientAttemptId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `att-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getCachedBundle(userId = null) {
  const bundle = safeStorage.getJSON(KEYS.bundle, null);
  if (!bundle) return null;
  if (userId) {
    const owner = safeStorage.get(KEYS.bundleUser);
    if (owner && owner !== userId) {
      return null;
    }
  }
  return bundle;
}

export function clearUserOfflineBundle() {
  safeStorage.remove(KEYS.bundle);
  safeStorage.remove(KEYS.bundleUser);
}

export function getOfflineQueue(userId = null) {
  const queue = safeStorage.getJSON(KEYS.queue, []);
  if (!Array.isArray(queue)) return [];
  if (!userId) return queue;
  return queue.filter((item) => item.userId === userId);
}

export function saveOfflineQueue(queue) {
  safeStorage.setJSON(KEYS.queue, queue);
}

export function queueOfflineAttempt(attempt) {
  const all = getOfflineQueue();
  const exists = all.some(
    (item) => item.userId === attempt.userId && item.questionId === attempt.questionId
  );
  if (exists) {
    return { queued: false, queue: all };
  }
  const updated = [...all, attempt];
  saveOfflineQueue(updated);

  // Tandai soal sudah dikerjakan di bundle lokal agar anti-refresh tetap aktif saat offline
  const bundle = getCachedBundle(attempt.userId);
  if (bundle && Array.isArray(bundle.questions)) {
    bundle.questions = bundle.questions.map((q) =>
      q.id === attempt.questionId
        ? { ...q, isAttempted: true, isSolved: Boolean(attempt.localIsCorrect) }
        : q
    );
    safeStorage.setJSON(KEYS.bundle, bundle);
  }

  return { queued: true, queue: updated };
}

export async function fetchAndCacheBundle(token, userId = null, force = false) {
  const existing = getCachedBundle(userId);
  const etag = !force && existing?.etag ? existing.etag : null;

  const res = await api.getOfflineBundle(token, { grade: 4, etag });
  if (res.notModified && existing) {
    return existing;
  }

  const stored = {
    ...res.data,
    etag: res.etag || (res.data?.version ? `"${res.data.version}"` : null),
    cachedAt: new Date().toISOString(),
  };
  safeStorage.setJSON(KEYS.bundle, stored);
  if (userId) safeStorage.set(KEYS.bundleUser, userId);

  if (stored.leaderboardSnapshot) {
    saveLeaderboardCache({ grade: 4, className: '', levelId: '' }, stored.leaderboardSnapshot, stored.etag);
  }
  return stored;
}

export async function flushOfflineQueue(token, userId) {
  const allQueue = getOfflineQueue();
  const userItems = allQueue.filter((item) => item.userId === userId);
  if (userItems.length === 0) {
    return { synced: 0, remaining: 0 };
  }

  const payloadAttempts = userItems.map((item) => ({
    clientAttemptId: item.clientAttemptId,
    questionId: item.questionId,
    selectedCardIds: item.selectedCardIds,
    durationSeconds: item.durationSeconds || 0,
    submittedAt: item.submittedAt,
  }));

  const res = await api.syncOfflineAttempts(token, {
    grade: 4,
    attempts: payloadAttempts,
  });

  const data = res.data || {};
  const settledIds = new Set(
    (data.results || [])
      .filter((r) => r.status === 'synced' || r.status === 'duplicate_skipped')
      .map((r) => r.clientAttemptId)
  );

  // Hapus item yang sudah sukses sinkron atau sudah pernah ada (409 duplicate)
  const failedPermanent = new Set(
    (data.results || [])
      .filter((r) => r.status === 'failed' && String(r.error || '').includes('1 kali'))
      .map((r) => r.clientAttemptId)
  );

  const remainingAll = allQueue.filter(
    (item) =>
      item.userId !== userId ||
      (!settledIds.has(item.clientAttemptId) && !failedPermanent.has(item.clientAttemptId))
  );
  saveOfflineQueue(remainingAll);

  // Perbarui leaderboard cache jika ada snapshot terbaru
  if (data.leaderboardSnapshot) {
    saveLeaderboardCache(
      { grade: 4, className: '', levelId: '' },
      data.leaderboardSnapshot,
      data.leaderboardSnapshot.version ? `"${data.leaderboardSnapshot.version}"` : null
    );
  }

  // Perbarui progress di bundle lokal
  const bundle = getCachedBundle(userId);
  if (bundle && data.latestProgress) {
    bundle.studentProgress = data.latestProgress;
    safeStorage.setJSON(KEYS.bundle, bundle);
  }

  return {
    synced: data.summary?.syncedCount || 0,
    duplicates: data.summary?.duplicateCount || 0,
    remaining: remainingAll.filter((i) => i.userId === userId).length,
    syncResults: data.results || [],
    latestProgress: data.latestProgress || null,
    leaderboardSnapshot: data.leaderboardSnapshot || null,
  };
}

/**
 * Penilaian lokal 100% offline:
 * - Untuk akun terdaftar: cocokkan SHA-256(`${questionId}:${selectedCardIds.join(',')}`) dengan question.answerHashes
 * - Untuk mode Latihan/Guest: cocokkan langsung dengan practice validAnswers
 */
export function gradeOffline(question, selectedCardIds) {
  if (Array.isArray(question.validAnswers)) {
    const idx = question.validAnswers.findIndex(
      (seq) => seq.length === selectedCardIds.length && seq.every((id, i) => id === selectedCardIds[i])
    );
    const cardMap = new Map((question.cards || []).map((c) => [c.id, c.text]));
    const correctAnswers = question.validAnswers.map((seq) =>
      seq.map((cid) => cardMap.get(cid)).filter(Boolean)
    );
    const isCorrect = idx !== -1;
    return {
      isCorrect,
      matchedAnswerIndex: idx,
      scoreEarned: isCorrect ? question.points || 100 : 0,
      feedback: isCorrect
        ? 'Hebat! Susunan kartu kalimatmu tepat membentuk soal cerita yang sesuai.'
        : 'Susunan kartu belum tepat. Perhatikan kembali alur awal, tengah, dan akhir cerita!',
      correctAnswers,
      explanation: question.explanation || null,
    };
  }

  const candidateHash = sha256Hex(`${question.id}:${selectedCardIds.join(',')}`);
  const hashes = Array.isArray(question.answerHashes) ? question.answerHashes : [];
  const idx = hashes.indexOf(candidateHash);
  const isCorrect = idx !== -1;

  return {
    isCorrect,
    matchedAnswerIndex: idx,
    scoreEarned: isCorrect ? question.points || 100 : 0,
    feedback: isCorrect
      ? 'Hebat! Jawabanmu benar (tersimpan offline, akan disinkronkan saat online).'
      : 'Belum tepat (tersimpan offline). Kunci jawaban lengkap akan terbuka otomatis setelah tersinkronisasi dengan server.',
    correctAnswers: [],
    offlinePendingReveal: !isCorrect,
    explanation: isCorrect ? question.explanation || null : null,
  };
}

function cacheKeyForLeaderboard({ grade = 4, className = '', levelId = '' }) {
  return `${grade || 4}|${className || ''}|${levelId || ''}`;
}

export function getLeaderboardCache(filters) {
  const all = safeStorage.getJSON(KEYS.leaderboard, {});
  return all[cacheKeyForLeaderboard(filters)] || null;
}

export function saveLeaderboardCache(filters, snapshot, etag = null) {
  const all = safeStorage.getJSON(KEYS.leaderboard, {});
  all[cacheKeyForLeaderboard(filters)] = {
    ...snapshot,
    etag: etag || snapshot.etag || null,
    cachedAt: new Date().toISOString(),
  };
  safeStorage.setJSON(KEYS.leaderboard, all);
}

/**
 * Menggabungkan skor antrean offline milik siswa ke snapshot leaderboard cache
 * agar peringkat terasa real-time bahkan ketika offline.
 */
export function mergeOfflineQueueIntoLeaderboard(rankings = [], user) {
  if (!user || user.role !== 'student' || user.isGuest) return rankings;
  const pending = getOfflineQueue(user.id);
  if (pending.length === 0) return rankings;

  const extraScore = pending.reduce((sum, item) => sum + (item.scoreEarned || 0), 0);
  const extraSolved = pending.filter((item) => item.localIsCorrect).length;
  const extraAttempts = pending.length;

  let found = false;
  const updated = rankings.map((row) => {
    if (row.userId !== user.id && row.username !== user.username) return row;
    found = true;
    const totalAttempts = (row.totalAttempts || 0) + extraAttempts;
    const solved = (row.solvedQuestions || 0) + extraSolved;
    return {
      ...row,
      totalScore: (row.totalScore || 0) + extraScore,
      solvedQuestions: solved,
      totalAttempts,
      accuracyPercent: totalAttempts > 0 ? Math.round((solved / totalAttempts) * 100) : 0,
      hasPendingSync: true,
    };
  });

  if (!found) {
    updated.push({
      rank: updated.length + 1,
      userId: user.id,
      name: user.name,
      username: user.username,
      grade: user.grade || 4,
      className: user.className || '4A',
      totalScore: extraScore,
      solvedQuestions: extraSolved,
      totalAttempts: extraAttempts,
      accuracyPercent: extraAttempts > 0 ? Math.round((extraSolved / extraAttempts) * 100) : 0,
      hasPendingSync: true,
    });
  }

  updated.sort((a, b) => b.totalScore - a.totalScore || b.accuracyPercent - a.accuracyPercent);
  return updated.map((row, idx) => ({ ...row, rank: idx + 1 }));
}

// --- Helpers khusus Mode Latihan (Guest / Tanpa Daftar) ---
export function getPracticeLevels(questionsList) {
  const qs = questionsList || getPracticeQuestions();
  return PRACTICE_LEVELS.map((lvl) => ({
    ...lvl,
    totalQuestions: qs.filter((q) => q.levelId === lvl.id).length,
  }));
}

export function getPracticeQuestions() {
  const stored = safeStorage.getJSON(KEYS.practiceQuestions, null);
  if (Array.isArray(stored) && stored.length > 0) return stored;
  return PRACTICE_QUESTIONS;
}

export function savePracticeQuestions(list) {
  safeStorage.setJSON(KEYS.practiceQuestions, list);
}

export function getPracticeStudents() {
  const stored = safeStorage.getJSON(KEYS.practiceStudents, null);
  if (Array.isArray(stored)) return stored;
  return [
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
      totalScore: 100,
      solvedQuestionsCount: 1,
      totalAttempts: 1,
      accuracyPercent: 100,
      isLocked: true,
    },
  ];
}

export function savePracticeStudents(list) {
  safeStorage.setJSON(KEYS.practiceStudents, list);
}
