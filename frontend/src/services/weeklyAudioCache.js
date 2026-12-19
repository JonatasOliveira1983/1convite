// ═════════════════════════════════════════════════════════════════════
// 1CONVITE — CACHE SEMANAL ROTATIVO DE ÁUDIOS DA MEDITAÇÃO
// Baixa os 7 dias da semana atual para o aparelho (PWA / Mobile) e
// limpa automaticamente os áudios de semanas anteriores.
// ═════════════════════════════════════════════════════════════════════

export const MEDITATION_AUDIO_VERSION = 'v4';
const CACHE_PREFIX = `1convite-meditation-audio-${MEDITATION_AUDIO_VERSION}-`;
const LEGACY_CACHE_PREFIX = '1convite-meditation-audio-';

export function normalizeVoiceSlug(voice) {
  const v = String(voice || 'francisca').toLowerCase();
  if (v.includes('antonio')) return 'antonio';
  return 'francisca';
}

export function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    const isCapacitor = Boolean(
      (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) ||
      window.location.protocol === 'capacitor:' ||
      window.location.protocol === 'file:' ||
      (typeof navigator !== 'undefined' && navigator.userAgent && navigator.userAgent.includes('Capacitor'))
    );
    const host = window.location.hostname;
    if (!isCapacitor && (host === 'localhost' || host === '127.0.0.1')) {
      return '/api/v1';
    }
  }
  return import.meta.env.VITE_API_URL || 'https://oneconvite.onrender.com/api/v1';
}

export function getWeekWindow(dayNum) {
  const safeDay = Math.max(1, Math.min(365, Number(dayNum) || 1));
  const weekIndex = Math.floor((safeDay - 1) / 7) + 1;
  const startDay = (weekIndex - 1) * 7 + 1;
  const endDay = Math.min(365, startDay + 6);
  const days = [];
  for (let d = startDay; d <= endDay; d++) days.push(d);
  const year = new Date().getFullYear();
  return {
    weekKey: `${year}-W${String(weekIndex).padStart(2, '0')}`,
    weekIndex,
    startDay,
    endDay,
    days,
  };
}

export function getMeditationAudioUrl(dayNum, voice = 'francisca') {
  const slug = normalizeVoiceSlug(voice);
  return `${getApiBaseUrl()}/audio/meditation/${dayNum}?voice=${slug}&v=${MEDITATION_AUDIO_VERSION}`;
}

function getCacheName(weekKey, voiceSlug) {
  return `${CACHE_PREFIX}${weekKey}-${voiceSlug}`;
}

/**
 * Remove caches de semanas antigas para manter o celular leve
 */
export async function cleanOldWeekCaches(currentWeekKey) {
  if (typeof caches === 'undefined') return 0;
  try {
    const keys = await caches.keys();
    let deleted = 0;
    for (const key of keys) {
      if (key.startsWith(LEGACY_CACHE_PREFIX) && !key.startsWith(`${CACHE_PREFIX}${currentWeekKey}-`)) {
        await caches.delete(key);
        deleted++;
      }
    }
    return deleted;
  } catch {
    return 0;
  }
}

/**
 * Verifica se um dia específico já está salvo no cache local do aparelho
 */
export async function getCachedMeditationBlob(dayNum, voice = 'francisca') {
  if (typeof caches === 'undefined') return null;
  try {
    const slug = normalizeVoiceSlug(voice);
    const { weekKey } = getWeekWindow(dayNum);
    const cacheName = getCacheName(weekKey, slug);
    const cache = await caches.open(cacheName);
    const url = getMeditationAudioUrl(dayNum, slug);
    const match = await cache.match(url);
    if (!match || !match.ok) return null;
    const blob = await match.blob();
    if (!blob || blob.size < 512) return null;
    return blob;
  } catch {
    return null;
  }
}

/**
 * Baixa e armazena um dia específico no cache semanal
 */
export async function fetchAndCacheMeditationBlob(dayNum, voice = 'francisca') {
  const slug = normalizeVoiceSlug(voice);
  const url = getMeditationAudioUrl(dayNum, slug);
  const response = await fetch(url, { method: 'GET', cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ao baixar áudio do dia ${dayNum}`);
  }
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('audio') && !contentType.includes('octet-stream')) {
    throw new Error('Resposta recebida não é um arquivo de áudio válido.');
  }

  const responseClone = response.clone();
  const blob = await response.blob();
  if (!blob || blob.size < 512) {
    throw new Error('Arquivo de áudio vazio.');
  }

  if (typeof caches !== 'undefined') {
    try {
      const { weekKey } = getWeekWindow(dayNum);
      const cache = await caches.open(getCacheName(weekKey, slug));
      await cache.put(url, responseClone);
    } catch (_) {}
  }

  return blob;
}

/**
 * Retorna quantos dos 7 dias da semana atual já estão offline no celular
 */
export async function getWeekCacheStatus(dayNum, voice = 'francisca') {
  const slug = normalizeVoiceSlug(voice);
  const windowInfo = getWeekWindow(dayNum);
  if (typeof caches === 'undefined') {
    return { ...windowInfo, cachedDays: [], totalDays: windowInfo.days.length, ready: false };
  }
  try {
    const cache = await caches.open(getCacheName(windowInfo.weekKey, slug));
    const cachedDays = [];
    for (const d of windowInfo.days) {
      const match = await cache.match(getMeditationAudioUrl(d, slug));
      if (match && match.ok) cachedDays.push(d);
    }
    return {
      ...windowInfo,
      cachedDays,
      totalDays: windowInfo.days.length,
      ready: cachedDays.length === windowInfo.days.length,
    };
  } catch {
    return { ...windowInfo, cachedDays: [], totalDays: windowInfo.days.length, ready: false };
  }
}

/**
 * Sincroniza os 7 dias da semana atual para o aparelho e limpa semanas antigas
 */
export async function syncCurrentWeekAudio(dayNum, voice = 'francisca', onProgress = null) {
  const slug = normalizeVoiceSlug(voice);
  const windowInfo = getWeekWindow(dayNum);
  await cleanOldWeekCaches(windowInfo.weekKey);

  const cachedDays = [];
  // Prioriza o dia atual primeiro, depois os demais dias da semana
  const orderedDays = [
    dayNum,
    ...windowInfo.days.filter((d) => d !== dayNum),
  ];

  for (let i = 0; i < orderedDays.length; i++) {
    const d = orderedDays[i];
    try {
      const existing = await getCachedMeditationBlob(d, slug);
      if (existing) {
        cachedDays.push(d);
      } else {
        await fetchAndCacheMeditationBlob(d, slug);
        cachedDays.push(d);
      }
    } catch (_) {
      // Continua tentando os próximos dias da semana sem travar o app
    }
    if (onProgress) {
      onProgress({
        completed: cachedDays.length,
        total: windowInfo.days.length,
        weekKey: windowInfo.weekKey,
        cachedDays: [...cachedDays],
      });
    }
  }

  return {
    ...windowInfo,
    cachedDays,
    totalDays: windowInfo.days.length,
    ready: cachedDays.length === windowInfo.days.length,
  };
}
