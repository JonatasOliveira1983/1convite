import React, { useState, useEffect } from 'react';
import './InstallAppModal.css';

export const APK_DOWNLOAD_URL =
  'https://github.com/JonatasOliveira1983/1convite/releases/latest/download/1convite.apk';

export function detectInstallPlatform() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { isIOS: false, isAndroid: false, isIOSSafari: false, isStandalone: false };
  }
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator.standalone === true ||
    !!window.Capacitor?.isNativePlatform?.();

  // No iOS, apenas o Safari permite "Adicionar à Tela de Início" nativamente
  const isOtherIOSBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|WhatsApp/i.test(ua);
  const isIOSSafari = isIOS && /Safari/i.test(ua) && !isOtherIOSBrowser;

  return { isIOS, isAndroid, isIOSSafari, isStandalone };
}

export default function InstallAppModal({ isOpen, onClose, inline = false, onOpenWebApp }) {
  const platform = detectInstallPlatform();
  const [tab, setTab] = useState(() => (platform.isIOS ? 'ios' : 'android'));
  const [hasPwaPrompt, setHasPwaPrompt] = useState(
    () => typeof window !== 'undefined' && !!window.__1conviteDeferredPrompt
  );
  const [statusMsg, setStatusMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const syncPrompt = () => setHasPwaPrompt(!!window.__1conviteDeferredPrompt);
    window.addEventListener('1convite-pwa-ready', syncPrompt);
    window.addEventListener('beforeinstallprompt', syncPrompt);
    return () => {
      window.removeEventListener('1convite-pwa-ready', syncPrompt);
      window.removeEventListener('beforeinstallprompt', syncPrompt);
    };
  }, []);

  if (!inline && !isOpen) return null;

  const handleInstallPwa = async () => {
    const promptEvent = window.__1conviteDeferredPrompt;
    if (!promptEvent) return false;
    try {
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__1conviteDeferredPrompt = null;
      setHasPwaPrompt(false);
      if (choice?.outcome === 'accepted') {
        setStatusMsg('Aplicativo 1Convite instalado na sua tela inicial!');
      }
      return true;
    } catch {
      return false;
    }
  };

  const handleDownloadApk = () => {
    const a = document.createElement('a');
    a.href = APK_DOWNLOAD_URL;
    a.download = '1convite.apk';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setStatusMsg('Download do 1convite.apk iniciado! Abra a notificação para instalar.');
  };

  const handleCopyUrl = async () => {
    const url = 'https://1convite.com.br/app';
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setStatusMsg('Copie e abra no Safari: https://1convite.com.br/app');
    }
  };

  const content = (
    <div className="install-modal-card" onClick={(e) => e.stopPropagation()}>
      {!inline && onClose && (
        <button type="button" className="install-modal-close" onClick={onClose} aria-label="Fechar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}

      <div className="install-modal-brand">
        <div className="install-modal-icon">
          <img src="/chama-1convite.png" alt="1Convite" />
        </div>
        <div>
          <h3 className="install-modal-title">Instalar o 1Convite</h3>
          <p className="install-modal-sub">
            {platform.isStandalone
              ? 'Você já está usando o aplicativo instalado!'
              : 'Disponível para Android e iPhone (iOS)'}
          </p>
        </div>
      </div>

      {/* Seletor Android / iPhone */}
      <div className="install-platform-tabs">
        <button
          type="button"
          className={`install-tab-btn ${tab === 'android' ? 'active' : ''}`}
          onClick={() => { setTab('android'); setStatusMsg(''); }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <rect x="5" y="2" width="14" height="20" rx="2" />
            <line x1="12" y1="18" x2="12.01" y2="18" />
          </svg>
          Android
        </button>
        <button
          type="button"
          className={`install-tab-btn ${tab === 'ios' ? 'active' : ''}`}
          onClick={() => { setTab('ios'); setStatusMsg(''); }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.89c.66-.82 1.11-1.96.99-3.1-.96.04-2.12.64-2.8 1.44-.59.69-1.12 1.83-.98 2.94 1.08.08 2.14-.56 2.79-1.28z" />
          </svg>
          iPhone (iOS)
        </button>
      </div>

      {statusMsg && (
        <div className="install-alert-box" style={{ background: 'rgba(16, 185, 129, 0.14)', borderColor: 'rgba(16, 185, 129, 0.45)' }}>
          <strong>{statusMsg}</strong>
        </div>
      )}

      {tab === 'android' ? (
        <div>
          {hasPwaPrompt && (
            <button type="button" className="install-primary-btn" onClick={handleInstallPwa} style={{ marginBottom: 10 }}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M12 3v12m0 0l-4-4m4 4l4-4" />
                <path d="M5 19h14" />
              </svg>
              Instalar Agora (1 Toque • Rápido)
            </button>
          )}

          <button
            type="button"
            className={hasPwaPrompt ? 'install-secondary-btn' : 'install-primary-btn'}
            onClick={handleDownloadApk}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Baixar Aplicativo Android (APK Oficial)
          </button>

          <div className="install-steps-list">
            <div className="install-step-item">
              <span className="install-step-num">1</span>
              <div className="install-step-text">
                Toque no botão acima para instalar direto na tela inicial ou baixar o arquivo <strong>1convite.apk</strong>.
              </div>
            </div>
            <div className="install-step-item">
              <span className="install-step-num">2</span>
              <div className="install-step-text">
                Se baixar o APK, abra o arquivo na barra de notificações e toque em <strong>Permitir desta fonte</strong> se o Android pedir.
              </div>
            </div>
            <div className="install-step-item">
              <span className="install-step-num">3</span>
              <div className="install-step-text">
                Toque em <strong>Instalar</strong> e depois em <strong>Abrir</strong> — pronto, o ícone do 1Convite fica no seu celular!
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {platform.isIOS && !platform.isIOSSafari && (
            <div className="install-alert-box">
              <strong>Atenção no iPhone:</strong> você abriu fora do Safari (ex.: WhatsApp, Instagram ou Chrome). Para instalar no iPhone, abra <strong>1convite.com.br/app</strong> no <strong>Safari</strong>!
              <button
                type="button"
                className="install-secondary-btn"
                style={{ marginTop: 8, padding: '9px 12px', fontSize: '0.8rem' }}
                onClick={handleCopyUrl}
              >
                {copied ? 'Link copiado! Cole no Safari' : 'Copiar link para abrir no Safari'}
              </button>
            </div>
          )}

          <div className="install-steps-list" style={{ marginTop: 0 }}>
            <div className="install-step-item">
              <span className="install-step-num">1</span>
              <div className="install-step-text">
                Abra <strong>1convite.com.br/app</strong> no navegador <strong>Safari</strong> do seu iPhone.
              </div>
            </div>
            <div className="install-step-item">
              <span className="install-step-num">2</span>
              <div className="install-step-text">
                Toque no botão <strong>Compartilhar</strong>
                <span className="install-inline-badge" aria-label="Ícone Compartilhar iOS">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" y1="2" x2="12" y2="15" />
                  </svg>
                </span>
                na barra inferior do Safari.
              </div>
            </div>
            <div className="install-step-item">
              <span className="install-step-num">3</span>
              <div className="install-step-text">
                Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>
                <span className="install-inline-badge" aria-label="Ícone Adicionar">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                    <rect x="3" y="3" width="18" height="18" rx="4" />
                    <line x1="12" y1="8" x2="12" y2="16" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                </span>
                e depois em <strong>Adicionar</strong>.
              </div>
            </div>
          </div>

          <button
            type="button"
            className="install-secondary-btn"
            onClick={handleCopyUrl}
            style={{ marginTop: 14 }}
          >
            {copied ? 'Link copiado: 1convite.com.br/app' : 'Copiar link oficial (1convite.com.br/app)'}
          </button>
        </div>
      )}

      {onOpenWebApp && (
        <button type="button" className="install-secondary-btn" onClick={onOpenWebApp}>
          Acessar Agora pelo Navegador
        </button>
      )}
    </div>
  );

  if (inline) return content;

  return (
    <div className="install-modal-backdrop" onClick={onClose}>
      {content}
    </div>
  );
}
