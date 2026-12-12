/**
 * 30 Soal Monsakun tersinkronisasi 100% dengan database/database_monsakun.sql & database/soal_rows.csv.
 * - Level 1 (lvl-1 / mudah) : 10 soal (ID q-1..q-10, 100 poin)
 * - Level 2 (lvl-2 / sedang): 10 soal (ID q-11..q-20, 150 poin)
 * - Level 3 (lvl-3 / sulit) : 10 soal (ID q-21..q-30, 200 poin, mendukung multi-jawaban)
 */

const questionsSeed = [
  {
    "id": "q-1",
    "dbId": 1,
    "levelId": "lvl-1",
    "order": 1,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "+",
    "title": "Soal 1 (Level 1)",
    "instruction": "5 + 3 = ? (Susunlah cerita penjumlahan beserta hasilnya!)",
    "targetEquation": "5 + 3 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Raka memiliki 5 butir kelereng di kantong.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Kakak memberikan 3 butir kelereng lagi kepada Raka.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Sekarang jumlah kelereng Raka semuanya adalah 8 butir.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Sekarang sisa kelereng Raka adalah 2 butir.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Raka kehilangan 3 butir kelereng di halaman.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sekarang jumlah kelereng Raka semuanya adalah 9 butir.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 5 + 3 = ?."
  },
  {
    "id": "q-2",
    "dbId": 2,
    "levelId": "lvl-1",
    "order": 2,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "-",
    "title": "Soal 2 (Level 1)",
    "instruction": "9 - 4 = ? (Susunlah cerita pengurangan beserta hasilnya!)",
    "targetEquation": "9 - 4 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Ibu menggoreng 9 potong pisang.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Sebanyak 4 potong pisang dimakan oleh adik.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Pisang goreng yang tersisa di piring ada 5 potong.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Jumlah seluruh pisang goreng menjadi 13 potong.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Ibu menggoreng lagi 4 potong pisang.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Pisang goreng yang tersisa di piring ada 6 potong.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 9 - 4 = ?."
  },
  {
    "id": "q-3",
    "dbId": 3,
    "levelId": "lvl-1",
    "order": 3,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "+",
    "title": "Soal 3 (Level 1)",
    "instruction": "6 + 2 = ? (Susunlah cerita penjumlahan beserta hasilnya!)",
    "targetEquation": "6 + 2 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Di meja belajar terdapat 6 buku cerita.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Ayah menaruh 2 buku cerita baru di meja itu.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Jumlah buku cerita di meja sekarang menjadi 8 buku.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Ayah mengambil 2 buku cerita dari meja tersebut.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Sisa buku cerita di meja sekarang ada 4 buku.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Jumlah buku cerita di meja sekarang menjadi 7 buku.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 6 + 2 = ?."
  },
  {
    "id": "q-4",
    "dbId": 4,
    "levelId": "lvl-1",
    "order": 4,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "-",
    "title": "Soal 4 (Level 1)",
    "instruction": "8 - 3 = ? (Susunlah cerita pengurangan beserta hasilnya!)",
    "targetEquation": "8 - 3 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Sinta membeli lagi 3 pensil di koperasi.",
        "role": "distractor"
      },
      {
        "id": "B",
        "text": "Sinta mempunyai 8 batang pensil warna.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Ia meminjamkan 3 pensilnya kepada teman.",
        "role": "story"
      },
      {
        "id": "D",
        "text": "Sisa pensil warna di kotak Sinta sekarang ada 5 batang.",
        "role": "conclusion"
      },
      {
        "id": "E",
        "text": "Jumlah pensil warna Sinta semuanya menjadi 11 batang.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sisa pensil warna di kotak Sinta sekarang ada 4 batang.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "B",
        "C",
        "D"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 8 - 3 = ?."
  },
  {
    "id": "q-5",
    "dbId": 5,
    "levelId": "lvl-1",
    "order": 5,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "+",
    "title": "Soal 5 (Level 1)",
    "instruction": "4 + 5 = ? (Susunlah cerita penjumlahan beserta hasilnya!)",
    "targetEquation": "4 + 5 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Pak Budi memetik 4 buah mangga di pagi hari.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Pada sore hari, ia memetik lagi 5 buah mangga.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Total mangga yang dipetik Pak Budi adalah 9 buah.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Mangga Pak Budi yang tersisa tinggal 1 buah.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Sebanyak 5 buah mangga diberikan kepada tetangga.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Total mangga yang dipetik Pak Budi adalah 8 buah.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 4 + 5 = ?."
  },
  {
    "id": "q-6",
    "dbId": 6,
    "levelId": "lvl-1",
    "order": 6,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "-",
    "title": "Soal 6 (Level 1)",
    "instruction": "7 - 2 = ? (Susunlah cerita pengurangan beserta hasilnya!)",
    "targetEquation": "7 - 2 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Lani memiliki pita sepanjang 7 meter.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Pita tersebut dipotong 2 meter untuk mengikat kado.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Panjang pita Lani yang masih tersisa adalah 5 meter.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Lani membeli lagi pita sepanjang 2 meter.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Panjang seluruh pita Lani menjadi 9 meter.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Panjang pita Lani yang masih tersisa adalah 4 meter.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 7 - 2 = ?."
  },
  {
    "id": "q-7",
    "dbId": 7,
    "levelId": "lvl-1",
    "order": 7,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "+",
    "title": "Soal 7 (Level 1)",
    "instruction": "7 + 6 = ? (Susunlah cerita penjumlahan beserta hasilnya!)",
    "targetEquation": "7 + 6 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Di akuarium terdapat 7 ekor ikan mas.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Kakak memasukkan 6 ekor ikan mas lagi ke akuarium.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Jumlah ikan mas di akuarium sekarang ada 13 ekor.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Jumlah ikan mas di akuarium sekarang tinggal 1 ekor.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Kakak memindahkan 6 ekor ikan mas ke kolam kecil.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Jumlah ikan mas di akuarium sekarang ada 12 ekor.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 7 + 6 = ?."
  },
  {
    "id": "q-8",
    "dbId": 8,
    "levelId": "lvl-1",
    "order": 8,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "-",
    "title": "Soal 8 (Level 1)",
    "instruction": "9 - 6 = ? (Susunlah cerita pengurangan beserta hasilnya!)",
    "targetEquation": "9 - 6 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Ibu membawa 9 kotak susu ke taman.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Sebanyak 6 kotak susu diminum oleh anak-anak.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Sisa susu kotak yang belum diminum ada 3 kotak.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Ibu membeli tambahan 6 kotak susu di warung.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Total susu kotak yang dibawa Ibu menjadi 15 kotak.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sisa susu kotak yang belum diminum ada 4 kotak.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 9 - 6 = ?."
  },
  {
    "id": "q-9",
    "dbId": 9,
    "levelId": "lvl-1",
    "order": 9,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "+",
    "title": "Soal 9 (Level 1)",
    "instruction": "8 + 4 = ? (Susunlah cerita penjumlahan beserta hasilnya!)",
    "targetEquation": "8 + 4 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Kelompok belajar terdiri dari 8 siswa laki-laki.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Sebanyak 4 siswa izin pulang lebih awal.",
        "role": "distractor"
      },
      {
        "id": "C",
        "text": "Selain itu, ada 4 siswa perempuan di kelompok tersebut.",
        "role": "story"
      },
      {
        "id": "D",
        "text": "Total seluruh anggota kelompok belajar itu adalah 12 siswa.",
        "role": "conclusion"
      },
      {
        "id": "E",
        "text": "Sisa siswa yang masih belajar ada 4 orang.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Total seluruh anggota kelompok belajar itu adalah 11 siswa.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "C",
        "D"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 8 + 4 = ?."
  },
  {
    "id": "q-10",
    "dbId": 10,
    "levelId": "lvl-1",
    "order": 10,
    "grade": 4,
    "difficulty": "mudah",
    "operationType": "-",
    "title": "Soal 10 (Level 1)",
    "instruction": "8 - 5 = ? (Susunlah cerita pengurangan beserta hasilnya!)",
    "targetEquation": "8 - 5 = ?",
    "requiredCards": 3,
    "points": 100,
    "cards": [
      {
        "id": "A",
        "text": "Dodi memiliki 8 lembar stiker bergambar hewan.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Ia menempelkan 5 lembar stikernya ke buku gambar.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Stiker Dodi yang belum ditempel masih tersisa 3 lembar.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Stiker Dodi bertambah menjadi 13 lembar.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Ayah membelikan 5 lembar stiker baru untuk Dodi.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Stiker Dodi yang belum ditempel masih tersisa 2 lembar.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 8 - 5 = ?."
  },
  {
    "id": "q-11",
    "dbId": 11,
    "levelId": "lvl-2",
    "order": 1,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "×",
    "title": "Soal 1 (Level 2)",
    "instruction": "4 x 12 = ? (Susunlah cerita perkalian beserta hasilnya!)",
    "targetEquation": "4 x 12 = ?",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Bu Guru menyiapkan 4 kotak pensil untuk hadiah.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Setiap kotak berisi 12 batang pensil.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Jumlah seluruh pensil yang disiapkan adalah 48 batang.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Bu Guru membagikan 12 batang pensil kepada siswa.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Jumlah seluruh pensil yang disiapkan adalah 16 batang.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sisa pensil Bu Guru sekarang tinggal 8 batang.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 4 x 12 = ?."
  },
  {
    "id": "q-12",
    "dbId": 12,
    "levelId": "lvl-2",
    "order": 2,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "campuran",
    "title": "Soal 2 (Level 2)",
    "instruction": "Jawabannya adalah 15. Susunlah cerita yang menghasilkan angka 15!",
    "targetEquation": "Jawabannya adalah 15. Susunlah cerita yang menghasilkan angka 15!",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Toko roti membuat 24 potong kue cokelat.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Sebanyak 9 potong kue terjual pada pagi hari.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Sisa kue cokelat yang belum terjual ada 15 potong.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Toko itu membuat lagi 9 potong kue pada siang hari.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Sisa kue cokelat di toko adalah 33 potong.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sisa kue cokelat yang belum terjual ada 14 potong.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Jawabannya adalah 15. Susunlah cerita yang menghasilkan angka 15!."
  },
  {
    "id": "q-13",
    "dbId": 13,
    "levelId": "lvl-2",
    "order": 3,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "÷",
    "title": "Soal 3 (Level 2)",
    "instruction": "36 : 4 = ? (Susunlah cerita pembagian beserta hasilnya!)",
    "targetEquation": "36 : 4 = ?",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Pak Guru membawa 36 lembar kertas lipat.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Kertas itu dibagikan sama rata kepada 4 kelompok belajar.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Setiap kelompok menerima 9 lembar kertas lipat.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Setiap kelompok mengumpulkan lagi 4 lembar kertas lipat.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Setiap kelompok menerima 32 lembar kertas lipat.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Setiap kelompok menerima 8 lembar kertas lipat.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 36 : 4 = ?."
  },
  {
    "id": "q-14",
    "dbId": 14,
    "levelId": "lvl-2",
    "order": 4,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "campuran",
    "title": "Soal 4 (Level 2)",
    "instruction": "Jawabannya adalah 6. Bikinlah cerita yang menghasilkan angka 6!",
    "targetEquation": "Jawabannya adalah 6. Bikinlah cerita yang menghasilkan angka 6!",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Semua kelereng itu dimasukkan ke dalam 7 kantong sama banyak.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Setelah dibagi rata, setiap kantong berisi tepat 6 butir kelereng.",
        "role": "conclusion"
      },
      {
        "id": "C",
        "text": "Ibu membeli lagi 7 butir kelereng baru di warung.",
        "role": "distractor"
      },
      {
        "id": "D",
        "text": "Rudi mengambil 6 kelereng dari atas meja.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Mulanya ada 42 butir kelereng warna-warni di atas meja.",
        "role": "story"
      },
      {
        "id": "F",
        "text": "Jumlah seluruh kelereng di atas meja menjadi 49 butir.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "E",
        "A",
        "B"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Jawabannya adalah 6. Bikinlah cerita yang menghasilkan angka 6!."
  },
  {
    "id": "q-15",
    "dbId": 15,
    "levelId": "lvl-2",
    "order": 5,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "+",
    "title": "Soal 5 (Level 2)",
    "instruction": "25 + 14 = ? (Susunlah cerita penjumlahan berikut!)",
    "targetEquation": "25 + 14 = ?",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Pada hari Sabtu, taman baca dikunjungi oleh 25 siswa.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Pada hari Minggu, datang lagi 14 siswa untuk membaca.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Total pengunjung taman baca selama dua hari adalah 39 siswa.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Pada hari Minggu, sebanyak 14 siswa pulang lebih dulu.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Selisih pengunjung hari Sabtu dan Minggu adalah 11 siswa.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Total pengunjung taman baca selama dua hari adalah 29 siswa.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 25 + 14 = ?."
  },
  {
    "id": "q-16",
    "dbId": 16,
    "levelId": "lvl-2",
    "order": 6,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "campuran",
    "title": "Soal 6 (Level 2)",
    "instruction": "Hasil akhirnya adalah 45. Susunlah cerita yang menghasilkan jawaban 45!",
    "targetEquation": "Hasil akhirnya adalah 45. Susunlah cerita yang menghasilkan jawaban 45!",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Di ruang kelas 4 terdapat 5 baris meja belajar.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Setiap baris disusun rapi sebanyak 9 buah meja.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Banyak seluruh meja belajar di kelas tersebut adalah 45 buah.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Sebanyak 9 meja dipindahkan ke ruang sebelah.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Banyak seluruh meja belajar di kelas tersebut adalah 14 buah.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Banyak seluruh meja belajar di kelas tersebut adalah 40 buah.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Hasil akhirnya adalah 45. Susunlah cerita yang menghasilkan jawaban 45!."
  },
  {
    "id": "q-17",
    "dbId": 17,
    "levelId": "lvl-2",
    "order": 7,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "-",
    "title": "Soal 7 (Level 2)",
    "instruction": "50 - 18 = ? (Susunlah cerita pengurangan berikut!)",
    "targetEquation": "50 - 18 = ?",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Koperasi sekolah menyediakan 50 buku tulis di awal pekan.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Selama tiga hari, terjual 18 buku tulis kepada siswa.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Persediaan buku tulis yang masih tersisa adalah 32 buku.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Koperasi sekolah menerima tambahan 18 buku tulis baru.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Persediaan buku tulis di koperasi menjadi 68 buku.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Persediaan buku tulis yang masih tersisa adalah 42 buku.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 50 - 18 = ?."
  },
  {
    "id": "q-18",
    "dbId": 18,
    "levelId": "lvl-2",
    "order": 8,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "campuran",
    "title": "Soal 8 (Level 2)",
    "instruction": "Jawabannya adalah 40. Susunlah cerita yang menghasilkan angka 40!",
    "targetEquation": "Jawabannya adalah 40. Susunlah cerita yang menghasilkan angka 40!",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Sebanyak 12 buah jeruk busuk di dalam keranjang.",
        "role": "distractor"
      },
      {
        "id": "B",
        "text": "Keranjang pertama berisi 28 buah jeruk manis.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Keranjang kedua berisi 12 buah jeruk manis.",
        "role": "story"
      },
      {
        "id": "D",
        "text": "Jumlah seluruh jeruk di kedua keranjang itu adalah 40 buah.",
        "role": "conclusion"
      },
      {
        "id": "E",
        "text": "Sisa jeruk yang masih bagus adalah 16 buah.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Jumlah seluruh jeruk di kedua keranjang itu adalah 30 buah.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "B",
        "C",
        "D"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Jawabannya adalah 40. Susunlah cerita yang menghasilkan angka 40!."
  },
  {
    "id": "q-19",
    "dbId": 19,
    "levelId": "lvl-2",
    "order": 9,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "×",
    "title": "Soal 9 (Level 2)",
    "instruction": "6 x 13 = ? (Susunlah cerita perkalian berikut!)",
    "targetEquation": "6 x 13 = ?",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Paman membeli 6 ikat buah rambutan di pasar.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Setiap ikat memiliki 13 buah rambutan yang segar.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Total buah rambutan yang dibeli Paman adalah 78 buah.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Paman memberikan 13 buah rambutan kepada tetangga.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Total buah rambutan yang dibeli Paman adalah 19 buah.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Total buah rambutan yang dibeli Paman adalah 68 buah.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 6 x 13 = ?."
  },
  {
    "id": "q-20",
    "dbId": 20,
    "levelId": "lvl-2",
    "order": 10,
    "grade": 4,
    "difficulty": "sedang",
    "operationType": "÷",
    "title": "Soal 10 (Level 2)",
    "instruction": "Susunlah cerita pembagian yang menghasilkan jawaban 8!",
    "targetEquation": "Susunlah cerita pembagian yang menghasilkan jawaban 8!",
    "requiredCards": 3,
    "points": 150,
    "cards": [
      {
        "id": "A",
        "text": "Petugas perpustakaan merapikan 64 buku komik.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Buku-buku itu ditaruh sama banyak ke dalam 8 rak kayu.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Setiap rak kayu berisi tepat 8 buku komik.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Setiap rak kayu ditambahkan lagi 8 buku baru.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Total buku komik semuanya menjadi 72 buku.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Setiap rak kayu berisi tepat 7 buku komik.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Susunlah cerita pembagian yang menghasilkan jawaban 8!."
  },
  {
    "id": "q-21",
    "dbId": 21,
    "levelId": "lvl-3",
    "order": 1,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "campuran",
    "title": "Soal 1 (Level 3)",
    "instruction": "Susunlah 3 kartu di bawah ini agar menjadi cerita matematika yang logis dan hitungannya tepat!",
    "targetEquation": "Susunlah 3 kartu di bawah ini agar menjadi cerita matematika yang logis dan hitungannya tepat!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Kelas 4A mengumpulkan 35 botol plastik untuk didaur ulang.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Kelas 4B mengumpulkan 27 botol plastik untuk didaur ulang.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Gabungan botol plastik dari kedua kelas itu berjumlah 62 botol.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Selisih botol plastik kedua kelas itu adalah 62 botol.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Sebanyak 27 botol plastik dibuang ke tempat sampah.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Total botol plastik dari kedua kelas adalah 52 botol.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ],
      [
        "B",
        "A",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Susunlah 3 kartu di bawah ini agar menjadi cerita matematika yang logis dan hitungannya tepat!."
  },
  {
    "id": "q-22",
    "dbId": 22,
    "levelId": "lvl-3",
    "order": 2,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "×",
    "title": "Soal 2 (Level 3)",
    "instruction": "6 x 15 = 90. Susunlah cerita perkalian yang tepat untuk perhitungan tersebut!",
    "targetEquation": "6 x 15 = 90. Susunlah cerita perkalian yang tepat untuk perhitungan tersebut!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Terdapat 6 kardus kecil di ruang guru.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Setiap kardus berisi 15 kotak susu cokelat.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Jumlah seluruh susu cokelat di ruang guru adalah 90 kotak.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Guru membagikan 15 kotak susu kepada siswa.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Jumlah seluruh susu cokelat di ruang guru adalah 80 kotak.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sisa susu cokelat di ruang guru adalah 9 kotak.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ],
      [
        "B",
        "A",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 6 x 15 = 90. Susunlah cerita perkalian yang tepat untuk perhitungan tersebut!."
  },
  {
    "id": "q-23",
    "dbId": 23,
    "levelId": "lvl-3",
    "order": 3,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "÷",
    "title": "Soal 3 (Level 3)",
    "instruction": "Manakah 3 kartu yang membentuk cerita pembagian matematika yang benar? Susunlah secara berurutan!",
    "targetEquation": "Manakah 3 kartu yang membentuk cerita pembagian matematika yang benar? Susunlah secara berurutan!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Semua bibit bunga itu akan ditanam di 6 taman sekolah sama rata.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Setiap taman sekolah akan ditanami tepat 12 bibit bunga mawar.",
        "role": "conclusion"
      },
      {
        "id": "C",
        "text": "Tukang kebun sekolah menyiapkan 72 bibit bunga mawar.",
        "role": "story"
      },
      {
        "id": "D",
        "text": "Setiap taman sekolah akan ditanami tepat 14 bibit bunga mawar.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Siswa membeli lagi 6 bibit bunga mawar.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Total bibit bunga mawar sekarang menjadi 78 bibit.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "C",
        "A",
        "B"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Manakah 3 kartu yang membentuk cerita pembagian matematika yang benar? Susunlah secara berurutan!."
  },
  {
    "id": "q-24",
    "dbId": 24,
    "levelId": "lvl-3",
    "order": 4,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "campuran",
    "title": "Soal 4 (Level 3)",
    "instruction": "Hasil akhirnya adalah 24. Temukan dan susunlah cerita yang menghasilkan angka 24! (Ada lebih dari satu cerita yang benar)",
    "targetEquation": "Hasil akhirnya adalah 24. Temukan dan susunlah cerita yang menghasilkan angka 24!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Ada 4 keranjang rotan yang masing-masing berisi 6 buah apel.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Semua apel dari keranjang rotan itu digabung ke dalam satu wadah.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Ada 72 buah apel yang dibagikan sama rata kepada 3 pedagang buah.",
        "role": "story"
      },
      {
        "id": "D",
        "text": "Setiap pedagang menghitung jumlah apel yang baru mereka terima.",
        "role": "story"
      },
      {
        "id": "E",
        "text": "Hasil hitungan menunjukkan jumlah tepat 24 buah apel.",
        "role": "conclusion"
      },
      {
        "id": "F",
        "text": "Hasil hitungan menunjukkan jumlah tepat 28 buah apel.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "E"
      ],
      [
        "C",
        "D",
        "E"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Hasil akhirnya adalah 24. Temukan dan susunlah cerita yang menghasilkan angka 24!."
  },
  {
    "id": "q-25",
    "dbId": 25,
    "levelId": "lvl-3",
    "order": 5,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "campuran",
    "title": "Soal 5 (Level 3)",
    "instruction": "Susunlah kartu-kartu berikut menjadi sebuah cerita pengurangan puluhan yang benar!",
    "targetEquation": "Susunlah kartu-kartu berikut menjadi sebuah cerita pengurangan puluhan yang benar!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Pedagang balon membawa 85 balon gas ke alun-alun.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Sebanyak 38 balon gas dibeli oleh anak-anak.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Balon gas yang masih tersisa pada pedagang adalah 47 balon.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Pedagang meniup lagi 38 balon gas tambahan.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Balon gas yang masih tersisa pada pedagang adalah 57 balon.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Total balon pedagang sekarang menjadi 95 balon.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Susunlah kartu-kartu berikut menjadi sebuah cerita pengurangan puluhan yang benar!."
  },
  {
    "id": "q-26",
    "dbId": 26,
    "levelId": "lvl-3",
    "order": 6,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "campuran",
    "title": "Soal 6 (Level 3)",
    "instruction": "Susunlah sebuah cerita matematika yang utuh dan benar dari pilihan kartu di bawah ini!",
    "targetEquation": "Susunlah sebuah cerita matematika yang utuh dan benar dari pilihan kartu di bawah ini!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Setiap meja makan di kantin dapat ditempati oleh 14 siswa.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Kantin sekolah memiliki 5 meja makan panjang yang terisi penuh.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Total siswa yang sedang duduk di meja kantin adalah 70 orang.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Total siswa yang sedang duduk di meja kantin adalah 60 orang.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Sebanyak 5 siswa selesai makan lalu kembali ke kelas.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sisa siswa di kantin sekarang adalah 9 orang.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ],
      [
        "B",
        "A",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Susunlah sebuah cerita matematika yang utuh dan benar dari pilihan kartu di bawah ini!."
  },
  {
    "id": "q-27",
    "dbId": 27,
    "levelId": "lvl-3",
    "order": 7,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "÷",
    "title": "Soal 7 (Level 3)",
    "instruction": "96 : 8 = ? Susunlah cerita pembagian beserta hasil akhirnya yang tepat!",
    "targetEquation": "96 : 8 = ? Susunlah cerita pembagian beserta hasil akhirnya yang tepat!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Petani memanen 96 buah jeruk bali dari kebun.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Jeruk-jeruk itu dimasukkan ke dalam 8 karung dengan isi sama banyak.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Setiap karung berisi tepat 12 buah jeruk bali.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Setiap karung berisi tepat 14 buah jeruk bali.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Petani menjual 8 buah jeruk bali di pinggir jalan.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sisa jeruk bali milik petani adalah 88 buah.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk 96 : 8 = ? Susunlah cerita pembagian beserta hasil akhirnya yang tepat!."
  },
  {
    "id": "q-28",
    "dbId": 28,
    "levelId": "lvl-3",
    "order": 8,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "campuran",
    "title": "Soal 8 (Level 3)",
    "instruction": "Susunlah 3 kartu agar menjadi cerita yang menghasilkan angka 30! (Bisa cerita penjumlahan maupun pengurangan)",
    "targetEquation": "Susunlah 3 kartu agar menjadi cerita yang menghasilkan angka 30!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Di rak atas terdapat 18 buku dongeng.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Di rak bawah terdapat 12 buku dongeng.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Mula-mula terdapat tumpukan 45 buku dongeng di meja guru.",
        "role": "story"
      },
      {
        "id": "D",
        "text": "Siswa kelas 4 meminjam 15 buku dongeng dari meja tersebut.",
        "role": "story"
      },
      {
        "id": "E",
        "text": "Jumlah buku dongeng yang dihitung sekarang adalah 30 buku.",
        "role": "conclusion"
      },
      {
        "id": "F",
        "text": "Jumlah buku dongeng yang dihitung sekarang adalah 25 buku.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "E"
      ],
      [
        "B",
        "A",
        "E"
      ],
      [
        "C",
        "D",
        "E"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Susunlah 3 kartu agar menjadi cerita yang menghasilkan angka 30!."
  },
  {
    "id": "q-29",
    "dbId": 29,
    "levelId": "lvl-3",
    "order": 9,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "campuran",
    "title": "Soal 9 (Level 3)",
    "instruction": "Pilih dan susunlah 3 kartu bebas sehingga menjadi cerita matematika yang perhitungannya tepat!",
    "targetEquation": "Pilih dan susunlah 3 kartu bebas sehingga menjadi cerita matematika yang perhitungannya tepat!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Bus pertama membawa 46 siswa kelas 4 menuju museum.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Bus kedua membawa 38 siswa kelas 4 menuju museum.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Jumlah seluruh siswa di kedua bus tersebut adalah 84 orang.",
        "role": "conclusion"
      },
      {
        "id": "D",
        "text": "Jumlah seluruh siswa di kedua bus tersebut adalah 74 orang.",
        "role": "distractor"
      },
      {
        "id": "E",
        "text": "Selisih siswa di bus pertama dan kedua adalah 84 orang.",
        "role": "distractor"
      },
      {
        "id": "F",
        "text": "Sebanyak 38 siswa turun dari bus pertama.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "C"
      ],
      [
        "B",
        "A",
        "C"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Pilih dan susunlah 3 kartu bebas sehingga menjadi cerita matematika yang perhitungannya tepat!."
  },
  {
    "id": "q-30",
    "dbId": 30,
    "levelId": "lvl-3",
    "order": 10,
    "grade": 4,
    "difficulty": "sulit",
    "operationType": "campuran",
    "title": "Soal 10 (Level 3)",
    "instruction": "Tantangan Terakhir! Susunlah 3 kartu di bawah ini menjadi cerita perkalian atau pembagian yang bernilai benar!",
    "targetEquation": "Tantangan Terakhir! Susunlah 3 kartu di bawah ini menjadi cerita perkalian atau pembagian yang bernilai benar!",
    "requiredCards": 3,
    "points": 200,
    "cards": [
      {
        "id": "A",
        "text": "Ibu membeli 3 pak buku gambar untuk lomba mewarnai.",
        "role": "story"
      },
      {
        "id": "B",
        "text": "Setiap pak berisi 12 buku gambar.",
        "role": "story"
      },
      {
        "id": "C",
        "text": "Di meja lain, ada 72 buku gambar yang dibagi rata ke dalam 2 tumpukan.",
        "role": "story"
      },
      {
        "id": "D",
        "text": "Panitia menghitung jumlah buku gambar pada satu tumpukan tersebut.",
        "role": "story"
      },
      {
        "id": "E",
        "text": "Hasil perhitungan menunjukkan jumlah tepat 36 buku gambar.",
        "role": "conclusion"
      },
      {
        "id": "F",
        "text": "Hasil perhitungan menunjukkan jumlah tepat 32 buku gambar.",
        "role": "distractor"
      }
    ],
    "validAnswers": [
      [
        "A",
        "B",
        "E"
      ],
      [
        "B",
        "A",
        "E"
      ],
      [
        "C",
        "D",
        "E"
      ]
    ],
    "explanation": "Susunan yang tepat mengikuti urutan cerita matematika untuk Tantangan Terakhir! Susunlah 3 kartu di bawah ini menjadi cerita perkalian atau pembagian yang bernilai benar!."
  }
];

module.exports = { questionsSeed };
