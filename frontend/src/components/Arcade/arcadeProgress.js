// ═══════════════════════════════════════════════════════════════════
// PERSISTÊNCIA LOCAL DE PROGRESSO — Arcade Bíblico 1Convite
// Isolado por conta de usuário (userEmail)
// ═══════════════════════════════════════════════════════════════════

function getStorageKey(userEmail = '') {
  const clean = String(userEmail || '').trim().toLowerCase();
  return clean ? `arcade-progress-v2:${clean}` : 'arcade-progress-v2:guest';
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadArcadeProgress(userEmail = '') {
  try {
    const raw = localStorage.getItem(getStorageKey(userEmail));
    if (!raw) return { games: {}, dailyCompletedDate: '', totalMatches: 0 };
    const parsed = JSON.parse(raw);
    return {
      games: parsed?.games || {},
      dailyCompletedDate: parsed?.dailyCompletedDate || '',
      totalMatches: Number(parsed?.totalMatches || 0)
    };
  } catch {
    return { games: {}, dailyCompletedDate: '', totalMatches: 0 };
  }
}

export function recordArcadeResult(userEmail = '', gameId, { score = 0, stars = 1 }) {
  const current = loadArcadeProgress(userEmail);
  const prev = current.games[gameId] || { bestScore: 0, bestStars: 0, plays: 0 };
  const today = getTodayKey();
  const isFirstPlayToday = current.dailyCompletedDate !== today;

  const updated = {
    ...current,
    totalMatches: current.totalMatches + 1,
    dailyCompletedDate: today,
    games: {
      ...current.games,
      [gameId]: {
        bestScore: Math.max(prev.bestScore, score),
        bestStars: Math.max(prev.bestStars, stars),
        plays: prev.plays + 1,
        lastPlayedAt: new Date().toISOString()
      }
    }
  };

  try {
    localStorage.setItem(getStorageKey(userEmail), JSON.stringify(updated));
  } catch {}

  return { progress: updated, earnedDailyBonus: isFirstPlayToday };
}

export function isDailyChallengeDone(progress) {
  return progress?.dailyCompletedDate === getTodayKey();
}

export function calculateStars(ratio) {
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.55) return 2;
  return 1;
}
