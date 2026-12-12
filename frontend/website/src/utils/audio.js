// Web Audio API: Chill Lo-Fi BGM + Auto-Ducking + Loud SFX (100% offline)
const BGM_NORMAL_VOL = 0.22;
const BGM_DUCKED_VOL = 0.035;

const CHILL_CHORDS = [
  { bass: 174.61, pad: [261.63, 329.63, 392.0], mel: [523.25, 659.25] }, // Fmaj7
  { bass: 164.81, pad: [246.94, 293.66, 392.0], mel: [493.88, 587.33] }, // Em7
  { bass: 146.83, pad: [220.0, 261.63, 329.63], mel: [440.0, 523.25] },  // Dm7
  { bass: 130.81, pad: [196.0, 246.94, 329.63], mel: [392.0, 493.88] },  // Cmaj7
];

let soundEnabled = true;
let audioCtx = null;
let bgmGain = null;
let bgmTimer = null;
let bgmStep = 0;
let bgmPopupDucked = false;
let bgmDuckTimeout = null;

function getAudioContext() {
  if (!soundEnabled) return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
      bgmGain = audioCtx.createGain();
      bgmGain.gain.setValueAtTime(BGM_NORMAL_VOL, audioCtx.currentTime);
      bgmGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function setBgmTargetGain(target, rampSec = 0.08) {
  if (!audioCtx || !bgmGain) return;
  try {
    const now = audioCtx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setValueAtTime(bgmGain.gain.value, now);
    bgmGain.gain.linearRampToValueAtTime(soundEnabled ? target : 0.0001, now + rampSec);
  } catch {
    // Ignore audio context edge cases
  }
}

export function duckBgmBriefly(holdMs = 360) {
  if (!soundEnabled || !audioCtx || !bgmGain) return;
  clearTimeout(bgmDuckTimeout);
  setBgmTargetGain(BGM_DUCKED_VOL, 0.03);
  bgmDuckTimeout = setTimeout(() => {
    if (!bgmPopupDucked && soundEnabled) {
      setBgmTargetGain(BGM_NORMAL_VOL, 0.35);
    }
  }, holdMs);
}

export function setPopupBgmDuck(isOpen) {
  bgmPopupDucked = isOpen;
  clearTimeout(bgmDuckTimeout);
  if (!soundEnabled || !audioCtx || !bgmGain) return;
  setBgmTargetGain(isOpen ? BGM_DUCKED_VOL : BGM_NORMAL_VOL, isOpen ? 0.04 : 0.4);
}

function playBgmNote(ctx, freq, startTimeSec, duration, vol = 0.16, type = 'sine') {
  if (!bgmGain) return;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTimeSec);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(950, startTimeSec);
  env.gain.setValueAtTime(0.0001, startTimeSec);
  env.gain.linearRampToValueAtTime(vol, startTimeSec + 0.09);
  env.gain.exponentialRampToValueAtTime(0.0001, startTimeSec + duration);
  osc.connect(filter);
  filter.connect(env);
  env.connect(bgmGain);
  osc.start(startTimeSec);
  osc.stop(startTimeSec + duration + 0.05);
}

function scheduleChillBar() {
  if (!soundEnabled || !audioCtx || audioCtx.state !== 'running') return;
  try {
    const chord = CHILL_CHORDS[bgmStep % CHILL_CHORDS.length];
    const now = audioCtx.currentTime + 0.02;
    const barDur = 2.6;
    playBgmNote(audioCtx, chord.bass, now, barDur, 0.22, 'sine');
    chord.pad.forEach((f, idx) => {
      playBgmNote(audioCtx, f, now + idx * 0.05, barDur * 0.95, 0.11, 'triangle');
    });
    playBgmNote(audioCtx, chord.mel[0], now + 0.65, 0.85, 0.09, 'sine');
    playBgmNote(audioCtx, chord.mel[1], now + 1.65, 0.9, 0.08, 'sine');
    bgmStep += 1;
  } catch {
    // Ignore audio scheduling errors
  }
}

export function startChillBgm() {
  const ctx = getAudioContext();
  if (!ctx) return;
  setBgmTargetGain(bgmPopupDucked ? BGM_DUCKED_VOL : BGM_NORMAL_VOL, 0.25);
  if (bgmTimer) return;
  scheduleChillBar();
  bgmTimer = setInterval(scheduleChillBar, 2600);
}

export function stopChillBgm() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  setBgmTargetGain(0.0001, 0.12);
}

function playTone(ctx, { type = 'sine', startFreq, endFreq = null, startTime: t, duration = 0.12, gain = 0.25 }) {
  try {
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
  } catch {
    // Ignore tone errors
  }
}

export function playPlaceSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  duckBgmBriefly(360);
  const now = ctx.currentTime;
  playTone(ctx, { type: 'triangle', startFreq: 340, endFreq: 680, startTime: now, duration: 0.11, gain: 0.46 });
  playTone(ctx, { type: 'sine', startFreq: 680, endFreq: 960, startTime: now + 0.035, duration: 0.08, gain: 0.3 });
}

export function playRemoveSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  duckBgmBriefly(260);
  const now = ctx.currentTime;
  playTone(ctx, { type: 'sine', startFreq: 460, endFreq: 240, startTime: now, duration: 0.11, gain: 0.32 });
}

export function playCorrectSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  setPopupBgmDuck(true);
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    playTone(ctx, { type: 'triangle', startFreq: freq, startTime: now + i * 0.085, duration: 0.28, gain: 0.38 });
  });
}

export function playWrongSfx() {
  const ctx = getAudioContext();
  if (!ctx) return;
  setPopupBgmDuck(true);
  const now = ctx.currentTime;
  playTone(ctx, { type: 'triangle', startFreq: 330, endFreq: 280, startTime: now, duration: 0.18, gain: 0.48 });
  playTone(ctx, { type: 'sine', startFreq: 165, endFreq: 140, startTime: now, duration: 0.18, gain: 0.3 });
  playTone(ctx, { type: 'triangle', startFreq: 246.94, endFreq: 196.0, startTime: now + 0.19, duration: 0.3, gain: 0.48 });
  playTone(ctx, { type: 'sine', startFreq: 123.47, endFreq: 98.0, startTime: now + 0.19, duration: 0.3, gain: 0.3 });
}

export function setAudioEnabled(enabled) {
  soundEnabled = Boolean(enabled);
  if (!soundEnabled) {
    stopChillBgm();
  }
}

export function isAudioEnabled() {
  return soundEnabled;
}
