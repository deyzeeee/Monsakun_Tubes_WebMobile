-- ========================================================
-- 1. STRUKTUR TABEL DATABASE MONSAKUN (SUPABASE POSTGRESQL)
-- ========================================================
CREATE TABLE IF NOT EXISTS admin_guru (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS soal (
  id SERIAL PRIMARY KEY,
  level INT NOT NULL,
  pertanyaan TEXT NOT NULL,
  kartu_kalimat JSONB NOT NULL,
  kunci_jawaban JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS siswa (
  id SERIAL PRIMARY KEY,
  nama_siswa TEXT NOT NULL,
  kelas INT DEFAULT 4,
  skor INT DEFAULT 0,
  waktu_selesai TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bersihkan isi tabel soal lama agar urutan ID mulai dari 1 sampai 30
TRUNCATE TABLE soal RESTART IDENTITY;

-- ========================================================
-- 2. LEVEL 1: MUDAH (1 Digit, 6 Kartu A-F, 1 Kunci)
-- ========================================================
INSERT INTO soal (level, pertanyaan, kartu_kalimat, kunci_jawaban) VALUES
(1, '5 + 3 = ? (Susunlah cerita penjumlahan beserta hasilnya!)',
 '[{"id": "A", "teks": "Raka memiliki 5 butir kelereng di kantong."}, {"id": "B", "teks": "Kakak memberikan 3 butir kelereng lagi kepada Raka."}, {"id": "C", "teks": "Sekarang jumlah kelereng Raka semuanya adalah 8 butir."}, {"id": "D", "teks": "Sekarang sisa kelereng Raka adalah 2 butir."}, {"id": "E", "teks": "Raka kehilangan 3 butir kelereng di halaman."}, {"id": "F", "teks": "Sekarang jumlah kelereng Raka semuanya adalah 9 butir."}]',
 '[["A", "B", "C"]]'),

(1, '9 - 4 = ? (Susunlah cerita pengurangan beserta hasilnya!)',
 '[{"id": "A", "teks": "Ibu menggoreng 9 potong pisang."}, {"id": "B", "teks": "Sebanyak 4 potong pisang dimakan oleh adik."}, {"id": "C", "teks": "Pisang goreng yang tersisa di piring ada 5 potong."}, {"id": "D", "teks": "Jumlah seluruh pisang goreng menjadi 13 potong."}, {"id": "E", "teks": "Ibu menggoreng lagi 4 potong pisang."}, {"id": "F", "teks": "Pisang goreng yang tersisa di piring ada 6 potong."}]',
 '[["A", "B", "C"]]'),

(1, '6 + 2 = ? (Susunlah cerita penjumlahan beserta hasilnya!)',
 '[{"id": "A", "teks": "Di meja belajar terdapat 6 buku cerita."}, {"id": "B", "teks": "Ayah menaruh 2 buku cerita baru di meja itu."}, {"id": "C", "teks": "Jumlah buku cerita di meja sekarang menjadi 8 buku."}, {"id": "D", "teks": "Ayah mengambil 2 buku cerita dari meja tersebut."}, {"id": "E", "teks": "Sisa buku cerita di meja sekarang ada 4 buku."}, {"id": "F", "teks": "Jumlah buku cerita di meja sekarang menjadi 7 buku."}]',
 '[["A", "B", "C"]]'),

(1, '8 - 3 = ? (Susunlah cerita pengurangan beserta hasilnya!)',
 '[{"id": "A", "teks": "Sinta membeli lagi 3 pensil di koperasi."}, {"id": "B", "teks": "Sinta mempunyai 8 batang pensil warna."}, {"id": "C", "teks": "Ia meminjamkan 3 pensilnya kepada teman."}, {"id": "D", "teks": "Sisa pensil warna di kotak Sinta sekarang ada 5 batang."}, {"id": "E", "teks": "Jumlah pensil warna Sinta semuanya menjadi 11 batang."}, {"id": "F", "teks": "Sisa pensil warna di kotak Sinta sekarang ada 4 batang."}]',
 '[["B", "C", "D"]]'),

(1, '4 + 5 = ? (Susunlah cerita penjumlahan beserta hasilnya!)',
 '[{"id": "A", "teks": "Pak Budi memetik 4 buah mangga di pagi hari."}, {"id": "B", "teks": "Pada sore hari, ia memetik lagi 5 buah mangga."}, {"id": "C", "teks": "Total mangga yang dipetik Pak Budi adalah 9 buah."}, {"id": "D", "teks": "Mangga Pak Budi yang tersisa tinggal 1 buah."}, {"id": "E", "teks": "Sebanyak 5 buah mangga diberikan kepada tetangga."}, {"id": "F", "teks": "Total mangga yang dipetik Pak Budi adalah 8 buah."}]',
 '[["A", "B", "C"]]'),

(1, '7 - 2 = ? (Susunlah cerita pengurangan beserta hasilnya!)',
 '[{"id": "A", "teks": "Lani memiliki pita sepanjang 7 meter."}, {"id": "B", "teks": "Pita tersebut dipotong 2 meter untuk mengikat kado."}, {"id": "C", "teks": "Panjang pita Lani yang masih tersisa adalah 5 meter."}, {"id": "D", "teks": "Lani membeli lagi pita sepanjang 2 meter."}, {"id": "E", "teks": "Panjang seluruh pita Lani menjadi 9 meter."}, {"id": "F", "teks": "Panjang pita Lani yang masih tersisa adalah 4 meter."}]',
 '[["A", "B", "C"]]'),

(1, '7 + 6 = ? (Susunlah cerita penjumlahan beserta hasilnya!)',
 '[{"id": "A", "teks": "Di akuarium terdapat 7 ekor ikan mas."}, {"id": "B", "teks": "Kakak memasukkan 6 ekor ikan mas lagi ke akuarium."}, {"id": "C", "teks": "Jumlah ikan mas di akuarium sekarang ada 13 ekor."}, {"id": "D", "teks": "Jumlah ikan mas di akuarium sekarang tinggal 1 ekor."}, {"id": "E", "teks": "Kakak memindahkan 6 ekor ikan mas ke kolam kecil."}, {"id": "F", "teks": "Jumlah ikan mas di akuarium sekarang ada 12 ekor."}]',
 '[["A", "B", "C"]]'),

(1, '9 - 6 = ? (Susunlah cerita pengurangan beserta hasilnya!)',
 '[{"id": "A", "teks": "Ibu membawa 9 kotak susu ke taman."}, {"id": "B", "teks": "Sebanyak 6 kotak susu diminum oleh anak-anak."}, {"id": "C", "teks": "Sisa susu kotak yang belum diminum ada 3 kotak."}, {"id": "D", "teks": "Ibu membeli tambahan 6 kotak susu di warung."}, {"id": "E", "teks": "Total susu kotak yang dibawa Ibu menjadi 15 kotak."}, {"id": "F", "teks": "Sisa susu kotak yang belum diminum ada 4 kotak."}]',
 '[["A", "B", "C"]]'),

(1, '8 + 4 = ? (Susunlah cerita penjumlahan beserta hasilnya!)',
 '[{"id": "A", "teks": "Kelompok belajar terdiri dari 8 siswa laki-laki."}, {"id": "B", "teks": "Sebanyak 4 siswa izin pulang lebih awal."}, {"id": "C", "teks": "Selain itu, ada 4 siswa perempuan di kelompok tersebut."}, {"id": "D", "teks": "Total seluruh anggota kelompok belajar itu adalah 12 siswa."}, {"id": "E", "teks": "Sisa siswa yang masih belajar ada 4 orang."}, {"id": "F", "teks": "Total seluruh anggota kelompok belajar itu adalah 11 siswa."}]',
 '[["A", "C", "D"]]'),

(1, '8 - 5 = ? (Susunlah cerita pengurangan beserta hasilnya!)',
 '[{"id": "A", "teks": "Dodi memiliki 8 lembar stiker bergambar hewan."}, {"id": "B", "teks": "Ia menempelkan 5 lembar stikernya ke buku gambar."}, {"id": "C", "teks": "Stiker Dodi yang belum ditempel masih tersisa 3 lembar."}, {"id": "D", "teks": "Stiker Dodi bertambah menjadi 13 lembar."}, {"id": "E", "teks": "Ayah membelikan 5 lembar stiker baru untuk Dodi."}, {"id": "F", "teks": "Stiker Dodi yang belum ditempel masih tersisa 2 lembar."}]',
 '[["A", "B", "C"]]'),

-- ========================================================
-- 3. LEVEL 2: MEDIUM (1 & 2 Digit, 6 Kartu A-F, 1 Kunci)
-- ========================================================
(2, '4 x 12 = ? (Susunlah cerita perkalian beserta hasilnya!)',
 '[{"id": "A", "teks": "Bu Guru menyiapkan 4 kotak pensil untuk hadiah."}, {"id": "B", "teks": "Setiap kotak berisi 12 batang pensil."}, {"id": "C", "teks": "Jumlah seluruh pensil yang disiapkan adalah 48 batang."}, {"id": "D", "teks": "Bu Guru membagikan 12 batang pensil kepada siswa."}, {"id": "E", "teks": "Jumlah seluruh pensil yang disiapkan adalah 16 batang."}, {"id": "F", "teks": "Sisa pensil Bu Guru sekarang tinggal 8 batang."}]',
 '[["A", "B", "C"]]'),

(2, 'Jawabannya adalah 15. Susunlah cerita yang menghasilkan angka 15!',
 '[{"id": "A", "teks": "Toko roti membuat 24 potong kue cokelat."}, {"id": "B", "teks": "Sebanyak 9 potong kue terjual pada pagi hari."}, {"id": "C", "teks": "Sisa kue cokelat yang belum terjual ada 15 potong."}, {"id": "D", "teks": "Toko itu membuat lagi 9 potong kue pada siang hari."}, {"id": "E", "teks": "Sisa kue cokelat di toko adalah 33 potong."}, {"id": "F", "teks": "Sisa kue cokelat yang belum terjual ada 14 potong."}]',
 '[["A", "B", "C"]]'),

(2, '36 : 4 = ? (Susunlah cerita pembagian beserta hasilnya!)',
 '[{"id": "A", "teks": "Pak Guru membawa 36 lembar kertas lipat."}, {"id": "B", "teks": "Kertas itu dibagikan sama rata kepada 4 kelompok belajar."}, {"id": "C", "teks": "Setiap kelompok menerima 9 lembar kertas lipat."}, {"id": "D", "teks": "Setiap kelompok mengumpulkan lagi 4 lembar kertas lipat."}, {"id": "E", "teks": "Setiap kelompok menerima 32 lembar kertas lipat."}, {"id": "F", "teks": "Setiap kelompok menerima 8 lembar kertas lipat."}]',
 '[["A", "B", "C"]]'),

(2, 'Jawabannya adalah 6. Bikinlah cerita yang menghasilkan angka 6!',
 '[{"id": "A", "teks": "Semua kelereng itu dimasukkan ke dalam 7 kantong sama banyak."}, {"id": "B", "teks": "Setelah dibagi rata, setiap kantong berisi tepat 6 butir kelereng."}, {"id": "C", "teks": "Ibu membeli lagi 7 butir kelereng baru di warung."}, {"id": "D", "teks": "Rudi mengambil 6 kelereng dari atas meja."}, {"id": "E", "teks": "Mulanya ada 42 butir kelereng warna-warni di atas meja."}, {"id": "F", "teks": "Jumlah seluruh kelereng di atas meja menjadi 49 butir."}]',
 '[["E", "A", "B"]]'),

(2, '25 + 14 = ? (Susunlah cerita penjumlahan berikut!)',
 '[{"id": "A", "teks": "Pada hari Sabtu, taman baca dikunjungi oleh 25 siswa."}, {"id": "B", "teks": "Pada hari Minggu, datang lagi 14 siswa untuk membaca."}, {"id": "C", "teks": "Total pengunjung taman baca selama dua hari adalah 39 siswa."}, {"id": "D", "teks": "Pada hari Minggu, sebanyak 14 siswa pulang lebih dulu."}, {"id": "E", "teks": "Selisih pengunjung hari Sabtu dan Minggu adalah 11 siswa."}, {"id": "F", "teks": "Total pengunjung taman baca selama dua hari adalah 29 siswa."}]',
 '[["A", "B", "C"]]'),

(2, 'Hasil akhirnya adalah 45. Susunlah cerita yang menghasilkan jawaban 45!',
 '[{"id": "A", "teks": "Di ruang kelas 4 terdapat 5 baris meja belajar."}, {"id": "B", "teks": "Setiap baris disusun rapi sebanyak 9 buah meja."}, {"id": "C", "teks": "Banyak seluruh meja belajar di kelas tersebut adalah 45 buah."}, {"id": "D", "teks": "Sebanyak 9 meja dipindahkan ke ruang sebelah."}, {"id": "E", "teks": "Banyak seluruh meja belajar di kelas tersebut adalah 14 buah."}, {"id": "F", "teks": "Banyak seluruh meja belajar di kelas tersebut adalah 40 buah."}]',
 '[["A", "B", "C"]]'),

(2, '50 - 18 = ? (Susunlah cerita pengurangan berikut!)',
 '[{"id": "A", "teks": "Koperasi sekolah menyediakan 50 buku tulis di awal pekan."}, {"id": "B", "teks": "Selama tiga hari, terjual 18 buku tulis kepada siswa."}, {"id": "C", "teks": "Persediaan buku tulis yang masih tersisa adalah 32 buku."}, {"id": "D", "teks": "Koperasi sekolah menerima tambahan 18 buku tulis baru."}, {"id": "E", "teks": "Persediaan buku tulis di koperasi menjadi 68 buku."}, {"id": "F", "teks": "Persediaan buku tulis yang masih tersisa adalah 42 buku."}]',
 '[["A", "B", "C"]]'),

(2, 'Jawabannya adalah 40. Susunlah cerita yang menghasilkan angka 40!',
 '[{"id": "A", "teks": "Sebanyak 12 buah jeruk busuk di dalam keranjang."}, {"id": "B", "teks": "Keranjang pertama berisi 28 buah jeruk manis."}, {"id": "C", "teks": "Keranjang kedua berisi 12 buah jeruk manis."}, {"id": "D", "teks": "Jumlah seluruh jeruk di kedua keranjang itu adalah 40 buah."}, {"id": "E", "teks": "Sisa jeruk yang masih bagus adalah 16 buah."}, {"id": "F", "teks": "Jumlah seluruh jeruk di kedua keranjang itu adalah 30 buah."}]',
 '[["B", "C", "D"]]'),

(2, '6 x 13 = ? (Susunlah cerita perkalian berikut!)',
 '[{"id": "A", "teks": "Paman membeli 6 ikat buah rambutan di pasar."}, {"id": "B", "teks": "Setiap ikat memiliki 13 buah rambutan yang segar."}, {"id": "C", "teks": "Total buah rambutan yang dibeli Paman adalah 78 buah."}, {"id": "D", "teks": "Paman memberikan 13 buah rambutan kepada tetangga."}, {"id": "E", "teks": "Total buah rambutan yang dibeli Paman adalah 19 buah."}, {"id": "F", "teks": "Total buah rambutan yang dibeli Paman adalah 68 buah."}]',
 '[["A", "B", "C"]]'),

(2, 'Susunlah cerita pembagian yang menghasilkan jawaban 8!',
 '[{"id": "A", "teks": "Petugas perpustakaan merapikan 64 buku komik."}, {"id": "B", "teks": "Buku-buku itu ditaruh sama banyak ke dalam 8 rak kayu."}, {"id": "C", "teks": "Setiap rak kayu berisi tepat 8 buku komik."}, {"id": "D", "teks": "Setiap rak kayu ditambahkan lagi 8 buku baru."}, {"id": "E", "teks": "Total buku komik semuanya menjadi 72 buku."}, {"id": "F", "teks": "Setiap rak kayu berisi tepat 7 buku komik."}]',
 '[["A", "B", "C"]]'),

-- ========================================================
-- 4. LEVEL 3: SULIT (1 & 2 Digit, 6 Kartu A-F, Multi-Kunci)
-- ========================================================
(3, 'Susunlah 3 kartu di bawah ini agar menjadi cerita matematika yang logis dan hitungannya tepat!',
 '[{"id": "A", "teks": "Kelas 4A mengumpulkan 35 botol plastik untuk didaur ulang."}, {"id": "B", "teks": "Kelas 4B mengumpulkan 27 botol plastik untuk didaur ulang."}, {"id": "C", "teks": "Gabungan botol plastik dari kedua kelas itu berjumlah 62 botol."}, {"id": "D", "teks": "Selisih botol plastik kedua kelas itu adalah 62 botol."}, {"id": "E", "teks": "Sebanyak 27 botol plastik dibuang ke tempat sampah."}, {"id": "F", "teks": "Total botol plastik dari kedua kelas adalah 52 botol."}]',
 '[["A", "B", "C"], ["B", "A", "C"]]'),

(3, '6 x 15 = 90. Susunlah cerita perkalian yang tepat untuk perhitungan tersebut!',
 '[{"id": "A", "teks": "Terdapat 6 kardus kecil di ruang guru."}, {"id": "B", "teks": "Setiap kardus berisi 15 kotak susu cokelat."}, {"id": "C", "teks": "Jumlah seluruh susu cokelat di ruang guru adalah 90 kotak."}, {"id": "D", "teks": "Guru membagikan 15 kotak susu kepada siswa."}, {"id": "E", "teks": "Jumlah seluruh susu cokelat di ruang guru adalah 80 kotak."}, {"id": "F", "teks": "Sisa susu cokelat di ruang guru adalah 9 kotak."}]',
 '[["A", "B", "C"], ["B", "A", "C"]]'),

(3, 'Manakah 3 kartu yang membentuk cerita pembagian matematika yang benar? Susunlah secara berurutan!',
 '[{"id": "A", "teks": "Semua bibit bunga itu akan ditanam di 6 taman sekolah sama rata."}, {"id": "B", "teks": "Setiap taman sekolah akan ditanami tepat 12 bibit bunga mawar."}, {"id": "C", "teks": "Tukang kebun sekolah menyiapkan 72 bibit bunga mawar."}, {"id": "D", "teks": "Setiap taman sekolah akan ditanami tepat 14 bibit bunga mawar."}, {"id": "E", "teks": "Siswa membeli lagi 6 bibit bunga mawar."}, {"id": "F", "teks": "Total bibit bunga mawar sekarang menjadi 78 bibit."}]',
 '[["C", "A", "B"]]'),

(3, 'Hasil akhirnya adalah 24. Temukan dan susunlah cerita yang menghasilkan angka 24! (Ada lebih dari satu cerita yang benar)',
 '[{"id": "A", "teks": "Ada 4 keranjang rotan yang masing-masing berisi 6 buah apel."}, {"id": "B", "teks": "Semua apel dari keranjang rotan itu digabung ke dalam satu wadah."}, {"id": "C", "teks": "Ada 72 buah apel yang dibagikan sama rata kepada 3 pedagang buah."}, {"id": "D", "teks": "Setiap pedagang menghitung jumlah apel yang baru mereka terima."}, {"id": "E", "teks": "Hasil hitungan menunjukkan jumlah tepat 24 buah apel."}, {"id": "F", "teks": "Hasil hitungan menunjukkan jumlah tepat 28 buah apel."}]',
 '[["A", "B", "E"], ["C", "D", "E"]]'),

(3, 'Susunlah kartu-kartu berikut menjadi sebuah cerita pengurangan puluhan yang benar!',
 '[{"id": "A", "teks": "Pedagang balon membawa 85 balon gas ke alun-alun."}, {"id": "B", "teks": "Sebanyak 38 balon gas dibeli oleh anak-anak."}, {"id": "C", "teks": "Balon gas yang masih tersisa pada pedagang adalah 47 balon."}, {"id": "D", "teks": "Pedagang meniup lagi 38 balon gas tambahan."}, {"id": "E", "teks": "Balon gas yang masih tersisa pada pedagang adalah 57 balon."}, {"id": "F", "teks": "Total balon pedagang sekarang menjadi 95 balon."}]',
 '[["A", "B", "C"]]'),

(3, 'Susunlah sebuah cerita matematika yang utuh dan benar dari pilihan kartu di bawah ini!',
 '[{"id": "A", "teks": "Setiap meja makan di kantin dapat ditempati oleh 14 siswa."}, {"id": "B", "teks": "Kantin sekolah memiliki 5 meja makan panjang yang terisi penuh."}, {"id": "C", "teks": "Total siswa yang sedang duduk di meja kantin adalah 70 orang."}, {"id": "D", "teks": "Total siswa yang sedang duduk di meja kantin adalah 60 orang."}, {"id": "E", "teks": "Sebanyak 5 siswa selesai makan lalu kembali ke kelas."}, {"id": "F", "teks": "Sisa siswa di kantin sekarang adalah 9 orang."}]',
 '[["A", "B", "C"], ["B", "A", "C"]]'),

(3, '96 : 8 = ? Susunlah cerita pembagian beserta hasil akhirnya yang tepat!',
 '[{"id": "A", "teks": "Petani memanen 96 buah jeruk bali dari kebun."}, {"id": "B", "teks": "Jeruk-jeruk itu dimasukkan ke dalam 8 karung dengan isi sama banyak."}, {"id": "C", "teks": "Setiap karung berisi tepat 12 buah jeruk bali."}, {"id": "D", "teks": "Setiap karung berisi tepat 14 buah jeruk bali."}, {"id": "E", "teks": "Petani menjual 8 buah jeruk bali di pinggir jalan."}, {"id": "F", "teks": "Sisa jeruk bali milik petani adalah 88 buah."}]',
 '[["A", "B", "C"]]'),

(3, 'Susunlah 3 kartu agar menjadi cerita yang menghasilkan angka 30! (Bisa cerita penjumlahan maupun pengurangan)',
 '[{"id": "A", "teks": "Di rak atas terdapat 18 buku dongeng."}, {"id": "B", "teks": "Di rak bawah terdapat 12 buku dongeng."}, {"id": "C", "teks": "Mula-mula terdapat tumpukan 45 buku dongeng di meja guru."}, {"id": "D", "teks": "Siswa kelas 4 meminjam 15 buku dongeng dari meja tersebut."}, {"id": "E", "teks": "Jumlah buku dongeng yang dihitung sekarang adalah 30 buku."}, {"id": "F", "teks": "Jumlah buku dongeng yang dihitung sekarang adalah 25 buku."}]',
 '[["A", "B", "E"], ["B", "A", "E"], ["C", "D", "E"]]'),

(3, 'Pilih dan susunlah 3 kartu bebas sehingga menjadi cerita matematika yang perhitungannya tepat!',
 '[{"id": "A", "teks": "Bus pertama membawa 46 siswa kelas 4 menuju museum."}, {"id": "B", "teks": "Bus kedua membawa 38 siswa kelas 4 menuju museum."}, {"id": "C", "teks": "Jumlah seluruh siswa di kedua bus tersebut adalah 84 orang."}, {"id": "D", "teks": "Jumlah seluruh siswa di kedua bus tersebut adalah 74 orang."}, {"id": "E", "teks": "Selisih siswa di bus pertama dan kedua adalah 84 orang."}, {"id": "F", "teks": "Sebanyak 38 siswa turun dari bus pertama."}]',
 '[["A", "B", "C"], ["B", "A", "C"]]'),

(3, 'Tantangan Terakhir! Susunlah 3 kartu di bawah ini menjadi cerita perkalian atau pembagian yang bernilai benar!',
 '[{"id": "A", "teks": "Ibu membeli 3 pak buku gambar untuk lomba mewarnai."}, {"id": "B", "teks": "Setiap pak berisi 12 buku gambar."}, {"id": "C", "teks": "Di meja lain, ada 72 buku gambar yang dibagi rata ke dalam 2 tumpukan."}, {"id": "D", "teks": "Panitia menghitung jumlah buku gambar pada satu tumpukan tersebut."}, {"id": "E", "teks": "Hasil perhitungan menunjukkan jumlah tepat 36 buku gambar."}, {"id": "F", "teks": "Hasil perhitungan menunjukkan jumlah tepat 32 buku gambar."}]',
 '[["A", "B", "E"], ["B", "A", "E"], ["C", "D", "E"]]');

-- ========================================================
-- 5. EKSTENSI FULL-STACK (AUTH, POIN, & PENGAMAN 1x LOCK)
-- Aman dijalankan ulang (idempotent) tanpa menghapus data soal lama.
-- ========================================================
ALTER TABLE admin_guru
  ADD COLUMN IF NOT EXISTS nama_lengkap TEXT DEFAULT 'Guru Monsakun',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

INSERT INTO admin_guru (username, password, nama_lengkap)
VALUES ('guru_sd', 'monsakun123', 'Guru SD Kelas 4')
ON CONFLICT (username) DO NOTHING;

ALTER TABLE soal
  ADD COLUMN IF NOT EXISTS poin INT DEFAULT 100,
  ADD COLUMN IF NOT EXISTS penjelasan TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

UPDATE soal SET poin = 100 WHERE level = 1 AND (poin IS NULL OR poin = 100);
UPDATE soal SET poin = 150 WHERE level = 2 AND (poin IS NULL OR poin = 100);
UPDATE soal SET poin = 200 WHERE level = 3 AND (poin IS NULL OR poin = 100);

ALTER TABLE siswa
  ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS rombel TEXT DEFAULT '4A',
  ADD COLUMN IF NOT EXISTS jumlah_benar INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_dikerjakan INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS durasi_detik INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS terkunci BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

CREATE TABLE IF NOT EXISTS riwayat_jawaban (
  id SERIAL PRIMARY KEY,
  siswa_id INT NOT NULL REFERENCES siswa(id) ON DELETE CASCADE,
  soal_id INT NOT NULL REFERENCES soal(id) ON DELETE CASCADE,
  level INT NOT NULL,
  kartu_dipilih JSONB NOT NULL,
  benar BOOLEAN NOT NULL,
  matched_answer_index INT DEFAULT -1,
  skor_didapat INT DEFAULT 0,
  durasi_detik INT DEFAULT 0,
  client_attempt_id TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_siswa_soal_sekali UNIQUE (siswa_id, soal_id)
);

CREATE INDEX IF NOT EXISTS idx_riwayat_client_attempt
  ON riwayat_jawaban (siswa_id, client_attempt_id);

-- ========================================================
-- 6. MULTI-SEKOLAH, ISOLASI GURU, KEPEMILIKAN SOAL, & RESET MINGGUAN
-- Aman dijalankan ulang (idempotent) tanpa menghapus data soal lama.
-- ========================================================
CREATE TABLE IF NOT EXISTS sekolah (
  id SERIAL PRIMARY KEY,
  nama_sekolah TEXT NOT NULL,
  kode_sekolah TEXT NOT NULL UNIQUE,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO sekolah (nama_sekolah, kode_sekolah, is_public) VALUES
  ('Umum', 'UMUM', TRUE),
  ('SDN Uji Coba', 'SDNUJICOBA_MONSAKUN25', FALSE)
ON CONFLICT (kode_sekolah) DO NOTHING;

ALTER TABLE admin_guru
  ADD COLUMN IF NOT EXISTS sekolah_id INT REFERENCES sekolah(id) ON DELETE RESTRICT;

UPDATE admin_guru
SET sekolah_id = (SELECT id FROM sekolah WHERE kode_sekolah = 'SDNUJICOBA_MONSAKUN25' LIMIT 1)
WHERE sekolah_id IS NULL;

ALTER TABLE siswa
  ADD COLUMN IF NOT EXISTS sekolah_id INT REFERENCES sekolah(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS guru_id INT REFERENCES admin_guru(id) ON DELETE SET NULL;

UPDATE siswa
SET
  sekolah_id = (SELECT id FROM sekolah WHERE kode_sekolah = 'UMUM' LIMIT 1),
  guru_id = NULL,
  rombel = 'Umum'
WHERE sekolah_id IS NULL;

ALTER TABLE soal
  ADD COLUMN IF NOT EXISTS created_by_guru_id INT REFERENCES admin_guru(id) ON DELETE SET NULL;

ALTER TABLE riwayat_jawaban
  ADD COLUMN IF NOT EXISTS periode_minggu TEXT NOT NULL DEFAULT 'PERMANENT';

ALTER TABLE riwayat_jawaban
  DROP CONSTRAINT IF EXISTS uq_siswa_soal_sekali;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'uq_siswa_soal_periode'
  ) THEN
    ALTER TABLE riwayat_jawaban
      ADD CONSTRAINT uq_siswa_soal_periode UNIQUE (siswa_id, soal_id, periode_minggu);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_admin_guru_sekolah
  ON admin_guru (sekolah_id);

CREATE INDEX IF NOT EXISTS idx_siswa_sekolah_guru
  ON siswa (sekolah_id, guru_id);

CREATE INDEX IF NOT EXISTS idx_soal_created_by_guru
  ON soal (created_by_guru_id);

CREATE INDEX IF NOT EXISTS idx_riwayat_siswa_periode
  ON riwayat_jawaban (siswa_id, periode_minggu);

-- Izin akses PostgREST Supabase pada tabel & sequence sekolah + refresh schema cache
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.sekolah TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON SEQUENCE public.sekolah_id_seq TO anon, authenticated, service_role;
NOTIFY pgrst, 'reload schema';

-- ========================================================
-- 7. OPSIONAL: KEAMANAN ROW LEVEL SECURITY (RLS) SUPABASE
-- Jalankan bagian ini jika backend terhubung menggunakan SUPABASE_SERVICE_ROLE_KEY
-- agar akses langsung dari client browser menggunakan anon key diblokir otomatis.
-- ========================================================
-- ALTER TABLE sekolah ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE admin_guru ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE soal ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE siswa ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE riwayat_jawaban ENABLE ROW LEVEL SECURITY;