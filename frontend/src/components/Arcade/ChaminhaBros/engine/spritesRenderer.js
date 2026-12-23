// ═══════════════════════════════════════════════════════════════════
// RENDERIZADOR CANVAS 2D HD — Chaminha Bros.
// Fiel aos gabaritos aprovados (Chaminha, Brasinha, Princesa Lívia,
// 9 Formas, Inimigos, Chefes e Cenário em Paralaxe do Jardim do Éden)
// ═══════════════════════════════════════════════════════════════════

export const TILE = 36;

export function drawBackground(ctx, w, h, camX, theme, time) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === 'fortress') {
    skyGrad.addColorStop(0, '#1e1b2e');
    skyGrad.addColorStop(1, '#312e47');
  } else if (theme === 'airship') {
    skyGrad.addColorStop(0, '#2a1228');
    skyGrad.addColorStop(0.55, '#581c3a');
    skyGrad.addColorStop(1, '#9a3412');
  } else if (theme === 'eden_sunset') {
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(0.55, '#fde68a');
    skyGrad.addColorStop(1, '#fed7aa');
  } else {
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(0.65, '#bae6fd');
    skyGrad.addColorStop(1, '#fef9c3');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  if (theme === 'fortress') {
    // Tijolos de pedra ao fundo com tochas suaves
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    const offX = -(camX * 0.25) % 48;
    for (let y = 0; y < h; y += 28) {
      for (let x = offX - 48; x < w + 48; x += 48) {
        ctx.strokeRect(x + ((y / 28) % 2) * 24, y, 48, 28);
      }
    }
    return;
  }

  // Sol / lua radiante
  const sunX = w * 0.72 - (camX * 0.03) % 120;
  const sunY = theme === 'airship' ? h * 0.22 : h * 0.2;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 72);
  sunGrad.addColorStop(0, theme === 'airship' ? 'rgba(251, 146, 60, 0.9)' : 'rgba(254, 249, 195, 0.95)');
  sunGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
  ctx.fill();

  // Nuvens em paralaxe lenta
  ctx.fillStyle = theme === 'airship' ? 'rgba(253, 186, 116, 0.22)' : 'rgba(255, 255, 255, 0.82)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 210 - camX * 0.14) % (w + 260) + (w + 260)) % (w + 260) - 100;
    const cy = 44 + (i % 3) * 34 + Math.sin(time * 0.8 + i) * 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy - 8, 24, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  if (theme === 'airship') {
    // Nuvens baixas tempestuosas sob a Barca
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    for (let i = 0; i < 9; i++) {
      const cx = ((i * 150 - camX * 0.35) % (w + 220) + (w + 220)) % (w + 220) - 80;
      ctx.beginPath();
      ctx.arc(cx, h - 22, 48, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Colinas distantes (paralaxe 0.22)
  ctx.fillStyle = theme === 'eden_sunset' ? '#34d399' : '#4ade80';
  for (let i = -1; i < 6; i++) {
    const hx = i * 260 - ((camX * 0.22) % 260);
    ctx.beginPath();
    ctx.ellipse(hx + 130, h - 42, 165, 115, 0, Math.PI, 0);
    ctx.fill();
  }

  // Colinas próximas + árvores frutíferas (paralaxe 0.42)
  ctx.fillStyle = '#10b981';
  for (let i = -1; i < 7; i++) {
    const hx = i * 220 - ((camX * 0.42) % 220);
    ctx.beginPath();
    ctx.ellipse(hx + 110, h - 28, 130, 74, 0, Math.PI, 0);
    ctx.fill();

    // Árvore frutífera sutil no topo da colina
    if (i % 2 === 0) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(hx + 104, h - 114, 10, 26);
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.arc(hx + 109, h - 122, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(hx + 102, h - 122, 3.5, 0, Math.PI * 2);
      ctx.arc(hx + 116, h - 118, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10b981';
    }
  }
}

export function drawTile(ctx, ch, sx, sy, theme, time) {
  if (ch === 'G') {
    // Bloco de grama e terra do Jardim do Éden
    ctx.fillStyle = '#92400e';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(sx + 3, sy + 11, TILE - 6, TILE - 14);
    // Grama verde vibrante no topo
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(sx, sy, TILE, 10);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(sx, sy, TILE, 4);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 0.5, sy + 0.5, TILE - 1, TILE - 1);
    return;
  }

  if (ch === 'H') {
    // Bloco de pedra / casco da Barca
    ctx.fillStyle = theme === 'airship' ? '#78350f' : '#475569';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = theme === 'airship' ? '#92400e' : '#64748b';
    ctx.fillRect(sx + 3, sy + 3, TILE - 6, TILE - 6);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
    // Rebites
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx + 5, sy + 5, 3, 3);
    ctx.fillRect(sx + TILE - 8, sy + 5, 3, 3);
    return;
  }

  if (ch === 'B') {
    // Tijolo dourado quebrável
    ctx.fillStyle = '#d97706';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, TILE / 2 - 3);
    ctx.fillRect(sx + 2, sy + TILE / 2 + 1, TILE - 4, TILE / 2 - 3);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
    ctx.beginPath();
    ctx.moveTo(sx, sy + TILE / 2);
    ctx.lineTo(sx + TILE, sy + TILE / 2);
    ctx.moveTo(sx + TILE / 2, sy);
    ctx.lineTo(sx + TILE / 2, sy + TILE / 2);
    ctx.stroke();
    return;
  }

  if (ch === '?' || ch === 'P' || ch === 'W' || ch === 'F' || ch === 'S' || ch === 'M') {
    // Bloco '?' dourado pulsante
    const pulse = Math.sin(time * 6) * 1.2;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx + 3, sy + 3, TILE - 6, 6);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', sx + TILE / 2, sy + TILE / 2 + 1 + pulse * 0.5);
    return;
  }

  if (ch === 'U') {
    // Bloco usado (bronze)
    ctx.fillStyle = '#78716c';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
    return;
  }

  if (ch === '=') {
    // Ponte de madeira
    ctx.fillStyle = '#b45309';
    ctx.fillRect(sx, sy, TILE, 12);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(sx + 2, sy + 2, TILE - 4, 4);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 0.5, sy + 0.5, TILE - 1, 11);
    return;
  }

  if (ch === 'T' || ch === 't' || ch === 'p' || ch === 'q') {
    // Tubo de Jardim Esmeralda
    const isTop = ch === 'T' || ch === 't';
    const isLeft = ch === 'T' || ch === 'p';
    ctx.fillStyle = '#059669';
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = isLeft ? '#34d399' : '#047857';
    ctx.fillRect(sx + (isLeft ? 5 : TILE - 10), sy, 8, TILE);
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
    if (isTop) {
      ctx.fillStyle = '#10b981';
      ctx.fillRect(sx - (isLeft ? 3 : 0), sy, TILE + 3, 12);
      ctx.strokeRect(sx - (isLeft ? 3 : 0) + 1, sy + 1, TILE + 1, 10);
    }
    return;
  }

  if (ch === '^') {
    // Trampolim Flor-Cogumelo
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(sx + 12, sy + 16, 12, 20);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(sx + TILE / 2, sy + 16, 17, 11, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx + 11, sy + 11, 3, 0, Math.PI * 2);
    ctx.arc(sx + 24, sy + 12, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (ch === 'C') {
    // Moeda ChaminhaCoin girando
    const spinW = Math.max(4, Math.abs(Math.cos(time * 4.5 + sx * 0.05)) * 12);
    const cx = sx + TILE / 2;
    const cy = sy + TILE / 2 + Math.sin(time * 3.5 + sx * 0.05) * 2.5;
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(cx, cy, spinW, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;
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
    // Portal da Luz (Arco Dourado Radiante)
    const cx = sx + TILE / 2;
    const glow = ctx.createRadialGradient(cx, sy - 8, 6, cx, sy - 8, 44);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    glow.addColorStop(0.55, 'rgba(249, 115, 22, 0.45)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, sy - 8, 44, 0, Math.PI * 2);
    ctx.fill();

    // Pilares do arco
    ctx.fillStyle = '#eab308';
    ctx.fillRect(sx - 6, sy - 34, 10, 70);
    ctx.fillRect(sx + TILE - 4, sy - 34, 10, 70);
    ctx.beginPath();
    ctx.arc(cx, sy - 34, TILE / 2 + 1, Math.PI, 0);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();

    // Chama central
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.ellipse(cx, sy - 6, 12, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHero(ctx, player, heroCfg, time) {
  const { x, y, w, h, facing, form, vx, vy, onGround, invulnTimer, starTimer, statueTimer, spinTimer } = player;

  if (invulnTimer > 0 && Math.floor(invulnTimer * 16) % 2 === 0) return;

  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.translate(cx, cy);
  if (facing < 0) ctx.scale(-1, 1);

  const isSmall = form === 'small';
  const isFire = form === 'palavra';
  const isWings = form === 'aguia' || form === 'armadura';
  const isArmor = form === 'armadura';
  const isHammer = form === 'guerreiro';
  const isStatue = statueTimer > 0;
  const isStar = starTimer > 0;

  // Aura Coluna de Fogo (invencibilidade)
  if (isStar) {
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, h * 0.9);
    const hue = Math.floor(time * 360) % 360;
    aura.addColorStop(0, `hsla(${hue}, 100%, 75%, 0.7)`);
    aura.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, h * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Efeito de giro das Asas de Águia
  if (spinTimer > 0) {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.95, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rocha Inabalável (estátua dourada/pedra)
  if (isStatue) {
    ctx.fillStyle = '#d6d3d1';
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
    return;
  }

  // Asas de Águia (Isaías 40:31) atrás do corpo
  if (isWings) {
    const flap = Math.sin(time * (onGround ? 6 : 22)) * (onGround ? 3 : 10);
    ctx.fillStyle = '#fef9c3';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    // Asa traseira
    ctx.beginPath();
    ctx.ellipse(-w * 0.55, -2 + flap * 0.5, 13, 7, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Asa dianteira
    ctx.beginPath();
    ctx.ellipse(-w * 0.42, 2 - flap * 0.5, 14, 7.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const walkCycle = onGround && Math.abs(vx) > 15 ? Math.sin(time * 16) * 4 : 0;

  if (heroCfg.id === 'livia') {
    // ── PRINCESA LÍVIA (Cabelos castanhos, vestido marfim/pêssego, coroa dourada) ──
    // Cabelo traseiro castanho ondulado
    ctx.fillStyle = '#6b3f26';
    ctx.beginPath();
    ctx.ellipse(-3, -h * 0.08, w * 0.56, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vestido
    ctx.fillStyle = isFire ? '#ffffff' : isArmor ? '#eab308' : isHammer ? '#1e3a8a' : '#fdba74';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-w * 0.3, -h * 0.05);
    ctx.lineTo(w * 0.3, -h * 0.05);
    ctx.lineTo(w * 0.54, h * 0.46);
    ctx.lineTo(-w * 0.54, h * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Painel frontal marfim do vestido
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath();
    ctx.moveTo(-w * 0.14, 0);
    ctx.lineTo(w * 0.14, 0);
    ctx.lineTo(w * 0.24, h * 0.45);
    ctx.lineTo(-w * 0.24, h * 0.45);
    ctx.closePath();
    ctx.fill();

    // Broche esmeralda
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(0, -h * 0.02, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Cabeça
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -h * 0.26, w * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Franja castanha
    ctx.fillStyle = '#6b3f26';
    ctx.beginPath();
    ctx.arc(0, -h * 0.31, w * 0.35, Math.PI, 0);
    ctx.fill();

    // Coroa dourada com esmeralda
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(-8, -h * 0.44);
    ctx.lineTo(-6, -h * 0.58);
    ctx.lineTo(0, -h * 0.5);
    ctx.lineTo(6, -h * 0.58);
    ctx.lineTo(8, -h * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(0, -h * 0.48, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Olhos expressivos
    ctx.fillStyle = '#3b1d0c';
    ctx.beginPath();
    ctx.ellipse(4, -h * 0.26, 2.3, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(4.8, -h * 0.28, 1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // ── CHAMINHA (#F97316) & BRASINHA (#10B981) ──
    const outerCol = isFire ? '#fef9c3' : heroCfg.color;
    const innerCol = isFire ? '#ffffff' : heroCfg.coreColor;

    // Botinhas de aventura
    ctx.fillStyle = heroCfg.id === 'brasinha' ? '#0f766e' : '#92400e';
    ctx.beginPath();
    ctx.ellipse(-6 + walkCycle, h * 0.42, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(6 - walkCycle, h * 0.42, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corpo em forma de chama viva
    ctx.fillStyle = outerCol;
    ctx.strokeStyle = heroCfg.id === 'brasinha' ? '#065f46' : '#9a3412';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.58);
    ctx.quadraticCurveTo(w * 0.62, -h * 0.15, w * 0.44, h * 0.34);
    ctx.quadraticCurveTo(0, h * 0.44, -w * 0.44, h * 0.34);
    ctx.quadraticCurveTo(-w * 0.62, -h * 0.15, 0, -h * 0.58);
    ctx.fill();
    ctx.stroke();

    // Núcleo luminoso
    ctx.fillStyle = innerCol;
    ctx.beginPath();
    ctx.ellipse(0, h * 0.04, w * 0.28, h * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cinto dourado (Chaminha) ou Lenço aventureiro (Brasinha) — apenas na forma Super+
    if (!isSmall) {
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-w * 0.36, h * 0.14, w * 0.72, 5);
      if (heroCfg.id === 'brasinha') {
        // Pontinha do lenço esvoaçando atrás
        ctx.beginPath();
        ctx.moveTo(-w * 0.3, h * 0.02);
        ctx.lineTo(-w * 0.65, h * 0.08 + Math.sin(time * 12) * 3);
        ctx.lineTo(-w * 0.3, h * 0.14);
        ctx.fill();
      }
    }

    // Armadura de Deus ou Elmo do Guerreiro da Fé
    if (isArmor) {
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-w * 0.34, h * 0.02, w * 0.68, h * 0.24);
      ctx.strokeRect(-w * 0.34, h * 0.02, w * 0.68, h * 0.24);
    }
    if (isHammer) {
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(0, -h * 0.22, w * 0.38, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Luvas brancas
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(w * 0.42, h * 0.08 - walkCycle * 0.4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Olhos expressivos + brilho
    ctx.fillStyle = '#291506';
    ctx.beginPath();
    ctx.ellipse(-2.5, -h * 0.1, 2.6, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(6.5, -h * 0.1, 2.6, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-1.8, -h * 0.13, 1.1, 0, Math.PI * 2);
    ctx.arc(7.2, -h * 0.13, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Sorriso
    ctx.strokeStyle = '#291506';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(2.5, -h * 0.02, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawEnemy(ctx, enemy, time) {
  if (!enemy.alive && enemy.squishTimer <= 0) return;

  ctx.save();
  const cx = enemy.x + enemy.w / 2;
  const cy = enemy.y + enemy.h / 2;
  ctx.translate(cx, cy);
  if (enemy.vx > 0) ctx.scale(-1, 1);

  if (enemy.type === 'fagulha') {
    const sy = enemy.squishTimer > 0 ? 0.35 : 1;
    ctx.scale(1, sy);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Olhos de brasa
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(-5, -2, 3, 0, Math.PI * 2);
    ctx.arc(5, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    // Sobrancelhas zangadas
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(-2, -4);
    ctx.moveTo(9, -6);
    ctx.lineTo(2, -4);
    ctx.stroke();
  } else if (enemy.type === 'carapaca') {
    if (enemy.inShell) {
      ctx.fillStyle = '#065f46';
      ctx.strokeStyle = '#022c22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 4, 15, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(0, 1, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Carapaça de Cinza andando
      ctx.fillStyle = '#065f46';
      ctx.beginPath();
      ctx.ellipse(4, 2, 12, 13, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(-7, -7, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-9, -8, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-10, 11, 8, 5);
      ctx.fillRect(2, 11, 8, 5);
    }
  } else if (enemy.type === 'planta') {
    // Planta de Espinho saindo do tubo
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(-4, 0, 8, enemy.h * 0.5);
    ctx.fillStyle = '#9333ea';
    ctx.strokeStyle = '#581c87';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -6, 13, 0.2 * Math.PI, 1.8 * Math.PI);
    ctx.lineTo(0, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-4, -10, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.type === 'pedra') {
    // Pedra de Tropeço (Thwomp)
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-11, -6, 7, 5);
    ctx.fillRect(4, -6, 7, 5);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(10, 8);
    ctx.stroke();
  } else if (enemy.type === 'sentinela') {
    // Chefe Mini-Fortaleza: Sentinela da Muralha
    const flash = enemy.hurtTimer > 0 && Math.floor(time * 20) % 2 === 0;
    ctx.fillStyle = flash ? '#fef08a' : '#78716c';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h, 12);
    ctx.fill();
    ctx.stroke();
    // Ombreiras de bronze
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(-enemy.w / 2 + 4, -8, 12, 0, Math.PI * 2);
    ctx.arc(enemy.w / 2 - 4, -8, 12, 0, Math.PI * 2);
    ctx.fill();
    // Olhos
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-12, -14, 8, 7);
    ctx.fillRect(4, -14, 8, 7);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, -12, 4, 4);
    ctx.fillRect(6, -12, 4, 4);
  } else if (enemy.type === 'medo') {
    // Chefe Mundo 1: Medo (Sombra do Mundo 1)
    const flash = enemy.hurtTimer > 0 && Math.floor(time * 20) % 2 === 0;
    const hover = Math.sin(time * 5) * 4;
    ctx.translate(0, hover);
    // Capa vermelho-carmesim
    ctx.fillStyle = flash ? '#ffffff' : '#dc2626';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -enemy.h * 0.45);
    ctx.lineTo(enemy.w * 0.56, enemy.h * 0.45);
    ctx.lineTo(-enemy.w * 0.56, enemy.h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cabeça sombria
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(0, -enemy.h * 0.22, 18, 0, Math.PI * 2);
    ctx.fill();
    // Olhos amarelos brilhantes
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-10, -enemy.h * 0.24);
    ctx.lineTo(-3, -enemy.h * 0.2);
    ctx.lineTo(-9, -enemy.h * 0.16);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -enemy.h * 0.24);
    ctx.lineTo(3, -enemy.h * 0.2);
    ctx.lineTo(9, -enemy.h * 0.16);
    ctx.fill();
    // Cetro brilhante
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, 18);
    ctx.lineTo(-22, -20);
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(-22, -24, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Barra de vida dos Chefes
  if (enemy.isBoss && enemy.alive) {
    ctx.restore();
    const bw = 54;
    const bx = enemy.x + enemy.w / 2 - bw / 2;
    const by = enemy.y - 16;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.fillRect(bx - 2, by - 2, bw + 4, 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(bx, by, (bw * Math.max(0, enemy.hp)) / enemy.maxHp, 6);
    return;
  }

  ctx.restore();
}

export function drawPickup(ctx, item, time) {
  const cx = item.x + item.w / 2;
  const cy = item.y + item.h / 2 + Math.sin(time * 5) * 2;
  ctx.save();
  ctx.translate(cx, cy);

  if (item.kind === 'pao_vida') {
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(-5, -4);
    ctx.lineTo(-2, 3);
    ctx.moveTo(3, -5);
    ctx.lineTo(6, 2);
    ctx.stroke();
  } else if (item.kind === 'palavra_viva') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.fillRect(-13, -3, 26, 12);
    ctx.strokeRect(-13, -3, 26, 12);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(0, -7, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'asas_aguia') {
    ctx.fillStyle = '#fef9c3';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-7, 0, 9, 5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(7, 0, 9, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (item.kind === 'martelo_fe') {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-2, -2, 4, 14);
    ctx.fillStyle = '#1e3a8a';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.fillRect(-10, -10, 20, 10);
    ctx.strokeRect(-10, -10, 20, 10);
  } else {
    // Coluna de Fogo (estrela)
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const r = 13;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
