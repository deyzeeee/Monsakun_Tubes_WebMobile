# Monsakun Backend (REST API)

Backend REST API untuk Tugas Besar Pemrograman Web dan Mobile bertema **Monsakun** (Problem Posing soal cerita matematika dengan kartu kalimat) yang difokuskan untuk **siswa Kelas 4 SD**, dilengkapi dukungan **Offline-First / Sinyal Lemah** (termasuk untuk soal, penilaian lokal, dan leaderboard).

Dibangun menggunakan **Node.js + Express.js** dengan pola arsitektur **Routes → Controllers → Services → Data** tanpa database eksternal (menggunakan penyimpanan **JSON lokal / in-memory** dengan seed data lengkap), sehingga langsung siap dipakai frontend React (Web) maupun React Native (Mobile) dan mudah disambungkan ke database cloud di kemudian hari.

## Fitur Utama
- **Fokus Kelas 4 SD — 3 Level Bertingkat × 10 Soal (Total 30 Soal) dengan Operasi Campur:**
  - **Level 1 (`lvl-1` — Mudah):** Campur `+`, `-`, `×`, `÷` bilangan sederhana (10 soal).
  - **Level 2 (`lvl-2` — Sedang):** Campur `+`, `-`, `×`, `÷` bilangan lebih besar & perbandingan (10 soal).
  - **Level 3 (`lvl-3` — Sulit):** Operasi hitung campuran 2 langkah `+`, `-`, `×`, `÷` (10 soal).
- **Multi-Jawaban (`validAnswers`):** Setiap soal mendukung lebih dari 1 kombinasi jawaban benar, dilengkapi feedback diagnostik ketika susunan kartu salah.
- **Offline-First & Hemat Kuota (Sinyal Lemah):**
  - `GET /api/v1/sync/bundle` mengunduh seluruh level, 30 soal, `answerHashes` (SHA-256 untuk penilaian 100% offline tanpa membocorkan kunci jawaban mentah), progress siswa, dan snapshot leaderboard dalam **1 kali request**.
  - Mendukung **`ETag` / `If-None-Match` (`304 Not Modified`)** pada bundle dan leaderboard — jika tidak ada data baru, server membalas 0 byte.
  - `POST /api/v1/sync/attempts` menerima antrean pengerjaan offline dalam **1 batch request** yang **idempotent** (`clientAttemptId` mencegah duplikasi bila sinyal putus-nyambung) dan langsung membalas dengan `latestProgress` + `leaderboardSnapshot` terbaru.
- **Admin Guru & Bonus Ranking:** CRUD level/soal, manajemen siswa, analitik distribusi multi-jawaban, dan leaderboard per kelas (`4A`, `4B`) atau per level.
- **CORS Aktif & Format Response Standar:**
  ```json
  {
    "status": "success | error",
    "message": "Pesan singkat",
    "data": {}
  }
  ```

## Alur Kerja Offline-First (Untuk Frontend Web/PWA & Mobile)
1. **Saat ada sinyal (awal buka aplikasi):** Panggil `GET /api/v1/sync/bundle?grade=4`, lalu simpan hasilnya (`levels`, `questions`, `leaderboardSnapshot`, `version`) ke `localStorage` / `IndexedDB` (Web) atau `AsyncStorage` / `MMKV` (React Native).
2. **Saat offline / sinyal hilang:**
   - Siswa tetap bisa memilih level dan mengerjakan semua 30 soal dari cache lokal.
   - Penilaian langsung dilakukan secara lokal dengan menghitung `SHA-256("${questionId}:${selectedCardIds.join(',')}")` dan mencocokkannya dengan `question.answerHashes`.
   - Setiap jawaban yang dikerjakan offline disimpan ke antrean lokal dengan `clientAttemptId` (UUID unik) dan `submittedAt`.
   - **Leaderboard Offline:** Tampilkan `leaderboardSnapshot` terakhir dari cache (beri label *"Terakhir diperbarui: ..."*), lalu lakukan *optimistic merge* (tambahkan skor offline milik siswa sendiri di layar lokal agar peringkat terasa real-time).
3. **Saat sinyal kembali (walau sebentar):**
   - Kirim semua antrean sekaligus lewat `POST /api/v1/sync/attempts`.
   - Perbarui cache lokal dari `latestProgress` dan `leaderboardSnapshot` yang langsung dikembalikan oleh response tersebut.
   - Untuk cek pembaruan berikutnya, kirim header `If-None-Match: "<version>"` (atau `?sinceVersion=<version>`) agar mendapat `304 Not Modified` jika belum ada perubahan.

## Cara Menjalankan
```bash
cd backend
npm install
npm run dev      # development (auto-reload)
npm start        # production
npm run test:smoke
```

## Akun Demo (Seed Data — Kelas 4 SD)
Password semua akun seed: `password123`

| Role | Email | Username | Kelas |
| --- | --- | --- | --- |
| **Guru (Admin)** | `guru@monsakun.id` | `guru_siti` | Wali Kelas 4 |
| **Guru (Admin)** | `admin@monsakun.id` | `admin_budi` | Admin Kurikulum |
| **Siswa** | `andi@siswa.monsakun.id` | `andi4a` | 4A |
| **Siswa** | `nadia@siswa.monsakun.id` | `nadia4a` | 4A |
| **Siswa** | `rizky@siswa.monsakun.id` | `rizky4a` | 4A |
| **Siswa** | `fajar@siswa.monsakun.id` | `fajar4b` | 4B |

## Daftar Endpoint (`Base URL: /api/v1`)
- **Health & Auth:** `GET /health`, `POST /auth/login`, `POST /auth/register`, `GET /auth/me`
- **Level & Soal:** `GET /levels?grade=4`, `GET /levels/:id`, `GET /questions?levelId=lvl-1&operationType=+&difficulty=mudah`, `GET /questions/:id`
- **Pengerjaan Online:** `POST /attempts`, `GET /attempts/history`, `GET /attempts/progress`
- **Offline Sync & Caching:**
  - `GET /sync/bundle?grade=4` (support `If-None-Match` / `sinceVersion` → `304`)
  - `GET /sync/leaderboard?grade=4&className=4A` (support `If-None-Match` / `sinceVersion` → `304`)
  - `POST /sync/attempts` (batch sync idempotent dengan `clientAttemptId`)
- **Ranking:** `GET /leaderboard?grade=4&className=4A&levelId=lvl-1` (support `If-None-Match` → `304`)
- **Admin Guru (`role: "teacher"`):** CRUD `/levels`, CRUD `/questions`, `GET /admin/dashboard`, `GET/POST/DELETE /admin/students`, `GET /admin/students/:id`, `GET /admin/questions/:id/stats`, `POST /admin/reset-seed`
