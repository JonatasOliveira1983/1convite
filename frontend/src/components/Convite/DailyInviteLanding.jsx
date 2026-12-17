import React, { useEffect, useState } from 'react';
import { fetchPublicDailyInvite, sendPublicDailyInviteEvent } from '../../services/dailyInviteService';
import { playMeditationAudio, stopNeuralSpeech } from '../../services/neuralAudioPlayer';
import cafeData from '../../data/cafe_com_deus_365.json';
import appLogoDark from '../../assets/logomarca_dark.png';

const QUICK_RESPONSES = [
  { id: 'amem', label: 'Amém! Obrigado por lembrar de mim' },
  { id: 'aceito', label: 'Aceito o convite! Vamos nos ver' },
  { id: 'cafe', label: 'Vamos tomar um café e conversar' },
  { id: 'oracao', label: 'Obrigado, estou precisando de oração' },
];

export default function DailyInviteLanding({ code, onEnterApp }) {
  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [responderName, setResponderName] = useState('');
  const [selectedResponse, setSelectedResponse] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [responded, setResponded] = useState(false);
  const [sendingResponse, setSendingResponse] = useState(false);

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioStatusText, setAudioStatusText] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchPublicDailyInvite(code)
      .then((data) => {
        if (cancelled) return;
        setInvite(data);
        setLoading(false);
        // Após 3 segundos lendo o convite, registra como "viu/leu"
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

  const handleToggleListen = () => {
    if (isPlayingAudio || isLoadingAudio) {
      stopNeuralSpeech();
      setIsPlayingAudio(false);
      setIsLoadingAudio(false);
      setAudioStatusText('');
      return;
    }
    if (!invite) return;

    setIsLoadingAudio(true);
    setAudioStatusText('Preparando áudio...');
    sendPublicDailyInviteEvent(code, { eventType: 'listened' }).catch(() => {});

    playMeditationAudio({
      day: invite.day_number || 1,
      voice: 'pt-BR-FranciscaNeural',
      title: meditation?.title || 'Reflexão Diária • 1Convite',
      ambient: true,
      introDelayMs: 3500,
      onLoading: (val) => setIsLoadingAudio(val),
      onIntro: () => {
        setIsPlayingAudio(true);
        setAudioStatusText('Piano suave de introdução...');
      },
      onStart: () => {
        setIsPlayingAudio(true);
        setAudioStatusText('Ouvindo a reflexão do dia...');
      },
      onEnd: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setAudioStatusText('');
      },
      onError: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setAudioStatusText('Não foi possível reproduzir agora.');
      },
    });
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

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at top, #1f1712 0%, #0b0c10 62%, #050608 100%)',
      color: '#F8FAFC',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px 40px',
      fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <img src={appLogoDark} alt="1Convite" style={{ height: '38px', width: 'auto', objectFit: 'contain' }} />
        </div>

        {loading && (
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '24px',
            padding: '40px 24px',
            textAlign: 'center',
            color: '#CBD5E1',
          }}>
            Abrindo seu convite especial...
          </div>
        )}

        {!loading && error && (
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(249,115,22,0.35)',
            borderRadius: '24px',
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
                minHeight: '46px',
                borderRadius: '14px',
                border: 'none',
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              Conhecer o 1Convite
            </button>
          </div>
        )}

        {!loading && invite && (
          <div style={{
            background: 'rgba(15, 18, 28, 0.88)',
            border: '1px solid rgba(249, 115, 22, 0.35)',
            borderRadius: '26px',
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
          }}>
            {/* Cabeçalho visual com a imagem luminosa do card */}
            <div style={{
              position: 'relative',
              padding: '30px 22px 26px',
              backgroundImage: invite.bg_url
                ? `linear-gradient(180deg, rgba(10,12,18,0.22) 0%, rgba(10,12,18,0.48) 55%, rgba(10,12,18,0.82) 100%), url(${invite.bg_url})`
                : 'linear-gradient(145deg, #D97706 0%, #451A03 100%)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              minHeight: '240px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '999px',
                background: 'rgba(249, 115, 22, 0.25)',
                border: '1px solid rgba(249, 115, 22, 0.6)',
                color: '#FED7AA',
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '14px',
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span>{invite.tag || '1CONVITE ESPECIAL'}</span>
              </div>

              <div style={{ fontSize: '0.86rem', color: '#E2E8F0', marginBottom: '12px' }}>
                {invite.recipient_name ? (
                  <>Para <strong>{invite.recipient_name}</strong> • Enviado por <strong>{invite.sender_name}</strong></>
                ) : (
                  <>Enviado especialmente para você por <strong>{invite.sender_name}</strong></>
                )}
              </div>

              <blockquote style={{
                margin: '0 0 14px',
                fontFamily: 'Georgia, "Playfair Display", serif',
                fontStyle: 'italic',
                fontSize: '1.16rem',
                lineHeight: 1.55,
                color: '#FFFFFF',
                textShadow: '0 2px 10px rgba(0,0,0,0.7)',
              }}>
                “{invite.quote_text}”
              </blockquote>

              {invite.verse_ref && (
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#FDBA74', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  {invite.verse_ref}
                </div>
              )}
            </div>

            {/* Ação de ouvir a meditação do dia */}
            <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <button
                type="button"
                onClick={handleToggleListen}
                style={{
                  width: '100%',
                  minHeight: '54px',
                  borderRadius: '16px',
                  border: 'none',
                  background: isPlayingAudio
                    ? 'linear-gradient(135deg, #EA580C 0%, #C2410C 100%)'
                    : 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.96rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  boxShadow: '0 10px 26px rgba(249, 115, 22, 0.36)',
                }}
              >
                {isPlayingAudio ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
                )}
                <span>
                  {isLoadingAudio
                    ? 'Preparando meditação narrada...'
                    : isPlayingAudio
                    ? (audioStatusText || 'Pausar meditação do dia')
                    : 'Ouvir a Meditação de Hoje (2 min com piano)'}
                </span>
              </button>
            </div>

            {/* Bloco de Resposta Rápida para quem enviou */}
            <div style={{ padding: '20px' }}>
              {responded ? (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  borderRadius: '16px',
                  padding: '16px',
                  textAlign: 'center',
                }}>
                  <div style={{ color: '#34D399', fontWeight: 800, fontSize: '0.98rem', marginBottom: '4px' }}>
                    Resposta enviada para {invite.sender_name}!
                  </div>
                  <div style={{ color: '#CBD5E1', fontSize: '0.85rem' }}>
                    “{customNote.trim() || selectedResponse}”
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#E2E8F0', marginBottom: '10px' }}>
                    Responder para {invite.sender_name} em 1 toque:
                  </div>

                  <input
                    type="text"
                    placeholder="Seu nome (opcional)"
                    value={responderName}
                    onChange={(e) => setResponderName(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      minHeight: '42px',
                      borderRadius: '12px',
                      border: '1px solid rgba(255,255,255,0.14)',
                      background: 'rgba(255,255,255,0.04)',
                      color: '#FFFFFF',
                      padding: '10px 12px',
                      fontSize: '0.88rem',
                      marginBottom: '10px',
                    }}
                  />

                  <div style={{ display: 'grid', gap: '8px', marginBottom: '12px' }}>
                    {QUICK_RESPONSES.map((qr) => (
                      <button
                        key={qr.id}
                        type="button"
                        disabled={sendingResponse}
                        onClick={() => handleSendResponse(qr.label)}
                        style={{
                          width: '100%',
                          minHeight: '44px',
                          textAlign: 'left',
                          padding: '10px 14px',
                          borderRadius: '12px',
                          border: '1px solid rgba(255,255,255,0.12)',
                          background: 'rgba(255,255,255,0.05)',
                          color: '#F1F5F9',
                          fontSize: '0.86rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>{qr.label}</span>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Ou escreva uma resposta curta..."
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      style={{
                        flex: 1,
                        minHeight: '42px',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.14)',
                        background: 'rgba(255,255,255,0.04)',
                        color: '#FFFFFF',
                        padding: '8px 12px',
                        fontSize: '0.85rem',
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
                        background: customNote.trim() ? '#F97316' : 'rgba(255,255,255,0.1)',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: customNote.trim() ? 'pointer' : 'not-allowed',
                      }}
                    >
                      Enviar
                    </button>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={onEnterApp}
                style={{
                  width: '100%',
                  minHeight: '46px',
                  marginTop: '16px',
                  borderRadius: '14px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                Conhecer o App 1Convite
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
