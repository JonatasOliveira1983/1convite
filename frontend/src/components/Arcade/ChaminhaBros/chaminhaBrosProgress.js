// ═══════════════════════════════════════════════════════════════════
// SAVE SYSTEM + RANKING ONLINE — Chaminha Bros.
// Sincronizado com Turso/PostgreSQL (/api/v1/usuario/progresso)
// + fallback offline isolado por conta no localStorage
// ═══════════════════════════════════════════════════════════════════

import {
  fetchUserModuleProgress,
  saveUserModuleProgress,
  isPersistentUser
} from '../../../services/userProgressService';

const SAVE_VERSION = 1;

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

function getStorageKey(userEmail = '') {
  const clean = String(userEmail || '').trim().toLowerCase();
  return clean ? `chaminha-bros-save-v${SAVE_VERSION}:${clean}` : `chaminha-bros-save-v${SAVE_VERSION}:guest`;
}

export function getDefaultBrosSave() {
  return {
    version: SAVE_VERSION,
    selectedHero: 'chaminha',
    currentNode: '1-1',
    unlockedWorld: 1,
    lives: 5,
    totalScore: 0,
    totalCoinsCollected: 0,
    equippedStartForm: 'small',
    pWingActive: false,
    clearedNodes: [],
    usedTents: [],
    usedPanels: [],
    world1Completed: false,
    inventory: ['pao_vida', 'asas_aguia']
  };
}

export function loadBrosSave(userEmail = '') {
  try {
    const raw = localStorage.getItem(getStorageKey(userEmail));
    if (!raw) return getDefaultBrosSave();
    const parsed = JSON.parse(raw);
    const def = getDefaultBrosSave();
    return {
      ...def,
      ...parsed,
      lives: Math.max(1, Number(parsed?.lives ?? def.lives)),
      totalScore: Number(parsed?.totalScore || 0),
      totalCoinsCollected: Number(parsed?.totalCoinsCollected || 0),
      clearedNodes: Array.isArray(parsed?.clearedNodes) ? parsed.clearedNodes : [],
      usedTents: Array.isArray(parsed?.usedTents) ? parsed.usedTents : [],
      usedPanels: Array.isArray(parsed?.usedPanels) ? parsed.usedPanels : [],
      inventory: Array.isArray(parsed?.inventory) ? parsed.inventory : def.inventory
    };
  } catch {
    return getDefaultBrosSave();
  }
}

export function persistBrosSave(userEmail = '', save) {
  const payload = { ...save, version: SAVE_VERSION, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(getStorageKey(userEmail), JSON.stringify(payload));
  } catch {}
  if (isPersistentUser(userEmail)) {
    saveUserModuleProgress(userEmail, 'chaminha_bros_save', payload).catch(() => {});
  }
  return payload;
}

export async function syncBrosSaveFromCloud(userEmail = '') {
  const local = loadBrosSave(userEmail);
  if (!isPersistentUser(userEmail)) return local;
  try {
    const cloud = await fetchUserModuleProgress(userEmail, 'chaminha_bros_save');
    if (!cloud || typeof cloud !== 'object') return local;

    const mergedCleared = Array.from(new Set([...(local.clearedNodes || []), ...(cloud.clearedNodes || [])]));
    const mergedTents = Array.from(new Set([...(local.usedTents || []), ...(cloud.usedTents || [])]));
    const mergedPanels = Array.from(new Set([...(local.usedPanels || []), ...(cloud.usedPanels || [])]));

    const merged = {
      ...local,
      ...cloud,
      version: SAVE_VERSION,
      unlockedWorld: Math.max(Number(local.unlockedWorld || 1), Number(cloud.unlockedWorld || 1)),
      totalScore: Math.max(Number(local.totalScore || 0), Number(cloud.totalScore || 0)),
      totalCoinsCollected: Math.max(Number(local.totalCoinsCollected || 0), Number(cloud.totalCoinsCollected || 0)),
      world1Completed: Boolean(local.world1Completed || cloud.world1Completed),
      clearedNodes: mergedCleared,
      usedTents: mergedTents,
      usedPanels: mergedPanels,
      inventory: Array.isArray(cloud.inventory) && cloud.inventory.length > 0 ? cloud.inventory : local.inventory
    };
    try {
      localStorage.setItem(getStorageKey(userEmail), JSON.stringify(merged));
    } catch {}
    return merged;
  } catch {
    return local;
  }
}

export async function submitBrosScoreOnline({ userEmail, playerName, score, worldsCleared = 1, stagesCleared = 1, hero = 'chaminha' }) {
  try {
    const res = await fetch(`${API_BASE}/arcade/chaminha-bros/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userEmail ? { 'x-user-email': userEmail } : {})
      },
      body: JSON.stringify({
        userEmail,
        playerName,
        score: Math.floor(Number(score || 0)),
        worldsCleared,
        stagesCleared,
        hero
      })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchBrosRankingOnline({ userEmail = '', limit = 30 } = {}) {
  try {
    const params = new URLSearchParams({ limit: String(limit) });
    if (userEmail) params.set('email', userEmail);
    const res = await fetch(`${API_BASE}/arcade/chaminha-bros/ranking?${params.toString()}`, {
      headers: userEmail ? { 'x-user-email': userEmail } : {}
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
