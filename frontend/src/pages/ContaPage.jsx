import React, { useState, useEffect, useRef } from 'react'
import { ChaminhaVideo, ChaminhaCoin } from '../hooks/useGamificacao'
import { getDefaultAvatar } from '../utils/defaultAvatars'
import { compressAvatarImage } from '../utils/mobileActions'
import { copyTextSafe, saveOrShareImage } from '../utils/mobileActions'

export default function ContaPage({
  activeTab,
  profileName,
  setProfileName,
  profileEmail,
  setProfileEmail,
  profileAvatar,
  setProfileAvatar,
  userGender,
  setUserGender,
  isCustomAvatar,
  setIsCustomAvatar,
  profileSavedMsg,
  setProfileSavedMsg,
  userCoins,
  setUserCoins,
  unlockedItems,
  setUnlockedItems,
  hasModuleAccess,
  isVip,
  userVipExpiry,
  userEntitlements,
  setUserEntitlements,
  rewardPopup,
  setRewardPopup,
  handleEarnCoins,
  showReward,
  darkMode,
  theme,
  currentConfig,
  isCapacitor,
  // Sync
  fetchUserModuleProgress,
  saveUserModuleProgress,
  isPersistentUser,
  // Profile functions
  handleAvatarUpload,
  handleSelectDefaultAvatar,
  handleResetToDefaultAvatar,
  handleSaveProfile,
  handleLogout,
}) {
  const [avatarPreview, setAvatarPreview] = useState(null)

  const handleAvatarUploadLocal = async (e) => {
    const file = e.target.files[0]
    if (file) {
      try {
        const compressedAvatar = await compressAvatarImage(file, 360, 0.88)
        setProfileAvatar(compressedAvatar)
        setIsCustomAvatar(true)
        try {
          localStorage.setItem('1convite_custom_avatar', compressedAvatar)
          localStorage.setItem('1convite_custom_avatar_uploaded', 'true')
        } catch (lsErr) {
          if (lsErr.name === 'QuotaExceededError' || lsErr.code === 22) {
            try {
              const keysToRemove = []
              for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i)
                if (key && (key.startsWith('1convite_') && !key.includes('user_') && !key.includes('premium') && !key.includes('entitlements'))) {
                  keysToRemove.push(key)
                }
              }
              keysToRemove.forEach(k => localStorage.removeItem(k))
              localStorage.setItem('1convite_custom_avatar', compressedAvatar)
              localStorage.setItem('1convite_custom_avatar_uploaded', 'true')
            } catch (retryErr) {
              console.warn('LocalStorage quota exceeded even after cleanup:', retryErr)
            }
          } else {
            console.warn('LocalStorage error:', lsErr)
          }
        }
      }
      setProfileSavedMsg('Foto de perfil atualizada com sucesso!')
      setTimeout(() => setProfileSavedMsg(''), 4000)
    } catch (err) {
      console.error('Erro ao processar e comprimir avatar:', err)
    }
  }

  const handleSelectDefaultAvatarLocal = (gender) => {
    setUserGender(gender)
    localStorage.setItem('1convite_user_gender', gender)
    if (!isCustomAvatar) {
      const av = getDefaultAvatar(gender)
      setProfileAvatar(av)
      localStorage.setItem('1convite_custom_avatar', av)
    }
    const userUuid = localStorage.getItem('1convite_user_uuid') || 'usr_guest'
    fetch(`${window.location.origin}/api/usuario/perfil`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-uuid': userUuid },
      body: JSON.stringify({ uuid: userUuid, email: profileEmail, genero: gender })
    }).catch(() => {})
    setProfileSavedMsg(`Avatar padrão (${gender === 'mulher' ? 'Mulher' : 'Homem'}) selecionado!`)
    setTimeout(() => setProfileSavedMsg(''), 3000)
  }

  const handleResetToDefaultAvatarLocal = () => {
    setIsCustomAvatar(false)
    localStorage.removeItem('1convite_custom_avatar_uploaded')
    localStorage.removeItem('1convite_custom_avatar')
    const av = getDefaultAvatar(userGender)
    setProfileAvatar(av)
    setProfileSavedMsg('Foto redefinida para o avatar padrão.')
    setTimeout(() => setProfileSavedMsg(''), 3000)
    const userUuid = localStorage.getItem('1convite_user_uuid') || 'usr_guest'
    fetch(`${window.location.origin}/api/usuario/perfil`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-uuid': userUuid },
      body: JSON.stringify({ uuid: userUuid, email: profileEmail, clearAvatar: true, genero: userGender })
    }).catch(() => {})
  }

  const handleSaveProfileLocal = async (e) => {
    e.preventDefault()
    const userUuid = localStorage.getItem('1convite_user_uuid') || 'usr_guest'
    try {
      const res = await fetch(`${window.location.origin}/api/usuario/perfil`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-uuid': userUuid },
        body: JSON.stringify({ uuid: userUuid, nome: profileName, email: profileEmail, avatar: isCustomAvatar ? profileAvatar : null, genero: userGender })
      })
      if (res.ok) {
        const data = await res.json()
        setProfileName(data.nome)
        setProfileAvatar(data.avatar)
        setProfileSavedMsg('Dados atualizados com sucesso!')
        setTimeout(() => setProfileSavedMsg(''), 3000)
      }
    } catch (err) {
      console.error('Erro ao salvar perfil:', err)
    }
  }

  if (activeTab !== 'conta') return null

  const isPremium = true // simplified

  return (
    <div className="conta-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
          ⚙️ Minha Conta
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>
          Gerencie seu perfil, avatar e preferências
        </p>
      </div>

      {profileSavedMsg && (
        <div style={{ marginBottom: '16px', padding: '12px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '10px', color: '#10B981', fontWeight: '700', textAlign: 'center' }}>
          {profileSavedMsg}
        </div>
      )}

      {/* Avatar Section */}
      <div style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '24px', marginBottom: '24px', textAlign: 'center' }}>
        <label style={{ cursor: 'pointer', display: 'inline-block' }}>
          <div style={{ width: '120px', height: '120px', borderRadius: '50%', margin: '0 auto 16px', position: 'relative', overflow: 'hidden', border: '3px solid', borderColor: isCustomAvatar ? '#EAB308' : 'var(--orange)' }}>
            {profileAvatar ? (
              <img src={profileAvatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: '800', color: '#fff', background: 'var(--orange)' }}>
                {profileName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleAvatarUploadLocal} style={{ display: 'none' }} id="avatar-upload" />
          </div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '16px' }}>
            <label style={{ cursor: 'pointer' }}>
              <input type="file" accept="image/*" onChange={handleAvatarUploadLocal} style={{ display: 'none' }} />
              <button style={{ padding: '10px 16px', borderRadius: '10px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5-5 5"/></svg>
                Foto Personalizada
              </button>
            </label>
            <button onClick={handleResetToDefaultAvatarLocal} style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(0,0,0,0.05)', color: 'var(--text-primary)', border: '1px solid rgba(148,163,184,0.2)', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rotate x="12" y="12" angle="45"><path d="M12 2v20M2 12h20"/></rotate></svg>
              Avatar Padrão
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '10px 16px', borderRadius: '10px', background: userGender === 'homem' ? 'rgba(59,130,246,0.15)' : 'rgba(0,0,0,0.05)', border: userGender === 'homem' ? '2px solid #3B82F6' : '1px solid rgba(148,163,184,0.2)' }}>
              <input type="radio" name="gender" value="homem" checked={userGender === 'homem'} onChange={() => handleSelectDefaultAvatarLocal('homem')} style={{ accentColor: '#3B82F6', width: '18px', height: '18px' }} />
              <span style={{ fontWeight: '700', color: userGender === 'homem' ? '#3B82F6' : 'var(--text-primary)' }}>👨 Homem</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px 16px', borderRadius: '10px', background: userGender === 'mulher' ? 'rgba(236,72,153,0.15)' : 'rgba(0,0,0,0.05)', border: userGender === 'mulher' ? '2px solid #EC4899' : '1px solid rgba(148,163,184,0.2)' }}>
              <input type="radio" name="gender" value="mulher" checked={userGender === 'mulher'} onChange={() => handleSelectDefaultAvatarLocal('mulher')} style={{ accentColor: '#EC4899', width: '18px', height: '18px' }} />
              <span style={{ fontWeight: '700', color: userGender === 'mulher' ? '#EC4899' : 'var(--text-primary)' }}>👩 Mulher</span>
            </label>
          </div>
        </div>

      {/* Profile Form */}
      <form onSubmit={handleSaveProfileLocal} style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
          📝 Dados do Perfil
        </h3>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '700', fontSize: '0.85rem' }}>Nome</label>
          <input type="text" value={profileName} onChange={e => setProfileName(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontSize: '1rem' }} />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '700', fontSize: '0.85rem' }}>E-mail</label>
          <input type="email" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontSize: '1rem' }} />
        </div>
        <button type="submit" style={{ width: '100%', padding: '14px', borderRadius: '12px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', fontSize: '1rem', cursor: 'pointer' }}>
          Salvar Alterações
        </button>
      </form>

      {/* Account Info */}
      <div style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
          ℹ️ Informações da Conta
        </h3>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Plano</span>
            <strong>{isVip ? 'Acesso VIP Ativo' : 'Modo Visitante'}</strong>
          </div>
          {userVipExpiry && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>VIP até</span>
              <strong>{new Date(userVipExpiry).toLocaleDateString('pt-BR')}</strong>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Chaminhas</span>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ChaminhaCoin size={18} /> {userCoins}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Itens Desbloqueados</span>
            <strong>{unlockedItems.length}</strong>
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