import React from 'react';

// ═══════════════════════════════════════════════════════════════════
// LOGOMARCA OFICIAL VETORIAL (100% SVG) — REINO GAMES (1Convite)
// Emblema da Coroa Dourada + Controle Gamer Ciano + Tipografia Oficial
// Reutilizável no ArcadeHub e nos controles de TODOS os jogos!
// ═══════════════════════════════════════════════════════════════════

export function ReinoGamesEmblem({ size = 48, className = '', style = {} }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.88)}
      viewBox="0 0 220 194"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', ...style }}
      aria-label="Reino Games"
    >
      <defs>
        <linearGradient id="rgGold" x1="20" y1="10" x2="200" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="35%" stopColor="#F5C842" />
          <stop offset="70%" stopColor="#D99B16" />
          <stop offset="100%" stopColor="#FCE07A" />
        </linearGradient>
        <linearGradient id="rgCyan" x1="110" y1="20" x2="110" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id="rgBody" x1="110" y1="90" x2="110" y2="182" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#0B1021" />
        </linearGradient>
        <filter id="rgGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#000000" floodOpacity="0.45" />
        </filter>
      </defs>

      <g filter="url(#rgGlow)">
        {/* Pontas traseiras ciano da coroa */}
        <polygon points="64,78 76,34 94,66" fill="url(#rgCyan)" stroke="#38BDF8" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="156,78 144,34 126,66" fill="url(#rgCyan)" stroke="#38BDF8" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Coroa Dourada Principal */}
        <path
          d="M28 54 L66 86 L110 14 L154 86 L192 54 L172 132 L48 132 Z"
          fill="url(#rgCyan)"
          stroke="url(#rgGold)"
          strokeWidth="7"
          strokeLinejoin="round"
        />

        {/* Faceta escura interna da coroa para profundidade */}
        <polygon points="110,22 146,88 110,104 74,88" fill="#0F172A" opacity="0.72" />

        {/* D-Pad brilhante no centro da coroa */}
        <g fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.5" strokeLinejoin="round">
          <rect x="104" y="54" width="12" height="12" rx="2" />
          <rect x="104" y="76" width="12" height="12" rx="2" />
          <rect x="92" y="65" width="12" height="12" rx="2" />
          <rect x="116" y="65" width="12" height="12" rx="2" />
          <circle cx="110" cy="71" r="4" fill="#BAE6FD" />
        </g>

        {/* Corpo do Controle Gamer com borda dourada */}
        <path
          d="M52 114 C56 99 69 94 84 96 L94 103 H126 L136 96 C151 94 164 99 168 114 L179 156 C182 170 171 180 158 175 L138 158 H82 L62 175 C49 180 38 170 41 156 Z"
          fill="url(#rgBody)"
          stroke="url(#rgGold)"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />

        {/* Faixa de luz ciano no topo do controle */}
        <path d="M84 103 H136 L128 113 H92 Z" fill="#38BDF8" opacity="0.85" />

        {/* D-Pad esquerdo do controle */}
        <g fill="#38BDF8">
          <rect x="65" y="114" width="7" height="21" rx="2" />
          <rect x="58" y="121" width="21" height="7" rx="2" />
        </g>

        {/* 4 Botões de ação direitos */}
        <circle cx="151" cy="116" r="4.5" fill="#38BDF8" />
        <circle cx="161" cy="124" r="4.5" fill="#38BDF8" />
        <circle cx="151" cy="132" r="4.5" fill="#38BDF8" />
        <circle cx="141" cy="124" r="4.5" fill="#38BDF8" />

        {/* Analógicos centrais */}
        <circle cx="91" cy="144" r="8.5" fill="#0284C7" stroke="#38BDF8" strokeWidth="2.5" />
        <circle cx="129" cy="144" r="8.5" fill="#0284C7" stroke="#38BDF8" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

export function ReinoGamesLogo({ size = 120, compact = false, className = '', style = {} }) {
  if (compact) {
    return (
      <div
        className={className}
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          lineHeight: 1,
          userSelect: 'none',
          ...style
        }}
      >
        <ReinoGamesEmblem size={size} />
        <span
          style={{
            fontSize: `${Math.max(8, Math.round(size * 0.22))}px`,
            fontWeight: 900,
            letterSpacing: '0.14em',
            background: 'linear-gradient(180deg, #FFF3B0 0%, #F5C842 55%, #C8860A 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textTransform: 'uppercase'
          }}
        >
          REINO
        </span>
        <span
          style={{
            fontSize: `${Math.max(6, Math.round(size * 0.13))}px`,
            fontWeight: 800,
            letterSpacing: '0.28em',
            color: '#E2E8F0',
            textTransform: 'uppercase',
            marginTop: -1
          }}
        >
          GAMES
        </span>
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        userSelect: 'none',
        ...style
      }}
    >
      <ReinoGamesEmblem size={Math.round(size * 0.45)} />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.02 }}>
        <span
          style={{
            fontSize: `${Math.round(size * 0.22)}px`,
            fontWeight: 900,
            letterSpacing: '0.1em',
            background: 'linear-gradient(180deg, #FFF3B0 0%, #F5C842 55%, #D99B16 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          REINO
        </span>
        <span
          style={{
            fontSize: `${Math.round(size * 0.11)}px`,
            fontWeight: 800,
            letterSpacing: '0.32em',
            color: 'currentColor',
            opacity: 0.85
          }}
        >
          GAMES
        </span>
      </div>
    </div>
  );
}

export default ReinoGamesLogo;
