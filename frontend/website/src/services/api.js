const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, isNetworkError = false, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body = null, token = null, etag = null, timeoutMs = 8000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = {};
  if (body !== null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (etag) headers['If-None-Match'] = etag;

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (res.status === 304) {
      return { notModified: true, etag: res.headers.get('ETag') || etag, data: null };
    }

    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      throw new ApiError(
        (payload && payload.message) || `Permintaan gagal (kode ${res.status}).`,
        { status: res.status, isNetworkError: false, details: payload && payload.data }
      );
    }

    return {
      notModified: false,
      etag: res.headers.get('ETag') || null,
      message: payload?.message || '',
      data: payload?.data ?? payload,
    };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const isAbort = err && err.name === 'AbortError';
    throw new ApiError(
      isAbort
        ? 'Koneksi ke server terlalu lama.'
        : 'Tidak terhubung ke server.',
      { status: 0, isNetworkError: true }
    );
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  health: () => request('/health', { timeoutMs: 4000 }),

  // Auth & Schools
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),
  lookupSchool: (code) =>
    request(`/schools/lookup?code=${encodeURIComponent(String(code || '').trim())}`),

  // Student & Public Curriculum
  getLevels: (token, grade = 4) => request(`/levels?grade=${grade}`, { token }),
  getQuestions: (token, { levelId, grade = 4 } = {}) => {
    const params = new URLSearchParams();
    if (levelId) params.set('levelId', levelId);
    if (grade) params.set('grade', String(grade));
    return request(`/questions?${params.toString()}`, { token });
  },
  submitAttempt: (token, payload) =>
    request('/attempts', { method: 'POST', token, body: payload }),
  getProgress: (token) => request('/attempts/progress', { token }),
  getHistory: (token, levelId = '') =>
    request(`/attempts/history${levelId ? `?levelId=${encodeURIComponent(levelId)}` : ''}`, { token }),

  // Leaderboard & Offline-First Sync
  getLeaderboard: ({
    token = null,
    grade = 4,
    className = '',
    levelId = '',
    scope = 'teacher',
    limit = 50,
    etag = null,
  } = {}) => {
    const params = new URLSearchParams({ grade: String(grade), limit: String(limit) });
    if (className) params.set('className', className);
    if (levelId) params.set('levelId', levelId);
    if (scope) params.set('scope', scope);
    return request(`/leaderboard?${params.toString()}`, { token, etag });
  },
  getOfflineBundle: (token, { grade = 4, etag = null } = {}) =>
    request(`/sync/bundle?grade=${grade}`, { token, etag }),
  syncOfflineAttempts: (token, payload) =>
    request('/sync/attempts', { method: 'POST', token, body: payload, timeoutMs: 12000 }),

  // Admin Guru
  getAdminDashboard: (token) => request('/admin/dashboard', { token }),
  getAdminStudents: (token, { grade = 4, className = '' } = {}) => {
    const params = new URLSearchParams();
    if (grade) params.set('grade', String(grade));
    if (className) params.set('className', className);
    return request(`/admin/students?${params.toString()}`, { token });
  },
  createAdminStudent: (token, payload) =>
    request('/admin/students', { method: 'POST', token, body: payload }),
  resetStudentAttempts: (token, studentId, { questionId = '', levelId = '' } = {}) => {
    const params = new URLSearchParams();
    if (questionId) params.set('questionId', questionId);
    if (levelId) params.set('levelId', levelId);
    const qs = params.toString();
    return request(`/admin/students/${studentId}/attempts${qs ? `?${qs}` : ''}`, {
      method: 'DELETE',
      token,
    });
  },
  deleteAdminStudent: (token, studentId) =>
    request(`/admin/students/${studentId}`, { method: 'DELETE', token }),
  createQuestion: (token, payload) =>
    request('/questions', { method: 'POST', token, body: payload }),
  updateQuestion: (token, questionId, payload) =>
    request(`/questions/${questionId}`, { method: 'PUT', token, body: payload }),
  deleteQuestion: (token, questionId) =>
    request(`/questions/${questionId}`, { method: 'DELETE', token }),
  getQuestionStats: (token, questionId) =>
    request(`/admin/questions/${questionId}/stats`, { token }),
};
