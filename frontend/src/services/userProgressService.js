// ═══════════════════════════════════════════════════════════════════════════════
// SERVIÇO DE MEMÓRIA PERSISTENTE POR USUÁRIO (TURSO CLOUD + LOCALSTORAGE ISOLADO)
// ═══════════════════════════════════════════════════════════════════════════════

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

const GUEST_CONTACTS = new Set(['', 'guest', 'convidado@1convite.com.br', 'membro@1convite.com']);

export function normalizeUserKey(contact) {
  return String(contact || '').trim().toLowerCase() || 'guest';
}

export function isPersistentUser(contact) {
  const clean = String(contact || '').trim().toLowerCase();
  return Boolean(clean && !GUEST_CONTACTS.has(clean));
}

export function readLocalModuleState(contact, moduleKey, fallback = null, legacyKeys = []) {
  const userKey = normalizeUserKey(contact);
  const scopedKey = `1convite_mod_${moduleKey}_${userKey}`;
  try {
    const raw = localStorage.getItem(scopedKey);
    if (raw) return JSON.parse(raw);
    for (const legacyKey of legacyKeys) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (legacyRaw) {
        return JSON.parse(legacyRaw);
      }
    }
  } catch {
    // ignore parse errors
  }
  return fallback;
}

export function writeLocalModuleState(contact, moduleKey, state) {
  const userKey = normalizeUserKey(contact);
  const scopedKey = `1convite_mod_${moduleKey}_${userKey}`;
  try {
    localStorage.setItem(scopedKey, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export async function fetchAllUserProgress(contact) {
  if (!isPersistentUser(contact)) return {};
  try {
    const resp = await fetch(`${API_BASE}/usuario/progresso?contact=${encodeURIComponent(normalizeUserKey(contact))}`);
    if (!resp.ok) return {};
    const data = await resp.json();
    return data?.success && data.modules ? data.modules : {};
  } catch {
    return {};
  }
}

export async function fetchUserModuleProgress(contact, moduleKey) {
  if (!isPersistentUser(contact)) return null;
  try {
    const resp = await fetch(
      `${API_BASE}/usuario/progresso?contact=${encodeURIComponent(normalizeUserKey(contact))}&moduleKey=${encodeURIComponent(moduleKey)}`
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    return data?.success && data.modules && data.modules[moduleKey] !== undefined ? data.modules[moduleKey] : null;
  } catch {
    return null;
  }
}

export async function saveUserModuleProgress(contact, moduleKey, state) {
  writeLocalModuleState(contact, moduleKey, state);
  if (!isPersistentUser(contact)) return { success: true, localOnly: true };
  try {
    const resp = await fetch(`${API_BASE}/usuario/progresso`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contact: normalizeUserKey(contact),
        moduleKey,
        state
      })
    });
    return await resp.json();
  } catch {
    return { success: false, offline: true };
  }
}
