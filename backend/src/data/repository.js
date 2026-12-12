const config = require('../config/env');
const { getSupabaseClient, isSupabaseConfigured } = require('../config/supabase');
const { store } = require('./store');
const { levelsSeed } = require('./seed/levels.seed');
const { AppError } = require('../utils/errors');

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
    explanation:
      row.penjelasan ||
      `Susunan yang tepat mengikuti urutan cerita matematika untuk ${extractTargetEquation(prompt)}.`,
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
    feedback: row.benar
      ? 'Hebat! Susunan kartu kalimatmu tepat membentuk soal cerita yang sesuai.'
      : 'Susunan kartu kalimat belum tepat. Coba periksa kembali urutan ceritanya!',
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
    return config.storageMode === 'memory' ? 'memory' : 'json';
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

  async listUsers({ role, grade, className } = {}) {
    let list = store.users.slice();
    if (role) list = list.filter((u) => u.role === role);
    if (grade !== undefined && grade !== null && grade !== '') {
      list = list.filter((u) => u.grade === Number(grade));
    }
    if (className) {
      list = list.filter((u) => String(u.className || '').toLowerCase() === String(className).toLowerCase());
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
    return clone(list);
  }

  async findQuestionById(id) {
    const q = store.questions.find((item) => item.id === id);
    return q ? clone(q) : null;
  }

  async createQuestion(q) {
    const item = clone(q);
    store.questions.push(item);
    store.save();
    return clone(item);
  }

  async updateQuestion(id, patch) {
    const idx = store.questions.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    store.questions[idx] = { ...store.questions[idx], ...clone(patch), updatedAt: new Date().toISOString() };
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

  async listAttempts({ userId, levelId, questionId } = {}) {
    let list = store.attempts.slice();
    if (userId) list = list.filter((a) => a.userId === userId);
    if (levelId) list = list.filter((a) => a.levelId === levelId);
    if (questionId) list = list.filter((a) => a.questionId === questionId);
    return clone(list);
  }

  async findAttemptByUserAndQuestion(userId, questionId) {
    const att = store.attempts.find((a) => a.userId === userId && a.questionId === questionId);
    return att ? clone(att) : null;
  }

  async findAttemptByClientId(userId, clientAttemptId) {
    if (!clientAttemptId) return null;
    const att = store.attempts.find(
      (a) => a.userId === userId && a.clientAttemptId === clientAttemptId
    );
    return att ? clone(att) : null;
  }

  async createAttempt(att) {
    const item = clone(att);
    store.attempts.push(item);
    store.save();
    return clone(item);
  }

  async deleteAttemptsByUser(userId, { questionId = null, levelId = null } = {}) {
    let removedCount = 0;
    for (let i = store.attempts.length - 1; i >= 0; i -= 1) {
      const att = store.attempts[i];
      if (att.userId !== userId) continue;
      if (questionId && att.questionId !== questionId) continue;
      if (levelId && att.levelId !== levelId) continue;
      store.attempts.splice(i, 1);
      removedCount += 1;
    }
    store.save();
    return removedCount;
  }

  async resetSeed() {
    const data = store.reset();
    return {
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

  async listUsers({ role, grade, className } = {}) {
    const users = [];
    if (!role || role === 'teacher') {
      const { data, error } = await this.client.from('admin_guru').select('*').order('id', { ascending: true });
      if (error) this._handleError(error);
      for (const row of data || []) users.push(mapSupabaseTeacher(row));
    }
    if (!role || role === 'student') {
      let query = this.client.from('siswa').select('*').order('id', { ascending: true });
      if (grade !== undefined && grade !== null && grade !== '') {
        query = query.eq('kelas', Number(grade));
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
    if (userObj.role === 'teacher') {
      const { data, error } = await this.client
        .from('admin_guru')
        .insert({
          username: userObj.username,
          password: userObj.passwordHash,
          nama_lengkap: userObj.name,
        })
        .select()
        .single();
      if (error) this._handleError(error);
      return mapSupabaseTeacher(data);
    }

    const { data, error } = await this.client
      .from('siswa')
      .insert({
        nama_siswa: userObj.name,
        kelas: Number(userObj.grade) || 4,
        username: userObj.username,
        password_hash: userObj.passwordHash,
        rombel: userObj.className || '4A',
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
    const { data, error } = await this.client
      .from('soal')
      .insert({
        level: lvlNum,
        pertanyaan: q.instruction || q.targetEquation || q.title,
        kartu_kalimat: kartuKalimat,
        kunci_jawaban: q.validAnswers || [],
        poin: Number(q.points) || 100,
        penjelasan: q.explanation || '',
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

  async listAttempts({ userId, levelId, questionId } = {}) {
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
    const { data, error } = await query;
    if (error) this._handleError(error);
    return (data || []).map(mapSupabaseAttempt);
  }

  async findAttemptByUserAndQuestion(userId, questionId) {
    const sId = parseNumericId(userId, 'student-');
    const qId = parseNumericId(questionId, 'q-');
    if (!sId || !qId) return null;
    const { data, error } = await this.client
      .from('riwayat_jawaban')
      .select('*')
      .eq('siswa_id', sId)
      .eq('soal_id', qId)
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseAttempt(data) : null;
  }

  async findAttemptByClientId(userId, clientAttemptId) {
    if (!clientAttemptId) return null;
    const sId = parseNumericId(userId, 'student-');
    if (!sId) return null;
    const { data, error } = await this.client
      .from('riwayat_jawaban')
      .select('*')
      .eq('siswa_id', sId)
      .eq('client_attempt_id', clientAttemptId)
      .maybeSingle();
    if (error) this._handleError(error);
    return data ? mapSupabaseAttempt(data) : null;
  }

  async _syncStudentSummary(siswaDbId) {
    const { data: attempts, error } = await this.client
      .from('riwayat_jawaban')
      .select('benar, skor_didapat, durasi_detik')
      .eq('siswa_id', siswaDbId);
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

    await this._syncStudentSummary(sId);
    return mapSupabaseAttempt(data);
  }

  async deleteAttemptsByUser(userId, { questionId = null, levelId = null } = {}) {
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

    const { data, error } = await query.select();
    if (error) this._handleError(error);
    await this._syncStudentSummary(sId);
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
