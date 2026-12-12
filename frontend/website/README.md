# Monsakun Frontend Website (React + Vite + Tailwind CSS)

Aplikasi web **Monsakun** berbasis **React 19 + Vite + Tailwind CSS v4 + React Router** dengan desain tema buku tulis.

## Fitur Utama
- **Login & Daftar (Siswa / Guru)** + mode **Masuk Siswa/Guru (Latihan)** tanpa daftar untuk testing.
- **Dashboard Siswa (3 Level Bertingkat):** Level 1 Mudah, Level 2 Sedang, Level 3 Sulit Multi-Jawaban (total 30 soal Kelas 4 SD).
- **Kuis Interaktif:** *Drag & drop*, *tap* untuk memilih, **ketuk 2× (double tap)** untuk menghapus kartu jawaban, dan pintasan `Backspace`.
- **Popup Feedback Benar / Salah:** Lengkap dengan tombol **"Lihat jawaban benar ↓"** (termasuk alternatif jawaban benar) saat jawaban belum tepat.
- **Backsound Chill & SFX:** Musik latar Web Audio API yang otomatis mengecil (*ducking*) saat meletakkan kartu maupun saat popup feedback terbuka.
- **Offline-First & Pengaman 1×:** Soal tetap bisa dikerjakan saat offline (dinilai dengan SHA-256 dan disinkronkan otomatis saat sinyal kembali), serta anti-refresh agar akun terdaftar hanya bisa mengerjakan 1× per soal.
- **Dashboard Admin Guru:** Manajemen akun siswa, tombol **Reset 1×**, unduh rekap nilai CSV, CRUD soal (6 kartu + pembuat multi-kunci jawaban), serta analitik distribusi jawaban.

## Cara Menjalankan
```bash
cd frontend/website
npm install
npm run dev
```
Secara otomatis `/api` diproxy ke `http://localhost:5000` (backend).

## Menambahkan Aset Gambar Manual
Tempatkan file gambar manual Anda di `frontend/website/src/assets/`, lalu pasangkan pada placeholder di `src/pages/Login.jsx`, `src/pages/Leaderboard.jsx`, dan `src/components/FeedbackModal.jsx`.
