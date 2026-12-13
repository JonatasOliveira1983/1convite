// ═══════════════════════════════════════════════════════════════════
// CHAMINHA: TRILHA DA LUZ — 5 Fases Temáticas, Labirintos & Upgrades
// Legenda dos mapas (15 colunas x 17 linhas, 100% conectados):
// '#' = parede | '.' = fagulha de luz | 'O' = Bíblia (Palavra Viva)
// ' ' = corredor vazio | 'P' = Spawn Chaminha | 'G' = Casa das Sombras
// 'D' = Porta da Casa das Sombras (só fantasmas passam) | 'B' = Item Bíblico
// ═══════════════════════════════════════════════════════════════════

export const TRILHA_UPGRADES = [
  {
    id: 'speed',
    name: 'Chama Veloz',
    desc: 'Aumenta a agilidade do Chaminha nos corredores',
    maxLevel: 3,
    costs: [35, 70, 120],
    bonusPerLevel: '+8% vel.'
  },
  {
    id: 'power',
    name: 'Luz Plena',
    desc: 'Aumenta o tempo dourado após pegar uma Candeia',
    maxLevel: 3,
    costs: [35, 70, 120],
    bonusPerLevel: '+1,5s luz'
  },
  {
    id: 'shield',
    name: 'Escudo de Fé',
    desc: 'Protege o Chaminha de encostões nas Sombras',
    maxLevel: 3,
    costs: [45, 90, 150],
    bonusPerLevel: '+1 escudo'
  }
];

export const SHADOW_PROFILES = [
  { id: 'medo', name: 'Medo', feminine: false, role: 'Persegue você de frente', color: '#ef4444', darkColor: '#991b1b', scatter: { c: 13, r: 1 }, personality: 'chase' },
  { id: 'ansiedade', name: 'Ansiedade', feminine: true, role: 'Tenta cercar seu caminho', color: '#f472b6', darkColor: '#be185d', scatter: { c: 1, r: 1 }, personality: 'ambush' },
  { id: 'tristeza', name: 'Tristeza', feminine: true, role: 'Ronda em silêncio nas esquinas', color: '#22d3ee', darkColor: '#0e7490', scatter: { c: 13, r: 15 }, personality: 'patrol' },
  { id: 'duvida', name: 'Dúvida', feminine: true, role: 'Se aproxima, mas recua da fé', color: '#fb923c', darkColor: '#c2410c', scatter: { c: 1, r: 15 }, personality: 'shy' }
];

export const TRILHA_LEVELS = [
  {
    id: 1,
    slug: 'eden',
    name: 'Jardim do Éden',
    subtitle: 'Onde a luz começou a brilhar',
    verse: 'Gênesis 1:3 — "Haja luz!"',
    relicName: 'Pão da Vida',
    relicVerse: 'João 6:35',
    fruitType: 'bread',
    fruitPoints: 100,
    relicColor: '#f59e0b',
    shadowCount: 3,
    baseSpeed: 4.5,
    shadowSpeed: 2.15,
    rewardCoins: 25,
    mapPos: { x: 58, y: 86 },
    theme: {
      bg: '#0b2218',
      floor: '#102d20',
      wallFill: '#166534',
      wallStroke: '#4ade80',
      pellet: '#fef08a',
      power: '#fb923c',
      accent: '#22c55e'
    },
    grid: [
      '###############',
      '#O.....#.....O#',
      '#.##.#.#.#.##.#',
      '#.............#',
      '#.##.#...#.##.#',
      '#.............#',
      '##.#.##D##.#.##',
      '   ..# G #..   ',
      '##.#.#####.#.##',
      '#......B......#',
      '#.##.#...#.##.#',
      '#......P......#',
      '#.##.##.##.##.#',
      '#O...#...#...O#',
      '#.##.#.#.#.##.#',
      '#.............#',
      '###############'
    ]
  },
  {
    id: 2,
    slug: 'sinai',
    name: 'Deserto do Sinai',
    subtitle: 'Coluna de fogo guiando o caminho',
    verse: 'Êxodo 13:21 — "Ia adiante deles em coluna de fogo"',
    relicName: 'Água da Vida',
    relicVerse: 'João 4:14',
    fruitType: 'water',
    fruitPoints: 300,
    relicColor: '#38bdf8',
    shadowCount: 4,
    baseSpeed: 4.65,
    shadowSpeed: 2.6,
    rewardCoins: 35,
    mapPos: { x: 40, y: 69 },
    theme: {
      bg: '#26180a',
      floor: '#33200e',
      wallFill: '#92400e',
      wallStroke: '#fbbf24',
      pellet: '#fef3c7',
      power: '#f97316',
      accent: '#f59e0b'
    },
    grid: [
      '###############',
      '#O...#...#...O#',
      '#.##.#.#.#.##.#',
      '#..#.......#..#',
      '##.#.##.##.#.##',
      '#.............#',
      '##.#.##D##.#.##',
      '   ..# G #..   ',
      '##.#.#####.#.##',
      '#......B......#',
      '##.#...P...#.##',
      '#..###.#.###..#',
      '#......#......#',
      '#O####.#.####O#',
      '#......#......#',
      '#.##.......##.#',
      '###############'
    ]
  },
  {
    id: 3,
    slug: 'jerico',
    name: 'Muros de Jericó',
    subtitle: 'Fé que derruba qualquer barreira',
    verse: 'Josué 6:20 — "Os muros caíram ao som da fé"',
    relicName: 'Azeite da Unção',
    relicVerse: 'Salmos 23:5',
    fruitType: 'oil',
    fruitPoints: 500,
    relicColor: '#facc15',
    shadowCount: 4,
    baseSpeed: 4.8,
    shadowSpeed: 3.05,
    rewardCoins: 45,
    mapPos: { x: 58, y: 52 },
    theme: {
      bg: '#241212',
      floor: '#321818',
      wallFill: '#9a3412',
      wallStroke: '#fb923c',
      pellet: '#ffedd5',
      power: '#facc15',
      accent: '#f97316'
    },
    grid: [
      '###############',
      '#O.....#.....O#',
      '#.####.#.####.#',
      '#.#.........#.#',
      '#.#.##...##.#.#',
      '#.............#',
      '##.#.##D##.#.##',
      '   ..# G #..   ',
      '##.#.#####.#.##',
      '#......B......#',
      '#.#.##.P.##.#.#',
      '#.#....#....#.#',
      '#.##.#.#.#.##.#',
      '#O...#...#...O#',
      '#.####.#.####.#',
      '#.............#',
      '###############'
    ]
  },
  {
    id: 4,
    slug: 'galileia',
    name: 'Mar da Galileia',
    subtitle: 'Caminhando firme sobre as águas',
    verse: 'Marcos 4:39 — "Acalma-te, emudece!"',
    relicName: 'Maná do Céu',
    relicVerse: 'Êxodo 16:31',
    fruitType: 'manna',
    fruitPoints: 700,
    relicColor: '#fde68a',
    shadowCount: 4,
    baseSpeed: 4.95,
    shadowSpeed: 3.5,
    rewardCoins: 55,
    mapPos: { x: 36, y: 34 },
    theme: {
      bg: '#081e2c',
      floor: '#0c2a3d',
      wallFill: '#0369a1',
      wallStroke: '#38bdf8',
      pellet: '#e0f2fe',
      power: '#fbbf24',
      accent: '#0ea5e9'
    },
    grid: [
      '###############',
      '#O..#.....#..O#',
      '#.#.#.###.#.#.#',
      '#.#.........#.#',
      '#...##.#.##...#',
      '#.............#',
      '##.#.##D##.#.##',
      '   ..# G #..   ',
      '##.#.#####.#.##',
      '#......B......#',
      '#...##.P.##...#',
      '###.#.....#.###',
      '#...#.#.#.#...#',
      '#O#...#.#...#O#',
      '#.#.###.###.#.#',
      '#.............#',
      '###############'
    ]
  },
  {
    id: 5,
    slug: 'cidade-ouro',
    name: 'Cidade de Ouro',
    subtitle: 'Desafio final com 2x Chaminhas!',
    verse: 'Apocalipse 21:23 — "A glória de Deus a ilumina"',
    relicName: 'Coroa da Vida',
    relicVerse: 'Tiago 1:12',
    fruitType: 'crown',
    fruitPoints: 1000,
    relicColor: '#facc15',
    shadowCount: 4,
    baseSpeed: 5.1,
    shadowSpeed: 3.95,
    rewardCoins: 90,
    mapPos: { x: 64, y: 17 },
    theme: {
      bg: '#1c152e',
      floor: '#261d3e',
      wallFill: '#b45309',
      wallStroke: '#fde047',
      pellet: '#fef9c3',
      power: '#fb7185',
      accent: '#eab308'
    },
    grid: [
      '###############',
      '#O...#...#...O#',
      '#.##.#.#.#.##.#',
      '#......#......#',
      '#.####.#.####.#',
      '#.............#',
      '##.#.##D##.#.##',
      '   ..# G #..   ',
      '##.#.#####.#.##',
      '#......B......#',
      '#.###..P..###.#',
      '#.....#.#.....#',
      '#.##.##.##.##.#',
      '#O.#.......#.O#',
      '#..#.#####.#..#',
      '#.............#',
      '###############'
    ]
  }
];
