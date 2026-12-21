import React, { useEffect, useState } from 'react';
import alvorecerImg from '../../assets/cafe/alvorecer.jpg';
import mesaManhaImg from '../../assets/cafe/mesa-manha.jpg';
import caminhoLuzImg from '../../assets/cafe/caminho-luz.jpg';
import noiteChamaImg from '../../assets/cafe/noite-chama.jpg';
import './CafeImmersiveDisplay.css';

export const CAFE_DISPLAY_ARTWORKS = [
  { id: 'alvorecer', label: 'Alvorecer no Vale', src: alvorecerImg },
  { id: 'mesa-manha', label: 'Mesa da Manhã', src: mesaManhaImg },
  { id: 'caminho-luz', label: 'Caminho Iluminado', src: caminhoLuzImg },
  { id: 'noite-chama', label: 'Noite & Chama', src: noiteChamaImg },
];

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function CafeImmersiveDisplay({
  title = 'Reflexão Diária',
  subtitle = '',
  kicker = '',
  audioPhase = 'idle',
  audioProgress = 0,
  audioCurrentTime = 0,
  audioDuration = 0,
  onTogglePlay,
  onSeekBarClick,
  onSkipSeconds,
  onToggleOptions,
  showOptionsActive = false,
  showReadText = false,
  onToggleReadText,
  readLabel = 'Ler Meditação',
  selectedArtIndex = null, // null = rotação automática das 4 artes; 0..3 = arte fixa
  onSelectArtIndex,
  compact = false,
  extraFooter = null,
}) {
  const [autoIdx, setAutoIdx] = useState(0);
  const isPlaying = audioPhase === 'playing' || audioPhase === 'intro';
  const activeIdx = selectedArtIndex !== null && selectedArtIndex >= 0 && selectedArtIndex < CAFE_DISPLAY_ARTWORKS.length
    ? selectedArtIndex
    : autoIdx;

  // Rotação cinematográfica suave entre as 4 artes profundas
  useEffect(() => {
    if (selectedArtIndex !== null) return undefined;
    const intervalMs = isPlaying ? 8500 : 12000;
    const id = setInterval(() => {
      setAutoIdx((prev) => (prev + 1) % CAFE_DISPLAY_ARTWORKS.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [isPlaying, selectedArtIndex]);

  const statusText =
    audioPhase === 'loading'
      ? 'Preparando áudio...'
      : audioPhase === 'intro'
      ? 'Piano suave • Iniciando...'
      : audioPhase === 'playing'
      ? 'Tocando agora'
      : audioPhase === 'paused'
      ? 'Pausado'
      : '';

  return (
    <div className={`cid-shell ${compact ? 'is-compact' : ''}`}>
      {/* Capa Artística Cinematográfica Viva */}
      <div className={`cid-stage ${isPlaying ? 'is-playing' : ''}`}>
        {CAFE_DISPLAY_ARTWORKS.map((art, idx) => (
          <img
            key={art.id}
            src={art.src}
            alt={art.label}
            className={`cid-art-layer ${idx === activeIdx ? 'active' : ''}`}
            loading={idx === 0 ? 'eager' : 'lazy'}
          />
        ))}
        <div className="cid-art-vignette" />

        {/* Badge superior sutil */}
        <div className="cid-stage-top">
          {kicker && <span className="cid-kicker-pill">{kicker}</span>}
          {statusText && (
            <span className={`cid-live-pill ${isPlaying ? 'playing' : ''}`}>
              <span className="cid-live-dot" />
              {statusText}
            </span>
          )}
        </div>

        {/* Pontinhos das 4 artes no rodapé da capa */}
        <div className="cid-art-dots" role="tablist" aria-label="Artes do display">
          {CAFE_DISPLAY_ARTWORKS.map((art, idx) => (
            <button
              key={art.id}
              type="button"
              className={`cid-art-dot ${idx === activeIdx ? 'active' : ''}`}
              onClick={() => {
                if (onSelectArtIndex) {
                  onSelectArtIndex(idx);
                } else {
                  setAutoIdx(idx);
                }
              }}
              aria-label={art.label}
              title={art.label}
            />
          ))}
        </div>
      </div>

      {/* Título + Subtítulo limpos */}
      <div className="cid-meta">
        <h2 className="cid-title">{title}</h2>
        {subtitle && <p className="cid-subtitle">{subtitle}</p>}
      </div>

      {/* Barra de progresso + Controles limpos estilo Player Musical */}
      {!compact && (
        <>
          <div className="cid-progress-wrap">
            <div
              className="cid-progress-track"
              onClick={onSeekBarClick}
              role="progressbar"
              aria-valuenow={Math.round(audioProgress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="cid-progress-fill" style={{ width: `${audioProgress}%` }}>
                <span className="cid-progress-thumb" />
              </div>
            </div>
            <div className="cid-times">
              <span>{formatTime(audioCurrentTime)}</span>
              <span>{formatTime(audioDuration)}</span>
            </div>
          </div>

          <div className="cid-controls-row">
            {onToggleOptions ? (
              <button
                type="button"
                className={`cid-icon-btn ${showOptionsActive ? 'active' : ''}`}
                onClick={onToggleOptions}
                title="Voz e Piano"
                aria-label="Opções de voz e piano"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
                  <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
                  <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
                </svg>
              </button>
            ) : (
              <div style={{ width: 40 }} />
            )}

            <button
              type="button"
              className="cid-icon-btn"
              onClick={() => onSkipSeconds && onSkipSeconds(-15)}
              title="Voltar 15 segundos"
              aria-label="Voltar 15 segundos"
              disabled={!audioDuration}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <text x="8.2" y="15.2" fontSize="6.5" fontWeight="800" fill="currentColor" stroke="none">15</text>
              </svg>
            </button>

            <button
              type="button"
              className={`cid-play-btn ${isPlaying ? 'is-playing' : ''}`}
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pausar meditação' : 'Ouvir meditação'}
            >
              {audioPhase === 'loading' ? (
                <span className="cid-spinner" />
              ) : isPlaying ? (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4.2" height="16" rx="1.4" />
                  <rect x="13.8" y="4" width="4.2" height="16" rx="1.4" />
                </svg>
              ) : (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 3 }}>
                  <polygon points="6 3 20 12 6 21 6 3" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="cid-icon-btn"
              onClick={() => onSkipSeconds && onSkipSeconds(15)}
              title="Avançar 15 segundos"
              aria-label="Avançar 15 segundos"
              disabled={!audioDuration}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
                <text x="8.2" y="15.2" fontSize="6.5" fontWeight="800" fill="currentColor" stroke="none">15</text>
              </svg>
            </button>

            {onToggleReadText ? (
              <button
                type="button"
                className={`cid-read-pill ${showReadText ? 'active' : ''}`}
                onClick={onToggleReadText}
                title={readLabel}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                <span>{showReadText ? 'Ocultar' : 'Ler'}</span>
              </button>
            ) : (
              <div style={{ width: 40 }} />
            )}
          </div>
        </>
      )}

      {extraFooter}
    </div>
  );
}
