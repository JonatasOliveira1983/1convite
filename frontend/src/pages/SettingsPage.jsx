import React, { useState, useEffect } from 'react'

export default function SettingsPage({
  activeTab,
  darkMode,
  setDarkMode,
  theme,
  setTheme,
  fontSizeScale,
  setFontSize,
  enableCustomFontSize,
  setEnableCustomFontSize,
  currentConfig,
  themeColors,
  profileEmail,
  profileName,
  profileAvatar,
  userGender,
  setUserGender,
  userCoins,
  setUserCoins,
  unlockedItems,
  setUnlockedItems,
  isVip,
  userVipExpiry,
  isAdmin,
  handleLogout,
  handleSelectDefaultAvatar,
  handleResetToDefaultAvatar,
  handleAvatarUpload,
  isCustomAvatar,
  setIsCustomAvatar,
  profileSavedMsg,
  setProfileSavedMsg,
  handleSaveProfile,
  handleAvatarUpload,
  handleSelectDefaultAvatar,
  handleResetToDefaultAvatar,
}) {
  if (activeTab !== 'configuracoes') return null

  return (
    <div className="settings-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
          ⚙️ Configurações
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>
          Personalize sua experiência
        </p>
      </div>

      {/* Theme */}
      <div style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
          🎨 Tema & Aparência
        </h3>
        
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Tema</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {Object.keys(themeColors).map(t => (
              <button key={t} onClick={() => setTheme(t)} style={{ padding: '10px 14px', borderRadius: '999px', border: 'none', background: theme === t ? 'var(--orange)' : 'rgba(0,0,0,0.05)', color: theme === t ? '#fff' : 'var(--text-primary)', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}>
                {t.replace('theme-', '').charAt(0).toUpperCase() + t.replace('theme-', '').slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <input type="checkbox" checked={darkMode} onChange={e => setDarkMode(e.target.checked)} style={{ width: '20px', height: '20px', accentColor: 'var(--orange)' }} />
            <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>Modo Escuro</span>
          </label>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Tamanho da Fonte</label>
          <input type="range" min="12" max="24" value={fontSizeScale} onChange={e => setFontSize(parseInt(e.target.value))} style={{ width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            <span>Pequeno (12)</span>
            <span>Grande (24)</span>
          </div>
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <input type="checkbox" checked={enableCustomFontSize} onChange={e => setEnableCustomFontSize(e.target.checked)} style={{ width: '20px', height: '20px', accentColor: 'var(--orange)' }} />
            <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>Usar tamanho personalizado</span>
          </label>
        </div>
      </div>

      {/* Notifications */}
      <div style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
          🔔 Notificações
        </h3>
        <p style={{ color: 'var(--text-secondary)', margin: '0 0 16px', fontSize: '0.9rem' }}>
          Configure quando deseja receber lembretes
        </p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['06:00', '08:00', '12:00', '18:00', '20:00', '22:00'].map(t => (
            <button key={t} style={{ padding: '10px 16px', borderRadius: '999px', border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontWeight: '700', cursor: 'pointer', fontSize: '0.85rem' }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Account */}
      <div style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
          👤 Conta
        </h3>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Plano</span>
            <strong>{window.location.href.includes('vip') ? 'VIP Ativo' : 'Visitante'}</strong>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '16px', padding: '20px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: '800', color: '#EF4444' }}>
          ⚠️ Área de Perigo
        </h3>
        <button onClick={handleLogout} style={{ width: '100%', padding: '14px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)', fontWeight: '800', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Sair da Conta
        </button>
      </div>
    </div>
  )
}