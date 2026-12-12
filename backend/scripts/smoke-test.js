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
 */
process.env.NODE_ENV = 'test';
process.env.STORAGE_MODE = 'memory';

const assert = require('assert');
const crypto = require('crypto');
const http = require('http');
const app = require('../src/app');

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

    const teacherLogin = await request(port, 'POST', '/api/v1/auth/login', {
      body: { identifier: 'guru_sd', password: 'monsakun123' },
    });
    assert.strictEqual(teacherLogin.statusCode, 200);
    const teacherToken = teacherLogin.body.data.token;

    // 3. Register guard: siswa baru boleh, guru dengan kode salah harus 403
    const badTeacherReg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Guru Palsu',
        username: 'gurupalsu',
        password: 'password123',
        role: 'teacher',
        inviteCode: 'SALAH',
      },
    });
    assert.strictEqual(badTeacherReg.statusCode, 403);

    const newStudentReg = await request(port, 'POST', '/api/v1/auth/register', {
      body: {
        name: 'Bima Sakti',
        username: 'bima4c',
        password: 'password123',
        role: 'student',
        grade: 4,
        className: '4C',
      },
    });
    assert.strictEqual(newStudentReg.statusCode, 201);

    // 4. Cek 3 level fokus Kelas 4 SD & 30 soal dari database/soal_rows.csv
    const levelsRes = await request(port, 'GET', '/api/v1/levels?grade=4', { token: studentToken });
    assert.strictEqual(levelsRes.statusCode, 200);
    assert.strictEqual(levelsRes.body.data.total, 3);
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
    const delQ = await request(port, 'DELETE', `/api/v1/questions/${createdQ.body.data.id}`, {
      token: teacherToken,
    });
    assert.strictEqual(delQ.statusCode, 200);

    console.log('ALL SMOKE TESTS PASSED! (9/9 groups — v2.0.0 Security, 30 DB Questions, 1x Lock & Offline Sync)');
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});
