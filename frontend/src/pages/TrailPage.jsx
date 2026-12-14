import React, { useState, useEffect } from 'react'
import { TRILHAS_DATA, getTrilhaPorTema, getConteudoDiaTrilha } from '../data/trilhasCrescimentoData'
import { fetchUserModuleProgress, saveUserModuleProgress } from '../services/userProgressService'

export default function TrailPage({
  activeTab,
  trilhaAtiva,
  setTrilhaAtiva,
  avancarTrilha,
  cancelarTrilha,
  profileEmail,
  isPersistentUser,
  fetchUserModuleProgress,
  saveUserModuleProgress,
  darkMode,
  theme,
  currentConfig,
}) {
  const [trilhaLoading, setTrilhaLoading] = useState(false)
  const [showTrilhaSelector, setShowTrilhaSelector] = useState(false)

  // Load trilha from cloud
  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    // Simplified - would load from cloud in real implementation
  }, [profileEmail])

  const handleIniciarTrilha = (tema) => {
    const trilhaObj = getTrilhaPorTema(tema)
    if (trilhaObj) {
      setTrilhaAtiva({ ...trilhaObj, dia_progresso: 1, conteudo: getConteudoDiaTrilha(tema, 1) })
      // Save to cloud would happen here
    }
  }

  const handleAvancar = () => {
    if (!trilhaAtiva) return
    const proxDia = trilhaAtiva.dia_progresso + 1
    const proxConteudo = getConteudoDiaTrilha(trilhaAtiva.tema, proxDia)
    if (!proxConteudo) {
      setTrilhaAtiva(null)
      return
    }
    const novaTrilha = { ...trilhaAtiva, dia_progresso: proxDia, conteudo: proxConteudo }
    setTrilhaAtiva(novaTrilha)
  }

  const handleCancelar = () => {
    if (window.confirm('Tem certeza que deseja cancelar esta trilha?')) {
      setTrilhaAtiva(null)
    }
  }

  if (activeTab !== 'trail') return null

  return (
    <div className="trail-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
          🛤️ Trilha do Reino
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>
          30 dias de crescimento espiritual temático
        </p>
      </div>

      {trilhaAtiva ? (
        <div>
          {/* Active Trail */}
          <div style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#3B82F6' }}>{trilhaAtiva.dia_progresso}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  Trilha de {trilhaAtiva.tema}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Dia {trilhaAtiva.dia_progresso} de 30
                </div>
              </div>
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Progresso</span>
                <span style={{ fontWeight: '700', color: '#3B82F6' }}>{Math.round((trilhaAtiva.dia_progresso / 30) * 100)}%</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(148,163,184,0.2)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(trilhaAtiva.dia_progresso / 30) * 100}%`, background: '#3B82F6', borderRadius: '4px', transition: 'width 0.5s ease' }} />
              </div>
            </div>

            {trilhaAtiva.conteudo && (
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {trilhaAtiva.conteudo.titulo}
                </h3>
                <p style={{ margin: '0 0 12px', lineHeight: '1.6', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  "{trilhaAtiva.conteudo.versiculo}"
                </p>
                <p style={{ margin: '0 0 12px', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                  {trilhaAtiva.conteudo.reflexao}
                </p>
                <p style={{ margin: '0 0 12px', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                  <strong>Ação Prática:</strong> {trilhaAtiva.conteudo.acao_pratica}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={avancarTrilha} style={{ flex: 1, padding: '14px', borderRadius: '12px', background: '#3B82F6', color: '#fff', border: 'none', fontWeight: '800', fontSize: '1rem', cursor: 'pointer' }}>
                {trilhaAtiva.dia_progresso >= 30 ? 'Concluir Trilha' : 'Avançar para o Próximo Dia'}
              </button>
              <button onClick={cancelarTrilha} style={{ padding: '14px 20px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)', fontWeight: '800', cursor: 'pointer' }}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* Trail Selector */}
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              Escolha sua Trilha
            </h3>
            <p style={{ color: 'var(--text-secondary)', margin: '0 0 16px' }}>
              Cada trilha tem 30 dias de conteúdo temático
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
            {TRILHAS_DATA.map(t => (
              <button key={t.tema} onClick={() => handleIniciarTrilha(t.tema)} style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '20px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                  {t.tema === 'Ansiedade' && '😰'}
                  {t.tema === 'Família' && '👨‍👩‍👧‍👦'}
                  {t.tema === 'Finanças' && '💰'}
                  {t.tema === 'Propósito' && '🎯'}
                </div>
                <div style={{ fontWeight: '800', fontSize: '1rem', color: 'var(--text-primary)' }}>
                  {t.tema}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  30 dias • {t.tema === 'Ansiedade' && 'Paz interior'}
                  {t.tema === 'Família' && 'Relacionamentos'}
                  {t.tema === 'Finanças' && 'Mordomia cristã'}
                  {t.tema === 'Propósito' && 'Chamado de Deus'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}