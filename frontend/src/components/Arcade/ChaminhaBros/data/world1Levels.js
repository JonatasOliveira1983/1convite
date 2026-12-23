// ═══════════════════════════════════════════════════════════════════
// CHAMINHA BROS. — Níveis Completos do Mundo 1 (Jardim do Éden)
// Grid de 14 linhas de altura (y: 0 topo -> 13 base), TILE = 36px
//
// Legenda dos tiles:
// '.' = ar | 'G' = grama/terra | 'B' = tijolo dourado | '?' = bloco ? (moeda)
// 'P' = bloco ? (Pão da Vida / Power-up progressivo) | 'W' = bloco ? (Asas de Águia)
// 'F' = bloco ? (Palavra Viva) | 'S' = bloco ? (Coluna de Fogo) | 'M' = bloco ? (Martelo)
// 'H' = bloco sólido / pedra | 'T' = topo de tubo esquerdo | 't' = topo direito
// 'p' = corpo tubo esquerdo | 'q' = corpo tubo direito | 'C' = moeda solta
// '^' = trampolim flor-cogumelo | '=' = ponte madeira (passa por baixo)
// 'X' = Portal da Luz (meta da fase)
// ═══════════════════════════════════════════════════════════════════

function buildLevelFromSpec({
  id,
  worldId = 1,
  name,
  subtitle,
  verse,
  theme = 'eden',
  timeLimit = 240,
  autoscroll = 0,
  bossType = null,
  rewardCoins = 15,
  width = 96,
  gaps = [],
  platforms = [],
  pipes = [],
  blocks = [],
  coins = [],
  springs = [],
  enemies = [],
  goalX = 90
}) {
  const height = 14;
  const grid = Array.from({ length: height }, () => Array(width).fill('.'));

  // Chão base nas linhas 12 e 13 (exceto onde há buracos / gaps)
  const isGap = (x) => gaps.some(([a, b]) => x >= a && x <= b);
  for (let x = 0; x < width; x++) {
    if (!isGap(x)) {
      grid[12][x] = theme === 'fortress' || theme === 'airship' ? 'H' : 'G';
      grid[13][x] = theme === 'fortress' || theme === 'airship' ? 'H' : 'G';
    }
  }

  // Plataformas extras (ponte '=' ou sólido 'H'/'G')
  for (const pl of platforms) {
    const ch = pl.tile || '=';
    for (let x = pl.x; x < pl.x + pl.w; x++) {
      if (x >= 0 && x < width && pl.y >= 0 && pl.y < height) {
        grid[pl.y][x] = ch;
      }
    }
  }

  // Tubos de jardim
  for (const pipe of pipes) {
    const topY = 12 - pipe.h;
    if (pipe.x + 1 < width && topY >= 1) {
      grid[topY][pipe.x] = 'T';
      grid[topY][pipe.x + 1] = 't';
      for (let y = topY + 1; y < 12; y++) {
        grid[y][pipe.x] = 'p';
        grid[y][pipe.x + 1] = 'q';
      }
    }
  }

  // Blocos especiais ('B', '?', 'P', 'W', 'F', 'S', 'M', 'H')
  for (const blk of blocks) {
    const ch = blk.tile || 'B';
    const len = blk.w || 1;
    for (let i = 0; i < len; i++) {
      const bx = blk.x + i;
      if (bx >= 0 && bx < width && blk.y >= 0 && blk.y < height) {
        grid[blk.y][bx] = ch;
      }
    }
  }

  // Trampolins flor-cogumelo
  for (const sp of springs) {
    if (sp.x >= 0 && sp.x < width && sp.y >= 0 && sp.y < height) {
      grid[sp.y][sp.x] = '^';
    }
  }

  // Moedas flutuantes
  for (const c of coins) {
    const count = c.count || 1;
    for (let i = 0; i < count; i++) {
      const cx = c.x + i;
      const cy = c.y + (c.arc ? (i === 0 || i === count - 1 ? 1 : 0) : 0);
      if (cx >= 0 && cx < width && cy >= 0 && cy < height && grid[cy][cx] === '.') {
        grid[cy][cx] = 'C';
      }
    }
  }

  // Portal da Luz (apenas em fases sem chefe ou após a arena)
  if (!bossType && goalX < width) {
    grid[11][goalX] = 'X';
  }

  return {
    id,
    worldId,
    name,
    subtitle,
    verse,
    theme,
    timeLimit,
    autoscroll,
    bossType,
    rewardCoins,
    width,
    height,
    grid,
    enemies: enemies.map((e, idx) => ({
      id: `${id}_e_${idx}`,
      ...e
    })),
    spawn: { x: 3, y: 10 },
    goalX
  };
}

export const WORLD1_LEVELS = {
  '1-1': buildLevelFromSpec({
    id: '1-1',
    name: '1-1 • Colinas da Manhã',
    subtitle: 'Primeiros passos no Jardim do Éden',
    verse: 'Gênesis 1:3 — "Haja luz!"',
    theme: 'eden',
    timeLimit: 240,
    rewardCoins: 15,
    width: 94,
    gaps: [[30, 32], [58, 60]],
    pipes: [
      { x: 18, h: 2 },
      { x: 38, h: 3 },
      { x: 66, h: 2 }
    ],
    platforms: [
      { x: 28, y: 8, w: 6, tile: '=' },
      { x: 56, y: 8, w: 6, tile: '=' },
      { x: 75, y: 9, w: 5, tile: '=' }
    ],
    blocks: [
      { x: 9, y: 8, tile: 'P' },
      { x: 11, y: 8, tile: 'B' },
      { x: 12, y: 8, tile: '?' },
      { x: 13, y: 8, tile: 'B' },
      { x: 14, y: 8, tile: '?' },
      { x: 24, y: 8, tile: 'B', w: 3 },
      { x: 25, y: 5, tile: 'W' },
      { x: 45, y: 8, tile: 'B' },
      { x: 46, y: 8, tile: 'F' },
      { x: 47, y: 8, tile: 'B' },
      { x: 50, y: 5, tile: '?', w: 3 },
      { x: 71, y: 8, tile: 'B', w: 2 },
      { x: 81, y: 11, tile: 'H', w: 4 },
      { x: 82, y: 10, tile: 'H', w: 3 },
      { x: 83, y: 9, tile: 'H', w: 2 }
    ],
    springs: [{ x: 35, y: 11 }],
    coins: [
      { x: 10, y: 6, count: 4, arc: true },
      { x: 29, y: 6, count: 4 },
      { x: 42, y: 7, count: 3, arc: true },
      { x: 57, y: 6, count: 4 },
      { x: 76, y: 7, count: 3 }
    ],
    enemies: [
      { type: 'fagulha', x: 14, y: 11 },
      { type: 'planta', x: 18.5, y: 10 },
      { type: 'carapaca', x: 23, y: 11 },
      { type: 'fagulha', x: 34, y: 11 },
      { type: 'planta', x: 38.5, y: 9 },
      { type: 'carapaca', x: 48, y: 11 },
      { type: 'fagulha', x: 53, y: 11 },
      { type: 'carapaca', x: 63, y: 11 },
      { type: 'fagulha', x: 74, y: 11 }
    ],
    goalX: 89
  }),

  '1-2': buildLevelFromSpec({
    id: '1-2',
    name: '1-2 • Riacho das Águas',
    subtitle: 'Pontes, trampolins e alturas',
    verse: 'Salmos 23:2 — "Guia-me mansamente a águas tranquilas."',
    theme: 'eden',
    timeLimit: 240,
    rewardCoins: 18,
    width: 98,
    gaps: [[16, 20], [34, 39], [55, 60], [74, 78]],
    pipes: [
      { x: 11, h: 2 },
      { x: 44, h: 3 },
      { x: 67, h: 2 }
    ],
    platforms: [
      { x: 16, y: 9, w: 5, tile: '=' },
      { x: 24, y: 7, w: 6, tile: '=' },
      { x: 35, y: 9, w: 4, tile: '=' },
      { x: 49, y: 6, w: 6, tile: '=' },
      { x: 56, y: 9, w: 4, tile: '=' },
      { x: 74, y: 8, w: 5, tile: '=' }
    ],
    blocks: [
      { x: 8, y: 8, tile: 'P' },
      { x: 25, y: 4, tile: '?', w: 3 },
      { x: 31, y: 8, tile: 'B' },
      { x: 32, y: 8, tile: 'W' },
      { x: 42, y: 8, tile: 'F' },
      { x: 63, y: 8, tile: 'B', w: 3 },
      { x: 64, y: 5, tile: 'S' },
      { x: 83, y: 8, tile: '?', w: 2 }
    ],
    springs: [
      { x: 14, y: 11 },
      { x: 47, y: 11 },
      { x: 71, y: 11 }
    ],
    coins: [
      { x: 17, y: 7, count: 3 },
      { x: 25, y: 5, count: 4 },
      { x: 35, y: 7, count: 4, arc: true },
      { x: 50, y: 4, count: 4 },
      { x: 75, y: 6, count: 4 }
    ],
    enemies: [
      { type: 'planta', x: 11.5, y: 10 },
      { type: 'fagulha', x: 26, y: 11 },
      { type: 'carapaca', x: 30, y: 11 },
      { type: 'planta', x: 44.5, y: 9 },
      { type: 'fagulha', x: 52, y: 11 },
      { type: 'carapaca', x: 65, y: 11 },
      { type: 'planta', x: 67.5, y: 10 },
      { type: 'fagulha', x: 82, y: 11 },
      { type: 'carapaca', x: 86, y: 11 }
    ],
    goalX: 93
  }),

  '1-3': buildLevelFromSpec({
    id: '1-3',
    name: '1-3 • Pomar Dourado',
    subtitle: 'Corra e voe com as Asas de Águia',
    verse: 'Isaías 40:31 — "Subirão com asas como águias."',
    theme: 'eden_sunset',
    timeLimit: 240,
    rewardCoins: 20,
    width: 102,
    gaps: [[22, 25], [44, 48], [66, 70]],
    pipes: [
      { x: 15, h: 2 },
      { x: 36, h: 3 },
      { x: 78, h: 3 }
    ],
    platforms: [
      { x: 21, y: 8, w: 6, tile: '=' },
      { x: 30, y: 5, w: 6, tile: '=' },
      { x: 43, y: 7, w: 7, tile: '=' },
      { x: 55, y: 5, w: 8, tile: '=' },
      { x: 65, y: 8, w: 6, tile: '=' },
      { x: 84, y: 7, w: 5, tile: '=' }
    ],
    blocks: [
      { x: 7, y: 8, tile: 'W' },
      { x: 11, y: 8, tile: '?', w: 2 },
      { x: 28, y: 8, tile: 'B', w: 4 },
      { x: 40, y: 8, tile: 'P' },
      { x: 52, y: 8, tile: 'B', w: 3 },
      { x: 53, y: 5, tile: 'M' },
      { x: 73, y: 8, tile: 'F' },
      { x: 74, y: 8, tile: 'B', w: 2 }
    ],
    springs: [
      { x: 27, y: 11 },
      { x: 51, y: 11 }
    ],
    coins: [
      { x: 31, y: 3, count: 4 },
      { x: 44, y: 5, count: 5, arc: true },
      { x: 56, y: 3, count: 6 },
      { x: 66, y: 6, count: 4 },
      { x: 85, y: 5, count: 3 }
    ],
    enemies: [
      { type: 'fagulha', x: 12, y: 11 },
      { type: 'planta', x: 15.5, y: 10 },
      { type: 'carapaca', x: 29, y: 11 },
      { type: 'fagulha', x: 33, y: 11 },
      { type: 'planta', x: 36.5, y: 9 },
      { type: 'carapaca', x: 54, y: 11 },
      { type: 'fagulha', x: 60, y: 11 },
      { type: 'carapaca', x: 75, y: 11 },
      { type: 'planta', x: 78.5, y: 9 },
      { type: 'fagulha', x: 88, y: 11 }
    ],
    goalX: 97
  }),

  'fort-1': buildLevelFromSpec({
    id: 'fort-1',
    name: 'Mini-Fortaleza • Muro do Sentinela',
    subtitle: 'Vença o Sentinela para abrir o portão do Reino!',
    verse: 'Salmos 18:2 — "O Senhor é a minha rocha e a minha fortaleza."',
    theme: 'fortress',
    timeLimit: 240,
    rewardCoins: 30,
    bossType: 'sentinela',
    width: 78,
    gaps: [[18, 20], [36, 38]],
    platforms: [
      { x: 17, y: 9, w: 5, tile: 'H' },
      { x: 27, y: 7, w: 6, tile: '=' },
      { x: 35, y: 9, w: 5, tile: 'H' },
      { x: 46, y: 8, w: 5, tile: '=' },
      { x: 64, y: 8, w: 4, tile: '=' }
    ],
    blocks: [
      { x: 8, y: 8, tile: 'P' },
      { x: 14, y: 8, tile: 'H', w: 2 },
      { x: 29, y: 4, tile: 'F' },
      { x: 42, y: 8, tile: '?', w: 2 },
      { x: 54, y: 8, tile: 'P' },
      // Paredes da arena do chefe
      { x: 76, y: 4, tile: 'H' },
      { x: 76, y: 5, tile: 'H' },
      { x: 76, y: 6, tile: 'H' },
      { x: 76, y: 7, tile: 'H' },
      { x: 76, y: 8, tile: 'H' },
      { x: 76, y: 9, tile: 'H' },
      { x: 76, y: 10, tile: 'H' },
      { x: 76, y: 11, tile: 'H' }
    ],
    coins: [
      { x: 18, y: 7, count: 3 },
      { x: 28, y: 5, count: 4 },
      { x: 47, y: 6, count: 3 }
    ],
    enemies: [
      { type: 'pedra', x: 13, y: 3 },
      { type: 'fagulha', x: 23, y: 11 },
      { type: 'pedra', x: 32, y: 3 },
      { type: 'carapaca', x: 43, y: 11 },
      { type: 'pedra', x: 50, y: 3 },
      { type: 'sentinela', x: 70, y: 10, isBoss: true, hp: 3 }
    ],
    goalX: 74
  }),

  '1-4': buildLevelFromSpec({
    id: '1-4',
    name: '1-4 • Fronteira da Luz',
    subtitle: 'Último trecho antes da Barca das Sombras',
    verse: 'João 1:5 — "A luz brilha nas trevas, e as trevas não a derrotaram."',
    theme: 'eden_sunset',
    timeLimit: 240,
    rewardCoins: 22,
    width: 104,
    gaps: [[19, 22], [35, 39], [54, 58], [72, 76]],
    pipes: [
      { x: 12, h: 3 },
      { x: 46, h: 2 },
      { x: 64, h: 3 },
      { x: 84, h: 2 }
    ],
    platforms: [
      { x: 19, y: 9, w: 4, tile: '=' },
      { x: 28, y: 6, w: 5, tile: '=' },
      { x: 35, y: 8, w: 5, tile: '=' },
      { x: 54, y: 9, w: 5, tile: '=' },
      { x: 72, y: 7, w: 5, tile: '=' }
    ],
    blocks: [
      { x: 7, y: 8, tile: 'P' },
      { x: 8, y: 8, tile: 'W' },
      { x: 25, y: 8, tile: 'B', w: 3 },
      { x: 42, y: 8, tile: 'F' },
      { x: 50, y: 5, tile: 'S' },
      { x: 60, y: 8, tile: 'B', w: 3 },
      { x: 79, y: 8, tile: 'M' }
    ],
    springs: [
      { x: 16, y: 11 },
      { x: 52, y: 11 },
      { x: 69, y: 11 }
    ],
    coins: [
      { x: 20, y: 7, count: 3 },
      { x: 29, y: 4, count: 4 },
      { x: 36, y: 6, count: 4 },
      { x: 55, y: 7, count: 4 },
      { x: 73, y: 5, count: 4 }
    ],
    enemies: [
      { type: 'planta', x: 12.5, y: 9 },
      { type: 'carapaca', x: 26, y: 11 },
      { type: 'fagulha', x: 31, y: 11 },
      { type: 'carapaca', x: 43, y: 11 },
      { type: 'planta', x: 46.5, y: 10 },
      { type: 'fagulha', x: 61, y: 11 },
      { type: 'planta', x: 64.5, y: 9 },
      { type: 'carapaca', x: 80, y: 11 },
      { type: 'planta', x: 84.5, y: 10 },
      { type: 'fagulha', x: 91, y: 11 }
    ],
    goalX: 99
  }),

  'boss-1': buildLevelFromSpec({
    id: 'boss-1',
    name: 'Barca das Sombras • Chefe Medo',
    subtitle: 'Restaure o Farol do Jardim do Éden!',
    verse: 'Salmos 27:1 — "O Senhor é a minha luz e a minha salvação; de quem terei medo?"',
    theme: 'airship',
    timeLimit: 240,
    autoscroll: 42,
    bossType: 'medo',
    rewardCoins: 50,
    width: 84,
    gaps: [[14, 16], [28, 30], [44, 46], [58, 60]],
    platforms: [
      { x: 13, y: 9, w: 5, tile: '=' },
      { x: 22, y: 7, w: 5, tile: '=' },
      { x: 28, y: 9, w: 4, tile: '=' },
      { x: 37, y: 6, w: 6, tile: '=' },
      { x: 44, y: 9, w: 4, tile: '=' },
      { x: 52, y: 7, w: 5, tile: '=' },
      { x: 58, y: 9, w: 4, tile: '=' },
      { x: 69, y: 8, w: 5, tile: '=' }
    ],
    blocks: [
      { x: 6, y: 8, tile: 'P' },
      { x: 7, y: 8, tile: 'F' },
      { x: 32, y: 8, tile: 'W' },
      { x: 63, y: 8, tile: 'P' },
      // Limite direito da arena do chefe Medo
      { x: 82, y: 3, tile: 'H' },
      { x: 82, y: 4, tile: 'H' },
      { x: 82, y: 5, tile: 'H' },
      { x: 82, y: 6, tile: 'H' },
      { x: 82, y: 7, tile: 'H' },
      { x: 82, y: 8, tile: 'H' },
      { x: 82, y: 9, tile: 'H' },
      { x: 82, y: 10, tile: 'H' },
      { x: 82, y: 11, tile: 'H' }
    ],
    springs: [{ x: 34, y: 11 }],
    coins: [
      { x: 14, y: 7, count: 3 },
      { x: 23, y: 5, count: 4 },
      { x: 38, y: 4, count: 5 },
      { x: 53, y: 5, count: 4 }
    ],
    enemies: [
      { type: 'fagulha', x: 19, y: 11 },
      { type: 'carapaca', x: 25, y: 11 },
      { type: 'pedra', x: 39, y: 3 },
      { type: 'fagulha', x: 49, y: 11 },
      { type: 'carapaca', x: 55, y: 11 },
      { type: 'medo', x: 76, y: 8, isBoss: true, hp: 4 }
    ],
    goalX: 80
  })
};
