import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { HEROES, HERO_LIST, HERO_FORMS, ITEMS_CATALOG, TENT_REWARD_POOL } from './data/itemsConfig';
import { WORLDS_CATALOG, WORLD1_MAP_NODES } from './data/worldsConfig';
import { WORLD1_LEVELS } from './data/world1Levels';
import { createLevelSession, stepLevelSession, renderLevelSession } from './engine/levelEngine';
import { preloadAllSprites } from './engine/spriteBank';
import {
  loadBrosSave,
  persistBrosSave,
  syncBrosSaveFromCloud,
  submitBrosScoreOnline,
  fetchBrosRankingOnline
} from './chaminhaBrosProgress';
import { startBrosMusic, stopBrosMusic, sfxChestOpen, sfxCoin, sfxPowerUpGet } from './chaminhaBrosAudio';
import { isArcadeMuted, setArcadeMuted, playTap } from '../arcadeSounds';
import { ReinoGamesLogo } from '../ReinoGamesLogo';
import mapWorld1Img from '../../../assets/arcade/chaminha-bros-mapa-m1.jpg';
import avatarChaminhaImg from '../../../assets/arcade/cb-avatar-chaminha.jpg';
import avatarBrasinhaImg from '../../../assets/arcade/cb-avatar-brasinha.jpg';
import avatarLiviaImg from '../../../assets/arcade/cb-avatar-livia.jpg';
import './ChaminhaBros.css';

const HERO_AVATARS = {
  chaminha: avatarChaminhaImg,
  brasinha: avatarBrasinhaImg,
  livia: avatarLiviaImg
};

// ── Ícones 100% SVG (zero emojis na UI) ──
const BackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const SoundIcon = ({ muted }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    {muted ? (
      <path d="m22 9-6 6M16 9l6 6" />
    ) : (
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
    )}
  </svg>
);

const TrophyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </svg>
);

const ChestIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="8" width="18" height="12" rx="2" />
    <path d="M3 12h18" />
    <path d="M12 10v4" />
    <path d="M5 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2" />
  </svg>
);

const HeartIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="#ef4444" stroke="#ef4444" strokeWidth="2">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
);

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const BONUS_SYMBOLS = ['Pão da Vida', 'Asas de Águia', 'Coroa da Luz'];

export default function ChaminhaBrosGame({
  darkMode = false,
  onBack,
  userCoins = 0,
  setUserCoins,
  userEmail = '',
  userName = '',
  ChaminhaCoin
}) {
  const [save, setSave] = useState(() => loadBrosSave(userEmail));
  const [screen, setScreen] = useState('overworld'); // 'overworld' | 'playing' | 'tent' | 'bonus' | 'letter' | 'ranking'
  const [selectedNodeId, setSelectedNodeId] = useState(() => loadBrosSave(userEmail).currentNode || '1-1');
  const [activeLevelId, setActiveLevelId] = useState(null);
  const [muted, setMuted] = useState(() => isArcadeMuted());
  const [toastMsg, setToastMsg] = useState('');

  // Estados do Gameplay HUD & Controles Visuais (Slide-Ring + A/B)
  const [hud, setHud] = useState({ score: 0, coins: 0, timeLeft: 240, form: 'small', pMeter: 0, status: 'playing' });
  const [activeDir, setActiveDir] = useState(null); // 'left' | 'right' | 'down' | 'up' | null
  const [btnPressed, setBtnPressed] = useState({ jump: false, action: false });
  const [stageReward, setStageReward] = useState(null);

  // Estados da Tenda & Minigame & Ranking
  const [tentResult, setTentResult] = useState(null);
  const [bonusReels, setBonusReels] = useState([null, null, null]);
  const [bonusDone, setBonusDone] = useState(false);
  const [rankingData, setRankingData] = useState(null);
  const [rankingLoading, setRankingLoading] = useState(false);

  const canvasRef = useRef(null);
  const ringZoneRef = useRef(null);
  const sessionRef = useRef(null);
  const inputRef = useRef({ left: false, right: false, down: false, jump: false, action: false });
  const rafRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? '' : prev)), 2600);
  }, []);

  const updateSave = useCallback(
    (updater) => {
      setSave((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistBrosSave(userEmail, next);
        return next;
      });
    },
    [userEmail]
  );

  // Sincroniza save da nuvem e pré-carrega os 35 sprites reais ao abrir o jogo
  useEffect(() => {
    preloadAllSprites();
    let active = true;
    syncBrosSaveFromCloud(userEmail).then((merged) => {
      if (active && merged) {
        setSave(merged);
        if (merged.currentNode) setSelectedNodeId(merged.currentNode);
      }
    });
    return () => {
      active = false;
      stopBrosMusic();
    };
  }, [userEmail]);

  // Trilha sonora por tela
  useEffect(() => {
    if (screen === 'overworld') {
      startBrosMusic('overworld');
    } else if (screen === 'playing' && activeLevelId) {
      const spec = WORLD1_LEVELS[activeLevelId];
      startBrosMusic(spec?.bossType === 'medo' ? 'boss' : spec?.theme === 'fortress' ? 'fortress' : 'eden');
    } else {
      stopBrosMusic();
    }
  }, [screen, activeLevelId]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setArcadeMuted(next);
    if (next) stopBrosMusic();
    else if (screen === 'overworld') startBrosMusic('overworld');
  };

  const isNodeUnlocked = useCallback(
    (node) => {
      if (!node.requires || node.requires.length === 0) return true;
      return node.requires.every((req) => (save.clearedNodes || []).includes(req));
    },
    [save.clearedNodes]
  );

  // Usar item do inventário no Mapa
  const handleUseInventoryItem = (itemId, idx) => {
    const item = ITEMS_CATALOG[itemId];
    if (!item) return;
    playTap();
    sfxPowerUpGet();

    if (item.type === 'powerup') {
      updateSave((prev) => {
        const inv = [...prev.inventory];
        inv.splice(idx, 1);
        return { ...prev, equippedStartForm: item.grantsForm, inventory: inv };
      });
      showToast(`${item.name} equipado para a próxima fase!`);
      return;
    }

    if (item.effect === 'p_wing') {
      updateSave((prev) => {
        const inv = [...prev.inventory];
        inv.splice(idx, 1);
        return { ...prev, pWingActive: true, equippedStartForm: 'aguia', inventory: inv };
      });
      showToast('Asa Plena ativada! Voo liberado na próxima fase.');
    } else if (item.effect === 'extra_lives') {
      updateSave((prev) => {
        const inv = [...prev.inventory];
        inv.splice(idx, 1);
        return { ...prev, lives: prev.lives + 2, inventory: inv };
      });
      showToast('Harpa de Davi: +2 vidas restauradas!');
    } else if (item.effect === 'skip_level') {
      const node = WORLD1_MAP_NODES.find((n) => n.id === selectedNodeId);
      if (node && node.type === 'level' && !save.clearedNodes.includes(node.id)) {
        updateSave((prev) => {
          const inv = [...prev.inventory];
          inv.splice(idx, 1);
          return { ...prev, clearedNodes: Array.from(new Set([...prev.clearedNodes, node.id])), inventory: inv };
        });
        showToast(`Nuvem de Glória: fase ${node.label} atravessada!`);
      } else {
        showToast('Selecione uma fase normal ainda não concluída para pular.');
      }
    }
  };

  // Entrar no nó selecionado do mapa
  const handleEnterNode = (node) => {
    if (!node || !isNodeUnlocked(node)) return;
    playTap();
    setSelectedNodeId(node.id);

    if (node.type === 'tent') {
      if (save.usedTents.includes(node.id)) {
        showToast('Você já abriu o baú desta Tenda da Sabedoria!');
        return;
      }
      setTentResult(null);
      setScreen('tent');
      return;
    }

    if (node.type === 'bonus') {
      if (save.usedPanels.includes(node.id)) {
        showToast('Painel de Talentos já concluído neste mundo!');
        return;
      }
      setBonusReels([null, null, null]);
      setBonusDone(false);
      setScreen('bonus');
      return;
    }

    if (node.levelId && WORLD1_LEVELS[node.levelId]) {
      startLevel(node.levelId);
    }
  };

  const startLevel = (levelId) => {
    const spec = WORLD1_LEVELS[levelId];
    if (!spec) return;
    const heroCfg = HEROES[save.selectedHero] || HEROES.chaminha;
    const session = createLevelSession(spec, heroCfg, save.equippedStartForm || 'small', Boolean(save.pWingActive));
    sessionRef.current = session;
    setActiveLevelId(levelId);
    setStageReward(null);
    setHud({
      score: 0,
      coins: 0,
      timeLeft: spec.timeLimit,
      form: session.player.form,
      pMeter: session.player.pMeter,
      status: 'playing'
    });
    setScreen('playing');
  };

  // ── Disco Direcional Contínuo Slide-Ring (padrão Trilha da Luz!) ──
  const updateRingDirection = (clientX, clientY) => {
    const el = ringZoneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);

    if (dist < 14) {
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.down = false;
      setActiveDir(null);
      return;
    }

    if (Math.abs(dx) >= Math.abs(dy) * 0.85) {
      const isRight = dx > 0;
      inputRef.current.left = !isRight;
      inputRef.current.right = isRight;
      inputRef.current.down = false;
      setActiveDir(isRight ? 'right' : 'left');
    } else if (dy > 0) {
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.down = true;
      setActiveDir('down');
    } else {
      // Cima no disco também auxilia em pulo suave
      inputRef.current.left = dx < -18;
      inputRef.current.right = dx > 18;
      inputRef.current.down = false;
      setActiveDir('up');
    }
  };

  const handleRingDown = (e) => {
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    updateRingDirection(e.clientX, e.clientY);
  };

  const handleRingMove = (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    updateRingDirection(e.clientX, e.clientY);
  };

  const handleRingUp = (e) => {
    e.preventDefault();
    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.down = false;
    setActiveDir(null);
  };

  const bindActionBtn = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      inputRef.current[key] = true;
      setBtnPressed((prev) => ({ ...prev, [key]: true }));
    },
    onPointerUp: (e) => {
      e.preventDefault();
      inputRef.current[key] = false;
      setBtnPressed((prev) => ({ ...prev, [key]: false }));
    },
    onPointerLeave: () => {
      inputRef.current[key] = false;
      setBtnPressed((prev) => ({ ...prev, [key]: false }));
    },
    onPointerCancel: () => {
      inputRef.current[key] = false;
      setBtnPressed((prev) => ({ ...prev, [key]: false }));
    }
  });

  // Loop 60 FPS do Canvas durante 'playing' (com viewport ampliado no mobile!)
  useEffect(() => {
    if (screen !== 'playing') return;

    const handleKey = (isDown) => (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') inputRef.current.left = isDown;
      if (k === 'arrowright' || k === 'd') inputRef.current.right = isDown;
      if (k === 'arrowdown' || k === 's') inputRef.current.down = isDown;
      if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'z') inputRef.current.jump = isDown;
      if (k === 'shift' || k === 'x' || k === 'j') inputRef.current.action = isDown;
    };

    const downFn = handleKey(true);
    const upFn = handleKey(false);
    const clearInputs = () => {
      inputRef.current = { left: false, right: false, down: false, jump: false, action: false };
      setActiveDir(null);
      setBtnPressed({ jump: false, action: false });
    };

    window.addEventListener('keydown', downFn, { passive: false });
    window.addEventListener('keyup', upFn);
    window.addEventListener('blur', clearInputs);

    let lastTime = performance.now();
    let hudTick = 0;

    const loop = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const canvas = canvasRef.current;
      const session = sessionRef.current;
      if (canvas && session) {
        // Sincroniza exatamente com o tamanho real da moldura -> ZERO faixa preta!
        const parent = canvas.parentElement;
        const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
        const viewH = 504; // 14 tiles * 36px exatos
        const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1.0;
        const viewW = Math.max(280, Math.min(820, Math.round(viewH * aspect)));

        if (canvas.width !== viewW || canvas.height !== viewH) {
          canvas.width = viewW;
          canvas.height = viewH;
        }
        const ctx = canvas.getContext('2d');
        stepLevelSession(session, inputRef.current, dt, viewW);
        renderLevelSession(ctx, session, viewW, viewH);

        hudTick += dt;
        if (hudTick > 0.08 || session.status !== 'playing') {
          hudTick = 0;
          setHud({
            score: session.score,
            coins: session.coins,
            timeLeft: Math.ceil(session.timeLeft),
            form: session.player.form,
            pMeter: session.player.pMeter,
            status: session.status
          });
        }

        if (session.status !== 'playing') {
          handleStageEnded(session);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('keydown', downFn);
      window.removeEventListener('keyup', upFn);
      window.removeEventListener('blur', clearInputs);
      clearInputs();
    };
  }, [screen]);

  const handleStageEnded = (session) => {
    const levelId = session.spec.id;
    if (session.status === 'won') {
      const firstClear = !(save.clearedNodes || []).includes(levelId);
      const baseCoins = firstClear ? session.spec.rewardCoins : Math.max(5, Math.floor(session.spec.rewardCoins / 3));
      const bonusFromStageCoins = Math.floor(session.coins / 5);
      const earnedChaminhaCoins = baseCoins + bonusFromStageCoins;

      if (typeof setUserCoins === 'function' && earnedChaminhaCoins > 0) {
        setUserCoins((prev) => Number(prev || 0) + earnedChaminhaCoins);
      }

      const isWorld1Boss = levelId === 'boss-1';
      const nextTotalScore = save.totalScore + session.score;
      const nextCleared = Array.from(new Set([...(save.clearedNodes || []), levelId]));

      updateSave((prev) => ({
        ...prev,
        currentNode: levelId,
        totalScore: prev.totalScore + session.score,
        totalCoinsCollected: prev.totalCoinsCollected + session.coins,
        equippedStartForm: session.player.form,
        pWingActive: false,
        clearedNodes: Array.from(new Set([...(prev.clearedNodes || []), levelId])),
        world1Completed: prev.world1Completed || isWorld1Boss,
        inventory:
          isWorld1Boss && !prev.world1Completed
            ? [...prev.inventory, WORLDS_CATALOG[0].letterGift]
            : prev.inventory
      }));

      submitBrosScoreOnline({
        userEmail,
        playerName: userName || 'Jogador',
        score: nextTotalScore,
        worldsCleared: isWorld1Boss || save.world1Completed ? 1 : 0,
        stagesCleared: nextCleared.length,
        hero: save.selectedHero
      });

      setStageReward({
        won: true,
        score: session.score,
        stageCoins: session.coins,
        earnedChaminhaCoins,
        verse: session.spec.verse,
        isWorld1Boss
      });
    } else {
      updateSave((prev) => ({
        ...prev,
        lives: Math.max(1, prev.lives - 1),
        equippedStartForm: 'small',
        pWingActive: false
      }));
      setStageReward({ won: false, score: session.score, stageCoins: session.coins, earnedChaminhaCoins: 0 });
    }
  };

  // Abrir baú na Tenda da Sabedoria
  const handlePickChest = () => {
    if (tentResult) return;
    sfxChestOpen();
    const rewardId = TENT_REWARD_POOL[Math.floor(Math.random() * TENT_REWARD_POOL.length)];
    const item = ITEMS_CATALOG[rewardId];
    setTentResult(item);
    updateSave((prev) => ({
      ...prev,
      usedTents: Array.from(new Set([...prev.usedTents, selectedNodeId])),
      inventory: [...prev.inventory, rewardId]
    }));
  };

  // Jogar Painel de Talentos
  const handleStopReel = (idx) => {
    if (bonusReels[idx] !== null) return;
    sfxCoin();
    const picked = BONUS_SYMBOLS[Math.floor(Math.random() * BONUS_SYMBOLS.length)];
    const next = [...bonusReels];
    next[idx] = picked;
    setBonusReels(next);

    if (next.every((r) => r !== null)) {
      setBonusDone(true);
      const allEqual = next[0] === next[1] && next[1] === next[2];
      const twoEqual = next[0] === next[1] || next[1] === next[2] || next[0] === next[2];
      const livesWon = allEqual ? 3 : twoEqual ? 1 : 0;
      const coinsWon = allEqual ? 25 : twoEqual ? 12 : 5;
      if (typeof setUserCoins === 'function') {
        setUserCoins((prev) => Number(prev || 0) + coinsWon);
      }
      updateSave((prev) => ({
        ...prev,
        lives: prev.lives + livesWon,
        usedPanels: Array.from(new Set([...prev.usedPanels, selectedNodeId]))
      }));
      showToast(`Painel concluído! +${coinsWon} ChaminhaCoins${livesWon ? ` e +${livesWon} vida(s)` : ''}!`);
    }
  };

  const openRanking = async () => {
    playTap();
    setScreen('ranking');
    setRankingLoading(true);
    const data = await fetchBrosRankingOnline({ userEmail, limit: 25 });
    setRankingData(data);
    setRankingLoading(false);
  };

  const selectedNode = WORLD1_MAP_NODES.find((n) => n.id === selectedNodeId) || WORLD1_MAP_NODES[1];
  const currentHero = HEROES[save.selectedHero] || HEROES.chaminha;
  const currentHeroAvatar = HERO_AVATARS[currentHero.id] || avatarChaminhaImg;

  return (
    <div className={`cb-shell ${darkMode ? 'dark' : ''} ${screen === 'playing' ? 'playing-mode' : ''}`}>
      {/* Barra Superior (oculta durante o gameplay para dar 100% de espaço à tela!) */}
      {screen !== 'playing' && (
        <div className="cb-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="cb-btn-ghost"
              onClick={() => {
                playTap();
                if (screen !== 'overworld') {
                  setScreen('overworld');
                } else if (onBack) {
                  stopBrosMusic();
                  onBack();
                }
              }}
            >
              <BackIcon />
              {screen === 'overworld' ? 'Arcade' : 'Mapa'}
            </button>
            <strong style={{ fontSize: '0.94rem', letterSpacing: '-0.01em' }}>Chaminha Bros.</strong>
          </div>

          <div className="cb-stats-strip">
            <span className="cb-pill">
              <HeartIcon /> {save.lives}
            </span>
            <span className="cb-pill emerald">
              {ChaminhaCoin ? <ChaminhaCoin size={15} /> : null}
              {userCoins}
            </span>
            <button type="button" className="cb-btn-ghost" onClick={openRanking} title="Ranking Online">
              <TrophyIcon />
              Ranking
            </button>
            <button type="button" className="cb-btn-ghost" onClick={toggleMute} aria-label="Alternar som">
              <SoundIcon muted={muted} />
            </button>
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          style={{
            marginBottom: 8,
            padding: '8px 12px',
            borderRadius: 12,
            background: '#10b981',
            color: '#fff',
            fontWeight: 800,
            fontSize: '0.8rem',
            textAlign: 'center'
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* ════════════ TELA 1: MAPA ILUSTRADO DO MUNDO 1 ════════════ */}
      {screen === 'overworld' && (
        <>
          {/* Seletor Compacto dos 3 Heróis com Avatares Oficiais */}
          <div className="cb-hero-selector">
            {HERO_LIST.map((h) => (
              <button
                key={h.id}
                type="button"
                className={`cb-hero-card ${save.selectedHero === h.id ? 'active' : ''}`}
                onClick={() => {
                  playTap();
                  updateSave((prev) => ({ ...prev, selectedHero: h.id }));
                }}
              >
                <img src={HERO_AVATARS[h.id]} alt={h.name} className="cb-hero-avatar" />
                <span className="cb-hero-name">{h.name}</span>
                <span className="cb-hero-trait">{h.trait}</span>
              </button>
            ))}
          </div>

          {/* Mapa Ilustrado do Jardim do Éden */}
          <div className="cb-board-card">
            <div className="cb-board-header">
              <div>
                <div style={{ fontSize: '0.68rem', opacity: 0.82, fontWeight: 700, letterSpacing: '0.04em' }}>MUNDO 1 DE 8</div>
                <strong style={{ fontSize: '0.98rem' }}>Jardim do Éden</strong>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.74rem' }}>
                <div>Pontos: <strong>{save.totalScore}</strong></div>
                <div>Forma: <strong>{HERO_FORMS[save.equippedStartForm || 'small']?.name}</strong></div>
              </div>
            </div>

            <div className="cb-board-stage">
              <img src={mapWorld1Img} alt="Mapa do Mundo 1 — Jardim do Éden" className="cb-map-bg-img" />

              {WORLD1_MAP_NODES.filter((n) => n.type !== 'start').map((node) => {
                const unlocked = isNodeUnlocked(node);
                const cleared =
                  (save.clearedNodes || []).includes(node.id) ||
                  (save.usedTents || []).includes(node.id) ||
                  (save.usedPanels || []).includes(node.id);
                const isSelected = selectedNodeId === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    disabled={!unlocked}
                    aria-label={node.title || node.label}
                    title={node.title || node.label}
                    className={`cb-map-pin ${cleared ? 'cleared' : ''} ${!unlocked ? 'locked' : ''} ${isSelected ? 'selected' : ''}`}
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    onClick={() => {
                      playTap();
                      if (isSelected) {
                        handleEnterNode(node);
                      } else {
                        setSelectedNodeId(node.id);
                      }
                    }}
                  >
                    {isSelected ? (
                      <img src={currentHeroAvatar} alt={currentHero.name} className="cb-map-pin-avatar" />
                    ) : !unlocked ? (
                      <LockIcon />
                    ) : cleared ? (
                      <CheckIcon />
                    ) : (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="cb-node-actionbar">
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.78 }}>
                  {currentHero.name} {save.pWingActive ? '• Asa Plena Ativa' : ''}
                </div>
                <strong style={{ fontSize: '0.94rem' }}>{selectedNode?.title || 'Colinas da Manhã'}</strong>
              </div>
              <button
                type="button"
                className="cb-btn-primary"
                disabled={!selectedNode || !isNodeUnlocked(selectedNode) || selectedNode.type === 'start'}
                onClick={() => handleEnterNode(selectedNode)}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                JOGAR {selectedNode?.label}
              </button>
            </div>
          </div>

          {/* Inventário do Mapa */}
          <div className="cb-inventory-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.82rem' }}>Inventário de Poderes (toque para equipar)</strong>
              <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>{save.inventory.length} item(ns)</span>
            </div>
            <div className="cb-inventory-grid">
              {save.inventory.length === 0 ? (
                <span style={{ fontSize: '0.76rem', opacity: 0.7 }}>
                  Visite a Tenda da Sabedoria no mapa para ganhar novos poderes!
                </span>
              ) : (
                save.inventory.map((itemId, idx) => {
                  const item = ITEMS_CATALOG[itemId];
                  if (!item) return null;
                  return (
                    <button
                      key={`${itemId}_${idx}`}
                      type="button"
                      className="cb-inv-chip"
                      title={item.desc}
                      onClick={() => handleUseInventoryItem(itemId, idx)}
                    >
                      <span className="cb-hero-dot" style={{ background: item.color }} />
                      {item.name}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Faixa dos 8 Mundos Bíblicos */}
          <div className="cb-worlds-strip">
            {WORLDS_CATALOG.map((w) => (
              <div key={w.id} className={`cb-world-chip ${w.available ? 'open' : ''}`}>
                M{w.id} • {w.name} {!w.available && '(Em breve)'}
              </div>
            ))}
          </div>
        </>
      )}

      {/* ════════════ TELA 2: GAMEPLAY 100% TELA CHEIA VIA PORTAL (ACIMA DE TODAS AS BARRAS DO APP!) ════════════ */}
      {screen === 'playing' &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="cb-play-wrap">
            {/* HUD Único Compacto (apenas setinha no canto superior esquerdo para sair!) */}
            <div className="cb-hud">
              <div className="cb-hud-left">
                <button
                  type="button"
                  className="cb-hud-iconbtn"
                  aria-label="Voltar ao Mapa"
                  onClick={() => {
                    playTap();
                    setScreen('overworld');
                  }}
                >
                  <BackIcon />
                </button>
                <span>{currentHero.name} • {HERO_FORMS[hud.form]?.name || 'Pequeno'}</span>
              </div>

              <div className="cb-hud-right">
                <span className="cb-pmeter">
                  FÉ
                  <span className="cb-pmeter-bar">
                    <span className="cb-pmeter-fill" style={{ width: `${Math.round(hud.pMeter * 100)}%` }} />
                  </span>
                </span>
                <span style={{ color: '#fde047' }}>{hud.score}</span>
                <span>{hud.timeLeft}s</span>
                <button type="button" className="cb-hud-iconbtn" onClick={toggleMute} aria-label="Alternar som">
                  <SoundIcon muted={muted} />
                </button>
              </div>
            </div>

            {/* Canvas Grande & Responsivo */}
            <div className="cb-canvas-frame">
              <canvas ref={canvasRef} className="cb-canvas" />

              {stageReward && (
                <div className="cb-overlay">
                  <div className="cb-modal-card">
                    <h3 style={{ margin: '0 0 8px', color: stageReward.won ? '#4ade80' : '#fb923c' }}>
                      {stageReward.won ? 'Fase Concluída!' : 'Não desanime!'}
                    </h3>
                    <p style={{ fontSize: '0.84rem', opacity: 0.9, margin: '0 0 12px' }}>
                      {stageReward.won
                        ? stageReward.verse
                        : 'A luz sempre reacende! Respire fundo e tente novamente.'}
                    </p>
                    {stageReward.won && (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                        <span className="cb-pill">+{stageReward.score} pts</span>
                        <span className="cb-pill emerald">+{stageReward.earnedChaminhaCoins} ChaminhaCoins</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                      {!stageReward.won && (
                        <button type="button" className="cb-btn-primary" onClick={() => startLevel(activeLevelId)}>
                          Tentar Novamente
                        </button>
                      )}
                      <button
                        type="button"
                        className="cb-btn-emerald"
                        onClick={() => {
                          if (stageReward.won && stageReward.isWorld1Boss) {
                            setScreen('letter');
                          } else {
                            setScreen('overworld');
                          }
                        }}
                      >
                        {stageReward.won && stageReward.isWorld1Boss ? 'Ler Carta da Princesa Lívia' : 'Voltar ao Mapa'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Console Arcade Deck (Disco Slide-Ring Grande + Logo REINO GAMES Topo + Botões A/B Grandes) */}
            <div className="cb-console-deck">
              <div
                ref={ringZoneRef}
                className="cb-ring-zone"
                onPointerDown={handleRingDown}
                onPointerMove={handleRingMove}
                onPointerUp={handleRingUp}
                onPointerCancel={handleRingUp}
                aria-label="Disco Direcional Contínuo"
              >
                <div className="cb-ring-disc">
                  <svg viewBox="0 0 200 200" width="100%" height="100%">
                    <defs>
                      <linearGradient id="cbWedgeGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#fde047" />
                        <stop offset="100%" stopColor="#f97316" />
                      </linearGradient>
                      <radialGradient id="cbCoreGrad" cx="38%" cy="32%" r="70%">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="55%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#c2410c" />
                      </radialGradient>
                    </defs>

                    <path d="M 100 100 L 32.1 32.1 A 96 96 0 0 1 167.9 32.1 Z" className={`cb-ring-wedge ${activeDir === 'up' ? 'active' : ''}`} />
                    <path d="M 100 100 L 167.9 32.1 A 96 96 0 0 1 167.9 167.9 Z" className={`cb-ring-wedge ${activeDir === 'right' ? 'active' : ''}`} />
                    <path d="M 100 100 L 167.9 167.9 A 96 96 0 0 1 32.1 167.9 Z" className={`cb-ring-wedge ${activeDir === 'down' ? 'active' : ''}`} />
                    <path d="M 100 100 L 32.1 167.9 A 96 96 0 0 1 32.1 32.1 Z" className={`cb-ring-wedge ${activeDir === 'left' ? 'active' : ''}`} />

                    <polyline points="88 44 100 31 112 44" className="cb-ring-arrow" />
                    <polyline points="156 88 169 100 156 112" className="cb-ring-arrow" />
                    <polyline points="88 156 100 169 112 156" className="cb-ring-arrow" />
                    <polyline points="44 88 31 100 44 112" className="cb-ring-arrow" />

                    <circle cx="100" cy="100" r="28" fill="#0f172a" stroke="rgba(250,204,21,0.55)" strokeWidth="2.5" />
                    <circle cx="100" cy="100" r="22" fill="url(#cbCoreGrad)" />
                    <path
                      d="M100 88c2.8 4.4 7 6.8 7 12.2a7 7 0 1 1-14 0c0-2.6 1.1-4.8 2.4-6.4.4 2 1.6 3.1 2.8 3.1-.5-3.4.3-6.4 1.8-8.9z"
                      fill="#ffffff"
                    />
                  </svg>
                </div>
              </div>

              {/* Logomarca REINO GAMES maior e centralizada na parte superior do Console */}
              <div className="cb-deck-brand">
                <ReinoGamesLogo size={78} />
              </div>

              <div className="cb-action-cluster">
                <button
                  type="button"
                  className={`cb-act-btn power ${btnPressed.action ? 'pressed' : ''}`}
                  {...bindActionBtn('action')}
                >
                  <span>B</span>
                  <span style={{ fontSize: '0.62rem', opacity: 0.92 }}>PODER</span>
                </button>
                <button
                  type="button"
                  className={`cb-act-btn jump ${btnPressed.jump ? 'pressed' : ''}`}
                  {...bindActionBtn('jump')}
                >
                  <span>A</span>
                  <span style={{ fontSize: '0.62rem', opacity: 0.92 }}>PULAR</span>
                </button>
              </div>
            </div>

            <div className="cb-pc-hint">
              PC: Setas/WASD movem • Espaço/Z pula ou voa • Shift/X corre, dispara ou gira asas
            </div>
          </div>,
          document.body
        )}

      {/* ════════════ TELA 3: TENDA DA SABEDORIA ════════════ */}
      {screen === 'tent' && (
        <div className="cb-modal-card" style={{ margin: '12px auto' }}>
          <h3 style={{ margin: '0 0 6px', color: '#facc15' }}>Tenda da Sabedoria</h3>
          <p style={{ fontSize: '0.84rem', opacity: 0.88, margin: '0 0 8px' }}>
            O Mensageiro da Tenda preparou 3 baús de bênçãos. Escolha um para guardar no seu inventário!
          </p>
          <div className="cb-chest-grid">
            {[1, 2, 3].map((n) => (
              <button key={n} type="button" className="cb-chest-btn" disabled={Boolean(tentResult)} onClick={handlePickChest}>
                <ChestIcon />
                <span>Baú {n}</span>
              </button>
            ))}
          </div>
          {tentResult && (
            <div style={{ marginBottom: 14, padding: 12, borderRadius: 12, background: 'rgba(16,185,129,0.16)' }}>
              <strong style={{ color: '#6ee7b7' }}>Você recebeu: {tentResult.name}!</strong>
              <div style={{ fontSize: '0.78rem', opacity: 0.9, marginTop: 4 }}>{tentResult.desc}</div>
            </div>
          )}
          <button type="button" className="cb-btn-primary" onClick={() => setScreen('overworld')}>
            Voltar ao Mapa
          </button>
        </div>
      )}

      {/* ════════════ TELA 4: PAINEL DE TALENTOS ════════════ */}
      {screen === 'bonus' && (
        <div className="cb-modal-card" style={{ margin: '12px auto' }}>
          <h3 style={{ margin: '0 0 6px', color: '#c4b5fd' }}>Painel de Talentos</h3>
          <p style={{ fontSize: '0.84rem', opacity: 0.88, margin: '0 0 12px' }}>
            Toque nos 3 selos para alinhar símbolos iguais e ganhar vidas e ChaminhaCoins!
          </p>
          <div className="cb-chest-grid">
            {bonusReels.map((val, idx) => (
              <button
                key={idx}
                type="button"
                className="cb-chest-btn"
                style={{ borderColor: '#a78bfa', color: '#ede9fe', background: 'rgba(139,92,246,0.16)' }}
                disabled={val !== null}
                onClick={() => handleStopReel(idx)}
              >
                <strong>{val || `PARAR ${idx + 1}`}</strong>
              </button>
            ))}
          </div>
          {bonusDone && (
            <button type="button" className="cb-btn-emerald" onClick={() => setScreen('overworld')}>
              Voltar ao Mapa
            </button>
          )}
        </div>
      )}

      {/* ════════════ TELA 5: CARTA DA PRINCESA LÍVIA ════════════ */}
      {screen === 'letter' && (
        <div className="cb-modal-card" style={{ margin: '12px auto', borderColor: '#eab308' }}>
          <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#facc15', marginBottom: 4 }}>
            MUNDO 1 RESTAURADO • JARDIM DO ÉDEN
          </div>
          <h3 style={{ margin: '0 0 10px' }}>Carta da {WORLDS_CATALOG[0].letterFrom}</h3>
          <p style={{ fontSize: '0.88rem', lineHeight: 1.5, margin: '0 0 12px' }}>{WORLDS_CATALOG[0].letterText}</p>
          <p style={{ fontSize: '0.8rem', fontStyle: 'italic', color: '#6ee7b7', margin: '0 0 14px' }}>
            {WORLDS_CATALOG[0].letterVerse}
          </p>
          <div style={{ marginBottom: 14, padding: 10, borderRadius: 12, background: 'rgba(234,179,8,0.15)' }}>
            <strong>Presente recebido: Armadura de Deus!</strong>
          </div>
          <button type="button" className="cb-btn-primary" onClick={() => setScreen('overworld')}>
            Continuar Aventura
          </button>
        </div>
      )}

      {/* ════════════ TELA 6: RANKING ONLINE ════════════ */}
      {screen === 'ranking' && (
        <div className="cb-modal-card" style={{ margin: '12px auto', maxWidth: 520, textAlign: 'left' }}>
          <h3 style={{ margin: '0 0 10px', textAlign: 'center', color: '#facc15' }}>Ranking — Chaminha Bros.</h3>
          {rankingLoading ? (
            <p style={{ textAlign: 'center', opacity: 0.8 }}>Carregando ranking...</p>
          ) : !rankingData?.ranking?.length ? (
            <p style={{ textAlign: 'center', opacity: 0.8 }}>
              Conclua uma fase para inaugurar o ranking oficial do Chaminha Bros.!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
              {rankingData.ranking.map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: r.isMe ? 'rgba(249,115,22,0.22)' : 'rgba(255,255,255,0.06)',
                    fontSize: '0.82rem'
                  }}
                >
                  <span>
                    <strong>#{r.rank}</strong> {r.playerName} ({HEROES[r.hero]?.name || 'Chaminha'})
                  </span>
                  <strong>{r.score} pts</strong>
                </div>
              ))}
            </div>
          )}
          <div style={{ textAlign: 'center' }}>
            <button type="button" className="cb-btn-primary" onClick={() => setScreen('overworld')}>
              Voltar ao Mapa
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
