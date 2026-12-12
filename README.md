# Monsakun — Latihan Soal Cerita Matematika SD

**Monsakun** adalah aplikasi pembelajaran matematika interaktif berbasis web (React + Node.js + siap Supabase Cloud) untuk siswa Kelas 4 SD. Melalui konsep *problem posing* (menyusun soal cerita), siswa menyusun **3 kartu kalimat** dari pilihan kartu yang tersedia hingga membentuk soal cerita yang logis sesuai target persamaan matematika.

---

## Fitur Utama

- **Login & Daftar (Siswa dan Guru) + Mode Latihan:**
  - Siswa dapat mendaftar akun baru (memilih kelas `4A`, `4B`, atau `4C`) dan masuk untuk menyimpan progres & skor ke server/database.
  - Guru memiliki halaman Admin khusus (pendaftaran guru dilindungi kode undangan sekolah).
  - Tersedia tombol **Masuk Siswa (Latihan)** dan **Masuk Guru (Latihan)** untuk mencoba aplikasi langsung tanpa mendaftar.
- **3 Level Bertingkat × 10 Soal (Total 30 Soal Kelas 4 SD):**
  - **Level 1 (Mudah):** 10 soal penjumlahan & pengurangan 1 digit.
  - **Level 2 (Sedang):** 10 soal operasi `+`, `-`, `×`, `÷` bilangan 1 & 2 digit.
  - **Level 3 (Sulit):** 10 soal dengan operasi campuran dan **dukungan multi-jawaban** (>1 susunan yang sama-sama benar).
- **Popup Feedback Interaktif & Lihat Jawaban Benar:**
  - Popup langsung muncul setelah siswa memeriksa jawaban (baik benar maupun salah).
  - Saat jawaban belum tepat, tersedia tombol **"Lihat jawaban benar ↓"** untuk mempelajari susunan yang benar beserta alternatif jawaban lainnya.
- **Hapus Kartu dengan Double Tap & Audio Chill:**
  - Kartu dapat dimasukkan ke kolom jawaban dengan *drag & drop* maupun *tap*, serta dihapus kembali menggunakan **ketuk 2× (*double tap*)**.
  - Dilengkapi musik latar santai (*chill lo-fi*) yang otomatis mengecil (*auto-ducking*) saat menaruh kartu maupun saat popup feedback muncul, serta efek suara (SFX) yang jelas dan tombol mute `🔊/🔇`.
- **Pengaman 1 User Hanya 1× Mengerjakan:**
  - Setiap akun siswa terdaftar hanya dapat mengirim 1 jawaban per soal (terjaga di backend, database SQL constraint, dan anti-refresh di browser).
  - Guru dapat menekan **Reset 1×** di Dashboard Guru apabila ada siswa yang perlu mengulang karena kendala teknis.
- **Mode Offline-First & Sinyal Lemah:**
  - Soal, penilaian lokal (hash SHA-256), antrean jawaban, dan papan peringkat tetap berjalan saat sinyal hilang dan otomatis tersinkronisasi kembali ke server saat koneksi pulih.

---

## Tampilan Aplikasi Web

### 1. Halaman Masuk & Daftar (Siswa / Guru)
![Halaman Login Monsakun](docs/screenshots/01-login.png)

### 2. Dashboard Siswa (3 Level Bertingkat)
![Dashboard Siswa Monsakun](docs/screenshots/02-student-dashboard.png)

### 3. Halaman Kuis (Menyusun Kartu Cerita & Double Tap)
![Halaman Kuis Monsakun](docs/screenshots/03-kuis.png)

### 4. Popup Jawaban Benar
![Popup Jawaban Benar](docs/screenshots/04-popup-benar.png)

### 5. Popup Jawaban Salah & Tombol Lihat Jawaban Benar
![Popup Jawaban Salah](docs/screenshots/05-popup-salah.png)

### 6. Papan Peringkat (Leaderboard)
![Leaderboard Monsakun](docs/screenshots/06-leaderboard.png)

### 7. Dashboard Admin Guru (Monitoring Siswa, Reset 1×, Kelola Soal & Analitik)
![Dashboard Admin Guru](docs/screenshots/07-admin-guru.png)

---

## Cara Menjalankan di Lokal

Proyek ini terdiri dari `backend/` (Node.js + Express) dan `frontend/website/` (React + Vite).

### 1. Jalankan Backend (`PORT 5000`)
```bash
cd backend
npm install
npm run dev
```
> Secara default backend langsung berjalan menggunakan penyimpanan JSON lokal (`backend/storage/db.json`) yang sudah terisi 30 soal dan akun demo, jadi langsung bisa dipakai tanpa setup database.

### 2. Jalankan Frontend Web React (`PORT 5173`)
Buka terminal baru:
```bash
cd frontend/website
npm install
npm run dev
```
Buka browser ke `http://localhost:5173`.

### Akun Demo Bawaan
- **Siswa:** username `andi4a` | password `password123` (atau `nadia4a`, `rizky4a`, `fajar4b`)
- **Guru (Admin):** username `guru_sd` | password `monsakun123` (atau `guru_siti` / `password123`)
- **Kode Undangan Daftar Guru Baru:** `GURU-MONSAKUN-2026` (dapat diubah di `backend/.env`)

---

## Cara Menyambungkan ke Database Cloud (Supabase — 2 Menit)

Jika ingin data siswa, soal, dan leaderboard tersimpan di database cloud **Supabase (PostgreSQL)**:

1. Buka project **Supabase** Anda → masuk ke menu **SQL Editor** → salin seluruh isi file [`database/database_monsakun.sql`](database/database_monsakun.sql) lalu klik **Run** (otomatis membuat tabel `admin_guru`, `soal` berisi 30 soal, `siswa`, dan `riwayat_jawaban`).
2. Di Supabase, buka **Project Settings → API**, lalu salin **Project URL** dan **service_role secret key**.
3. Buat file `backend/.env` (dari contoh [`backend/.env.example`](backend/.env.example)) dan isi:
   ```env
   PORT=5000
   NODE_ENV=development
   TOKEN_SECRET=ganti-dengan-string-acak-minimal-32-karakter
   TEACHER_INVITE_CODE=GURU-MONSAKUN-2026
   STORAGE_MODE=auto
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=isi-service-role-key-anda
   ```
4. Restart backend (`npm run dev`). Cek `http://localhost:5000/api/v1/health` — field `databaseMode` akan otomatis berubah menjadi `"supabase"`, dan badge di Dashboard Guru akan bertuliskan **Supabase Cloud**.
