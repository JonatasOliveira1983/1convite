import React, { useState, useEffect } from 'react'
import { LOJINHA_ITEMS, COUNSELORS, ChaminhaCoin, ChaminhaVideo } from '../hooks/useGamificacao'

export default function LojinhaPage({
  activeTab,
  userCoins,
  setUserCoins,
  unlockedItems,
  setUnlockedItems,
  unlockedCounselors,
  setUnlockedCounselors,
  handleEarnCoins,
  showReward,
  isItemUnlocked,
  isCounselorUnlocked,
  unlockItem,
  unlockCounselor,
  spendCoins,
  darkMode,
  theme,
  currentConfig,
}) {
  const [lojinhaTab, setLojinhaTab] = useState('itens') // 'itens' | 'mentores'

  if (activeTab !== 'lojinha') return null

  const isItemUnlockedLocal = (itemId) => unlockedItems.includes(itemId)
  const isCounselorUnlockedLocal = (counselorId) => unlockedCounselors.includes(counselorId)

  return (
    <div className="lojinha-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
          🏪 Lojinha do Reino
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>
          Gaste suas Chaminhas com sabedoria
        </p>
      </div>

      {/* Chaminha Balance */}
      <div style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.15) 0%, rgba(249,115,22,0.05) 100%)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '16px', padding: '20px', marginBottom: '16px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '8px' }}>
          <ChaminhaVideo size={48} />
          <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--orange)' }}>{userCoins}</span>
        </div>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Chaminhas disponíveis</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
        {['itens', 'mentores'].map(tab => (
          <button
            key={tab}
            onClick={() => setLojinhaTab(tab)}
            style={{
              flex: 1, padding: '12px', borderRadius: '12px',
              background: lojinhaTab === tab ? 'var(--orange)' : 'rgba(0,0,0,0.05)',
              color: lojinhaTab === tab ? '#fff' : 'var(--text-primary)',
              border: '1px solid', borderColor: lojinhaTab === tab ? 'var(--orange)' : 'rgba(148,163,184,0.2)',
              fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
            }}
          >
            {tab === 'itens' ? (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>
                Itens & Fundos
              </>
            ) : (
              <>
                <ChaminhaFixo size={18} />
                Mentores
              </>
            )}
          </button>
        ))}
      </div>

      {/* ITENS TAB */}
      {lojinhaTab === 'itens' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
            {LOJINHA_ITEMS.map(item => {
              const isUnlocked = isItemUnlockedLocal(item.id)
              const canAfford = userCoins >= item.price
              return (
                <div key={item.id} style={{ 
                  background: isUnlocked ? 'rgba(16,185,129,0.1)' : (canAfford ? 'rgba(249,115,22,0.1)' : 'rgba(0,0,0,0.03)'), 
                  border: isUnlocked ? '2px solid #10B981' : (canAfford ? '1px solid rgba(249,115,22,0.3)' : '1px solid rgba(148,163,184,0.1)'), 
                  borderRadius: '16px', padding: '16px', cursor: isUnlocked || canAfford ? 'pointer' : 'not-allowed',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
                  transition: 'all 0.2s'
                }}>
                  <div style={{ fontSize: '2.5rem' }}>{item.icon}</div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: '800', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      {item.desc}
                    </div>
                    {isUnlocked ? (
                      <div style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: '700' }}>✓ Adquirido</div>
                    ) : canAfford ? (
                      <button onClick={() => { spendCoins(item.price); unlockItem(item.id); showReward(item.price, 'Item Desbloqueado!', `${item.name} foi adicionado à sua coleção!`); }} style={{ padding: '8px 16px', borderRadius: '999px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <ChaminhaCoin size={14} /> {item.price}
                      </button>
                    ) : (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <ChaminhaCoin size={14} /> {item.price} <span style={{ color: '#EF4444' }}>Indisponível</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* MENTORES TAB */}
      {lojinhaTab === 'mentores' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
            {COUNSELORS.map(mentor => {
              const isUnlocked = isCounselorUnlockedLocal(mentor.id)
              return (
                <div key={mentor.id} style={{ 
                  background: isUnlocked ? 'rgba(16,185,129,0.1)' : 'rgba(0,0,0,0.03)', 
                  border: isUnlocked ? '2px solid #10B981' : '1px solid rgba(148,163,184,0.1)', 
                  borderRadius: '16px', padding: '16px', cursor: isUnlocked || (userCoins >= mentor.price) ? 'pointer' : 'not-allowed',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
                  transition: 'all 0.2s'
                }}>
                  <ChaminhaVideo size={60} />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {mentor.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      {mentor.title}
                    </div>
                    {isUnlocked ? (
                      <div style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: '700' }}>✓ Desbloqueado</div>
                    ) : userCoins >= mentor.price ? (
                      <button onClick={() => { spendCoins(mentor.price); unlockCounselor(mentor.id); showReward(0, 'Mentor Desbloqueado!', `${mentor.name} agora está disponível para conversar!`); }} style={{ padding: '8px 16px', borderRadius: '999px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <ChaminhaCoin size={14} /> {mentor.price}
                      </button>
                    ) : (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <ChaminhaCoin size={14} /> {mentor.price} <span style={{ color: '#EF4444' }}>Indisponível</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}