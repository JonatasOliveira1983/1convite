// ═════════════════════════════════════════════════════════════════════
// MOTOR DE ÁUDIO NEURAL NATURAL (PRÉ-GRAVADO + CACHE SEMANAL + PIANO)
// ═════════════════════════════════════════════════════════════════════
// Reproduz meditações pré-gravadas (Francisca & Antônio) com introdução
// suave de piano (3,5s) SOMENTE após garantir que a narração está pronta.
// Elimina definitivamente o bug de "piano tocando sem narração".
// ═════════════════════════════════════════════════════════════════════

import {
  getCachedMeditationBlob,
  fetchAndCacheMeditationBlob,
  normalizeVoiceSlug,
} from './weeklyAudioCache';

let currentAudio = null;
let currentAmbientAudio = null;
let currentSessionId = 0;
let isPlayingInternal = false;
let isPausedInternal = false;
let currentBlobUrl = null;
let introTimerId = null;
let pendingIntroStart = null; // caso pause durante a intro de piano

const getTtsEndpoint = () => {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return '/api/v1/tts/synthesize';
    }
  }
  return 'https://oneconvite.onrender.com/api/v1/tts/synthesize';
};

function clearIntroTimer() {
  if (introTimerId) {
    clearTimeout(introTimerId);
    introTimerId = null;
  }
  pendingIntroStart = null;
}

function startAmbientSound(targetVolume = 0.14) {
  try {
    if (!currentAmbientAudio) {
      currentAmbientAudio = new Audio('/piano.mp3');
      currentAmbientAudio.loop = true;
    }
    currentAmbientAudio.currentTime = 0;
    currentAmbientAudio.volume = 0.02;
    const playPromise = currentAmbientAudio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
    // Fade-in suave do piano
    let vol = 0.02;
    const step = (targetVolume - vol) / 10;
    const fadeIn = setInterval(() => {
      if (!currentAmbientAudio || isPausedInternal || !isPlayingInternal) {
        clearInterval(fadeIn);
        return;
      }
      vol = Math.min(targetVolume, vol + step);
      currentAmbientAudio.volume = vol;
      if (vol >= targetVolume - 0.005) {
        clearInterval(fadeIn);
      }
    }, 80);
  } catch (_) {}
}

function duckAmbientSound(targetVolume = 0.1) {
  if (!currentAmbientAudio) return;
  try {
    let vol = currentAmbientAudio.volume;
    const fade = setInterval(() => {
      if (!currentAmbientAudio) {
        clearInterval(fade);
        return;
      }
      vol = Math.max(targetVolume, vol - 0.015);
      currentAmbientAudio.volume = vol;
      if (vol <= targetVolume + 0.005) {
        clearInterval(fade);
      }
    }, 70);
  } catch (_) {}
}

function stopAmbientSound() {
  if (currentAmbientAudio) {
    try {
      const audio = currentAmbientAudio;
      let vol = audio.volume;
      const fadeInterval = setInterval(() => {
        vol = Math.max(0, vol - 0.03);
        audio.volume = vol;
        if (vol <= 0.01) {
          clearInterval(fadeInterval);
          audio.pause();
          audio.currentTime = 0;
        }
      }, 45);
    } catch (_) {
      try {
        currentAmbientAudio.pause();
        currentAmbientAudio.currentTime = 0;
      } catch (e) {}
    }
  }
}

function waitForAudioReady(audio, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    if (audio.readyState >= 2) {
      resolve();
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('Tempo esgotado ao preparar o áudio da meditação.'));
      }
    }, timeoutMs);

    const onReady = () => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve();
      }
    };
    const onErr = () => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('Não foi possível decodificar o áudio da meditação.'));
      }
    };
    const cleanup = () => {
      clearTimeout(timer);
      audio.removeEventListener('canplay', onReady);
      audio.removeEventListener('loadeddata', onReady);
      audio.removeEventListener('error', onErr);
    };

    audio.addEventListener('canplay', onReady, { once: true });
    audio.addEventListener('loadeddata', onReady, { once: true });
    audio.addEventListener('error', onErr, { once: true });
    audio.load();
  });
}

function attachMediaSession(title = 'Reflexão Diária • 1Convite') {
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title,
        artist: '1Convite',
        album: 'Café com Deus • Palavra Viva',
        artwork: [{ src: '/og-1convite.jpg', sizes: '1200x630', type: 'image/jpeg' }],
      });
      navigator.mediaSession.playbackState = 'playing';
      navigator.mediaSession.setActionHandler('play', () => resumeNeuralSpeech());
      navigator.mediaSession.setActionHandler('pause', () => pauseNeuralSpeech());
      navigator.mediaSession.setActionHandler('stop', () => stopNeuralSpeech());
    } catch (_) {}
  }
}

/**
 * Reproduz a meditação diária pré-gravada (com cache semanal + intro de piano de 3,5s).
 * O piano só inicia DEPOIS que o MP3 da narração já está carregado e pronto para tocar.
 */
export async function playMeditationAudio({
  day,
  voice = 'pt-BR-FranciscaNeural',
  fallbackText = '',
  title = 'Reflexão Diária • 1Convite',
  ambient = true,
  ambientVolume = 0.11,
  introDelayMs = 3500,
  onLoading,
  onIntro,
  onStart,
  onProgress,
  onEnd,
  onError,
}) {
  stopNeuralSpeech();

  const sessionId = ++currentSessionId;
  isPlayingInternal = true;
  isPausedInternal = false;

  if (onLoading) onLoading(true);

  try {
    const voiceSlug = normalizeVoiceSlug(voice);
    let audioBlob = await getCachedMeditationBlob(day, voiceSlug);

    if (!audioBlob) {
      try {
        audioBlob = await fetchAndCacheMeditationBlob(day, voiceSlug);
      } catch (medErr) {
        // Fallback para endpoint de síntese direta caso o endpoint por dia esteja indisponível
        if (fallbackText && fallbackText.trim()) {
          const resp = await fetch(getTtsEndpoint(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: fallbackText, voice, rate: '-4%' }),
          });
          if (!resp.ok) throw medErr;
          audioBlob = await resp.blob();
        } else {
          throw medErr;
        }
      }
    }

    if (sessionId !== currentSessionId) return;

    if (!audioBlob || audioBlob.size < 512) {
      throw new Error('Áudio da meditação vazio ou indisponível.');
    }

    if (currentBlobUrl) {
      URL.revokeObjectURL(currentBlobUrl);
    }
    currentBlobUrl = URL.createObjectURL(audioBlob);

    const audio = new Audio(currentBlobUrl);
    audio.preload = 'auto';
    currentAudio = audio;

    // Garante que o MP3 decodifica perfeitamente ANTES de soltar o piano
    await waitForAudioReady(audio);
    if (sessionId !== currentSessionId) return;

    if (onLoading) onLoading(false);

    audio.ontimeupdate = () => {
      if (sessionId === currentSessionId && onProgress && audio.duration) {
        onProgress(audio.currentTime, audio.duration, (audio.currentTime / audio.duration) * 100);
      }
    };

    audio.onended = () => {
      if (sessionId === currentSessionId) {
        isPlayingInternal = false;
        stopAmbientSound();
        if (onEnd) onEnd();
      }
    };

    audio.onerror = () => {
      if (sessionId === currentSessionId) {
        stopNeuralSpeech();
        if (onError) onError(new Error('Falha ao reproduzir o áudio da meditação.'));
      }
    };

    const startVoiceNow = async () => {
      if (sessionId !== currentSessionId || isPausedInternal) return;
      clearIntroTimer();
      if (ambient) {
        duckAmbientSound(ambientVolume);
      }
      if (onStart) onStart();
      try {
        await audio.play();
        attachMediaSession(title);
      } catch (playErr) {
        if (sessionId === currentSessionId) {
          stopNeuralSpeech();
          if (onError) onError(playErr);
        }
      }
    };

    if (ambient && introDelayMs > 0) {
      // Começa com o piano suave (introdução de ~3,5s) e depois entra a narração!
      startAmbientSound(Math.min(0.24, ambientVolume + 0.08));
      if (onIntro) onIntro(introDelayMs);
      pendingIntroStart = startVoiceNow;
      introTimerId = setTimeout(() => {
        startVoiceNow();
      }, introDelayMs);
    } else {
      if (ambient) startAmbientSound(ambientVolume);
      await startVoiceNow();
    }
  } catch (err) {
    if (sessionId === currentSessionId) {
      if (onLoading) onLoading(false);
      stopNeuralSpeech();
      if (onError) onError(err);
    }
  }
}

/**
 * Reproduz texto avulso com voz neural MP3 (usado em outros módulos do app)
 */
export async function playNeuralSpeech(text, options = {}) {
  const {
    voice = 'pt-BR-FranciscaNeural',
    rate = '-4%',
    ambient = true,
    ambientVolume = 0.11,
    onStart,
    onEnd,
    onProgress,
    onError,
  } = options;

  stopNeuralSpeech();

  if (!text || !text.trim()) {
    if (onEnd) onEnd();
    return;
  }

  const sessionId = ++currentSessionId;
  isPlayingInternal = true;
  isPausedInternal = false;

  try {
    const response = await fetch(getTtsEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice, rate }),
    });

    if (!response || !response.ok) {
      throw new Error(`Falha no servidor de áudio neural: ${response?.status || 'desconectado'}`);
    }

    const audioBlob = await response.blob();
    if (sessionId !== currentSessionId) return;

    if (currentBlobUrl) {
      URL.revokeObjectURL(currentBlobUrl);
    }
    currentBlobUrl = URL.createObjectURL(audioBlob);

    const audio = new Audio(currentBlobUrl);
    currentAudio = audio;
    await waitForAudioReady(audio);
    if (sessionId !== currentSessionId) return;

    audio.ontimeupdate = () => {
      if (sessionId === currentSessionId && onProgress && audio.duration) {
        onProgress(audio.currentTime, audio.duration, (audio.currentTime / audio.duration) * 100);
      }
    };

    audio.onended = () => {
      if (sessionId === currentSessionId) {
        isPlayingInternal = false;
        stopAmbientSound();
        if (onEnd) onEnd();
      }
    };

    audio.onerror = (err) => {
      if (sessionId === currentSessionId) {
        stopNeuralSpeech();
        if (onError) onError(err);
      }
    };

    if (ambient) startAmbientSound(ambientVolume);
    if (onStart) onStart();
    await audio.play();
    attachMediaSession();
  } catch (error) {
    if (sessionId === currentSessionId) {
      stopNeuralSpeech();
      if (onError) onError(error);
    }
  }
}

export function seekNeuralSpeech(percent) {
  if (!currentAudio || !currentAudio.duration || isNaN(currentAudio.duration)) return;
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  currentAudio.currentTime = (clamped / 100) * currentAudio.duration;
}

export function pauseNeuralSpeech() {
  isPausedInternal = true;
  if (introTimerId) {
    clearTimeout(introTimerId);
    introTimerId = null;
  }
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try { navigator.mediaSession.playbackState = 'paused'; } catch (_) {}
  }
  if (currentAudio) {
    try { currentAudio.pause(); } catch (_) {}
  }
  if (currentAmbientAudio) {
    try { currentAmbientAudio.pause(); } catch (_) {}
  }
}

export function resumeNeuralSpeech() {
  isPausedInternal = false;
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try { navigator.mediaSession.playbackState = 'playing'; } catch (_) {}
  }
  if (currentAmbientAudio) {
    try { currentAmbientAudio.play().catch(() => {}); } catch (_) {}
  }
  if (pendingIntroStart) {
    const fn = pendingIntroStart;
    pendingIntroStart = null;
    fn();
    return;
  }
  if (currentAudio) {
    try { currentAudio.play().catch(() => {}); } catch (_) {}
  }
}

export function stopNeuralSpeech() {
  currentSessionId++;
  isPlayingInternal = false;
  isPausedInternal = false;
  clearIntroTimer();
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try { navigator.mediaSession.playbackState = 'none'; } catch (_) {}
  }

  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch (_) {}
    currentAudio = null;
  }

  if (currentBlobUrl) {
    URL.revokeObjectURL(currentBlobUrl);
    currentBlobUrl = null;
  }

  stopAmbientSound();
}

export function isNeuralSpeaking() {
  return isPlayingInternal && !isPausedInternal;
}
