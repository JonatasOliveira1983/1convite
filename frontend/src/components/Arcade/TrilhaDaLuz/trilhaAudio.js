// ═══════════════════════════════════════════════════════════════════
// AUDIO & MÚSICA ENGINE — Chaminha: Trilha da Luz (Web Audio API)
// Trilha sonora arcade alegre + modo Luz Plena heroico + SFX
// ═══════════════════════════════════════════════════════════════════

import { isArcadeMuted, triggerHaptic } from '../arcadeSounds';

let ctx = null;
let pelletStep = 0;
let musicTimer = null;
let musicStep = 0;
let musicMode = 'normal'; // normal | power
let musicRunning = false;

function getAudio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone({ freq = 440, endFreq = null, duration = 0.08, type = 'sine', volume = 0.06, delay = 0 }) {
  if (isArcadeMuted()) return;
  const ac = getAudio();
  if (!ac) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.025);
}

// Melodia alegre e leve em Dó Maior / Pentatônica (estilo Mario/Nintendo)
const MELODY_NORMAL = [
  523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 659.25,
  523.25, 0, 440.00, 523.25, 659.25, 587.33, 0, 0,
  523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 0,
  659.25, 587.33, 523.25, 0, 440.00, 493.88, 523.25, 0
];
const BASS_NORMAL = [
  130.81, 0, 196.00, 0, 146.83, 0, 196.00, 0,
  130.81, 0, 164.81, 0, 196.00, 0, 146.83, 0,
  130.81, 0, 196.00, 0, 174.61, 0, 146.83, 0,
  164.81, 0, 130.81, 0, 196.00, 0, 130.81, 0
];

// Melodia mais rápida e brilhante no Modo Luz Plena!
const MELODY_POWER = [
  783.99, 880.00, 1046.5, 880.00, 783.99, 1046.5, 1174.66, 1046.5,
  880.00, 1046.5, 1318.5, 1046.5, 880.00, 783.99, 659.25, 783.99
];

// Melodia suave/aventureira para Tela de Apresentação e Mapa
const MELODY_MENU = [
  392.00, 0, 440.00, 523.25, 0, 659.25, 587.33, 0,
  523.25, 0, 440.00, 392.00, 0, 329.63, 392.00, 0
];
const BASS_MENU = [
  130.81, 0, 0, 0, 196.00, 0, 0, 0,
  174.61, 0, 0, 0, 130.81, 0, 196.00, 0
];

function scheduleMusicTick() {
  if (!musicRunning) return;
  const isPower = musicMode === 'power';
  const isMenu = musicMode === 'menu';
  const intervalMs = isPower ? 145 : isMenu ? 260 : 195;

  if (!isArcadeMuted()) {
    if (isPower) {
      const m = MELODY_POWER[musicStep % MELODY_POWER.length];
      if (m > 0) tone({ freq: m, duration: 0.11, type: 'triangle', volume: 0.036 });
      if (musicStep % 2 === 0) {
        tone({ freq: 261.63, duration: 0.12, type: 'sine', volume: 0.028 });
      }
    } else if (isMenu) {
      const m = MELODY_MENU[musicStep % MELODY_MENU.length];
      const b = BASS_MENU[musicStep % BASS_MENU.length];
      if (m > 0) tone({ freq: m, duration: 0.22, type: 'sine', volume: 0.022 });
      if (b > 0) tone({ freq: b, duration: 0.28, type: 'sine', volume: 0.02 });
    } else {
      const m = MELODY_NORMAL[musicStep % MELODY_NORMAL.length];
      const b = BASS_NORMAL[musicStep % BASS_NORMAL.length];
      if (m > 0) tone({ freq: m, duration: 0.15, type: 'triangle', volume: 0.028 });
      if (b > 0) tone({ freq: b, duration: 0.18, type: 'sine', volume: 0.026 });
    }
  }

  musicStep += 1;
  musicTimer = setTimeout(scheduleMusicTick, intervalMs);
}

export function startTrilhaMusic(mode = 'normal') {
  musicMode = mode;
  if (musicRunning) return;
  musicRunning = true;
  musicStep = 0;
  scheduleMusicTick();
}

export function setTrilhaMusicMode(mode = 'normal') {
  musicMode = mode;
}

export function stopTrilhaMusic() {
  musicRunning = false;
  if (musicTimer) {
    clearTimeout(musicTimer);
    musicTimer = null;
  }
}

// SFX
export function sfxPellet() {
  const scale = [523.25, 587.33, 659.25, 587.33];
  const f = scale[pelletStep % scale.length];
  pelletStep += 1;
  tone({ freq: f, endFreq: f * 1.12, duration: 0.055, type: 'triangle', volume: 0.045 });
}

export function sfxPowerUp() {
  tone({ freq: 440, endFreq: 880, duration: 0.14, type: 'triangle', volume: 0.085, delay: 0 });
  tone({ freq: 659, endFreq: 1318, duration: 0.22, type: 'sine', volume: 0.085, delay: 0.08 });
  triggerHaptic([16, 20, 24]);
}

export function sfxBanishShadow(combo = 1) {
  const base = 520 + Math.min(combo - 1, 4) * 110;
  tone({ freq: base, endFreq: base * 1.5, duration: 0.12, type: 'triangle', volume: 0.09 });
  tone({ freq: base * 1.25, endFreq: base * 1.85, duration: 0.16, type: 'sine', volume: 0.08, delay: 0.06 });
  triggerHaptic(22);
}

export function sfxRelic() {
  [659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    tone({ freq: f, duration: 0.11, type: 'sine', volume: 0.08, delay: i * 0.06 });
  });
  triggerHaptic([14, 20, 14]);
}

export function sfxShieldBlock() {
  tone({ freq: 720, endFreq: 380, duration: 0.16, type: 'sine', volume: 0.085 });
  tone({ freq: 540, endFreq: 840, duration: 0.14, type: 'triangle', volume: 0.065, delay: 0.08 });
  triggerHaptic([25, 30, 25]);
}

export function sfxHurt() {
  tone({ freq: 340, endFreq: 150, duration: 0.28, type: 'sawtooth', volume: 0.055 });
  triggerHaptic([35, 40, 35]);
}

export function sfxStageWin() {
  stopTrilhaMusic();
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    tone({ freq: f, duration: i === 4 ? 0.36 : 0.12, type: 'triangle', volume: 0.09, delay: i * 0.085 });
  });
  triggerHaptic([20, 35, 20, 35, 40]);
}

export function sfxCountdown(step) {
  if (step === 'go') {
    tone({ freq: 783.99, duration: 0.12, type: 'triangle', volume: 0.085, delay: 0 });
    tone({ freq: 1046.5, duration: 0.24, type: 'triangle', volume: 0.09, delay: 0.07 });
    triggerHaptic([16, 20, 20]);
  } else {
    const map = { 3: 440, 2: 523.25, 1: 659.25 };
    tone({ freq: map[step] || 523.25, duration: 0.11, type: 'triangle', volume: 0.075 });
    triggerHaptic(10);
  }
}
