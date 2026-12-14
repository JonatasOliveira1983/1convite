import React, { useState, useEffect, useRef } from 'react'
import { LAYA_MENTORES, LAYA_CONSELHOS, LAYA_TEMAS_ORACULO, consultarOraculoLocal, gerarRespostaMentor } from '../data/layaData'
import { ChaminhaVideo, ChaminhaCoin } from '../hooks/useGamificacao'

export default function ChatPage({
  activeTab,
  // LAYA state
  activeCounselor,
  setActiveCounselor,
  unlockedCounselors,
  setUnlockedCounselors,
  layaSubTab,
  setLayaSubTab,
  layaActiveCategory,
  setLayaActiveCategory,
  layaOraculoQuery,
  setLayaOraculoQuery,
  layaOraculoResult,
  setLayaOraculoResult,
  layaSelectedThemeSlug,
  setLayaSelectedThemeSlug,
  layaMentorTheme,
  setLayaMentorTheme,
  layaCopied,
  setLayaCopied,
  layaSearching,
  setLayaSearching,
  // Chat
  mentorChatHistory,
  setMentorChatHistory,
  mentorInputText,
  setMentorInputText,
  mentorIsThinking,
  setMentorIsThinking,
  mentorChatEndRef,
  // Functions
  handleResetMentorChat,
  handleSendMentorMessage,
  // User
  userCoins,
  setUserCoins,
  handleEarnCoins,
  // Theme
  darkMode,
  theme,
  currentConfig,
  profileEmail,
  // Sync
  fetchUserModuleProgress,
  saveUserModuleProgress,
  isPersistentUser,
}) {
  const [mentorCategory, setMentorCategory] = useState('TODOS')

  const filteredMentors = LAYA_MENTORES.filter(m => 
    mentorCategory === 'TODOS' || m.especialidades?.includes(mentorCategory)
  )

  const allCategories = ['TODOS', 'ansiedade', 'fé', 'propósito', 'liderança', 'adoracao', 'sabedoria', 'coragem', 'esperança', 'perdão', 'família', 'finanças', 'evangelismo', 'discipulado']

  // Local oracles fallback
  const consultarOraculo = async (texto, categoria) => {
    setLayaSearching(true)
    try {
      const res = await fetch('/api/lay/oraculo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto, categoria })
      })
      if (res.ok) {
        const data = await res.json()
        return data
      }
    } catch {}
    // Fallback local
    return { resultado: consultarOraculoLocal(texto, categoria), mentorSugerido: null, matchScore: 0 }
  }

  const handleLayaSearch = async () => {
    if (!layaOraculoQuery.trim()) return
    const resultado = await consultarOraculo(layaOraculoQuery, layaActiveCategory === 'TODOS' ? null : layaActiveCategory)
    setLayaOraculoResult(resultado.resultado || resultado)
  }

  if (activeTab !== 'chat') return null

  return (
    <div className="chat-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '8px', color: 'var(--text-primary)' }}>
          🕊️ Mentores Bíblicos & Oráculo
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Sabedoria bíblica personalizada para sua jornada
        </p>
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
        {['mentores', 'oraculo'].map(tab => (
          <button
            key={tab}
            onClick={() => setLayaSubTab(tab)}
            style={{
              padding: '10px 16px', borderRadius: '999px',
              background: layaSubTab === tab ? 'var(--orange)' : 'rgba(0,0,0,0.05)',
              color: layaSubTab === tab ? '#fff' : 'var(--text-primary)',
              border: '1px solid', borderColor: layaSubTab === tab ? 'var(--orange)' : 'rgba(148,163,184,0.2)',
              fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap'
            }}
          >
            {tab === 'mentores' ? '👥 Mentores' : '🔮 Oráculo'}
          </button>
        ))}
      </div>

      {/* MENTORES TAB */}
      {layaSubTab === 'mentores' && (
        <div>
          {/* Categories */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
            {allCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setMentorCategory(cat)}
                style={{
                  padding: '8px 14px', borderRadius: '999px',
                  background: mentorCategory === cat ? 'var(--orange)' : 'rgba(0,0,0,0.05)',
                  color: mentorCategory === cat ? '#fff' : 'var(--text-primary)',
                  border: '1px solid', borderColor: mentorCategory === cat ? 'var(--orange)' : 'rgba(148,163,184,0.2)',
                  fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '0.8rem'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Mentors Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
            {filteredMentors.map(mentor => {
              const isUnlocked = unlockedCounselors.includes(mentor.id)
              const isActive = activeCounselor === mentor.id
              return (
                <div key={mentor.id} style={{ 
                  background: isActive ? 'rgba(249,115,22,0.15)' : 'rgba(0,0,0,0.03)', 
                  border: isActive ? '2px solid var(--orange)' : '1px solid rgba(148,163,184,0.15)', 
                  borderRadius: '16px', padding: '16px', cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
                  transition: 'all 0.2s'
                }} onClick={() => {
                  setActiveCounselor(mentor.id)
                  handleResetMentorChat(mentor.id)
                }}>
                  <ChaminhaVideo size={60} />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {mentor.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      {mentor.title}
                    </div>
                    {!isUnlocked && mentor.isPremium && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(249,115,22,0.1)', padding: '4px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700', color: 'var(--orange)' }}>
                        <ChaminhaCoin size={12} /> {mentor.price}
                      </div>
                    )}
                    {isUnlocked && <div style={{ fontSize: '0.7rem', color: '#10B981', fontWeight: '700' }}>✓ Desbloqueado</div>}
                    {isActive && <div style={{ fontSize: '0.7rem', color: 'var(--orange)', fontWeight: '700' }}>💬 Conversando...</div>}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Unlock Modal */}
          {activeCounselor && LAYA_MENTORES.find(m => m.id === activeCounselor)?.isPremium && !unlockedCounselors.includes(activeCounselor) && (
            <div style={{ position: 'fixed', bottom: '16px', left: '16px', right: '16px', zIndex: 100, maxWidth: '400px', margin: '0 auto' }}>
              <div style={{ background: 'var(--bg-app)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '16px', padding: '20px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', textAlign: 'center' }}>Desbloquear Mentor</h3>
                <p style={{ margin: '0 0 16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  Custo: <ChaminhaCoin size={16} /> {LAYA_MENTORES.find(m => m.id === activeCounselor)?.price}
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => {
                    if (userCoins >= LAYA_MENTORES.find(m => m.id === activeCounselor)?.price) {
                      setUnlockedCounselors(prev => [...prev, activeCounselor])
                      handleEarnCoins(-LAYA_MENTORES.find(m => m.id === activeCounselor)?.price)
                    } else {
                      alert(`Talentos insuficientes! Você tem ${userCoins} e precisa de ${LAYA_MENTORES.find(m => m.id === activeCounselor)?.price}. Complete o Desafio do Dia para ganhar mais.`)
                    }
                  }} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', cursor: 'pointer' }}>
                    Desbloquear
                  </button>
                  <button onClick={() => setActiveCounselor(null)} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(0,0,0,0.05)', color: 'var(--text-primary)', border: '1px solid rgba(148,163,184,0.2)', fontWeight: '800', cursor: 'pointer' }}>
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORÁCULO TAB */}
      {layaSubTab === 'oraculo' && (
        <div>
          {/* Theme selector */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
            {LAYA_TEMAS_ORACULO.map(tema => (
              <button
                key={tema.slug}
                onClick={() => {
                  setLayaSelectedThemeSlug(tema.slug)
                  setLayaMentorTheme(tema.categoria)
                }}
                style={{
                  padding: '8px 14px', borderRadius: '999px',
                  background: layaSelectedThemeSlug === tema.slug ? 'var(--orange)' : 'rgba(0,0,0,0.05)',
                  color: layaSelectedThemeSlug === tema.slug ? '#fff' : 'var(--text-primary)',
                  border: '1px solid', borderColor: layaSelectedThemeSlug === tema.slug ? 'var(--orange)' : 'rgba(148,163,184,0.2)',
                  fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '0.8rem'
                }}
              >
                {tema.titulo}
              </button>
            ))}
          </div>

          {/* Search */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={layaOraculoQuery}
                onChange={e => setLayaOraculoQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLayaSearch()}
                placeholder="Faça sua pergunta ao Oráculo..."
                style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(249,115,22,0.3)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontSize: '1rem' }}
              />
              <button onClick={handleLayaSearch} disabled={layaSearching} style={{ padding: '12px 20px', borderRadius: '12px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', cursor: layaSearching ? 'not-allowed' : 'pointer', opacity: layaSearching ? 0.6 : 1 }}>
                {layaSearching ? 'Buscando...' : 'Consultar'}
              </button>
            </div>
          </div>

          {/* Result */}
          {layaOraculoResult && (
            <div style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', color: 'var(--text-primary)' }}>🔮 Resposta do Oráculo</h3>
              <p style={{ margin: 0, lineHeight: '1.7', color: 'var(--text-primary)' }}>{layaOraculoResult}</p>
            </div>
          )}

          {/* Themes Grid */}
          <h3 style={{ margin: '24px 0 16px', fontSize: '1.1rem' }}>Temas do Oráculo</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
            {LAYA_TEMAS_ORACULO.map(tema => (
              <button
                key={tema.slug}
                onClick={() => {
                  setLayaSelectedThemeSlug(tema.slug)
                  setLayaMentorTheme(tema.categoria)
                  handleLayaSearch()
                }}
                style={{
                  padding: '16px', borderRadius: '16px',
                  background: layaSelectedThemeSlug === tema.slug ? 'rgba(249,115,22,0.15)' : 'rgba(0,0,0,0.03)',
                  border: layaSelectedThemeSlug === tema.slug ? '2px solid var(--orange)' : '1px solid rgba(148,163,184,0.15)',
                  textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <div style={{ fontWeight: '800', marginBottom: '8px', color: 'var(--text-primary)' }}>{tema.titulo}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{tema.categoria}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}