// ═══════════════════════════════════════════════════════════════════
// MOTOR DE FÍSICA & GAMEPLAY 60 FPS — Chaminha Bros.
// Pulo variável, Coyote Time, Jump Buffer, Barra de Fé (P-Meter),
// Voo com Asas de Águia, Flutuação da Princesa Lívia, Projéteis,
// Cascos chutáveis e Batalhas de Chefe!
// ═══════════════════════════════════════════════════════════════════

import { TILE, drawBackground, drawTile, drawHero, drawEnemy, drawPickup } from './spritesRenderer';
import {
  sfxJump,
  sfxCoin,
  sfxBump,
  sfxBrickBreak,
  sfxPowerUpAppear,
  sfxPowerUpGet,
  sfxStomp,
  sfxKick,
  sfxFireball,
  sfxSpin,
  sfxSpring,
  sfxHurt,
  sfxBossHit,
  sfxStageClear
} from '../chaminhaBrosAudio';

const SOLID_TILES = new Set(['G', 'H', 'B', '?', 'P', 'W', 'F', 'S', 'M', 'U', 'T', 't', 'p', 'q']);
const ONEWAY_TILES = new Set(['=']);

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createLevelSession(levelSpec, heroCfg, initialForm = 'small', pWingActive = false) {
  const grid = levelSpec.grid.map((row) => [...row]);
  const isSmall = initialForm === 'small';
  const startH = isSmall ? 30 : 44;

  const enemies = levelSpec.enemies.map((e) => {
    const isBoss = Boolean(e.isBoss);
    const w = e.type === 'sentinela' ? 46 : e.type === 'medo' ? 46 : e.type === 'pedra' ? 38 : 30;
    const h = e.type === 'sentinela' ? 48 : e.type === 'medo' ? 50 : e.type === 'pedra' ? 40 : e.type === 'planta' ? 38 : 30;
    const pipeTopY = e.type === 'planta' ? e.y * TILE : null;
    const startY = e.type === 'planta' ? pipeTopY + 4 : e.y * TILE + (TILE - h);
    return {
      ...e,
      x: e.x * TILE,
      y: startY,
      baseY: startY,
      pipeTopY,
      plantState: e.type === 'planta' ? 'hidden' : null,
      w,
      h,
      vx: e.type === 'planta' || e.type === 'pedra' ? 0 : -52,
      vy: 0,
      alive: true,
      squishTimer: 0,
      inShell: false,
      shellSliding: false,
      isBoss,
      hp: e.hp || 1,
      maxHp: e.hp || 1,
      hurtTimer: 0,
      aiTimer: e.type === 'planta' ? 0.6 : 0,
      slamState: 'idle'
    };
  });

  return {
    spec: levelSpec,
    heroCfg,
    grid,
    widthPx: levelSpec.width * TILE,
    heightPx: levelSpec.height * TILE,
    time: 0,
    timeLeft: levelSpec.timeLimit || 240,
    score: 0,
    coins: 0,
    status: 'playing', // 'playing' | 'won' | 'lost'
    camX: 0,
    pWingActive,
    player: {
      x: levelSpec.spawn.x * TILE,
      y: levelSpec.spawn.y * TILE + (TILE - startH),
      w: 28,
      h: startH,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      form: pWingActive ? 'aguia' : initialForm || 'small',
      coyoteTimer: 0,
      jumpBuffer: 0,
      pMeter: pWingActive ? 1 : 0,
      flyTimer: 0,
      floatTimer: 0,
      invulnTimer: 0,
      starTimer: 0,
      statueTimer: 0,
      spinTimer: 0,
      shootCooldown: 0,
      prevJump: false,
      prevAction: false
    },
    enemies,
    pickups: [],
    projectiles: [],
    enemyProjectiles: [],
    particles: [],
    floatingTexts: []
  };
}

function addParticle(state, x, y, color, count = 6) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const spd = 70 + Math.random() * 110;
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 60,
      life: 0.45 + Math.random() * 0.25,
      color,
      size: 3 + Math.random() * 3
    });
  }
}

function addFloatingText(state, x, y, text, color = '#fef08a') {
  state.floatingTexts.push({ x, y, text, color, life: 0.85 });
}

function setHeroForm(player, newForm) {
  const wasSmall = player.form === 'small';
  const willBeSmall = newForm === 'small';
  player.form = newForm;
  if (wasSmall && !willBeSmall) {
    player.y -= 14;
    player.h = 44;
  } else if (!wasSmall && willBeSmall) {
    player.y += 14;
    player.h = 30;
  }
}

function hurtPlayer(state) {
  const p = state.player;
  if (p.invulnTimer > 0 || p.starTimer > 0 || p.statueTimer > 0) return;

  sfxHurt();
  if (p.form === 'small') {
    state.status = 'lost';
    addParticle(state, p.x + p.w / 2, p.y + p.h / 2, '#f97316', 12);
  } else if (p.form === 'super') {
    setHeroForm(p, 'small');
    p.invulnTimer = 2.0;
  } else {
    setHeroForm(p, 'super');
    p.invulnTimer = 2.0;
  }
}

function hitBlockFromBelow(state, tx, ty) {
  const ch = state.grid[ty]?.[tx];
  if (!ch) return;

  const px = tx * TILE;
  const py = ty * TILE;

  if (ch === 'B') {
    if (state.player.form !== 'small') {
      state.grid[ty][tx] = '.';
      sfxBrickBreak();
      state.score += 50;
      addParticle(state, px + TILE / 2, py + TILE / 2, '#f59e0b', 8);
    } else {
      sfxBump();
    }
    return;
  }

  if (ch === '?') {
    state.grid[ty][tx] = 'U';
    state.coins += 1;
    state.score += 100;
    sfxCoin();
    addFloatingText(state, px + TILE / 2, py - 6, '+100', '#fef08a');
    addParticle(state, px + TILE / 2, py, '#facc15', 5);
    return;
  }

  const powerMap = {
    P: state.player.form === 'small' ? 'pao_vida' : 'palavra_viva',
    W: 'asas_aguia',
    F: 'palavra_viva',
    M: 'martelo_fe',
    S: 'coluna_fogo'
  };

  if (powerMap[ch]) {
    state.grid[ty][tx] = 'U';
    sfxPowerUpAppear();
    state.pickups.push({
      kind: powerMap[ch],
      x: px + 4,
      y: py - 30,
      w: 28,
      h: 28,
      vx: powerMap[ch] === 'asas_aguia' ? 0 : 72,
      vy: powerMap[ch] === 'asas_aguia' ? -60 : -110
    });
  }
}

function getTileAt(grid, tx, ty) {
  if (ty < 0 || ty >= grid.length || tx < 0 || tx >= grid[0].length) return '.';
  return grid[ty][tx];
}

function moveAndCollide(state, ent, dt, isPlayer = false) {
  const grid = state.grid;

  // Movimento horizontal
  ent.x += ent.vx * dt;
  if (ent.x < 0) {
    ent.x = 0;
    if (!isPlayer) ent.vx = Math.abs(ent.vx);
  }
  if (ent.x + ent.w > state.widthPx) {
    ent.x = state.widthPx - ent.w;
    if (!isPlayer) ent.vx = -Math.abs(ent.vx);
  }

  const leftT = Math.floor(ent.x / TILE);
  const rightT = Math.floor((ent.x + ent.w - 0.1) / TILE);
  const topT = Math.floor(ent.y / TILE);
  const botT = Math.floor((ent.y + ent.h - 0.1) / TILE);

  for (let ty = topT; ty <= botT; ty++) {
    for (let tx = leftT; tx <= rightT; tx++) {
      const ch = getTileAt(grid, tx, ty);
      if (SOLID_TILES.has(ch)) {
        if (ent.vx > 0) {
          ent.x = tx * TILE - ent.w;
          ent.vx = isPlayer ? 0 : -Math.abs(ent.vx);
        } else if (ent.vx < 0) {
          ent.x = (tx + 1) * TILE;
          ent.vx = isPlayer ? 0 : Math.abs(ent.vx);
        }
      }
    }
  }

  // Movimento vertical
  const prevBottom = ent.y + ent.h;
  ent.y += ent.vy * dt;
  ent.onGround = false;

  const vLeft = Math.floor((ent.x + 2) / TILE);
  const vRight = Math.floor((ent.x + ent.w - 2.1) / TILE);
  const vTop = Math.floor(ent.y / TILE);
  const vBot = Math.floor((ent.y + ent.h - 0.1) / TILE);

  for (let ty = vTop; ty <= vBot; ty++) {
    for (let tx = vLeft; tx <= vRight; tx++) {
      const ch = getTileAt(grid, tx, ty);
      if (SOLID_TILES.has(ch)) {
        if (ent.vy > 0) {
          ent.y = ty * TILE - ent.h;
          ent.vy = 0;
          ent.onGround = true;
        } else if (ent.vy < 0) {
          ent.y = (ty + 1) * TILE;
          ent.vy = 0;
          if (isPlayer) hitBlockFromBelow(state, tx, ty);
        }
      } else if (ONEWAY_TILES.has(ch) && ent.vy >= 0 && prevBottom <= ty * TILE + 8) {
        ent.y = ty * TILE - ent.h;
        ent.vy = 0;
        ent.onGround = true;
      }
    }
  }
}

export function stepLevelSession(state, input, dtRaw, viewWidth = 640) {
  if (state.status !== 'playing') return;
  const dt = Math.min(dtRaw, 0.033);
  state.time += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.status = 'lost';
    sfxHurt();
    return;
  }

  const p = state.player;
  const hero = state.heroCfg;

  // Timers do jogador
  if (p.invulnTimer > 0) p.invulnTimer -= dt;
  if (p.starTimer > 0) p.starTimer -= dt;
  if (p.statueTimer > 0) p.statueTimer -= dt;
  if (p.spinTimer > 0) p.spinTimer -= dt;
  if (p.shootCooldown > 0) p.shootCooldown -= dt;

  const jumpPressed = Boolean(input.jump);
  const jumpJustPressed = jumpPressed && !p.prevJump;
  const actionPressed = Boolean(input.action);
  const actionJustPressed = actionPressed && !p.prevAction;
  p.prevJump = jumpPressed;
  p.prevAction = actionPressed;

  // Rocha Inabalável (Armadura de Deus + Agachar + B)
  if (p.form === 'armadura' && input.down && actionJustPressed && p.statueTimer <= 0) {
    p.statueTimer = 2.2;
    p.vx = 0;
    sfxBump();
    addParticle(state, p.x + p.w / 2, p.y + p.h / 2, '#facc15', 8);
  }

  // Aceleração progressiva de corrida estilo Mario Bros. (Auto-Sprint no celular + boost com B!)
  const walkSpeed = 225 * hero.speedMult;
  const runSpeed = (actionPressed ? 330 : 300) * hero.speedMult;
  const currentMaxSpeed = p.pMeter > 0.25 || actionPressed ? runSpeed : walkSpeed;
  const accel = p.onGround ? (actionPressed ? 1650 : 1250) : 920;

  if (p.statueTimer > 0) {
    p.vx = 0;
  } else if (input.left && !input.right) {
    if (p.vx > -currentMaxSpeed) {
      p.vx = Math.max(-currentMaxSpeed, p.vx - accel * dt);
    }
    p.facing = -1;
  } else if (input.right && !input.left) {
    if (p.vx < currentMaxSpeed) {
      p.vx = Math.min(currentMaxSpeed, p.vx + accel * dt);
    }
    p.facing = 1;
  } else {
    // Menor desaceleração no ar preserva o impulso horizontal no pulo longo!
    const friction = p.onGround ? 1550 : 210;
    if (Math.abs(p.vx) <= friction * dt) p.vx = 0;
    else p.vx -= Math.sign(p.vx) * friction * dt;
  }

  // Barra de Impulso (P-Meter / Barra de Fé): enche correndo continuamente mesmo sem segurar B!
  if (state.pWingActive) {
    p.pMeter = 1;
  } else if (p.onGround && (input.left || input.right) && Math.abs(p.vx) >= 185) {
    const rate = actionPressed ? 1.15 : 0.72;
    p.pMeter = Math.min(1, p.pMeter + dt * rate);
  } else if (p.onGround && p.flyTimer <= 0) {
    p.pMeter = Math.max(0, p.pMeter - dt * 0.75);
  }

  // Coyote Time generoso (135ms na ponta da plataforma!) & Jump Buffer (120ms)
  if (p.onGround) {
    p.coyoteTimer = 0.135;
    p.floatTimer = hero.floatDuration || 0;
    if (p.flyTimer > 0 && !state.pWingActive) p.flyTimer = 0;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  if (jumpJustPressed) {
    p.jumpBuffer = 0.12;
  } else {
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  }

  // Pulo clássico Mario Bros.: correr antes de pular dá pulo MAIS ALTO e MUITO MAIS LONGO!
  if (p.jumpBuffer > 0 && p.coyoteTimer > 0 && p.statueTimer <= 0) {
    const speedRatio = Math.min(1, Math.abs(p.vx) / (300 * hero.speedMult));
    const momentumHeightBoost = 1 + speedRatio * 0.15 + (p.pMeter >= 0.9 ? 0.06 : 0);
    p.vy = -515 * hero.jumpMult * momentumHeightBoost;
    // Boost de impulso horizontal no salto em corrida (pula muito mais longe!)
    if (Math.abs(p.vx) > 150) {
      p.vx += Math.sign(p.vx) * (28 + speedRatio * 36);
    }
    p.onGround = false;
    p.coyoteTimer = 0;
    p.jumpBuffer = 0;
    if ((p.form === 'aguia' || p.form === 'armadura') && p.pMeter >= 0.9) {
      p.flyTimer = state.pWingActive ? 99 : 3.2;
    }
    sfxJump(speedRatio > 0.75);
  }

  // Voo / Planagem (Asas de Águia & Armadura de Deus)
  const hasWings = p.form === 'aguia' || p.form === 'armadura';
  if (hasWings && !p.onGround && jumpJustPressed && p.flyTimer > 0) {
    p.vy = -285;
    sfxSpin();
  }
  if (p.flyTimer > 0 && !state.pWingActive) {
    p.flyTimer = Math.max(0, p.flyTimer - dt);
  }

  // Gravidade + Corte de pulo variável + Flutuação da Princesa Lívia
  let grav = 1380 * hero.gravityMult;
  if (p.statueTimer > 0) {
    grav = 2100;
  } else if (p.vy < 0 && !jumpPressed) {
    grav *= 2.1; // soltou o botão cedo -> pulo mais baixo
  } else if (p.vy > 0 && jumpPressed && hero.floatDuration > 0 && p.floatTimer > 0) {
    // Flutuação suave da Princesa Lívia!
    p.vy = Math.min(p.vy, 38);
    p.floatTimer = Math.max(0, p.floatTimer - dt);
    grav = 120;
  } else if (p.vy > 0 && jumpPressed && hasWings) {
    // Planagem suave das Asas de Águia
    p.vy = Math.min(p.vy, 115);
  }

  p.vy = Math.min(680, p.vy + grav * dt);

  // Ação (B): Disparo de Palavra Viva / Martelo da Fé / Giro de Asas
  if (actionJustPressed && p.statueTimer <= 0) {
    if ((p.form === 'palavra' || p.form === 'guerreiro') && p.shootCooldown <= 0) {
      const isHammer = p.form === 'guerreiro';
      p.shootCooldown = isHammer ? 0.34 : 0.24;
      sfxFireball();
      state.projectiles.push({
        kind: isHammer ? 'hammer' : 'fire',
        x: p.x + (p.facing > 0 ? p.w : -12),
        y: p.y + p.h * 0.35,
        w: 14,
        h: 14,
        vx: p.facing * (isHammer ? 250 : 370),
        vy: isHammer ? -360 : 60,
        life: 2.2
      });
    } else if (hasWings && p.spinTimer <= 0) {
      p.spinTimer = 0.26;
      sfxSpin();
    }
  }

  const wasOnGround = p.onGround;
  moveAndCollide(state, p, dt, true);

  // Poeira/faíscas nos pés ao aterrissar ou correr (dá peso e vida à animação!)
  if (!wasOnGround && p.onGround) {
    addParticle(state, p.x + p.w / 2, p.y + p.h, '#fef3c7', 5);
  } else if (p.onGround && Math.abs(p.vx) > 130 && Math.random() < dt * 14) {
    state.particles.push({
      x: p.x + (p.facing > 0 ? 4 : p.w - 4),
      y: p.y + p.h - 2,
      vx: -p.facing * (35 + Math.random() * 30),
      vy: -25 - Math.random() * 25,
      life: 0.28,
      color: '#fef08a',
      size: 2.8
    });
  }

  // Checa tiles especiais (Moedas, Trampolins, Portal da Luz)
  const pTilesL = Math.floor(p.x / TILE);
  const pTilesR = Math.floor((p.x + p.w) / TILE);
  const pTilesT = Math.floor(p.y / TILE);
  const pTilesB = Math.floor((p.y + p.h) / TILE);

  for (let ty = pTilesT; ty <= pTilesB; ty++) {
    for (let tx = pTilesL; tx <= pTilesR; tx++) {
      const ch = getTileAt(state.grid, tx, ty);
      if (ch === 'C') {
        state.grid[ty][tx] = '.';
        state.coins += 1;
        state.score += 50;
        sfxCoin();
        addParticle(state, tx * TILE + TILE / 2, ty * TILE + TILE / 2, '#facc15', 4);
      } else if (ch === '^' && p.vy >= 0) {
        p.vy = -690 * hero.jumpMult;
        p.onGround = false;
        sfxSpring();
        addParticle(state, tx * TILE + TILE / 2, ty * TILE + 8, '#fef08a', 6);
      } else if (ch === 'X') {
        state.status = 'won';
        state.score += 1000 + Math.floor(state.timeLeft) * 5;
        sfxStageClear();
        return;
      }
    }
  }

  // Caiu no abismo
  if (p.y > state.heightPx + 40) {
    sfxHurt();
    state.status = 'lost';
    return;
  }

  // Autoscroll (Barca das Sombras) e Câmera suave
  const maxCam = Math.max(0, state.widthPx - viewWidth);
  if (state.spec.autoscroll > 0) {
    const bossArenaCam = Math.max(0, state.widthPx - viewWidth);
    if (state.camX < bossArenaCam) {
      state.camX = Math.min(bossArenaCam, state.camX + state.spec.autoscroll * dt);
    }
    if (p.x < state.camX + 8) p.x = state.camX + 8;
  } else {
    const targetCam = Math.max(0, Math.min(maxCam, p.x - viewWidth * 0.38));
    state.camX += (targetCam - state.camX) * Math.min(1, dt * 8);
  }

  // Atualiza Pickups (Power-Ups)
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const item = state.pickups[i];
    if (item.kind === 'asas_aguia') {
      item.vy = Math.min(45, item.vy + 220 * dt);
      item.x += Math.sin(state.time * 4) * 45 * dt;
      item.y += item.vy * dt;
    } else {
      item.vy = Math.min(480, item.vy + 980 * dt);
      moveAndCollide(state, item, dt, false);
    }

    if (aabb(p, item)) {
      sfxPowerUpGet();
      state.score += 500;
      if (item.kind === 'pao_vida' && p.form === 'small') setHeroForm(p, 'super');
      else if (item.kind === 'palavra_viva') setHeroForm(p, 'palavra');
      else if (item.kind === 'asas_aguia') setHeroForm(p, 'aguia');
      else if (item.kind === 'martelo_fe') setHeroForm(p, 'guerreiro');
      else if (item.kind === 'coluna_fogo') p.starTimer = 10.0;
      addFloatingText(state, p.x + p.w / 2, p.y - 10, 'PODER!', '#4ade80');
      addParticle(state, p.x + p.w / 2, p.y + p.h / 2, '#facc15', 10);
      state.pickups.splice(i, 1);
    } else if (item.y > state.heightPx + 40) {
      state.pickups.splice(i, 1);
    }
  }

  // Atualiza Projéteis do Jogador
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    pr.life -= dt;
    pr.vy += (pr.kind === 'hammer' ? 1150 : 980) * dt;
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;

    if (pr.kind === 'fire') {
      const tx = Math.floor((pr.x + pr.w / 2) / TILE);
      const ty = Math.floor((pr.y + pr.h) / TILE);
      if (SOLID_TILES.has(getTileAt(state.grid, tx, ty))) {
        pr.y = ty * TILE - pr.h;
        pr.vy = -255;
      }
    }

    let hit = false;
    for (const en of state.enemies) {
      if (!en.alive || en.type === 'pedra') continue;
      if (aabb(pr, en)) {
        hit = true;
        if (en.isBoss) {
          damageBoss(state, en, pr.kind === 'hammer' ? 1 : 0.5);
        } else {
          en.alive = false;
          state.score += 200;
          sfxStomp();
          addParticle(state, en.x + en.w / 2, en.y + en.h / 2, '#f97316', 7);
          addFloatingText(state, en.x + en.w / 2, en.y, '+200');
        }
        break;
      }
    }

    if (hit || pr.life <= 0 || pr.y > state.heightPx + 30) {
      state.projectiles.splice(i, 1);
    }
  }

  // Atualiza Projéteis dos Chefes
  for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
    const ep = state.enemyProjectiles[i];
    ep.life -= dt;
    ep.x += ep.vx * dt;
    ep.y += ep.vy * dt;
    if (aabb(p, ep)) {
      hurtPlayer(state);
      state.enemyProjectiles.splice(i, 1);
    } else if (ep.life <= 0) {
      state.enemyProjectiles.splice(i, 1);
    }
  }

  // Atualiza Inimigos e Chefes
  for (const en of state.enemies) {
    if (en.squishTimer > 0) {
      en.squishTimer = Math.max(0, en.squishTimer - dt);
      continue;
    }
    if (!en.alive) continue;
    if (en.hurtTimer > 0) en.hurtTimer -= dt;

    // Só ativa inimigos próximos da câmera
    if (Math.abs(en.x - p.x) > viewWidth * 1.15 && !en.isBoss) continue;

    if (en.type === 'planta') {
      // Ciclo real estilo SMB3: escondida dentro do cano -> sobe -> pausa no topo -> desce e some!
      const topY = en.pipeTopY - en.h + 2;
      const hiddenY = en.pipeTopY + 4;
      const playerTooClose = Math.abs(p.x + p.w / 2 - (en.x + en.w / 2)) < 48;

      if (en.plantState === 'hidden') {
        en.y = hiddenY;
        en.aiTimer -= dt;
        if (en.aiTimer <= 0 && !playerTooClose) {
          en.plantState = 'rising';
        }
      } else if (en.plantState === 'rising') {
        en.y -= 52 * dt;
        if (en.y <= topY) {
          en.y = topY;
          en.plantState = 'shown';
          en.aiTimer = 1.15;
        }
      } else if (en.plantState === 'shown') {
        en.aiTimer -= dt;
        if (en.aiTimer <= 0) {
          en.plantState = 'lowering';
        }
      } else if (en.plantState === 'lowering') {
        en.y += 52 * dt;
        if (en.y >= hiddenY) {
          en.y = hiddenY;
          en.plantState = 'hidden';
          en.aiTimer = 1.5;
        }
      }
      // Sem hitbox quando 100% escondida dentro do cano
      if (en.plantState === 'hidden') continue;
    } else if (en.type === 'pedra') {
      if (en.slamState === 'idle' && Math.abs(p.x - en.x) < 75 && p.y > en.y) {
        en.slamState = 'falling';
        en.vy = 420;
      } else if (en.slamState === 'falling') {
        en.y += en.vy * dt;
        const botT = Math.floor((en.y + en.h) / TILE);
        const midT = Math.floor((en.x + en.w / 2) / TILE);
        if (SOLID_TILES.has(getTileAt(state.grid, midT, botT))) {
          en.y = botT * TILE - en.h;
          en.slamState = 'rest';
          en.aiTimer = 0.65;
          sfxBump();
          addParticle(state, en.x + en.w / 2, en.y + en.h, '#cbd5e1', 6);
        }
      } else if (en.slamState === 'rest') {
        en.aiTimer -= dt;
        if (en.aiTimer <= 0) en.slamState = 'rising';
      } else if (en.slamState === 'rising') {
        en.y -= 110 * dt;
        if (en.y <= en.baseY) {
          en.y = en.baseY;
          en.slamState = 'idle';
        }
      }
    } else if (en.type === 'sentinela') {
      // IA do Sentinela da Muralha (corre e salta na arena)
      en.aiTimer += dt;
      if (Math.abs(p.x - en.x) < 420) {
        const dir = p.x < en.x ? -1 : 1;
        en.vx += dir * 240 * dt;
        en.vx = Math.max(-155, Math.min(155, en.vx));
        if (en.onGround && en.aiTimer > 1.9) {
          en.vy = -440;
          en.aiTimer = 0;
        }
        en.vy = Math.min(580, en.vy + 1150 * dt);
        moveAndCollide(state, en, dt, false);
      }
    } else if (en.type === 'medo') {
      // IA do Medo (flutua e dispara orbes de névoa)
      en.aiTimer += dt;
      if (Math.abs(p.x - en.x) < 460) {
        const targetX = state.widthPx - 240 + Math.sin(state.time * 1.4) * 140;
        const targetY = 175 + Math.cos(state.time * 2.1) * 75;
        en.x += (targetX - en.x) * dt * 2.2;
        en.y += (targetY - en.y) * dt * 2.2;
        if (en.aiTimer > 2.0) {
          en.aiTimer = 0;
          const dx = p.x - en.x;
          const dy = p.y - en.y;
          const dist = Math.hypot(dx, dy) || 1;
          state.enemyProjectiles.push({
            x: en.x + en.w / 2,
            y: en.y + en.h / 2,
            w: 14,
            h: 14,
            vx: (dx / dist) * 210,
            vy: (dy / dist) * 210,
            life: 3.0
          });
          sfxFireball();
        }
      }
    } else {
      // Fagulha Apagada e Carapaça de Cinza
      en.vy = Math.min(580, en.vy + 1150 * dt);
      moveAndCollide(state, en, dt, false);

      // Poeira viva nos pés dos vilões andando/deslizando
      if (en.onGround && Math.abs(en.vx) > 35 && Math.random() < dt * (en.shellSliding ? 18 : 6)) {
        state.particles.push({
          x: en.x + en.w / 2,
          y: en.y + en.h - 2,
          vx: -Math.sign(en.vx) * 28,
          vy: -18 - Math.random() * 14,
          life: 0.25,
          color: en.shellSliding ? '#6ee7b7' : '#e2e8f0',
          size: 2.4
        });
      }

      // Casco deslizando derruba outros inimigos
      if (en.inShell && en.shellSliding) {
        for (const other of state.enemies) {
          if (other === en || !other.alive || other.isBoss || other.type === 'pedra') continue;
          if (aabb(en, other)) {
            other.alive = false;
            state.score += 200;
            sfxKick();
            addParticle(state, other.x + other.w / 2, other.y + other.h / 2, '#10b981', 6);
          }
        }
      }
    }

    // Ataque giratório das Asas de Águia
    if (p.spinTimer > 0 && !en.isBoss && en.type !== 'pedra') {
      const spinBox = { x: p.x - 16, y: p.y, w: p.w + 32, h: p.h };
      if (aabb(spinBox, en)) {
        en.alive = false;
        state.score += 200;
        sfxKick();
        addParticle(state, en.x + en.w / 2, en.y + en.h / 2, '#facc15', 8);
        continue;
      }
    }

    // Colisão Jogador x Inimigo
    if (aabb(p, en)) {
      if (p.starTimer > 0 || p.statueTimer > 0) {
        if (en.isBoss) {
          damageBoss(state, en, 1);
        } else {
          en.alive = false;
          state.score += 200;
          sfxKick();
          addParticle(state, en.x + en.w / 2, en.y + en.h / 2, '#facc15', 8);
        }
        continue;
      }

      const stomping = p.vy >= -25 && p.y + p.h - Math.max(0, p.vy) * dt <= en.y + en.h * 0.72;
      if (stomping && en.type !== 'planta' && en.type !== 'pedra') {
        p.vy = -415;
        p.invulnTimer = Math.max(p.invulnTimer, 0.18);
        if (en.isBoss) {
          damageBoss(state, en, 1);
        } else if (en.type === 'carapaca' && !en.inShell) {
          en.inShell = true;
          en.shellSliding = false;
          en.vx = 0;
          sfxStomp();
          state.score += 150;
        } else if (en.type === 'carapaca' && en.inShell && !en.shellSliding) {
          en.shellSliding = true;
          en.vx = p.x < en.x ? 340 : -340;
          sfxKick();
        } else {
          en.alive = false;
          en.squishTimer = 0.35;
          state.score += 150;
          sfxStomp();
          addFloatingText(state, en.x + en.w / 2, en.y, '+150');
        }
      } else if (en.type === 'carapaca' && en.inShell && !en.shellSliding) {
        // Chutar casco parado
        en.shellSliding = true;
        en.vx = p.facing * 350;
        en.x += p.facing * 12;
        sfxKick();
      } else {
        hurtPlayer(state);
      }
    }
  }

  // Atualiza Partículas & Textos Flutuantes
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    pt.vy += 420 * dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    ft.y -= 32 * dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }
}

function damageBoss(state, boss, dmg) {
  if (boss.hurtTimer > 0) return;
  boss.hp -= dmg;
  boss.hurtTimer = 0.65;
  sfxBossHit();
  addParticle(state, boss.x + boss.w / 2, boss.y + boss.h / 2, '#facc15', 10);
  if (boss.hp <= 0) {
    boss.alive = false;
    state.score += 2000;
    state.status = 'won';
    sfxStageClear();
    addFloatingText(state, boss.x + boss.w / 2, boss.y - 10, 'VITÓRIA!', '#4ade80');
  }
}

export function renderLevelSession(ctx, state, viewW, viewH) {
  drawBackground(ctx, viewW, viewH, state.camX, state.spec.theme, state.time);

  ctx.save();
  ctx.translate(-Math.floor(state.camX), 0);

  // Frustum culling: 1) tiles de fundo (exceto tubos) -> 2) Plantas de Espinho (com clip na boca) -> 3) Tubos na frente!
  const PIPE_CHARS = new Set(['T', 't', 'p', 'q']);
  const startCol = Math.max(0, Math.floor(state.camX / TILE) - 1);
  const endCol = Math.min(state.spec.width - 1, Math.ceil((state.camX + viewW) / TILE) + 1);

  for (let ty = 0; ty < state.spec.height; ty++) {
    for (let tx = startCol; tx <= endCol; tx++) {
      const ch = state.grid[ty][tx];
      if (ch !== '.' && !PIPE_CHARS.has(ch)) {
        drawTile(ctx, ch, tx * TILE, ty * TILE, state.spec.theme, state.time);
      }
    }
  }

  // Plantas de Espinho atrás da boca dos tubos (somem 100% dentro do cano!)
  for (const en of state.enemies) {
    if (en.type === 'planta') drawEnemy(ctx, en, state.time);
  }

  // Tubos desenhados na frente das Plantas
  for (let ty = 0; ty < state.spec.height; ty++) {
    for (let tx = startCol; tx <= endCol; tx++) {
      const ch = state.grid[ty][tx];
      if (PIPE_CHARS.has(ch)) {
        drawTile(ctx, ch, tx * TILE, ty * TILE, state.spec.theme, state.time);
      }
    }
  }

  // Pickups
  for (const item of state.pickups) {
    drawPickup(ctx, item, state.time);
  }

  // Demais Inimigos e Chefes
  for (const en of state.enemies) {
    if (en.type !== 'planta') drawEnemy(ctx, en, state.time);
  }

  // Herói
  drawHero(ctx, state.player, state.heroCfg, state.time);

  // Projéteis do Herói
  for (const pr of state.projectiles) {
    ctx.save();
    ctx.translate(pr.x + pr.w / 2, pr.y + pr.h / 2);
    if (pr.kind === 'hammer') {
      ctx.rotate(state.time * 14);
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.fillRect(-7, -7, 14, 8);
      ctx.strokeRect(-7, -7, 14, 8);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-2, 0, 4, 9);
    } else {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Projéteis do Chefe Medo
  for (const ep of state.enemyProjectiles) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(ep.x + ep.w / 2, ep.y + ep.h / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(ep.x + ep.w / 2, ep.y + ep.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Partículas
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life * 1.5);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Textos flutuantes
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const ft of state.floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.fillStyle = '#0f172a';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}
