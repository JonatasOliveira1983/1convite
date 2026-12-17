import React, { useEffect, useState } from 'react';
import { fetchPublicDailyInvite, sendPublicDailyInviteEvent } from '../../services/dailyInviteService';
import {
  playMeditationAudio,
  pauseNeuralSpeech,
  resumeNeuralSpeech,
  stopNeuralSpeech,
  seekNeuralSpeech,
} from '../../services/neuralAudioPlayer';
import cafeData from '../../data/cafe_com_deus_365.json';
import appLogoDark from '../../assets/logomarca_dark.png';

const QUICK_RESPONSES = [
  { id: 'amem', short: 'Amém! Obrigado por lembrar', full: 'Amém! Obrigado por lembrar de mim' },
  { id: 'aceito', short: 'Aceito! Vamos nos ver', full: 'Aceito o convite! Vamos nos ver' },
  { id: 'cafe', short: 'Vamos tomar um café', full: 'Vamos tomar um café e conversar' },
  { id: 'oracao', short: 'Estou precisando de oração', full: 'Obrigado, estou precisando de oração' },
];

function formatHumanName(rawName) {
  const clean = String(rawName || '').trim().replace(/\s+/g, ' ');
  if (!clean) return 'Um amigo no 1Convite';
  const parts = clean.split(' ');
  const pick = parts.length > 2 ? [parts[0], parts[parts.length - 1]] : parts;
  const minor = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return pick
    .map((w, idx) => {
      const low = w.toLowerCase();
      if (idx > 0 && minor.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

function cleanRefText(ref) {
  return String(ref || '')
    .replace(/\s*[•·-]\s*toque no link.*$/i, '')
    .replace(/\s*[•·-]\s*ouça a oração.*$/i, '')
    .trim();
}

function formatAudioTime(sec) {
  if (!sec || isNaN(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function DailyInviteLanding({ code, onEnterApp }) {
  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [responderName, setResponderName] = useState('');
  const [selectedResponse, setSelectedResponse] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [responded, setResponded] = useState(false);
  const [sendingResponse, setSendingResponse] = useState(false);

  const [audioPhase, setAudioPhase] = useState('idle'); // 'idle' | 'loading' | 'intro' | 'playing' | 'paused' | 'error'
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [showFullReading, setShowFullReading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchPublicDailyInvite(code)
      .then((data) => {
        if (cancelled) return;
        setInvite(data);
        setLoading(false);
        setTimeout(() => {
          if (!cancelled) {
            sendPublicDailyInviteEvent(code, { eventType: 'viewed' }).catch(() => {});
          }
        }, 3000);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Este convite não foi encontrado.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      stopNeuralSpeech();
    };
  }, [code]);

  const meditation = invite
    ? cafeData.find((m) => Number(m.day) === Number(invite.day_number)) || cafeData[0]
    : null;

  const senderDisplay = formatHumanName(invite?.sender_name);
  const recipientDisplay = invite?.recipient_name ? formatHumanName(invite.recipient_name) : '';
  const cleanedRef = cleanRefText(invite?.verse_ref);

  const handleToggleListen = () => {
    if (audioPhase === 'playing' || audioPhase === 'intro') {
      pauseNeuralSpeech();
      setAudioPhase('paused');
      return;
    }
    if (audioPhase === 'paused') {
      resumeNeuralSpeech();
      setAudioPhase('playing');
      return;
    }
    if (!invite) return;

    setAudioPhase('loading');
    sendPublicDailyInviteEvent(code, { eventType: 'listened' }).catch(() => {});

    playMeditationAudio({
      day: invite.day_number || 1,
      voice: 'pt-BR-FranciscaNeural',
      title: meditation?.title || 'Reflexão Diária • 1Convite',
      ambient: true,
      ambientVolume: 0.11,
      introDelayMs: 3500,
      onLoading: (val) => {
        if (val) setAudioPhase('loading');
      },
      onIntro: () => setAudioPhase('intro'),
      onStart: () => setAudioPhase('playing'),
      onProgress: (cur, dur, pct) => {
        setAudioCurrentTime(cur);
        setAudioDuration(dur);
        setAudioProgress(pct);
      },
      onEnd: () => {
        setAudioPhase('idle');
        setAudioProgress(100);
      },
      onError: () => setAudioPhase('error'),
    });
  };

  const handleSeek = (e) => {
    if (!audioDuration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    seekNeuralSpeech(pct);
    setAudioProgress(pct);
  };

  const handleSendResponse = async (responseLabel) => {
    const finalType = responseLabel || selectedResponse || 'Respondeu ao convite';
    setSendingResponse(true);
    try {
      await sendPublicDailyInviteEvent(code, {
        eventType: 'responded',
        responderName: responderName.trim(),
        responseType: finalType,
        responseMessage: customNote.trim() || finalType,
      });
      setSelectedResponse(finalType);
      setResponded(true);
    } finally {
      setSendingResponse(false);
    }
  };

  const isPlayingOrIntro = audioPhase === 'playing' || audioPhase === 'intro';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at top center, #241911 0%, #0C0E14 54%, #06070A 100%)',
      color: '#F8FAFC',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '22px 16px 48px',
      fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
      boxSizing: 'border-box',
    }}>
      <div style={{ width: '100%', maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Logomarca 1Convite em destaque no topo */}
        <header style={{ textAlign: 'center', paddingTop: '4px' }}>
          <img
            src={appLogoDark}
            alt="1Convite"
            style={{ height: '46px', width: 'auto', objectFit: 'contain', display: 'inline-block' }}
          />
        </header>

        {loading && (
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '26px',
            padding: '44px 24px',
            textAlign: 'center',
            color: '#CBD5E1',
          }}>
            Abrindo seu 1Convite especial...
          </div>
        )}

        {!loading && error && (
          <div style={{
            background: 'rgba(18, 21, 30, 0.92)',
            border: '1px solid rgba(249,115,22,0.35)',
            borderRadius: '26px',
            padding: '32px 24px',
            textAlign: 'center',
          }}>
            <h2 style={{ margin: '0 0 10px', fontSize: '1.2rem' }}>Convite indisponível</h2>
            <p style={{ color: '#94A3B8', fontSize: '0.92rem', margin: '0 0 20px' }}>{error}</p>
            <button
              type="button"
              onClick={onEnterApp}
              style={{
                width: '100%',
                minHeight: '48px',
                borderRadius: '14px',
                border: 'none',
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              Conhecer o 1Convite
            </button>
          </div>
        )}

        {!loading && invite && (
          <>
            {/* ── CARD PRINCIPAL EDITORIAL ── */}
            <article style={{
              background: '#12151F',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '28px',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
            }}>
              {/* Hero Fotográfico Luminoso */}
              <div style={{
                position: 'relative',
                padding: '24px 22px 26px',
                minHeight: '290px',
                backgroundImage: invite.bg_url
                  ? `linear-gradient(180deg, rgba(8,10,16,0.18) 0%, rgba(8,10,16,0.42) 48%, rgba(12,15,24,0.92) 100%), url(${invite.bg_url})`
                  : 'linear-gradient(145deg, #D97706 0%, #451A03 100%)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '18px',
              }}>
                {/* Linha superior: Pílula compacta + remetente */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '999px',
                    background: 'rgba(15, 20, 32, 0.72)',
                    border: '1px solid rgba(249, 115, 22, 0.65)',
                    backdropFilter: 'blur(8px)',
                    color: '#FED7AA',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                  }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    <span>{invite.tag || '1CONVITE ESPECIAL'}</span>
                  </span>

                  <span style={{
                    padding: '5px 11px',
                    borderRadius: '999px',
                    background: 'rgba(15, 20, 32, 0.66)',
                    backdropFilter: 'blur(8px)',
                    color: '#F1F5F9',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                  }}>
                    De <strong>{senderDisplay}</strong>
                  </span>
                </div>

                {/* Frase em destaque nobre */}
                <div>
                  {recipientDisplay && (
                    <div style={{ fontSize: '0.84rem', color: '#FED7AA', fontWeight: 700, marginBottom: '8px' }}>
                      Especialmente para {recipientDisplay}
                    </div>
                  )}

                  <blockquote style={{
                    margin: '0 0 12px',
                    fontFamily: 'Georgia, "Playfair Display", serif',
                    fontSize: '1.34rem',
                    fontWeight: 500,
                    lineHeight: 1.44,
                    color: '#FFFFFF',
                    textShadow: '0 2px 14px rgba(0,0,0,0.85)',
                  }}>
                    “{invite.quote_text}”
                  </blockquote>

                  {cleanedRef && (
                    <div style={{
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      color: '#FDBA74',
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      lineHeight: 1.4,
                    }}>
                      {cleanedRef}
                    </div>
                  )}
                </div>
              </div>

              {/* ── MINI-PLAYER DE ESTÚDIO (ESTRELA DA PÁGINA) ── */}
              <div style={{ padding: '18px 20px 16px', background: 'linear-gradient(180deg, #151926 0%, #11141E 100%)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <button
                    type="button"
                    onClick={handleToggleListen}
                    aria-label={isPlayingOrIntro ? 'Pausar meditação' : 'Ouvir meditação de hoje'}
                    style={{
                      width: '56px',
                      height: '56px',
                      flexShrink: 0,
                      borderRadius: '50%',
                      border: 'none',
                      background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 10px 26px rgba(249, 115, 22, 0.42)',
                    }}
                  >
                    {audioPhase === 'loading' ? (
                      <span style={{
                        width: '22px',
                        height: '22px',
                        border: '3px solid rgba(255,255,255,0.35)',
                        borderTopColor: '#FFFFFF',
                        borderRadius: '50%',
                        display: 'inline-block',
                        animation: 'spin 0.8s linear infinite',
                      }} />
                    ) : isPlayingOrIntro ? (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="4" width="4" height="16" rx="1.2" />
                        <rect x="14" y="4" width="4" height="16" rx="1.2" />
                      </svg>
                    ) : (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '3px' }}>
                        <polygon points="6 3 20 12 6 21 6 3" />
                      </svg>
                    )}
                  </button>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.25 }}>
                      {audioPhase === 'loading' && 'Preparando reflexão narrada...'}
                      {audioPhase === 'intro' && 'Piano suave • A voz já vai começar'}
                      {audioPhase === 'playing' && 'Ouvindo a Meditação de Hoje'}
                      {audioPhase === 'paused' && 'Meditação pausada'}
                      {audioPhase === 'error' && 'Toque para tentar ouvir novamente'}
                      {audioPhase === 'idle' && 'Ouvir a Meditação de Hoje'}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#94A3B8', marginTop: '3px' }}>
                      Áudio narrado (~2 min) com piano suave ao fundo
                    </div>

                    {/* Barra de progresso clicável */}
                    <div
                      onClick={handleSeek}
                      role="progressbar"
                      aria-valuenow={Math.round(audioProgress)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      style={{
                        marginTop: '10px',
                        height: '6px',
                        borderRadius: '999px',
                        background: 'rgba(255,255,255,0.1)',
                        overflow: 'hidden',
                        cursor: audioDuration ? 'pointer' : 'default',
                      }}
                    >
                      <div style={{
                        width: `${audioProgress}%`,
                        height: '100%',
                        borderRadius: '999px',
                        background: 'linear-gradient(90deg, #F97316, #FBBF24)',
                        transition: 'width 0.2s linear',
                      }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#64748B', marginTop: '4px' }}>
                      <span>{formatAudioTime(audioCurrentTime)}</span>
                      <span>{audioDuration ? formatAudioTime(audioDuration) : '~02:00'}</span>
                    </div>
                  </div>
                </div>

                {/* Opção discreta para ler a meditação caso esteja sem fone */}
                {meditation && (
                  <div style={{ marginTop: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setShowFullReading((v) => !v)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        border: '1px solid rgba(255,255,255,0.08)',
                        background: 'rgba(255,255,255,0.03)',
                        color: '#CBD5E1',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>{showFullReading ? 'Ocultar texto da meditação' : 'Prefere ler? Abrir meditação e oração de hoje'}</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" style={{ transform: showFullReading ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {showFullReading && (
                      <div style={{
                        marginTop: '12px',
                        padding: '16px',
                        borderRadius: '14px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        fontSize: '0.88rem',
                        lineHeight: 1.65,
                        color: '#E2E8F0',
                      }}>
                        <div style={{ fontWeight: 800, color: '#FDBA74', marginBottom: '8px', fontSize: '0.94rem' }}>
                          {meditation.title}
                        </div>
                        <p style={{ margin: '0 0 12px', fontStyle: 'italic', color: '#F8FAFC' }}>{meditation.verse}</p>
                        {String(meditation.reflection || '').split(/\n+/).filter(Boolean).map((p, idx) => (
                          <p key={idx} style={{ margin: '0 0 10px', color: '#CBD5E1' }}>{p}</p>
                        ))}
                        {meditation.prayer && (
                          <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', fontStyle: 'italic', color: '#FED7AA' }}>
                            <strong>Oração:</strong> {meditation.prayer}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── RESPOSTA RÁPIDA EM GRADE 2×2 ── */}
              <div style={{ padding: '18px 20px 20px' }}>
                {responded ? (
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.38)',
                    borderRadius: '16px',
                    padding: '16px',
                    textAlign: 'center',
                  }}>
                    <div style={{ color: '#34D399', fontWeight: 800, fontSize: '0.96rem', marginBottom: '4px' }}>
                      Resposta enviada para {senderDisplay}!
                    </div>
                    <div style={{ color: '#CBD5E1', fontSize: '0.84rem' }}>
                      “{customNote.trim() || selectedResponse}”
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#E2E8F0', marginBottom: '10px' }}>
                      Responder para {senderDisplay} em 1 toque:
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                      {QUICK_RESPONSES.map((qr) => (
                        <button
                          key={qr.id}
                          type="button"
                          disabled={sendingResponse}
                          onClick={() => handleSendResponse(qr.full)}
                          style={{
                            minHeight: '54px',
                            textAlign: 'left',
                            padding: '10px 12px',
                            borderRadius: '14px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.04)',
                            color: '#F1F5F9',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            lineHeight: 1.3,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                          }}
                        >
                          <span>{qr.short}</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2.4" style={{ flexShrink: 0 }}>
                            <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                          </svg>
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Ou escreva seu nome / recado..."
                        value={customNote}
                        onChange={(e) => setCustomNote(e.target.value)}
                        style={{
                          flex: 1,
                          minHeight: '42px',
                          borderRadius: '12px',
                          border: '1px solid rgba(255,255,255,0.12)',
                          background: 'rgba(255,255,255,0.04)',
                          color: '#FFFFFF',
                          padding: '8px 12px',
                          fontSize: '0.84rem',
                        }}
                      />
                      <button
                        type="button"
                        disabled={sendingResponse || !customNote.trim()}
                        onClick={() => handleSendResponse('Mensagem pessoal')}
                        style={{
                          minHeight: '42px',
                          padding: '0 16px',
                          borderRadius: '12px',
                          border: 'none',
                          background: customNote.trim() ? '#F97316' : 'rgba(255,255,255,0.09)',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.84rem',
                          cursor: customNote.trim() ? 'pointer' : 'not-allowed',
                        }}
                      >
                        Enviar
                      </button>
                    </div>
                  </>
                )}
              </div>
            </article>

            {/* ── CARD DE CONVITE AO APP 1CONVITE (DESTAQUE NOBRE SEPARADO) ── */}
            <section style={{
              background: 'linear-gradient(145deg, rgba(249,115,22,0.14) 0%, rgba(18,21,31,0.95) 60%)',
              border: '1px solid rgba(249, 115, 22, 0.35)',
              borderRadius: '24px',
              padding: '20px',
              textAlign: 'center',
            }}>
              <img
                src={appLogoDark}
                alt="1Convite"
                style={{ height: '38px', width: 'auto', objectFit: 'contain', marginBottom: '8px' }}
              />
              <p style={{ margin: '0 0 14px', fontSize: '0.85rem', color: '#CBD5E1', lineHeight: 1.5 }}>
                Comece cada dia com uma meditação narrada, Bíblia em áudio e convites para quem você ama.
              </p>
              <button
                type="button"
                onClick={onEnterApp}
                style={{
                  width: '100%',
                  minHeight: '46px',
                  borderRadius: '14px',
                  border: '1px solid rgba(251, 146, 60, 0.7)',
                  background: 'rgba(249, 115, 22, 0.18)',
                  color: '#FED7AA',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Conhecer o Aplicativo 1Convite →
              </button>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
