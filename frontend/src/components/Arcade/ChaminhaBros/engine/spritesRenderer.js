// ═══════════════════════════════════════════════════════════════════
// RENDERIZADOR CANVAS 2D HD — Chaminha Bros.
// Cenário cinematográfico em paralaxe 4 camadas + Tileset HD detalhado
// + Sprites reais dos gabaritos com animação viva em Heróis, Vilões e Itens
// ═══════════════════════════════════════════════════════════════════

import { getSprite } from './spriteBank';

export const TILE = 36;

export function drawBackground(ctx, w, h, camX, theme, time) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === 'fortress') {
    skyGrad.addColorStop(0, '#13111c');
    skyGrad.addColorStop(0.6, '#231f36');
    skyGrad.addColorStop(1, '#312b48');
  } else if (theme === 'airship') {
    skyGrad.addColorStop(0, '#1f0d24');
    skyGrad.addColorStop(0.45, '#581c3a');
    skyGrad.addColorStop(0.8, '#9a3412');
    skyGrad.addColorStop(1, '#c2410c');
  } else if (theme === 'eden_sunset') {
    skyGrad.addColorStop(0, '#0ea5e9');
    skyGrad.addColorStop(0.45, '#7dd3fc');
    skyGrad.addColorStop(0.75, '#fde68a');
    skyGrad.addColorStop(1, '#fdba74');
  } else {
    skyGrad.addColorStop(0, '#0284c7');
    skyGrad.addColorStop(0.42, '#38bdf8');
    skyGrad.addColorStop(0.78, '#bae6fd');
    skyGrad.addColorStop(1, '#fef9c3');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  if (theme === 'fortress') {
    // Arcos de pedra e tochas flamejantes animadas
    const archSpacing = 140;
    const offX = -(camX * 0.28) % archSpacing;
    for (let x = offX - archSpacing; x < w + archSpacing; x += archSpacing) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.beginPath();
      ctx.arc(x + 70, h - 180, 42, Math.PI, 0);
      ctx.lineTo(x + 112, h);
      ctx.lineTo(x + 28, h);
      ctx.closePath();
      ctx.fill();

      // Tocha na coluna
      const tx = x + 14;
      const ty = h - 220;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 3, ty, 6, 18);
      const flick = Math.sin(time * 14 + x) * 2.5;
      const glow = ctx.createRadialGradient(tx, ty - 4, 2, tx, ty - 4, 34);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.3)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tx, ty - 4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(tx, ty - 5, 5, 9 + flick * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Sol radiante + Raios de luz volumétricos giratórios
  const sunX = w * 0.68 - ((camX * 0.025) % 100);
  const sunY = theme === 'airship' ? h * 0.26 : h * 0.24;

  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(time * 0.04);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = theme === 'airship' ? 'rgba(251, 146, 60, 0.07)' : 'rgba(254, 249, 195, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -260);
    ctx.lineTo(22, -260);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 92);
  sunGrad.addColorStop(0, theme === 'airship' ? 'rgba(251, 146, 60, 0.95)' : 'rgba(255, 251, 235, 0.98)');
  sunGrad.addColorStop(0.45, theme === 'airship' ? 'rgba(249, 115, 22, 0.35)' : 'rgba(254, 240, 138, 0.45)');
  sunGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 92, 0, Math.PI * 2);
  ctx.fill();

  // Nuvens fofinhas com sombra suave (paralaxe 0.12)
  for (let i = 0; i < 6; i++) {
    const cx = (((i * 215 - camX * 0.12) % (w + 260)) + (w + 260)) % (w + 260) - 90;
    const cy = 42 + (i % 3) * 32 + Math.sin(time * 0.7 + i) * 3;
    ctx.fillStyle = theme === 'airship' ? 'rgba(253, 186, 116, 0.2)' : 'rgba(224, 242, 254, 0.75)';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 18, 0, Math.PI * 2);
    ctx.arc(cx + 20, cy - 4, 24, 0, Math.PI * 2);
    ctx.arc(cx + 42, cy + 4, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme === 'airship' ? 'rgba(254, 215, 170, 0.22)' : 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.arc(cx + 20, cy - 8, 22, 0, Math.PI * 2);
    ctx.arc(cx + 40, cy, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  if (theme === 'airship') {
    // Nuvens tempestuosas em camadas sob a Barca das Sombras
    ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
    for (let i = 0; i < 9; i++) {
      const cx = (((i * 140 - camX * 0.38) % (w + 220)) + (w + 220)) % (w + 220) - 80;
      ctx.beginPath();
      ctx.arc(cx, h - 18, 52, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Camada 1: Montanhas suaves ao longe (paralaxe 0.14)
  ctx.fillStyle = theme === 'eden_sunset' ? 'rgba(52, 211, 153, 0.45)' : 'rgba(56, 189, 248, 0.35)';
  for (let i = -1; i < 5; i++) {
    const mx = i * 300 - ((camX * 0.14) % 300);
    ctx.beginPath();
    ctx.moveTo(mx - 40, h - 60);
    ctx.quadraticCurveTo(mx + 110, h - 245, mx + 260, h - 60);
    ctx.closePath();
    ctx.fill();
  }

  // Camada 2: Colinas médias verde-claro + Riacho Cristalino brilhante (paralaxe 0.24)
  ctx.fillStyle = theme === 'eden_sunset' ? '#6ee7b7' : '#86efac';
  for (let i = -1; i < 6; i++) {
    const hx = i * 250 - ((camX * 0.24) % 250);
    ctx.beginPath();
    ctx.ellipse(hx + 125, h - 52, 160, 108, 0, Math.PI, 0);
    ctx.fill();
  }

  // Riacho cristalino serpenteando ao fundo
  const riverGrad = ctx.createLinearGradient(0, h - 115, 0, h - 55);
  riverGrad.addColorStop(0, '#7dd3fc');
  riverGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = riverGrad;
  ctx.fillRect(0, h - 102, w, 34);
  // Reflexos cintilantes no riacho
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 10; i++) {
    const rx = (((i * 95 - camX * 0.3) % (w + 90)) + (w + 90)) % (w + 90) - 30;
    const rw = 16 + Math.sin(time * 3 + i) * 6;
    ctx.fillRect(rx, h - 94 + (i % 3) * 8, rw, 2.5);
  }

  // Camada 3: Colinas próximas verde-esmeralda + Árvores Frutíferas detalhadas + Flores (paralaxe 0.42)
  for (let i = -1; i < 7; i++) {
    const hx = i * 210 - ((camX * 0.42) % 210);
    const hillGrad = ctx.createLinearGradient(0, h - 120, 0, h - 20);
    hillGrad.addColorStop(0, '#34d399');
    hillGrad.addColorStop(1, '#059669');
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.ellipse(hx + 105, h - 32, 130, 72, 0, Math.PI, 0);
    ctx.fill();

    // Borda superior iluminada da colina
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(hx + 105, h - 32, 128, 70, 0, Math.PI + 0.25, -0.25);
    ctx.stroke();

    // Árvore frutífera detalhada balançando suavemente
    const sway = Math.sin(time * 1.8 + i) * 2;
    const tx = hx + 105;
    const ty = h - 100;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tx - 6, ty - 24, 12, 32);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(tx - 4, ty - 24, 4, 30);

    // Copa em 3 camadas
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.arc(tx + sway, ty - 34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(tx - 11 + sway, ty - 30, 17, 0, Math.PI * 2);
    ctx.arc(tx + 12 + sway, ty - 31, 16, 0, Math.PI * 2);
    ctx.arc(tx + sway, ty - 42, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6ee7b7';
    ctx.beginPath();
    ctx.arc(tx - 5 + sway, ty - 46, 9, 0, Math.PI * 2);
    ctx.fill();

    // Frutinhas douradas/laranja na árvore
    ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#f97316';
    ctx.beginPath();
    ctx.arc(tx - 10 + sway, ty - 32, 3.8, 0, Math.PI * 2);
    ctx.arc(tx + 9 + sway, ty - 36, 3.8, 0, Math.PI * 2);
    ctx.arc(tx + 1 + sway, ty - 24, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Arbustinho florido na base da colina
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(hx + 36, h - 74, 12, 0, Math.PI * 2);
    ctx.arc(hx + 49, h - 71, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(hx + 34, h - 76, 2.5, 0, Math.PI * 2);
    ctx.arc(hx + 48, h - 73, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pólen dourado / luzinhas vivas flutuando no Jardim do Éden
  ctx.fillStyle = 'rgba(254, 249, 195, 0.78)';
  for (let i = 0; i < 14; i++) {
    const px = (((i * 77 + time * 12 - camX * 0.55) % (w + 40)) + (w + 40)) % (w + 40) - 20;
    const py = 75 + ((i * 53) % (h - 160)) + Math.sin(time * 2.2 + i) * 8;
    ctx.beginPath();
    ctx.arc(px, py, 1.8 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTile(ctx, ch, sx, sy, theme, time) {
  if (ch === 'G') {
    // Bloco de grama e terra em camadas onduladas (estilo gabarito Jardim do Éden)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(sx, sy + 10, TILE, 14);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(sx + 2, sy + 12, TILE - 4, 6);
    // Pedrinhas sutis na terra
    ctx.fillStyle = 'rgba(254, 215, 170, 0.22)';
    ctx.fillRect(sx + 6, sy + 24, 5, 3);
    ctx.fillRect(sx + 22, sy + 19, 6, 3);

    // Grama verde vibrante no topo com tufos pendentes
    ctx.fillStyle = '#15803d';
    ctx.fillRect(sx, sy, TILE, 11);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(sx, sy, TILE, 7);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(sx, sy, TILE, 3);
    // Recorte ondulado da grama pendendo sobre a terra
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(sx + 6, sy + 11, 5, 0, Math.PI);
    ctx.arc(sx + 18, sy + 11, 6, 0, Math.PI);
    ctx.arc(sx + 30, sy + 11, 5, 0, Math.PI);
    ctx.fill();
    return;
  }

  if (ch === 'H') {
    ctx.fillStyle = theme === 'airship' ? '#78350f' : '#334155';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = theme === 'airship' ? '#b45309' : '#64748b';
    ctx.fillRect(sx + 3, sy + 3, TILE - 6, TILE - 6);
    ctx.fillStyle = theme === 'airship' ? '#d97706' : '#94a3b8';
    ctx.fillRect(sx + 3, sy + 3, TILE - 6, 4);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(sx + 0.8, sy + 0.8, TILE - 1.6, TILE - 1.6);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(sx + 5, sy + 5, 3, 3);
    ctx.fillRect(sx + TILE - 8, sy + 5, 3, 3);
    ctx.fillRect(sx + 5, sy + TILE - 8, 3, 3);
    ctx.fillRect(sx + TILE - 8, sy + TILE - 8, 3, 3);
    return;
  }

  if (ch === 'B') {
    // Tijolo dourado chanfrado 3D
    ctx.fillStyle = '#b45309';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, TILE / 2 - 3);
    ctx.fillRect(sx + 2, sy + TILE / 2 + 1, TILE - 4, TILE / 2 - 3);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, 3);
    ctx.fillRect(sx + 2, sy + TILE / 2 + 1, TILE - 4, 2.5);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(sx + 0.8, sy + 0.8, TILE - 1.6, TILE - 1.6);
    ctx.beginPath();
    ctx.moveTo(sx, sy + TILE / 2);
    ctx.lineTo(sx + TILE, sy + TILE / 2);
    ctx.moveTo(sx + TILE / 2, sy);
    ctx.lineTo(sx + TILE / 2, sy + TILE / 2);
    ctx.moveTo(sx + TILE / 4, sy + TILE / 2);
    ctx.lineTo(sx + TILE / 4, sy + TILE);
    ctx.stroke();
    return;
  }

  if (ch === '?' || ch === 'P' || ch === 'W' || ch === 'F' || ch === 'S' || ch === 'M') {
    // Bloco '?' dourado brilhante com rebites nos 4 cantos
    const pulse = Math.sin(time * 6) * 1.4;
    const grad = ctx.createLinearGradient(sx, sy, sx, sy + TILE);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, '#facc15');
    grad.addColorStop(1, '#eab308');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(sx + 1, sy + 1, TILE - 2, TILE - 2, 5);
    ctx.fill();
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 4 Rebites
    ctx.fillStyle = '#a16207';
    ctx.fillRect(sx + 4, sy + 4, 3, 3);
    ctx.fillRect(sx + TILE - 7, sy + 4, 3, 3);
    ctx.fillRect(sx + 4, sy + TILE - 7, 3, 3);
    ctx.fillRect(sx + TILE - 7, sy + TILE - 7, 3, 3);
    // Símbolo '?' com sombra
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(120, 53, 15, 0.35)';
    ctx.fillText('?', sx + TILE / 2 + 1.2, sy + TILE / 2 + 2.2 + pulse * 0.4);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('?', sx + TILE / 2, sy + TILE / 2 + 1 + pulse * 0.4);
    return;
  }

  if (ch === 'U') {
    ctx.fillStyle = '#78716c';
    ctx.beginPath();
    ctx.roundRect(sx + 1, sy + 1, TILE - 2, TILE - 2, 4);
    ctx.fill();
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#57534e';
    ctx.fillRect(sx + 5, sy + 5, 3, 3);
    ctx.fillRect(sx + TILE - 8, sy + 5, 3, 3);
    return;
  }

  if (ch === '=') {
    // Ponte de madeira com tábuas individuais e pregos
    ctx.fillStyle = '#92400e';
    ctx.fillRect(sx, sy, TILE, 13);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(sx + 2, sy + 2, TILE / 2 - 3, 8);
    ctx.fillRect(sx + TILE / 2 + 1, sy + 2, TILE / 2 - 3, 8);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, 2);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(sx + 0.5, sy + 0.5, TILE - 1, 12);
    return;
  }

  if (ch === 'T' || ch === 't' || ch === 'p' || ch === 'q') {
    // Tubo de Jardim Esmeralda com gradiente cilíndrico + vinha decorativa!
    const isTop = ch === 'T' || ch === 't';
    const isLeft = ch === 'T' || ch === 'p';
    const pGrad = ctx.createLinearGradient(sx, sy, sx + TILE, sy);
    if (isLeft) {
      pGrad.addColorStop(0, '#047857');
      pGrad.addColorStop(0.35, '#34d399');
      pGrad.addColorStop(0.75, '#10b981');
      pGrad.addColorStop(1, '#059669');
    } else {
      pGrad.addColorStop(0, '#059669');
      pGrad.addColorStop(0.6, '#047857');
      pGrad.addColorStop(1, '#064e3b');
    }
    ctx.fillStyle = pGrad;
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.strokeStyle = '#022c22';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(sx + 0.5, sy + 0.5, TILE - 1, TILE - 1);

    // Vinha / folhinha enrolada no corpo do tubo (como no gabarito Jardim do Éden)
    if (!isTop && isLeft) {
      ctx.strokeStyle = '#065f46';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + 4, sy + 10);
      ctx.quadraticCurveTo(sx + 20, sy + 20, sx + TILE, sy + 14);
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(sx + 16, sy + 15, 5, 3, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isTop) {
      ctx.fillStyle = pGrad;
      const rx = isLeft ? sx - 4 : sx;
      const rw = TILE + 4;
      ctx.fillRect(rx, sy, rw, 14);
      ctx.fillStyle = 'rgba(167, 243, 208, 0.38)';
      ctx.fillRect(rx + 2, sy + 2, rw - 4, 3);
      ctx.strokeStyle = '#022c22';
      ctx.strokeRect(rx + 0.8, sy + 0.8, rw - 1.6, 12.4);
    }
    return;
  }

  if (ch === '^') {
    // Trampolim Flor-Cogumelo vibrante
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;
    ctx.fillRect(sx + 12, sy + 16, 12, 20);
    ctx.strokeRect(sx + 12, sy + 16, 12, 20);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(sx + TILE / 2, sy + 16, 18, 12, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#7f1d1d';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx + 11, sy + 11, 3.2, 0, Math.PI * 2);
    ctx.arc(sx + 24, sy + 12, 2.8, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (ch === 'C') {
    const spinW = Math.max(4, Math.abs(Math.cos(time * 4.5 + sx * 0.05)) * 12);
    const cx = sx + TILE / 2;
    const cy = sy + TILE / 2 + Math.sin(time * 3.5 + sx * 0.05) * 2.5;
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(cx, cy, spinW, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (spinW > 6) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(cx, cy, spinW * 0.55, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (ch === 'X') {
    const cx = sx + TILE / 2;
    const glow = ctx.createRadialGradient(cx, sy - 8, 6, cx, sy - 8, 52);
    glow.addColorStop(0, 'rgba(255, 251, 235, 0.98)');
    glow.addColorStop(0.5, 'rgba(250, 204, 21, 0.55)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, sy - 8, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2;
    ctx.fillRect(sx - 7, sy - 36, 11, 72);
    ctx.strokeRect(sx - 7, sy - 36, 11, 72);
    ctx.fillRect(sx + TILE - 4, sy - 36, 11, 72);
    ctx.strokeRect(sx + TILE - 4, sy - 36, 11, 72);
    ctx.beginPath();
    ctx.arc(cx, sy - 36, TILE / 2 + 1, Math.PI, 0);
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();

    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.ellipse(cx, sy - 6, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHero(ctx, player, heroCfg, time) {
  const { x, y, w, h, facing, form, vx, vy, onGround, invulnTimer, starTimer, statueTimer, spinTimer, flyTimer } = player;

  if (invulnTimer > 0 && Math.floor(invulnTimer * 16) % 2 === 0) return;

  const isMoving = onGround && Math.abs(vx) > 18;
  const runStride = Math.floor(time * (Math.abs(vx) > 220 ? 13 : 9)) % 2;

  // Seleção natural de pose: parado usa SEMPRE idle34 (relaxado/respirando, sem mão estendida travada!)
  let spriteKey = `${heroCfg.id}:${form || 'small'}`;
  if (statueTimer > 0) {
    spriteKey = `${heroCfg.id}:rocha`;
  } else if (form === 'aguia' && (!onGround || flyTimer > 0) && getSprite(`${heroCfg.id}:fly`)) {
    spriteKey = `${heroCfg.id}:fly`;
  } else if (form === 'small' || form === 'super') {
    if (!onGround) {
      spriteKey = `${heroCfg.id}:jump`;
    } else if (isMoving) {
      spriteKey = runStride === 0 ? `${heroCfg.id}:run` : `${heroCfg.id}:idle34`;
    } else {
      spriteKey = `${heroCfg.id}:idle34`;
    }
  }

  const img = getSprite(spriteKey) || getSprite(`${heroCfg.id}:${form}`) || getSprite(`${heroCfg.id}:super`);

  ctx.save();
  const footX = x + w / 2;
  const footY = y + h + 2;
  ctx.translate(footX, footY);

  // Sombra dinâmica real no chão quando apoiado
  if (onGround) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -1, form === 'small' ? 12 : 16, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aura Coluna de Fogo (invencibilidade)
  if (starTimer > 0) {
    const aura = ctx.createRadialGradient(0, -h / 2, 6, 0, -h / 2, h * 0.95);
    const hue = Math.floor(time * 360) % 360;
    aura.addColorStop(0, `hsla(${hue}, 100%, 75%, 0.78)`);
    aura.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -h / 2, h * 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  if (spinTimer > 0) {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 1.1, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (facing < 0) ctx.scale(-1, 1);

  // Respiração orgânica contínua parado + passada elástica correndo + squash & stretch no pulo
  const breathWave = Math.sin(time * 4.2);
  const idleBreathY = !isMoving && onGround ? 1 + breathWave * 0.045 : 1;
  const idleBreathX = !isMoving && onGround ? 1 - breathWave * 0.032 : 1;
  const runBob = isMoving ? (runStride === 0 ? -4.5 : -0.5) : 0;
  const runTilt = isMoving ? (runStride === 0 ? 0.08 : -0.02) : !onGround ? (vy < 0 ? -0.05 : 0.06) : breathWave * 0.015;
  const jumpSX = !onGround ? (vy < -140 ? 0.92 : 1.05) : idleBreathX;
  const jumpSY = !onGround ? (vy < -140 ? 1.08 : 0.95) : idleBreathY;

  ctx.translate(0, runBob);
  ctx.rotate(runTilt);
  ctx.scale(jumpSX, jumpSY);

  if (img) {
    const targetH = form === 'small' ? 42 : 60;
    const drawW = (img.naturalWidth / img.naturalHeight) * targetH;
    ctx.drawImage(img, -drawW / 2, -targetH, drawW, targetH);
  } else {
    ctx.fillStyle = heroCfg.color;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawEnemy(ctx, enemy, time) {
  if (!enemy.alive && enemy.squishTimer <= 0) return;
  if (enemy.type === 'planta' && enemy.plantState === 'hidden') return;

  let key = `enemy:${enemy.type}`;
  if (enemy.type === 'fagulha' && enemy.squishTimer > 0) key = 'enemy:fagulha_squish';
  if (enemy.type === 'carapaca' && enemy.inShell) key = 'enemy:carapaca_shell';

  const img = getSprite(key);

  ctx.save();

  // Clipping real na boca do tubo para a Planta de Espinho sumir 100% dentro do cano!
  if (enemy.type === 'planta' && typeof enemy.pipeTopY === 'number') {
    ctx.beginPath();
    ctx.rect(enemy.x - 24, enemy.pipeTopY - 90, enemy.w + 48, 90);
    ctx.clip();
  }

  const footX = enemy.x + enemy.w / 2;
  const footY = enemy.y + enemy.h + 2;
  ctx.translate(footX, footY);

  // Sombra dinâmica no chão para vilões terrestres
  if (enemy.type !== 'planta' && enemy.type !== 'pedra' && enemy.type !== 'medo') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -1, enemy.isBoss ? 22 : 14, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aura sombria pulsante no Chefe Medo
  if (enemy.type === 'medo' && enemy.alive) {
    const mGlow = ctx.createRadialGradient(0, -34, 8, 0, -34, 48);
    mGlow.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
    mGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = mGlow;
    ctx.beginPath();
    ctx.arc(0, -34, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  if (enemy.vx > 0 && enemy.type !== 'pedra' && enemy.type !== 'planta') {
    ctx.scale(-1, 1);
  }

  if (enemy.hurtTimer > 0 && Math.floor(time * 20) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  // Animação viva para CADA tipo de vilão (marcha elástica, mordida, giro de casco, flutuação!)
  const phase = time * 11 + (enemy.x * 0.04);
  if (enemy.type === 'fagulha' && enemy.squishTimer <= 0) {
    const hop = Math.abs(Math.sin(phase)) * -4.5;
    const tilt = Math.sin(phase) * 0.12;
    const stretch = 1 + Math.sin(phase * 2) * 0.05;
    ctx.translate(0, hop);
    ctx.rotate(tilt);
    ctx.scale(2 - stretch, stretch);
  } else if (enemy.type === 'carapaca') {
    if (enemy.inShell && enemy.shellSliding) {
      // Casco girando veloz!
      ctx.translate(0, -14);
      ctx.rotate(time * 18);
      ctx.translate(0, 14);
    } else if (!enemy.inShell) {
      const hop = Math.abs(Math.sin(phase * 0.9)) * -3.5;
      const tilt = Math.sin(phase * 0.9) * 0.09;
      ctx.translate(0, hop);
      ctx.rotate(tilt);
    }
  } else if (enemy.type === 'planta') {
    // Mordida animada da Planta de Espinho!
    const chomp = Math.sin(time * 9) * 0.07;
    ctx.scale(1 + chomp, 1 - chomp);
  } else if (enemy.type === 'sentinela') {
    const stomp = Math.abs(Math.sin(time * 9)) * -5;
    const tilt = Math.sin(time * 9) * 0.09;
    ctx.translate(0, stomp);
    ctx.rotate(tilt);
  } else if (enemy.type === 'medo') {
    ctx.translate(0, Math.sin(time * 5.2) * 6);
    ctx.rotate(Math.sin(time * 3.5) * 0.07);
  }

  if (img) {
    const targetH =
      enemy.type === 'sentinela'
        ? 64
        : enemy.type === 'medo'
        ? 68
        : enemy.type === 'pedra'
        ? 46
        : enemy.type === 'planta'
        ? 44
        : enemy.type === 'fagulha' && enemy.squishTimer > 0
        ? 20
        : enemy.type === 'carapaca' && enemy.inShell
        ? 30
        : 40;
    const drawW = (img.naturalWidth / img.naturalHeight) * targetH;
    ctx.drawImage(img, -drawW / 2, -targetH, drawW, targetH);
  } else {
    ctx.fillStyle = '#475569';
    ctx.fillRect(-enemy.w / 2, -enemy.h, enemy.w, enemy.h);
  }

  ctx.restore();

  if (enemy.isBoss && enemy.alive) {
    const bw = 58;
    const bx = enemy.x + enemy.w / 2 - bw / 2;
    const by = enemy.y - 20;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(bx - 2, by - 2, bw + 4, 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(bx, by, (bw * Math.max(0, enemy.hp)) / enemy.maxHp, 6);
  }
}

export function drawPickup(ctx, item, time) {
  const img = getSprite(`item:${item.kind}`);
  const cx = item.x + item.w / 2;
  const cy = item.y + item.h / 2 + Math.sin(time * 5.5) * 3;

  ctx.save();
  ctx.translate(cx, cy);

  // Halo dourado radiante atrás dos power-ups (destaca o Pão da Vida, Palavra Viva e Asas!)
  const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 22);
  aura.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
  aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  const pulse = 1 + Math.sin(time * 6) * 0.06;
  ctx.scale(pulse, pulse);

  if (img) {
    const size = 34;
    const drawW = (img.naturalWidth / img.naturalHeight) * size;
    ctx.drawImage(img, -drawW / 2, -size / 2, drawW, size);
  } else {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
