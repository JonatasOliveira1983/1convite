// ═══════════════════════════════════════════════════════════════════
// CHAMINHA BROS. — Configuração dos 8 Mundos Bíblicos e Mapa Mundo 1
// ═══════════════════════════════════════════════════════════════════

export const WORLDS_CATALOG = [
  {
    id: 1,
    slug: 'eden',
    name: 'Jardim do Éden',
    subtitle: 'Onde a luz começou a brilhar',
    bossName: 'Medo',
    verse: 'Gênesis 1:3 — "E disse Deus: Haja luz; e houve luz."',
    unlockedByDefault: true,
    available: true,
    accent: '#10B981',
    letterFrom: 'Princesa Lívia',
    letterText:
      'Querido amigo da Luz! Você reacendeu o Farol do Jardim do Éden e mostrou que o Medo não resiste à coragem que vem de Deus. Guarde este presente no seu inventário para os próximos reinos!',
    letterVerse: '2 Timóteo 1:7 — "Pois Deus não nos deu espírito de covardia, mas de poder, de amor e de equilíbrio."',
    letterGift: 'armadura_deus'
  },
  { id: 2, slug: 'sinai', name: 'Deserto do Sinai', subtitle: 'Dunas e a Coluna de Fogo', bossName: 'Ansiedade', available: false, accent: '#F59E0B' },
  { id: 3, slug: 'galileia', name: 'Mar da Galileia', subtitle: 'Águas calmas e travessias', bossName: 'Tristeza', available: false, accent: '#0EA5E9' },
  { id: 4, slug: 'ela', name: 'Vale de Elá', subtitle: 'Terra dos Gigantes', bossName: 'Dúvida', available: false, accent: '#84CC16' },
  { id: 5, slug: 'jaco', name: 'Escada de Jacó', subtitle: 'Torres entre as nuvens', bossName: 'Orgulho', available: false, accent: '#60A5FA' },
  { id: 6, slug: 'hermom', name: 'Montes do Hermom', subtitle: 'Picos nevados e cristalinos', bossName: 'Desânimo', available: false, accent: '#38BDF8' },
  { id: 7, slug: 'jerico', name: 'Muros de Jericó', subtitle: 'Labirinto de portais', bossName: 'Ira', available: false, accent: '#FB923C' },
  { id: 8, slug: 'sombra', name: 'Vale da Sombra', subtitle: 'Fortaleza final e resgate', bossName: 'Sombra Suprema', available: false, accent: '#EF4444' }
];

// Mapa de Tabuleiro do Mundo 1 — Jardim do Éden
// Coordenadas calibradas sobre a arte ilustrada (chaminha-bros-mapa-m1.jpg)
export const WORLD1_MAP_NODES = [
  {
    id: 'start',
    label: 'INÍCIO',
    type: 'start',
    x: 8.5,
    y: 84,
    neighbors: ['1-1']
  },
  {
    id: '1-1',
    label: '1-1',
    title: 'Colinas da Manhã',
    type: 'level',
    levelId: '1-1',
    x: 24,
    y: 74,
    neighbors: ['start', 'tent-1', '1-2']
  },
  {
    id: 'tent-1',
    label: 'TENDA',
    title: 'Tenda da Sabedoria',
    type: 'tent',
    x: 25.5,
    y: 34,
    neighbors: ['1-1'],
    requires: ['1-1']
  },
  {
    id: '1-2',
    label: '1-2',
    title: 'Riacho das Águas',
    type: 'level',
    levelId: '1-2',
    x: 45,
    y: 55,
    neighbors: ['1-1', 'panel-1', '1-3'],
    requires: ['1-1']
  },
  {
    id: 'panel-1',
    label: 'BÔNUS',
    title: 'Painel de Talentos',
    type: 'bonus',
    x: 54.5,
    y: 67,
    neighbors: ['1-2'],
    requires: ['1-2']
  },
  {
    id: '1-3',
    label: '1-3',
    title: 'Pomar Dourado',
    type: 'level',
    levelId: '1-3',
    x: 54.5,
    y: 80,
    neighbors: ['1-2', 'fort-1'],
    requires: ['1-2']
  },
  {
    id: 'fort-1',
    label: 'FORTE',
    title: 'Muro do Sentinela',
    type: 'fortress',
    levelId: 'fort-1',
    x: 58,
    y: 25,
    neighbors: ['1-3', '1-4'],
    requires: ['1-3']
  },
  {
    id: '1-4',
    label: '1-4',
    title: 'Fronteira da Luz',
    type: 'level',
    levelId: '1-4',
    x: 69.5,
    y: 74,
    neighbors: ['fort-1', 'boss-1'],
    requires: ['fort-1']
  },
  {
    id: 'boss-1',
    label: 'BARCA',
    title: 'Barca do Medo',
    type: 'airship',
    levelId: 'boss-1',
    x: 86,
    y: 24,
    neighbors: ['1-4'],
    requires: ['1-4']
  }
];

export const WORLD1_MAP_EDGES = [
  ['start', '1-1'],
  ['1-1', 'tent-1'],
  ['1-1', '1-2'],
  ['1-2', 'panel-1'],
  ['1-2', '1-3'],
  ['1-3', 'fort-1'],
  ['fort-1', '1-4'],
  ['1-4', 'boss-1']
];
