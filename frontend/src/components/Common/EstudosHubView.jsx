import React from 'react';

export default function EstudosHubView({
  onSelectTab,
  hasModuleAccess,
  onUnlockOffer,
}) {
  const subsections = [
    {
      id: 'chat',
      title: 'Mentores Bíblicos',
      subtitle: 'Conselho com Jesus, Salomão, Davi, Paulo e mais',
      accent: '#f59e0b',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    },
    {
      id: 'ide-estudos',
      title: 'I.D.E. Boas Notícias',
      subtitle: 'Estudos, áudio e mapa do batismo',
      accent: '#38bdf8',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="22" />
        </svg>
      ),
    },
    {
      id: 'mulher-virtuosa',
      title: 'Mulher Virtuosa',
      subtitle: 'Rotina, devocional e hábitos diários',
      accent: '#ec4899',
      entitlementKey: 'mulher_virtuosa',
      offerId: 'downsell_mulher',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ),
    },
    {
      id: 'ebooks-premium',
      title: 'Ebooks & Estudos',
      subtitle: 'Biblioteca selecionada para aprofundar',
      accent: '#a855f7',
      entitlementKey: 'ebooks',
      offerId: 'order_bump_ebooks',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      ),
    },
    {
      id: 'biblioteca-pregador',
      title: 'Bib. do Pregador',
      subtitle: 'Esboços, teologia e mapas bíblicos',
      accent: '#10b981',
      entitlementKey: 'pregador',
      offerId: 'downsell_pregador',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
    },
    {
      id: 'convites-vip',
      title: 'Convites VIP',
      subtitle: 'Vales-presente dourados de 180 dias',
      accent: '#eab308',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </svg>
      ),
    },
  ];

  const handleOpen = (item) => {
    if (item.entitlementKey && hasModuleAccess && !hasModuleAccess(item.entitlementKey)) {
      if (onUnlockOffer) onUnlockOffer(item.offerId);
      return;
    }
    onSelectTab(item.id);
  };

  return (
    <div className="estudos-hub-wrap page-enter animate-fade-in">
      <div className="estudos-hub-header">
        <span className="estudos-hub-kicker">PALAVRA &amp; PROFUNDIDADE</span>
        <h1 className="estudos-hub-title">Bíblia &amp; Estudos</h1>
        <p className="estudos-hub-sub">
          Leia ou ouça as Escrituras e explore seus módulos de crescimento em um só lugar.
        </p>
      </div>

      {/* Hero Card Principal: 1 clique para a Bíblia Narrada */}
      <button
        type="button"
        className="estudos-hero-btn"
        onClick={() => onSelectTab('biblia')}
      >
        <div className="estudos-hero-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            <line x1="10" y1="8" x2="16" y2="8" />
            <line x1="10" y1="12" x2="16" y2="12" />
          </svg>
        </div>
        <div className="estudos-hero-body">
          <span className="estudos-hero-badge">ACESSO PRINCIPAL</span>
          <strong>Bíblia Sagrada Narrada</strong>
          <span>Leitura, áudio narrado, marcações e comentários</span>
        </div>
        <div className="estudos-hero-arrow" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </button>

      <div className="estudos-section-label">SUBSEÇÕES DE ESTUDO &amp; MENTORIA</div>

      <div className="estudos-grid">
        {subsections.map((item) => {
          const locked = Boolean(item.entitlementKey && hasModuleAccess && !hasModuleAccess(item.entitlementKey));
          return (
            <button
              key={item.id}
              type="button"
              className="estudos-sub-card"
              onClick={() => handleOpen(item)}
            >
              <div className="estudos-sub-top">
                <span className="estudos-sub-icon" style={{ color: item.accent, background: `${item.accent}1f`, borderColor: `${item.accent}44` }}>
                  {item.icon}
                </span>
                {locked && (
                  <span className="estudos-lock-pill" title="Módulo Premium">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                )}
              </div>
              <strong className="estudos-sub-title">{item.title}</strong>
              <span className="estudos-sub-desc">{item.subtitle}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
