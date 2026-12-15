const crypto = require('crypto');
const config = require('../config/env');
const { getSupabaseClient, isSupabaseConfigured } = require('../config/supabase');
const { store } = require('./store');
const { levelsSeed } = require('./seed/levels.seed');
const { AppError } = require('../utils/errors');
const { normalizeSchoolCode, PUBLIC_SCHOOL_CODE } = require('../utils/schoolCode');
const { PERMANENT_PERIOD } = require('../utils/weeklyCycle');

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function inferOperationType(prompt = '') {
  const p = String(prompt).toLowerCase();
  if (p.includes('x') && (p.includes('+') || p.includes('-') || p.includes(':'))) return 'campuran';
  if (p.includes('+') && p.includes('-')) return 'campuran';
  if (p.includes('penjumlahan maupun pengurangan') || p.includes('perkalian atau pembagian')) return 'campuran';
  if (p.includes(' x ') || p.includes('perkalian')) return '×';
  if (p.includes(' : ') || p.includes('pembagian')) return '÷';
  if (p.includes(' + ')) return '+';
  if (p.includes(' - ')) return '-';
  return 'campuran';
}

function extractTargetEquation(prompt = '') {
  const m = String(prompt).match(/^([^(]+?)(?:\s*\(|$)/);
  return m ? m[1].trim() : String(prompt).trim();
}

function mapSupabaseSchool(row) {
  return {
    id: `school-${row.id}`,
    dbId: row.id,
    name: row.nama_sekolah,
    code: row.kode_sekolah,
    isPublic: Boolean(row.is_public),
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function mapSupabaseTeacher(row) {
  return {
    id: `teacher-${row.id}`,
    dbId: row.id,
    name: row.nama_lengkap || row.username,
    email: `${row.username}@monsakun.id`,
    username: row.username,
    passwordHash: row.password,
    role: 'teacher',
    grade: null,
    className: 'Wali Kelas 4',
    schoolId: row.sekolah_id ? `school-${row.sekolah_id}` : null,
    teacherId: null,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function mapSupabaseStudent(row) {
  const grade = Number(row.kelas) || 4;
  return {
    id: `student-${row.id}`,
    dbId: row.id,
    name: row.nama_siswa,
    email: `${row.username || `siswa${row.id}`}@siswa.monsakun.id`,
    username: row.username || `siswa_${row.id}`,
    passwordHash: row.password_hash || '',
    role: 'student',
    grade,
    className: row.rombel || `${grade}A`,
    schoolId: row.sekolah_id ? `school-${row.sekolah_id}` : null,
    teacherId: row.guru_id ? `teacher-${row.guru_id}` : null,
    createdAt: row.created_at || row.waktu_selesai || new Date().toISOString(),
  };
}

function mapSupabaseQuestion(row) {
  const lvl = Number(row.level) || 1;
  const diffMap = { 1: 'mudah', 2: 'sedang', 3: 'sulit' };
  const ptsMap = { 1: 100, 2: 150, 3: 200 };
  const validAnswers = Array.isArray(row.kunci_jawaban) ? row.kunci_jawaban : [];
  const usedInValid = new Set(validAnswers.flat());
  const finalCards = new Set(validAnswers.map((seq) => seq[seq.length - 1]));

  const rawCards = Array.isArray(row.kartu_kalimat) ? row.kartu_kalimat : [];
  const cards = rawCards.map((c) => {
    let role = 'distractor';
    if (finalCards.has(c.id)) role = 'conclusion';
    else if (usedInValid.has(c.id)) role = 'story';
    return {
      id: String(c.id),
      text: c.teks || c.text || '',
      role,
    };
  });

  const prompt = row.pertanyaan || '';
  return {
    id: `q-${row.id}`,
    dbId: row.id,
    levelId: `lvl-${lvl}`,
    order: row.id,
    grade: 4,
    difficulty: diffMap[lvl] || 'mudah',
    operationType: inferOperationType(prompt),
    title: `Soal (Level ${lvl})`,
    instruction: prompt,
    targetEquation: extractTargetEquation(prompt),
    requiredCards: 3,
    points: Number(row.poin) || ptsMap[lvl] || 100,
    cards,
    validAnswers,
    explanation: row.penjelasan || '',
    createdByTeacherId: row.created_by_guru_id ? `teacher-${row.created_by_guru_id}` : null,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function mapSupabaseAttempt(row) {
  return {
    id: `att-${row.id}`,
    dbId: row.id,
    userId: `student-${row.siswa_id}`,
    levelId: `lvl-${row.level}`,
    questionId: `q-${row.soal_id}`,
    selectedCardIds: Array.isArray(row.kartu_dipilih) ? row.kartu_dipilih : [],
    isCorrect: Boolean(row.benar),
    matchedAnswerIndex: row.matched_answer_index ?? -1,
    scoreEarned: Number(row.skor_didapat) || 0,
    durationSeconds: Number(row.durasi_detik) || 0,
    clientAttemptId: row.client_attempt_id || undefined,
    periodKey: row.periode_minggu || PERMANENT_PERIOD,
    feedback: row.benar
      ? 'Ceritanya sudah pas!'
      : 'Urutan ceritanya masih belum pas.',
    submittedAt: row.submitted_at || new Date().toISOString(),
  };
}

function parseNumericId(prefixedId, prefix) {
  if (typeof prefixedId === 'number') return prefixedId;
  const s = String(prefixedId || '');
  if (s.startsWith(prefix)) {
    const n = Number(s.slice(prefix.length));
    if (Number.isInteger(n) && n > 0) return n;
  }
  const n = Number(s);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// =========================================================================
// JSON / IN-MEMORY REPOSITORY
// =========================================================================
class JsonRepository {
  getMode() {
    return store.useDisk ? 'json' : 'memory';
  }

  async listSchools() {
    return clone(store.schools);
  }

  async findSchoolById(id) {
    const school = store.schools.find((s) => s.id === id);
    return school ? clone(school) : null;
  }

  async findSchoolByCode(code) {
    const norm = normalizeSchoolCode(code);
    if (!norm) return null;
    const school = store.schools.find((s) => normalizeSchoolCode(s.code) === norm);
    return school ? clone(school) : null;
  }

  async getPublicSchool() {
    let pub = store.schools.find(
      (s) => s.isPublic === true || normalizeSchoolCode(s.code) === PUBLIC_SCHOOL_CODE
    );
    if (!pub) {
      pub = {
        id: 'school-1',
        dbId: 1,
        name: 'Umum',
        code: PUBLIC_SCHOOL_CODE,
        isPublic: true,
        createdAt: new Date().toISOString(),
      };
      store.schools.unshift(pub);
      store.save();
    }
    return clone(pub);
  }

  async createSchool({ name, code, isPublic = false }) {
    const cleanCode = normalizeSchoolCode(code);
    const exists = store.schools.some((s) => normalizeSchoolCode(s.code) === cleanCode);
    if (exists) {
      throw new AppError('Kode sekolah sudah digunakan.', 409);
    }
    const item = {
      id: `school-${crypto.randomBytes(4).toString('hex')}`,
      name: String(name || '').trim(),
      code: cleanCode,
      isPublic: Boolean(isPublic),
      createdAt: new Date().toISOString(),
    };
    store.schools.push(item);
    store.save();
    return clone(item);
  }

  async listTeachersBySchool(schoolId) {
    return store.users
      .filter((u) => u.role === 'teacher' && u.schoolId === schoolId)
      .map((u) => ({
        id: u.id,
        name: u.name,
        username: u.username,
        schoolId: u.schoolId,
      }));
  }

  async findUserById(id) {
    const user = store.users.find((u) => u.id === id);
    return user ? clone(user) : null;
  }

  async findUserByIdentifier(identifier) {
    const loginId = String(identifier || '').trim().toLowerCase();
    const user = store.users.find(
      (u) =>
        (u.email && u.email.toLowerCase() === loginId) ||
        (u.username && u.username.toLowerCase() === loginId)
    );
    return user ? clone(user) : null;
  }

  async listUsers({ role, grade, className, schoolId, teacherId } = {}) {
    let list = store.users.slice();
    if (role) list = list.filter((u) => u.role === role);
    if (grade !== undefined && grade !== null && grade !== '') {
      list = list.filter((u) => u.grade === Number(grade));
    }
    if (className) {
      list = list.filter((u) => String(u.className || '').toLowerCase() === String(className).toLowerCase());
    }
    if (schoolId) {
      list = list.filter((u) => u.schoolId === schoolId);
    }
    if (teacherId) {
      list = list.filter((u) => u.teacherId === teacherId);
    }
    return clone(list);
  }

  async createUser(userObj) {
    const item = clone(userObj);
    store.users.push(item);
    store.save();
    return clone(item);
  }

  async updateUserPassword(id, _role, newHash) {
    const idx = store.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    store.users[idx].passwordHash = newHash;
    store.save();
    return clone(store.users[idx]);
  }

  async deleteStudent(id) {
    const idx = store.users.findIndex((u) => u.id === id && u.role === 'student');
    if (idx === -1) return null;
    const [removed] = store.users.splice(idx, 1);
    for (let i = store.attempts.length - 1; i >= 0; i -= 1) {
      if (store.attempts[i].userId === id) {
        store.attempts.splice(i, 1);
      }
    }
    store.save();
    return clone(removed);
  }

  async listLevels() {
    return clone(store.levels);
  }

  async findLevelById(id) {
    const lvl = store.levels.find((l) => l.id === id);
    return lvl ? clone(lvl) : null;
  }

  async createLevel(lvl) {
    const item = clone(lvl);
    store.levels.push(item);
    store.save();
    return clone(item);
  }

  async updateLevel(id, patch) {
    const idx = store.levels.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    store.levels[idx] = { ...store.levels[idx], ...clone(patch), updatedAt: new Date().toISOString() };
    store.save();
    return clone(store.levels[idx]);
  }

  async deleteLevel(id) {
    const idx = store.levels.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    const [removed] = store.levels.splice(idx, 1);
    store.save();
    return clone(removed);
  }

  async listQuestions({ levelId, grade } = {}) {
    let list = store.questions.slice();
    if (levelId) list = list.filter((q) => q.levelId === levelId);
    if (grade !== undefined && grade !== null && grade !== '') {
      list = list.filter((q) => q.grade === Number(grade));
    }
    return clone(list).map((q) => ({
      ...q,
      createdByTeacherId: q.createdByTeacherId || null,
    }));
  }

  async findQuestionById(id) {
    const q = store.questions.find((item) => item.id === id);
    return q ? { ...clone(q), createdByTeacherId: q.createdByTeacherId || null } : null;
  }

  async createQuestion(q) {
    const item = {
      ...clone(q),
      createdByTeacherId: q.createdByTeacherId || null,
    };
    store.questions.push(item);
    store.save();
    return clone(item);
  }

  async updateQuestion(id, patch) {
    const idx = store.questions.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    store.questions[idx] = {
      ...store.questions[idx],
      ...clone(patch),
      updatedAt: new Date().toISOString(),
    };
    store.save();
    return clone(store.questions[idx]);
  }

  async deleteQuestion(id) {
    const idx = store.questions.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    const [removed] = store.questions.splice(idx, 1);
    store.save();
    return clone(removed);
  }

  async listAttempts({ userId, levelId, questionId, periodKey } = {}) {
    let list = store.attempts.slice();
    if (userId) list = list.filter((a) => a.userId === userId);
    if (levelId) list = list.filter((a) => a.levelId === levelId);
    if (questionId) list = list.filter((a) => a.questionId === questionId);
    if (periodKey) list = list.filter((a) => (a.periodKey || PERMANENT_PERIOD) === periodKey);
    return clone(list).map((a) => ({
      ...a,
      periodKey: a.periodKey || PERMANENT_PERIOD,
    }));
  }

  async findAttemptByUserAndQuestion(userId, questionId, periodKey = PERMANENT_PERIOD) {
    const att = store.attempts.find(
      (a) =>
        a.userId === userId &&
        a.questionId === questionId &&
        (a.periodKey || PERMANENT_PERIOD) === periodKey
    );
    return att ? clone(att) : null;
  }

  async findAttemptByClientId(userId, clientAttemptId, periodKey = null) {
    if (!clientAttemptId) return null;
    const att = store.attempts.find(
      (a) =>
        a.userId === userId &&
        a.clientAttemptId === clientAttemptId &&
        (!periodKey || (a.periodKey || PERMANENT_PERIOD) === periodKey)
    );
    return att ? clone(att) : null;
  }

  async createAttempt(att) {
    const item = {
      ...clone(att),
      periodKey: att.periodKey || PERMANENT_PERIOD,
    };
    store.attempts.push(item);
    store.save();
    return clone(item);
  }

  async deleteAttemptsByUser(userId, { questionId = null, levelId = null, periodKey = null } = {}) {
    let removedCount = 0;
    for (let i = store.attempts.length - 1; i >= 0; i -= 1) {
      const att = store.attempts[i];
      if (att.userId !== userId) continue;
      if (questionId && att.questionId !== questionId) continue;
      if (levelId && att.levelId !== levelId) continue;
      if (periodKey && (att.periodKey || PERMANENT_PERIOD) !== periodKey) continue;
      store.attempts.splice(i, 1);
      removedCount += 1;
    }
    store.save();
    return removedCount;
  }

  async resetSeed() {
    const data = store.reset();
    return {
      schools: data.schools.length,
      users: data.users.length,
      levels: data.levels.length,
      questions: data.questions.length,
      attempts: data.attempts.length,
    };
  }
}

// =========================================================================
// SUPABASE POSTGRESQL REPOSITORY (sesuai database/database_monsakun.sql)
// =========================================================================
class SupabaseRepository {
  constructor() {
    this.client = getSupabaseClient();
    this.customLevels = clone(levelsSeed);
  }

  getMode() {
    return 'supabase';
  }

  _handleError(err, fallbackMsg = 'Kesalahan pada database Supabase.') {
    if (!err) return;
    if (err.code === '23505') {
      throw new AppError('Data duplikat atau aksi sudah pernah dilakukan sebelumnya.', 409);
    }
    throw new AppError(err.message || fallbackMsg, 500);
  }

  async listSchools() {
    const { data, error } = await this.client
      .from('sekolah')
      .select('*')
      .order('id', { ascending: true });
    if (error) this._handleError(error);
    return (data || []).map(mapSupabaseSchool);
  }

  async findSchoolById(id) {
    const dbId = parseNumericId(id, 'school-');
    if (!dbId) return null;
    const { data, error } = await this.client
      .from('sekolah')
      .select('*')
      .eq('id', dbId)
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseSchool(data) : null;
  }

  async findSchoolByCode(code) {
    const norm = normalizeSchoolCode(code);
    if (!norm) return null;
    const { data, error } = await this.client
      .from('sekolah')
      .select('*')
      .eq('kode_sekolah', norm)
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseSchool(data) : null;
  }

  async getPublicSchool() {
    const { data: byFlag, error: fErr } = await this.client
      .from('sekolah')
      .select('*')
      .eq('is_public', true)
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (fErr) this._handleError(fErr);
    if (byFlag) return mapSupabaseSchool(byFlag);

    const { data: byCode, error: cErr } = await this.client
      .from('sekolah')
      .select('*')
      .eq('kode_sekolah', PUBLIC_SCHOOL_CODE)
      .maybeSingle();
    if (cErr) this._handleError(cErr);
    if (byCode) return mapSupabaseSchool(byCode);

    const { data: created, error: insErr } = await this.client
      .from('sekolah')
      .insert({
        nama_sekolah: 'Umum',
        kode_sekolah: PUBLIC_SCHOOL_CODE,
        is_public: true,
      })
      .select()
      .single();
    if (insErr) this._handleError(insErr);
    return mapSupabaseSchool(created);
  }

  async createSchool({ name, code, isPublic = false }) {
    const { data, error } = await this.client
      .from('sekolah')
      .insert({
        nama_sekolah: String(name || '').trim(),
        kode_sekolah: normalizeSchoolCode(code),
        is_public: Boolean(isPublic),
      })
      .select()
      .single();
    if (error) this._handleError(error);
    return mapSupabaseSchool(data);
  }

  async listTeachersBySchool(schoolId) {
    const dbSchoolId = parseNumericId(schoolId, 'school-');
    if (!dbSchoolId) return [];
    const { data, error } = await this.client
      .from('admin_guru')
      .select('id, nama_lengkap, username, sekolah_id')
      .eq('sekolah_id', dbSchoolId)
      .order('id', { ascending: true });
    if (error) this._handleError(error);
    return (data || []).map((row) => ({
      id: `teacher-${row.id}`,
      name: row.nama_lengkap || row.username,
      username: row.username,
      schoolId: row.sekolah_id ? `school-${row.sekolah_id}` : null,
    }));
  }

  async findUserById(id) {
    const strId = String(id || '');
    if (strId.startsWith('teacher-')) {
      const dbId = parseNumericId(strId, 'teacher-');
      if (!dbId) return null;
      const { data, error } = await this.client.from('admin_guru').select('*').eq('id', dbId).maybeSingle();
      if (error) this._handleError(error);
      return data ? mapSupabaseTeacher(data) : null;
    }
    if (strId.startsWith('student-')) {
      const dbId = parseNumericId(strId, 'student-');
      if (!dbId) return null;
      const { data, error } = await this.client.from('siswa').select('*').eq('id', dbId).maybeSingle();
      if (error) this._handleError(error);
      return data ? mapSupabaseStudent(data) : null;
    }
    return null;
  }

  async findUserByIdentifier(identifier) {
    const loginId = String(identifier || '').trim().toLowerCase();
    const cleanUsername = loginId.includes('@') ? loginId.split('@')[0] : loginId;

    const { data: teacher, error: tErr } = await this.client
      .from('admin_guru')
      .select('*')
      .eq('username', cleanUsername)
      .maybeSingle();
    if (tErr) this._handleError(tErr);
    if (teacher) return mapSupabaseTeacher(teacher);

    const { data: student, error: sErr } = await this.client
      .from('siswa')
      .select('*')
      .eq('username', cleanUsername)
      .maybeSingle();
    if (sErr) this._handleError(sErr);
    return student ? mapSupabaseStudent(student) : null;
  }

  async listUsers({ role, grade, className, schoolId, teacherId } = {}) {
    const users = [];
    if ((!role || role === 'teacher') && !teacherId) {
      let query = this.client.from('admin_guru').select('*').order('id', { ascending: true });
      if (schoolId) {
        const dbSchoolId = parseNumericId(schoolId, 'school-');
        if (!dbSchoolId) return [];
        query = query.eq('sekolah_id', dbSchoolId);
      }
      const { data, error } = await query;
      if (error) this._handleError(error);
      for (const row of data || []) users.push(mapSupabaseTeacher(row));
    }
    if (!role || role === 'student') {
      let query = this.client.from('siswa').select('*').order('id', { ascending: true });
      if (grade !== undefined && grade !== null && grade !== '') {
        query = query.eq('kelas', Number(grade));
      }
      if (schoolId) {
        const dbSchoolId = parseNumericId(schoolId, 'school-');
        if (!dbSchoolId) return [];
        query = query.eq('sekolah_id', dbSchoolId);
      }
      if (teacherId) {
        const dbTeacherId = parseNumericId(teacherId, 'teacher-');
        if (!dbTeacherId) return [];
        query = query.eq('guru_id', dbTeacherId);
      }
      const { data, error } = await query;
      if (error) this._handleError(error);
      for (const row of data || []) {
        const mapped = mapSupabaseStudent(row);
        if (className && mapped.className.toLowerCase() !== String(className).toLowerCase()) continue;
        users.push(mapped);
      }
    }
    return users;
  }

  async createUser(userObj) {
    const dbSchoolId = userObj.schoolId ? parseNumericId(userObj.schoolId, 'school-') : null;
    if (userObj.role === 'teacher') {
      const { data, error } = await this.client
        .from('admin_guru')
        .insert({
          username: userObj.username,
          password: userObj.passwordHash,
          nama_lengkap: userObj.name,
          sekolah_id: dbSchoolId,
        })
        .select()
        .single();
      if (error) this._handleError(error);
      return mapSupabaseTeacher(data);
    }

    const dbTeacherId = userObj.teacherId ? parseNumericId(userObj.teacherId, 'teacher-') : null;
    const { data, error } = await this.client
      .from('siswa')
      .insert({
        nama_siswa: userObj.name,
        kelas: Number(userObj.grade) || 4,
        username: userObj.username,
        password_hash: userObj.passwordHash,
        rombel: userObj.className || '4A',
        sekolah_id: dbSchoolId,
        guru_id: dbTeacherId,
        skor: 0,
        jumlah_benar: 0,
        total_dikerjakan: 0,
        durasi_detik: 0,
        terkunci: false,
      })
      .select()
      .single();
    if (error) this._handleError(error);
    return mapSupabaseStudent(data);
  }

  async updateUserPassword(id, role, newHash) {
    if (role === 'teacher') {
      const dbId = parseNumericId(id, 'teacher-');
      if (!dbId) return null;
      const { data, error } = await this.client
        .from('admin_guru')
        .update({ password: newHash })
        .eq('id', dbId)
        .select()
        .maybeSingle();
      if (error) this._handleError(error);
      return data ? mapSupabaseTeacher(data) : null;
    }

    const dbId = parseNumericId(id, 'student-');
    if (!dbId) return null;
    const { data, error } = await this.client
      .from('siswa')
      .update({ password_hash: newHash })
      .eq('id', dbId)
      .select()
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseStudent(data) : null;
  }

  async deleteStudent(id) {
    const dbId = parseNumericId(id, 'student-');
    if (!dbId) return null;
    const { data, error } = await this.client
      .from('siswa')
      .delete()
      .eq('id', dbId)
      .select()
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseStudent(data) : null;
  }

  async listLevels() {
    return clone(this.customLevels);
  }

  async findLevelById(id) {
    const lvl = this.customLevels.find((l) => l.id === id);
    return lvl ? clone(lvl) : null;
  }

  async createLevel(lvl) {
    const item = clone(lvl);
    this.customLevels.push(item);
    return clone(item);
  }

  async updateLevel(id, patch) {
    const idx = this.customLevels.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    this.customLevels[idx] = { ...this.customLevels[idx], ...clone(patch), updatedAt: new Date().toISOString() };
    return clone(this.customLevels[idx]);
  }

  async deleteLevel(id) {
    const idx = this.customLevels.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    const [removed] = this.customLevels.splice(idx, 1);
    return clone(removed);
  }

  async listQuestions({ levelId } = {}) {
    let query = this.client.from('soal').select('*').order('id', { ascending: true });
    if (levelId) {
      const lvlNum = parseNumericId(levelId, 'lvl-');
      if (lvlNum) query = query.eq('level', lvlNum);
    }
    const { data, error } = await query;
    if (error) this._handleError(error);
    const mapped = (data || []).map(mapSupabaseQuestion);

    // Hitung order lokal per level (1..N)
    const counters = {};
    for (const q of mapped) {
      counters[q.levelId] = (counters[q.levelId] || 0) + 1;
      q.order = counters[q.levelId];
    }
    return mapped;
  }

  async findQuestionById(id) {
    const dbId = parseNumericId(id, 'q-');
    if (!dbId) return null;
    const { data, error } = await this.client.from('soal').select('*').eq('id', dbId).maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseQuestion(data) : null;
  }

  async createQuestion(q) {
    const lvlNum = parseNumericId(q.levelId, 'lvl-') || 1;
    const kartuKalimat = (q.cards || []).map((c) => ({ id: c.id, teks: c.text }));
    const createdByGuruId = q.createdByTeacherId
      ? parseNumericId(q.createdByTeacherId, 'teacher-')
      : null;

    const { data, error } = await this.client
      .from('soal')
      .insert({
        level: lvlNum,
        pertanyaan: q.instruction || q.targetEquation || q.title,
        kartu_kalimat: kartuKalimat,
        kunci_jawaban: q.validAnswers || [],
        poin: Number(q.points) || 100,
        penjelasan: q.explanation || '',
        created_by_guru_id: createdByGuruId,
      })
      .select()
      .single();
    if (error) this._handleError(error);
    return mapSupabaseQuestion(data);
  }

  async updateQuestion(id, patch) {
    const dbId = parseNumericId(id, 'q-');
    if (!dbId) return null;
    const updates = {};
    if (patch.levelId !== undefined) updates.level = parseNumericId(patch.levelId, 'lvl-') || 1;
    if (patch.instruction !== undefined || patch.targetEquation !== undefined) {
      updates.pertanyaan = patch.instruction || patch.targetEquation;
    }
    if (patch.cards !== undefined) {
      updates.kartu_kalimat = patch.cards.map((c) => ({ id: c.id, teks: c.text }));
    }
    if (patch.validAnswers !== undefined) updates.kunci_jawaban = patch.validAnswers;
    if (patch.points !== undefined) updates.poin = Number(patch.points);
    if (patch.explanation !== undefined) updates.penjelasan = patch.explanation;

    const { data, error } = await this.client
      .from('soal')
      .update(updates)
      .eq('id', dbId)
      .select()
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseQuestion(data) : null;
  }

  async deleteQuestion(id) {
    const dbId = parseNumericId(id, 'q-');
    if (!dbId) return null;
    const { data, error } = await this.client.from('soal').delete().eq('id', dbId).select().maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseQuestion(data) : null;
  }

  async listAttempts({ userId, levelId, questionId, periodKey } = {}) {
    let query = this.client.from('riwayat_jawaban').select('*').order('submitted_at', { ascending: false });
    if (userId) {
      const sId = parseNumericId(userId, 'student-');
      if (!sId) return [];
      query = query.eq('siswa_id', sId);
    }
    if (levelId) {
      const lvl = parseNumericId(levelId, 'lvl-');
      if (lvl) query = query.eq('level', lvl);
    }
    if (questionId) {
      const qId = parseNumericId(questionId, 'q-');
      if (!qId) return [];
      query = query.eq('soal_id', qId);
    }
    if (periodKey) {
      query = query.eq('periode_minggu', periodKey);
    }
    const { data, error } = await query;
    if (error) this._handleError(error);
    return (data || []).map(mapSupabaseAttempt);
  }

  async findAttemptByUserAndQuestion(userId, questionId, periodKey = PERMANENT_PERIOD) {
    const sId = parseNumericId(userId, 'student-');
    const qId = parseNumericId(questionId, 'q-');
    if (!sId || !qId) return null;
    const { data, error } = await this.client
      .from('riwayat_jawaban')
      .select('*')
      .eq('siswa_id', sId)
      .eq('soal_id', qId)
      .eq('periode_minggu', periodKey)
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseAttempt(data) : null;
  }

  async findAttemptByClientId(userId, clientAttemptId, periodKey = null) {
    if (!clientAttemptId) return null;
    const sId = parseNumericId(userId, 'student-');
    if (!sId) return null;
    let query = this.client
      .from('riwayat_jawaban')
      .select('*')
      .eq('siswa_id', sId)
      .eq('client_attempt_id', clientAttemptId);
    if (periodKey) {
      query = query.eq('periode_minggu', periodKey);
    }
    const { data, error } = await query.maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseAttempt(data) : null;
  }

  async _syncStudentSummary(siswaDbId, periodKey = PERMANENT_PERIOD) {
    const { data: attempts, error } = await this.client
      .from('riwayat_jawaban')
      .select('benar, skor_didapat, durasi_detik')
      .eq('siswa_id', siswaDbId)
      .eq('periode_minggu', periodKey);
    if (error) return;

    const rows = attempts || [];
    const totalAttempted = rows.length;
    const correctCount = rows.filter((r) => r.benar).length;
    const totalScore = rows.reduce((sum, r) => sum + (Number(r.skor_didapat) || 0), 0);
    const totalDuration = rows.reduce((sum, r) => sum + (Number(r.durasi_detik) || 0), 0);

    await this.client
      .from('siswa')
      .update({
        skor: totalScore,
        jumlah_benar: correctCount,
        total_dikerjakan: totalAttempted,
        durasi_detik: totalDuration,
        terkunci: totalAttempted > 0,
        waktu_selesai: new Date().toISOString(),
      })
      .eq('id', siswaDbId);
  }

  async createAttempt(att) {
    const sId = parseNumericId(att.userId, 'student-');
    const qId = parseNumericId(att.questionId, 'q-');
    const lvl = parseNumericId(att.levelId, 'lvl-') || 1;
    const periodKey = att.periodKey || PERMANENT_PERIOD;
    if (!sId || !qId) {
      throw new AppError('Hanya akun siswa terdaftar yang dapat menyimpan jawaban ke Supabase.', 400);
    }

    const { data, error } = await this.client
      .from('riwayat_jawaban')
      .insert({
        siswa_id: sId,
        soal_id: qId,
        level: lvl,
        kartu_dipilih: att.selectedCardIds || [],
        benar: Boolean(att.isCorrect),
        matched_answer_index: att.matchedAnswerIndex ?? -1,
        skor_didapat: Number(att.scoreEarned) || 0,
        durasi_detik: Number(att.durationSeconds) || 0,
        client_attempt_id: att.clientAttemptId || null,
        periode_minggu: periodKey,
        submitted_at: att.submittedAt || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(
          'Kamu sudah pernah mengerjakan soal ini. Setiap siswa hanya diperbolehkan mengerjakan 1 kali.',
          409
        );
      }
      this._handleError(error);
    }

    await this._syncStudentSummary(sId, periodKey);
    return mapSupabaseAttempt(data);
  }

  async deleteAttemptsByUser(userId, { questionId = null, levelId = null, periodKey = null } = {}) {
    const sId = parseNumericId(userId, 'student-');
    if (!sId) return 0;

    let query = this.client.from('riwayat_jawaban').delete().eq('siswa_id', sId);
    if (questionId) {
      const qId = parseNumericId(questionId, 'q-');
      if (qId) query = query.eq('soal_id', qId);
    }
    if (levelId) {
      const lvl = parseNumericId(levelId, 'lvl-');
      if (lvl) query = query.eq('level', lvl);
    }
    if (periodKey) {
      query = query.eq('periode_minggu', periodKey);
    }

    const { data, error } = await query.select();
    if (error) this._handleError(error);
    await this._syncStudentSummary(sId, periodKey || PERMANENT_PERIOD);
    return (data || []).length;
  }

  async resetSeed() {
    throw new AppError(
      'Reset seed otomatis dinonaktifkan pada mode Supabase agar data kelas tidak terhapus tidak sengaja. Gunakan SQL Editor Supabase jika ingin mereset database.',
      400
    );
  }
}

function resolveRepository() {
  if (config.storageMode === 'supabase') {
    if (!isSupabaseConfigured()) {
      throw new Error('STORAGE_MODE=supabase tetapi SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diisi!');
    }
    return new SupabaseRepository();
  }

  if (config.storageMode === 'auto' && isSupabaseConfigured()) {
    return new SupabaseRepository();
  }

  return new JsonRepository();
}

const repository = resolveRepository();

module.exports = { repository };
