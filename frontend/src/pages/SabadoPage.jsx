import React, { useState, useEffect, useRef } from 'react'

export default function SabadoPage({
  activeSabadoBlock,
  setActiveSabadoBlock,
  activeTab,
  darkMode,
  theme,
  currentConfig,
}) {
  const [sabadoTimer, setSabadoTimer] = useState(0)
  const [isSabadoActive, setIsSabadoActive] = useState(false)
  const [sabadoPhase, setSabadoPhase] = useState('prepare')
  const sabadoIntervalRef = useRef(null)

  const phases = [
    { id: 'prepare', label: 'Prepare', duration: 30, color: '#3B82F6', instruction: 'Prepare seu coração e ambiente' },
    { id: 'read', label: 'Leia', duration: 300, color: '#10B981', instruction: 'Leia a passagem do dia com atenção' },
    { id: 'reflect', label: 'Reflita', duration: 180, color: '#F59E0B', instruction: 'Medite no que leu' },
    { id: 'pray', label: 'Ore', duration: 120, color: '#EF4444', instruction: 'Converse com Deus' },
    { id: 'rest', label: 'Descanse', duration: 60, color: '#8B5CF6', instruction: 'Descanse na presença Dele' },
  ]

  useEffect(() => {
    if (isSabadoActive && sabadoPhase !== 'rest') {
      sabadoIntervalRef.current = setInterval(() => {
        setSabadoTimer(prev => {
          if (prev <= 1) {
            const currentIndex = phases.findIndex(p => p.id === sabadoPhase)
            if (currentIndex < phases.length - 1) {
              setSabadoPhase(phases[currentIndex + 1].id)
              return phases[currentIndex + 1].duration
            } else {
              setIsSabadoActive(false)
              setSabadoPhase('rest')
              return 0
            }
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(sabadoIntervalRef.current)
    }
    return () => clearInterval(sabadoIntervalRef.current)
  }, [isSabadoActive, sabadoPhase])

  const startSabado = () => {
    setIsSabadoActive(true)
    setSabadoPhase('prepare')
    setSabadoTimer(phases[0].duration)
  }

  const currentPhase = phases.find(p => p.id === sabadoPhase) || phases[0]
  const progress = ((currentPhase.duration - sabadoTimer) / currentPhase.duration) * 100

  if (activeTab !== 'sabado') return null

  return (
    <div className="sabado-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '8px', color: 'var(--text-primary)' }}>
          ⛪ Desafio do Sábado
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Um tempo intencional de comunhão com Deus
        </p>
      </div>

      <div style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div style={{ 
            width: '80px', height: '80px', borderRadius: '50%', 
            background: `conic-gradient(${currentPhase.color} ${progress}%, rgba(255,255,255,0.1) ${progress}%)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <div style={{ 
              width: '64px', height: '64px', borderRadius: '50%', 
              background: 'var(--bg-app)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.5rem', fontWeight: '800', color: currentPhase.color
            }}>
              {Math.ceil(sabadoTimer / 60)}:{String(sabadoTimer % 60).padStart(2, '0')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: currentPhase.color, textTransform: 'uppercase' }}>
              {currentPhase.label}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
              {currentPhase.instruction}
            </div>
          </div>
        </div>
        <div style={{ height: '8px', background: 'rgba(148,163,184,0.2)', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: currentPhase.color, borderRadius: '4px', transition: 'width 0.5s ease' }} />
        </div>
      </div>

      {!isSabadoActive ? (
        <button
          onClick={startSabado}
          style={{
            width: '100%', padding: '16px', borderRadius: '12px',
            background: 'var(--orange)', color: '#fff', border: 'none',
            fontSize: '1.1rem', fontWeight: '800', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          Iniciar Desafio do Sábado
        </button>
      ) : (
        <button
          onClick={() => { setIsSabadoActive(false); setSabadoPhase('rest'); }}
          style={{
            width: '100%', padding: '16px', borderRadius: '12px',
            background: 'rgba(239,68,68,0.2)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)',
            fontSize: '1.1rem', fontWeight: '800', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          Pausar
        </button>
      )}

      <div style={{ display: 'flex', gap: '8px', marginTop: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {['reflexao', 'meditacao', 'descanso', 'menu'].map(block => (
          <button
            key={block}
            onClick={() => setActiveSabadoBlock(block)}
            style={{
              padding: '10px 16px', borderRadius: '999px',
              background: activeSabadoBlock === block ? 'var(--orange)' : 'rgba(0,0,0,0.05)',
              color: activeSabadoBlock === block ? '#fff' : 'var(--text-primary)',
              border: '1px solid', borderColor: activeSabadoBlock === block ? 'var(--orange)' : 'rgba(148,163,184,0.2)',
              fontWeight: '700', cursor: 'pointer', fontSize: '0.85rem'
            }}
          >
            {block === 'menu' ? 'Menu' : block === 'reflexao' ? 'Reflexão' : block === 'meditacao' ? 'Meditção' : 'Descanso'}
          </button>
        ))}
      </div>

      <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(0,0,0,0.03)', borderRadius: '12px' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: 'var(--text-primary)' }}>
          {activeSabadoBlock === 'menu' && 'Selecione uma opção acima para começar'}
          {activeSabadoBlock === 'reflexao' && '📖 Reflexão do Dia: "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei." (Mateus 11:28)'}
          {activeSabadoBlock === 'meditacao' && '🙏 Oração Guiada: Reserve 10 minutos para conversar com Deus sobre sua semana. Agradeça, peça perdão, interceda.'}
          {activeSabadoBlock === 'descanso' && '🛌 Botão do Descanso: Feche os olhos. Respire fundo. Lembre-se: você é filho amado. O resto é com Ele.'}
        </div>
      </div>
    </div>
  )
}