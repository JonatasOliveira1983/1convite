// ═════════════════════════════════════════════════════════════════
// 1CONVITE — BANCO DE IMAGENS LUMINOSAS (PEXELS + ILUSTRAÇÕES)
// 100% hospedado em frontend/public/card-backgrounds/ (zero CORS,
// carregamento instantâneo, imagens claras, vivas e inspiradoras)
// ═════════════════════════════════════════════════════════════════

export const CARD_BG_CATEGORIES = [
  { id: 'todos', label: 'Todos (53)' },
  { id: 'ilustracoes', label: 'Ilustrações' },
  { id: 'natureza', label: 'Amanhecer & Natureza' },
  { id: 'cafe', label: 'Café & Mesa' },
  { id: 'comunhao', label: 'Família & Amigos' },
  { id: 'fe', label: 'Palavra & Caminho' },
  { id: 'estudio', label: 'Estúdio' },
];

export const CARD_BACKGROUNDS_LIBRARY = [
  // ── ILUSTRAÇÕES & DESENHOS AUTORAIS (6) ──
  {
    id: 'ilust_amanhecer',
    label: 'Amanhecer Aquarela',
    category: 'ilustracoes',
    type: 'image',
    url: '/card-backgrounds/ilustracao-amanhecer.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'ilust_biblia_sol',
    label: 'Bíblia & Sol Matinal',
    category: 'ilustracoes',
    type: 'image',
    url: '/card-backgrounds/ilustracao-biblia-sol.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'ilust_campo_esperanca',
    label: 'Campo de Esperança',
    category: 'ilustracoes',
    type: 'image',
    url: '/card-backgrounds/ilustracao-campo-esperanca.jpg',
    accent: '#FBBF24',
  },
  {
    id: 'ilust_cafe_paz',
    label: 'Café & Luz Matinal',
    category: 'ilustracoes',
    type: 'image',
    url: '/card-backgrounds/ilustracao-cafe-paz.jpg',
    accent: '#F97316',
  },
  {
    id: 'ilust_oliveira_luz',
    label: 'Oliveira & Paz',
    category: 'ilustracoes',
    type: 'image',
    url: '/card-backgrounds/ilustracao-oliveira-luz.jpg',
    accent: '#34D399',
  },
  {
    id: 'ilust_caminho_estrelas',
    label: 'Caminho de Estrelas',
    category: 'ilustracoes',
    type: 'image',
    url: '/card-backgrounds/ilustracao-caminho-estrelas.jpg',
    accent: '#FBBF24',
  },

  // ── AMANHECER & NATUREZA VIVA — PEXELS (8) ──
  {
    id: 'px_amanhecer_montanhas',
    label: 'Amanhecer nas Montanhas',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-amanhecer-montanhas.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'px_nascer_sol_mar',
    label: 'Nascer do Sol no Mar',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-nascer-sol-mar.jpg',
    accent: '#FB923C',
  },
  {
    id: 'px_campo_luz',
    label: 'Campo Iluminado',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-campo-luz.jpg',
    accent: '#FBBF24',
  },
  {
    id: 'px_lago_paz',
    label: 'Lago de Paz',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-lago-paz.jpg',
    accent: '#38BDF8',
  },
  {
    id: 'px_flores_manha',
    label: 'Flores da Manhã',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-flores-manha.jpg',
    accent: '#F472B6',
  },
  {
    id: 'px_raios_floresta',
    label: 'Raios de Luz na Mata',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-raios-floresta.jpg',
    accent: '#34D399',
  },
  {
    id: 'px_nuvens_sol',
    label: 'Céu Aberto & Luz',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-nuvens-sol.jpg',
    accent: '#60A5FA',
  },
  {
    id: 'px_ceu_dourado',
    label: 'Céu Dourado',
    category: 'natureza',
    type: 'image',
    url: '/card-backgrounds/pexels-ceu-dourado.jpg',
    accent: '#F59E0B',
  },
  { id: 'px_praia_calma', label: 'Praia Serena', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-praia-calma.jpg', accent: '#38BDF8' },
  { id: 'px_jardim_flores', label: 'Jardim Florido', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-jardim-flores.jpg', accent: '#F472B6' },
  { id: 'px_girassol_sol', label: 'Girassol ao Sol', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-girassol-sol.jpg', accent: '#FACC15' },
  { id: 'px_cachoeira_luz', label: 'Cachoeira & Vida', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-cachoeira-luz.jpg', accent: '#34D399' },
  { id: 'px_montanha_neve', label: 'Cume & Clareza', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-montanha-neve.jpg', accent: '#93C5FD' },
  { id: 'px_horizonte_mar', label: 'Horizonte no Mar', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-horizonte-mar.jpg', accent: '#38BDF8' },
  { id: 'px_campo_trigo', label: 'Colheita & Luz', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-campo-trigo.jpg', accent: '#F59E0B' },
  { id: 'px_ceu_rosa', label: 'Alvorada Suave', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-ceu-rosa.jpg', accent: '#F472B6' },
  { id: 'px_por_do_sol_rio', label: 'Pôr do Sol no Rio', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-por-do-sol-rio.jpg', accent: '#FB923C' },
  { id: 'px_folhas_luz', label: 'Folhas ao Sol', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-folhas-luz.jpg', accent: '#22C55E' },
  { id: 'px_agua_cristalina', label: 'Águas Tranquilas', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-agua-cristalina.jpg', accent: '#22D3EE' },
  { id: 'px_amanhecer_nuvens', label: 'Nuvens de Manhã', category: 'natureza', type: 'image', url: '/card-backgrounds/pexels-amanhecer-nuvens.jpg', accent: '#FBBF24' },

  // ── CAFÉ & MESA DE COMUNHÃO — PEXELS (4) ──
  {
    id: 'px_cafe_manha',
    label: 'Café da Manhã',
    category: 'cafe',
    type: 'image',
    url: '/card-backgrounds/pexels-cafe-manha.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'px_cafe_janela',
    label: 'Café & Conversa',
    category: 'cafe',
    type: 'image',
    url: '/card-backgrounds/pexels-cafe-janela.jpg',
    accent: '#F97316',
  },
  {
    id: 'px_mesa_cafe',
    label: 'Mesa de Comunhão',
    category: 'cafe',
    type: 'image',
    url: '/card-backgrounds/pexels-mesa-cafe.jpg',
    accent: '#FB923C',
  },
  {
    id: 'px_cafe_livro',
    label: 'Café & Devocional',
    category: 'cafe',
    type: 'image',
    url: '/card-backgrounds/pexels-cafe-livro.jpg',
    accent: '#FBBF24',
  },
  { id: 'px_cafe_espuma', label: 'Café Cremoso', category: 'cafe', type: 'image', url: '/card-backgrounds/pexels-cafe-espuma.jpg', accent: '#F59E0B' },
  { id: 'px_cafe_xicara_branca', label: 'Xícara da Manhã', category: 'cafe', type: 'image', url: '/card-backgrounds/pexels-cafe-xicara-branca.jpg', accent: '#FB923C' },
  { id: 'px_cafe_amigos', label: 'Café com Amigos', category: 'cafe', type: 'image', url: '/card-backgrounds/pexels-cafe-amigos.jpg', accent: '#F97316' },
  { id: 'px_mesa_pao_cafe', label: 'Mesa & Pão', category: 'cafe', type: 'image', url: '/card-backgrounds/pexels-mesa-pao-cafe.jpg', accent: '#F59E0B' },
  { id: 'px_cafe_flores', label: 'Café & Flores', category: 'cafe', type: 'image', url: '/card-backgrounds/pexels-cafe-flores.jpg', accent: '#F472B6' },
  { id: 'px_cha_manha', label: 'Chá & Pausa', category: 'cafe', type: 'image', url: '/card-backgrounds/pexels-cha-manha.jpg', accent: '#34D399' },

  // ── FAMÍLIA & AMIGOS — PEXELS (3) ──
  { id: 'px_familia_praia', label: 'Família & Alegria', category: 'comunhao', type: 'image', url: '/card-backgrounds/pexels-familia-praia.jpg', accent: '#F59E0B' },
  { id: 'px_amigos_por_sol', label: 'Amigos & Comunhão', category: 'comunhao', type: 'image', url: '/card-backgrounds/pexels-amigos-por-sol.jpg', accent: '#FB923C' },
  { id: 'px_maos_unidas', label: 'União & Aliança', category: 'comunhao', type: 'image', url: '/card-backgrounds/pexels-maos-unidas.jpg', accent: '#F97316' },

  // ── PALAVRA & CAMINHO — PEXELS (2) ──
  {
    id: 'px_biblia_luz',
    label: 'Leitura & Luz',
    category: 'fe',
    type: 'image',
    url: '/card-backgrounds/pexels-biblia-luz.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'px_caminho_luz',
    label: 'Caminho de Esperança',
    category: 'fe',
    type: 'image',
    url: '/card-backgrounds/pexels-caminho-luz.jpg',
    accent: '#F97316',
  },
  { id: 'px_biblia_aberta_sol', label: 'Escrituras ao Sol', category: 'fe', type: 'image', url: '/card-backgrounds/pexels-biblia-aberta-sol.jpg', accent: '#F59E0B' },
  { id: 'px_caderno_manha', label: 'Diário & Oração', category: 'fe', type: 'image', url: '/card-backgrounds/pexels-caderno-manha.jpg', accent: '#FBBF24' },
  { id: 'px_vela_paz', label: 'Luz & Paz', category: 'fe', type: 'image', url: '/card-backgrounds/pexels-vela-paz.jpg', accent: '#F59E0B' },
  { id: 'px_ponte_natureza', label: 'Ponte & Travessia', category: 'fe', type: 'image', url: '/card-backgrounds/pexels-ponte-natureza.jpg', accent: '#34D399' },
  { id: 'px_estrada_horizonte', label: 'Estrada & Propósito', category: 'fe', type: 'image', url: '/card-backgrounds/pexels-estrada-horizonte.jpg', accent: '#FB923C' },
  { id: 'px_luz_janela', label: 'Luz na Janela', category: 'fe', type: 'image', url: '/card-backgrounds/pexels-luz-janela.jpg', accent: '#FDE68A' },

  // ── ESTÚDIO LUMINOSO & NOBRE (6) ──
  {
    id: 'est_alvorada',
    label: 'Alvorada Dourada',
    category: 'estudio',
    type: 'gradient',
    colors: ['#B45309', '#451A03'],
    css: 'linear-gradient(145deg, #D97706 0%, #92400E 52%, #451A03 100%)',
    accent: '#FDE68A',
  },
  {
    id: 'est_esmeralda',
    label: 'Esmeralda Viva',
    category: 'estudio',
    type: 'gradient',
    colors: ['#047857', '#064E3B'],
    css: 'linear-gradient(145deg, #059669 0%, #047857 52%, #064E3B 100%)',
    accent: '#A7F3D0',
  },
  {
    id: 'est_oceano',
    label: 'Azul Horizonte',
    category: 'estudio',
    type: 'gradient',
    colors: ['#1D4ED8', '#1E3A8A'],
    css: 'linear-gradient(145deg, #2563EB 0%, #1D4ED8 52%, #1E3A8A 100%)',
    accent: '#BFDBFE',
  },
  {
    id: 'est_terracota',
    label: 'Terracota Quente',
    category: 'estudio',
    type: 'gradient',
    colors: ['#C2410C', '#7C2D12'],
    css: 'linear-gradient(145deg, #EA580C 0%, #C2410C 52%, #7C2D12 100%)',
    accent: '#FED7AA',
  },
  {
    id: 'est_ametista',
    label: 'Ametista Real',
    category: 'estudio',
    type: 'gradient',
    colors: ['#6D28D9', '#3B0764'],
    css: 'linear-gradient(145deg, #7C3AED 0%, #5B21B6 52%, #3B0764 100%)',
    accent: '#DDD6FE',
  },
  {
    id: 'est_vinho',
    label: 'Vinho Nobre',
    category: 'estudio',
    type: 'gradient',
    colors: ['#9F1239', '#4C0519'],
    css: 'linear-gradient(145deg, #BE123C 0%, #881337 52%, #4C0519 100%)',
    accent: '#FECDD3',
  },
];

export const CARD_FONT_PRESETS = [
  { id: 'serif', label: 'Clássica', canvasFont: 'Georgia, "Playfair Display", serif', cssFont: 'Georgia, "Playfair Display", serif', italic: true },
  { id: 'sans', label: 'Moderna', canvasFont: '"Outfit", "Inter", sans-serif', cssFont: '"Outfit", "Inter", sans-serif', italic: false },
  { id: 'editorial', label: 'Editorial', canvasFont: '"Times New Roman", Georgia, serif', cssFont: '"Times New Roman", Georgia, serif', italic: false },
];

export const CARD_STYLE_PRESETS = [
  { id: 'glass', label: 'Vidro Elegante' },
  { id: 'clean', label: 'Limpo & Direto' },
  { id: 'editorial', label: 'Moldura Dourada' },
];

export const CARD_TEXT_COLORS = [
  { id: 'white', label: 'Branco Puro', color: '#FFFFFF', accent: '#FDBA74' },
  { id: 'cream', label: 'Creme Quente', color: '#FEF3C7', accent: '#F59E0B' },
  { id: 'gold', label: 'Dourado Suave', color: '#FDE68A', accent: '#F97316' },
  { id: 'mint', label: 'Luz Serena', color: '#ECFDF5', accent: '#6EE7B7' },
];

/**
 * Gera os 3 modelos prontos do dia focados na IDEIA/PENSAMENTO da meditação,
 * com troca automática de fundos luminosos todos os dias e chamada para ouvir.
 */
export function getDailyReadyTemplates(dayNumber, meditation, sintese) {
  const safeDay = Math.max(1, Number(dayNumber) || 1);
  const brightPool = CARD_BACKGROUNDS_LIBRARY.filter((b) => b.type === 'image');
  const poolLen = brightPool.length;

  const pickBg = (offset) => brightPool[(safeDay * 3 + offset) % poolLen] || CARD_BACKGROUNDS_LIBRARY[0];

  const sinteseText = String(sintese?.sintese || meditation?.title || 'Deus tem uma palavra de força e paz para o seu dia hoje.').trim();
  const aplicacaoText = String(sintese?.aplicacao || '').trim();
  const cleanVerse = String(meditation?.verse || 'O Senhor é o meu pastor; nada me faltará.').replace(/\s+/g, ' ').trim();
  const shortVerse = cleanVerse.length > 165 ? `${cleanVerse.slice(0, 162)}...` : cleanVerse;
  const titleText = String(meditation?.title || 'Reflexão Diária').trim();

  return [
    {
      id: 'pensamento',
      badge: 'Modelo 1 • Ideia do Dia',
      title: 'Pensamento Forte',
      tag: 'PENSAMENTO DO DIA',
      text: sinteseText,
      ref: `${titleText} • Toque no link e ouça (2 min)`,
      bg: pickBg(0),
      cardStyle: 'glass',
      fontPreset: 'sans',
    },
    {
      id: 'convite',
      badge: 'Modelo 2 • Para o Próximo',
      title: 'Convite Especial',
      tag: '1CONVITE PARA VOCÊ',
      text: aplicacaoText
        ? `Lembrei de você hoje! ${sinteseText} Que tal a gente conversar ou tomar um café essa semana?`
        : `Lembrei de você hoje! “${sinteseText}” Queria saber como você está — ouça essa reflexão de 2 minutos!`,
      ref: 'Toque no link para ouvir a reflexão de hoje',
      bg: pickBg(7),
      cardStyle: 'editorial',
      fontPreset: 'serif',
    },
    {
      id: 'palavra',
      badge: 'Modelo 3 • Palavra & Oração',
      title: 'Versículo & Bênção',
      tag: 'PALAVRA DE HOJE',
      text: shortVerse,
      ref: `${meditation?.verseRef || '1Convite'} • Ouça a oração completa no link`,
      bg: pickBg(13),
      cardStyle: 'clean',
      fontPreset: 'serif',
    },
  ];
}
