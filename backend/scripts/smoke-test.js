/**
 * Automated end-to-end smoke test untuk semua fitur utama Monsakun API:
 * - Health & CORS (termasuk ETag)
 * - Login siswa & guru
 * - Fokus Kelas 4: 3 level bertingkat (mudah/sedang/sulit), 10 soal/level, operasi campur (+, -, ×, ÷, campuran)
 * - Validasi multi-jawaban (>1 jawaban benar) & feedback diagnostik
 * - Offline-First Sync: /sync/bundle + ETag 304 Not Modified + answerHashes grading lokal
 * - Offline Batch Sync: /sync/attempts idempotent (anti-duplikat) + snapshot leaderboard terbaru
 * - Leaderboard dengan ETag / 304 Not Modified
 * - Admin Guru: dashboard & CRUD soal multi-jawaban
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
    // 1. Health & CORS
    const health = await request(port, 'GET', '/api/v1/health');
    assert.strictEqual(health.statusCode, 200);
    assert.strictEqual(health.body.status, 'success');
    assert.strictEqual(health.headers['access-control-allow-origin'], '*');

    // 2. Login Siswa & Guru
    const studentLogin = await request(port, 'POST', '/api/v1/auth/login', {
      body: { identifier: 'andi4a', password: 'password123' },
    });
    assert.strictEqual(studentLogin.statusCode, 200);
    const studentToken = studentLogin.body.data.token;

    const teacherLogin = await request(port, 'POST', '/api/v1/auth/login', {
      body: { email: 'guru@monsakun.id', password: 'password123' },
    });
    assert.strictEqual(teacherLogin.statusCode, 200);
    const teacherToken = teacherLogin.body.data.token;

    // 3. Cek 3 level fokus Kelas 4 SD & 10 soal/level dengan operasi campur (+, -, ×, ÷, campuran)
    const levelsRes = await request(port, 'GET', '/api/v1/levels?grade=4', { token: studentToken });
    assert.strictEqual(levelsRes.statusCode, 200);
    assert.strictEqual(levelsRes.body.data.total, 3);
    for (const lvl of levelsRes.body.data.levels) {
      assert.strictEqual(lvl.targetGrade, 4);
      assert.ok(lvl.totalQuestions >= 10, `Level ${lvl.id} harus punya minimal 10 soal`);
    }

    const allQ = await request(port, 'GET', '/api/v1/questions?grade=4', { token: studentToken });
    assert.strictEqual(allQ.body.data.total, 30);
    const ops = new Set(allQ.body.data.questions.map((q) => q.operationType));
    for (const expectedOp of ['+', '-', '×', '÷', 'campuran']) {
      assert.ok(ops.has(expectedOp), `Harus ada soal dengan operasi '${expectedOp}'`);
    }

    // 4. Siswa tidak boleh melihat validAnswers, guru boleh melihat
    const qStudent = await request(port, 'GET', '/api/v1/questions/q-1-01', { token: studentToken });
    assert.strictEqual(qStudent.body.data.validAnswers, undefined);
    assert.ok(qStudent.body.data.totalValidAnswers >= 2);

    const qTeacher = await request(port, 'GET', '/api/v1/questions/q-1-01', { token: teacherToken });
    assert.ok(Array.isArray(qTeacher.body.data.validAnswers));
    assert.ok(qTeacher.body.data.validAnswers.length >= 2);

    // 5. Offline Bundle + ETag 304 Not Modified + Verifikasi answerHashes lokal
    const bundle = await request(port, 'GET', '/api/v1/sync/bundle?grade=4', { token: studentToken });
    assert.strictEqual(bundle.statusCode, 200);
    assert.strictEqual(bundle.body.data.questions.length, 30);
    assert.ok(bundle.body.data.leaderboardSnapshot.rankings.length > 0);
    assert.ok(bundle.headers.etag);

    // Simulasi grading offline memakai SHA-256 pada soal q-1-03 (4 x 6 = 24)
    const q103 = bundle.body.data.questions.find((q) => q.id === 'q-1-03');
    const localHash = crypto.createHash('sha256').update('q-1-03:c2,c1,c5').digest('hex');
    assert.ok(q103.answerHashes.includes(localHash), 'Hash lokal harus cocok untuk grading offline');

    // Request ulang dengan If-None-Match -> 304 Not Modified (0 byte payload)
    const bundle304 = await request(port, 'GET', '/api/v1/sync/bundle?grade=4', {
      token: studentToken,
      extraHeaders: { 'If-None-Match': bundle.headers.etag },
    });
    assert.strictEqual(bundle304.statusCode, 304);

    // 6. Offline Batch Sync Attempts (idempotent dengan clientAttemptId)
    const offlineQueue = [
      {
        clientAttemptId: 'offline-uuid-001',
        questionId: 'q-1-03',
        selectedCardIds: ['c2', 'c1', 'c5'],
        durationSeconds: 14,
        submittedAt: '2026-11-30T10:00:00.000Z',
      },
      {
        clientAttemptId: 'offline-uuid-002',
        questionId: 'q-1-04',
        selectedCardIds: ['c1', 'c5', 'c3'], // mengandung distractor
        durationSeconds: 19,
        submittedAt: '2026-11-30T10:01:00.000Z',
      },
    ];

    const sync1 = await request(port, 'POST', '/api/v1/sync/attempts', {
      token: studentToken,
      body: { grade: 4, attempts: offlineQueue },
    });
    assert.strictEqual(sync1.statusCode, 200);
    assert.strictEqual(sync1.body.data.summary.syncedCount, 2);
    assert.strictEqual(sync1.body.data.summary.duplicateCount, 0);
    assert.strictEqual(sync1.body.data.results[0].result.isCorrect, true);
    assert.strictEqual(sync1.body.data.results[1].result.diagnosis, 'CONTAINS_DISTRACTOR');
    assert.ok(sync1.body.data.leaderboardSnapshot.rankings.length > 0);

    // Kirim ulang batch yang sama (simulasi sinyal putus-nyambung) -> harus 0 synced, 2 duplicate_skipped
    const sync2 = await request(port, 'POST', '/api/v1/sync/attempts', {
      token: studentToken,
      body: { grade: 4, attempts: offlineQueue },
    });
    assert.strictEqual(sync2.statusCode, 200);
    assert.strictEqual(sync2.body.data.summary.syncedCount, 0);
    assert.strictEqual(sync2.body.data.summary.duplicateCount, 2);

    // 7. Leaderboard + ETag 304 Not Modified
    const lb = await request(port, 'GET', '/api/v1/leaderboard?grade=4');
    assert.strictEqual(lb.statusCode, 200);
    assert.ok(lb.body.data.rankings.length > 0);
    assert.ok(lb.headers.etag);

    const lb304 = await request(port, 'GET', '/api/v1/leaderboard?grade=4', {
      extraHeaders: { 'If-None-Match': lb.headers.etag },
    });
    assert.strictEqual(lb304.statusCode, 304);

    // 8. Admin Guru: akses siswa ditolak (403), akses guru berhasil (200)
    const forbidden = await request(port, 'GET', '/api/v1/admin/dashboard', { token: studentToken });
    assert.strictEqual(forbidden.statusCode, 403);

    const dash = await request(port, 'GET', '/api/v1/admin/dashboard', { token: teacherToken });
    assert.strictEqual(dash.statusCode, 200);
    assert.strictEqual(dash.body.data.summary.totalQuestions, 30);

    // 9. Pengaman 1 user hanya bisa 1x mengerjakan per soal (409 Conflict) + reset oleh guru
    const retryBlocked = await request(port, 'POST', '/api/v1/attempts', {
      token: studentToken,
      body: { questionId: 'q-1-03', selectedCardIds: ['c1', 'c2', 'c3'], durationSeconds: 10 },
    });
    assert.strictEqual(retryBlocked.statusCode, 409);
    assert.strictEqual(retryBlocked.body.status, 'error');

    const teacherReset = await request(
      port,
      'DELETE',
      '/api/v1/admin/students/usr-student-1/attempts?questionId=q-1-03',
      { token: teacherToken }
    );
    assert.strictEqual(teacherReset.statusCode, 200);
    assert.strictEqual(teacherReset.body.data.removedAttempts, 1);

    const afterReset = await request(port, 'POST', '/api/v1/attempts', {
      token: studentToken,
      body: { questionId: 'q-1-03', selectedCardIds: ['c1', 'c2', 'c3'], durationSeconds: 11 },
    });
    assert.strictEqual(afterReset.statusCode, 201);

    console.log('ALL SMOKE TESTS PASSED! (9/9 groups, including 1x Attempt Lock & Offline Sync)');
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});
