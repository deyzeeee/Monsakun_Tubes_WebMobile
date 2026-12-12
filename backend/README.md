# Monsakun Backend (REST API v2.0.0)

Backend REST API untuk Tugas Besar Pemrograman Web dan Mobile bertema **Monsakun** (Problem Posing soal cerita matematika Kelas 4 SD).

Dibangun dengan **Node.js + Express.js** menggunakan arsitektur **Routes → Controllers → Services → Repository (`Supabase` / `Local JSON`)** sehingga dapat langsung dijalankan secara lokal tanpa konfigurasi database maupun terhubung langsung ke **Supabase PostgreSQL** (`database/database_monsakun.sql`).

## Fitur & Keamanan
- **Dual Repository (`Supabase` + `JSON Lokal`):** Jika `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` diisi di `.env`, backend otomatis memakai Supabase (`admin_guru`, `soal`, `siswa`, `riwayat_jawaban`); jika kosong, otomatis memakai `backend/storage/db.json` dengan **30 soal** yang tersinkronisasi 100% dari `database/soal_rows.csv`.
- **Keamanan:**
  - Password hashing menggunakan `crypto.scryptSync` dengan per-user salt & `timingSafeEqual` (otomatis upgrade hash legacy saat login).
  - JWT HMAC-SHA256 dengan validasi header & expiration.
  - Rate limiting pada `/api/v1/auth/login`, `/api/v1/auth/register`, dan API umum.
  - Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `x-powered-by` nonaktif).
  - Pendaftaran guru dilindungi `TEACHER_INVITE_CODE`.
- **Pengaman 1 User Hanya 1× Mengerjakan:** Menolak pengerjaan ulang pada soal yang sama dengan `409 Conflict` (dan `UNIQUE (siswa_id, soal_id)` di PostgreSQL), dilengkapi endpoint reset khusus Guru (`DELETE /api/v1/admin/students/:id/attempts`).
- **Offline-First & Sinyal Lemah:**
  - `GET /api/v1/sync/bundle` mengunduh level, 30 soal, `answerHashes` (SHA-256 untuk grading offline), status `isAttempted`, dan snapshot leaderboard dalam 1 request + dukungan `ETag` (`304 Not Modified`).
  - `POST /api/v1/sync/attempts` memproses batch antrean offline secara idempotent (`clientAttemptId`) dan mengembalikan `correctAnswers`, progress terbaru, dan leaderboard terbaru.

## Cara Menjalankan
```bash
cd backend
npm install
npm run dev       # mode development (port 5000)
npm run test:smoke
```

Salin `.env.example` menjadi `.env` lalu isi `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` jika ingin terhubung ke Supabase Cloud.
