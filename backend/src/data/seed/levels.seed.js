const levelsSeed = [
  {
    id: 'lvl-1',
    levelNumber: 1,
    title: 'Level 1: Mudah (1 Digit)',
    description:
      'Menyusun soal cerita Kelas 4 SD tingkat mudah menggunakan 6 kartu kalimat (penjumlahan & pengurangan 1 digit).',
    targetGrade: 4,
    difficulty: 'mudah',
    operationTypes: ['+', '-'],
    minCorrectToUnlockNext: 7,
    pointsPerQuestion: 100,
    isActive: true,
    createdAt: '2026-11-01T08:00:00.000Z',
  },
  {
    id: 'lvl-2',
    levelNumber: 2,
    title: 'Level 2: Sedang (1 & 2 Digit)',
    description:
      'Menyusun soal cerita Kelas 4 SD tingkat sedang dengan operasi (+, -, ×, ÷) bilangan 1 & 2 digit.',
    targetGrade: 4,
    difficulty: 'sedang',
    operationTypes: ['+', '-', '×', '÷'],
    minCorrectToUnlockNext: 7,
    pointsPerQuestion: 150,
    isActive: true,
    createdAt: '2026-11-01T08:05:00.000Z',
  },
  {
    id: 'lvl-3',
    levelNumber: 3,
    title: 'Level 3: Sulit (Multi-Jawaban)',
    description:
      'Menyusun soal cerita Kelas 4 SD tingkat sulit dengan operasi (+, -, ×, ÷) dan beberapa variasi jawaban benar.',
    targetGrade: 4,
    difficulty: 'sulit',
    operationTypes: ['+', '-', '×', '÷', 'campuran'],
    minCorrectToUnlockNext: 0,
    pointsPerQuestion: 200,
    isActive: true,
    createdAt: '2026-11-01T08:10:00.000Z',
  },
];

module.exports = { levelsSeed };
