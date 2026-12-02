'use strict';
// Bank soal: 6 kartu pilihan (3 distractor + 3 kartu pembentuk cerita).
// acceptedOrders berisi urutan indeks kartu yang sah. allowReverse hanya aktif
// bila urutan terbalik memang tetap masuk akal untuk soal tersebut.
const questions = [
  { prompt: '7 − 3 = ?', cards: ['Andi sekarang punya 4 apel.', 'Budi meminta 3 apel.', 'Andi punya 7 apel.', 'Andi membeli 3 apel lagi.', 'Andi punya 10 apel.', 'Andi membagikan semua apel.'], acceptedOrders: [[2,1,0]], allowReverse:false },
  { prompt: '5 + 2 = ?', cards: ['Siti memiliki 7 bunga.', 'Siti memetik 5 bunga.', 'Siti menemukan 2 bunga lagi.', 'Siti memberikan 2 bunga.', 'Siti memiliki 3 bunga.', 'Ada 5 bunga di taman.'], acceptedOrders: [[1,2,0]], allowReverse:false },
  { prompt: '9 − 4 = ?', cards: ['Ada 9 ikan di kolam.', 'Tersisa 5 ikan di kolam.', '4 ikan berenang pergi.', 'Ada 4 ikan datang.', 'Tersisa 13 ikan.', 'Kolam itu kosong.'], acceptedOrders: [[0,2,1]], allowReverse:false },
  { prompt: '3 + 4 = ?', cards: ['Raka mendapat 4 kelereng lagi.', 'Raka memiliki 3 kelereng.', 'Raka kini punya 7 kelereng.', 'Raka kehilangan 4 kelereng.', 'Raka punya 1 kelereng.', 'Raka memiliki 4 kelereng.'], acceptedOrders: [[1,0,2]], allowReverse:false },
  { prompt: '2 + 2 = ?', cards: ['A sekarang punya 4 kelereng.', 'A punya 2 kelereng.', 'B memberi A 2 kelereng.', 'A membeli 2 kelereng.', 'A memberikan 2 kelereng kepada B.', 'A punya 6 kelereng.'], acceptedOrders: [[1,2,0],[1,3,0]], allowReverse:false }
];

const $ = (id) => document.getElementById(id);
const welcome = $('welcome-screen'), quiz = $('quiz-screen'), result = $('result-screen');
const DOUBLE_TAP_MS = 350;

let student = '', questionIndex = 0, score = 0, correctCount = 0, order = [], slotCards = [], selectedCard = null, startTime = 0, questionReview = [], pendingCorrect = false;
let lastSlotTap = { index: -1, time: 0 };
let soundEnabled = true;
let audioCtx = null;

// Safe storage wrapper: otomatis fallback ke memori jika localStorage diblokir (mis. iframe/private mode)
const memoryStore = {};
const safeStorage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memoryStore[key] = String(value);
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      delete memoryStore[key];
    }
  },
};

// --- Web Audio API: Chill Backsound + Audio Ducking + SFX (100% offline) ---
const BGM_NORMAL_VOL = 0.22;
const BGM_DUCKED_VOL = 0.035;
let bgmGain = null;
let bgmTimer = null;
let bgmStep = 0;
let bgmPopupDucked = false;
let bgmDuckTimeout = null;

function getAudioContext() {
  if (!soundEnabled) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
    bgmGain = audioCtx.createGain();
    bgmGain.gain.setValueAtTime(BGM_NORMAL_VOL, audioCtx.currentTime);
    bgmGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function setBgmTargetGain(target, rampSec = 0.08) {
  if (!audioCtx || !bgmGain) return;
  const now = audioCtx.currentTime;
  bgmGain.gain.cancelScheduledValues(now);
  bgmGain.gain.setValueAtTime(bgmGain.gain.value, now);
  bgmGain.gain.linearRampToValueAtTime(soundEnabled ? target : 0.0001, now + rampSec);
}

// Kecilkan backsound seketika saat menaruh opsi, lalu naikkan lagi jika popup tidak terbuka
function duckBgmBriefly(holdMs = 340) {
  if (!soundEnabled || !audioCtx || !bgmGain) return;
  clearTimeout(bgmDuckTimeout);
  setBgmTargetGain(BGM_DUCKED_VOL, 0.03);
  bgmDuckTimeout = setTimeout(() => {
    if (!bgmPopupDucked && soundEnabled) {
      setBgmTargetGain(BGM_NORMAL_VOL, 0.35);
    }
  }, holdMs);
}

// Kecilkan backsound selama popup benar/salah tampil, kembalikan saat popup ditutup
function setPopupBgmDuck(isOpen) {
  bgmPopupDucked = isOpen;
  clearTimeout(bgmDuckTimeout);
  if (!soundEnabled || !audioCtx || !bgmGain) return;
  if (isOpen) {
    setBgmTargetGain(BGM_DUCKED_VOL, 0.04);
  } else {
    setBgmTargetGain(BGM_NORMAL_VOL, 0.4);
  }
}

function playBgmNote(ctx, freq, startTime, duration, vol = 0.16, type = 'sine') {
  if (!bgmGain) return;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(950, startTime);

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(vol, startTime + 0.09);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(env);
  env.connect(bgmGain);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

// Progresi chill lo-fi: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
const CHILL_CHORDS = [
  { bass: 174.61, pad: [261.63, 329.63, 392.0], mel: [523.25, 659.25] }, // Fmaj7
  { bass: 164.81, pad: [246.94, 293.66, 392.0], mel: [493.88, 587.33] }, // Em7
  { bass: 146.83, pad: [220.0, 261.63, 329.63], mel: [440.0, 523.25] },  // Dm7
  { bass: 130.81, pad: [196.0, 246.94, 329.63], mel: [392.0, 493.88] },  // Cmaj7
];

function scheduleChillBar() {
  if (!soundEnabled || !audioCtx || audioCtx.state !== 'running') return;
  const chord = CHILL_CHORDS[bgmStep % CHILL_CHORDS.length];
  const now = audioCtx.currentTime + 0.02;
  const barDur = 2.6;

  // Bass lembut + pad electric piano
  playBgmNote(audioCtx, chord.bass, now, barDur, 0.22, 'sine');
  chord.pad.forEach((f, idx) => {
    playBgmNote(audioCtx, f, now + idx * 0.05, barDur * 0.95, 0.11, 'triangle');
  });

  // Melodi petikan halus di ketukan ke-2 dan ke-4
  playBgmNote(audioCtx, chord.mel[0], now + 0.65, 0.85, 0.09, 'sine');
  playBgmNote(audioCtx, chord.mel[1], now + 1.65, 0.9, 0.08, 'sine');
  bgmStep += 1;
}

function startChillBgm() {
  const ctx = getAudioContext();
  if (!ctx) return;
  setBgmTargetGain(bgmPopupDucked ? BGM_DUCKED_VOL : BGM_NORMAL_VOL, 0.25);
  if (bgmTimer) return;
  scheduleChillBar();
  bgmTimer = setInterval(scheduleChillBar, 2600);
}

function stopChillBgm() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  setBgmTargetGain(0.0001, 0.12);
}

function playTone(ctx, { type = 'sine', startFreq, endFreq = null, startTime: t, duration = 0.12, gain = 0.25 }) {
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, t);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
  }
  vol.gain.setValueAtTime(0.001, t);
  vol.gain.linearRampToValueAtTime(gain, t + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

// SFX menaruh kartu di opsi jawaban (volume lebih tegas + backsound mengecil seketika)
function playPlaceSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  duckBgmBriefly(360);
  const now = ctx.currentTime;
  playTone(ctx, { type: 'triangle', startFreq: 340, endFreq: 680, startTime: now, duration: 0.11, gain: 0.46 });
  playTone(ctx, { type: 'sine', startFreq: 680, endFreq: 960, startTime: now + 0.035, duration: 0.08, gain: 0.3 });
}

function playRemoveSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  duckBgmBriefly(260);
  const now = ctx.currentTime;
  playTone(ctx, { type: 'sine', startFreq: 460, endFreq: 240, startTime: now, duration: 0.11, gain: 0.32 });
}

// SFX jawaban benar (chime ceria + backsound mengecil selama popup)
function playCorrectSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  setPopupBgmDuck(true);
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(ctx, { type: 'triangle', startFreq: freq, startTime: now + i * 0.085, duration: 0.28, gain: 0.38 });
  });
}

// SFX jawaban salah (volume lebih jelas & tegas + backsound mengecil selama popup)
function playWrongSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  setPopupBgmDuck(true);
  const now = ctx.currentTime;
  playTone(ctx, { type: 'triangle', startFreq: 330, endFreq: 280, startTime: now, duration: 0.18, gain: 0.48 });
  playTone(ctx, { type: 'sine', startFreq: 165, endFreq: 140, startTime: now, duration: 0.18, gain: 0.3 });
  playTone(ctx, { type: 'triangle', startFreq: 246.94, endFreq: 196.0, startTime: now + 0.19, duration: 0.3, gain: 0.48 });
  playTone(ctx, { type: 'sine', startFreq: 123.47, endFreq: 98.0, startTime: now + 0.19, duration: 0.3, gain: 0.3 });
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const btn = $('sound-toggle');
  btn.textContent = soundEnabled ? '🔊' : '🔇';
  btn.setAttribute('aria-label', soundEnabled ? 'Matikan suara' : 'Aktifkan suara');
  btn.title = soundEnabled ? 'Suara aktif' : 'Suara mati';
  if (soundEnabled) {
    startChillBgm();
    playPlaceSfx();
  } else {
    stopChillBgm();
  }
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(screen) {
  [welcome, quiz, result].forEach((s) => s.classList.add('hidden'));
  screen.classList.remove('hidden');
}

function nameKey(name) {
  return name.trim().toLocaleLowerCase('id-ID');
}

function saveActiveSession(nextIndex = questionIndex) {
  safeStorage.set(
    'monsakunActiveSession',
    JSON.stringify({
      student,
      questionIndex: nextIndex,
      score,
      correctCount,
      questionReview,
      startTime,
    })
  );
}

function clearActiveSession() {
  safeStorage.remove('monsakunActiveSession');
}

function startGame(name) {
  student = name.trim();
  if (!student) return;
  const played = JSON.parse(safeStorage.get('monsakunPlayed') || '{}');
  if (played[nameKey(student)]) {
    alert('Nama ini sudah pernah mengerjakan Monsakun dan hanya diperbolehkan 1 kali.');
    return;
  }
  // Langsung kunci nama sejak klik Mulai agar refresh halaman tidak bisa mengulang dari awal
  played[nameKey(student)] = {
    name: student,
    status: 'in_progress',
    startedAt: new Date().toISOString(),
  };
  safeStorage.set('monsakunPlayed', JSON.stringify(played));

  questionIndex = 0;
  score = 0;
  correctCount = 0;
  questionReview = [];
  startTime = Date.now();
  saveActiveSession(0);

  $('student-display').textContent = student;
  $('reset-question').disabled = false;
  startChillBgm();
  showScreen(quiz);
  renderQuestion();
}

function renderQuestion() {
  const q = questions[questionIndex];
  order = shuffle(q.cards.map((_, i) => i));
  slotCards = Array(3).fill(null);
  selectedCard = null;
  lastSlotTap = { index: -1, time: 0 };

  $('question-counter').textContent = `Soal ${questionIndex + 1}/${questions.length}`;
  $('progress-percent').textContent = `${Math.round(((questionIndex + 1) / questions.length) * 100)}%`;
  $('progress-bar').style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
  $('score-display').textContent = `⭐ ${score} poin`;
  $('question-title').textContent = q.prompt;
  $('answer-slots').innerHTML = '';

  for (let i = 0; i < 3; i++) {
    const slot = document.createElement('div');
    slot.className = 'answer-slot';
    slot.dataset.slot = i;
    slot.innerHTML = `<span class="slot-number">${i + 1}</span><span class="slot-text">${['Langkah 1', 'Langkah 2', 'Langkah 3'][i]}</span>`;
    slot.addEventListener('dragover', (e) => {
      e.preventDefault();
      slot.classList.add('drag-over');
    });
    slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
    slot.addEventListener('drop', (e) => {
      e.preventDefault();
      slot.classList.remove('drag-over');
      const data = e.dataTransfer.getData('text/plain');
      if (data.startsWith('slot:')) moveSlotCard(Number(data.slice(5)), i);
      else placeCard(Number(data), i);
    });
    $('answer-slots').append(slot);
  }
  renderCards();
  $('check-answer').disabled = true;
}

function handleSlotTap(slotIndex, cardId, slotEl) {
  if (selectedCard !== null) {
    lastSlotTap = { index: -1, time: 0 };
    placeCard(selectedCard, slotIndex);
    return;
  }
  if (cardId === null) return;

  // Menghilangkan kartu jawaban menggunakan double tap (desktop & mobile)
  const now = Date.now();
  if (lastSlotTap.index === slotIndex && now - lastSlotTap.time <= DOUBLE_TAP_MS) {
    lastSlotTap = { index: -1, time: 0 };
    removeFromSlot(slotIndex);
  } else {
    lastSlotTap = { index: slotIndex, time: now };
    slotEl.classList.remove('tap-hint-pulse');
    void slotEl.offsetWidth;
    slotEl.classList.add('tap-hint-pulse');
  }
}

function renderCards() {
  const holder = $('story-cards');
  holder.innerHTML = '';

  order.forEach((cardId) => {
    const card = document.createElement('div');
    card.className = 'story-card' + (selectedCard === cardId ? ' selected' : '');
    card.dataset.card = cardId;
    if (slotCards.includes(cardId)) {
      card.classList.add('card-placeholder');
      card.textContent = 'Dipakai';
      card.setAttribute('aria-label', 'Kartu sedang digunakan');
      card.draggable = false;
    } else {
      card.textContent = questions[questionIndex].cards[cardId];
      card.draggable = true;
      card.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', String(cardId)));
      card.addEventListener('click', () => {
        selectedCard = selectedCard === cardId ? null : cardId;
        lastSlotTap = { index: -1, time: 0 };
        renderCards();
      });
    }
    holder.append(card);
  });

  holder.ondragover = (e) => e.preventDefault();
  holder.ondrop = (e) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('text/plain');
    if (data.startsWith('slot:')) removeFromSlot(Number(data.slice(5)));
  };

  slotCards.forEach((cardId, slotIndex) => {
    const slot = $('answer-slots').children[slotIndex];
    slot.classList.toggle('filled', cardId !== null);
    slot.classList.remove('tap-hint-pulse');
    slot.querySelector('.slot-text').textContent =
      cardId === null ? ['Langkah 1', 'Langkah 2', 'Langkah 3'][slotIndex] : questions[questionIndex].cards[cardId];
    slot.dataset.card = cardId === null ? '' : cardId;
    slot.title = cardId !== null ? 'Ketuk 2× untuk hapus' : '';
    slot.draggable = cardId !== null;
    slot.ondragstart = (e) => {
      if (slotCards[slotIndex] !== null) e.dataTransfer.setData('text/plain', `slot:${slotIndex}`);
    };
    slot.onclick = () => handleSlotTap(slotIndex, cardId, slot);
  });

  $('check-answer').disabled = slotCards.some((v) => v === null);
}

function moveSlotCard(from, to) {
  if (from === to) return;
  const id = slotCards[from];
  if (id === null) return;
  slotCards[from] = slotCards[to];
  slotCards[to] = id;
  selectedCard = null;
  lastSlotTap = { index: -1, time: 0 };
  playPlaceSfx();
  renderCards();
}

function placeCard(cardId, slotIndex) {
  const old = slotCards.indexOf(cardId);
  if (old === slotIndex) return;
  if (old !== -1) slotCards[old] = null;
  slotCards[slotIndex] = cardId;
  selectedCard = null;
  playPlaceSfx();
  renderCards();
}

function removeFromSlot(index) {
  slotCards[index] = null;
  selectedCard = null;
  playRemoveSfx();
  renderCards();
}

function resetQuestion() {
  slotCards = Array(3).fill(null);
  order = shuffle(questions[questionIndex].cards.map((_, i) => i));
  selectedCard = null;
  lastSlotTap = { index: -1, time: 0 };
  renderQuestion();
}

function checkAnswer() {
  const q = questions[questionIndex];
  const accepted = q.acceptedOrders.map((seq) => (q.allowReverse ? [seq, [...seq].reverse()] : [seq])).flat();
  const correct = accepted.some((seq) => seq.every((id, i) => slotCards[i] === id));
  const validOrder = accepted.find((seq) => seq.every((id, i) => slotCards[i] === id)) || accepted[0];
  const alternatives = q.acceptedOrders.slice(1).map((seq) => seq.map((id) => q.cards[id]));
  pendingCorrect = correct;

  questionReview.push({
    prompt: q.prompt,
    correct,
    submitted: slotCards.map((id) => q.cards[id]),
    answer: validOrder.map((id) => q.cards[id]),
    alternatives,
  });

  if (correct) {
    correctCount++;
    score += 100;
    playCorrectSfx();
  } else {
    playWrongSfx();
  }

  $('score-display').textContent = `⭐ ${score} poin`;
  $('check-answer').disabled = true;
  $('reset-question').disabled = true;
  // Simpan progress ke soal berikutnya segera setelah diperiksa agar refresh saat popup tidak bisa mengulang soal ini
  saveActiveSession(questionIndex + 1);
  showFeedback(correct, validOrder.map((id) => q.cards[id]), alternatives);
}

function showFeedback(correct, answerCards, alternatives = []) {
  const modal = $('feedback-modal');
  const panel = $('feedback-panel');
  const img = $('feedback-image');
  const revealBtn = $('reveal-answer-btn');
  const dropdown = $('correct-answer-dropdown');
  const altBox = $('correct-answer-alternatives');

  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');

  panel.classList.remove('is-correct', 'is-incorrect', 'feedback-enter');
  void panel.offsetWidth;
  panel.classList.add('feedback-enter', correct ? 'is-correct' : 'is-incorrect');

  img.src = correct ? 'assets/feedback-correct.jpg' : 'assets/feedback-wrong.jpg';
  img.alt = correct ? 'Jawaban benar' : 'Jawaban belum tepat';

  $('feedback-title').textContent = correct ? 'Jawaban benar!' : 'Belum tepat!';
  $('feedback-message').textContent = correct
    ? '+100 poin'
    : 'Yuk lihat susunan jawaban yang benar.';

  revealBtn.classList.toggle('hidden', correct);
  revealBtn.textContent = 'Lihat jawaban benar ↓';
  dropdown.hidden = true;

  $('correct-answer-list').innerHTML = '';
  answerCards.forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    $('correct-answer-list').append(li);
  });

  if (alternatives.length > 0) {
    altBox.hidden = false;
    altBox.innerHTML =
      '<p class="alt-heading">Alternatif lain:</p>' +
      alternatives.map((alt) => `<p class="alt-seq">${alt.join(' → ')}</p>`).join('');
  } else {
    altBox.hidden = true;
    altBox.innerHTML = '';
  }

  $('continue-btn').innerHTML =
    questionIndex < questions.length - 1 ? 'Lanjut <span>→</span>' : 'Lihat hasil <span>→</span>';
}

function revealCorrectAnswer() {
  const dropdown = $('correct-answer-dropdown');
  const revealBtn = $('reveal-answer-btn');
  const isOpening = dropdown.hidden;

  dropdown.hidden = !isOpening;
  if (isOpening) {
    dropdown.classList.remove('dropdown-enter');
    void dropdown.offsetWidth;
    dropdown.classList.add('dropdown-enter');
    revealBtn.textContent = 'Sembunyikan ↑';
  } else {
    revealBtn.textContent = 'Lihat jawaban benar ↓';
  }
}

function continueAfterFeedback() {
  $('feedback-modal').classList.add('hidden');
  document.body.classList.remove('modal-open');
  setPopupBgmDuck(false);
  if (questionIndex < questions.length - 1) {
    questionIndex++;
    renderQuestion();
    $('reset-question').disabled = false;
  } else {
    finishGame();
  }
}

function finishGame() {
  clearActiveSession();
  const elapsed = Math.round((Date.now() - startTime) / 1000);
  const entry = {
    name: student,
    status: 'completed',
    score,
    correct: correctCount,
    elapsed,
    date: new Date().toISOString(),
  };
  const board = JSON.parse(safeStorage.get('monsakunLeaderboard') || '[]');
  board.push(entry);
  board.sort((a, b) => b.score - a.score || a.elapsed - b.elapsed);
  safeStorage.set('monsakunLeaderboard', JSON.stringify(board.slice(0, 50)));
  const played = JSON.parse(safeStorage.get('monsakunPlayed') || '{}');
  played[nameKey(student)] = entry;
  safeStorage.set('monsakunPlayed', JSON.stringify(played));
  $('result-name').textContent = student;
  $('final-score').textContent = score;
  $('correct-count').textContent = `${correctCount}/${questions.length}`;
  renderLeaderboard(board);
  showScreen(result);
}

function restoreActiveSession() {
  const raw = safeStorage.get('monsakunActiveSession');
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    if (!saved || !saved.student) return;
    student = saved.student;
    questionIndex = Number(saved.questionIndex) || 0;
    score = Number(saved.score) || 0;
    correctCount = Number(saved.correctCount) || 0;
    questionReview = Array.isArray(saved.questionReview) ? saved.questionReview : [];
    startTime = Number(saved.startTime) || Date.now();
    $('student-display').textContent = student;
    if (questionIndex >= questions.length) {
      finishGame();
    } else {
      $('reset-question').disabled = false;
      showScreen(quiz);
      renderQuestion();
    }
  } catch {
    clearActiveSession();
  }
}

function renderLeaderboard(board) {
  const holder = $('leaderboard-list');
  holder.innerHTML = '';
  board.slice(0, 10).forEach((entry, i) => {
    const row = document.createElement('div');
    row.className = 'leader-row' + (nameKey(entry.name) === nameKey(student) ? ' you' : '');
    row.innerHTML = `<span class="leader-rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="leader-name"></span><span class="leader-score">${entry.score} pts</span>`;
    row.querySelector('.leader-name').textContent = entry.name;
    holder.append(row);
  });
}

function handleStartTrigger() {
  const input = $('student-name');
  const val = input.value.trim();
  if (!val) {
    input.focus();
    return;
  }
  startGame(val);
}

$('sound-toggle').addEventListener('click', toggleSound);
$('start-form').addEventListener('submit', (e) => {
  e.preventDefault();
  handleStartTrigger();
});
$('start-btn').addEventListener('click', handleStartTrigger);
$('student-name').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    handleStartTrigger();
  }
});
$('check-answer').addEventListener('click', checkAnswer);
$('reveal-answer-btn').addEventListener('click', revealCorrectAnswer);
$('continue-btn').addEventListener('click', continueAfterFeedback);
$('reset-question').addEventListener('click', resetQuestion);
$('review-btn').addEventListener('click', () => {
  const panel = $('review-panel');
  panel.classList.toggle('hidden');
  panel.innerHTML =
    '<h3>Ringkasan</h3>' +
    questionReview
      .map(
        (r, i) =>
          `<div class="review-item"><strong>${i + 1}. ${r.prompt}</strong> ${r.correct ? '✅' : '❌'}<br><small>${r.answer.join(' → ')}${r.alternatives.length ? '<br>Alternatif: ' + r.alternatives.map((a) => a.join(' → ')).join(' | ') : ''}</small></div>`
      )
      .join('');
});
$('finish-btn').addEventListener('click', () => {
  alert('Terima kasih sudah bermain!');
  $('review-panel').classList.add('hidden');
});

// Pulihkan sesi otomatis jika halaman di-refresh di tengah pengerjaan
restoreActiveSession();
