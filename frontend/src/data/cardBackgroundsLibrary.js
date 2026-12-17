// ═════════════════════════════════════════════════════════════════
// 1CONVITE — ACERVO PRÓPRIO DE FUNDOS (FOTOS, ILUSTRAÇÕES & ESTÚDIO)
// 100% hospedado localmente em frontend/public/ (zero CORS, offline-ready)
// ═════════════════════════════════════════════════════════════════

export const CARD_BG_CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'ilustracoes', label: 'Ilustrações' },
  { id: 'natureza', label: 'Natureza & Luz' },
  { id: 'cafe', label: 'Café & Comunhão' },
  { id: 'fe', label: 'Bíblia & Oração' },
  { id: 'estudio', label: 'Estúdio Minimal' },
];

export const CARD_BACKGROUNDS_LIBRARY = [
  // ── ILUSTRAÇÕES & DESENHOS AUTORAIS ──
  {
    id: 'ilust_amanhecer',
    label: 'Amanhecer Aquarela',
    category: 'ilustracoes',
    type: 'image',
    url: '/card-backgrounds/ilustracao-amanhecer.jpg',
    accent: '#F59E0B',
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
  {
    id: 'ilust_meditacao',
    label: 'Arte Meditativa',
    category: 'ilustracoes',
    type: 'image',
    url: '/meditation_illustration.jpg',
    accent: '#F97316',
  },

  // ── NATUREZA & LUZ ──
  {
    id: 'nat_montanhas',
    label: 'Montanhas & Alvorada',
    category: 'natureza',
    type: 'image',
    url: '/assets/feed/hero_mountains.jpg',
    accent: '#F97316',
  },
  {
    id: 'nat_pordosol',
    label: 'Pôr do Sol Dourado',
    category: 'natureza',
    type: 'image',
    url: '/assets/auth/login_sunset_bg.jpg',
    accent: '#FB923C',
  },
  {
    id: 'nat_alvorada_cel',
    label: 'Alvorada do Reino',
    category: 'natureza',
    type: 'image',
    url: '/wallpapers/1convite-celular-alvorada.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'nat_trilha',
    label: 'Horizonte de Esperança',
    category: 'natureza',
    type: 'image',
    url: '/landing-cards/trilha-reino.jpg',
    accent: '#38BDF8',
  },
  {
    id: 'nat_templo_cume',
    label: 'Cume & Renovação',
    category: 'natureza',
    type: 'image',
    url: '/assets/feed/treino_templo.jpg',
    accent: '#22C55E',
  },

  // ── CAFÉ & COMUNHÃO ──
  {
    id: 'cafe_xicara',
    label: 'Xícara Artesanal',
    category: 'cafe',
    type: 'image',
    url: '/assets/feed/cafe_xicara.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'cafe_conversa',
    label: 'Café & Comunhão',
    category: 'cafe',
    type: 'image',
    url: '/assets/feed/cafe_conversa.jpg',
    accent: '#F97316',
  },
  {
    id: 'cafe_studio',
    label: 'Mesa de Encontro',
    category: 'cafe',
    type: 'image',
    url: '/landing-cards/studio-cards.jpg',
    accent: '#FB923C',
  },
  {
    id: 'cafe_saude',
    label: 'Manhã de Bem-Estar',
    category: 'cafe',
    type: 'image',
    url: '/assets/feed/templo_saude.jpg',
    accent: '#34D399',
  },

  // ── BÍBLIA & ORAÇÃO ──
  {
    id: 'fe_biblia',
    label: 'Bíblia & Luz Sagrada',
    category: 'fe',
    type: 'image',
    url: '/assets/feed/palavra_biblia.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'fe_oracao_365',
    label: 'Momento de Oração',
    category: 'fe',
    type: 'image',
    url: '/landing-cards/oracao-365.jpg',
    accent: '#F97316',
  },
  {
    id: 'fe_santuario',
    label: 'Santuário de Paz',
    category: 'fe',
    type: 'image',
    url: '/assets/feed/igreja_santuario.jpg',
    accent: '#EAB308',
  },
  {
    id: 'fe_adoracao',
    label: 'Celebração & Fé',
    category: 'fe',
    type: 'image',
    url: '/assets/feed/igreja_adoracao.jpg',
    accent: '#F97316',
  },
  {
    id: 'fe_biblia_audio',
    label: 'Palavra Viva',
    category: 'fe',
    type: 'image',
    url: '/landing-cards/biblia-audio.jpg',
    accent: '#FBBF24',
  },
  {
    id: 'fe_sabedoria',
    label: 'Sabedoria & Luz',
    category: 'fe',
    type: 'image',
    url: '/landing-cards/mentores-sabedoria.jpg',
    accent: '#A78BFA',
  },

  // ── ESTÚDIO MINIMAL (GRADIENTES NOBRES) ──
  {
    id: 'est_obsidiana',
    label: 'Obsidiana Dourada',
    category: 'estudio',
    type: 'image',
    url: '/wallpapers/1convite-desktop-obsidiana.jpg',
    accent: '#F59E0B',
  },
  {
    id: 'est_dourado',
    label: 'Âmbar Real',
    category: 'estudio',
    type: 'gradient',
    colors: ['#3B230B', '#120A04'],
    css: 'linear-gradient(145deg, #3B230B 0%, #1C1107 52%, #0B0704 100%)',
    accent: '#F59E0B',
  },
  {
    id: 'est_esmeralda',
    label: 'Esmeralda Serena',
    category: 'estudio',
    type: 'gradient',
    colors: ['#064E3B', '#021C16'],
    css: 'linear-gradient(145deg, #064E3B 0%, #052E25 55%, #02120E 100%)',
    accent: '#34D399',
  },
  {
    id: 'est_noite_azul',
    label: 'Noite de Paz',
    category: 'estudio',
    type: 'gradient',
    colors: ['#1E293B', '#020617'],
    css: 'linear-gradient(145deg, #1E293B 0%, #0F172A 55%, #020617 100%)',
    accent: '#60A5FA',
  },
  {
    id: 'est_purpura',
    label: 'Púrpura Celestial',
    category: 'estudio',
    type: 'gradient',
    colors: ['#311056', '#0A0414'],
    css: 'linear-gradient(145deg, #311056 0%, #18082B 55%, #090312 100%)',
    accent: '#C084FC',
  },
  {
    id: 'est_terracota',
    label: 'Terracota Quente',
    category: 'estudio',
    type: 'gradient',
    colors: ['#5C2415', '#170804'],
    css: 'linear-gradient(145deg, #5C2415 0%, #2C1009 55%, #120603 100%)',
    accent: '#FB923C',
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
 * Seleciona automaticamente 3 fundos distintos e harmônicos para o dia do ano,
 * mudando todos os dias para os 3 modelos prontos do Passo 2.
 */
export function getDailyReadyTemplates(dayNumber, meditation, sintese) {
  const safeDay = Math.max(1, Number(dayNumber) || 1);
  const photoAndArtPool = CARD_BACKGROUNDS_LIBRARY.filter((b) => b.type === 'image');
  const poolLen = photoAndArtPool.length;

  const pickBg = (offset) => photoAndArtPool[(safeDay * 3 + offset) % poolLen] || CARD_BACKGROUNDS_LIBRARY[0];

  const cleanVerse = String(meditation?.verse || 'O Senhor é o meu pastor; nada me faltará.').replace(/\s+/g, ' ').trim();
  const shortVerse = cleanVerse.length > 170 ? `${cleanVerse.slice(0, 167)}...` : cleanVerse;
  const sinteseText = String(sintese?.sintese || meditation?.title || 'Deus tem uma palavra de paz para o seu dia hoje.').trim();
  const aplicacaoText = String(sintese?.aplicacao || '').trim();
  const prayerShort = String(meditation?.prayer || 'Que a paz de Deus guarde o seu coração e a sua casa hoje.').trim();
  const trimmedPrayer = prayerShort.length > 175 ? `${prayerShort.slice(0, 172)}...` : prayerShort;

  return [
    {
      id: 'palavra',
      badge: 'Modelo 1 • Palavra do Dia',
      title: 'Palavra para Você',
      tag: 'PALAVRA DE HOJE',
      text: shortVerse,
      ref: meditation?.title || 'Reflexão Diária • 1Convite',
      bg: pickBg(0),
      cardStyle: 'glass',
      fontPreset: 'serif',
    },
    {
      id: 'cafe',
      badge: 'Modelo 2 • Convite ao Próximo',
      title: 'Convite de Comunhão',
      tag: '1CONVITE PARA VOCÊ',
      text: aplicacaoText
        ? `Lembrei de você hoje! ${aplicacaoText} Que tal tomarmos um café ou conversarmos essa semana?`
        : `Lembrei de você hoje! "${sinteseText}" Que tal a gente tomar um café e colocar a conversa em dia?`,
      ref: 'Um convite sincero de quem se importa com você',
      bg: pickBg(5),
      cardStyle: 'editorial',
      fontPreset: 'sans',
    },
    {
      id: 'oracao',
      badge: 'Modelo 3 • Bênção & Oração',
      title: 'Oração pelo Seu Dia',
      tag: 'ORANDO POR VOCÊ',
      text: trimmedPrayer,
      ref: `Dia ${safeDay} • 1Convite`,
      bg: pickBg(11),
      cardStyle: 'clean',
      fontPreset: 'serif',
    },
  ];
}
