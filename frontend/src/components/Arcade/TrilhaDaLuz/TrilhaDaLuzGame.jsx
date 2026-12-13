import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TRILHA_LEVELS, TRILHA_UPGRADES, SHADOW_PROFILES } from './trilhaData';
import { loadTrilhaSave, recordLevelCompletion, buyTrilhaUpgrade } from './trilhaProgress';
import {
  startTrilhaMusic,
  setTrilhaMusicMode,
  stopTrilhaMusic,
  sfxPellet,
  sfxPowerUp,
  sfxBanishShadow,
  sfxRelic,
  sfxShieldBlock,
  sfxHurt,
  sfxStageWin
} from './trilhaAudio';
import { playTap, isArcadeMuted, setArcadeMuted } from '../arcadeSounds';
import trophyArcadeImg from '../../../assets/arcade/trophy-arcade.jpg';
import './TrilhaDaLuz.css';

const COLS = 15;
const ROWS = 17;
const TILE = 32; // Base lógica; escalada com devicePixelRatio para nitidez Retina

const DIRS = {
  up: { dx: 0, dy: -1, opp: 'down' },
  down: { dx: 0, dy: 1, opp: 'up' },
  left: { dx: -1, dy: 0, opp: 'right' },
  right: { dx: 1, dy: 0, opp: 'left' }
};
const DIR_KEYS = ['up', 'down', 'left', 'right'];

function StarSvg({ filled = true, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#facc15' : 'none'} stroke={filled ? '#facc15' : '#94a3b8'} strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function buildInitialGameState(level, upgrades) {
  const walls = [];
  const pellets = new Set();
  const powers = new Set();
  let playerSpawn = { c: 7, r: 11 };
  let ghostHome = { c: 7, r: 7 };
  let relicTile = { c: 7, r: 9 };

  for (let r = 0; r < ROWS; r++) {
    const row = [];
    const line = level.grid[r] || '';
    for (let c = 0; c < COLS; c++) {
      const ch = line[c] || '#';
      row.push(ch === '#');
      if (ch === '.') pellets.add(`${c},${r}`);
      if (ch === 'O') powers.add(`${c},${r}`);
      if (ch === 'P') playerSpawn = { c, r };
      if (ch === 'G') ghostHome = { c, r };
      if (ch === 'B') relicTile = { c, r };
    }
    walls.push(row);
  }

  const speedMult = 1 + (upgrades.speed || 0) * 0.08;
  const powerMax = 6.5 + (upgrades.power || 0) * 1.5;
  const shieldsStart = upgrades.shield || 0;

  const shadows = SHADOW_PROFILES.slice(0, level.shadowCount).map((prof, idx) => ({
    ...prof,
    x: ghostHome.c + (idx % 2 === 0 ? -0.45 : 0.45),
    y: ghostHome.r,
    dir: idx % 2 === 0 ? 'left' : 'right',
    state: 'scatter', // scatter | chase | frightened | returning
    releaseDelay: idx * 1.6,
    home: ghostHome
  }));

  return {
    level,
    walls,
    pellets,
    powers,
    totalCollectibles: pellets.size + powers.size,
    collectedCount: 0,
    playerSpawn,
    ghostHome,
    relicTile,
    relicActive: false,
    relicCollected: false,
    relicTimer: 0,
    player: {
      x: playerSpawn.c,
      y: playerSpawn.r,
      dir: 'right',
      bufferedDir: 'right',
      bufferTimer: 0,
      speed: level.baseSpeed * speedMult,
      squash: 1,
      invuln: 0
    },
    shadows,
    powerTimer: 0,
    powerMax,
    banishCombo: 0,
    modeTimer: 0,
    score: 0,
    lives: 3,
    shields: shieldsStart,
    hasCrown: (upgrades.speed || 0) + (upgrades.power || 0) + (upgrades.shield || 0) >= 3,
    // Game feel (trauma shake + hit-stop + partículas + popups)
    trauma: 0,
    shakeTime: 0,
    hitStop: 0,
    particles: [],
    popups: [],
    elapsed: 0,
    status: 'playing' // playing | paused | won | lost
  };
}

export default function TrilhaDaLuzGame({
  onBack,
  userCoins = 0,
  setUserCoins,
  userEmail = '',
  ChaminhaCoin
}) {
  const [screen, setScreen] = useState('map'); // map | play | victory | gameover
  const [mapTab, setMapTab] = useState('stages'); // stages | upgrades
  const [save, setSave] = useState(() => loadTrilhaSave(userEmail));
  const [muted, setMuted] = useState(() => isArcadeMuted());
  const [activeLevel, setActiveLevel] = useState(TRILHA_LEVELS[0]);
  const [hud, setHud] = useState({ score: 0, lives: 3, shields: 0, powerLeft: 0, progressPct: 0, paused: false, dir: 'right' });
  const [victoryInfo, setVictoryInfo] = useState(null);

  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const swipeStartRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    setSave(loadTrilhaSave(userEmail));
  }, [userEmail]);

  const addCoins = useCallback(
    (delta) => {
      if (!delta || !setUserCoins) return;
      setUserCoins((prev) => {
        const next = Math.max(0, Number(prev || 0) + delta);
        try {
          localStorage.setItem('app-coins', String(next));
        } catch {}
        return next;
      });
    },
    [setUserCoins]
  );

  const queueDirection = useCallback((dir) => {
    const st = stateRef.current;
    if (!st || st.status !== 'playing') return;
    st.player.bufferedDir = dir;
    st.player.bufferTimer = 0.28; // janela generosa de input buffering
  }, []);

  const startLevel = useCallback(
    (level) => {
      playTap();
      setActiveLevel(level);
      const st = buildInitialGameState(level, save.upgrades);
      stateRef.current = st;
      setHud({
        score: 0,
        lives: st.lives,
        shields: st.shields,
        powerLeft: 0,
        progressPct: 0,
        paused: false
      });
      setVictoryInfo(null);
      setScreen('play');
    },
    [save.upgrades]
  );

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setArcadeMuted(next);
    if (!next) playTap();
  };

  const togglePause = () => {
    const st = stateRef.current;
    if (!st) return;
    playTap();
    if (st.status === 'playing') {
      st.status = 'paused';
      stopTrilhaMusic();
      setHud((h) => ({ ...h, paused: true }));
    } else if (st.status === 'paused') {
      st.status = 'playing';
      startTrilhaMusic(st.powerTimer > 0 ? 'power' : 'normal');
      setHud((h) => ({ ...h, paused: false }));
    }
  };

  // Liga/desliga música automaticamente conforme a tela ativa
  useEffect(() => {
    if (screen === 'play') {
      startTrilhaMusic('normal');
    } else {
      stopTrilhaMusic();
    }
    return () => stopTrilhaMusic();
  }, [screen]);

  // Teclado (Setas + WASD + P/Escape para pausar)
  useEffect(() => {
    if (screen !== 'play') return;
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') { e.preventDefault(); queueDirection('up'); }
      else if (k === 'arrowdown' || k === 's') { e.preventDefault(); queueDirection('down'); }
      else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); queueDirection('left'); }
      else if (k === 'arrowright' || k === 'd') { e.preventDefault(); queueDirection('right'); }
      else if (k === 'p' || k === 'escape') { togglePause(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, queueDirection]);

  // Loop Principal 60fps (Simulação + IA FSM + Game Feel + Render Retina)
  useEffect(() => {
    if (screen !== 'play') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = COLS * TILE * dpr;
    canvas.height = ROWS * TILE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let lastTime = performance.now();
    let hudAccum = 0;

    const isWalkable = (walls, c, r) => {
      if (r < 0 || r >= ROWS) return false;
      const wrappedC = ((c % COLS) + COLS) % COLS;
      return !walls[r][wrappedC];
    };

    const spawnParticles = (st, x, y, color, count = 8) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.4 + Math.random() * 2.6;
        st.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 2.5 + Math.random() * 2.5
        });
      }
    };

    const spawnPopup = (st, x, y, text, color = '#fde047') => {
      st.popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
    };

    const handleStageWin = (st) => {
      st.status = 'won';
      sfxStageWin();
      const stars = st.lives >= 3 ? 3 : st.lives === 2 ? 2 : 1;
      const coinsEarned = st.level.rewardCoins + (st.relicCollected ? 15 : 0);
      addCoins(coinsEarned);
      const nextSave = recordLevelCompletion(userEmail, st.level.id, {
        score: st.score,
        stars,
        collectedRelic: st.relicCollected
      });
      setSave(nextSave);
      setVictoryInfo({
        level: st.level,
        score: st.score,
        stars,
        coinsEarned,
        relicCollected: st.relicCollected,
        nextLevel: TRILHA_LEVELS.find((l) => l.id === st.level.id + 1) || null
      });
      setScreen('victory');
    };

    const chooseShadowDir = (st, sh, tileC, tileR) => {
      const opp = DIRS[sh.dir].opp;
      const options = DIR_KEYS.filter((d) => {
        if (d === opp) return false;
        const nc = tileC + DIRS[d].dx;
        const nr = tileR + DIRS[d].dy;
        return isWalkable(st.walls, nc, nr);
      });

      const valid = options.length > 0 ? options : DIR_KEYS.filter((d) => isWalkable(st.walls, tileC + DIRS[d].dx, tileR + DIRS[d].dy));
      if (valid.length === 0) return sh.dir;

      if (sh.state === 'frightened') {
        return valid[Math.floor(Math.random() * valid.length)];
      }

      let target = sh.scatter;
      if (sh.state === 'returning') {
        target = sh.home;
      } else if (sh.state === 'chase') {
        const px = st.player.x;
        const py = st.player.y;
        const pd = DIRS[st.player.dir];
        if (sh.personality === 'chase') {
          target = { c: px, r: py };
        } else if (sh.personality === 'ambush') {
          target = { c: px + pd.dx * 4, r: py + pd.dy * 4 };
        } else if (sh.personality === 'patrol') {
          target = { c: px + pd.dx * 2, r: py + pd.dy * 2 };
        } else {
          // shy (Medo): persegue de longe, recua para o canto se chegar perto (<= 4 tiles)
          const dist = Math.hypot(px - sh.x, py - sh.y);
          target = dist > 4.2 ? { c: px, r: py } : sh.scatter;
        }
      }

      let bestDir = valid[0];
      let bestDist = Infinity;
      for (const d of valid) {
        const nc = tileC + DIRS[d].dx;
        const nr = tileR + DIRS[d].dy;
        const dist = (nc - target.c) ** 2 + (nr - target.r) ** 2;
        if (dist < bestDist) {
          bestDist = dist;
          bestDir = d;
        }
      }
      return bestDir;
    };

    const stepSimulation = (st, dt) => {
      st.elapsed += dt;
      st.modeTimer += dt;
      if (st.player.invuln > 0) st.player.invuln = Math.max(0, st.player.invuln - dt);
      st.player.squash += (1 - st.player.squash) * Math.min(1, dt * 14);

      if (st.powerTimer > 0) {
        st.powerTimer = Math.max(0, st.powerTimer - dt);
        setTrilhaMusicMode(st.powerTimer > 0 ? 'power' : 'normal');
        if (st.powerTimer === 0) {
          st.banishCombo = 0;
          st.shadows.forEach((sh) => {
            if (sh.state === 'frightened') sh.state = 'chase';
          });
        }
      }

      // Alternância global Scatter (5s) / Chase (15s)
      const cycle = st.modeTimer % 20;
      const globalMode = cycle < 5 ? 'scatter' : 'chase';

      // Movimento do Chaminha com Input Buffering suave em esquinas
      const p = st.player;
      if (p.bufferTimer > 0) p.bufferTimer = Math.max(0, p.bufferTimer - dt);
      const desired = p.bufferTimer > 0 ? p.bufferedDir : p.dir;

      const cx = Math.round(p.x);
      const cy = Math.round(p.y);
      const alignedX = Math.abs(p.x - cx) < 0.16;
      const alignedY = Math.abs(p.y - cy) < 0.16;

      // Inversão imediata 180° sempre permitida
      if (desired === DIRS[p.dir].opp) {
        p.dir = desired;
        p.squash = 1.14;
      } else if (desired !== p.dir && alignedX && alignedY) {
        if (isWalkable(st.walls, cx + DIRS[desired].dx, cy + DIRS[desired].dy)) {
          p.x = cx;
          p.y = cy;
          p.dir = desired;
          p.squash = 1.15;
        }
      }

      const dVec = DIRS[p.dir];
      const nextX = p.x + dVec.dx * p.speed * dt;
      const nextY = p.y + dVec.dy * p.speed * dt;
      const aheadC = dVec.dx > 0 ? Math.ceil(nextX - 0.01) : dVec.dx < 0 ? Math.floor(nextX + 0.01) : Math.round(nextX);
      const aheadR = dVec.dy > 0 ? Math.ceil(nextY - 0.01) : dVec.dy < 0 ? Math.floor(nextY + 0.01) : Math.round(nextY);

      if (isWalkable(st.walls, aheadC, aheadR)) {
        p.x = nextX;
        p.y = nextY;
        if (dVec.dx !== 0) p.y = Math.round(p.y);
        if (dVec.dy !== 0) p.x = Math.round(p.x);
      } else {
        p.x = Math.round(p.x);
        p.y = Math.round(p.y);
      }

      // Túnel lateral
      if (p.x < -0.45) p.x = COLS - 0.55;
      if (p.x > COLS - 0.55) p.x = -0.45;

      // Coleta de Fagulhas, Candeias e Relíquia
      const tileC = ((Math.round(p.x) % COLS) + COLS) % COLS;
      const tileR = Math.round(p.y);
      const key = `${tileC},${tileR}`;

      if (st.pellets.has(key)) {
        st.pellets.delete(key);
        st.collectedCount += 1;
        st.score += 10;
        sfxPellet();
        spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, st.level.theme.pellet, 4);

        // Relíquia bônus aparece ao coletar 45% das fagulhas
        if (!st.relicActive && !st.relicCollected && st.collectedCount >= Math.floor(st.totalCollectibles * 0.45)) {
          st.relicActive = true;
          st.relicTimer = 11;
        }
      }

      if (st.powers.has(key)) {
        st.powers.delete(key);
        st.collectedCount += 1;
        st.score += 50;
        st.powerTimer = st.powerMax;
        st.banishCombo = 0;
        p.squash = 1.28;
        st.trauma = Math.min(1, st.trauma + 0.25);
        sfxPowerUp();
        spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#facc15', 14);
        spawnPopup(st, p.x * TILE + TILE / 2, p.y * TILE, 'LUZ PLENA!', '#fde047');
        st.shadows.forEach((sh) => {
          if (sh.state !== 'returning') {
            sh.state = 'frightened';
            sh.dir = DIRS[sh.dir].opp;
          }
        });
      }

      if (st.relicActive) {
        st.relicTimer -= dt;
        if (st.relicTimer <= 0) {
          st.relicActive = false;
        } else if (Math.hypot(p.x - st.relicTile.c, p.y - st.relicTile.r) < 0.65) {
          st.relicActive = false;
          st.relicCollected = true;
          st.score += 300;
          st.trauma = Math.min(1, st.trauma + 0.22);
          sfxRelic();
          spawnParticles(st, st.relicTile.c * TILE + TILE / 2, st.relicTile.r * TILE + TILE / 2, st.level.relicColor, 16);
          spawnPopup(st, st.relicTile.c * TILE + TILE / 2, st.relicTile.r * TILE, '+300 RELÍQUIA!', '#4ade80');
        }
      }

      // Vitória da fase!
      if (st.pellets.size === 0 && st.powers.size === 0) {
        handleStageWin(st);
        return;
      }

      // Movimento e FSM das Sombras
      for (const sh of st.shadows) {
        if (sh.releaseDelay > 0) {
          sh.releaseDelay = Math.max(0, sh.releaseDelay - dt);
          continue;
        }

        if (sh.state !== 'frightened' && sh.state !== 'returning') {
          sh.state = globalMode;
        }

        const spd =
          sh.state === 'returning'
            ? st.level.shadowSpeed * 1.75
            : sh.state === 'frightened'
            ? st.level.shadowSpeed * 0.62
            : st.level.shadowSpeed;

        const sc = Math.round(sh.x);
        const sr = Math.round(sh.y);

        if (sh.state === 'returning' && Math.hypot(sh.x - sh.home.c, sh.y - sh.home.r) < 0.3) {
          sh.x = sh.home.c;
          sh.y = sh.home.r;
          sh.state = globalMode;
        }

        const sv = DIRS[sh.dir];
        const prevDistX = sh.x - sc;
        const prevDistY = sh.y - sr;
        sh.x += sv.dx * spd * dt;
        sh.y += sv.dy * spd * dt;
        const curDistX = sh.x - sc;
        const curDistY = sh.y - sr;

        // Ao cruzar o centro de um tile, decide a próxima direção pela FSM
        const crossedX = sv.dx !== 0 && prevDistX * curDistX <= 0;
        const crossedY = sv.dy !== 0 && prevDistY * curDistY <= 0;
        const blocked = !isWalkable(st.walls, Math.round(sh.x + sv.dx * 0.51), Math.round(sh.y + sv.dy * 0.51));

        if (crossedX || crossedY || blocked) {
          const snappedC = ((Math.round(sh.x) % COLS) + COLS) % COLS;
          const snappedR = Math.max(0, Math.min(ROWS - 1, Math.round(sh.y)));
          sh.x = snappedC;
          sh.y = snappedR;
          sh.dir = chooseShadowDir(st, sh, snappedC, snappedR);
        }

        if (sh.x < -0.45) sh.x = COLS - 0.55;
        if (sh.x > COLS - 0.55) sh.x = -0.45;

        // Colisão Chaminha x Sombra
        if (sh.state !== 'returning' && Math.hypot(p.x - sh.x, p.y - sh.y) < 0.62) {
          if (sh.state === 'frightened') {
            sh.state = 'returning';
            st.banishCombo += 1;
            const bonus = 200 * Math.pow(2, Math.min(st.banishCombo - 1, 3));
            st.score += bonus;
            st.hitStop = 0.06;
            st.trauma = Math.min(1, st.trauma + 0.42);
            sfxBanishShadow(st.banishCombo);
            spawnParticles(st, sh.x * TILE + TILE / 2, sh.y * TILE + TILE / 2, '#38bdf8', 18);
            spawnPopup(st, sh.x * TILE + TILE / 2, sh.y * TILE, `+${bonus}`, '#38bdf8');
          } else if (p.invuln <= 0) {
            if (st.shields > 0) {
              st.shields -= 1;
              p.invuln = 2.0;
              sh.state = 'returning';
              st.hitStop = 0.09;
              st.trauma = Math.min(1, st.trauma + 0.48);
              sfxShieldBlock();
              spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#60a5fa', 20);
              spawnPopup(st, p.x * TILE + TILE / 2, p.y * TILE, 'ESCUDO!', '#60a5fa');
            } else {
              st.lives -= 1;
              st.hitStop = 0.12;
              st.trauma = 0.72;
              sfxHurt();
              spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#fb923c', 22);
              if (st.lives <= 0) {
                st.status = 'lost';
                setScreen('gameover');
                return;
              } else {
                p.x = st.playerSpawn.c;
                p.y = st.playerSpawn.r;
                p.dir = 'right';
                p.bufferedDir = 'right';
                p.invuln = 2.0;
                st.shadows.forEach((s, i) => {
                  s.x = st.ghostHome.c + (i % 2 === 0 ? -0.45 : 0.45);
                  s.y = st.ghostHome.r;
                  s.releaseDelay = 0.8 + i * 0.7;
                  s.state = 'scatter';
                });
              }
            }
          }
        }
      }
    };

    const drawScene = (st, realDt) => {
      const theme = st.level.theme;
      // Trauma shake em tempo real (decai mesmo durante hit-stop!)
      if (st.trauma > 0) {
        st.trauma = Math.max(0, st.trauma - 1.6 * realDt);
        st.shakeTime += realDt * 34;
      }
      const shake = st.trauma * st.trauma;
      const ox = shake * 8 * Math.sin(st.shakeTime * 1.7);
      const oy = shake * 6 * Math.sin(st.shakeTime * 2.3);

      // Atualiza partículas e popups em tempo real
      st.particles = st.particles.filter((pt) => {
        pt.life -= realDt;
        pt.x += pt.vx * 60 * realDt;
        pt.y += pt.vy * 60 * realDt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        return pt.life > 0;
      });
      st.popups = st.popups.filter((pp) => {
        pp.life -= realDt;
        pp.y -= 26 * realDt;
        return pp.life > 0;
      });

      ctx.save();
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
      ctx.translate(ox, oy);

      // Piso e paredes arredondadas temáticas
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = c * TILE;
          const y = r * TILE;
          if (st.walls[r][c]) {
            ctx.fillStyle = theme.wallFill;
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 8);
            ctx.fill();
            ctx.strokeStyle = theme.wallStroke;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          } else {
            ctx.fillStyle = theme.floor;
            ctx.fillRect(x, y, TILE, TILE);
          }
        }
      }

      // Fagulhas de Luz
      const pulse = 0.85 + 0.15 * Math.sin(st.elapsed * 6);
      st.pellets.forEach((k) => {
        const [c, r] = k.split(',').map(Number);
        const cx = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        ctx.fillStyle = theme.pellet;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.6 * pulse, 0, Math.PI * 2);
        ctx.fill();
      });

      // Candeias de Luz Plena (Power-ups)
      const pPulse = 0.85 + 0.2 * Math.sin(st.elapsed * 8);
      st.powers.forEach((k) => {
        const [c, r] = k.split(',').map(Number);
        const cx = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 13 * pPulse);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, theme.power);
        grad.addColorStop(1, 'rgba(250,204,21,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 13 * pPulse, 0, Math.PI * 2);
        ctx.fill();
      });

      // Relíquia Bônus no centro
      if (st.relicActive) {
        const rx = st.relicTile.c * TILE + TILE / 2;
        const ry = st.relicTile.r * TILE + TILE / 2 + Math.sin(st.elapsed * 6) * 2.5;
        ctx.fillStyle = st.level.relicColor;
        ctx.beginPath();
        ctx.arc(rx, ry, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Sombras 3D cartoon fofas e expressivas (com brilho, ondas animadas e personalidades)
      for (let sIdx = 0; sIdx < st.shadows.length; sIdx++) {
        const sh = st.shadows[sIdx];
        const sx = sh.x * TILE + TILE / 2;
        const sy = sh.y * TILE + TILE / 2 + Math.sin(st.elapsed * 7 + sIdx * 1.4) * 1.3;
        const blink = sh.state === 'frightened' && st.powerTimer < 2 && Math.floor(st.elapsed * 10) % 2 === 0;
        const isFright = sh.state === 'frightened';
        const isRet = sh.state === 'returning';

        if (!isRet) {
          // Sombra suave no chão
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.ellipse(sx, sy + 12, 10, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Corpo 3D com gradiente radial luminoso
          const baseCol = isFright ? (blink ? '#e2e8f0' : '#2563eb') : sh.color;
          const gBody = ctx.createRadialGradient(sx - 4, sy - 6, 2, sx, sy, 15);
          gBody.addColorStop(0, isFright ? (blink ? '#ffffff' : '#60a5fa') : '#ffffff');
          gBody.addColorStop(0.28, baseCol);
          gBody.addColorStop(1, isFright ? '#1e3a8a' : '#1e1b4b');

          const wave = Math.sin(st.elapsed * 12 + sIdx) * 1.5;
          ctx.fillStyle = gBody;
          ctx.beginPath();
          ctx.arc(sx, sy - 2, 12.2, Math.PI, 0);
          ctx.lineTo(sx + 12.2, sy + 9);
          ctx.quadraticCurveTo(sx + 8, sy + 13 + wave, sx + 4, sy + 9);
          ctx.quadraticCurveTo(sx, sy + 13 - wave, sx - 4, sy + 9);
          ctx.quadraticCurveTo(sx - 8, sy + 13 + wave, sx - 12.2, sy + 9);
          ctx.closePath();
          ctx.fill();

          // Contorno sutil brilhante
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 1.1;
          ctx.stroke();

          // Brilho especular fofo no topo (efeito toy-3D)
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.beginPath();
          ctx.ellipse(sx - 4.5, sy - 8, 3.4, 1.8, -0.45, 0, Math.PI * 2);
          ctx.fill();

          // Bochechinhas rosadas (quando não assustado)
          if (!isFright) {
            ctx.fillStyle = 'rgba(255, 182, 193, 0.45)';
            ctx.beginPath();
            ctx.arc(sx - 7.5, sy + 2.5, 2.1, 0, Math.PI * 2);
            ctx.arc(sx + 7.5, sy + 2.5, 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Olhos grandes expressivos olhando na direção do movimento
        const dv = DIRS[sh.dir];
        const eyeOffX = dv.dx * 2.3;
        const eyeOffY = dv.dy * 2.1;
        [-4.5, 4.5].forEach((ex) => {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(sx + ex, sy - 2, 4, 4.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isFright ? '#1e3a8a' : '#0f172a';
          ctx.beginPath();
          ctx.arc(sx + ex + eyeOffX, sy - 1.8 + eyeOffY, 2.0, 0, Math.PI * 2);
          ctx.fill();
          // Pontinho de brilho no olho
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sx + ex + eyeOffX - 0.7, sy - 2.6 + eyeOffY, 0.75, 0, Math.PI * 2);
          ctx.fill();
        });

        // Boca ondulada assustada no Modo Luz Plena
        if (isFright && !isRet) {
          ctx.strokeStyle = blink ? '#1e3a8a' : '#fde047';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx - 5.5, sy + 5);
          ctx.quadraticCurveTo(sx - 2.7, sy + 3, sx, sy + 5);
          ctx.quadraticCurveTo(sx + 2.7, sy + 7, sx + 5.5, sy + 5);
          ctx.stroke();
        }
      }

      // Herói: CHAMINHA (com brilho, squash & stretch, escudo e coroa!)
      const p = st.player;
      const px = p.x * TILE + TILE / 2;
      const py = p.y * TILE + TILE / 2;
      const flashInvuln = p.invuln > 0 && Math.floor(st.elapsed * 14) % 2 === 0;

      if (!flashInvuln) {
        ctx.save();
        ctx.translate(px, py);
        const sxScale = p.squash;
        const syScale = 2 - p.squash;
        ctx.scale(sxScale, syScale);

        // Aura de Luz Plena ou brilho natural
        const glowRadius = st.powerTimer > 0 ? 22 : 16;
        const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, glowRadius);
        glow.addColorStop(0, st.powerTimer > 0 ? 'rgba(254, 240, 138, 0.95)' : 'rgba(251, 146, 60, 0.55)');
        glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Anel do Escudo de Fé
        if (st.shields > 0) {
          ctx.strokeStyle = 'rgba(96, 165, 250, 0.9)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Corpo externo da chama (gota estilizada fofa)
        const flicker = Math.sin(st.elapsed * 16) * 1.2;
        ctx.fillStyle = st.powerTimer > 0 ? '#facc15' : '#f97316';
        ctx.beginPath();
        ctx.moveTo(0, -14 - flicker);
        ctx.bezierCurveTo(11, -5, 13, 6, 0, 12);
        ctx.bezierCurveTo(-13, 6, -11, -5, 0, -14 - flicker);
        ctx.fill();

        // Núcleo dourado quente
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.bezierCurveTo(7, -1, 8, 6, 0, 10);
        ctx.bezierCurveTo(-8, 6, -7, -1, 0, -7);
        ctx.fill();

        // Coroa dourada evolutiva (quando >= 3 níveis de upgrade)
        if (st.hasCrown) {
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(-5, -12);
          ctx.lineTo(-3, -17);
          ctx.lineTo(0, -14);
          ctx.lineTo(3, -17);
          ctx.lineTo(5, -12);
          ctx.closePath();
          ctx.fill();
        }

        // Olhos fofos olhando na direção do movimento + bochechas e sorriso
        const pv = DIRS[p.dir];
        [-3.8, 3.8].forEach((ex) => {
          ctx.fillStyle = '#431407';
          ctx.beginPath();
          ctx.arc(ex + pv.dx * 1.6, 0.5 + pv.dy * 1.4, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex + pv.dx * 1.6 - 0.7, -0.2 + pv.dy * 1.4, 0.85, 0, Math.PI * 2);
          ctx.fill();
        });
        // Bochechinhas
        ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.beginPath();
        ctx.arc(-6.2, 3.8, 1.8, 0, Math.PI * 2);
        ctx.arc(6.2, 3.8, 1.8, 0, Math.PI * 2);
        ctx.fill();
        // Sorriso animado (abre e fecha enquanto corre!)
        const mouthOpen = 1.4 + Math.abs(Math.sin(st.elapsed * 14)) * 2.1;
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath();
        ctx.ellipse(pv.dx * 1.2, 4.8 + pv.dy * 0.8, 2.6, mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // Partículas
      for (const pt of st.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Textos flutuantes
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (const pp of st.popups) {
        ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
        ctx.fillStyle = pp.color;
        ctx.fillText(pp.text, pp.x, pp.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const tick = (now) => {
      const realDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const st = stateRef.current;

      if (st && st.status === 'playing') {
        if (st.hitStop > 0) {
          st.hitStop = Math.max(0, st.hitStop - realDt);
        } else {
          stepSimulation(st, realDt);
        }
        drawScene(st, realDt);

        hudAccum += realDt;
        if (hudAccum >= 0.1) {
          hudAccum = 0;
          setHud({
            score: st.score,
            lives: st.lives,
            shields: st.shields,
            powerLeft: Math.ceil(st.powerTimer),
            progressPct: Math.round((st.collectedCount / Math.max(1, st.totalCollectibles)) * 100),
            paused: false,
            dir: st.player.dir
          });
        }
      } else if (st && st.status === 'paused') {
        drawScene(st, 0);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [screen, userEmail, addCoins]);

  // Gestos de Swipe (radial deadzone 18px)
  const handleSwipeStart = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    swipeStartRef.current = { x: pt.clientX, y: pt.clientY };
  };

  const handleSwipeMove = (e) => {
    if (!swipeStartRef.current) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - swipeStartRef.current.x;
    const dy = pt.clientY - swipeStartRef.current.y;
    if (Math.hypot(dx, dy) < 18) return; // deadzone radial
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 'right' : 'left');
    } else {
      queueDirection(dy > 0 ? 'down' : 'up');
    }
    swipeStartRef.current = { x: pt.clientX, y: pt.clientY };
  };

  const handleSwipeEnd = () => {
    swipeStartRef.current = null;
  };

  const handleBuyUpgrade = (upg) => {
    const lvl = save.upgrades?.[upg.id] || 0;
    if (lvl >= upg.maxLevel) return;
    const cost = upg.costs[lvl];
    if (userCoins < cost) return;
    addCoins(-cost);
    sfxRelic();
    const nextSave = buyTrilhaUpgrade(userEmail, upg.id, upg.maxLevel);
    setSave(nextSave);
  };

  const totalStars = Object.values(save.levels || {}).reduce((acc, l) => acc + (l.stars || 0), 0);

  return (
    <div className="tl-root">
      {/* ════════════ TELA 1: MAPA DE EVOLUÇÃO & UPGRADES ════════════ */}
      {screen === 'map' && (
        <>
          <div className="tl-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button type="button" onClick={onBack} className="arcade-back-btn" aria-label="Voltar ao Arcade">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="tl-title-wrap">
                <h2 className="tl-title">Chaminha: Trilha da Luz</h2>
                <span className="tl-sub">{totalStars} / 15 estrelas conquistadas</span>
              </div>
            </div>
            <div className="arcade-coins-pill">
              {ChaminhaCoin ? <ChaminhaCoin size={18} /> : null}
              <span>{userCoins}</span>
            </div>
          </div>

          <div className="tl-tabs">
            <button type="button" className={`tl-tab-btn ${mapTab === 'stages' ? 'active' : ''}`} onClick={() => { playTap(); setMapTab('stages'); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
              </svg>
              Mapa (5 Fases)
            </button>
            <button type="button" className={`tl-tab-btn ${mapTab === 'upgrades' ? 'active' : ''}`} onClick={() => { playTap(); setMapTab('upgrades'); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              Evoluir Chaminha
            </button>
          </div>

          {mapTab === 'stages' ? (
            <div className="tl-map-canvas">
              {/* Arte vetorial de biomas + trilha dourada ligando as 5 fases */}
              <svg className="tl-map-svg-bg" viewBox="0 0 360 504" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="tlSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#312e81" />
                    <stop offset="22%" stopColor="#0284c7" />
                    <stop offset="48%" stopColor="#c2410c" />
                    <stop offset="72%" stopColor="#d97706" />
                    <stop offset="100%" stopColor="#16a34a" />
                  </linearGradient>
                </defs>
                <rect width="360" height="504" fill="url(#tlSky)" />
                {/* Camadas suaves de relevo + decorações temáticas dos 5 biomas */}
                <path d="M0 115 Q90 85 180 112 T360 105 L360 504 L0 504 Z" fill="rgba(14, 165, 233, 0.32)" />
                <path d="M0 215 Q120 185 240 215 T360 205 L360 504 L0 504 Z" fill="rgba(180, 83, 9, 0.34)" />
                <path d="M0 320 Q110 290 220 320 T360 310 L360 504 L0 504 Z" fill="rgba(217, 119, 6, 0.38)" />
                <path d="M0 405 Q95 375 190 400 T360 392 L360 504 L0 504 Z" fill="rgba(22, 163, 74, 0.55)" />

                {/* Nuvenzinhas fofas e estrelas na Cidade de Ouro */}
                <g fill="rgba(255,255,255,0.28)">
                  <circle cx="58" cy="48" r="14" /><circle cx="74" cy="44" r="18" /><circle cx="92" cy="48" r="13" />
                  <circle cx="282" cy="64" r="13" /><circle cx="298" cy="60" r="16" /><circle cx="314" cy="64" r="12" />
                </g>
                <g fill="#fde047" opacity="0.85">
                  <circle cx="122" cy="36" r="2.5" /><circle cx="242" cy="40" r="3" /><circle cx="150" cy="86" r="2" /><circle cx="268" cy="96" r="2.2" />
                </g>

                {/* Barquinho fofo no Mar da Galileia */}
                <g transform="translate(245, 148)" opacity="0.85">
                  <path d="M0 18 Q18 28 36 18 Z" fill="#b45309" />
                  <path d="M18 18 L18 2 L30 14 Z" fill="#fef3c7" />
                </g>

                {/* Torres antigas em Jericó */}
                <g transform="translate(42, 232)" fill="rgba(254, 215, 170, 0.45)">
                  <rect x="0" y="10" width="22" height="28" rx="3" />
                  <rect x="26" y="18" width="20" height="20" rx="3" />
                  <rect x="0" y="4" width="6" height="8" /><rect x="16" y="4" width="6" height="8" />
                </g>

                {/* Dunas / Monte Sinai */}
                <path d="M235 352 L282 296 L332 352 Z" fill="rgba(251, 191, 36, 0.35)" />

                {/* Árvores fofas no Jardim do Éden */}
                <g transform="translate(46, 422)">
                  <rect x="10" y="22" width="6" height="14" rx="2" fill="#78350f" />
                  <circle cx="13" cy="18" r="13" fill="#22c55e" />
                  <circle cx="6" cy="21" r="8" fill="#4ade80" />
                </g>
                <g transform="translate(278, 418)">
                  <rect x="10" y="22" width="6" height="14" rx="2" fill="#78350f" />
                  <circle cx="13" cy="18" r="14" fill="#16a34a" />
                  <circle cx="20" cy="21" r="8" fill="#4ade80" />
                </g>

                {/* Trilha dourada sinuosa */}
                <path
                  d="M180 425 C 120 390, 94 370, 94 338 C 94 295, 260 290, 260 252 C 260 210, 108 205, 108 166 C 108 125, 194 115, 194 76"
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="14 12"
                  opacity="0.88"
                />
              </svg>

              {TRILHA_LEVELS.map((lvl) => {
                const unlocked = lvl.id <= save.unlockedLevel;
                const isCurrent = lvl.id === save.unlockedLevel;
                const stats = save.levels?.[lvl.id];
                const stars = stats?.stars || 0;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    disabled={!unlocked}
                    className={`tl-map-node ${isCurrent ? 'current' : ''}`}
                    style={{ left: `${lvl.mapPos.x}%`, top: `${lvl.mapPos.y}%` }}
                    onClick={() => startLevel(lvl)}
                  >
                    {isCurrent && (
                      <img src="/mascote-chaminha.png" alt="Chaminha na trilha" className="tl-map-chaminha" />
                    )}
                    <div
                      className="tl-node-circle"
                      style={{
                        background: unlocked
                          ? `linear-gradient(135deg, ${lvl.theme.accent}, #f97316)`
                          : '#475569'
                      }}
                    >
                      {unlocked ? (
                        lvl.id
                      ) : (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4">
                          <rect x="3" y="11" width="18" height="11" rx="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      )}
                    </div>
                    <span className="tl-node-label">{lvl.name}</span>
                    {unlocked && (
                      <div className="tl-node-stars">
                        {[1, 2, 3].map((n) => (
                          <StarSvg key={n} filled={n <= stars} size={12} />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="tl-upgrades-list">
              {TRILHA_UPGRADES.map((upg) => {
                const lvl = save.upgrades?.[upg.id] || 0;
                const isMax = lvl >= upg.maxLevel;
                const cost = isMax ? 0 : upg.costs[lvl];
                return (
                  <div key={upg.id} className="tl-upgrade-card">
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 900, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                        {upg.name} <span style={{ color: 'var(--orange)', fontSize: '0.78rem' }}>({upg.bonusPerLevel})</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {upg.desc}
                      </div>
                      <div className="tl-upgrade-dots">
                        {[0, 1, 2].map((i) => (
                          <span key={i} className={`tl-upgrade-dot ${i < lvl ? 'filled' : ''}`} />
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="tl-buy-btn"
                      disabled={isMax || userCoins < cost}
                      onClick={() => handleBuyUpgrade(upg)}
                    >
                      {isMax ? 'MÁXIMO' : `${cost}`}
                      {!isMax && ChaminhaCoin ? <ChaminhaCoin size={15} /> : null}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ════════════ TELA 2: JOGO ATIVO (CANVAS 2D 60FPS) ════════════ */}
      {screen === 'play' && (
        <>
          <div className="tl-hud-bar">
            <div className="tl-hud-group">
              <button
                type="button"
                className="arcade-icon-btn"
                style={{ width: 34, height: 34, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none' }}
                onClick={togglePause}
                aria-label="Pausar"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              </button>
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 900, lineHeight: 1.1 }}>
                  F{activeLevel.id} • {activeLevel.name}
                </div>
                <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>{hud.progressPct}% iluminado</div>
              </div>
            </div>

            <div className="tl-hud-group">
              {hud.powerLeft > 0 && <span className="tl-hud-badge power">Luz {hud.powerLeft}s</span>}
              {hud.shields > 0 && <span className="tl-hud-badge" style={{ color: '#93c5fd' }}>Escudo {hud.shields}</span>}
              <span className="tl-hud-badge" style={{ color: '#fde047' }}>{hud.score}</span>
              <span className="tl-hud-badge" style={{ color: '#fca5a5' }}>{hud.lives}♥</span>
            </div>
          </div>

          <div
            className="tl-stage-wrap"
            style={{ border: `2px solid ${activeLevel.theme.wallStroke}` }}
            onTouchStart={handleSwipeStart}
            onTouchMove={handleSwipeMove}
            onTouchEnd={handleSwipeEnd}
            onPointerDown={handleSwipeStart}
            onPointerMove={(e) => { if (e.buttons === 1) handleSwipeMove(e); }}
            onPointerUp={handleSwipeEnd}
          >
            <canvas ref={canvasRef} className="tl-canvas" />

            {hud.paused && (
              <div className="tl-overlay">
                <h3 style={{ margin: '0 0 8px', fontSize: '1.4rem', fontWeight: 900 }}>Jogo Pausado</h3>
                <p style={{ margin: '0 0 18px', fontSize: '0.86rem', opacity: 0.85 }}>{activeLevel.verse}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 230 }}>
                  <button type="button" className="btn-primary" onClick={togglePause} style={{ padding: '12px 18px', borderRadius: 12 }}>
                    Continuar
                  </button>
                  <button type="button" className="arcade-secondary-btn" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} onClick={toggleMute}>
                    {muted ? 'Ativar Sons' : 'Silenciar Sons'}
                  </button>
                  <button type="button" className="arcade-secondary-btn" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} onClick={() => setScreen('map')}>
                    Voltar ao Mapa
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Console Arcade Colorido & Divertido (Chaminha + Música + D-Pad 3D) */}
          <div className="tl-console-deck">
            <div className="tl-companion-panel">
              <div className="tl-companion-row">
                <div className={`tl-companion-avatar ${hud.powerLeft > 0 ? 'power' : ''}`}>
                  <img src="/mascote-chaminha.png" alt="Chaminha" />
                </div>
                <div>
                  <div className="tl-companion-status">
                    {hud.powerLeft > 0
                      ? `LUZ PLENA! (${hud.powerLeft}s)`
                      : hud.shields > 0
                      ? 'Escudo de Fé ativo!'
                      : 'Chaminha na trilha!'}
                  </div>
                  <div className="tl-companion-hint">
                    {hud.powerLeft > 0 ? 'Dissipe as sombras azuis!' : 'Arraste no mapa ou toque nas setas'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className={`tl-music-pill ${!muted ? 'on' : ''}`}
                onClick={toggleMute}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
                {muted ? 'Música: OFF' : 'Música: ON'}
              </button>
            </div>

            <div className="tl-dpad-cross">
              <div />
              <button
                type="button"
                className={`tl-dpad-btn ${hud.dir === 'up' ? 'active' : ''}`}
                onPointerDown={() => queueDirection('up')}
                aria-label="Cima"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="18 15 12 9 6 15" /></svg>
              </button>
              <div />

              <button
                type="button"
                className={`tl-dpad-btn ${hud.dir === 'left' ? 'active' : ''}`}
                onPointerDown={() => queueDirection('left')}
                aria-label="Esquerda"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              <div className="tl-dpad-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#fde047">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <button
                type="button"
                className={`tl-dpad-btn ${hud.dir === 'right' ? 'active' : ''}`}
                onPointerDown={() => queueDirection('right')}
                aria-label="Direita"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="9 18 15 12 9 6" /></svg>
              </button>

              <div />
              <button
                type="button"
                className={`tl-dpad-btn ${hud.dir === 'down' ? 'active' : ''}`}
                onPointerDown={() => queueDirection('down')}
                aria-label="Baixo"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="6 9 12 15 18 9" /></svg>
              </button>
              <div />
            </div>
          </div>
        </>
      )}

      {/* ════════════ TELA 3: EVOLUÇÃO / VITÓRIA DA FASE ════════════ */}
      {screen === 'victory' && victoryInfo && (
        <div className="arcade-result-card">
          <img src={trophyArcadeImg} alt="Vitória Trilha da Luz" className="arcade-trophy-img" />
          <h2 style={{ margin: '0 0 4px', fontSize: '1.45rem', fontWeight: 900, color: 'var(--orange)' }}>
            {victoryInfo.level.name} Iluminado!
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            {victoryInfo.level.verse}
          </p>

          <div className="arcade-stars-row">
            {[1, 2, 3].map((n) => (
              <StarSvg key={n} filled={n <= victoryInfo.stars} size={34} />
            ))}
          </div>

          <div className="arcade-result-stats">
            <div className="arcade-stat-box">
              <div className="arcade-stat-label">Pontos</div>
              <div className="arcade-stat-val">{victoryInfo.score}</div>
            </div>
            <div className="arcade-stat-box">
              <div className="arcade-stat-label">Chaminhas</div>
              <div className="arcade-stat-val" style={{ color: 'var(--orange)' }}>+{victoryInfo.coinsEarned}</div>
            </div>
          </div>

          <div className="arcade-result-actions">
            {victoryInfo.nextLevel && (
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '14px 20px', fontSize: '1rem', borderRadius: 14, width: '100%' }}
                onClick={() => startLevel(victoryInfo.nextLevel)}
              >
                Avançar: {victoryInfo.nextLevel.name}
              </button>
            )}
            <button
              type="button"
              className="arcade-secondary-btn"
              onClick={() => { setMapTab('upgrades'); setScreen('map'); }}
            >
              Evoluir Chaminha
            </button>
            <button type="button" className="arcade-secondary-btn" onClick={() => setScreen('map')}>
              Ver Mapa das Fases
            </button>
          </div>
        </div>
      )}

      {/* ════════════ TELA 4: TENTAR NOVAMENTE ════════════ */}
      {screen === 'gameover' && (
        <div className="arcade-result-card">
          <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', fontWeight: 900, color: 'var(--orange)' }}>
            Quase lá!
          </h2>
          <p style={{ margin: '0 0 20px', fontSize: '0.92rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            A luz sempre vence as sombras. Que tal tentar de novo ou evoluir o Chaminha?
          </p>
          <div className="arcade-result-actions">
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '14px 20px', fontSize: '1rem', borderRadius: 14, width: '100%' }}
              onClick={() => startLevel(activeLevel)}
            >
              Tentar Novamente
            </button>
            <button
              type="button"
              className="arcade-secondary-btn"
              onClick={() => { setMapTab('upgrades'); setScreen('map'); }}
            >
              Evoluir Chaminha
            </button>
            <button type="button" className="arcade-secondary-btn" onClick={() => setScreen('map')}>
              Voltar ao Mapa
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
