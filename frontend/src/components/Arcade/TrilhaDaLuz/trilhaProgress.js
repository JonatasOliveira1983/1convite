// ═══════════════════════════════════════════════════════════════════
// SAVE SYSTEM VERSIONADO — Chaminha: Trilha da Luz
// Isolado por conta de usuário (userEmail)
// ═══════════════════════════════════════════════════════════════════

const SAVE_VERSION = 1;

function getKey(userEmail = '') {
  const clean = String(userEmail || '').trim().toLowerCase();
  return clean ? `trilha-luz-save-v${SAVE_VERSION}:${clean}` : `trilha-luz-save-v${SAVE_VERSION}:guest`;
}

export function getDefaultTrilhaSave() {
  return {
    version: SAVE_VERSION,
    unlockedLevel: 1,
    levels: {}, // { [levelId]: { stars: 1..3, bestScore: number, completed: boolean } }
    upgrades: {
      speed: 0,
      power: 0,
      shield: 0
    },
    totalRelics: 0
  };
}

export function loadTrilhaSave(userEmail = '') {
  try {
    const raw = localStorage.getItem(getKey(userEmail));
    if (!raw) return getDefaultTrilhaSave();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultTrilhaSave(),
      ...parsed,
      upgrades: {
        speed: Number(parsed?.upgrades?.speed || 0),
        power: Number(parsed?.upgrades?.power || 0),
        shield: Number(parsed?.upgrades?.shield || 0)
      },
      levels: parsed?.levels || {}
    };
  } catch {
    return getDefaultTrilhaSave();
  }
}

export function persistTrilhaSave(userEmail = '', save) {
  try {
    localStorage.setItem(getKey(userEmail), JSON.stringify({ ...save, version: SAVE_VERSION }));
  } catch {}
}

export function recordLevelCompletion(userEmail, levelId, { score, stars, collectedRelic }) {
  const current = loadTrilhaSave(userEmail);
  const prev = current.levels[levelId] || { stars: 0, bestScore: 0, completed: false };
  const next = {
    ...current,
    unlockedLevel: Math.min(5, Math.max(current.unlockedLevel, levelId + 1)),
    totalRelics: current.totalRelics + (collectedRelic ? 1 : 0),
    levels: {
      ...current.levels,
      [levelId]: {
        stars: Math.max(prev.stars, stars),
        bestScore: Math.max(prev.bestScore, score),
        completed: true
      }
    }
  };
  persistTrilhaSave(userEmail, next);
  return next;
}

export function buyTrilhaUpgrade(userEmail, upgradeId, maxLevel = 3) {
  const current = loadTrilhaSave(userEmail);
  const lvl = Number(current.upgrades?.[upgradeId] || 0);
  if (lvl >= maxLevel) return current;
  const next = {
    ...current,
    upgrades: {
      ...current.upgrades,
      [upgradeId]: lvl + 1
    }
  };
  persistTrilhaSave(userEmail, next);
  return next;
}
