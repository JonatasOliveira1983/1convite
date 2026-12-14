import React, { useState, useRef } from 'react';
import './LoginPage.css';
import adminAuthService from '../../services/adminAuthService';
import appLogoWhite from '../../assets/logomarca_dark.png';
import loginSunsetBg from '../../assets/auth/login_sunset_bg.webp';
import loginSunsetFallback from '../../assets/auth/login_sunset_bg.jpg';

export default function LoginPage({ onLoginSuccess, onExploreGuest, onBackToLanding, onGoToPlans }) {
  const pendingVip = (() => {
    try {
      const urlVip = new URLSearchParams(window.location.search).get('vip');
      const storedVip = localStorage.getItem('1convite_pending_vip_code');
      return (urlVip || storedVip || '').trim().toUpperCase();
    } catch {
      return '';
    }
  })();

  // viewMode: 'initial' (estilo C6 Bank), 'login' (gaveta login), 'register' (gaveta cadastro)
  const [viewMode, setViewMode] = useState(pendingVip ? 'register' : 'initial');
  
  // Dados do formulário
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [vipCode, setVipCode] = useState(pendingVip);
  const loginContactRef = useRef(null);
  const loginPasswordRef = useRef(null);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Nome salvo previamente ou convidado padrão
  const savedName = localStorage.getItem('1convite_user_name') || 'Convidado';

  // Formatação de telefone / WhatsApp (somente quando o valor NÃO contém letras nem @)
  const handleContactChange = (e) => {
    let val = e.target.value;
    const isPhoneOnly = /^[0-9()\s+-]+$/.test(val);
    if (isPhoneOnly) {
      const nums = val.replace(/\D/g, '');
      if (nums.length > 2 && nums.length <= 11) {
        if (nums.length <= 6) {
          val = `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
        } else if (nums.length <= 10) {
          val = `(${nums.slice(0, 2)}) ${nums.slice(2, 6)}-${nums.slice(6)}`;
        } else {
          val = `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7, 11)}`;
        }
      }
    }
    setContact(val);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Lê também direto do DOM para suportar 100% o autofill de senhas salvas do navegador
    const rawContact = (loginContactRef.current?.value ?? contact).trim();
    const rawPassword = (loginPasswordRef.current?.value ?? password).trim();

    if (rawContact !== contact) setContact(rawContact);
    if (rawPassword !== password) setPassword(rawPassword);

    if (!rawContact) {
      setErrorMsg('Informe seu e-mail ou WhatsApp cadastrado.');
      return;
    }
    if (!rawPassword) {
      setErrorMsg('Informe sua senha de acesso.');
      return;
    }

    setLoading(true);

    const res = await adminAuthService.loginUserAsync({
      contact: rawContact,
      password: rawPassword
    });

    if (!res.success) {
      setLoading(false);
      setErrorMsg(res.message || 'Dados inválidos. Verifique as informações.');
      return;
    }

    if (res.isAdmin) {
      setSuccessMsg('Acesso Mestre Reconhecido! Entrando no Painel Administrativo...');
    } else {
      setSuccessMsg(`Bem-vindo de volta, ${res.user.name}!`);
    }

    setTimeout(() => {
      setLoading(false);
      if (onLoginSuccess) {
        onLoginSuccess({
          name: res.user.name,
          contact: res.user.contact,
          isAdmin: res.isAdmin,
          isPremium: res.isVip || res.isAdmin,
          plan: res.user.plan || 'Membro Convidado',
          expiry: res.user.expiryTimestamp || null,
          entitlements: Array.isArray(res.user.entitlements) ? res.user.entitlements : [],
          avatar: res.user.avatar || null,
          genero: res.user.genero || 'homem'
        });
      }
    }, 800);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim()) {
      setErrorMsg('Informe seu nome para personalizar sua experiência.');
      return;
    }
    if (!contact.trim()) {
      setErrorMsg('Informe seu WhatsApp ou E-mail.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Defina uma senha simples de acesso.');
      return;
    }
    if (!vipCode.trim()) {
      setErrorMsg('Para criar conta sem comprar um plano, informe um Código de Convite VIP válido ou adquira um pacote.');
      return;
    }

    setLoading(true);

    const res = await adminAuthService.registerUserAsync({
      name: name.trim(),
      contact: contact.trim(),
      password: password.trim(),
      vipCode: vipCode.trim()
    });

    if (!res.success) {
      setLoading(false);
      setErrorMsg(res.message || 'Não foi possível concluir o cadastro.');
      return;
    }

    if (res.isAdmin) {
      setSuccessMsg('Conta de Administrador reconhecida! Entrando...');
    } else if (res.isVip) {
      setSuccessMsg(`Voucher aceito! Seu Acesso VIP Total foi liberado.`);
    } else {
      setSuccessMsg(`Cadastro realizado com sucesso, ${res.user.name}!`);
    }

    setTimeout(() => {
      setLoading(false);
      if (onLoginSuccess) {
        onLoginSuccess({
          name: res.user.name,
          contact: res.user.contact,
          isAdmin: res.isAdmin,
          isPremium: res.isVip || res.isAdmin,
          plan: res.user.plan,
          expiry: res.expiryTimestamp,
          entitlements: Array.isArray(res.user.entitlements)
            ? res.user.entitlements
            : (res.isVip || res.isAdmin ? ['ebooks', 'pregador', 'mulher_virtuosa'] : [])
        });
      }
    }, 900);
  };

  const handlePillarClick = () => {
    setErrorMsg('Acesso exclusivo para membros com assinatura ativa ou Código de Convite VIP.');
    setViewMode('login');
  };

  const handleGoToPlans = () => {
    if (onGoToPlans) {
      onGoToPlans();
    } else if (onBackToLanding) {
      onBackToLanding();
    } else {
      window.location.href = '/#planos';
    }
  };

  return (
    <div className="c6-login-viewport">
      {/* Cena Estática Otimizada (WebP 61KB) das Crianças no Jardim ao Pôr do Sol */}
      <div className="c6-scene-frame" aria-hidden="true">
        <img
          src={loginSunsetBg}
          alt="Menina e menino de mãos dadas no jardim caminhando em direção ao pôr do sol"
          className="c6-bg-media"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = loginSunsetFallback;
          }}
        />
        <div className="c6-bg-overlay" />
        <div className="c6-particles-layer" />
      </div>

      <div className="c6-auth-panel">
        {/* ── TOPO: LOGOMARCA OFICIAL ── */}
        <header className="c6-top-header">
          {onBackToLanding && (
            <button
              type="button"
              className="c6-back-landing-btn"
              onClick={onBackToLanding}
            >
              ← Página Oficial
            </button>
          )}
          <img
            src={appLogoWhite}
            alt="1Convite"
            className="c6-top-logo"
          />
          <div className="c6-top-tagline">
            Compartilhando o Reino
          </div>
        </header>

        {/* ── CENTRO: PALCO LIVRE PARA A CENA (MOBILE) ── */}
        <div className="c6-center-stage" />

        {/* ── BASE: BOTTOM SHEET ESTILO C6 BANK ── */}
        <div className="c6-bottom-sheet">
        {/* MODO INICIAL (IDÊNTICO AO C6 BANK) */}
        {viewMode === 'initial' && (
          <>
            {/* Linha 1: Saudação */}
            <div className="c6-greeting-row">
              <button 
                type="button" 
                className="c6-greeting-btn"
                onClick={() => setViewMode('login')}
              >
                <span>Olá, {savedName}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="c6-greeting-chevron">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            {/* Linha 2: Os 3 Pilares com Divisórias Verticais Finas */}
            <div className="c6-pillars-row">
              <button 
                type="button" 
                className="c6-pillar-item"
                onClick={() => handlePillarClick('cafe')}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="c6-pillar-icon">
                  <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                  <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                  <line x1="6" y1="1" x2="6" y2="4" />
                  <line x1="10" y1="1" x2="10" y2="4" />
                  <line x1="14" y1="1" x2="14" y2="4" />
                </svg>
                <span className="c6-pillar-label">Café Diário</span>
              </button>

              <div className="c6-pillar-divider" />

              <button 
                type="button" 
                className="c6-pillar-item"
                onClick={() => handlePillarClick('oracao')}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="c6-pillar-icon">
                  <path d="M12 2a5 5 0 0 0-5 5v3a5 5 0 0 0 10 0V7a5 5 0 0 0-5-5z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
                <span className="c6-pillar-label">Orar Junto</span>
              </button>

              <div className="c6-pillar-divider" />

              <button 
                type="button" 
                className="c6-pillar-item"
                onClick={() => handlePillarClick('templo')}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="c6-pillar-icon">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span className="c6-pillar-label">Cuidar do Templo</span>
              </button>
            </div>

            {/* Linha 3: Botão Principal */}
            <button 
              type="button" 
              className="c6-btn-primary"
              onClick={() => { setViewMode('login'); setErrorMsg(''); }}
            >
              <span>Já comprei • Acessar conta</span>
            </button>

            {/* Linha 4: Botão Secundário Convite VIP */}
            <button 
              type="button" 
              className="c6-btn-secondary"
              onClick={() => { setViewMode('register'); setErrorMsg(''); }}
            >
              <span>Tenho um Convite VIP</span>
            </button>

            {/* Linha 5: Comprar Pacote */}
            <button
              type="button"
              className="c6-btn-secondary"
              style={{ marginTop: '8px', borderColor: 'rgba(16, 185, 129, 0.45)', color: '#34d399' }}
              onClick={handleGoToPlans}
            >
              <span>Não tenho acesso • Adquirir um Pacote →</span>
            </button>
          </>
        )}

        {/* GAVETA: ACESSAR CONTA (LOGIN) */}
        {viewMode === 'login' && (
          <div className="c6-expanded-drawer">
            <div className="c6-drawer-header">
              <h2 className="c6-drawer-title">Acessar minha conta</h2>
              <button 
                type="button" 
                className="c6-drawer-back-btn"
                onClick={() => setViewMode('initial')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>Voltar</span>
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="c6-drawer-form" method="post" autoComplete="on">
              <div className="c6-drawer-field">
                <label className="c6-drawer-label" htmlFor="login-username">WhatsApp ou E-mail</label>
                <input
                  ref={loginContactRef}
                  id="login-username"
                  name="username"
                  type="text"
                  inputMode="email"
                  className="c6-drawer-input"
                  placeholder="Seu WhatsApp ou e-mail"
                  value={contact}
                  onChange={handleContactChange}
                  onInput={handleContactChange}
                  autoComplete="username"
                  disabled={loading}
                />
              </div>

              <div className="c6-drawer-field">
                <label className="c6-drawer-label" htmlFor="login-password">Senha</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    ref={loginPasswordRef}
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="c6-drawer-input"
                    style={{ width: '100%', paddingRight: '44px' }}
                    placeholder="Sua senha de acesso"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onInput={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      background: 'transparent',
                      border: 'none',
                      color: 'rgba(255,255,255,0.65)',
                      cursor: 'pointer',
                      padding: '6px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="c6-alert-msg c6-alert-error">
                  <div>{errorMsg}</div>
                  <button
                    type="button"
                    onClick={handleGoToPlans}
                    style={{
                      marginTop: '8px',
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(16, 185, 129, 0.5)',
                      background: 'rgba(16, 185, 129, 0.16)',
                      color: '#34d399',
                      fontWeight: '700',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    Adquirir um Pacote Agora →
                  </button>
                </div>
              )}
              {successMsg && (
                <div className="c6-alert-msg c6-alert-success">
                  {successMsg}
                </div>
              )}

              <button type="submit" className="c6-btn-primary" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar no 1Convite'}
              </button>
            </form>
          </div>
        )}

        {/* GAVETA: CRIAR CONTA OU ATIVAR VIP (CADASTRO) */}
        {viewMode === 'register' && (
          <div className="c6-expanded-drawer">
            <div className="c6-drawer-header">
              <h2 className="c6-drawer-title">Criar nova conta</h2>
              <button 
                type="button" 
                className="c6-drawer-back-btn"
                onClick={() => setViewMode('initial')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>Voltar</span>
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="c6-drawer-form">
              <div className="c6-drawer-field">
                <label className="c6-drawer-label">Seu Nome</label>
                <input
                  type="text"
                  className="c6-drawer-input"
                  placeholder="Ex: Jonathan Oliveira"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="c6-drawer-field">
                <label className="c6-drawer-label">WhatsApp ou E-mail</label>
                <input
                  type="text"
                  className="c6-drawer-input"
                  placeholder="(DDD) Celular ou E-mail"
                  value={contact}
                  onChange={handleContactChange}
                  disabled={loading}
                />
              </div>

              <div className="c6-drawer-field">
                <label className="c6-drawer-label">Defina uma Senha</label>
                <input
                  type="password"
                  className="c6-drawer-input"
                  placeholder="Sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="c6-vip-input-wrap">
                <div className="c6-drawer-field">
                  <label className="c6-drawer-label">
                    <span>Código de Convite VIP *</span>
                    <span style={{ color: '#FACC15', fontWeight: '800' }}>Acesso VIP Grátis</span>
                  </label>
                  <input
                    type="text"
                    className="c6-drawer-input"
                    placeholder="Ex: REINO1A"
                    style={{ textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700', color: '#FEF08A' }}
                    value={vipCode}
                    onChange={(e) => setVipCode(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="c6-alert-msg c6-alert-error">
                  <div>{errorMsg}</div>
                  <button
                    type="button"
                    onClick={handleGoToPlans}
                    style={{
                      marginTop: '8px',
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(16, 185, 129, 0.5)',
                      background: 'rgba(16, 185, 129, 0.16)',
                      color: '#34d399',
                      fontWeight: '700',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    Adquirir um Pacote Agora →
                  </button>
                </div>
              )}
              {successMsg && (
                <div className="c6-alert-msg c6-alert-success">
                  {successMsg}
                </div>
              )}

              <button type="submit" className="c6-btn-primary" disabled={loading}>
                {loading ? 'Cadastrando...' : 'Concluir Cadastro & Entrar'}
              </button>
            </form>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
