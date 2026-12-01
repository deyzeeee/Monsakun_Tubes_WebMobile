# Monsakun — Belajar Matematika dengan Cerita

**Monsakun** adalah aplikasi pembelajaran matematika interaktif berbasis web untuk siswa Sekolah Dasar. Melalui konsep *problem posing* (menyusun soal cerita), siswa diajak memahami makna operasi hitung matematika bukan hanya dengan menghitung angka, melainkan dengan **menyusun 3 kartu kalimat** hingga membentuk soal cerita yang logis dan sesuai dengan persamaan matematika yang diberikan.

---

## Fitur Utama

- **Menyusun Kartu Cerita:** Siswa memilih 3 kartu kalimat yang tepat dari beberapa kartu pilihan (termasuk kartu pengecoh) lalu mengurutkannya dari Langkah 1 hingga Langkah 3.
- **Popup Feedback Interaktif:** Setiap kali siswa memeriksa jawaban, muncul popup yang memberi tahu apakah susunan sudah **benar** atau **belum tepat**, lengkap dengan ilustrasi menarik.
- **Lihat Jawaban Benar:** Ketika jawaban belum tepat, tersedia tombol **"Lihat jawaban benar"** di dalam popup agar siswa bisa langsung belajar susunan cerita yang benar (beserta alternatif jawaban benar jika ada lebih dari satu).
- **Audio Chill & Efek Suara (SFX):** Dilengkapi musik latar santai serta efek suara saat menaruh kartu, menghapus kartu, menjawab benar, dan menjawab salah. Tersedia tombol `🔊 / 🔇` di pojok kanan atas untuk mengatur suara.
- **Skor, Ringkasan & Leaderboard:** Di akhir permainan, siswa dapat melihat total skor, jumlah jawaban benar, ringkasan seluruh soal, serta peringkat pada papan **Leaderboard**.

---

## Tampilan Web

### 1. Halaman Beranda
Halaman awal untuk memasukkan nama panggilan siswa sebelum memulai permainan.

![Halaman Beranda Monsakun](docs/screenshots/01-beranda.png)

### 2. Halaman Kuis (Menyusun Kartu Cerita)
Siswa menyusun 3 kartu cerita ke dalam kolom **Jawaban kamu** agar sesuai dengan soal matematika di bagian atas.

![Halaman Kuis Monsakun](docs/screenshots/02-kuis.png)

### 3. Popup Jawaban Benar
Muncul saat susunan kartu cerita sudah tepat, disertai tambahan poin dan tombol untuk lanjut ke soal berikutnya.

![Popup Jawaban Benar](docs/screenshots/03-popup-benar.png)

### 4. Popup Jawaban Salah & Tombol Lihat Jawaban Benar
Muncul saat susunan kartu belum tepat. Siswa dapat menekan tombol **Lihat jawaban benar** untuk menampilkan urutan cerita yang benar.

![Popup Jawaban Salah](docs/screenshots/04-popup-salah.png)

### 5. Halaman Hasil & Leaderboard
Menampilkan total skor, jumlah soal benar, papan peringkat, serta tombol untuk meninjau kembali hasil setiap soal.

![Halaman Hasil dan Leaderboard](docs/screenshots/05-hasil-leaderboard.png)

---

## Cara Penggunaan

1. **Buka Aplikasi Web Monsakun** melalui browser di komputer, tablet, atau ponsel.
2. **Masukkan Nama Kamu** pada kolom input di halaman beranda, lalu klik tombol **Mulai →** (atau tekan `Enter`).
3. **Baca Soal Matematika** yang muncul di bagian atas kartu kuis (misalnya `7 − 3 = ?`).
4. **Susun 3 Kartu Cerita** ke dalam kotak **Langkah 1**, **Langkah 2**, dan **Langkah 3** dengan salah satu cara berikut:
   - **Seret & Lepas (*Drag & Drop*):** Tarik kartu dari bagian **Pilih kartu** ke kotak jawaban yang diinginkan.
   - **Ketuk (*Tap / Klik*):** Ketuk satu kartu untuk memilihnya, lalu ketuk kotak langkah tujuan.
5. **Mengubah atau Menghapus Jawaban:**
   - **Ketuk 2× (*double tap*)** pada kartu di dalam kotak jawaban untuk mengeluarkannya kembali ke daftar pilihan.
   - Kamu juga bisa menyeret kartu keluar kembali ke daftar pilihan, atau menekan tombol **↻ Acak ulang** untuk mengosongkan semua kotak jawaban.
6. **Periksa Jawaban:** Setelah ketiga kotak terisi, klik tombol **Periksa →**.
   - Jika **Benar**, kamu mendapat **+100 poin**. Klik **Lanjut →** untuk ke soal berikutnya.
   - Jika **Belum Tepat**, kamu bisa mengklik **Lihat jawaban benar ↓** untuk mempelajari susunan yang tepat, lalu klik **Lanjut →**.
7. **Atur Suara:** Klik ikon **🔊 / 🔇** di pojok kanan atas kapan saja untuk menyalakan atau mematikan musik latar dan efek suara.
8. **Lihat Hasil Akhir:** Setelah semua soal selesai, halaman hasil akan menampilkan skor akhir dan posisi kamu di **Leaderboard**. Klik **Lihat hasil** untuk meninjau kembali jawaban dari seluruh soal.
