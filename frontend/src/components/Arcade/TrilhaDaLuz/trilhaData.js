// ═══════════════════════════════════════════════════════════════════
// CHAMINHA: TRILHA DA LUZ — 5 Fases Temáticas, Labirintos & Upgrades
// Legenda dos mapas (15 colunas x 17 linhas, 100% conectados):
// '#' = parede | '.' = fagulha de luz | 'O' = Candeia (Luz Plena)
// ' ' = corredor vazio | 'P' = Spawn Chaminha | 'G' = Casa das Sombras
// 'B' = Ponto da Relíquia Bônus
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
  { id: 'duvida', name: 'Dúvida', color: '#a855f7', scatter: { c: 13, r: 1 }, personality: 'chase' },
  { id: 'pressa', name: 'Pressa', color: '#ec4899', scatter: { c: 1, r: 1 }, personality: 'ambush' },
  { id: 'desanimo', name: 'Desânimo', color: '#06b6d4', scatter: { c: 13, r: 15 }, personality: 'patrol' },
  { id: 'medo', name: 'Medo', color: '#f97316', scatter: { c: 1, r: 15 }, personality: 'shy' }
];

export const TRILHA_LEVELS = [
  {
    id: 1,
    slug: 'eden',
    name: 'Jardim do Éden',
    subtitle: 'Onde a luz começou a brilhar',
    verse: 'Gênesis 1:3 — "Haja luz!"',
    relicName: 'Fruto da Vida',
    relicColor: '#22c55e',
    shadowCount: 3,
    baseSpeed: 4.5,
    shadowSpeed: 3.3,
    rewardCoins: 25,
    mapPos: { x: 50, y: 84 },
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
      '#....# # #....#',
      '###.## # ##.###',
      '   ....G....   ',
      '###.## # ##.###',
      '#....# B #....#',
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
    relicName: 'Tábuas da Lei',
    relicColor: '#f59e0b',
    shadowCount: 4,
    baseSpeed: 4.7,
    shadowSpeed: 3.6,
    rewardCoins: 35,
    mapPos: { x: 26, y: 67 },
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
      '#....#   #....#',
      '#.##.# G #.##.#',
      '   ...   ...   ',
      '#.##.# B #.##.#',
      '#....#####....#',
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
    relicName: 'Trombeta Dourada',
    relicColor: '#f97316',
    shadowCount: 4,
    baseSpeed: 4.85,
    shadowSpeed: 3.85,
    rewardCoins: 45,
    mapPos: { x: 72, y: 50 },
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
      '#...#  G  #...#',
      '###.# ### #.###',
      '   ... B ...   ',
      '###.# ### #.###',
      '#...#.....#...#',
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
    relicName: 'Peixe da Abundância',
    relicColor: '#38bdf8',
    shadowCount: 4,
    baseSpeed: 5.0,
    shadowSpeed: 4.1,
    rewardCoins: 55,
    mapPos: { x: 30, y: 33 },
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
      '###.#  G  #.###',
      '#...# # # #...#',
      '   ... B ...   ',
      '#.#.##.#.##.#.#',
      '#.#....#....#.#',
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
    relicColor: '#facc15',
    shadowCount: 4,
    baseSpeed: 5.2,
    shadowSpeed: 4.35,
    rewardCoins: 90,
    mapPos: { x: 54, y: 15 },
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
      '#....# G #....#',
      '##.#.#   #.#.##',
      '   ... B ...   ',
      '##.#.#####.#.##',
      '#....#...#....#',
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
