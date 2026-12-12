// Bundled practice seed ONLY for Guest/Latihan mode or pre-cache fallback.
export const PRACTICE_LEVELS = [
  {
    "id": "lvl-1",
    "levelNumber": 1,
    "title": "Level 1: Mudah (1 Digit)",
    "description": "Menyusun soal cerita Kelas 4 SD tingkat mudah menggunakan 6 kartu kalimat (penjumlahan & pengurangan 1 digit).",
    "targetGrade": 4,
    "difficulty": "mudah",
    "operationTypes": [
      "+",
      "-"
    ],
    "minCorrectToUnlockNext": 7,
    "pointsPerQuestion": 100,
    "isActive": true,
    "createdAt": "2026-11-01T08:00:00.000Z",
    "totalQuestions": 10
  },
  {
    "id": "lvl-2",
    "levelNumber": 2,
    "title": "Level 2: Sedang (1 & 2 Digit)",
    "description": "Menyusun soal cerita Kelas 4 SD tingkat sedang dengan operasi (+, -, ×, ÷) bilangan 1 & 2 digit.",
    "targetGrade": 4,
    "difficulty": "sedang",
    "operationTypes": [
      "+",
      "-",
      "×",
      "÷"
    ],
    "minCorrectToUnlockNext": 7,
    "pointsPerQuestion": 150,
    "isActive": true,
    "createdAt": "2026-11-01T08:05:00.000Z",
    "totalQuestions": 10
  },
  {
    "id": "lvl-3",
    "levelNumber": 3,
    "title": "Level 3: Sulit (Multi-Jawaban)",
    "description": "Menyusun soal cerita Kelas 4 SD tingkat sulit dengan operasi (+, -, ×, ÷) dan beberapa variasi jawaban benar.",
    "targetGrade": 4,
    "difficulty": "sulit",
    "operationTypes": [
      "+",
      "-",
      "×",
      "÷",
      "campuran"
    ],
    "minCorrectToUnlockNext": 0,
    "pointsPerQuestion": 200,
    "isActive": true,
    "createdAt": "2026-11-01T08:10:00.000Z",
    "totalQuestions": 10
  }
];

export const PRACTICE_QUESTIONS = [
  {
    "id": "q-1",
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Raka memiliki 5 butir kelereng di kantong."
      },
      {
        "id": "B",
        "text": "Kakak memberikan 3 butir kelereng lagi kepada Raka."
      },
      {
        "id": "C",
        "text": "Sekarang jumlah kelereng Raka semuanya adalah 8 butir."
      },
      {
        "id": "D",
        "text": "Sekarang sisa kelereng Raka adalah 2 butir."
      },
      {
        "id": "E",
        "text": "Raka kehilangan 3 butir kelereng di halaman."
      },
      {
        "id": "F",
        "text": "Sekarang jumlah kelereng Raka semuanya adalah 9 butir."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Ibu menggoreng 9 potong pisang."
      },
      {
        "id": "B",
        "text": "Sebanyak 4 potong pisang dimakan oleh adik."
      },
      {
        "id": "C",
        "text": "Pisang goreng yang tersisa di piring ada 5 potong."
      },
      {
        "id": "D",
        "text": "Jumlah seluruh pisang goreng menjadi 13 potong."
      },
      {
        "id": "E",
        "text": "Ibu menggoreng lagi 4 potong pisang."
      },
      {
        "id": "F",
        "text": "Pisang goreng yang tersisa di piring ada 6 potong."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Di meja belajar terdapat 6 buku cerita."
      },
      {
        "id": "B",
        "text": "Ayah menaruh 2 buku cerita baru di meja itu."
      },
      {
        "id": "C",
        "text": "Jumlah buku cerita di meja sekarang menjadi 8 buku."
      },
      {
        "id": "D",
        "text": "Ayah mengambil 2 buku cerita dari meja tersebut."
      },
      {
        "id": "E",
        "text": "Sisa buku cerita di meja sekarang ada 4 buku."
      },
      {
        "id": "F",
        "text": "Jumlah buku cerita di meja sekarang menjadi 7 buku."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Sinta membeli lagi 3 pensil di koperasi."
      },
      {
        "id": "B",
        "text": "Sinta mempunyai 8 batang pensil warna."
      },
      {
        "id": "C",
        "text": "Ia meminjamkan 3 pensilnya kepada teman."
      },
      {
        "id": "D",
        "text": "Sisa pensil warna di kotak Sinta sekarang ada 5 batang."
      },
      {
        "id": "E",
        "text": "Jumlah pensil warna Sinta semuanya menjadi 11 batang."
      },
      {
        "id": "F",
        "text": "Sisa pensil warna di kotak Sinta sekarang ada 4 batang."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Pak Budi memetik 4 buah mangga di pagi hari."
      },
      {
        "id": "B",
        "text": "Pada sore hari, ia memetik lagi 5 buah mangga."
      },
      {
        "id": "C",
        "text": "Total mangga yang dipetik Pak Budi adalah 9 buah."
      },
      {
        "id": "D",
        "text": "Mangga Pak Budi yang tersisa tinggal 1 buah."
      },
      {
        "id": "E",
        "text": "Sebanyak 5 buah mangga diberikan kepada tetangga."
      },
      {
        "id": "F",
        "text": "Total mangga yang dipetik Pak Budi adalah 8 buah."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Lani memiliki pita sepanjang 7 meter."
      },
      {
        "id": "B",
        "text": "Pita tersebut dipotong 2 meter untuk mengikat kado."
      },
      {
        "id": "C",
        "text": "Panjang pita Lani yang masih tersisa adalah 5 meter."
      },
      {
        "id": "D",
        "text": "Lani membeli lagi pita sepanjang 2 meter."
      },
      {
        "id": "E",
        "text": "Panjang seluruh pita Lani menjadi 9 meter."
      },
      {
        "id": "F",
        "text": "Panjang pita Lani yang masih tersisa adalah 4 meter."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Di akuarium terdapat 7 ekor ikan mas."
      },
      {
        "id": "B",
        "text": "Kakak memasukkan 6 ekor ikan mas lagi ke akuarium."
      },
      {
        "id": "C",
        "text": "Jumlah ikan mas di akuarium sekarang ada 13 ekor."
      },
      {
        "id": "D",
        "text": "Jumlah ikan mas di akuarium sekarang tinggal 1 ekor."
      },
      {
        "id": "E",
        "text": "Kakak memindahkan 6 ekor ikan mas ke kolam kecil."
      },
      {
        "id": "F",
        "text": "Jumlah ikan mas di akuarium sekarang ada 12 ekor."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Ibu membawa 9 kotak susu ke taman."
      },
      {
        "id": "B",
        "text": "Sebanyak 6 kotak susu diminum oleh anak-anak."
      },
      {
        "id": "C",
        "text": "Sisa susu kotak yang belum diminum ada 3 kotak."
      },
      {
        "id": "D",
        "text": "Ibu membeli tambahan 6 kotak susu di warung."
      },
      {
        "id": "E",
        "text": "Total susu kotak yang dibawa Ibu menjadi 15 kotak."
      },
      {
        "id": "F",
        "text": "Sisa susu kotak yang belum diminum ada 4 kotak."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Kelompok belajar terdiri dari 8 siswa laki-laki."
      },
      {
        "id": "B",
        "text": "Sebanyak 4 siswa izin pulang lebih awal."
      },
      {
        "id": "C",
        "text": "Selain itu, ada 4 siswa perempuan di kelompok tersebut."
      },
      {
        "id": "D",
        "text": "Total seluruh anggota kelompok belajar itu adalah 12 siswa."
      },
      {
        "id": "E",
        "text": "Sisa siswa yang masih belajar ada 4 orang."
      },
      {
        "id": "F",
        "text": "Total seluruh anggota kelompok belajar itu adalah 11 siswa."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Dodi memiliki 8 lembar stiker bergambar hewan."
      },
      {
        "id": "B",
        "text": "Ia menempelkan 5 lembar stikernya ke buku gambar."
      },
      {
        "id": "C",
        "text": "Stiker Dodi yang belum ditempel masih tersisa 3 lembar."
      },
      {
        "id": "D",
        "text": "Stiker Dodi bertambah menjadi 13 lembar."
      },
      {
        "id": "E",
        "text": "Ayah membelikan 5 lembar stiker baru untuk Dodi."
      },
      {
        "id": "F",
        "text": "Stiker Dodi yang belum ditempel masih tersisa 2 lembar."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Bu Guru menyiapkan 4 kotak pensil untuk hadiah."
      },
      {
        "id": "B",
        "text": "Setiap kotak berisi 12 batang pensil."
      },
      {
        "id": "C",
        "text": "Jumlah seluruh pensil yang disiapkan adalah 48 batang."
      },
      {
        "id": "D",
        "text": "Bu Guru membagikan 12 batang pensil kepada siswa."
      },
      {
        "id": "E",
        "text": "Jumlah seluruh pensil yang disiapkan adalah 16 batang."
      },
      {
        "id": "F",
        "text": "Sisa pensil Bu Guru sekarang tinggal 8 batang."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Toko roti membuat 24 potong kue cokelat."
      },
      {
        "id": "B",
        "text": "Sebanyak 9 potong kue terjual pada pagi hari."
      },
      {
        "id": "C",
        "text": "Sisa kue cokelat yang belum terjual ada 15 potong."
      },
      {
        "id": "D",
        "text": "Toko itu membuat lagi 9 potong kue pada siang hari."
      },
      {
        "id": "E",
        "text": "Sisa kue cokelat di toko adalah 33 potong."
      },
      {
        "id": "F",
        "text": "Sisa kue cokelat yang belum terjual ada 14 potong."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Pak Guru membawa 36 lembar kertas lipat."
      },
      {
        "id": "B",
        "text": "Kertas itu dibagikan sama rata kepada 4 kelompok belajar."
      },
      {
        "id": "C",
        "text": "Setiap kelompok menerima 9 lembar kertas lipat."
      },
      {
        "id": "D",
        "text": "Setiap kelompok mengumpulkan lagi 4 lembar kertas lipat."
      },
      {
        "id": "E",
        "text": "Setiap kelompok menerima 32 lembar kertas lipat."
      },
      {
        "id": "F",
        "text": "Setiap kelompok menerima 8 lembar kertas lipat."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Semua kelereng itu dimasukkan ke dalam 7 kantong sama banyak."
      },
      {
        "id": "B",
        "text": "Setelah dibagi rata, setiap kantong berisi tepat 6 butir kelereng."
      },
      {
        "id": "C",
        "text": "Ibu membeli lagi 7 butir kelereng baru di warung."
      },
      {
        "id": "D",
        "text": "Rudi mengambil 6 kelereng dari atas meja."
      },
      {
        "id": "E",
        "text": "Mulanya ada 42 butir kelereng warna-warni di atas meja."
      },
      {
        "id": "F",
        "text": "Jumlah seluruh kelereng di atas meja menjadi 49 butir."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Pada hari Sabtu, taman baca dikunjungi oleh 25 siswa."
      },
      {
        "id": "B",
        "text": "Pada hari Minggu, datang lagi 14 siswa untuk membaca."
      },
      {
        "id": "C",
        "text": "Total pengunjung taman baca selama dua hari adalah 39 siswa."
      },
      {
        "id": "D",
        "text": "Pada hari Minggu, sebanyak 14 siswa pulang lebih dulu."
      },
      {
        "id": "E",
        "text": "Selisih pengunjung hari Sabtu dan Minggu adalah 11 siswa."
      },
      {
        "id": "F",
        "text": "Total pengunjung taman baca selama dua hari adalah 29 siswa."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Di ruang kelas 4 terdapat 5 baris meja belajar."
      },
      {
        "id": "B",
        "text": "Setiap baris disusun rapi sebanyak 9 buah meja."
      },
      {
        "id": "C",
        "text": "Banyak seluruh meja belajar di kelas tersebut adalah 45 buah."
      },
      {
        "id": "D",
        "text": "Sebanyak 9 meja dipindahkan ke ruang sebelah."
      },
      {
        "id": "E",
        "text": "Banyak seluruh meja belajar di kelas tersebut adalah 14 buah."
      },
      {
        "id": "F",
        "text": "Banyak seluruh meja belajar di kelas tersebut adalah 40 buah."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Koperasi sekolah menyediakan 50 buku tulis di awal pekan."
      },
      {
        "id": "B",
        "text": "Selama tiga hari, terjual 18 buku tulis kepada siswa."
      },
      {
        "id": "C",
        "text": "Persediaan buku tulis yang masih tersisa adalah 32 buku."
      },
      {
        "id": "D",
        "text": "Koperasi sekolah menerima tambahan 18 buku tulis baru."
      },
      {
        "id": "E",
        "text": "Persediaan buku tulis di koperasi menjadi 68 buku."
      },
      {
        "id": "F",
        "text": "Persediaan buku tulis yang masih tersisa adalah 42 buku."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Sebanyak 12 buah jeruk busuk di dalam keranjang."
      },
      {
        "id": "B",
        "text": "Keranjang pertama berisi 28 buah jeruk manis."
      },
      {
        "id": "C",
        "text": "Keranjang kedua berisi 12 buah jeruk manis."
      },
      {
        "id": "D",
        "text": "Jumlah seluruh jeruk di kedua keranjang itu adalah 40 buah."
      },
      {
        "id": "E",
        "text": "Sisa jeruk yang masih bagus adalah 16 buah."
      },
      {
        "id": "F",
        "text": "Jumlah seluruh jeruk di kedua keranjang itu adalah 30 buah."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Paman membeli 6 ikat buah rambutan di pasar."
      },
      {
        "id": "B",
        "text": "Setiap ikat memiliki 13 buah rambutan yang segar."
      },
      {
        "id": "C",
        "text": "Total buah rambutan yang dibeli Paman adalah 78 buah."
      },
      {
        "id": "D",
        "text": "Paman memberikan 13 buah rambutan kepada tetangga."
      },
      {
        "id": "E",
        "text": "Total buah rambutan yang dibeli Paman adalah 19 buah."
      },
      {
        "id": "F",
        "text": "Total buah rambutan yang dibeli Paman adalah 68 buah."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Petugas perpustakaan merapikan 64 buku komik."
      },
      {
        "id": "B",
        "text": "Buku-buku itu ditaruh sama banyak ke dalam 8 rak kayu."
      },
      {
        "id": "C",
        "text": "Setiap rak kayu berisi tepat 8 buku komik."
      },
      {
        "id": "D",
        "text": "Setiap rak kayu ditambahkan lagi 8 buku baru."
      },
      {
        "id": "E",
        "text": "Total buku komik semuanya menjadi 72 buku."
      },
      {
        "id": "F",
        "text": "Setiap rak kayu berisi tepat 7 buku komik."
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
    "totalValidAnswers": 2,
    "cards": [
      {
        "id": "A",
        "text": "Kelas 4A mengumpulkan 35 botol plastik untuk didaur ulang."
      },
      {
        "id": "B",
        "text": "Kelas 4B mengumpulkan 27 botol plastik untuk didaur ulang."
      },
      {
        "id": "C",
        "text": "Gabungan botol plastik dari kedua kelas itu berjumlah 62 botol."
      },
      {
        "id": "D",
        "text": "Selisih botol plastik kedua kelas itu adalah 62 botol."
      },
      {
        "id": "E",
        "text": "Sebanyak 27 botol plastik dibuang ke tempat sampah."
      },
      {
        "id": "F",
        "text": "Total botol plastik dari kedua kelas adalah 52 botol."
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
    "totalValidAnswers": 2,
    "cards": [
      {
        "id": "A",
        "text": "Terdapat 6 kardus kecil di ruang guru."
      },
      {
        "id": "B",
        "text": "Setiap kardus berisi 15 kotak susu cokelat."
      },
      {
        "id": "C",
        "text": "Jumlah seluruh susu cokelat di ruang guru adalah 90 kotak."
      },
      {
        "id": "D",
        "text": "Guru membagikan 15 kotak susu kepada siswa."
      },
      {
        "id": "E",
        "text": "Jumlah seluruh susu cokelat di ruang guru adalah 80 kotak."
      },
      {
        "id": "F",
        "text": "Sisa susu cokelat di ruang guru adalah 9 kotak."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Semua bibit bunga itu akan ditanam di 6 taman sekolah sama rata."
      },
      {
        "id": "B",
        "text": "Setiap taman sekolah akan ditanami tepat 12 bibit bunga mawar."
      },
      {
        "id": "C",
        "text": "Tukang kebun sekolah menyiapkan 72 bibit bunga mawar."
      },
      {
        "id": "D",
        "text": "Setiap taman sekolah akan ditanami tepat 14 bibit bunga mawar."
      },
      {
        "id": "E",
        "text": "Siswa membeli lagi 6 bibit bunga mawar."
      },
      {
        "id": "F",
        "text": "Total bibit bunga mawar sekarang menjadi 78 bibit."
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
    "totalValidAnswers": 2,
    "cards": [
      {
        "id": "A",
        "text": "Ada 4 keranjang rotan yang masing-masing berisi 6 buah apel."
      },
      {
        "id": "B",
        "text": "Semua apel dari keranjang rotan itu digabung ke dalam satu wadah."
      },
      {
        "id": "C",
        "text": "Ada 72 buah apel yang dibagikan sama rata kepada 3 pedagang buah."
      },
      {
        "id": "D",
        "text": "Setiap pedagang menghitung jumlah apel yang baru mereka terima."
      },
      {
        "id": "E",
        "text": "Hasil hitungan menunjukkan jumlah tepat 24 buah apel."
      },
      {
        "id": "F",
        "text": "Hasil hitungan menunjukkan jumlah tepat 28 buah apel."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Pedagang balon membawa 85 balon gas ke alun-alun."
      },
      {
        "id": "B",
        "text": "Sebanyak 38 balon gas dibeli oleh anak-anak."
      },
      {
        "id": "C",
        "text": "Balon gas yang masih tersisa pada pedagang adalah 47 balon."
      },
      {
        "id": "D",
        "text": "Pedagang meniup lagi 38 balon gas tambahan."
      },
      {
        "id": "E",
        "text": "Balon gas yang masih tersisa pada pedagang adalah 57 balon."
      },
      {
        "id": "F",
        "text": "Total balon pedagang sekarang menjadi 95 balon."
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
    "totalValidAnswers": 2,
    "cards": [
      {
        "id": "A",
        "text": "Setiap meja makan di kantin dapat ditempati oleh 14 siswa."
      },
      {
        "id": "B",
        "text": "Kantin sekolah memiliki 5 meja makan panjang yang terisi penuh."
      },
      {
        "id": "C",
        "text": "Total siswa yang sedang duduk di meja kantin adalah 70 orang."
      },
      {
        "id": "D",
        "text": "Total siswa yang sedang duduk di meja kantin adalah 60 orang."
      },
      {
        "id": "E",
        "text": "Sebanyak 5 siswa selesai makan lalu kembali ke kelas."
      },
      {
        "id": "F",
        "text": "Sisa siswa di kantin sekarang adalah 9 orang."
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
    "totalValidAnswers": 1,
    "cards": [
      {
        "id": "A",
        "text": "Petani memanen 96 buah jeruk bali dari kebun."
      },
      {
        "id": "B",
        "text": "Jeruk-jeruk itu dimasukkan ke dalam 8 karung dengan isi sama banyak."
      },
      {
        "id": "C",
        "text": "Setiap karung berisi tepat 12 buah jeruk bali."
      },
      {
        "id": "D",
        "text": "Setiap karung berisi tepat 14 buah jeruk bali."
      },
      {
        "id": "E",
        "text": "Petani menjual 8 buah jeruk bali di pinggir jalan."
      },
      {
        "id": "F",
        "text": "Sisa jeruk bali milik petani adalah 88 buah."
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
    "totalValidAnswers": 3,
    "cards": [
      {
        "id": "A",
        "text": "Di rak atas terdapat 18 buku dongeng."
      },
      {
        "id": "B",
        "text": "Di rak bawah terdapat 12 buku dongeng."
      },
      {
        "id": "C",
        "text": "Mula-mula terdapat tumpukan 45 buku dongeng di meja guru."
      },
      {
        "id": "D",
        "text": "Siswa kelas 4 meminjam 15 buku dongeng dari meja tersebut."
      },
      {
        "id": "E",
        "text": "Jumlah buku dongeng yang dihitung sekarang adalah 30 buku."
      },
      {
        "id": "F",
        "text": "Jumlah buku dongeng yang dihitung sekarang adalah 25 buku."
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
    "totalValidAnswers": 2,
    "cards": [
      {
        "id": "A",
        "text": "Bus pertama membawa 46 siswa kelas 4 menuju museum."
      },
      {
        "id": "B",
        "text": "Bus kedua membawa 38 siswa kelas 4 menuju museum."
      },
      {
        "id": "C",
        "text": "Jumlah seluruh siswa di kedua bus tersebut adalah 84 orang."
      },
      {
        "id": "D",
        "text": "Jumlah seluruh siswa di kedua bus tersebut adalah 74 orang."
      },
      {
        "id": "E",
        "text": "Selisih siswa di bus pertama dan kedua adalah 84 orang."
      },
      {
        "id": "F",
        "text": "Sebanyak 38 siswa turun dari bus pertama."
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
    "totalValidAnswers": 3,
    "cards": [
      {
        "id": "A",
        "text": "Ibu membeli 3 pak buku gambar untuk lomba mewarnai."
      },
      {
        "id": "B",
        "text": "Setiap pak berisi 12 buku gambar."
      },
      {
        "id": "C",
        "text": "Di meja lain, ada 72 buku gambar yang dibagi rata ke dalam 2 tumpukan."
      },
      {
        "id": "D",
        "text": "Panitia menghitung jumlah buku gambar pada satu tumpukan tersebut."
      },
      {
        "id": "E",
        "text": "Hasil perhitungan menunjukkan jumlah tepat 36 buku gambar."
      },
      {
        "id": "F",
        "text": "Hasil perhitungan menunjukkan jumlah tepat 32 buku gambar."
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
