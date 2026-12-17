// ═════════════════════════════════════════════════════════════════
// 1CONVITE — SERVIÇO DE CONVITES DIÁRIOS RASTREÁVEIS & METAS
// Comunica com o backend Turso + fallback resiliente em localStorage
// ═════════════════════════════════════════════════════════════════
import { getApiBaseUrl } from './weeklyAudioCache';

const LOCAL_INVITES_KEY = '1convite_daily_invites_v1';
const LOCAL_META_KEY = '1convite_daily_meta_v1';

function readLocalInvites(userContact) {
  try {
    const raw = localStorage.getItem(`${LOCAL_INVITES_KEY}:${userContact || 'anon'}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalInvites(userContact, list) {
  try {
    localStorage.setItem(`${LOCAL_INVITES_KEY}:${userContact || 'anon'}`, JSON.stringify(list.slice(0, 50)));
  } catch (_) {}
}

function readLocalMeta(userContact) {
  try {
    const raw = localStorage.getItem(`${LOCAL_META_KEY}:${userContact || 'anon'}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { period: 'semanal', target_count: 5, focus_note: '' };
}

function saveLocalMeta(userContact, meta) {
  try {
    localStorage.setItem(`${LOCAL_META_KEY}:${userContact || 'anon'}`, JSON.stringify(meta));
  } catch (_) {}
}

export async function createDailyInvite(payload) {
  const userContact = String(payload.userEmail || payload.user_contact || 'convidado@1convite.com.br').trim().toLowerCase();
  const base = getApiBaseUrl();

  try {
    const res = await fetch(`${base}/convites-diarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_contact: userContact,
        sender_name: payload.senderName || 'Um amigo no 1Convite',
        recipient_name: payload.recipientName || '',
        day_number: payload.dayNumber || 1,
        template_id: payload.templateId || 'palavra',
        tag: payload.tag || '1CONVITE',
        title: payload.title || '',
        quote_text: payload.quoteText || '',
        verse_ref: payload.verseRef || '',
        bg_id: payload.bgId || '',
        bg_url: payload.bgUrl || '',
        channel: payload.channel || 'whatsapp',
      }),
    });
    const data = await res.json();
    if (res.ok && data?.success) {
      const local = readLocalInvites(userContact);
      saveLocalInvites(userContact, [data.invite, ...local.filter((i) => i.code !== data.code)]);
      return data;
    }
  } catch (_) {}

  // Fallback local se estiver offline
  const localCode = 'L' + Math.random().toString(36).substring(2, 7).toUpperCase();
  const fallbackInvite = {
    code: localCode,
    user_contact: userContact,
    sender_name: payload.senderName || 'Um amigo no 1Convite',
    recipient_name: payload.recipientName || '',
    day_number: payload.dayNumber || 1,
    template_id: payload.templateId || 'palavra',
    tag: payload.tag || '1CONVITE',
    title: payload.title || '',
    quote_text: payload.quoteText || '',
    verse_ref: payload.verseRef || '',
    bg_id: payload.bgId || '',
    bg_url: payload.bgUrl || '',
    channel: payload.channel || 'whatsapp',
    clicks_count: 0,
    views_count: 0,
    listened_count: 0,
    responded_count: 0,
    created_at: new Date().toISOString(),
  };
  const local = readLocalInvites(userContact);
  saveLocalInvites(userContact, [fallbackInvite, ...local]);
  return {
    success: true,
    offline: true,
    code: localCode,
    shareUrl: `https://1convite.com.br/?c=${localCode}`,
    invite: fallbackInvite,
  };
}

export async function fetchDailyInviteDashboard(userEmail) {
  const userContact = String(userEmail || 'convidado@1convite.com.br').trim().toLowerCase();
  const base = getApiBaseUrl();

  try {
    const res = await fetch(`${base}/convites-diarios/dashboard?user_contact=${encodeURIComponent(userContact)}`);
    const data = await res.json();
    if (res.ok && data?.success) {
      if (data.meta) saveLocalMeta(userContact, data.meta);
      if (Array.isArray(data.recentInvites)) saveLocalInvites(userContact, data.recentInvites);
      return data;
    }
  } catch (_) {}

  const meta = readLocalMeta(userContact);
  const invites = readLocalInvites(userContact);
  const periodMs = meta.period === 'mensal' ? 30 * 86400000 : 7 * 86400000;
  const cutoff = Date.now() - periodMs;
  const periodList = invites.filter((i) => Date.parse(i.created_at || '') >= cutoff);

  const summarize = (list) => ({
    sent: list.length,
    clicked: list.filter((i) => Number(i.clicks_count || 0) > 0).length,
    viewed: list.filter((i) => Number(i.views_count || 0) > 0).length,
    listened: list.filter((i) => Number(i.listened_count || 0) > 0).length,
    responded: list.filter((i) => Number(i.responded_count || 0) > 0).length,
  });

  return {
    success: true,
    offline: true,
    meta,
    periodStats: summarize(periodList),
    allTimeStats: summarize(invites),
    recentInvites: invites.slice(0, 20),
  };
}

export async function saveDailyInviteMeta(userEmail, { period, targetCount, focusNote = '' }) {
  const userContact = String(userEmail || 'convidado@1convite.com.br').trim().toLowerCase();
  const cleanMeta = {
    period: period === 'mensal' ? 'mensal' : 'semanal',
    target_count: Math.max(1, Math.min(30, Number(targetCount) || 5)),
    focus_note: String(focusNote || '').trim(),
  };
  saveLocalMeta(userContact, cleanMeta);

  const base = getApiBaseUrl();
  try {
    const res = await fetch(`${base}/convites-diarios/meta`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_contact: userContact,
        period: cleanMeta.period,
        target_count: cleanMeta.target_count,
        focus_note: cleanMeta.focus_note,
      }),
    });
    const data = await res.json();
    if (res.ok && data?.success) return data;
  } catch (_) {}

  return { success: true, offline: true, meta: cleanMeta };
}

export async function fetchPublicDailyInvite(code) {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/convites-diarios/public/${encodeURIComponent(code)}`);
  const data = await res.json();
  if (!res.ok || !data?.success) {
    throw new Error(data?.error || 'Convite não encontrado.');
  }
  return data.invite;
}

export async function sendPublicDailyInviteEvent(code, { eventType, responderName = '', responseType = '', responseMessage = '' }) {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/convites-diarios/public/${encodeURIComponent(code)}/event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event_type: eventType,
      responder_name: responderName,
      response_type: responseType,
      response_message: responseMessage,
    }),
  });
  return res.json().catch(() => ({ success: false }));
}
