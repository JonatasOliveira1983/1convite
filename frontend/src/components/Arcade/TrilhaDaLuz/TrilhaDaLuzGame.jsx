import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TRILHA_LEVELS, TRILHA_UPGRADES, SHADOW_PROFILES } from './trilhaData';
import {
  loadTrilhaSave,
  recordLevelCompletion,
  buyTrilhaUpgrade,
  loadTrilhaRanking,
  addTrilhaRankingEntry
} from './trilhaProgress';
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
  sfxStageWin,
  sfxCountdown
} from './trilhaAudio';
import { drawChaminhaHD, drawChaminhaDefeat, drawGhostHD, drawBiblePowerUpHD, drawFruitHD } from './trilhaSprites';
import { playTap, isArcadeMuted, setArcadeMuted } from '../arcadeSounds';
import trophyArcadeImg from '../../../assets/arcade/trophy-arcade.jpg';
import trilhaLuzBannerImg from '../../../assets/arcade/trilha-luz-banner.jpg';
import trilhaLuzPosterImg from '../../../assets/arcade/trilha-luz-poster.jpg';
import trilhaLuzMapaImg from '../../../assets/arcade/trilha-luz-mapa.jpg';
import './TrilhaDaLuz.css';

const COLS = 15;
const ROWS = 17;
const TILE = 32;
const FOOTER_H = 36;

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

const GAMEOVER_MESSAGES = [
  {
    text: 'Não desanime! A luz sempre vence a escuridão. Respire fundo e tente de novo!',
    verse: 'João 1:5 — "A luz brilha nas trevas, e as trevas não a derrotaram."'
  },
  {
    text: 'Nunca desista! Mesmo quando a chama parece pequena, Deus reacende a sua força!',
    verse: 'Salmos 27:1 — "O Senhor é a minha luz e a minha salvação; de quem terei medo?"'
  },
  {
    text: 'Cada passo na trilha deixa a sua fé mais forte. Acenda a chama novamente!',
    verse: 'Josué 1:9 — "Seja forte e corajoso! Não se apavore nem desanime."'
  }
];

function isWalkable(walls, c, r, doors = null, allowDoor = false) {
  if (r < 0 || r >= ROWS) return false;
  const wrappedC = ((c % COLS) + COLS) % COLS;
  if (walls[r][wrappedC]) return false;
  if (!allowDoor && doors && doors.has(`${wrappedC},${r}`)) return false;
  return true;
}

// Menor caminho real no labirinto (BFS) para os olhos retornarem à Casa das Sombras sem travar nas paredes
function findNextStepBFS(walls, doors, startC, startR, targetC, targetR) {
  const sc = ((startC % COLS) + COLS) % COLS;
  const tc = ((targetC % COLS) + COLS) % COLS;
  if (sc === tc && startR === targetR) return null;

  const visited = new Uint8Array(COLS * ROWS);
  visited[startR * COLS + sc] = 1;
  const queue = [];

  for (const d of DIR_KEYS) {
    const nc = ((sc + DIRS[d].dx) % COLS + COLS) % COLS;
    const nr = startR + DIRS[d].dy;
    if (!isWalkable(walls, nc, nr, doors, true)) continue;
    if (nc === tc && nr === targetR) return d;
    const idx = nr * COLS + nc;
    if (!visited[idx]) {
      visited[idx] = 1;
      queue.push({ c: nc, r: nr, firstDir: d });
    }
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    for (const d of DIR_KEYS) {
      const nc = ((cur.c + DIRS[d].dx) % COLS + COLS) % COLS;
      const nr = cur.r + DIRS[d].dy;
      if (!isWalkable(walls, nc, nr, doors, true)) continue;
      if (nc === tc && nr === targetR) return cur.firstDir;
      const idx = nr * COLS + nc;
      if (!visited[idx]) {
        visited[idx] = 1;
        queue.push({ c: nc, r: nr, firstDir: cur.firstDir });
      }
    }
  }

  return null;
}

function buildInitialGameState(level, upgrades, carryScore = 0) {
  const walls = [];
  const doors = new Set();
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
      if (ch === 'D') doors.add(`${c},${r}`);
      if (ch === '.') pellets.add(`${c},${r}`);
      if (ch === 'O') powers.add(`${c},${r}`);
      if (ch === 'P') playerSpawn = { c, r };
      if (ch === 'G') ghostHome = { c, r };
      if (ch === 'B') relicTile = { c, r };
    }
    walls.push(row);
  }

  const speedMult = 1 + (upgrades.speed || 0) * 0.08;
  const powerMax = 7.0 + (upgrades.power || 0) * 1.5;
  const shieldsStart = upgrades.shield || 0;

  // Os fantasmas começam visíveis DENTRO da Casa das Sombras (c=6, 7, 8, 7; r=7)
  const houseSlots = [
    { c: ghostHome.c, r: ghostHome.r },
    { c: ghostHome.c - 1, r: ghostHome.r },
    { c: ghostHome.c + 1, r: ghostHome.r },
    { c: ghostHome.c, r: ghostHome.r }
  ];

  const shadows = SHADOW_PROFILES.slice(0, level.shadowCount).map((prof, idx) => {
    const slot = houseSlots[idx] || ghostHome;
    return {
      ...prof,
      fromC: slot.c,
      fromR: slot.r,
      toC: slot.c,
      toR: slot.r,
      moveT: 1,
      x: slot.c,
      y: slot.r,
      dir: 'up',
      state: 'scatter',
      inHouse: true,
      releaseDelay: idx * 1.6,
      home: ghostHome
    };
  });

  return {
    level,
    walls,
    doors,
    pellets,
    powers,
    totalCollectibles: pellets.size + powers.size,
    collectedCount: 0,
    playerSpawn,
    ghostHome,
    relicTile,
    relicActive: false,
    relicSpawnStage: 0,
    relicCollectedCount: 0,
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
    defeatTimer: 0,
    score: carryScore,
    lives: 3,
    shields: shieldsStart,
    hasCrown: (upgrades.speed || 0) + (upgrades.power || 0) + (upgrades.shield || 0) >= 3,
    trauma: 0,
    shakeTime: 0,
    hitStop: 0,
    particles: [],
    popups: [],
    elapsed: 0,
    liveMsg: '',
    liveMsgTimer: 0,
    status: 'ready' // ready (esperando START / contagem) | playing | paused | won | lost
  };
}

export default function TrilhaDaLuzGame({
  onBack,
  userCoins = 0,
  setUserCoins,
  userEmail = '',
  ChaminhaCoin
}) {
  // splash | ranking | turn | map | play | victory | gameover | podium
  const [screen, setScreen] = useState('splash');
  const [mapTab, setMapTab] = useState('stages');
  const [save, setSave] = useState(() => loadTrilhaSave(userEmail));
  const [ranking, setRanking] = useState(() => loadTrilhaRanking(userEmail));
  const [muted, setMuted] = useState(() => isArcadeMuted());

  // Modo 1 a 4 jogadores (Pass & Play)
  const [playerCount, setPlayerCount] = useState(1);
  const [playerNames, setPlayerNames] = useState(['Jogador 1', 'Jogador 2', 'Jogador 3', 'Jogador 4']);
  const [partyPlayers, setPartyPlayers] = useState([]); // [{ name, score, maxLevel }]
  const [partyTurnIdx, setPartyTurnIdx] = useState(0);

  const [activeLevel, setActiveLevel] = useState(TRILHA_LEVELS[0]);
  const [hud, setHud] = useState({ score: 0, lives: 3, shields: 0, powerLeft: 0, progressPct: 0, paused: false, dir: 'right', liveMsg: '' });
  const [readyPhase, setReadyPhase] = useState(null); // 'waitStart' | 3 | 2 | 1 | 'go' | null
  const [victoryInfo, setVictoryInfo] = useState(null);
  const [gameoverInfo, setGameoverInfo] = useState({ score: 0, progressPct: 0, msgIdx: 0 });
  const countdownTimersRef = useRef([]);

  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const swipeStartRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    setSave(loadTrilhaSave(userEmail));
    setRanking(loadTrilhaRanking(userEmail));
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

  // Música de fundo contínua: menu suave no Splash/Mapa, música arcade na fase!
  useEffect(() => {
    if (screen === 'play') {
      startTrilhaMusic('normal');
      setTrilhaMusicMode('normal');
    } else if (screen === 'map' || screen === 'splash' || screen === 'turn' || screen === 'ranking') {
      startTrilhaMusic('menu');
      setTrilhaMusicMode('menu');
    } else {
      stopTrilhaMusic();
    }
    return () => stopTrilhaMusic();
  }, [screen]);

  const queueDirection = useCallback((dir) => {
    const st = stateRef.current;
    if (!st || st.status !== 'playing') return;
    st.player.bufferedDir = dir;
    st.player.bufferTimer = 0.28;
  }, []);

  const clearCountdownTimers = useCallback(() => {
    countdownTimersRef.current.forEach((id) => clearTimeout(id));
    countdownTimersRef.current = [];
  }, []);

  const runCountdown = useCallback(
    (startNum = 3) => {
      clearCountdownTimers();
      const st = stateRef.current;
      if (st) st.status = 'ready';

      const steps = startNum === 3 ? [3, 2, 1, 'go'] : [2, 1, 'go'];
      steps.forEach((step, idx) => {
        const id = setTimeout(() => {
          setReadyPhase(step);
          sfxCountdown(step);
          if (step === 'go') {
            const goId = setTimeout(() => {
              setReadyPhase(null);
              if (stateRef.current && stateRef.current.status === 'ready') {
                stateRef.current.status = 'playing';
              }
            }, 420);
            countdownTimersRef.current.push(goId);
          }
        }, idx * 560);
        countdownTimersRef.current.push(id);
      });
    },
    [clearCountdownTimers]
  );

  useEffect(() => () => clearCountdownTimers(), [clearCountdownTimers]);

  const startLevel = useCallback(
    (level, carryScore = 0) => {
      clearCountdownTimers();
      playTap();
      setActiveLevel(level);
      const st = buildInitialGameState(level, save.upgrades, carryScore);
      stateRef.current = st;
      setHud({
        score: carryScore,
        lives: st.lives,
        shields: st.shields,
        powerLeft: 0,
        progressPct: 0,
        paused: false,
        dir: 'right',
        liveMsg: ''
      });
      setVictoryInfo(null);
      setReadyPhase('waitStart');
      setScreen('play');
    },
    [save.upgrades, clearCountdownTimers]
  );

  const handleStartFromSplash = () => {
    playTap();
    startTrilhaMusic('menu');
    if (playerCount === 1) {
      setPartyPlayers([]);
      setPartyTurnIdx(0);
      setScreen('map');
    } else {
      const roster = Array.from({ length: playerCount }, (_, i) => ({
        name: (playerNames[i] || `Jogador ${i + 1}`).trim() || `Jogador ${i + 1}`,
        score: 0,
        maxLevel: 1
      }));
      setPartyPlayers(roster);
      setPartyTurnIdx(0);
      setActiveLevel(TRILHA_LEVELS[0]);
      setScreen('turn');
    }
  };

  const finishPartyTurn = useCallback(
    (finalScore, levelReached) => {
      const currentPlayer = partyPlayers[partyTurnIdx];
      if (!currentPlayer) {
        setScreen('gameover');
        return;
      }
      const nextRanking = addTrilhaRankingEntry(userEmail, {
        playerName: currentPlayer.name,
        score: finalScore,
        levelReached
      });
      setRanking(nextRanking);

      const updated = partyPlayers.map((pl, idx) =>
        idx === partyTurnIdx ? { ...pl, score: finalScore, maxLevel: Math.max(pl.maxLevel, levelReached) } : pl
      );
      setPartyPlayers(updated);

      if (partyTurnIdx + 1 < updated.length) {
        setPartyTurnIdx(partyTurnIdx + 1);
        setActiveLevel(TRILHA_LEVELS[0]);
        setScreen('turn');
      } else {
        setScreen('podium');
      }
    },
    [partyPlayers, partyTurnIdx, userEmail]
  );

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setArcadeMuted(next);
    if (!next) {
      playTap();
      startTrilhaMusic(screen === 'play' ? 'normal' : 'menu');
    }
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

  // Loop Principal 60fps (blindado contra tela preta!)
  useEffect(() => {
    if (screen !== 'play') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const totalW = COLS * TILE;
    const totalH = ROWS * TILE + FOOTER_H;
    canvas.width = totalW * dpr;
    canvas.height = totalH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let lastTime = performance.now();
    let hudAccum = 0;

    const spawnParticles = (st, x, y, color, count = 8) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.4 + Math.random() * 2.8;
        st.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 2.8 + Math.random() * 2.6
        });
      }
    };

    const spawnPopup = (st, x, y, text, color = '#fde047') => {
      st.popups.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
    };

    const handleStageWin = (st) => {
      st.status = 'won';
      sfxStageWin();
      const stars = st.lives >= 3 ? 3 : st.lives === 2 ? 2 : 1;
      const coinsEarned = st.level.rewardCoins + st.relicCollectedCount * 10;
      addCoins(coinsEarned);

      const activeName =
        partyPlayers.length > 0
          ? partyPlayers[partyTurnIdx]?.name || 'Jogador'
          : (playerNames[0] || 'Jogador 1').trim() || 'Jogador 1';

      const nextRanking = addTrilhaRankingEntry(userEmail, {
        playerName: activeName,
        score: st.score,
        levelReached: st.level.id
      });
      setRanking(nextRanking);

      const nextSave = recordLevelCompletion(userEmail, st.level.id, {
        score: st.score,
        stars,
        collectedRelic: st.relicCollectedCount > 0
      });
      setSave(nextSave);

      // No modo 2-4 players: avança automaticamente se houver próxima fase, ou encerra o turno ao zerar a Fase 5
      if (partyPlayers.length > 0) {
        const nextLvl = TRILHA_LEVELS.find((l) => l.id === st.level.id + 1);
        if (nextLvl) {
          startLevel(nextLvl, st.score);
        } else {
          finishPartyTurn(st.score, st.level.id);
        }
        return;
      }

      setVictoryInfo({
        level: st.level,
        score: st.score,
        stars,
        coinsEarned,
        relicCollected: st.relicCollectedCount > 0,
        nextLevel: TRILHA_LEVELS.find((l) => l.id === st.level.id + 1) || null
      });
      setScreen('victory');
    };

    const resetPositionsAfterHit = (st) => {
      st.player.x = st.playerSpawn.c;
      st.player.y = st.playerSpawn.r;
      st.player.dir = 'right';
      st.player.bufferedDir = 'right';
      st.player.invuln = 2.0;
      const houseSlots = [
        { c: st.ghostHome.c, r: st.ghostHome.r },
        { c: st.ghostHome.c - 1, r: st.ghostHome.r },
        { c: st.ghostHome.c + 1, r: st.ghostHome.r },
        { c: st.ghostHome.c, r: st.ghostHome.r }
      ];
      st.shadows.forEach((s, i) => {
        const slot = houseSlots[i] || st.ghostHome;
        s.fromC = slot.c;
        s.fromR = slot.r;
        s.toC = slot.c;
        s.toR = slot.r;
        s.moveT = 1;
        s.x = slot.c;
        s.y = slot.r;
        s.dir = 'up';
        s.inHouse = true;
        s.releaseDelay = 0.6 + i * 1.1;
        s.state = 'scatter';
      });
      runCountdown(2);
    };

    const pickNextGhostStep = (st, sh) => {
      const c = sh.fromC;
      const r = sh.fromR;

      // Se está dentro da Casa das Sombras, sai guiado pela portinha branca (7,6 -> 7,5)!
      if (sh.inHouse) {
        if (c < st.ghostHome.c) {
          sh.dir = 'right';
          sh.toC = c + 1;
          sh.toR = r;
          sh.moveT = 0;
          return;
        }
        if (c > st.ghostHome.c) {
          sh.dir = 'left';
          sh.toC = c - 1;
          sh.toR = r;
          sh.moveT = 0;
          return;
        }
        if (r > st.ghostHome.r - 2) {
          sh.dir = 'up';
          sh.toC = c;
          sh.toR = r - 1;
          sh.moveT = 0;
          return;
        }
        sh.inHouse = false;
      }

      const allowDoor = sh.state === 'returning';
      const opp = DIRS[sh.dir].opp;

      let candidates = DIR_KEYS.filter((d) => d !== opp && isWalkable(st.walls, c + DIRS[d].dx, r + DIRS[d].dy, st.doors, allowDoor));
      if (candidates.length === 0) {
        candidates = DIR_KEYS.filter((d) => isWalkable(st.walls, c + DIRS[d].dx, r + DIRS[d].dy, st.doors, allowDoor));
      }
      if (candidates.length === 0) return;

      let chosen = candidates[0];
      if (sh.state === 'returning') {
        const bfsDir = findNextStepBFS(st.walls, st.doors, c, r, sh.home.c, sh.home.r);
        if (bfsDir) {
          chosen = bfsDir;
        }
      } else if (sh.state === 'frightened') {
        chosen = candidates[Math.floor(Math.random() * candidates.length)];
      } else {
        let target = sh.scatter;
        if (sh.state === 'chase') {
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
            const dist = Math.hypot(px - c, py - r);
            target = dist > 4.2 ? { c: px, r: py } : sh.scatter;
          }
        }

        let bestDist = Infinity;
        for (const d of candidates) {
          const nc = ((c + DIRS[d].dx) % COLS + COLS) % COLS;
          const nr = r + DIRS[d].dy;
          const dist = (nc - target.c) ** 2 + (nr - target.r) ** 2;
          if (dist < bestDist) {
            bestDist = dist;
            chosen = d;
          }
        }
      }

      sh.dir = chosen;
      sh.toC = ((c + DIRS[chosen].dx) % COLS + COLS) % COLS;
      sh.toR = r + DIRS[chosen].dy;
      sh.moveT = 0;
    };

    const stepSimulation = (st, dt) => {
      st.elapsed += dt;

      if (st.defeatTimer > 0) {
        st.defeatTimer = Math.max(0, st.defeatTimer - dt);
        if (st.defeatTimer === 0) {
          if (st.lives <= 0) {
            st.status = 'lost';
            if (partyPlayers.length > 0) {
              finishPartyTurn(st.score, st.level.id);
            } else {
              const activeName = (playerNames[0] || 'Jogador 1').trim() || 'Jogador 1';
              setRanking(addTrilhaRankingEntry(userEmail, { playerName: activeName, score: st.score, levelReached: st.level.id }));
              setGameoverInfo({
                score: st.score,
                progressPct: Math.round((st.collectedCount / Math.max(1, st.totalCollectibles)) * 100),
                msgIdx: Math.floor(Math.random() * GAMEOVER_MESSAGES.length)
              });
              setScreen('gameover');
            }
          } else {
            resetPositionsAfterHit(st);
          }
        }
        return;
      }

      st.modeTimer += dt;
      if (st.liveMsgTimer > 0) {
        st.liveMsgTimer = Math.max(0, st.liveMsgTimer - dt);
        if (st.liveMsgTimer === 0) st.liveMsg = '';
      }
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

      const globalMode = st.modeTimer % 20 < 5 ? 'scatter' : 'chase';

      const p = st.player;
      if (p.bufferTimer > 0) p.bufferTimer = Math.max(0, p.bufferTimer - dt);
      const desired = p.bufferTimer > 0 ? p.bufferedDir : p.dir;

      const cx = Math.round(p.x);
      const cy = Math.round(p.y);
      const alignedX = Math.abs(p.x - cx) < 0.18;
      const alignedY = Math.abs(p.y - cy) < 0.18;

      if (desired === DIRS[p.dir].opp) {
        p.dir = desired;
        p.squash = 1.12;
      } else if (desired !== p.dir && alignedX && alignedY) {
        if (isWalkable(st.walls, cx + DIRS[desired].dx, cy + DIRS[desired].dy, st.doors, false)) {
          p.x = cx;
          p.y = cy;
          p.dir = desired;
          p.squash = 1.14;
        }
      }

      const dVec = DIRS[p.dir];
      const nextX = p.x + dVec.dx * p.speed * dt;
      const nextY = p.y + dVec.dy * p.speed * dt;
      const aheadC = dVec.dx > 0 ? Math.ceil(nextX - 0.01) : dVec.dx < 0 ? Math.floor(nextX + 0.01) : Math.round(nextX);
      const aheadR = dVec.dy > 0 ? Math.ceil(nextY - 0.01) : dVec.dy < 0 ? Math.floor(nextY + 0.01) : Math.round(nextY);

      if (isWalkable(st.walls, aheadC, aheadR, st.doors, false)) {
        p.x = nextX;
        p.y = nextY;
        if (dVec.dx !== 0) p.y = Math.round(p.y);
        if (dVec.dy !== 0) p.x = Math.round(p.x);
      } else {
        p.x = Math.round(p.x);
        p.y = Math.round(p.y);
      }

      if (p.x < -0.45) p.x = COLS - 0.55;
      if (p.x > COLS - 0.55) p.x = -0.45;

      const tileC = ((Math.round(p.x) % COLS) + COLS) % COLS;
      const tileR = Math.round(p.y);
      const key = `${tileC},${tileR}`;

      if (st.pellets.has(key)) {
        st.pellets.delete(key);
        st.collectedCount += 1;
        st.score += 10;
        sfxPellet();
        spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, st.level.theme.pellet, 4);

        const pct = st.collectedCount / Math.max(1, st.totalCollectibles);
        if (!st.relicActive && st.relicSpawnStage === 0 && pct >= 0.16) {
          st.relicActive = true;
          st.relicSpawnStage = 1;
          st.relicTimer = 14;
          st.liveMsg = `${st.level.relicName} apareceu!`;
          st.liveMsgTimer = 3.2;
        } else if (!st.relicActive && st.relicSpawnStage === 1 && pct >= 0.58) {
          st.relicActive = true;
          st.relicSpawnStage = 2;
          st.relicTimer = 14;
          st.liveMsg = `${st.level.relicName} apareceu!`;
          st.liveMsgTimer = 3.2;
        }
      }

      if (st.powers.has(key)) {
        st.powers.delete(key);
        st.collectedCount += 1;
        st.score += 50;
        st.powerTimer = st.powerMax;
        st.banishCombo = 0;
        p.squash = 1.24;
        st.trauma = Math.min(1, st.trauma + 0.25);
        sfxPowerUp();
        setTrilhaMusicMode('power');
        spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#facc15', 14);
        spawnPopup(st, p.x * TILE + TILE / 2, p.y * TILE, 'PALAVRA VIVA!', '#fde047');
        st.liveMsg = 'Bíblia lida! Vença as sombras!';
        st.liveMsgTimer = 3.0;
        st.shadows.forEach((sh) => {
          if (sh.state !== 'returning') {
            sh.state = 'frightened';
            if (!sh.inHouse) {
              const tmpC = sh.fromC;
              const tmpR = sh.fromR;
              sh.fromC = sh.toC;
              sh.fromR = sh.toR;
              sh.toC = tmpC;
              sh.toR = tmpR;
              sh.moveT = 1 - sh.moveT;
              sh.dir = DIRS[sh.dir].opp;
            }
          }
        });
      }

      if (st.relicActive) {
        st.relicTimer -= dt;
        if (st.relicTimer <= 0) {
          st.relicActive = false;
        } else if (Math.hypot(p.x - st.relicTile.c, p.y - st.relicTile.r) < 0.72) {
          const pts = st.level.fruitPoints || 300;
          st.relicActive = false;
          st.relicCollectedCount += 1;
          st.score += pts;
          st.trauma = Math.min(1, st.trauma + 0.22);
          sfxRelic();
          spawnParticles(st, st.relicTile.c * TILE + TILE / 2, st.relicTile.r * TILE + TILE / 2, st.level.relicColor, 16);
          spawnPopup(st, st.relicTile.c * TILE + TILE / 2, st.relicTile.r * TILE, `${st.level.relicName.toUpperCase()} +${pts}`, '#fde047');
          st.liveMsg = `${st.level.relicName} coletado! (+${pts})`;
          st.liveMsgTimer = 3.0;
        }
      }

      if (st.pellets.size === 0 && st.powers.size === 0) {
        handleStageWin(st);
        return;
      }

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
            ? st.level.shadowSpeed * 1.85
            : sh.state === 'frightened'
            ? st.level.shadowSpeed * 0.62
            : st.level.shadowSpeed;

        sh.moveT += spd * dt;

        while (sh.moveT >= 1) {
          sh.moveT -= 1;
          sh.fromC = sh.toC;
          sh.fromR = sh.toR;
          if (sh.state === 'returning' && sh.fromC === sh.home.c && sh.fromR === sh.home.r) {
            sh.state = globalMode;
            sh.inHouse = true;
            sh.releaseDelay = 0.75;
            sh.toC = sh.home.c;
            sh.toR = sh.home.r;
            sh.moveT = 1;
            break;
          }
          pickNextGhostStep(st, sh);
        }

        const wrapJump = Math.abs(sh.toC - sh.fromC) > 1;
        sh.x = wrapJump ? (sh.moveT < 0.5 ? sh.fromC : sh.toC) : sh.fromC + (sh.toC - sh.fromC) * sh.moveT;
        sh.y = sh.fromR + (sh.toR - sh.fromR) * sh.moveT;

        if (sh.state !== 'returning' && Math.hypot(p.x - sh.x, p.y - sh.y) < 0.68) {
          if (sh.state === 'frightened') {
            sh.state = 'returning';
            sh.inHouse = false;
            st.banishCombo += 1;
            const bonus = 200 * Math.pow(2, Math.min(st.banishCombo - 1, 3));
            st.score += bonus;
            st.hitStop = 0.07;
            st.trauma = Math.min(1, st.trauma + 0.42);
            sfxBanishShadow(st.banishCombo);
            spawnParticles(st, sh.x * TILE + TILE / 2, sh.y * TILE + TILE / 2, '#38bdf8', 18);
            const verb = sh.feminine ? 'VENCIDA' : 'VENCIDO';
            spawnPopup(st, sh.x * TILE + TILE / 2, sh.y * TILE, `${sh.name.toUpperCase()} ${verb}! +${bonus}`, '#38bdf8');
            st.liveMsg = `${sh.name} ${verb.toLowerCase()} pela Palavra!`;
            st.liveMsgTimer = 2.6;
          } else if (p.invuln <= 0) {
            if (st.shields > 0) {
              st.shields -= 1;
              p.invuln = 2.0;
              sh.state = 'returning';
              sh.inHouse = false;
              st.hitStop = 0.09;
              st.trauma = Math.min(1, st.trauma + 0.48);
              sfxShieldBlock();
              spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#60a5fa', 20);
              spawnPopup(st, p.x * TILE + TILE / 2, p.y * TILE, 'ESCUDO!', '#60a5fa');
            } else {
              st.lives -= 1;
              st.defeatTimer = 0.9;
              st.trauma = 0.72;
              sfxHurt();
              spawnParticles(st, p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#fb923c', 22);
              return;
            }
          }
        }
      }
    };

    const drawScene = (st, realDt) => {
      const theme = st.level.theme;
      if (st.trauma > 0) {
        st.trauma = Math.max(0, st.trauma - 1.6 * realDt);
        st.shakeTime += realDt * 34;
      }
      const shake = st.trauma * st.trauma;
      const ox = shake * 8 * Math.sin(st.shakeTime * 1.7);
      const oy = shake * 6 * Math.sin(st.shakeTime * 2.3);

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
        pp.y -= 28 * realDt;
        return pp.life > 0;
      });

      ctx.save();
      try {
        ctx.fillStyle = '#05070e';
        ctx.fillRect(0, 0, totalW, totalH);
        ctx.translate(ox, oy);

        const ghC = st.ghostHome.c;
        const ghR = st.ghostHome.r;
        const isHouseWallCell = (c, r) => r >= ghR - 1 && r <= ghR + 1 && c >= ghC - 2 && c <= ghC + 2;

        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (!st.walls[r][c] || isHouseWallCell(c, r)) continue;
            const x = c * TILE;
            const y = r * TILE;
            ctx.fillStyle = `${theme.wallFill}44`;
            ctx.beginPath();
            ctx.roundRect(x + 4, y + 4, TILE - 8, TILE - 8, 8);
            ctx.fill();

            ctx.strokeStyle = theme.wallStroke;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(x + 4, y + 4, TILE - 8, TILE - 8, 8);
            ctx.stroke();

            ctx.strokeStyle = `${theme.wallStroke}55`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(x + 7.5, y + 7.5, TILE - 15, TILE - 15, 5);
            ctx.stroke();
          }
        }

        // Casa das Sombras central contínua (estilo Pac-Man clássico HD!)
        const boxLeft = (ghC - 2) * TILE + 8;
        const boxTop = (ghR - 1) * TILE + 12;
        const boxW = TILE * 5 - 16;
        const boxH = TILE * 3 - 20;
        const doorLeft = ghC * TILE - 2;
        const doorRight = (ghC + 1) * TILE + 2;

        // Interior sombreado com brilho sutil
        const houseGrad = ctx.createRadialGradient(
          ghC * TILE + TILE / 2,
          ghR * TILE + TILE / 2,
          6,
          ghC * TILE + TILE / 2,
          ghR * TILE + TILE / 2,
          TILE * 2.4
        );
        houseGrad.addColorStop(0, 'rgba(49, 46, 129, 0.58)');
        houseGrad.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
        ctx.fillStyle = houseGrad;
        ctx.beginPath();
        ctx.roundRect(boxLeft, boxTop, boxW, boxH, 10);
        ctx.fill();

        // Contorno externo duplo luminoso com abertura exata para a porta no topo!
        const drawHousePerimeter = (inset, stroke, width) => {
          const l = boxLeft + inset;
          const t = boxTop + inset;
          const rEdge = boxLeft + boxW - inset;
          const bEdge = boxTop + boxH - inset;
          const rad = Math.max(4, 10 - inset);
          ctx.strokeStyle = stroke;
          ctx.lineWidth = width;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(doorLeft, t);
          ctx.lineTo(l + rad, t);
          ctx.quadraticCurveTo(l, t, l, t + rad);
          ctx.lineTo(l, bEdge - rad);
          ctx.quadraticCurveTo(l, bEdge, l + rad, bEdge);
          ctx.lineTo(rEdge - rad, bEdge);
          ctx.quadraticCurveTo(rEdge, bEdge, rEdge, bEdge - rad);
          ctx.lineTo(rEdge, t + rad);
          ctx.quadraticCurveTo(rEdge, t, rEdge - rad, t);
          ctx.lineTo(doorRight, t);
          ctx.stroke();
        };

        drawHousePerimeter(0, theme.wallStroke, 2.8);
        drawHousePerimeter(5, `${theme.wallStroke}77`, 1.4);

        // Portinha branca-dourada brilhante encaixada exatamente na abertura!
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(doorLeft + 2, boxTop - 2, doorRight - doorLeft - 4, 6, 3);
        ctx.fill();
        ctx.restore();

        // Rótulo discreto no fundo interno da caixa
        ctx.save();
        ctx.font = '800 8.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(226, 232, 240, 0.36)';
        ctx.fillText('CASA DAS SOMBRAS', ghC * TILE + TILE / 2, boxTop + boxH - 10);
        ctx.restore();

        const pulse = 0.88 + 0.14 * Math.sin(st.elapsed * 6);
        st.pellets.forEach((k) => {
          const [c, r] = k.split(',').map(Number);
          const cx = c * TILE + TILE / 2;
          const cy = r * TILE + TILE / 2;
          ctx.fillStyle = theme.pellet;
          ctx.beginPath();
          ctx.arc(cx, cy, 3.8 * pulse, 0, Math.PI * 2);
          ctx.fill();
        });

        st.powers.forEach((k) => {
          const [c, r] = k.split(',').map(Number);
          drawBiblePowerUpHD(ctx, c * TILE + TILE / 2, r * TILE + TILE / 2, st.elapsed);
        });

        if (st.relicActive) {
          const rx = st.relicTile.c * TILE + TILE / 2;
          const ry = st.relicTile.r * TILE + TILE / 2 + Math.sin(st.elapsed * 6) * 2.2;
          const glow = ctx.createRadialGradient(rx, ry, 2, rx, ry, 22);
          glow.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(rx, ry, 22, 0, Math.PI * 2);
          ctx.fill();
          drawFruitHD(ctx, rx, ry, st.level.fruitType || 'bread', 1.15);
        }

        for (let i = 0; i < st.shadows.length; i++) {
          const sh = st.shadows[i];
          drawGhostHD(ctx, sh.x * TILE + TILE / 2, sh.y * TILE + TILE / 2, sh, st.elapsed, st.powerTimer, i);
        }

        const p = st.player;
        const px = p.x * TILE + TILE / 2;
        const py = p.y * TILE + TILE / 2;
        if (st.defeatTimer > 0) {
          drawChaminhaDefeat(ctx, px, py, 1 - st.defeatTimer / 0.9);
        } else {
          const flashInvuln = p.invuln > 0 && Math.floor(st.elapsed * 14) % 2 === 0;
          if (!flashInvuln) {
            drawChaminhaHD(ctx, px, py, p.dir, st.elapsed, {
              powerLeft: st.powerTimer,
              shields: st.shields,
              hasCrown: st.hasCrown,
              squash: p.squash,
              scale: 1
            });
          }
        }

        for (const pt of st.particles) {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.font = '900 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (const pp of st.popups) {
          ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
          ctx.strokeStyle = '#05070e';
          ctx.lineWidth = 3.5;
          ctx.strokeText(pp.text, pp.x, pp.y);
          ctx.fillStyle = pp.color;
          ctx.fillText(pp.text, pp.x, pp.y);
        }
        ctx.globalAlpha = 1;

        // RODAPÉ CLÁSSICO: Chaminhas proporcionais (scale 0.56, squash 1) à esquerda + Itens Bíblicos à direita!
        const footY = ROWS * TILE + FOOTER_H / 2 + 1;
        for (let i = 0; i < st.lives; i++) {
          drawChaminhaHD(ctx, 24 + i * 28, footY, 'right', st.elapsed, {
            powerLeft: 0,
            shields: 0,
            hasCrown: false,
            squash: 1,
            scale: 0.56
          });
        }
        const unlockedItems = TRILHA_LEVELS.slice(0, st.level.id);
        unlockedItems.forEach((lvl, idx) => {
          const fx = totalW - 22 - (unlockedItems.length - 1 - idx) * 28;
          drawFruitHD(ctx, fx, footY, lvl.fruitType || 'bread', 0.85);
        });
      } finally {
        ctx.restore();
      }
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
            dir: st.player.dir,
            liveMsg: st.liveMsg
          });
        }
      } else if (st && (st.status === 'paused' || st.status === 'ready')) {
        st.elapsed += realDt;
        drawScene(st, 0);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [screen, userEmail, addCoins, partyPlayers, partyTurnIdx, playerNames, startLevel, finishPartyTurn, runCountdown]);

  const handleSwipeStart = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    swipeStartRef.current = { x: pt.clientX, y: pt.clientY };
  };

  const handleSwipeMove = (e) => {
    if (!swipeStartRef.current) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - swipeStartRef.current.x;
    const dy = pt.clientY - swipeStartRef.current.y;
    if (Math.hypot(dx, dy) < 18) return;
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
  const currentPartyPlayer = partyPlayers[partyTurnIdx];

  return (
    <div className="tl-root">
      {/* ════════════ TELA 0: PÔSTER DE APRESENTAÇÃO (1 A 4 PLAYERS) ════════════ */}
      {screen === 'splash' && (
        <div className="tl-splash-card">
          <div className="tl-poster-stage">
            <img src={trilhaLuzPosterImg} alt="Chaminha: Trilha da Luz" className="tl-poster-img" />
            <div className="tl-poster-fade" />

            <div className="tl-poster-topbar">
              <button
                type="button"
                onClick={onBack}
                className="arcade-icon-btn"
                style={{ width: 36, height: 36, background: 'rgba(15,23,42,0.72)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
                aria-label="Voltar ao Arcade"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <button type="button" className={`tl-music-pill ${!muted ? 'on' : ''}`} onClick={toggleMute}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
                {muted ? 'Música: OFF' : 'Música: ON'}
              </button>
            </div>

            {/* Etiquetas nítidas dos 4 Fantasmas diretamente sobre o pôster! */}
            <span className="tl-ghost-tag" style={{ left: '22%', top: '32%', background: 'linear-gradient(135deg, #ef4444, #b91c1c)' }}>
              Medo
            </span>
            <span className="tl-ghost-tag" style={{ left: '78%', top: '29%', background: 'linear-gradient(135deg, #ec4899, #be185d)' }}>
              Ansiedade
            </span>
            <span className="tl-ghost-tag" style={{ left: '19%', top: '69%', background: 'linear-gradient(135deg, #06b6d4, #0369a1)' }}>
              Tristeza
            </span>
            <span className="tl-ghost-tag" style={{ left: '81%', top: '71%', background: 'linear-gradient(135deg, #f97316, #c2410c)' }}>
              Dúvida
            </span>

            <div className="tl-poster-logo-wrap">
              <div className="tl-splash-logo-plate">
                <div className="tl-splash-logo-main">CHAMINHA</div>
                <div className="tl-splash-logo-sub">TRILHA DA LUZ • 1CONVITE</div>
              </div>
            </div>
          </div>

          <div className="tl-splash-controls">
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#cbd5e1', textAlign: 'center' }}>
              Vença as sombras com a Palavra Viva! Escolha de 1 a 4 jogadores:
            </div>

            <div className="tl-players-selector">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`tl-player-count-btn ${playerCount === n ? 'active' : ''}`}
                  onClick={() => { playTap(); setPlayerCount(n); }}
                >
                  {n} {n === 1 ? 'Player' : 'Players'}
                </button>
              ))}
            </div>

            <div className="tl-names-grid" style={{ gridTemplateColumns: playerCount === 1 ? '1fr' : 'repeat(2, 1fr)' }}>
              {Array.from({ length: playerCount }, (_, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={16}
                  className="tl-name-input"
                  placeholder={`Nome do Jogador ${idx + 1}`}
                  value={playerNames[idx]}
                  onChange={(e) => {
                    const copy = [...playerNames];
                    copy[idx] = e.target.value;
                    setPlayerNames(copy);
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', padding: '14px 20px', fontSize: '1.05rem', borderRadius: 16, fontWeight: 900 }}
              onClick={handleStartFromSplash}
            >
              {playerCount === 1 ? 'ENTRAR NO MAPA (5 FASES)' : `INICIAR DESAFIO (${playerCount} PLAYERS)`}
            </button>

            <button
              type="button"
              className="arcade-secondary-btn"
              style={{ width: '100%', color: '#fde047', borderColor: 'rgba(250,204,21,0.4)' }}
              onClick={() => { playTap(); setScreen('ranking'); }}
            >
              Ver Ranking / Hall da Fama
            </button>
          </div>
        </div>
      )}

      {/* ════════════ TELA 0B: RANKING / HALL DA FAMA ════════════ */}
      {screen === 'ranking' && (
        <div className="tl-briefing-card">
          <div className="tl-briefing-header">
            <span className="tl-briefing-kicker">HALL DA FAMA</span>
            <h2 className="tl-briefing-title">Ranking da Luz</h2>
            <p className="tl-briefing-verse">Maiores pontuações registradas neste dispositivo</p>
          </div>

          {ranking.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '18px 8px', fontSize: '0.88rem', opacity: 0.85 }}>
              Nenhuma pontuação ainda. Jogue uma partida para estrear o Ranking!
            </div>
          ) : (
            <div className="tl-ranking-list">
              {ranking.map((entry, idx) => (
                <div key={entry.id} className={`tl-ranking-row ${idx === 0 ? 'top1' : ''}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontWeight: 900, fontSize: '1rem', color: idx === 0 ? '#fde047' : '#94a3b8', width: 24 }}>
                      #{idx + 1}
                    </span>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: '0.92rem' }}>{entry.playerName}</div>
                      <div style={{ fontSize: '0.7rem', opacity: 0.78 }}>
                        Fase {entry.levelReached} • {entry.date}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontWeight: 900, fontSize: '1rem', color: '#fde047' }}>{entry.score} pts</span>
                </div>
              ))}
            </div>
          )}

          <button type="button" className="btn-primary" style={{ width: '100%', padding: 13, borderRadius: 14 }} onClick={() => setScreen('splash')}>
            Voltar à Apresentação
          </button>
        </div>
      )}

      {/* ════════════ TELA 0C: VEZ DO JOGADOR (MODO 2-4 PLAYERS) ════════════ */}
      {screen === 'turn' && currentPartyPlayer && (
        <div className="tl-briefing-card" style={{ textAlign: 'center' }}>
          <span className="tl-briefing-kicker">
            JOGADOR {partyTurnIdx + 1} DE {partyPlayers.length}
          </span>
          <h2 className="tl-briefing-title">Vez de {currentPartyPlayer.name}!</h2>
          <p className="tl-briefing-verse">Passe o celular para {currentPartyPlayer.name} e mostre sua habilidade!</p>
          <div className="tl-splash-medallion" style={{ margin: '6px auto' }}>
            <img src="/mascote-chaminha.png" alt="Chaminha" />
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%', padding: '14px 20px', fontSize: '1.05rem', borderRadius: 14, fontWeight: 900 }}
            onClick={() => startLevel(TRILHA_LEVELS[0], 0)}
          >
            COMEÇAR VEZ DE {currentPartyPlayer.name.toUpperCase()}
          </button>
        </div>
      )}

      {/* ════════════ TELA 0D: PÓDIO FINAL (MODO 2-4 PLAYERS) ════════════ */}
      {screen === 'podium' && (
        <div className="tl-briefing-card">
          <img src={trophyArcadeImg} alt="Pódio dos Campeões" className="arcade-trophy-img" />
          <div className="tl-briefing-header">
            <span className="tl-briefing-kicker">FIM DO DESAFIO</span>
            <h2 className="tl-briefing-title">Pódio da Rodada!</h2>
          </div>
          <div className="tl-ranking-list">
            {[...partyPlayers]
              .sort((a, b) => b.score - a.score)
              .map((pl, idx) => (
                <div key={pl.name + idx} className={`tl-ranking-row ${idx === 0 ? 'top1' : ''}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontWeight: 900, fontSize: '1.05rem', color: idx === 0 ? '#fde047' : '#cbd5e1' }}>
                      {idx + 1}º
                    </span>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: '0.95rem' }}>{pl.name}</div>
                      <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Chegou até a Fase {pl.maxLevel}</div>
                    </div>
                  </div>
                  <span style={{ fontWeight: 900, fontSize: '1.02rem', color: '#fde047' }}>{pl.score} pts</span>
                </div>
              ))}
          </div>
          <button type="button" className="btn-primary" style={{ width: '100%', padding: 14, borderRadius: 14 }} onClick={handleStartFromSplash}>
            Jogar Nova Rodada
          </button>
          <button
            type="button"
            className="arcade-secondary-btn"
            style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={() => setScreen('splash')}
          >
            Voltar à Apresentação
          </button>
        </div>
      )}

      {/* ════════════ TELA 1: MAPA DE EVOLUÇÃO & UPGRADES (COM ASSETS) ════════════ */}
      {screen === 'map' && (
        <>
          <div
            className="tl-map-hero-strip"
            style={{
              backgroundImage: `linear-gradient(95deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.52) 55%, rgba(15,23,42,0.12) 100%), url(${trilhaLuzBannerImg})`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                onClick={() => setScreen('splash')}
                className="arcade-icon-btn"
                style={{ width: 36, height: 36, background: 'rgba(15,23,42,0.7)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
                aria-label="Voltar"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.02rem', lineHeight: 1.15 }}>Trilha da Luz</div>
                <div style={{ fontSize: '0.72rem', color: '#fde047', fontWeight: 800 }}>
                  {totalStars} / 15 estrelas • {playerNames[0] || 'Jogador 1'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="arcade-icon-btn"
                style={{ width: 36, height: 36, background: 'rgba(15,23,42,0.7)', color: '#fde047', borderColor: 'rgba(250,204,21,0.4)' }}
                onClick={toggleMute}
                aria-label="Música"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              </button>
              <div className="arcade-coins-pill" style={{ background: 'rgba(15,23,42,0.78)', color: '#fde047' }}>
                {ChaminhaCoin ? <ChaminhaCoin size={18} /> : null}
                <span>{userCoins}</span>
              </div>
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
              <img src={trilhaLuzMapaImg} alt="Mapa das 5 Fases Trilha da Luz" className="tl-map-art-img" />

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
                    onClick={() => startLevel(lvl, 0)}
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
                    <span className="tl-node-label">{lvl.name} • {lvl.relicName}</span>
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

      {/* ════════════ TELA 2: JOGO ATIVO (CANVAS 2D HD 60FPS) ════════════ */}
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
                  {currentPartyPlayer ? `${currentPartyPlayer.name} • ` : ''}F{activeLevel.id} {activeLevel.name}
                </div>
                <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>{hud.progressPct}% iluminado</div>
              </div>
            </div>

            <div className="tl-hud-group">
              {hud.powerLeft > 0 && <span className="tl-hud-badge power">Palavra {hud.powerLeft}s</span>}
              {hud.shields > 0 && <span className="tl-hud-badge" style={{ color: '#93c5fd' }}>Escudo {hud.shields}</span>}
              <span className="tl-hud-badge" style={{ color: '#fde047' }}>{hud.score}</span>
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

            {/* Botão START + Contagem Regressiva (3, 2, 1, BRILHE!) */}
            {readyPhase && !hud.paused && (
              <div className="tl-ready-overlay">
                {readyPhase === 'waitStart' ? (
                  <>
                    <span className="tl-briefing-kicker">FASE {activeLevel.id} • {activeLevel.name}</span>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#e2e8f0', maxWidth: 260 }}>
                      Pegue a Bíblia nos 4 cantos para vencer as sombras e colete o <strong style={{ color: '#fde047' }}>{activeLevel.relicName}</strong>!
                    </div>
                    <button type="button" className="tl-start-btn" onClick={() => runCountdown(3)}>
                      START • ACENDER A TRILHA
                    </button>
                  </>
                ) : readyPhase === 'go' ? (
                  <div className="tl-countdown-go">BRILHE!</div>
                ) : (
                  <>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#e2e8f0', letterSpacing: '0.08em' }}>
                      PREPARE-SE!
                    </div>
                    <div className="tl-countdown-num">{readyPhase}</div>
                  </>
                )}
              </div>
            )}

            {hud.paused && (
              <div className="tl-overlay">
                <h3 style={{ margin: '0 0 8px', fontSize: '1.4rem', fontWeight: 900 }}>Jogo Pausado</h3>
                <p style={{ margin: '0 0 18px', fontSize: '0.86rem', opacity: 0.85 }}>{activeLevel.verse}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 230 }}>
                  <button type="button" className="btn-primary" onClick={togglePause} style={{ padding: '12px 18px', borderRadius: 12 }}>
                    Continuar
                  </button>
                  <button type="button" className="arcade-secondary-btn" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} onClick={toggleMute}>
                    {muted ? 'Ativar Música' : 'Silenciar Música'}
                  </button>
                  <button
                    type="button"
                    className="arcade-secondary-btn"
                    style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
                    onClick={() => setScreen(partyPlayers.length > 0 ? 'splash' : 'map')}
                  >
                    Sair da Fase
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="tl-console-deck">
            <div className="tl-companion-panel">
              <div className="tl-companion-row">
                <div className={`tl-companion-avatar ${hud.powerLeft > 0 ? 'power' : ''}`}>
                  <img src="/mascote-chaminha.png" alt="Chaminha" />
                </div>
                <div>
                  <div className="tl-companion-status">
                    {hud.liveMsg
                      ? hud.liveMsg
                      : hud.powerLeft > 0
                      ? `PALAVRA VIVA! (${hud.powerLeft}s)`
                      : hud.shields > 0
                      ? 'Escudo de Fé ativo!'
                      : `${activeLevel.relicName} te espera!`}
                  </div>
                  <div className="tl-companion-hint">
                    {hud.powerLeft > 0 ? 'Vença Medo, Ansiedade e Tristeza!' : 'Pegue a Bíblia nos cantos para vencer'}
                  </div>
                </div>
              </div>
              <button type="button" className={`tl-music-pill ${!muted ? 'on' : ''}`} onClick={toggleMute}>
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
              <button type="button" className={`tl-dpad-btn ${hud.dir === 'up' ? 'active' : ''}`} onPointerDown={() => queueDirection('up')} aria-label="Cima">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="18 15 12 9 6 15" /></svg>
              </button>
              <div />

              <button type="button" className={`tl-dpad-btn ${hud.dir === 'left' ? 'active' : ''}`} onPointerDown={() => queueDirection('left')} aria-label="Esquerda">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              <div className="tl-dpad-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#fde047">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <button type="button" className={`tl-dpad-btn ${hud.dir === 'right' ? 'active' : ''}`} onPointerDown={() => queueDirection('right')} aria-label="Direita">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="9 18 15 12 9 6" /></svg>
              </button>

              <div />
              <button type="button" className={`tl-dpad-btn ${hud.dir === 'down' ? 'active' : ''}`} onPointerDown={() => queueDirection('down')} aria-label="Baixo">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="6 9 12 15 18 9" /></svg>
              </button>
              <div />
            </div>
          </div>
        </>
      )}

      {/* ════════════ TELA 3: EVOLUÇÃO / VITÓRIA DA FASE (1 PLAYER) ════════════ */}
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
                onClick={() => startLevel(victoryInfo.nextLevel, 0)}
              >
                Avançar: {victoryInfo.nextLevel.name}
              </button>
            )}
            <button type="button" className="arcade-secondary-btn" onClick={() => { setMapTab('upgrades'); setScreen('map'); }}>
              Evoluir Chaminha
            </button>
            <button type="button" className="arcade-secondary-btn" onClick={() => setScreen('ranking')}>
              Ver Ranking
            </button>
            <button type="button" className="arcade-secondary-btn" onClick={() => setScreen('map')}>
              Ver Mapa das Fases
            </button>
          </div>
        </div>
      )}

      {/* ════════════ TELA 4: GAME OVER INSPIRADOR DA LUZ (1 PLAYER) ════════════ */}
      {screen === 'gameover' && (() => {
        const msg = GAMEOVER_MESSAGES[gameoverInfo.msgIdx % GAMEOVER_MESSAGES.length];
        return (
          <div className="tl-gameover-card">
            <span className="tl-gameover-pill">GAME OVER</span>
            <div className="tl-splash-medallion" style={{ margin: '6px auto 12px', width: 92, height: 92 }}>
              <img src="/mascote-chaminha.png" alt="Chaminha reacendendo a luz" style={{ width: 62, height: 62 }} />
            </div>
            <h2 className="tl-gameover-title">NÃO DESANIME!</h2>
            <p className="tl-gameover-msg">{msg.text}</p>
            <div className="tl-gameover-verse">{msg.verse}</div>

            <div className="arcade-result-stats" style={{ marginTop: 4 }}>
              <div className="arcade-stat-box" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)' }}>
                <div className="arcade-stat-label" style={{ color: '#cbd5e1' }}>Pontuação</div>
                <div className="arcade-stat-val" style={{ color: '#fde047' }}>{gameoverInfo.score}</div>
              </div>
              <div className="arcade-stat-box" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)' }}>
                <div className="arcade-stat-label" style={{ color: '#cbd5e1' }}>Trilha Iluminada</div>
                <div className="arcade-stat-val" style={{ color: '#4ade80' }}>{gameoverInfo.progressPct}%</div>
              </div>
            </div>

            <div className="arcade-result-actions">
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '14px 20px', fontSize: '1.02rem', borderRadius: 14, width: '100%', fontWeight: 900 }}
                onClick={() => startLevel(activeLevel, 0)}
              >
                TENTAR DE NOVO
              </button>
              <button
                type="button"
                className="arcade-secondary-btn"
                style={{ color: '#fde047', borderColor: 'rgba(250,204,21,0.38)' }}
                onClick={() => { setMapTab('upgrades'); setScreen('map'); }}
              >
                Evoluir Chaminha
              </button>
              <button
                type="button"
                className="arcade-secondary-btn"
                style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.22)' }}
                onClick={() => setScreen('map')}
              >
                Voltar ao Mapa
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
