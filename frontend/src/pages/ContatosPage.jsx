import React, { useState, useEffect, useRef } from 'react'

export default function ContatosPage({
  activeTab,
  contatos,
  setContatos,
  showAddContato,
  setShowAddContato,
  newNome,
  setNewNome,
  newRelacao,
  setNewRelacao,
  newPrioritario,
  setNewPrioritario,
  contatoErro,
  setContatoErro,
  isPremiumUser,
  profileEmail,
  API_BASE,
  fetchUserModuleProgress,
  saveUserModuleProgress,
  isPersistentUser,
}) {
  const [isLoading, setIsLoading] = useState(false)

  const handleAddContato = async (e) => {
    e.preventDefault()
    if (!newNome.trim()) {
      setContatoErro('Nome é obrigatório')
      return
    }
    if (!isPremiumUser && contatos.length >= 3) {
      setContatoErro('Limite de 3 contatos no plano Gratuito. Atualize para o Premium!')
      return
    }
    setIsLoading(true)
    setContatoErro('')
    try {
      const res = await fetch(`${API_BASE}/contatos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: newNome.trim(),
          relacao: newRelacao.trim(),
          prioritario: newPrioritario
        })
      })
      if (res.ok) {
        const data = await res.json()
        setContatos(prev => [...prev, { id: data.id, nome: newNome.trim(), relacao: newRelacao.trim(), prioritario: newPrioritario, historico_acoes: [], ultimo_convite_timestamp: null }])
        setShowAddContato(false)
        setNewNome('')
        setNewRelacao('')
        setNewPrioritario(false)
      } else {
        const err = await res.json()
        setContatoErro(err.error || 'Erro ao adicionar contato')
      }
    } catch (err) {
      setContatoErro('Erro de conexão. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleContatoAcao = async (id, tipoAcao) => {
    const now = Date.now()
    setContatos(prev => prev.map(c => {
      if (c.id === id) {
        const acoes = [...(c.historico_acoes || [])]
        acoes.push({ tipo: tipoAcao, timestamp: now })
        return { ...c, ultimo_convite_timestamp: now, historico_acoes: acoes }
      }
      return c
    }))
    try {
      await fetch(`${API_BASE}/contatos/${id}/acao`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipoAcao })
      })
    } catch {}
  }

  const handleDeleteContato = async (id) => {
    if (!window.confirm('Excluir este contato?')) return
    setContatos(prev => prev.filter(c => c.id !== id))
    try {
      await fetch(`${API_BASE}/contatos/${id}`, { method: 'DELETE' })
    } catch {}
  }

  if (activeTab !== 'contatos') return null

  return (
    <div className="contatos-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
          📇 Conexões & Contatos
        </h2>
        <button onClick={() => setShowAddContato(true)} style={{ padding: '10px 16px', borderRadius: '12px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Novo Contato
        </button>
      </div>

      {contatos.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-secondary)' }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px', opacity: 0.5 }}>
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
            Nenhum contato ainda
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '0.9rem', maxWidth: '280px', marginLeft: 'auto', marginRight: 'auto' }}>
            Adicione pessoas do seu convívio para começar a orar e interagir com intenção.
          </p>
          <button onClick={() => setShowAddContato(true)} style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', cursor: 'pointer' }}>
            Adicionar Primeiro Contato
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {contatos.map(contato => (
            <div key={contato.id} style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '800', fontSize: '1.5rem', flexShrink: 0 }}>
                {contato.nome.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: '800', fontSize: '1rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {contato.nome}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {contato.relacao || 'Sem relação definida'}
                  {contato.prioritario && <span style={{ marginLeft: '8px', fontSize: '0.7rem', background: 'rgba(249,115,22,0.2)', color: 'var(--orange)', padding: '2px 6px', borderRadius: '999px', fontWeight: '700' }}>⭐ Prioritário</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button onClick={() => handleContatoAcao(contato.id, 'convite')} style={{ padding: '8px 12px', borderRadius: '8px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7"/></svg>
                  Convidar
                </button>
                <button onClick={() => handleContatoAcao(contato.id, 'oracao')} style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15.5V21"/><path d="M3 15.5V21"/><path d="M12 2.5V21"/><path d="M8 8H16"/><path d="M8 16H16"/></svg>
                  Orar
                </button>
                <button onClick={() => handleDeleteContato(contato.id)} style={{ padding: '8px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Contact Modal */}
      {showAddContato && (
        <div className="modal-overlay" onClick={() => setShowAddContato(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem' }}>Novo Contato</h3>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '700', fontSize: '0.85rem' }}>Nome *</label>
              <input type="text" value={newNome} onChange={e => setNewNome(e.target.value)} placeholder="Nome completo" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontSize: '1rem' }} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '700', fontSize: '0.85rem' }}>Relação</label>
              <input type="text" value={newRelacao} onChange={e => setNewRelacao(e.target.value)} placeholder="Ex: Irmão, Amigo, Colega, Pastor..." style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontSize: '1rem' }} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', cursor: 'pointer' }}>
              <input type="checkbox" checked={newPrioritario} onChange={e => setNewPrioritario(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: 'var(--orange)' }} />
              <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>Contato Prioritário (aparece primeiro)</span>
            </label>
            {contatoErro && <div style={{ marginBottom: '16px', padding: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', color: '#EF4444', fontSize: '0.85rem' }}>{contatoErro}</div>}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => { setShowAddContato(false); setNewNome(''); setNewRelacao(''); setNewPrioritario(false); setContatoErro(''); }} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(0,0,0,0.05)', color: 'var(--text-primary)', border: '1px solid rgba(148,163,184,0.2)', fontWeight: '800', cursor: 'pointer' }}>
                Cancelar
              </button>
              <button onClick={handleAddContato} disabled={isLoading} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.6 : 1 }}>
                {isLoading ? 'Salvando...' : 'Salvar Contato'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}