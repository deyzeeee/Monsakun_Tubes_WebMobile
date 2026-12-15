/**
 * Automated end-to-end smoke test untuk Monsakun API v2.0.0:
 * - Health, security headers & CORS (termasuk ETag)
 * - Scrypt auth: Login guru_sd (monsakun123), login siswa, register siswa & teacher invite guard (403 jika salah)
 * - 30 soal tersinkronisasi dari database/soal_rows.csv (10 soal/level) + multi-jawaban Level 3
 * - Validasi jawaban, diagnosis kesalahan, dan reveal `correctAnswers` setelah submit
 * - Pengaman 1 user hanya 1x mengerjakan per soal (409 Conflict) + reset oleh guru
 * - Offline-First Sync: /sync/bundle + ETag 304 + verifikasi SHA-256 answerHashes lokal
 * - Offline Batch Sync: /sync/attempts idempotent (anti-duplikat) + snapshot leaderboard
 * - Admin Guru CRUD soal & proteksi role (403 untuk siswa)
 * - Multi-sekolah: auto-generate NAMASEKOLAH_MONSAKUN25, lookup kode privat, & join sekolah
 * - Isolasi ketat per guru (guru_id), kepemilikan soal (created_by_guru_id), & leaderboard scoped
 * - Siswa Umum: pool gabungan + rotasi soal max 10/level & reset Senin 00:00 WIB
 */
process.env.NODE_ENV = 'test';
process.env.STORAGE_MODE = 'memory';

const assert = require('assert');
const crypto = require('crypto');
const http = require('http');
const app = require('../src/app');
const { buildSchoolCode } = require('../src/utils/schoolCode');
const {
  getWeeklyCycleInfo,
  selectWeeklyQuestionsForLevel,
} = require('../src/utils/weeklyCycle');

function request(port, method, path, { body, token, extraHeaders = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json', ...extraHeaders };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);

    const req = http.request({ hostname: '127.0.0.1', port, method, path, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: raw ? JSON.parse(raw) : null,
        });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    // 1. Health, Security Headers & CORS
    const health = await request(port, 'GET', '/api/v1/health');
    assert.strictEqual(health.statusCode, 200);
    assert.strictEqual(health.body.status, 'success');
    assert.strictEqual(health.body.data.version, '2.0.0');
    assert.strictEqual(health.body.data.databaseMode, 'memory');
    assert.strictEqual(health.headers['access-control-allow-origin'], '*');
    assert.strictEqual(health.headers['x-content-type-options'], 'nosniff');
    assert.strictEqual(health.headers['x-frame-options'], 'DENY');
    assert.strictEqual(health.headers['x-powered-by'], undefined);

    // 2. Login Siswa & Guru (termasuk guru_sd dari admin_guru_rows.csv)
    const studentLogin = await request(port, 'POST', '/api/v1/auth/login', {
      body: { identifier: 'andi4a', password: 'password123' },
    });
    assert.strictEqual(studentLogin.statusCode, 200);
    const studentToken = studentLogin.body.data.token;
    assert.strictEqual(studentLogin.body.data.user.isGeneral, false);
    assert.strictEqual(studentLogin.body.data.user.schoolCode, 'SDNUJICOBA_MONSAKUN25');
    assert.strictEqual(studentLogin.body.data.user.teacherId, 'teacher-1');

    const teacherLogin = await request(port, 'POST', '/api/v1/auth/login', {
      body: { identifier: 'guru_sd', password: 'monsakun123' },
    });
    assert.strictEqual(teacherLogin.statusCode, 200);
    const teacherToken = teacherLogin.body.data.token;

    const teacher2Login = await request(port, 'POST', '/api/v1/auth/login', {
      body: { identifier: 'guru_siti', password: 'password123' },
    });
    assert.strictEqual(teacher2Login.statusCode, 200);
    const teacher2Token = teacher2Login.body.data.token;

    const student2Login = await request(port, 'POST', '/api/v1/auth/login', {
      body: { identifier: 'citra4b', password: 'password123' },
    });
    assert.strictEqual(student2Login.statusCode, 200);
    const student2Token = student2Login.body.data.token;

    // 3. Register guard: siswa umum boleh, guru dengan kode salah harus 403
    const badTeacherReg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Guru Palsu',
        username: 'gurupalsu',
        password: 'password123',
        role: 'teacher',
        schoolMode: 'create_school',
        schoolName: 'SDN Palsu',
        inviteCode: 'SALAH',
      },
    });
    assert.strictEqual(badTeacherReg.statusCode, 403);

    const newStudentReg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Bima Sakti',
        username: 'bima_umum',
        password: 'password123',
        role: 'student',
        schoolMode: 'general',
      },
    });
    assert.strictEqual(newStudentReg.statusCode, 201);
    assert.strictEqual(newStudentReg.body.data.user.isGeneral, true);
    assert.strictEqual(newStudentReg.body.data.user.schoolCode, 'UMUM');
    assert.strictEqual(newStudentReg.body.data.user.className, 'Umum');
    assert.strictEqual(newStudentReg.body.data.user.teacherId, null);
    const generalStudentToken = newStudentReg.body.data.token;

    // 4. Cek 3 level fokus Kelas 4 SD & 30 soal dari database/soal_rows.csv
    const levelsRes = await request(port, 'GET', '/api/v1/levels?grade=4', { token: studentToken });
    assert.strictEqual(levelsRes.statusCode, 200);
    assert.strictEqual(levelsRes.body.data.total, 3);
    assert.strictEqual(levelsRes.body.data.weeklyCycle, null);
    for (const lvl of levelsRes.body.data.levels) {
      assert.strictEqual(lvl.targetGrade, 4);
      assert.strictEqual(lvl.totalQuestions, 10, `Level ${lvl.id} harus punya 10 soal`);
    }

    const allQ = await request(port, 'GET', '/api/v1/questions?grade=4', { token: studentToken });
    assert.strictEqual(allQ.body.data.total, 30);

    // 5. Siswa tidak boleh melihat validAnswers sebelum submit, guru boleh melihat
    const qStudent = await request(port, 'GET', '/api/v1/questions/q-21', { token: studentToken });
    assert.strictEqual(qStudent.body.data.validAnswers, undefined);
    assert.strictEqual(qStudent.body.data.totalValidAnswers, 2);

    const qTeacher = await request(port, 'GET', '/api/v1/questions/q-21', { token: teacherToken });
    assert.ok(Array.isArray(qTeacher.body.data.validAnswers));
    assert.strictEqual(qTeacher.body.data.validAnswers.length, 2);
    assert.strictEqual(qTeacher.body.data.isSystemDefault, true);
    assert.strictEqual(qTeacher.body.data.canManage, false);

    // 6. Submit jawaban + reveal `correctAnswers` setelah submit
    const submitWrong = await request(port, 'POST', '/api/v1/attempts', {
      token: studentToken,
      body: { questionId: 'q-2', selectedCardIds: ['A', 'D', 'C'], durationSeconds: 14 },
    });
    assert.strictEqual(submitWrong.statusCode, 201);
    assert.strictEqual(submitWrong.body.data.isCorrect, false);
    assert.strictEqual(submitWrong.body.data.diagnosis, 'CONTAINS_DISTRACTOR');
    assert.ok(Array.isArray(submitWrong.body.data.correctAnswers));
    assert.strictEqual(submitWrong.body.data.correctAnswers[0].length, 3);

    // 7. Pengaman 1 user 1x attempt (409 Conflict) + Teacher reset unlock
    const retryBlocked = await request(port, 'POST', '/api/v1/attempts', {
      token: studentToken,
      body: { questionId: 'q-2', selectedCardIds: ['A', 'B', 'C'], durationSeconds: 10 },
    });
    assert.strictEqual(retryBlocked.statusCode, 409);

    const teacherReset = await request(
      port,
      'DELETE',
      '/api/v1/admin/students/student-2/attempts?questionId=q-2',
      { token: teacherToken }
    );
    assert.strictEqual(teacherReset.statusCode, 200);
    assert.strictEqual(teacherReset.body.data.removedAttempts, 1);

    const afterReset = await request(port, 'POST', '/api/v1/attempts', {
      token: studentToken,
      body: { questionId: 'q-2', selectedCardIds: ['A', 'B', 'C'], durationSeconds: 11 },
    });
    assert.strictEqual(afterReset.statusCode, 201);
    assert.strictEqual(afterReset.body.data.isCorrect, true);

    // 8. Offline Bundle + ETag 304 + Verifikasi SHA-256 answerHashes lokal + Idempotent Batch Sync
    const bundle = await request(port, 'GET', '/api/v1/sync/bundle?grade=4', { token: studentToken });
    assert.strictEqual(bundle.statusCode, 200);
    assert.strictEqual(bundle.body.data.questions.length, 30);
    assert.ok(bundle.headers.etag);

    // Cek answerHashes untuk q-21 (multi-jawaban: ["A","B","C"] dan ["B","A","C"])
    const q21 = bundle.body.data.questions.find((q) => q.id === 'q-21');
    const localHash = crypto.createHash('sha256').update('q-21:B,A,C').digest('hex');
    assert.ok(q21.answerHashes.includes(localHash), 'Hash lokal q-21:B,A,C harus valid');

    const bundle304 = await request(port, 'GET', '/api/v1/sync/bundle?grade=4', {
      token: studentToken,
      extraHeaders: { 'If-None-Match': bundle.headers.etag },
    });
    assert.strictEqual(bundle304.statusCode, 304);

    const offlineQueue = [
      {
        clientAttemptId: 'offline-uuid-101',
        questionId: 'q-21',
        selectedCardIds: ['B', 'A', 'C'],
        durationSeconds: 16,
        submittedAt: '2026-12-10T10:00:00.000Z',
      },
      {
        clientAttemptId: 'offline-uuid-102',
        questionId: 'q-22',
        selectedCardIds: ['A', 'E', 'C'],
        durationSeconds: 20,
        submittedAt: '2026-12-10T10:01:00.000Z',
      },
    ];

    const sync1 = await request(port, 'POST', '/api/v1/sync/attempts', {
      token: studentToken,
      body: { grade: 4, attempts: offlineQueue },
    });
    assert.strictEqual(sync1.statusCode, 200);
    assert.strictEqual(sync1.body.data.summary.syncedCount, 2);
    assert.ok(sync1.body.data.results[0].result.correctAnswers.length >= 1);

    const sync2 = await request(port, 'POST', '/api/v1/sync/attempts', {
      token: studentToken,
      body: { grade: 4, attempts: offlineQueue },
    });
    assert.strictEqual(sync2.statusCode, 200);
    assert.strictEqual(sync2.body.data.summary.syncedCount, 0);
    assert.strictEqual(sync2.body.data.summary.duplicateCount, 2);

    // 9. Leaderboard + ETag 304 + Admin CRUD soal
    const lb = await request(port, 'GET', '/api/v1/leaderboard?grade=4');
    assert.strictEqual(lb.statusCode, 200);
    assert.ok(lb.body.data.rankings.length > 0);
    const lb304 = await request(port, 'GET', '/api/v1/leaderboard?grade=4', {
      extraHeaders: { 'If-None-Match': lb.headers.etag },
    });
    assert.strictEqual(lb304.statusCode, 304);

    const forbidden = await request(port, 'GET', '/api/v1/admin/dashboard', { token: studentToken });
    assert.strictEqual(forbidden.statusCode, 403);

    const dash = await request(port, 'GET', '/api/v1/admin/dashboard', { token: teacherToken });
    assert.strictEqual(dash.statusCode, 200);
    assert.strictEqual(dash.body.data.summary.totalQuestions, 30);
    assert.strictEqual(dash.body.data.school.code, 'SDNUJICOBA_MONSAKUN25');

    const createdQ = await request(port, 'POST', '/api/v1/questions', {
      token: teacherToken,
      body: {
        levelId: 'lvl-1',
        instruction: '4 + 6 = ? (Tes CRUD)',
        targetEquation: '4 + 6 = ?',
        cards: [
          { id: 'A', text: 'Ada 4 apel.' },
          { id: 'B', text: 'Ada 6 jeruk.' },
          { id: 'C', text: 'Total ada 10 buah.' },
          { id: 'D', text: 'Sisa 2 buah.' },
          { id: 'E', text: 'Ada 4 mangga.' },
          { id: 'F', text: 'Total ada 12 buah.' },
        ],
        validAnswers: [
          ['A', 'B', 'C'],
          ['B', 'A', 'C'],
        ],
      },
    });
    assert.strictEqual(createdQ.statusCode, 201);
    assert.strictEqual(createdQ.body.data.canManage, true);
    const delQ = await request(port, 'DELETE', `/api/v1/questions/${createdQ.body.data.id}`, {
      token: teacherToken,
    });
    assert.strictEqual(delQ.statusCode, 200);

    // 10. Multi-Sekolah: Auto-generate NAMASEKOLAH_MONSAKUN25, collision handling, join, & lookup privat
    assert.strictEqual(buildSchoolCode('SDN Sukamaju 1'), 'SDNSUKAMAJU1_MONSAKUN25');
    assert.strictEqual(buildSchoolCode('SDN Harapan Bangsa', 2), 'SDNHARAPANBANGSA2_MONSAKUN25');

    const harapanT1Reg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Pak Budi Harapan',
        username: 'guru_harapan1',
        password: 'password123',
        role: 'teacher',
        schoolMode: 'create_school',
        schoolName: 'SDN Harapan Bangsa',
        inviteCode: 'GURU-MONSAKUN-2026',
      },
    });
    assert.strictEqual(harapanT1Reg.statusCode, 201);
    assert.strictEqual(harapanT1Reg.body.data.user.schoolCode, 'SDNHARAPANBANGSA_MONSAKUN25');
    assert.strictEqual(harapanT1Reg.body.data.user.isGeneral, false);
    const harapanT1Id = harapanT1Reg.body.data.user.id;
    const harapanT1Token = harapanT1Reg.body.data.token;

    // Collision handling: nama sekolah sama harus menghasilkan akhiran 2
    const duplicateSchoolReg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Bu Rina Cabang',
        username: 'guru_harapan_dup',
        password: 'password123',
        role: 'teacher',
        schoolMode: 'create_school',
        schoolName: 'SDN Harapan Bangsa',
        inviteCode: 'GURU-MONSAKUN-2026',
      },
    });
    assert.strictEqual(duplicateSchoolReg.statusCode, 201);
    assert.strictEqual(duplicateSchoolReg.body.data.user.schoolCode, 'SDNHARAPANBANGSA2_MONSAKUN25');

    // Guru kedua bergabung ke sekolah SDN Harapan Bangsa yang sama
    const harapanT2Reg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Ibu Dewi Harapan',
        username: 'guru_harapan2',
        password: 'password123',
        role: 'teacher',
        schoolMode: 'join_school',
        schoolCode: 'SDNHARAPANBANGSA_MONSAKUN25',
        inviteCode: 'GURU-MONSAKUN-2026',
      },
    });
    assert.strictEqual(harapanT2Reg.statusCode, 201);
    assert.strictEqual(harapanT2Reg.body.data.user.schoolId, harapanT1Reg.body.data.user.schoolId);

    // Lookup kode sekolah privat
    const lookupOk = await request(
      port,
      'GET',
      '/api/v1/schools/lookup?code=sdnharapanbangsa_monsakun25'
    );
    assert.strictEqual(lookupOk.statusCode, 200);
    assert.strictEqual(lookupOk.body.data.school.code, 'SDNHARAPANBANGSA_MONSAKUN25');
    assert.strictEqual(lookupOk.body.data.teachers.length, 2);

    const lookupUmum = await request(port, 'GET', '/api/v1/schools/lookup?code=UMUM');
    assert.strictEqual(lookupUmum.statusCode, 404);

    const lookupBad = await request(port, 'GET', '/api/v1/schools/lookup?code=TIDAKADA_MONSAKUN25');
    assert.strictEqual(lookupBad.statusCode, 404);

    // 11. Siswa daftar pakai kode sekolah + pilihan guru (validasi mismatch)
    const wrongTeacherStudentReg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Sari Mismatch',
        username: 'sari_mismatch',
        password: 'password123',
        role: 'student',
        schoolMode: 'school',
        schoolCode: 'SDNHARAPANBANGSA_MONSAKUN25',
        teacherId: 'teacher-1',
        className: '4A',
      },
    });
    assert.strictEqual(wrongTeacherStudentReg.statusCode, 400);

    const harapanStudentReg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Sari Harapan',
        username: 'sari_harapan',
        password: 'password123',
        role: 'student',
        schoolMode: 'school',
        schoolCode: 'SDNHARAPANBANGSA_MONSAKUN25',
        teacherId: harapanT1Id,
        className: '4A',
      },
    });
    assert.strictEqual(harapanStudentReg.statusCode, 201);
    assert.strictEqual(harapanStudentReg.body.data.user.teacherId, harapanT1Id);
    assert.strictEqual(harapanStudentReg.body.data.user.schoolId, harapanT1Reg.body.data.user.schoolId);
    assert.strictEqual(harapanStudentReg.body.data.user.isGeneral, false);
    const harapanStudentId = harapanStudentReg.body.data.user.id;
    const harapanStudentToken = harapanStudentReg.body.data.token;

    // 12. Isolasi ketat per guru (guru_id)
    // guru_sd (teacher-1) tidak boleh melihat/reset/hapus siswa milik guru_siti (teacher-2, student-5) di sekolah yang sama
    const t1ViewT2Student = await request(port, 'GET', '/api/v1/admin/students/student-5', {
      token: teacherToken,
    });
    assert.strictEqual(t1ViewT2Student.statusCode, 403);

    const t1ResetT2Student = await request(
      port,
      'DELETE',
      '/api/v1/admin/students/student-5/attempts',
      { token: teacherToken }
    );
    assert.strictEqual(t1ResetT2Student.statusCode, 403);

    const t1DeleteT2Student = await request(port, 'DELETE', '/api/v1/admin/students/student-5', {
      token: teacherToken,
    });
    assert.strictEqual(t1DeleteT2Student.statusCode, 403);

    // guru_sd juga tidak boleh mengakses siswa sekolah lain
    const t1ViewOtherSchool = await request(
      port,
      'GET',
      `/api/v1/admin/students/${harapanStudentId}`,
      { token: teacherToken }
    );
    assert.strictEqual(t1ViewOtherSchool.statusCode, 403);

    // Daftar siswa guru_sd hanya berisi siswa teacher-1 (tidak termasuk citra4b, sari_harapan, budi_umum, bima_umum)
    const t1StudentsRes = await request(port, 'GET', '/api/v1/admin/students?grade=4', {
      token: teacherToken,
    });
    assert.strictEqual(t1StudentsRes.statusCode, 200);
    const t1Usernames = new Set(t1StudentsRes.body.data.students.map((s) => s.username));
    assert.ok(t1Usernames.has('andi4a'));
    assert.ok(!t1Usernames.has('citra4b'));
    assert.ok(!t1Usernames.has('sari_harapan'));
    assert.ok(!t1Usernames.has('budi_umum'));
    assert.ok(!t1Usernames.has('bima_umum'));

    // Guru menambah siswa lewat dashboard -> otomatis mewarisi sekolah_id & guru_id guru tersebut
    const teacherAddStudent = await request(port, 'POST', '/api/v1/admin/students', {
      token: harapanT1Token,
      body: { name: 'Doni Harapan', username: 'doni_harapan', className: '4B' },
    });
    assert.strictEqual(teacherAddStudent.statusCode, 201);
    assert.strictEqual(teacherAddStudent.body.data.teacherId, harapanT1Id);
    assert.strictEqual(teacherAddStudent.body.data.schoolId, harapanT1Reg.body.data.user.schoolId);

    // 13. Bank Soal Bersama: kepemilikan soal, visibilitas per guru/murid, & rotasi mingguan Umum
    const customHarapanQ = await request(port, 'POST', '/api/v1/questions', {
      token: harapanT1Token,
      body: {
        levelId: 'lvl-1',
        instruction: '3 + 6 = ? (Soal Pak Budi Harapan)',
        targetEquation: '3 + 6 = ?',
        cards: [
          { id: 'A', text: 'Ada 3 bola merah.' },
          { id: 'B', text: 'Ada 6 bola biru.' },
          { id: 'C', text: 'Total bola ada 9 buah.' },
          { id: 'D', text: 'Sisa bola ada 3 buah.' },
          { id: 'E', text: 'Ada 2 bola hilang.' },
          { id: 'F', text: 'Total bola ada 10 buah.' },
        ],
        validAnswers: [
          ['A', 'B', 'C'],
          ['B', 'A', 'C'],
        ],
      },
    });
    assert.strictEqual(customHarapanQ.statusCode, 201);
    const customQId = customHarapanQ.body.data.id;

    // Guru pembuat & muridnya melihat 31 soal; guru lain & muridnya tetap 30 soal
    const harapanTeacherQs = await request(port, 'GET', '/api/v1/questions?grade=4', {
      token: harapanT1Token,
    });
    assert.strictEqual(harapanTeacherQs.body.data.total, 31);

    const harapanStudentQs = await request(port, 'GET', '/api/v1/questions?grade=4', {
      token: harapanStudentToken,
    });
    assert.strictEqual(harapanStudentQs.body.data.total, 31);
    assert.ok(harapanStudentQs.body.data.questions.some((q) => q.id === customQId));

    const t2Qs = await request(port, 'GET', '/api/v1/questions?grade=4', { token: teacher2Token });
    assert.strictEqual(t2Qs.body.data.total, 30);

    const s2Qs = await request(port, 'GET', '/api/v1/questions?grade=4', { token: student2Token });
    assert.strictEqual(s2Qs.body.data.total, 30);
    assert.ok(!s2Qs.body.data.questions.some((q) => q.id === customQId));

    // Siswa sekolah lain tidak boleh men-submit soal buatan guru lain
    const crossSchoolSubmit = await request(port, 'POST', '/api/v1/attempts', {
      token: student2Token,
      body: { questionId: customQId, selectedCardIds: ['A', 'B', 'C'], durationSeconds: 10 },
    });
    assert.strictEqual(crossSchoolSubmit.statusCode, 403);

    // Guru lain tidak boleh edit/hapus soal buatan guru lain; siapapun tidak boleh edit/hapus soal bawaan q-1
    const t2DeleteHarapanQ = await request(port, 'DELETE', `/api/v1/questions/${customQId}`, {
      token: teacher2Token,
    });
    assert.strictEqual(t2DeleteHarapanQ.statusCode, 403);

    const t1DeleteSystemQ = await request(port, 'DELETE', '/api/v1/questions/q-1', {
      token: teacherToken,
    });
    assert.strictEqual(t1DeleteSystemQ.statusCode, 403);

    // Siswa Umum mendapat weeklyCycle & paket soal tetap 10/level (30 total) dari pool gabungan (31 soal)
    const genLevels = await request(port, 'GET', '/api/v1/levels?grade=4', {
      token: generalStudentToken,
    });
    assert.strictEqual(genLevels.statusCode, 200);
    assert.ok(genLevels.body.data.weeklyCycle && genLevels.body.data.weeklyCycle.periodKey);
    for (const lvl of genLevels.body.data.levels) {
      assert.strictEqual(lvl.totalQuestions, 10);
    }

    const genQs = await request(port, 'GET', '/api/v1/questions?grade=4', {
      token: generalStudentToken,
    });
    assert.strictEqual(genQs.body.data.total, 30);

    // Siswa Umum mengerjakan 1 soal mingguan -> 201 lalu 409 jika mengulang
    const firstGenQ = genQs.body.data.questions[0];
    const genSubmit1 = await request(port, 'POST', '/api/v1/attempts', {
      token: generalStudentToken,
      body: {
        questionId: firstGenQ.id,
        selectedCardIds: ['A', 'B', 'C'],
        durationSeconds: 12,
      },
    });
    assert.strictEqual(genSubmit1.statusCode, 201);
    assert.strictEqual(genSubmit1.body.data.periodKey, genLevels.body.data.weeklyCycle.periodKey);

    const genSubmitDup = await request(port, 'POST', '/api/v1/attempts', {
      token: generalStudentToken,
      body: {
        questionId: firstGenQ.id,
        selectedCardIds: ['A', 'B', 'C'],
        durationSeconds: 10,
      },
    });
    assert.strictEqual(genSubmitDup.statusCode, 409);

    // Unit checks untuk weeklyCycle WIB Monday 00:00 & rotasi pool > 10 soal
    const beforeMondayWib = getWeeklyCycleInfo(new Date('2026-12-13T16:59:59.000Z')); // 23:59:59 WIB Minggu
    const atMondayWib = getWeeklyCycleInfo(new Date('2026-12-13T17:00:00.000Z')); // 00:00:00 WIB Senin
    assert.notStrictEqual(beforeMondayWib.periodKey, atMondayWib.periodKey);
    assert.strictEqual(beforeMondayWib.nextResetAt, atMondayWib.weekStartAt);

    const pool11 = Array.from({ length: 11 }, (_, i) => ({ id: `q-${i + 1}`, levelId: 'lvl-1' }));
    const week1Pick = selectWeeklyQuestionsForLevel(pool11, '2026-W50', '2026-W49', 10);
    const week2Pick = selectWeeklyQuestionsForLevel(pool11, '2026-W51', '2026-W50', 10);
    assert.strictEqual(week1Pick.length, 10);
    assert.strictEqual(week2Pick.length, 10);
    const week1Ids = new Set(week1Pick.map((q) => q.id));
    const missingFromWeek1 = pool11.find((q) => !week1Ids.has(q.id));
    assert.ok(
      week2Pick.some((q) => q.id === missingFromWeek1.id),
      'Soal yang belum muncul minggu lalu harus diprioritaskan minggu berikutnya'
    );

    // Hapus soal custom setelah uji coba
    const delHarapanQ = await request(port, 'DELETE', `/api/v1/questions/${customQId}`, {
      token: harapanT1Token,
    });
    assert.strictEqual(delHarapanQ.statusCode, 200);

    // 14. Leaderboard Scoping & Privasi
    const lbTeacherScope = await request(port, 'GET', '/api/v1/leaderboard?grade=4&scope=teacher', {
      token: studentToken,
    });
    assert.strictEqual(lbTeacherScope.statusCode, 200);
    assert.ok(String(lbTeacherScope.headers['cache-control'] || '').includes('private'));
    assert.ok(String(lbTeacherScope.headers.vary || '').toLowerCase().includes('authorization'));
    assert.strictEqual(lbTeacherScope.body.data.scope, 'teacher');
    assert.strictEqual(lbTeacherScope.body.data.isGeneral, false);
    const lbTeacherUsernames = new Set(lbTeacherScope.body.data.rankings.map((r) => r.username));
    assert.ok(lbTeacherUsernames.has('andi4a'));
    assert.ok(!lbTeacherUsernames.has('citra4b'));
    assert.ok(!lbTeacherUsernames.has('sari_harapan'));
    assert.ok(!lbTeacherUsernames.has('bima_umum'));

    const lbSchoolScope = await request(port, 'GET', '/api/v1/leaderboard?grade=4&scope=school', {
      token: studentToken,
    });
    assert.strictEqual(lbSchoolScope.statusCode, 200);
    assert.strictEqual(lbSchoolScope.body.data.scope, 'school');
    const lbSchoolUsernames = new Set(lbSchoolScope.body.data.rankings.map((r) => r.username));
    assert.ok(lbSchoolUsernames.has('andi4a'));
    assert.ok(lbSchoolUsernames.has('citra4b'));
    assert.ok(!lbSchoolUsernames.has('sari_harapan'));
    assert.ok(!lbSchoolUsernames.has('bima_umum'));

    const lbGeneralScope = await request(port, 'GET', '/api/v1/leaderboard?grade=4', {
      token: generalStudentToken,
    });
    assert.strictEqual(lbGeneralScope.statusCode, 200);
    assert.strictEqual(lbGeneralScope.body.data.isGeneral, true);
    assert.ok(lbGeneralScope.body.data.weeklyCycle);
    const lbGeneralUsernames = new Set(lbGeneralScope.body.data.rankings.map((r) => r.username));
    assert.ok(lbGeneralUsernames.has('bima_umum'));
    assert.ok(lbGeneralUsernames.has('budi_umum'));
    assert.ok(!lbGeneralUsernames.has('andi4a'));
    assert.ok(!lbGeneralUsernames.has('sari_harapan'));

    console.log(
      'ALL SMOKE TESTS PASSED! (14/14 groups — Multi-School, Teacher Isolation, Shared Question Bank, Weekly General Cycle & Privacy)'
    );
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});
