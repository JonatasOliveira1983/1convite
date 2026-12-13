// ═══════════════════════════════════════════════════════════════════
// MOTOR DE ÁUDIO & HÁPTICO — Arcade Bíblico 1Convite
// Web Audio API pura (zero MP3, resposta instantânea, com mute)
// ═══════════════════════════════════════════════════════════════════

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isArcadeMuted() {
  try {
    return localStorage.getItem('arcade-muted') === '1';
  } catch {
    return false;
  }
}

export function setArcadeMuted(muted) {
  try {
    localStorage.setItem('arcade-muted', muted ? '1' : '0');
  } catch {}
}

export function triggerHaptic(pattern = 12) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {}
}

function playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', volume = 0.08, delay = 0 }) {
  if (isArcadeMuted()) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTap() {
  playTone({ freq: 520, endFreq: 640, duration: 0.055, type: 'triangle', volume: 0.045 });
}

export function playFlip() {
  playTone({ freq: 340, endFreq: 560, duration: 0.075, type: 'sine', volume: 0.05 });
  triggerHaptic(8);
}

export function playHint() {
  playTone({ freq: 660, duration: 0.09, type: 'sine', volume: 0.06, delay: 0 });
  playTone({ freq: 880, duration: 0.14, type: 'sine', volume: 0.06, delay: 0.07 });
  triggerHaptic(12);
}

export function playCorrect(streak = 1) {
  const boost = Math.min(streak - 1, 5) * 45;
  playTone({ freq: 523 + boost, duration: 0.1, type: 'triangle', volume: 0.075, delay: 0 });
  playTone({ freq: 659 + boost, duration: 0.16, type: 'triangle', volume: 0.08, delay: 0.07 });
  triggerHaptic(18);
}

export function playMatch(streak = 1) {
  const boost = Math.min(streak - 1, 5) * 35;
  playTone({ freq: 587 + boost, duration: 0.09, type: 'sine', volume: 0.07, delay: 0 });
  playTone({ freq: 784 + boost, duration: 0.11, type: 'sine', volume: 0.075, delay: 0.07 });
  playTone({ freq: 1046 + boost, duration: 0.18, type: 'sine', volume: 0.07, delay: 0.14 });
  triggerHaptic([15, 25, 18]);
}

export function playWrong() {
  playTone({ freq: 240, endFreq: 175, duration: 0.18, type: 'sawtooth', volume: 0.045 });
  triggerHaptic([20, 30, 20]);
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    playTone({ freq: f, duration: idx === 3 ? 0.32 : 0.12, type: 'triangle', volume: 0.085, delay: idx * 0.09 });
  });
  triggerHaptic([20, 40, 20, 40, 35]);
}
