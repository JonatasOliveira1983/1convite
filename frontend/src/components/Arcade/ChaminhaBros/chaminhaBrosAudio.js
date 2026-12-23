// ═══════════════════════════════════════════════════════════════════
// ÁUDIO WEB AUDIO API — Chaminha Bros.
// Trilhas leves (overworld, fase, fortaleza/chefe) + SFX nítidos
// Sincronizado com o mudo global do ArcadeHub
// ═══════════════════════════════════════════════════════════════════

import { isArcadeMuted } from '../arcadeSounds';

let ctx = null;
let bgmTimer = null;
let bgmStep = 0;
let currentMode = null;

function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(freq, duration = 0.1, type = 'triangle', volume = 0.08, slideTo = null) {
  if (isArcadeMuted()) return;
  const c = getAudioCtx();
  if (!c) return;
  try {
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {}
}

// ── Efeitos Sonoros (SFX) ──
export function sfxJump(isHigh = false) {
  playTone(isHigh ? 320 : 260, 0.14, 'square', 0.05, isHigh ? 680 : 560);
}

export function sfxCoin() {
  playTone(987.77, 0.07, 'square', 0.055);
  setTimeout(() => playTone(1318.51, 0.16, 'square', 0.055), 65);
}

export function sfxBump() {
  playTone(150, 0.09, 'triangle', 0.09, 80);
}

export function sfxBrickBreak() {
  playTone(220, 0.06, 'sawtooth', 0.06, 90);
  setTimeout(() => playTone(140, 0.08, 'square', 0.05, 65), 45);
}

export function sfxPowerUpAppear() {
  [440, 554, 659, 880].forEach((n, i) => {
    setTimeout(() => playTone(n, 0.08, 'triangle', 0.06), i * 55);
  });
}

export function sfxPowerUpGet() {
  [523, 659, 784, 1046, 1318].forEach((n, i) => {
    setTimeout(() => playTone(n, 0.1, 'square', 0.055), i * 55);
  });
}

export function sfxStomp() {
  playTone(290, 0.09, 'square', 0.06, 520);
}

export function sfxKick() {
  playTone(200, 0.08, 'sawtooth', 0.06, 460);
}

export function sfxFireball() {
  playTone(620, 0.08, 'sawtooth', 0.045, 220);
}

export function sfxSpin() {
  playTone(360, 0.11, 'triangle', 0.06, 720);
}

export function sfxSpring() {
  playTone(240, 0.22, 'triangle', 0.07, 880);
}

export function sfxHurt() {
  [420, 320, 220, 140].forEach((n, i) => {
    setTimeout(() => playTone(n, 0.09, 'sawtooth', 0.06), i * 55);
  });
}

export function sfxBossHit() {
  playTone(180, 0.14, 'sawtooth', 0.08, 95);
  setTimeout(() => playTone(440, 0.12, 'square', 0.06, 660), 80);
}

export function sfxStageClear() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  const delays = [0, 100, 200, 320, 460, 580];
  notes.forEach((n, i) => {
    setTimeout(() => playTone(n, i === notes.length - 1 ? 0.35 : 0.11, 'square', 0.055), delays[i]);
  });
}

export function sfxChestOpen() {
  [587, 740, 880, 1174].forEach((n, i) => {
    setTimeout(() => playTone(n, 0.14, 'triangle', 0.07), i * 85);
  });
}

// ── Trilha Sonora Procedural Leve ──
const MELODIES = {
  overworld: {
    tempo: 230,
    notes: [523, 659, 784, 659, 587, 659, 523, 0, 440, 523, 659, 523, 587, 0, 392, 0]
  },
  eden: {
    tempo: 185,
    notes: [523, 0, 659, 784, 880, 784, 659, 523, 587, 659, 784, 659, 523, 0, 392, 440]
  },
  fortress: {
    tempo: 205,
    notes: [220, 261, 246, 220, 196, 220, 261, 293, 220, 0, 196, 220, 174, 196, 220, 0]
  },
  boss: {
    tempo: 155,
    notes: [293, 349, 392, 440, 392, 349, 329, 293, 261, 293, 349, 329, 293, 0, 220, 0]
  }
};

export function startBrosMusic(mode = 'eden') {
  if (currentMode === mode && bgmTimer) return;
  stopBrosMusic();
  currentMode = mode;
  bgmStep = 0;
  const track = MELODIES[mode] || MELODIES.eden;

  bgmTimer = setInterval(() => {
    if (isArcadeMuted()) return;
    const note = track.notes[bgmStep % track.notes.length];
    bgmStep++;
    if (note > 0) {
      playTone(note, (track.tempo / 1000) * 0.72, mode === 'fortress' || mode === 'boss' ? 'sawtooth' : 'triangle', 0.028);
    }
  }, track.tempo);
}

export function stopBrosMusic() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  currentMode = null;
}
