import React, { useEffect, useRef, useState } from 'react'
import { ChaminhaVideo } from '../hooks/useGamificacao'
import appLogomarcaLight from '../assets/logomarca_oficial.png'
import appLogomarcaDark from '../assets/logomarca_dark.png'
import banner1 from '../assets/banners/1.png'
import banner2 from '../assets/banners/2.png'
import banner3 from '../assets/banners/3.png'
import heroMountainsImg from '../assets/feed/hero_mountains.jpg'
import treinoTemploImg from '../assets/feed/treino_templo.jpg'
import bibliaSunsetBg from '../assets/biblia/biblia_sunset_bg.jpg'
import cafeData from '../data/cafe_com_deus_365.json'
import cafeSinteseData from '../data/cafeComDeusSintese365.json'
import { playNeuralSpeech, stopNeuralSpeech, isNeuralSpeaking } from '../services/neuralAudioPlayer'
import { getDayOfYear } from '../utils/dateUtils'
import { fetchUserModuleProgress, saveUserModuleProgress } from '../services/userProgressService'
import { TRILHAS_DATA, getTrilhaPorTema, getConteudoDiaTrilha } from '../data/trilhasCrescimentoData'
import { DEFAULT_AVATAR_MAN, DEFAULT_AVATAR_WOMAN, getDefaultAvatar } from '../utils/defaultAvatars'
import { copyTextSafe, saveOrShareImage } from '../utils/mobileActions'
import { syncAppBadge } from '../utils/dailyBadgeTracker'

export default function DashboardPage({
  // From hooks
  activeTab,
  setActiveTab,
  openCafeStep,
  profileName,
  setProfileName,
  profileEmail,
  setProfileEmail,
  profileAvatar,
  setProfileAvatar,
  userGender,
  setUserGender,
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
  isCustomAvatar,
  setIsCustomAvatar,
  userGender,
  setUserGender,
  profileAvatar,
  setProfileAvatar,
  profileSavedMsg,
  setProfileSavedMsg,
  isCapacitor,
  darkMode,
  theme,
  currentConfig,
  // Functions
  handleAvatarUpload,
  handleSelectDefaultAvatar,
  handleResetToDefaultAvatar,
  handleSaveProfile,
  handleLogout,
  openCafeStep,
  // Sync
  fetchUserModuleProgress,
  saveUserModuleProgress,
  isPersistentUser,
  // Progress state
  bibleProgress,
  setBibleProgress,
  bibleSelectedBook,
  setBibleSelectedBook,
  bibleSelectedChapter,
  setBibleSelectedChapter,
  cafeProgress,
  setCafeProgress,
  ideProgress,
  setIdeProgress,
  mulherProgress,
  setMulherProgress,
  // Trilha
  trilhaAtiva,
  setTrilhaAtiva,
  avancarTrilha,
  cancelarTrilha,
  // Cafe
  cafeProgress,
  setCafeProgress,
  marcarCafeDia,
  // IDE
  ideProgress,
  setIdeProgress,
  marcarIdeAula,
  // Mulher
  mulherProgress,
  setMulherProgress,
  marcarMulherHabito,
}) {
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [bibleShowAudioPlayer, setBibleShowAudioPlayer] = useState(true)
  const [cafeInitialStep, setCafeInitialStep] = useState(1)
  const [feedFilter, setFeedFilter] = useState('todos')
  const [trilhaAtiva, setTrilhaAtiva] = useState(null)
  const [dailyPendingBadge, setDailyPendingBadge] = useState(() => syncAppBadge())
  const [previewWallpaper, setPreviewWallpaper] = useState(null)
  const [wallpaperStatus, setWallpaperStatus] = useState('')

  const carouselImages = [banner1, banner2, banner3]

  useEffect(() => {
    const interval = setInterval(() => setCarouselIndex(i => (i + 1) % 3), 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const updateBadge = () => setDailyPendingBadge(syncAppBadge())
    const onVisibility = () => {
      if (document.visibilityState === 'visible') updateBadge()
    }
    window.addEventListener('1convite-badge-updated', updateBadge)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('1convite-badge-updated', updateBadge)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const todayDayNumber = getDayOfYear()
  const todayMeditation = cafeData.find(item => item.day === todayDayNumber) || cafeData[0]
  const todaySintese = cafeSinteseData.find(item => item.day === todayDayNumber) || cafeSinteseData[0]
  const getTodayDateFormatted = () => {
    const now = new Date()
    const day = now.getDate()
    const month = now.toLocaleDateString('pt-BR', { month: 'long' })
    const capMonth = month.charAt(0).toUpperCase() + month.slice(1)
    return `${day} de ${capMonth}`
  }

  // Background sync for Bible
  useEffect(() => {
    if (!isCapacitor && window.location.pathname !== '/app') return
    if (!isPersistentUser(profileEmail)) return
    let cancelled = false
    const localRaw = fetchUserModuleProgress(profileEmail, 'biblia').then(cloudData => {
      // Simplified sync
    })
  }, [profileEmail])

  // Badge sync
  useEffect(() => {
    const updateBadge = () => setDailyPendingBadge(syncAppBadge())
    window.addEventListener('1convite-badge-updated', updateBadge)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') updateBadge()
    })
    return () => {
      window.removeEventListener('1convite-badge-updated', updateBadge)
    }
  }, [])

  const todaySinteseText = todaySintese?.sintese || 'A misericórdia do Senhor é a causa de não sermos consumidos. Suas misericórdias se renovam cada manhã.'

  const openCafeStepLocal = (step = 1) => {
    setCafeInitialStep(step)
    setActiveTab('cafe-com-deus')
  }

  const handleEarnCoinsLocal = (amount) => {
    const val = Number(amount || 0)
    if (!val) return
    setUserCoins(prev => {
      const next = Math.max(0, prev + val)
      localStorage.setItem('app-coins', next)
      return next
    })
  }

  const isCafeUnlocked = hasModuleAccess('cafe_com_deus')
  const isTrailUnlocked = hasModuleAccess('trilha')
  const isTemploFitUnlocked = hasModuleAccess('templofit')
  const isBibleUnlocked = true // Bible is always unlocked

  if (activeTab !== 'dashboard') return null

  return (
    <div className="dashboard-page">
      {/* Hero Section */}
      <div className="dashboard-hero" style={{ position: 'relative', marginBottom: '16px' }}>
        <div className="carousel-container" style={{ borderRadius: '16px', overflow: 'hidden', marginBottom: '16px' }}>
          <img
            src={carouselImages[carouselIndex]}
            alt={`Banner ${carouselIndex + 1}`}
            style={{ width: '100%', height: '180px', objectFit: 'cover' }}
          />
        </div>

        {/* Welcome Card */}
        <div style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.15) 0%, rgba(249,115,22,0.05) 100%)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '16px', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '800', fontSize: '1.5rem' }}>
              {profileName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                Olá, {profileName?.split(' ')[0] || 'Membro'}! 👋
              </h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {getTodayDateFormatted()} • {isVip ? 'Acesso VIP Ativo' : 'Modo Visitante'}
              </p>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--orange)' }}>{userCoins}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Chaminhas</div>
            </div>
            <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(16,185,129,0.15)', borderRadius: '12px' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#10B981' }}>
                {Object.keys(bibleProgress).reduce((sum, k) => sum + Object.keys(bibleProgress[k] || {}).length, 0)}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Capítulos Lidos</div>
            </div>
            <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(59,130,246,0.15)', borderRadius: '12px' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#3B82F6' }}>
                {trilhaAtiva ? trilhaAtiva.dia_progresso : 0}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Dias na Trilha</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginTop: '16px' }}>
          <button onClick={() => setActiveTab('biblia')} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>Bíblia</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Leitura do dia</span>
          </button>
          <button onClick={openCafeStepLocal} style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2"><path d="M17 18a5 5 0 0 0-10 0"/><path d="M12 2v20"/><path d="M9 18h6"/></svg>
            <span style={{ fontWeight: '700', color: '#10B981' }}>Café com Deus</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Meditação diária</span>
          </button>
          <button onClick={() => setActiveTab('trilha')} style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 14.21 3"/><path d="M19 22V18M19 14V10"/></svg>
            <span style={{ fontWeight: '700', color: '#3B82F6' }}>Trilha</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Crescimento</span>
          </button>
          <button onClick={() => setActiveTab('treino-templo')} style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 14.21 3"/><path d="M19 22V18M19 14V10"/></svg>
            <span style={{ fontWeight: '700', color: '#F59E0B' }}>TemploFit</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Treino</span>
          </button>
        </div>

        {/* Today's Verse */}
        <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(0,0,0,0.03)', borderRadius: '12px', borderLeft: '4px solid var(--orange)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span style={{ fontWeight: '700', color: 'var(--orange)', fontSize: '0.9rem' }}>Versículo do Dia</span>
          </div>
          <p style={{ margin: '8px 0 0', lineHeight: '1.6', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
            "{todaySinteseText}"
          </p>
          <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Café com Deus - Dia {todayDayNumber}
          </p>
        </div>
      </div>
    </div>
  )
}