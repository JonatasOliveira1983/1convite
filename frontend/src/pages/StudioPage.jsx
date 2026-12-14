import React, { useState, useRef, useEffect } from 'react'
import html2canvas from 'html2canvas'
import { copyTextSafe, saveOrShareImage } from '../utils/mobileActions'

export default function StudioPage({
  activeTab,
  cardCategory,
  setCardCategory,
  cardSelectedText,
  setCardSelectedText,
  cardBg,
  setCardBg,
  cardBgCategory,
  setCardBgCategory,
  cardFormat,
  setCardFormat,
  cardFont,
  setCardFont,
  cardFontSize,
  setCardFontSize,
  cardTextColor,
  setCardTextColor,
  cardTextStyle,
  setCardTextStyle,
  cardOverlay,
  setCardOverlay,
  cardGenerating,
  setCardGenerating,
  cardPreviewRef,
  handleGenerateCard,
  isCapacitor,
  darkMode,
  theme,
  currentConfig,
}) {
  const CARD_FONTS = [
    { label: 'Georgia', value: 'Georgia, serif' },
    { label: 'Playfair Display', value: 'Playfair Display, serif' },
    { label: 'Cormorant', value: 'Cormorant Garamond, serif' },
    { label: 'EB Garamond', value: 'EB Garamond, serif' },
    { label: 'Libre Baskerville', value: 'Libre Baskerville, serif' },
    { label: 'Crimson Text', value: 'Crimson Text, serif' },
    { label: 'Lora', value: 'Lora, serif' },
    { label: 'Merriweather', value: 'Merriweather, serif' },
    { label: 'Cinzel', value: 'Cinzel, serif' },
    { label: 'Dancing Script', value: 'Dancing Script, cursive' },
    { label: 'Satisfy', value: 'Satisfy, cursive' },
    { label: 'Great Vibes', value: 'Great Vibes, cursive' },
    { label: 'Lobster', value: 'Lobster, cursive' },
    { label: 'Pacifico', value: 'Pacifico, cursive' },
    { label: 'Raleway', value: 'Raleway, sans-serif' },
    { label: 'Montserrat', value: 'Montserrat, sans-serif' },
    { label: 'Josefin Sans', value: 'Josefin Sans, sans-serif' },
    { label: 'Quicksand', value: 'Quicksand, sans-serif' },
    { label: 'Nunito', value: 'Nunito, sans-serif' },
    { label: 'Oswald', value: 'Oswald, sans-serif' },
  ]

  const CARD_TEXT_COLORS = [
    { label: 'Branco', value: '#ffffff' },
    { label: 'Creme', value: '#fef9e7' },
    { label: 'Dourado', value: '#FFD700' },
    { label: 'Ouro Rosa', value: '#F4C2C2' },
    { label: 'Azul Claro', value: '#B3D9FF' },
    { label: 'Mint', value: '#B3FFD9' },
    { label: 'Lavanda', value: '#E0B3FF' },
    { label: 'Laranja', value: '#FFB347' },
  ]

  const CARD_FONT_SIZES = [
    { label: 'P', value: 'sm', size: '0.88rem' },
    { label: 'M', value: 'md', size: '1.1rem' },
    { label: 'G', value: 'lg', size: '1.35rem' },
    { label: 'GG', value: 'xl', size: '1.65rem' },
  ]

  const CARD_BG_CATEGORIES = [
    {
      id: 'paisagem', label: 'Paisagem',
      items: [
        { url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', label: 'Montanha' },
        { url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', label: 'Vale Verde' },
        { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80', label: 'Cume' },
        { url: 'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=800&q=80', label: 'Lago' },
        { url: 'https://images.unsplash.com/photo-1476673160081-cf065607f449?w=800&q=80', label: 'Trigo' },
        { url: 'https://images.unsplash.com/photo-1490750967868-88df5691cc5e?w=800&q=80', label: 'Flores' },
        { url: 'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?w=800&q=80', label: 'Floresta' },
        { url: 'https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=800&q=80', label: 'Oceano' },
        { url: 'https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?w=800&q=80', label: 'Luz na Mata' },
        { url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&q=80', label: 'Colinas' },
        { url: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800&q=80', label: 'Praia' },
        { url: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80', label: 'Cachoeira' },
      ]
    },
    {
      id: 'universo', label: 'Universo',
      items: [
        { url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&q=80', label: 'Galáxia' },
        { url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800&q=80', label: 'Nebulosa' },
        { url: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=800&q=80', label: 'Lua' },
        { url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=800&q=80', label: 'Estrelas' },
        { url: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=800&q=80', label: 'Via Láctea' },
        { url: 'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?w=800&q=80', label: 'Cosmos' },
        { url: 'https://images.unsplash.com/photo-1537420327992-d6e192287183?w=800&q=80', label: 'Aurora Boreal' },
        { url: 'https://images.unsplash.com/photo-1605106702734-205df224ecce?w=800&q=80', label: 'Espaço Azul' },
      ]
    },
    {
      id: 'solar', label: 'Sol',
      items: [
        { url: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=800&q=80', label: 'Nascer' },
        { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', label: 'Aurora' },
        { url: 'https://images.unsplash.com/photo-1472120435266-53107fd0c44a?w=800&q=80', label: 'Pôr do Sol' },
        { url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&q=80', label: 'Horizonte' },
        { url: 'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=800&q=80', label: 'Dourado' },
        { url: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=800&q=80', label: 'Raios de Sol' },
        { url: 'https://images.unsplash.com/photo-1498429152472-9a433d9ddf3b?w=800&q=80', label: 'Crepúsculo' },
        { url: 'https://images.unsplash.com/photo-1504805572947-34fad45aed93?w=800&q=80', label: 'Manhã' },
      ]
    },
    {
      id: 'cachorro', label: 'Cachorro',
      items: [
        { url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80', label: 'Golden' },
        { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80', label: 'Fofo' },
        { url: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?w=800&q=80', label: 'Filhote' },
        { url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80', label: 'Correndo' },
        { url: 'https://images.unsplash.com/photo-1593134257782-e89567b7718a?w=800&q=80', label: 'Labrador' },
        { url: 'https://images.unsplash.com/photo-1560743641-3914f2c45636?w=800&q=80', label: 'Sorrindo' },
      ]
    },
    {
      id: 'gato', label: 'Gato',
      items: [
        { url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80', label: 'Olhos' },
        { url: 'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?w=800&q=80', label: 'Fofo' },
        { url: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=800&q=80', label: 'Sentado' },
        { url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&q=80', label: 'Curioso' },
        { url: 'https://images.unsplash.com/photo-1518791841217-8f162f1912da?w=800&q=80', label: 'Listrado' },
        { url: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800&q=80', label: 'Filhote' },
      ]
    },
    {
      id: 'passaro', label: 'Pássaro',
      items: [
        { url: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800&q=80', label: 'Bando' },
        { url: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800&q=80', label: 'Colorido' },
        { url: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=800&q=80', label: 'No Galho' },
        { url: 'https://images.unsplash.com/photo-1551085254-e96b210db58a?w=800&q=80', label: 'Águia' },
        { url: 'https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80', label: 'Papagaio' },
        { url: 'https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?w=800&q=80', label: 'Beija-flor' },
      ]
    },
  ]

  const CARD_PHRASES = {
    bomdia: [
      { text: 'Que este novo dia seja cheio da paz que só Deus pode dar.', ref: 'Salmos 118:24' },
      { text: 'Cada manhã são renovadas as Suas misericórdias. Grande é a Tua fidelidade.', ref: 'Lamentações 3:23' },
      { text: 'Desperta, ó minha alma! O Senhor abriu mais um dia para que você floresça.', ref: null },
      { text: 'Bom dia! Que hoje você experimente o amor de Deus em cada detalhe.', ref: null },
      { text: 'Antes que o mundo te fale, deixe Deus falar primeiro. Bom dia!', ref: null },
    ],
    boatarde: [
      { text: 'No meio do dia, lembre-se: Deus cuida de você com cuidado e ternura.', ref: 'Mateus 6:26' },
      { text: 'Boa tarde! Que o seu descanso de hoje seja tão produtivo quanto o seu trabalho.', ref: null },
      { text: 'A metade do dia passou. Que a segunda parte seja guiada por Ele.', ref: null },
      { text: 'Seja forte e corajoso! O Senhor, seu Deus, está com você por onde quer que você vá.', ref: 'Josué 1:9' },
      { text: 'Boa tarde! Um sorriso pode ser o seu maior testemunho hoje.', ref: null },
    ],
    boanoite: [
      { text: 'Que o Senhor te guarde em teu repouso e que Seus anjos velem sobre você.', ref: 'Salmos 91:11' },
      { text: 'Em paz deitarei e logo dormirei, pois só Tu, Senhor, me fazes habitar em segurança.', ref: 'Salmos 4:8' },
      { text: 'Boa noite! Entregue ao Senhor o que ficou por fazer. Ele é fiel.', ref: null },
      { text: 'Descanse. Amanhã é uma nova chance de recomeçar com Deus.', ref: null },
      { text: 'Feche os olhos em paz. O mesmo Deus que cuidou hoje, cuidará amanhã.', ref: null },
    ],
    versiculo: [
      { text: 'Ninguém tem maior amor do que este: de dar alguém a própria vida pelos seus amigos.', ref: 'João 15:13' },
      { text: 'Não andeis ansiosos por coisa alguma, mas em tudo pela oração fazei os vossos pedidos.', ref: 'Filipenses 4:6' },
      { text: 'Tudo posso naquele que me fortalece.', ref: 'Filipenses 4:13' },
      { text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito.', ref: 'João 3:16' },
      { text: 'O Senhor é o meu pastor e nada me faltará.', ref: 'Salmos 23:1' },
      { text: 'Eu sou o caminho, a verdade e a vida; ninguém vem ao Pai senão por mim.', ref: 'João 14:6' },
    ],
    convite: [
      { text: 'Você tem um convite para fazer parte de algo maior. 1 convite pode mudar uma vida.', ref: 'Mateus 24:14' },
      { text: 'Compartilhe a boa notícia! O Evangelho foi feito para ser levado a todos.', ref: 'Marcos 16:15' },
      { text: 'Quem salva uma alma, salva o mundo. Faça o seu 1Convite hoje.', ref: null },
      { text: 'Seja o instrumento de Deus nas mãos de alguém que precisa de esperança.', ref: null },
      { text: 'Uma boa palavra no momento certo pode mudar uma eternidade.', ref: 'Provérbios 15:23' },
    ],
  }

  const triggerDownload = (blob) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `1convite-card-${Date.now()}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (activeTab !== 'criar-card') return null

  const currentBgCategory = CARD_BG_CATEGORIES.find(c => c.id === cardBgCategory) || CARD_BG_CATEGORIES[0]
  const currentPhrase = CARD_PHRASES[cardCategory]?.[0] || { text: '', ref: null }

  return (
    <div className="studio-page" style={{ padding: '16px', paddingBottom: '100px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
          🎨 Studio de Cards
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>
          Crie cards bonitos para compartilhar a Palavra
        </p>
      </div>

      {/* Preview */}
      <div style={{ marginBottom: '16px' }}>
        <div ref={cardPreviewRef} style={{ 
          width: '100%', aspectRatio: cardFormat === 'square' ? '1/1' : '9/16', 
          borderRadius: '16px', overflow: 'hidden', position: 'relative',
          backgroundImage: `url(${CARD_BG_CATEGORIES[cardBg].items[cardBg].url})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
        }}>
          <div style={{ 
            position: 'absolute', inset: 0, 
            background: `rgba(0,0,0,${cardOverlay})`,
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
            padding: '40px 24px', textAlign: 'center'
          }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <p style={{ 
                fontFamily: cardFont, 
                fontSize: cardFormat === 'square' ? '1.4rem' : '1.2rem', 
                lineHeight: '1.6', 
                color: cardTextColor, 
                fontStyle: cardTextStyle,
                fontWeight: '500',
                margin: 0,
                textShadow: '0 2px 8px rgba(0,0,0,0.5)'
              }}>
                {cardSelectedText || currentPhrase.text}
              </p>
              {currentPhrase.ref && (
                <p style={{ 
                  marginTop: '16px', 
                  fontSize: '0.85rem', 
                  color: cardTextColor, 
                  fontStyle: 'italic',
                  opacity: 0.9,
                  textShadow: '0 1px 4px rgba(0,0,0,0.5)'
                }}>
                  — {currentPhrase.ref}
                </p>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', opacity: 0.9 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span style={{ color: cardTextColor, fontSize: '0.8rem', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>1Convite</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: '16px', padding: '16px', marginBottom: '16px' }}>
        {/* Category */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Categoria</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {Object.keys(CARD_PHRASES).map(cat => (
              <button key={cat} onClick={() => setCardCategory(cat)} style={{ padding: '8px 14px', borderRadius: '999px', border: 'none', background: cardCategory === cat ? 'var(--orange)' : 'rgba(0,0,0,0.05)', color: cardCategory === cat ? '#fff' : 'var(--text-primary)', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'capitalize' }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Format */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Formato</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setCardFormat('square')} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: cardFormat === 'square' ? 'var(--orange)' : 'rgba(0,0,0,0.05)', color: cardFormat === 'square' ? '#fff' : 'var(--text-primary)', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
              Quadrado (1:1)
            </button>
            <button onClick={() => setCardFormat('story')} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: cardFormat === 'story' ? 'var(--orange)' : 'rgba(0,0,0,0.05)', color: cardFormat === 'story' ? '#fff' : 'var(--text-primary)', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="3" width="14" height="18" rx="2"/></svg>
              Story (9:16)
            </button>
          </div>
        </div>

        {/* Background Category */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Categoria de Fundo</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {CARD_BG_CATEGORIES.map(cat => (
              <button key={cat.id} onClick={() => setCardBgCategory(cat.id)} style={{ padding: '8px 14px', borderRadius: '999px', border: 'none', background: cardBgCategory === cat.id ? 'var(--orange)' : 'rgba(0,0,0,0.05)', color: cardBgCategory === cat.id ? '#fff' : 'var(--text-primary)', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Background Images */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Imagem de Fundo</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '8px' }}>
            {currentBgCategory.items.map((bg, idx) => (
              <button key={idx} onClick={() => setCardBg(idx)} style={{ aspectRatio: '1', borderRadius: '10px', border: cardBg === idx ? '3px solid var(--orange)' : '1px solid rgba(148,163,184,0.2)', backgroundImage: `url(${bg.url})`, backgroundSize: 'cover', backgroundPosition: 'center', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}>
                <span style={{ position: 'absolute', bottom: '4px', right: '4px', fontSize: '0.65rem', background: 'rgba(0,0,0,0.7)', color: '#fff', padding: '2px 6px', borderRadius: '4px' }}>{bg.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Text Customization */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Texto do Card</label>
          <textarea value={cardSelectedText} onChange={e => setCardSelectedText(e.target.value)} placeholder="Digite sua mensagem..." style={{ width: '100%', minHeight: '80px', padding: '12px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontSize: '1rem', fontFamily: 'inherit', resize: 'vertical' }} />
        </div>

        {/* Font */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Fonte</label>
          <select value={cardFont} onChange={e => setCardFont(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(0,0,0,0.03)', color: 'var(--text-primary)', fontSize: '1rem' }}>
            {CARD_FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>

        {/* Font Size */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Tamanho da Fonte</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {CARD_FONT_SIZES.map(s => (
              <button key={s.value} onClick={() => setCardFontSize(s.value)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: cardFontSize === s.value ? 'var(--orange)' : 'rgba(0,0,0,0.05)', color: cardFontSize === s.value ? '#fff' : 'var(--text-primary)', fontWeight: '800', cursor: 'pointer' }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Text Color */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Cor do Texto</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {CARD_TEXT_COLORS.map(c => (
              <button key={c.value} onClick={() => setCardTextColor(c.value)} style={{ width: '44px', height: '44px', borderRadius: '50%', border: cardTextColor === c.value ? '3px solid var(--orange)' : '2px solid rgba(148,163,184,0.2)', background: c.value, cursor: 'pointer' }} />
            ))}
          </div>
        </div>

        {/* Text Style */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Estilo do Texto</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['normal', 'italic', 'oblique'].map(s => (
              <button key={s} onClick={() => setCardTextStyle(s)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: cardTextStyle === s ? 'var(--orange)' : 'rgba(0,0,0,0.05)', color: cardTextStyle === s ? '#fff' : 'var(--text-primary)', fontWeight: '800', cursor: 'pointer', fontStyle: s === 'normal' ? 'normal' : 'italic' }}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Overlay */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', fontSize: '0.85rem' }}>Escurecimento do Fundo</label>
          <input type="range" min="0" max="1" step="0.05" value={cardOverlay} onChange={e => setCardOverlay(parseFloat(e.target.value))} style={{ width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            <span>Claro (0)</span>
            <span>Escuro (1)</span>
          </div>
        </div>

        {/* Generate Buttons */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <button onClick={() => handleGenerateCard('download')} disabled={cardGenerating} style={{ flex: 1, padding: '14px', borderRadius: '12px', background: 'var(--orange)', color: '#fff', border: 'none', fontWeight: '800', cursor: cardGenerating ? 'not-allowed' : 'pointer', opacity: cardGenerating ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/></svg>
            {cardGenerating ? 'Gerando...' : 'Baixar PNG'}
          </button>
          <button onClick={() => handleGenerateCard('share')} disabled={cardGenerating} style={{ flex: 1, padding: '14px', borderRadius: '12px', background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)', fontWeight: '800', cursor: cardGenerating ? 'not-allowed' : 'pointer', opacity: cardGenerating ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            Compartilhar
          </button>
        </div>
      </div>
    </div>
  )
}