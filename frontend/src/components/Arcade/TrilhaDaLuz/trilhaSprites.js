// ═══════════════════════════════════════════════════════════════════
// SPRITE RENDERER HD — Chaminha: Trilha da Luz (Estilo Arcade 3D)
// Inspirado na anatomia completa do sprite sheet clássico do Pac-Man
// ═══════════════════════════════════════════════════════════════════

const DIR_VEC = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 }
};

// 1. CHAMINHA HD (Grande, brilhante, 4 direções, sorriso animado, coroa e escudo)
// scale = tamanho uniforme (ex.: 0.56 nas vidas do rodapé); squash = efeito elástico
export function drawChaminhaHD(ctx, x, y, dir, elapsed, { powerLeft = 0, shields = 0, hasCrown = false, squash = 1, scale = 1 }) {
  const dv = DIR_VEC[dir] || DIR_VEC.right;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * squash, scale * (2 - squash));

  // Aura de luz (expande no Modo Luz Plena)
  const glowR = powerLeft > 0 ? 28 : 22;
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, glowR);
  glow.addColorStop(0, powerLeft > 0 ? 'rgba(254, 240, 138, 0.95)' : 'rgba(251, 146, 60, 0.55)');
  glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Escudo de Fé (anel azul brilhante)
  if (shields > 0) {
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Corpo externo da chama (grande: ~34px altura x 30px largura!)
  const flicker = Math.sin(elapsed * 18) * 1.6;
  const bodyGrad = ctx.createRadialGradient(-4, -5, 2, 0, 2, 20);
  bodyGrad.addColorStop(0, powerLeft > 0 ? '#ffffff' : '#fde047');
  bodyGrad.addColorStop(0.45, powerLeft > 0 ? '#facc15' : '#fb923c');
  bodyGrad.addColorStop(1, powerLeft > 0 ? '#ea580c' : '#dc2626');

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(0, -19 - flicker);
  ctx.bezierCurveTo(15, -7, 17, 9, 0, 16);
  ctx.bezierCurveTo(-17, 9, -15, -7, 0, -19 - flicker);
  ctx.fill();

  ctx.strokeStyle = powerLeft > 0 ? '#fef08a' : '#fed7aa';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Núcleo dourado interno
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.bezierCurveTo(9, -2, 10, 8, 0, 13);
  ctx.bezierCurveTo(-10, 8, -9, -2, 0, -10);
  ctx.fill();

  // Coroa dourada evolutiva
  if (hasCrown) {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-7, -15);
    ctx.lineTo(-5, -22);
    ctx.lineTo(0, -18);
    ctx.lineTo(5, -22);
    ctx.lineTo(7, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Olhos grandes olhando para a direção do movimento
  const exOff = dv.dx * 2.4;
  const eyOff = dv.dy * 2.0;
  [-5.2, 5.2].forEach((ex) => {
    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.arc(ex + exOff, 0.5 + eyOff, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + exOff - 1, -0.6 + eyOff, 1.15, 0, Math.PI * 2);
    ctx.fill();
  });

  // Bochechas rosadas
  ctx.fillStyle = 'rgba(244, 63, 94, 0.5)';
  ctx.beginPath();
  ctx.arc(-8.5, 5, 2.3, 0, Math.PI * 2);
  ctx.arc(8.5, 5, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Boca alegre animada (abre/fecha no ritmo da corrida)
  const mouthH = 1.8 + Math.abs(Math.sin(elapsed * 16)) * 2.8;
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(dv.dx * 1.6, 6.2 + dv.dy * 1.0, 3.6, mouthH, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// 1B. ANIMAÇÃO DE DERROTA DO CHAMINHA (encolhe + explosão de estrelinha, estilo Pac-Man clássico)
export function drawChaminhaDefeat(ctx, x, y, progress) {
  ctx.save();
  ctx.translate(x, y);
  if (progress < 0.72) {
    const s = 1 - progress / 0.72;
    ctx.rotate(progress * Math.PI * 4);
    ctx.scale(s, s);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const p = (progress - 0.72) / 0.28;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = Math.max(0, 1 - p);
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (4 + p * 8), Math.sin(ang) * (4 + p * 8));
      ctx.lineTo(Math.cos(ang) * (12 + p * 16), Math.sin(ang) * (12 + p * 16));
      ctx.stroke();
    }
  }
  ctx.restore();
}

// 2. FANTASMAS HD (Grandes ~32px, 2 frames de saia alternados, 4 direções de olhos, azul/branco piscando e olhinhos voltando)
export function drawGhostHD(ctx, x, y, sh, elapsed, powerLeft, idx = 0) {
  const isFright = sh.state === 'frightened';
  const isRet = sh.state === 'returning';
  const blinkWhite = isFright && powerLeft < 2.2 && Math.floor(elapsed * 10) % 2 === 0;
  const frame2 = Math.floor(elapsed * 9 + idx) % 2 === 0;
  const bob = Math.sin(elapsed * 7 + idx * 1.3) * 1.2;

  ctx.save();
  ctx.translate(x, y + bob);

  if (!isRet) {
    const R = 15.2; // Grande e super legível!
    const topColor = isFright ? (blinkWhite ? '#ffffff' : '#60a5fa') : '#ffffff';
    const midColor = isFright ? (blinkWhite ? '#f1f5f9' : '#2563eb') : sh.color;
    const botColor = isFright ? (blinkWhite ? '#cbd5e1' : '#1d4ed8') : sh.darkColor || '#1e1b4b';

    const grad = ctx.createRadialGradient(-5, -7, 2, 0, 0, R + 4);
    grad.addColorStop(0, topColor);
    grad.addColorStop(0.28, midColor);
    grad.addColorStop(1, botColor);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -3, R, Math.PI, 0);
    ctx.lineTo(R, 11);

    // 2 frames clássicos de "perninhas" ondulando (como no sprite sheet do Pac-Man!)
    if (frame2) {
      ctx.lineTo(R * 0.66, 15.5);
      ctx.lineTo(R * 0.33, 11);
      ctx.lineTo(0, 15.5);
      ctx.lineTo(-R * 0.33, 11);
      ctx.lineTo(-R * 0.66, 15.5);
      ctx.lineTo(-R, 11);
    } else {
      ctx.lineTo(R * 0.75, 14.5);
      ctx.lineTo(R * 0.45, 11);
      ctx.lineTo(R * 0.15, 14.5);
      ctx.lineTo(-R * 0.15, 11);
      ctx.lineTo(-R * 0.45, 14.5);
      ctx.lineTo(-R * 0.75, 11);
      ctx.lineTo(-R, 14.5);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isFright ? (blinkWhite ? '#ef4444' : '#93c5fd') : 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Brilho especular 3D no topo
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-6, -10.5, 4.2, 2.2, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Olhos (4 direções exatas!)
  const dv = DIR_VEC[sh.dir] || DIR_VEC.left;
  if (isFright && !isRet) {
    // Rosto assustado clássico (olhinhos + boca em zigue-zague)
    const faceCol = blinkWhite ? '#dc2626' : '#fef08a';
    ctx.fillStyle = faceCol;
    ctx.beginPath();
    ctx.arc(-5.5, -2.5, 2.6, 0, Math.PI * 2);
    ctx.arc(5.5, -2.5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = faceCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 5);
    ctx.lineTo(-5, 2.5);
    ctx.lineTo(-2, 5);
    ctx.lineTo(1, 2.5);
    ctx.lineTo(4, 5);
    ctx.lineTo(7.5, 2.5);
    ctx.stroke();
  } else {
    const pupX = dv.dx * 2.6;
    const pupY = dv.dy * 2.4;
    [-5.6, 5.6].forEach((ex) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, -3, 4.9, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.arc(ex + pupX, -2.8 + pupY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + pupX - 0.8, -3.7 + pupY, 0.9, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

// 3. BÍBLIA SAGRADA (Power-up dos 4 cantos — ativa "Palavra Viva!")
export function drawBiblePowerUpHD(ctx, x, y, elapsed) {
  const pulse = 0.92 + 0.14 * Math.sin(elapsed * 7);
  ctx.save();
  ctx.translate(x, y);

  // Halo dourado suave
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 17 * pulse);
  halo.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
  halo.addColorStop(0.55, 'rgba(250, 204, 21, 0.35)');
  halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(pulse, pulse);

  // Capa dourada/âmbar aberta
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-11, -7, 22, 15, 3);
  ctx.fill();
  ctx.stroke();

  // Páginas abertas brancas brilhantes (esquerda e direita)
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.moveTo(-9, -5.5);
  ctx.quadraticCurveTo(-4.5, -7.5, 0, -4.5);
  ctx.lineTo(0, 6);
  ctx.quadraticCurveTo(-4.5, 4, -9, 6);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(9, -5.5);
  ctx.quadraticCurveTo(4.5, -7.5, 0, -4.5);
  ctx.lineTo(0, 6);
  ctx.quadraticCurveTo(4.5, 4, 9, 6);
  ctx.closePath();
  ctx.fill();

  // Cruzinha dourada no centro da Palavra
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(0, -3.5);
  ctx.lineTo(0, 4);
  ctx.moveTo(-3, -1);
  ctx.lineTo(3, -1);
  ctx.stroke();

  ctx.restore();
}

// 4. OS 5 ITENS BÍBLICOS HD (Pão da Vida, Água da Vida, Azeite, Maná, Coroa da Vida)
export function drawFruitHD(ctx, x, y, type, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (type === 'bread') {
    // PÃO DA VIDA (João 6:35) — pão artesanal dourado quente
    const g = ctx.createRadialGradient(-3, -4, 2, 0, 2, 15);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.45, '#f59e0b');
    g.addColorStop(1, '#92400e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Cortes clássicos do pão
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    [-5, 0, 5].forEach((ox) => {
      ctx.beginPath();
      ctx.moveTo(ox - 1.5, -2.5);
      ctx.lineTo(ox + 1.5, 2.5);
      ctx.stroke();
    });
  } else if (type === 'water') {
    // ÁGUA DA VIDA (João 4:14) — gota cristalina luminosa
    const g = ctx.createRadialGradient(-3, 0, 2, 0, 3, 14);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, '#38bdf8');
    g.addColorStop(1, '#0369a1');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.bezierCurveTo(11, -1, 12, 11, 0, 12.5);
    ctx.bezierCurveTo(-12, 11, -11, -1, 0, -13);
    ctx.fill();
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Reflexo cristalino
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(-3.8, 1.5, 2.2, 4.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'oil') {
    // AZEITE DA UNÇÃO (Salmos 23:5) — botija dourada luminosa
    const g = ctx.createRadialGradient(-3, 1, 2, 0, 4, 13);
    g.addColorStop(0, '#fef9c3');
    g.addColorStop(0.45, '#eab308');
    g.addColorStop(1, '#854d0e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 4.5, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    // Gargalo da botija
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-3.5, -8.5, 7, 6);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(0, -8.5, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Alça lateral
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8.5, 1, 4, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (type === 'manna') {
    // MANÁ DO CÉU (Êxodo 16:31) — cestinho com maná brilhante
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(11, 0);
    ctx.lineTo(8, 11);
    ctx.lineTo(-8, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Grãos/pãezinhos luminosos de maná
    [[-5.5, -2], [0, -4.5], [5.5, -2], [-2.8, -0.5], [3, -0.5]].forEach(([mx, my]) => {
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  } else {
    // COROA DA VIDA (Tiago 1:12) — coroa dourada real com gemas
    const g = ctx.createLinearGradient(0, -11, 0, 10);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.5, '#facc15');
    g.addColorStop(1, '#b45309');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, 9);
    ctx.lineTo(-12, -5);
    ctx.lineTo(-5, 1);
    ctx.lineTo(0, -10);
    ctx.lineTo(5, 1);
    ctx.lineTo(12, -5);
    ctx.lineTo(11, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gemas brilhantes
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 4, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-6, 4.5, 1.8, 0, Math.PI * 2);
    ctx.arc(6, 4.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
