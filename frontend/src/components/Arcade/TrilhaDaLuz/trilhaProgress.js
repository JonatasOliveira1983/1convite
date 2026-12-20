// ═══════════════════════════════════════════════════════════════════
// SAVE SYSTEM + API COMPETITIVA — Chaminha: Trilha da Luz
// Sincronizado com Turso/PostgreSQL + fallback offline no localStorage
// ═══════════════════════════════════════════════════════════════════

import {
  fetchUserModuleProgress,
  saveUserModuleProgress,
  isPersistentUser
} from '../../../services/userProgressService';

const SAVE_VERSION = 1;
const CONTROL_MODE_KEY = 'trilha-luz-control-mode-v1';

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const isCapacitor =
  typeof window !== 'undefined' &&
  Boolean(
    (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) ||
      window.location.protocol === 'capacitor:' ||
      window.location.protocol === 'file:' ||
      (typeof navigator !== 'undefined' && navigator.userAgent && navigator.userAgent.includes('Capacitor'))
  );

const API_BASE =
  isLocalHost && !isCapacitor
    ? 'http://localhost:3001/api/v1'
    : import.meta.env.VITE_API_URL || 'https://oneconvite.onrender.com/api/v1';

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
  const payload = { ...save, version: SAVE_VERSION };
  try {
    localStorage.setItem(getKey(userEmail), JSON.stringify(payload));
  } catch {}
  if (isPersistentUser(userEmail)) {
    saveUserModuleProgress(userEmail, 'trilha_luz_save', payload).catch(() => {});
  }
}

export async function syncTrilhaSaveFromCloud(userEmail = '') {
  const local = loadTrilhaSave(userEmail);
  if (!isPersistentUser(userEmail)) return local;
  try {
    const cloud = await fetchUserModuleProgress(userEmail, 'trilha_luz_save');
    if (!cloud || typeof cloud !== 'object') return local;

    const mergedLevels = { ...(local.levels || {}) };
    for (const [lvlKey, cLvl] of Object.entries(cloud.levels || {})) {
      const lLvl = mergedLevels[lvlKey] || { stars: 0, bestScore: 0, completed: false };
      mergedLevels[lvlKey] = {
        stars: Math.max(Number(lLvl.stars || 0), Number(cLvl?.stars || 0)),
        bestScore: Math.max(Number(lLvl.bestScore || 0), Number(cLvl?.bestScore || 0)),
        completed: Boolean(lLvl.completed || cLvl?.completed)
      };
    }

    const merged = {
      version: SAVE_VERSION,
      unlockedLevel: Math.max(Number(local.unlockedLevel || 1), Number(cloud.unlockedLevel || 1)),
      totalRelics: Math.max(Number(local.totalRelics || 0), Number(cloud.totalRelics || 0)),
      upgrades: {
        speed: Math.max(Number(local.upgrades?.speed || 0), Number(cloud.upgrades?.speed || 0)),
        power: Math.max(Number(local.upgrades?.power || 0), Number(cloud.upgrades?.power || 0)),
        shield: Math.max(Number(local.upgrades?.shield || 0), Number(cloud.upgrades?.shield || 0))
      },
      levels: mergedLevels
    };

    try {
      localStorage.setItem(getKey(userEmail), JSON.stringify(merged));
    } catch {}
    return merged;
  } catch {
    return local;
  }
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

// ── PREFERÊNCIA DE CONTROLE (D-PAD GIGANTE | JOYSTICK VIRTUAL) ──
export function loadControlMode() {
  try {
    const val = localStorage.getItem(CONTROL_MODE_KEY);
    return val === 'joystick' ? 'joystick' : 'dpad';
  } catch {
    return 'dpad';
  }
}

export function saveControlMode(mode) {
  try {
    localStorage.setItem(CONTROL_MODE_KEY, mode === 'joystick' ? 'joystick' : 'dpad');
  } catch {}
}

// ── RANKING LOCAL (FALLBACK OFFLINE) ──
function getRankingKey(userEmail = '') {
  const clean = String(userEmail || '').trim().toLowerCase();
  return clean ? `trilha-luz-ranking-v1:${clean}` : 'trilha-luz-ranking-v1:guest';
}

export function loadTrilhaRanking(userEmail = '') {
  try {
    const raw = localStorage.getItem(getRankingKey(userEmail));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addTrilhaRankingEntry(userEmail = '', { playerName, score, levelReached }) {
  if (!score || score <= 0) return loadTrilhaRanking(userEmail);
  const list = loadTrilhaRanking(userEmail);
  const next = [
    ...list,
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerName: (playerName || 'Jogador').trim().slice(0, 24),
      score: Number(score),
      levelReached: Number(levelReached || 1),
      date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    }
  ]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  try {
    localStorage.setItem(getRankingKey(userEmail), JSON.stringify(next));
  } catch {}
  return next;
}

// ── API COMPETITIVA ONLINE (TURSO / POSTGRESQL) ──
export async function submitTrilhaScoreOnline({
  userEmail = '',
  playerName = 'Jogador',
  score = 0,
  levelReached = 1,
  stars = 1,
  mode = 'solo'
}) {
  if (!score || score <= 0) return { success: false, skipped: true };
  try {
    const resp = await fetch(`${API_BASE}/arcade/trilha-luz/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userEmail ? { 'x-user-email': userEmail } : {})
      },
      body: JSON.stringify({
        userEmail,
        playerName,
        score: Math.floor(Number(score)),
        levelReached: Math.floor(Number(levelReached || 1)),
        stars: Math.floor(Number(stars || 0)),
        mode
      })
    });
    if (!resp.ok) return { success: false };
    return await resp.json();
  } catch {
    return { success: false, offline: true };
  }
}

export async function fetchTrilhaRankingOnline({ period = 'global', email = '', limit = 50 } = {}) {
  try {
    const params = new URLSearchParams({
      period: period === 'weekly' ? 'weekly' : 'global',
      limit: String(limit)
    });
    if (email) params.set('email', email);
    const resp = await fetch(`${API_BASE}/arcade/trilha-luz/ranking?${params.toString()}`);
    if (!resp.ok) return { success: false, ranking: [], myRank: null, topScore: 0 };
    return await resp.json();
  } catch {
    return { success: false, offline: true, ranking: [], myRank: null, topScore: 0 };
  }
}

export async function createTrilhaDuelOnline({
  challengerEmail = '',
  challengerName = 'Jogador',
  score = 0,
  levelReached = 1,
  levelId = 1,
  opponentEmail = '',
  opponentName = ''
}) {
  try {
    const resp = await fetch(`${API_BASE}/arcade/trilha-luz/duels`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(challengerEmail ? { 'x-user-email': challengerEmail } : {})
      },
      body: JSON.stringify({
        challengerEmail,
        challengerName,
        score: Math.floor(Number(score)),
        levelReached: Math.floor(Number(levelReached || 1)),
        levelId: Math.floor(Number(levelId || 1)),
        opponentEmail,
        opponentName
      })
    });
    return await resp.json();
  } catch {
    return { success: false, message: 'Sem conexão com o servidor.' };
  }
}

export async function fetchTrilhaDuelByCode(code = '') {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return { success: false, message: 'Informe o código do desafio.' };
  try {
    const resp = await fetch(`${API_BASE}/arcade/trilha-luz/duels/${encodeURIComponent(clean)}`);
    return await resp.json();
  } catch {
    return { success: false, message: 'Sem conexão com o servidor.' };
  }
}

export async function completeTrilhaDuelOnline(code, { opponentEmail = '', opponentName = 'Jogador', score = 0, levelReached = 1 }) {
  try {
    const resp = await fetch(`${API_BASE}/arcade/trilha-luz/duels/${encodeURIComponent(code)}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(opponentEmail ? { 'x-user-email': opponentEmail } : {})
      },
      body: JSON.stringify({
        opponentEmail,
        opponentName,
        score: Math.floor(Number(score)),
        levelReached: Math.floor(Number(levelReached || 1))
      })
    });
    return await resp.json();
  } catch {
    return { success: false, message: 'Sem conexão com o servidor.' };
  }
}

export async function fetchMyTrilhaDuelsOnline(email = '') {
  if (!isPersistentUser(email)) {
    return { success: true, duels: [], stats: { wins: 0, losses: 0, draws: 0, pending: 0 } };
  }
  try {
    const resp = await fetch(`${API_BASE}/arcade/trilha-luz/duels/mine?email=${encodeURIComponent(email)}`);
    if (!resp.ok) return { success: false, duels: [], stats: { wins: 0, losses: 0, draws: 0, pending: 0 } };
    return await resp.json();
  } catch {
    return { success: false, offline: true, duels: [], stats: { wins: 0, losses: 0, draws: 0, pending: 0 } };
  }
}

export function buildDuelShareUrl(code) {
  if (typeof window === 'undefined') return `https://1convite.com.br/?duelo=${code}`;
  const origin = window.location.origin.startsWith('http') ? window.location.origin : 'https://1convite.com.br';
  return `${origin}/?duelo=${encodeURIComponent(code)}`;
}
