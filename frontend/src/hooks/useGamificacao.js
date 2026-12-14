import { useState, useRef, useEffect, useCallback } from 'react'
import { fetchUserModuleProgress, saveUserModuleProgress } from '../services/userProgressService'

// ============================================================
// COMPONENTES DO CHAMINHA (mantidos aqui para encapsulamento)
// ============================================================

export function ChaminhaFixo({ size = 80, style = {}, className = '' }) {
  return (
    <img 
      src="/mascote-chaminha.png" 
      alt="Mascote Chaminha" 
      className={className}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        objectFit: 'contain',
        display: 'inline-block',
        filter: 'drop-shadow(0 6px 16px rgba(249, 115, 22, 0.3))',
        ...style
      }} 
    />
  )
}

export function ChaminhaCoin({ size = 22, style = {} }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"
      width={size} height={size} style={{ display: 'inline-block', verticalAlign: 'middle', ...style }}>
      <defs>
        <radialGradient id="cgCoin" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FFE566"/>
          <stop offset="40%" stopColor="#F5C842"/>
          <stop offset="100%" stopColor="#C8860A"/>
        </radialGradient>
        <linearGradient id="cgRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700"/>
          <stop offset="50%" stopColor="#B8860B"/>
          <stop offset="100%" stopColor="#FFD700"/>
        </linearGradient>
        <radialGradient id="cgFlame" cx="50%" cy="65%" r="55%">
          <stop offset="0%" stopColor="#FFF0A0"/>
          <stop offset="40%" stopColor="#FFB300"/>
          <stop offset="100%" stopColor="#E85500"/>
        </radialGradient>
        <linearGradient id="cgTip" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FF6000"/>
          <stop offset="100%" stopColor="#FFB300"/>
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="114" rx="28" ry="5" fill="rgba(0,0,0,0.18)"/>
      <circle cx="60" cy="62" r="48" fill="url(#cgRim)"/>
      <circle cx="60" cy="62" r="42" fill="url(#cgCoin)"/>
      <ellipse cx="48" cy="45" rx="14" ry="8" fill="rgba(255,255,255,0.25)" transform="rotate(-20,48,45)"/>
      <circle cx="60" cy="62" r="46" fill="none" stroke="#C8860A" strokeWidth="1" strokeDasharray="3,3.7" opacity="0.5"/>
      <path d="M60 24 C56 30 50 33 50 40 C50 47 55 50 60 52 C65 50 70 47 70 40 C70 33 64 30 60 24Z" fill="url(#cgTip)"/>
      <path d="M54 35 C51 39 50 44 52 47 C54 44 55 41 57 39Z" fill="#FF8C00" opacity="0.7"/>
      <path d="M66 35 C69 39 70 44 68 47 C66 44 65 41 63 39Z" fill="#FF8C00" opacity="0.7"/>
      <ellipse cx="60" cy="72" rx="14" ry="18" fill="url(#cgFlame)"/>
      <ellipse cx="55" cy="65" rx="4" ry="5" fill="rgba(255,255,200,0.35)" transform="rotate(-10,55,65)"/>
      <ellipse cx="55.5" cy="70" rx="3.5" ry="3.8" fill="#3D1A00"/>
      <ellipse cx="64.5" cy="70" rx="3.5" ry="3.8" fill="#3D1A00"/>
      <circle cx="54.2" cy="68.5" r="1.2" fill="white" opacity="0.9"/>
      <circle cx="63.2" cy="68.5" r="1.2" fill="white" opacity="0.9"/>
      <ellipse cx="51" cy="73.5" rx="3" ry="1.8" fill="#FF7B00" opacity="0.45"/>
      <ellipse cx="69" cy="73.5" rx="3" ry="1.8" fill="#FF7B00" opacity="0.45"/>
      <path d="M56 75.5 Q60 79 64 75.5" fill="none" stroke="#3D1A00" strokeWidth="1.4" strokeLinecap="round"/>
      <ellipse cx="54" cy="88.5" rx="5" ry="3" fill="#E8720A"/>
      <ellipse cx="66" cy="88.5" rx="5" ry="3" fill="#E8720A"/>
      <text x="60" y="106" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif"
        fontSize="8" fontWeight="900" letterSpacing="1.5" fill="#7A4500">CHAMINHA</text>
    </svg>
  )
}

export function ChaminhaVideo({ size = 100, style = {} }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    const ctx = canvas.getContext('2d')
    let animationFrameId

    const processFrame = () => {
      if (video.paused || video.ended) {
        animationFrameId = requestAnimationFrame(processFrame)
        return
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      try {
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const data = frame.data
        const length = data.length

        for (let i = 0; i < length; i += 4) {
          const r = data[i + 0]
          const g = data[i + 1]
          const b = data[i + 2]

          // Detecção de tela verde (Chroma Key)
          if (g > 90 && g > r * 1.15 && g > b * 1.15) {
            data[i + 3] = 0 // Torna o pixel transparente
          }
        }
        ctx.putImageData(frame, 0, 0)
      } catch (e) {}

      animationFrameId = requestAnimationFrame(processFrame)
    }

    const handlePlay = () => {
      processFrame()
    }

    video.addEventListener('play', handlePlay)
    video.addEventListener('playing', handlePlay)
    video.addEventListener('loadedmetadata', handlePlay)
    video.addEventListener('canplay', handlePlay)

    if (!video.paused) {
      processFrame()
    }

    return () => {
      cancelAnimationFrame(animationFrameId)
      video.removeEventListener('play', handlePlay)
      video.removeEventListener('playing', handlePlay)
    }
  }, [])

  return (
    <div style={{
      width: size,
      height: size,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'visible',
      ...style
    }}>
      <video
        ref={videoRef}
        src="/Imagens/Chaminha.mp4"
        autoPlay
        loop
        muted
        playsInline
        style={{ position: 'absolute', opacity: 0, width: '1px', height: '1px', pointerEvents: 'none' }}
      />
      <canvas
        ref={canvasRef}
        width={160}
        height={160}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain'
        }}
      />
    </div>
  )
}

// ============================================================
// REWARD POPUP
// ============================================================

export function RewardPopup({ amount, title, message, onClose }) {
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(5px)',
      zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', animation: 'fadeIn 0.2s ease-out'
    }}>
      <div className="glass-panel text-center" style={{
        maxWidth: '320px', width: '100%', padding: '32px 24px', borderRadius: '24px',
        border: '1px solid var(--slate-border)', display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '16px', backgroundColor: 'var(--bg-app)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)', animation: 'scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
      }}>
        <style>{`
          @keyframes bounceChaminha {
            0% { transform: translateY(0); }
            100% { transform: translateY(-12px); }
          }
          @keyframes scaleUp {
            0% { transform: scale(0.9); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>

        {/* Chaminha Animado */}
        <div style={{ animation: 'bounceChaminha 0.8s infinite alternate ease-in-out' }}>
          <ChaminhaVideo size={100} />
        </div>

        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>{title}</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>{message}</p>
        
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(245,158,11,0.1)',
          padding: '8px 18px', borderRadius: '30px', border: '1px solid var(--orange)', margin: '4px 0'
        }}>
          <span style={{ fontSize: '1.05rem', fontWeight: 'bold', color: 'var(--orange)' }}>+{amount}</span>
          <ChaminhaCoin size={22} />
        </div>

        <button className="btn-primary" style={{ width: '100%', marginTop: '8px' }} onClick={onClose}>
          Glória a Deus!
        </button>
      </div>
    </div>
  )
}

// ============================================================
// CONSTANTES DA LOJINHA E MENTORES
// ============================================================

export const LOJINHA_ITEMS = [
  { 
    id: 'font-premium-1', 
    type: 'font', 
    name: 'Fonte Cursiva Elegante', 
    price: 200, 
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 7 4 4 20 4 20 7"/>
        <line x1="9" y1="20" x2="15" y2="20"/>
        <line x1="12" y1="4" x2="12" y2="20"/>
      </svg>
    ), 
    desc: 'Desbloqueia uma linda fonte manuscrita no Studio de Cards.' 
  },
  { 
    id: 'font-premium-2', 
    type: 'font', 
    name: 'Fonte Papiro Antigo', 
    price: 300, 
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ), 
    desc: 'Desbloqueia uma fonte estilo épico medieval.' 
  },
  { 
    id: 'bg-premium-1', 
    type: 'bg', 
    name: 'Fundo Ouro Velho', 
    price: 250, 
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ), 
    desc: 'Textura premium dourada para fundos de cartões.' 
  },
  { 
    id: 'bg-premium-2', 
    type: 'bg', 
    name: 'Fundo Jardim do Éden', 
    price: 350, 
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ), 
    desc: 'Background com folhas vibrantes e luz celestial.' 
  },
  { 
    id: 'sticker-1', 
    type: 'sticker', 
    name: 'Sticker: Pomba da Paz', 
    price: 100, 
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19l7-7 3 3-7 7-3-3z"/>
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
      </svg>
    ), 
    desc: 'Adicione este selo aos seus convites.' 
  },
  { 
    id: 'sticker-2', 
    type: 'sticker', 
    name: 'Sticker: Cruz Minimalista', 
    price: 100, 
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="2" x2="12" y2="22"/>
        <line x1="5" y1="8" x2="19" y2="8"/>
      </svg>
    ), 
    desc: 'Um toque clássico e elegante de fé.' 
  }
]

export const COUNSELORS = [
  { id: 'jesus', name: 'Mestre Jesus', title: 'Amor & Esperança', isPremium: false, price: 0, systemPrompt: 'Você é Jesus Cristo. Responda com amor, perdão e parábolas.' },
  { id: 'paulo', name: 'Apóstolo Paulo', title: 'Graça & Fé', isPremium: true, price: 300, systemPrompt: 'Você é o Apóstolo Paulo. Responda com teologia, graça e perseverança.' },
  { id: 'pedro', name: 'Apóstolo Pedro', title: 'Liderança & Coragem', isPremium: true, price: 200, systemPrompt: 'Você é o Apóstolo Pedro. Responda com impetuosidade, arrependimento e esperança.' },
  { id: 'davi', name: 'Rei Davi', title: 'Adoração & Conforto', isPremium: true, price: 250, systemPrompt: 'Você é o Rei Davi. Responda com foco em adoração, salmos e conforto na angústia.' },
  { id: 'salomao', name: 'Rei Salomão', title: 'Sabedoria Prática', isPremium: true, price: 400, systemPrompt: 'Você é o Rei Salomão. Responda com sabedoria prática e provérbios.' },
  { id: 'ester', name: 'Rainha Ester', title: 'Propósito & Coragem', isPremium: true, price: 300, systemPrompt: 'Você é a Rainha Ester. Responda com foco em coragem e propósito divino.' }
]

// ============================================================
// HOOK PRINCIPAL: useGamificacao
// ============================================================

export function useGamificacao(profileEmail) {
  const [userCoins, setUserCoins] = useState(() => parseInt(localStorage.getItem('app-coins') || localStorage.getItem('arcade-coins')) || 0)
  const [unlockedItems, setUnlockedItems] = useState(() => JSON.parse(localStorage.getItem('unlocked-items') || '[]'))
  const [unlockedCounselors, setUnlockedCounselors] = useState(() => JSON.parse(localStorage.getItem('unlocked-counselors') || '["jesus"]'))
  const [rewardPopup, setRewardPopup] = useState(null)
  const gamificacaoLoadedRef = useRef(false)

  const handleEarnCoins = useCallback((amount) => {
    const val = Number(amount || 0)
    if (!val) return
    setUserCoins((prev) => {
      const next = Math.max(0, prev + val)
      localStorage.setItem('app-coins', next)
      return next
    })
  }, [])

  const showReward = useCallback((amount, title, message) => {
    setRewardPopup({ amount, title, message, onClose: () => setRewardPopup(null) })
  }, [])

  const unlockItem = useCallback((itemId) => {
    setUnlockedItems(prev => {
      if (prev.includes(itemId)) return prev
      const next = [...prev, itemId]
      localStorage.setItem('unlocked-items', JSON.stringify(next))
      return next
    })
  }, [])

  const unlockCounselor = useCallback((counselorId) => {
    setUnlockedCounselors(prev => {
      if (prev.includes(counselorId)) return prev
      const next = [...prev, counselorId]
      localStorage.setItem('unlocked-counselors', JSON.stringify(next))
      return next
    })
  }, [])

  const isCounselorUnlocked = useCallback((counselorId) => {
    return unlockedCounselors.includes(counselorId)
  }, [unlockedCounselors])

  const isItemUnlocked = useCallback((itemId) => {
    return unlockedItems.includes(itemId)
  }, [unlockedItems])

  const spendCoins = useCallback((amount) => {
    setUserCoins(prev => {
      const next = Math.max(0, prev - amount)
      localStorage.setItem('app-coins', next)
      return next
    })
  }, [])

  // Load gamificação from Turso
  useEffect(() => {
    if (!profileEmail || !profileEmail.includes('@') || profileEmail === 'membro@1convite.com' || profileEmail === 'convidado@1convite.com.br') return
    if (gamificacaoLoadedRef.current) return
    
    gamificacaoLoadedRef.current = false
    fetchUserModuleProgress(profileEmail, 'gamificacao').then((data) => {
      if (data?.chaminhas !== undefined) {
        setUserCoins(data.chaminhas)
      }
      if (data?.itensDesbloqueados) {
        setUnlockedItems(data.itensDesbloqueados)
      }
      gamificacaoLoadedRef.current = true
    }).catch(() => {
      gamificacaoLoadedRef.current = true
    })
  }, [profileEmail])

  // Save gamificação to Turso
  useEffect(() => {
    if (!gamificacaoLoadedRef.current) return
    if (!profileEmail || !profileEmail.includes('@') || profileEmail === 'membro@1convite.com' || profileEmail === 'convidado@1convite.com.br') return
    
    saveUserModuleProgress(profileEmail, 'gamificacao', {
      chaminhas: userCoins,
      itensDesbloqueados: unlockedItems,
    }).catch(console.warn)
  }, [userCoins, unlockedItems, profileEmail])

  return {
    // State
    userCoins,
    setUserCoins,
    unlockedItems,
    setUnlockedItems,
    unlockedCounselors,
    setUnlockedCounselors,
    rewardPopup,
    setRewardPopup,
    // Functions
    handleEarnCoins,
    showReward,
    unlockItem,
    unlockCounselor,
    isCounselorUnlocked,
    isItemUnlocked,
    spendCoins,
    // Constants
    LOJINHA_ITEMS,
    COUNSELORS,
  }
}

// ============================================================
// EXPORTS
// ============================================================

export { ChaminhaFixo, ChaminhaVideo, ChaminhaCoin, RewardPopup }