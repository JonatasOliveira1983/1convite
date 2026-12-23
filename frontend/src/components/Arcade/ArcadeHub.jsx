import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ARCADE_QUIZ_QUESTIONS,
  ARCADE_CHARADAS_QUESTIONS,
  ARCADE_FORCA_WORDS,
  ARCADE_CACA_PALAVRAS_LIST,
  ARCADE_KIDS_QUESTIONS,
  generateCacaPalavrasGrid,
  generateMemoriaDeck
} from '../../data/arcadeData';
import {
  isArcadeMuted,
  setArcadeMuted,
  playTap,
  playFlip,
  playHint,
  playCorrect,
  playMatch,
  playWrong,
  playVictory
} from './arcadeSounds';
import {
  loadArcadeProgress,
  recordArcadeResult,
  isDailyChallengeDone,
  calculateStars
} from './arcadeProgress';
import './ArcadeHub.css';
import bannerJogosDoReinoImg from '../../assets/arcade/banner-jogos-do-reino.jpg';
import coverQuizImg from '../../assets/arcade/cover-quiz.jpg';
import coverCacaImg from '../../assets/arcade/cover-cacapalavras.jpg';
import coverCharadasImg from '../../assets/arcade/cover-charadas.jpg';
import coverForcaImg from '../../assets/arcade/cover-forca.jpg';
import coverMemoriaImg from '../../assets/arcade/cover-memoria.jpg';
import coverKidsImg from '../../assets/arcade/cover-kids.jpg';
import memoriaCardBackImg from '../../assets/arcade/memoria-card-back.jpg';
import trophyArcadeImg from '../../assets/arcade/trophy-arcade.jpg';
import trilhaLuzBannerImg from '../../assets/arcade/trilha-luz-banner.jpg';
import chaminhaBrosBannerImg from '../../assets/arcade/chaminha-bros-banner.jpg';
import TrilhaDaLuzGame from './TrilhaDaLuz/TrilhaDaLuzGame';
import ChaminhaBrosGame from './ChaminhaBros/ChaminhaBrosGame';
import { ReinoGamesLogo } from './ReinoGamesLogo';

// ── Ícones SVG padronizados (100% SVG, sem emojis) ──
function StarIcon({ filled = true, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? '#f59e0b' : 'none'}
      stroke={filled ? '#f59e0b' : 'currentColor'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ opacity: filled ? 1 : 0.28 }}
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function MemoriaSymbolIcon({ type, color }) {
  const common = {
    width: 30,
    height: 30,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  };
  switch (type) {
    case 'boat':
      return (
        <svg {...common}>
          <path d="M2 18h20l-2 3H4l-2-3z" />
          <path d="M5 18v-5h14v5" />
          <path d="M9 13V9h6v4" />
        </svg>
      );
    case 'dove':
      return (
        <svg {...common}>
          <path d="M16 7h.01" />
          <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
          <path d="m20 7 2 .5-2 .5" />
          <path d="M10 18v3" />
          <path d="M14 17.75V21" />
        </svg>
      );
    case 'sheep':
      return (
        <svg {...common}>
          <circle cx="12" cy="11" r="6" />
          <circle cx="8" cy="10" r="3" />
          <circle cx="16" cy="10" r="3" />
          <path d="M9 17v4M15 17v4" />
        </svg>
      );
    case 'music':
      return (
        <svg {...common}>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      );
    case 'fish':
      return (
        <svg {...common}>
          <path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z" />
          <path d="M18 12v.5" />
          <path d="M2 10l4 2-4 2z" />
        </svg>
      );
    case 'book':
      return (
        <svg {...common}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          <path d="M8 7h8M8 11h6" />
        </svg>
      );
    case 'cross':
      return (
        <svg {...common}>
          <path d="M12 2v20" />
          <path d="M6 8h12" />
        </svg>
      );
    case 'crown':
      return (
        <svg {...common}>
          <path d="m2 17 3-10 7 6 7-6 3 10H2z" />
          <path d="M4 20h16" />
        </svg>
      );
    case 'flame':
      return (
        <svg {...common}>
          <path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.5-4.5 2.5-6 0 2 1.5 2.5 2.5 1.5C13 7 12 4 12 2z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="5" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
  }
}

// Ilustração SVG progressiva da Forca (candeia / estandarte minimalista)
function ForcaProgressSvg({ mistakes, maxMistakes, darkMode }) {
  const ratio = maxMistakes > 0 ? mistakes / maxMistakes : 0;
  const stage = Math.min(6, Math.round(ratio * 6));
  const baseStroke = darkMode ? '#94a3b8' : '#475569';
  const bodyStroke = mistakes >= maxMistakes ? '#ef4444' : '#f97316';

  return (
    <svg width="112" height="104" viewBox="0 0 120 110" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Estrutura fixa */}
      <path d="M16 100H88" stroke={baseStroke} strokeWidth="4" />
      <path d="M34 100V14H78V26" stroke={baseStroke} strokeWidth="4" />
      <path d="M34 30L48 14" stroke={baseStroke} strokeWidth="3" />
      {/* 6 estágios progressivos */}
      {stage >= 1 && <circle cx="78" cy="36" r="10" stroke={bodyStroke} strokeWidth="3.5" />}
      {stage >= 2 && <path d="M78 46V72" stroke={bodyStroke} strokeWidth="3.5" />}
      {stage >= 3 && <path d="M78 54L65 65" stroke={bodyStroke} strokeWidth="3.5" />}
      {stage >= 4 && <path d="M78 54L91 65" stroke={bodyStroke} strokeWidth="3.5" />}
      {stage >= 5 && <path d="M78 72L67 88" stroke={bodyStroke} strokeWidth="3.5" />}
      {stage >= 6 && <path d="M78 72L89 88" stroke={bodyStroke} strokeWidth="3.5" />}
    </svg>
  );
}

// Catálogo unificado dos 6 jogos com artes dedicadas 1Convite
const GAMES_CATALOG = [
  {
    id: 'quiz',
    title: 'Quiz Bíblico',
    subtitle: 'Perguntas e respostas',
    cover: coverQuizImg,
    hasDifficulty: true
  },
  {
    id: 'cacapalavras',
    title: 'Caça-Palavras',
    subtitle: 'Arraste sobre os termos',
    cover: coverCacaImg,
    hasDifficulty: true
  },
  {
    id: 'charadas',
    title: 'Quem Sou Eu?',
    subtitle: 'Adivinhe o personagem',
    cover: coverCharadasImg,
    hasDifficulty: true
  },
  {
    id: 'forca',
    title: 'Forca Bíblica',
    subtitle: 'Descubra a palavra',
    cover: coverForcaImg,
    hasDifficulty: true
  },
  {
    id: 'memoria',
    title: 'Jogo da Memória',
    subtitle: 'Pares da Arca de Noé',
    cover: coverMemoriaImg,
    hasDifficulty: true
  },
  {
    id: 'kids',
    title: '1Convite Kids',
    subtitle: 'Aventura infantil bíblica',
    badge: 'KIDS',
    cover: coverKidsImg,
    hasDifficulty: false
  }
];

function getLineCells(grid, size, startCell, endCell) {
  if (!startCell || !endCell) return [];
  const rDiff = endCell.r - startCell.r;
  const cDiff = endCell.c - startCell.c;
  const absR = Math.abs(rDiff);
  const absC = Math.abs(cDiff);

  if (startCell.r !== endCell.r && startCell.c !== endCell.c && absR !== absC) {
    return [startCell];
  }

  const stepR = rDiff === 0 ? 0 : rDiff / absR;
  const stepC = cDiff === 0 ? 0 : cDiff / absC;
  const length = Math.max(absR, absC) + 1;
  const cells = [];

  for (let i = 0; i < length; i++) {
    const r = startCell.r + i * stepR;
    const c = startCell.c + i * stepC;
    const cell = grid[r * size + c];
    if (cell) cells.push(cell);
  }
  return cells;
}

export default function ArcadeHub({
  darkMode = false,
  userCoins = 0,
  setUserCoins,
  userEmail = '',
  userName = '',
  initialDuelCode = '',
  initialGame = 'lobby',
  onExit,
  ChaminhaCoin,
  ChaminhaVideo,
  ChaminhaFixo
}) {
  const [activeGame, setActiveGame] = useState(initialDuelCode ? 'trilha-luz' : (initialGame || 'lobby'));
  const [selectedGame, setSelectedGame] = useState(null);
  const [difficulty, setDifficulty] = useState('facil');
  const [muted, setMuted] = useState(() => isArcadeMuted());
  const [progress, setProgress] = useState(() => loadArcadeProgress(userEmail));
  const [resultSummary, setResultSummary] = useState(null);

  // Estados Quiz
  const [quizList, setQuizList] = useState([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null); // { type: 'correct'|'wrong'|'timeout', picked: number }
  const [quizTimer, setQuizTimer] = useState(30);
  const [quizMaxTime, setQuizMaxTime] = useState(30);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizCoinsEarned, setQuizCoinsEarned] = useState(0);
  const [quizEliminated, setQuizEliminated] = useState([]);

  // Estados Charadas
  const [charadasList, setCharadasList] = useState([]);
  const [charadasIdx, setCharadasIdx] = useState(0);
  const [charadasFeedback, setCharadasFeedback] = useState(null);
  const [charadasTimer, setCharadasTimer] = useState(null);
  const [charadasMaxTime, setCharadasMaxTime] = useState(null);
  const [charadasScore, setCharadasScore] = useState(0);
  const [charadasCorrectCount, setCharadasCorrectCount] = useState(0);
  const [charadasStreak, setCharadasStreak] = useState(0);
  const [charadasCoinsEarned, setCharadasCoinsEarned] = useState(0);
  const [charadasEliminated, setCharadasEliminated] = useState([]);

  // Estados Forca
  const [forcaList, setForcaList] = useState([]);
  const [forcaIdx, setForcaIdx] = useState(0);
  const [forcaGuesses, setForcaGuesses] = useState([]);
  const [forcaMistakes, setForcaMistakes] = useState(0);
  const [forcaFeedback, setForcaFeedback] = useState(null); // 'won' | 'lost'
  const [forcaScore, setForcaScore] = useState(0);
  const [forcaWonCount, setForcaWonCount] = useState(0);
  const [forcaCoinsEarned, setForcaCoinsEarned] = useState(0);

  // Estados Caça-Palavras
  const [cacaGrid, setCacaGrid] = useState([]);
  const [cacaSize, setCacaSize] = useState(10);
  const [cacaWords, setCacaWords] = useState([]);
  const [cacaFoundCells, setCacaFoundCells] = useState([]);
  const [cacaDragCells, setCacaDragCells] = useState([]);
  const [cacaTapStart, setCacaTapStart] = useState(null);
  const [cacaHintCell, setCacaHintCell] = useState(null);
  const cacaDraggingRef = useRef(false);
  const cacaStartCellRef = useRef(null);

  // Estados Memória
  const [memoriaCards, setMemoriaCards] = useState([]);
  const [memoriaPairTarget, setMemoriaPairTarget] = useState(8);
  const [memoriaFlipped, setMemoriaFlipped] = useState([]);
  const [memoriaMatched, setMemoriaMatched] = useState([]);
  const [memoriaMoves, setMemoriaMoves] = useState(0);
  const [memoriaStreak, setMemoriaStreak] = useState(0);
  const [memoriaToast, setMemoriaToast] = useState(null);

  // Estados 1Convite Kids (6º jogo unificado)
  const [kidsList, setKidsList] = useState([]);
  const [kidsIdx, setKidsIdx] = useState(0);
  const [kidsPicked, setKidsPicked] = useState(null);
  const [kidsScore, setKidsScore] = useState(0);
  const [kidsStreak, setKidsStreak] = useState(0);
  const [kidsCoinsEarned, setKidsCoinsEarned] = useState(0);

  useEffect(() => {
    setProgress(loadArcadeProgress(userEmail));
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

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setArcadeMuted(next);
    if (!next) playTap();
  };

  const finishGame = useCallback(
    (gameId, { title, score, ratio, coinsEarned, subtitle }) => {
      const stars = calculateStars(ratio);
      const { progress: nextProgress, earnedDailyBonus } = recordArcadeResult(userEmail, gameId, { score, stars });
      setProgress(nextProgress);

      const dailyBonus = earnedDailyBonus ? 20 : 0;
      if (dailyBonus > 0) addCoins(dailyBonus);

      playVictory();
      setResultSummary({
        gameId,
        title,
        score,
        stars,
        coinsEarned: coinsEarned + dailyBonus,
        dailyBonus,
        subtitle
      });
      setActiveGame('result');
    },
    [userEmail, addCoins]
  );

  // ── Inicializadores dos 6 jogos ──
  const startKidsGame = useCallback(() => {
    playTap();
    const shuffled = [...ARCADE_KIDS_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 8);
    setKidsList(shuffled);
    setKidsIdx(0);
    setKidsPicked(null);
    setKidsScore(0);
    setKidsStreak(0);
    setKidsCoinsEarned(0);
    setSelectedGame('kids');
    setResultSummary(null);
    setActiveGame('kids');
  }, []);

  useEffect(() => {
    if (initialGame === 'kids') {
      startKidsGame();
    }
  }, [initialGame, startKidsGame]);

  const startGameWithDifficulty = useCallback((gameId, level) => {
    playTap();
    setDifficulty(level);
    setResultSummary(null);

    if (gameId === 'quiz') {
      const list = ARCADE_QUIZ_QUESTIONS.filter((q) => q.difficulty === level).sort(() => Math.random() - 0.5);
      const t = level === 'facil' ? 30 : level === 'avancado' ? 10 : 18;
      setQuizList(list);
      setQuizIdx(0);
      setQuizFeedback(null);
      setQuizTimer(t);
      setQuizMaxTime(t);
      setQuizScore(0);
      setQuizCorrectCount(0);
      setQuizStreak(0);
      setQuizCoinsEarned(0);
      setQuizEliminated([]);
    } else if (gameId === 'charadas') {
      const list = ARCADE_CHARADAS_QUESTIONS.filter((q) => q.difficulty === level).sort(() => Math.random() - 0.5);
      const t = level === 'facil' ? null : level === 'avancado' ? 12 : 20;
      setCharadasList(list);
      setCharadasIdx(0);
      setCharadasFeedback(null);
      setCharadasTimer(t);
      setCharadasMaxTime(t);
      setCharadasScore(0);
      setCharadasCorrectCount(0);
      setCharadasStreak(0);
      setCharadasCoinsEarned(0);
      setCharadasEliminated([]);
    } else if (gameId === 'forca') {
      const list = ARCADE_FORCA_WORDS.filter((w) => w.difficulty === level).sort(() => Math.random() - 0.5).slice(0, 6);
      setForcaList(list);
      setForcaIdx(0);
      setForcaGuesses([]);
      setForcaMistakes(0);
      setForcaFeedback(null);
      setForcaScore(0);
      setForcaWonCount(0);
      setForcaCoinsEarned(0);
    } else if (gameId === 'cacapalavras') {
      const filtered = ARCADE_CACA_PALAVRAS_LIST.filter((w) => w.difficulty === level);
      const size = level === 'facil' ? 9 : level === 'avancado' ? 12 : 10;
      const count = level === 'facil' ? 5 : level === 'avancado' ? 7 : 6;
      const { grid, words } = generateCacaPalavrasGrid(filtered, size, count, level !== 'facil');
      setCacaGrid(grid);
      setCacaSize(size);
      setCacaWords(words);
      setCacaFoundCells([]);
      setCacaDragCells([]);
      setCacaTapStart(null);
      setCacaHintCell(null);
    } else if (gameId === 'memoria') {
      const pairs = level === 'facil' ? 6 : level === 'avancado' ? 10 : 8;
      setMemoriaPairTarget(pairs);
      setMemoriaCards(generateMemoriaDeck(pairs));
      setMemoriaFlipped([]);
      setMemoriaMatched([]);
      setMemoriaMoves(0);
      setMemoriaStreak(0);
      setMemoriaToast(null);
    }

    setActiveGame(gameId);
  }, []);

  // ── Timers do Quiz e Charadas ──
  useEffect(() => {
    if (activeGame !== 'quiz' || quizFeedback || quizTimer <= 0) return;
    const id = setInterval(() => {
      setQuizTimer((prev) => {
        if (prev <= 1) {
          playWrong();
          setQuizStreak(0);
          setQuizFeedback({ type: 'timeout', picked: -1 });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activeGame, quizFeedback, quizTimer]);

  useEffect(() => {
    if (activeGame !== 'charadas' || charadasFeedback || charadasTimer === null || charadasTimer <= 0) return;
    const id = setInterval(() => {
      setCharadasTimer((prev) => {
        if (prev <= 1) {
          playWrong();
          setCharadasStreak(0);
          setCharadasFeedback({ type: 'timeout', picked: -1 });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activeGame, charadasFeedback, charadasTimer]);

  // ── Suporte a teclado físico na Forca ──
  const forcaWord = forcaList[forcaIdx]?.word?.toUpperCase() || '';
  const forcaMaxMistakes = difficulty === 'facil' ? 8 : difficulty === 'avancado' ? 4 : 6;

  const handleForcaGuess = useCallback(
    (letter) => {
      if (activeGame !== 'forca' || forcaFeedback || forcaGuesses.includes(letter)) return;
      const nextGuesses = [...forcaGuesses, letter];
      setForcaGuesses(nextGuesses);

      if (!forcaWord.includes(letter)) {
        playWrong();
        const nextMistakes = forcaMistakes + 1;
        setForcaMistakes(nextMistakes);
        if (nextMistakes >= forcaMaxMistakes) {
          setForcaFeedback('lost');
        }
      } else {
        playCorrect(1);
        const solved = forcaWord.split('').every((ch) => ch === ' ' || nextGuesses.includes(ch));
        if (solved) {
          playMatch(2);
          setForcaFeedback('won');
        }
      }
    },
    [activeGame, forcaFeedback, forcaGuesses, forcaWord, forcaMistakes, forcaMaxMistakes]
  );

  useEffect(() => {
    if (activeGame !== 'forca' || forcaFeedback) return;
    const onKeyDown = (e) => {
      const k = e.key?.toUpperCase();
      if (k && /^[A-Z]$/.test(k)) {
        handleForcaGuess(k);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGame, forcaFeedback, handleForcaGuess]);

  // ── Validação de palavra selecionada no Caça-Palavras ──
  const commitCacaSelection = useCallback(
    (cells) => {
      if (!cells || cells.length < 2) return false;
      const formed = cells.map((c) => c.char).join('');
      const reversed = formed.split('').reverse().join('');
      const norm = (s) => s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      const match = cacaWords.find((w) => !w.found && (norm(w.word) === formed || norm(w.word) === reversed));
      if (!match) return false;

      const cellIds = cells.map((c) => c.id);
      const nextFound = Array.from(new Set([...cacaFoundCells, ...cellIds]));
      const nextWords = cacaWords.map((w) => (w.id === match.id ? { ...w, found: true } : w));
      setCacaFoundCells(nextFound);
      setCacaWords(nextWords);
      setCacaHintCell(null);
      playMatch(nextWords.filter((w) => w.found).length);

      if (nextWords.every((w) => w.found)) {
        const mult = difficulty === 'avancado' ? 2 : 1;
        const coins = 45 * mult;
        addCoins(coins);
        setTimeout(() => {
          finishGame('cacapalavras', {
            title: 'Caça-Palavras Concluído!',
            score: nextWords.length * 25 * mult,
            ratio: 1,
            coinsEarned: coins,
            subtitle: `Você encontrou todas as ${nextWords.length} palavras sagradas!`
          });
        }, 550);
      }
      return true;
    },
    [cacaWords, cacaFoundCells, difficulty, addCoins, finishGame]
  );

  const handleBackToLobby = () => {
    playTap();
    setActiveGame('lobby');
    setResultSummary(null);
  };

  const dailyDone = isDailyChallengeDone(progress);

  return (
    <div className="arcade-shell page-enter">
      {/* ════════════ LOBBY UNIFICADO DOS 6 JOGOS ════════════ */}
      {activeGame === 'lobby' && (
        <>
          {/* Banner Limpo "Jogos do Reino" (sem texto sobreposto!) */}
          <div className="arcade-clean-banner-wrap">
            <img
              src={bannerJogosDoReinoImg}
              alt="Jogos do Reino"
              className="arcade-clean-banner-img"
            />
            <div className="arcade-clean-banner-controls">
              <button
                type="button"
                className="arcade-icon-btn"
                onClick={toggleMute}
                aria-label={muted ? 'Ativar sons' : 'Silenciar sons'}
                title={muted ? 'Ativar sons' : 'Silenciar sons'}
              >
                {muted ? (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
              <div className="arcade-coins-pill">
                {ChaminhaCoin ? <ChaminhaCoin size={18} /> : null}
                <span>{userCoins}</span>
              </div>
            </div>
          </div>

          {/* Desafio Diário do Arcade */}
          <div className={`arcade-daily-banner ${dailyDone ? 'done' : ''}`}>
            <div className="arcade-daily-left">
              <div className="arcade-daily-icon">
                {dailyDone ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                )}
              </div>
              <div>
                <div className="arcade-daily-title">
                  {dailyDone ? 'Desafio Diário Concluído!' : 'Bônus do Dia • Jogos do Reino'}
                </div>
                <div className="arcade-daily-desc">
                  {dailyDone
                    ? 'Você já garantiu o bônus de hoje. Continue jogando!'
                    : 'Complete 1 partida em qualquer jogo hoje'}
                </div>
              </div>
            </div>
            <span className="arcade-daily-tag">{dailyDone ? 'FEITO' : '+20'}</span>
          </div>

          {/* Cabeçalho Oficial REINO GAMES (todos os jogos do 1Convite) */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
            <ReinoGamesLogo size={96} />
          </div>

          {/* Jogo Destaque NOVO: CHAMINHA BROS. */}
          <button
            type="button"
            className="arcade-featured-card"
            style={{
              marginBottom: 12,
              backgroundImage: `linear-gradient(95deg, rgba(15, 23, 42, 0.86) 0%, rgba(15, 23, 42, 0.45) 52%, rgba(15, 23, 42, 0.08) 100%), url(${chaminhaBrosBannerImg})`
            }}
            onClick={() => {
              playTap();
              setActiveGame('chaminha-bros');
            }}
          >
            <div className="arcade-featured-info">
              <span className="arcade-featured-pill">NOVO • 3 HERÓIS • MUNDO 1</span>
              <h3 className="arcade-featured-title">Chaminha Bros.</h3>
              <p className="arcade-featured-sub">Aventura de plataforma 2D HD com Chaminha, Brasinha e Princesa Lívia!</p>
            </div>
            <div className="arcade-featured-cta">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              JOGAR AGORA
            </div>
          </button>

          {/* Jogo Destaque em largura total: CHAMINHA: TRILHA DA LUZ */}
          <button
            type="button"
            className="arcade-featured-card"
            style={{
              backgroundImage: `linear-gradient(95deg, rgba(15, 23, 42, 0.84) 0%, rgba(15, 23, 42, 0.48) 50%, rgba(15, 23, 42, 0.06) 100%), url(${trilhaLuzBannerImg})`
            }}
            onClick={() => {
              playTap();
              setActiveGame('trilha-luz');
            }}
          >
            <div className="arcade-featured-info">
              <span className="arcade-featured-pill">DESTAQUE • 5 FASES</span>
              <h3 className="arcade-featured-title">Chaminha: Trilha da Luz</h3>
              <p className="arcade-featured-sub">Aventura estilo Pac-Man com mapa de evolução e poderes!</p>
            </div>
            <div className="arcade-featured-cta">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              JOGAR AGORA
            </div>
          </button>

          {/* Grade Simétrica 2x3 dos 6 Jogos com Capas 3D Dedicadas */}
          <div className="arcade-six-grid">
            {GAMES_CATALOG.map((game) => {
              const stats = progress.games?.[game.id];
              const stars = stats?.bestStars || 0;
              return (
                <button
                  key={game.id}
                  type="button"
                  className="arcade-hub-card"
                  onClick={() => {
                    if (game.id === 'kids') {
                      startKidsGame();
                    } else {
                      playTap();
                      setSelectedGame(game.id);
                      setActiveGame('difficulty');
                    }
                  }}
                >
                  {game.badge && <span className="arcade-hub-badge">{game.badge}</span>}
                  <div className="arcade-hub-cover-wrap">
                    <img src={game.cover} alt={game.title} className="arcade-hub-cover" loading="lazy" />
                    <div className="arcade-hub-cover-stars" aria-label={`${stars} de 3 estrelas`}>
                      {[1, 2, 3].map((n) => (
                        <StarIcon key={n} filled={n <= stars} size={13} />
                      ))}
                    </div>
                  </div>
                  <div className="arcade-hub-body">
                    <div>
                      <h3 className="arcade-card-title" style={{ margin: '0 0 2px', fontSize: '0.96rem' }}>{game.title}</h3>
                      <p className="arcade-card-subtitle" style={{ margin: 0, fontSize: '0.74rem' }}>{game.subtitle}</p>
                    </div>
                    <div className="arcade-play-badge" style={{ width: '100%', justifyContent: 'center', marginTop: 2 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      JOGAR
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* ════════════ JOGO DESTAQUE NOVO: CHAMINHA BROS. ════════════ */}
      {activeGame === 'chaminha-bros' && (
        <ChaminhaBrosGame
          darkMode={darkMode}
          onBack={handleBackToLobby}
          userCoins={userCoins}
          setUserCoins={setUserCoins}
          userEmail={userEmail}
          userName={userName}
          ChaminhaCoin={ChaminhaCoin}
        />
      )}

      {/* ════════════ JOGO DESTAQUE: CHAMINHA: TRILHA DA LUZ ════════════ */}
      {activeGame === 'trilha-luz' && (
        <TrilhaDaLuzGame
          onBack={handleBackToLobby}
          userCoins={userCoins}
          setUserCoins={setUserCoins}
          userEmail={userEmail}
          userName={userName}
          initialDuelCode={initialDuelCode}
          ChaminhaCoin={ChaminhaCoin}
        />
      )}

      {/* ════════════ SELEÇÃO DE DIFICULDADE ════════════ */}
      {activeGame === 'difficulty' && (() => {
        const chosenMeta = GAMES_CATALOG.find((g) => g.id === selectedGame);
        return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, paddingTop: 12 }}>
          {chosenMeta?.cover ? (
            <img src={chosenMeta.cover} alt={chosenMeta.title} className="arcade-difficulty-cover" />
          ) : ChaminhaFixo ? (
            <ChaminhaFixo size={96} style={{ animation: 'bounceChaminha 1s infinite alternate ease-in-out' }} />
          ) : null}
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--orange)', fontSize: '1.5rem', fontWeight: 800, margin: '0 0 6px' }}>
              Escolha o Nível
            </h2>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              {selectedGame === 'quiz' && 'Responda no tempo, faça combos e ganhe Chaminhas!'}
              {selectedGame === 'charadas' && 'Descubra o personagem bíblico pelas pistas!'}
              {selectedGame === 'forca' && 'Adivinhe as letras antes de esgotar as chances!'}
              {selectedGame === 'cacapalavras' && 'Arraste o dedo sobre as palavras escondidas!'}
              {selectedGame === 'memoria' && 'Encontre todos os pares dos símbolos sagrados!'}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 360 }}>
            {[
              {
                id: 'facil',
                label: 'Nível Básico',
                desc:
                  selectedGame === 'memoria'
                    ? '6 pares (grade 3×4) — ideal para relaxar'
                    : selectedGame === 'cacapalavras'
                    ? 'Grade 9×9 limpa — sem palavras invertidas'
                    : 'Ritmo tranquilo para toda a família',
                bgLight: '#ecfdf5',
                bgDark: 'rgba(16, 185, 129, 0.15)',
                border: '#10b981',
                colorLight: '#065f46',
                colorDark: '#34d399'
              },
              {
                id: 'medio',
                label: 'Nível Médio',
                desc:
                  selectedGame === 'memoria'
                    ? '8 pares (grade 4×4) — desafio equilibrado'
                    : selectedGame === 'cacapalavras'
                    ? 'Grade 10×10 com 6 palavras em todas as direções'
                    : 'Desafio equilibrado para quem estuda a Bíblia',
                bgLight: '#fffbeb',
                bgDark: 'rgba(245, 158, 11, 0.15)',
                border: '#f59e0b',
                colorLight: '#92400e',
                colorDark: '#fbbf24'
              },
              {
                id: 'avancado',
                label: 'Nível Avançado',
                desc:
                  selectedGame === 'memoria'
                    ? '10 pares (grade 4×5) — 2x Chaminhas!'
                    : 'Para profundos conhecedores — 2x Chaminhas!',
                badge: '2x MOEDAS',
                bgLight: '#fef2f2',
                bgDark: 'rgba(239, 68, 68, 0.15)',
                border: '#ef4444',
                colorLight: '#991b1b',
                colorDark: '#f87171'
              }
            ].map((lv) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => startGameWithDifficulty(selectedGame, lv.id)}
                style={{
                  background: darkMode ? lv.bgDark : lv.bgLight,
                  border: `2px solid ${lv.border}`,
                  color: darkMode ? lv.colorDark : lv.colorLight,
                  padding: '15px 18px',
                  borderRadius: 16,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'transform 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '1.08rem', fontWeight: 800 }}>{lv.label}</span>
                  {lv.badge ? (
                    <span style={{ fontSize: '0.7rem', background: '#ef4444', color: '#fff', padding: '2px 8px', borderRadius: 8, fontWeight: 800 }}>
                      {lv.badge}
                    </span>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  )}
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, opacity: 0.9 }}>{lv.desc}</span>
              </button>
            ))}
          </div>

          <button type="button" onClick={handleBackToLobby} className="arcade-secondary-btn">
            Voltar ao Lobby
          </button>
        </div>
        );
      })()}

      {/* ════════════ TELA DE RESULTADO UNIFICADA ════════════ */}
      {activeGame === 'result' && resultSummary && (
        <div className="arcade-result-card">
          <img src={trophyArcadeImg} alt="Troféu 1Convite" className="arcade-trophy-img" />
          <h2 style={{ margin: '0 0 6px', fontSize: '1.55rem', fontWeight: 900, color: 'var(--orange)' }}>
            {resultSummary.title}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem', fontWeight: 600 }}>
            {resultSummary.subtitle}
          </p>

          <div className="arcade-stars-row" aria-label={`${resultSummary.stars} de 3 estrelas`}>
            {[1, 2, 3].map((n) => (
              <StarIcon key={n} filled={n <= resultSummary.stars} size={34} />
            ))}
          </div>

          <div className="arcade-result-stats">
            <div className="arcade-stat-box">
              <div className="arcade-stat-label">Pontuação</div>
              <div className="arcade-stat-val">{resultSummary.score}</div>
            </div>
            <div className="arcade-stat-box">
              <div className="arcade-stat-label">Chaminhas</div>
              <div className="arcade-stat-val" style={{ color: 'var(--orange)' }}>
                +{resultSummary.coinsEarned}
              </div>
            </div>
          </div>

          {resultSummary.dailyBonus > 0 && (
            <div style={{ marginBottom: 16, fontSize: '0.82rem', fontWeight: 800, color: '#10b981' }}>
              Inclui +{resultSummary.dailyBonus} Chaminhas do Bônus Diário!
            </div>
          )}

          <div className="arcade-result-actions">
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '14px 20px', fontSize: '1rem', borderRadius: 14, width: '100%' }}
              onClick={() => {
                if (resultSummary.gameId === 'kids') startKidsGame();
                else startGameWithDifficulty(resultSummary.gameId, difficulty);
              }}
            >
              Jogar Novamente
            </button>
            <button type="button" className="arcade-secondary-btn" onClick={handleBackToLobby}>
              Escolher Outro Jogo
            </button>
          </div>
        </div>
      )}

      {/* ════════════ JOGO 1: QUIZ BÍBLICO ════════════ */}
      {activeGame === 'quiz' && (() => {
        const q = quizList[quizIdx];
        if (!q) return null;

        const handleQuizAnswer = (idx) => {
          if (quizFeedback) return;
          if (idx === q.answer) {
            const nextStreak = quizStreak + 1;
            const mult = difficulty === 'avancado' ? 2 : 1;
            const gainedPts = 10 + quizTimer + (nextStreak >= 3 ? 5 : 0);
            const gainedCoins = 5 * mult;
            playCorrect(nextStreak);
            setQuizStreak(nextStreak);
            setQuizScore((s) => s + gainedPts);
            setQuizCorrectCount((c) => c + 1);
            setQuizCoinsEarned((c) => c + gainedCoins);
            addCoins(gainedCoins);
            setQuizFeedback({ type: 'correct', picked: idx });
          } else {
            playWrong();
            setQuizStreak(0);
            setQuizFeedback({ type: 'wrong', picked: idx });
          }
        };

        const handleQuizNext = () => {
          playTap();
          if (quizIdx + 1 < quizList.length) {
            setQuizIdx((i) => i + 1);
            setQuizFeedback(null);
            setQuizEliminated([]);
            setQuizTimer(quizMaxTime);
          } else {
            finishGame('quiz', {
              title: 'Quiz Concluído!',
              score: quizScore,
              ratio: quizList.length ? quizCorrectCount / quizList.length : 0,
              coinsEarned: quizCoinsEarned,
              subtitle: `Você acertou ${quizCorrectCount} de ${quizList.length} perguntas.`
            });
          }
        };

        const handleQuiz5050 = () => {
          if (quizFeedback || quizEliminated.length > 0 || userCoins < 5) return;
          const wrongIndices = q.options
            .map((_, i) => i)
            .filter((i) => i !== q.answer)
            .sort(() => Math.random() - 0.5)
            .slice(0, 2);
          playHint();
          addCoins(-5);
          setQuizEliminated(wrongIndices);
        };

        const timerPct = quizMaxTime ? Math.max(0, (quizTimer / quizMaxTime) * 100) : 0;

        return (
          <div>
            <div className="arcade-hud">
              <button type="button" onClick={handleBackToLobby} className="arcade-back-btn" aria-label="Voltar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="arcade-hud-pills">
                {quizStreak >= 2 && <span className="arcade-pill streak">Combo x{quizStreak}</span>}
                <span className="arcade-pill score">{quizScore} pts</span>
                <span className={`arcade-pill timer ${quizTimer <= 5 ? 'danger' : ''}`}>{quizTimer}s</span>
              </div>
            </div>

            <div className="arcade-progress-track">
              <div className="arcade-progress-fill" style={{ width: `${((quizIdx + 1) / quizList.length) * 100}%` }} />
            </div>
            <div className="arcade-timer-track">
              <div className={`arcade-timer-fill ${quizTimer <= 5 ? 'danger' : ''}`} style={{ width: `${timerPct}%` }} />
            </div>

            <div className="arcade-helper-bar">
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
                Pergunta {quizIdx + 1} de {quizList.length}
              </span>
              <button
                type="button"
                className="arcade-hint-btn"
                onClick={handleQuiz5050}
                disabled={!!quizFeedback || quizEliminated.length > 0 || userCoins < 5}
              >
                50/50 (-5)
              </button>
            </div>

            <div className="arcade-question-card">
              <h3 style={{ margin: 0, fontSize: '1.16rem', lineHeight: 1.4, fontWeight: 800, color: 'var(--text-primary)' }}>
                {q.question}
              </h3>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {q.options.map((opt, idx) => {
                if (quizEliminated.includes(idx)) return null;
                let statusClass = '';
                if (quizFeedback) {
                  if (idx === q.answer) statusClass = 'correct';
                  else if (idx === quizFeedback.picked) statusClass = 'wrong';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuizAnswer(idx)}
                    disabled={!!quizFeedback}
                    className={`arcade-option-btn ${statusClass}`}
                  >
                    <span style={{ display: 'inline-block', width: 28, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.06)', textAlign: 'center', lineHeight: '28px', marginRight: 10, fontSize: '0.84rem', fontWeight: 800 }}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizFeedback && (
              <div className={`arcade-expl-banner ${quizFeedback.type === 'correct' ? '' : 'wrong'}`}>
                <div style={{ fontWeight: 800, marginBottom: 4 }}>
                  {quizFeedback.type === 'correct'
                    ? 'Resposta certa!'
                    : quizFeedback.type === 'timeout'
                    ? 'Tempo esgotado!'
                    : 'Quase lá!'}
                </div>
                {q.explanation && <div style={{ fontSize: '0.88rem', lineHeight: 1.4 }}>{q.explanation}</div>}
                {q.verse && <span className="arcade-expl-verse">{q.verse}</span>}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleQuizNext}
                  style={{ width: '100%', marginTop: 12, padding: '12px 18px', borderRadius: 12 }}
                >
                  {quizIdx + 1 < quizList.length ? 'Próxima Pergunta' : 'Ver Resultado'}
                </button>
              </div>
            )}
          </div>
        );
      })()}

      {/* ════════════ JOGO 2: QUEM SOU EU? ════════════ */}
      {activeGame === 'charadas' && (() => {
        const q = charadasList[charadasIdx];
        if (!q) return null;

        const handleCharadaAnswer = (idx) => {
          if (charadasFeedback) return;
          if (idx === q.answer) {
            const nextStreak = charadasStreak + 1;
            const mult = difficulty === 'avancado' ? 2 : 1;
            const gainedPts = 15 + (charadasTimer || 5) + (nextStreak >= 3 ? 5 : 0);
            const gainedCoins = 6 * mult;
            playCorrect(nextStreak);
            setCharadasStreak(nextStreak);
            setCharadasScore((s) => s + gainedPts);
            setCharadasCorrectCount((c) => c + 1);
            setCharadasCoinsEarned((c) => c + gainedCoins);
            addCoins(gainedCoins);
            setCharadasFeedback({ type: 'correct', picked: idx });
          } else {
            playWrong();
            setCharadasStreak(0);
            setCharadasFeedback({ type: 'wrong', picked: idx });
          }
        };

        const handleCharadaNext = () => {
          playTap();
          if (charadasIdx + 1 < charadasList.length) {
            setCharadasIdx((i) => i + 1);
            setCharadasFeedback(null);
            setCharadasEliminated([]);
            setCharadasTimer(charadasMaxTime);
          } else {
            finishGame('charadas', {
              title: 'Quem Sou Eu? Concluído!',
              score: charadasScore,
              ratio: charadasList.length ? charadasCorrectCount / charadasList.length : 0,
              coinsEarned: charadasCoinsEarned,
              subtitle: `Você descobriu ${charadasCorrectCount} de ${charadasList.length} personagens.`
            });
          }
        };

        const handleCharada5050 = () => {
          if (charadasFeedback || charadasEliminated.length > 0 || userCoins < 5) return;
          const wrongIndices = q.options
            .map((_, i) => i)
            .filter((i) => i !== q.answer)
            .sort(() => Math.random() - 0.5)
            .slice(0, 2);
          playHint();
          addCoins(-5);
          setCharadasEliminated(wrongIndices);
        };

        const timerPct = charadasMaxTime ? Math.max(0, (charadasTimer / charadasMaxTime) * 100) : 0;

        return (
          <div>
            <div className="arcade-hud">
              <button type="button" onClick={handleBackToLobby} className="arcade-back-btn" aria-label="Voltar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="arcade-hud-pills">
                {charadasStreak >= 2 && <span className="arcade-pill streak">Combo x{charadasStreak}</span>}
                <span className="arcade-pill score">{charadasScore} pts</span>
                {charadasTimer !== null && (
                  <span className={`arcade-pill timer ${charadasTimer <= 4 ? 'danger' : ''}`}>{charadasTimer}s</span>
                )}
              </div>
            </div>

            <div className="arcade-progress-track">
              <div className="arcade-progress-fill" style={{ width: `${((charadasIdx + 1) / charadasList.length) * 100}%` }} />
            </div>
            {charadasMaxTime !== null && (
              <div className="arcade-timer-track">
                <div className={`arcade-timer-fill ${charadasTimer <= 4 ? 'danger' : ''}`} style={{ width: `${timerPct}%` }} />
              </div>
            )}

            <div className="arcade-helper-bar">
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
                Personagem {charadasIdx + 1} de {charadasList.length}
              </span>
              <button
                type="button"
                className="arcade-hint-btn"
                onClick={handleCharada5050}
                disabled={!!charadasFeedback || charadasEliminated.length > 0 || userCoins < 5}
              >
                50/50 (-5)
              </button>
            </div>

            <div className="arcade-question-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--orange)', marginBottom: 10, textTransform: 'uppercase' }}>
                Quem sou eu?
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {q.clues.map((clue, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.94rem', lineHeight: 1.4, color: 'var(--text-primary)' }}>
                    <span style={{ minWidth: 22, height: 22, borderRadius: '50%', background: 'rgba(249,115,22,0.14)', color: 'var(--orange)', fontSize: '0.75rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                      {i + 1}
                    </span>
                    <span>{clue}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {q.options.map((opt, idx) => {
                if (charadasEliminated.includes(idx)) return null;
                let statusClass = '';
                if (charadasFeedback) {
                  if (idx === q.answer) statusClass = 'correct';
                  else if (idx === charadasFeedback.picked) statusClass = 'wrong';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleCharadaAnswer(idx)}
                    disabled={!!charadasFeedback}
                    className={`arcade-option-btn ${statusClass}`}
                    style={{ textAlign: 'center', justifyContent: 'center', fontWeight: 800 }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {charadasFeedback && (
              <div className={`arcade-expl-banner ${charadasFeedback.type === 'correct' ? '' : 'wrong'}`}>
                <div style={{ fontWeight: 800 }}>
                  {charadasFeedback.type === 'correct'
                    ? `Isso mesmo: ${q.options[q.answer]}!`
                    : `Resposta correta: ${q.options[q.answer]}`}
                </div>
                {q.verse && <span className="arcade-expl-verse">Referência: {q.verse}</span>}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleCharadaNext}
                  style={{ width: '100%', marginTop: 12, padding: '12px 18px', borderRadius: 12 }}
                >
                  {charadasIdx + 1 < charadasList.length ? 'Próximo Personagem' : 'Ver Resultado'}
                </button>
              </div>
            )}
          </div>
        );
      })()}

      {/* ════════════ JOGO 3: FORCA BÍBLICA ════════════ */}
      {activeGame === 'forca' && (() => {
        const currentWordObj = forcaList[forcaIdx];
        if (!currentWordObj) return null;
        const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

        const handleForcaHint = () => {
          if (forcaFeedback || userCoins < 5) return;
          const hidden = forcaWord.split('').filter((ch) => ch !== ' ' && !forcaGuesses.includes(ch));
          if (hidden.length === 0) return;
          const reveal = hidden[Math.floor(Math.random() * hidden.length)];
          playHint();
          addCoins(-5);
          handleForcaGuess(reveal);
        };

        const handleForcaNext = () => {
          playTap();
          const mult = difficulty === 'avancado' ? 2 : 1;
          const wonThis = forcaFeedback === 'won';
          const nextScore = forcaScore + (wonThis ? 20 * mult : 0);
          const nextWon = forcaWonCount + (wonThis ? 1 : 0);
          const nextCoins = forcaCoinsEarned + (wonThis ? 12 * mult : 0);

          if (wonThis) {
            setForcaScore(nextScore);
            setForcaWonCount(nextWon);
            setForcaCoinsEarned(nextCoins);
            addCoins(12 * mult);
          }

          if (forcaIdx + 1 < forcaList.length) {
            setForcaIdx((i) => i + 1);
            setForcaGuesses([]);
            setForcaMistakes(0);
            setForcaFeedback(null);
          } else {
            finishGame('forca', {
              title: 'Forca Bíblica Concluída!',
              score: nextScore,
              ratio: forcaList.length ? nextWon / forcaList.length : 0,
              coinsEarned: nextCoins,
              subtitle: `Você acertou ${nextWon} de ${forcaList.length} palavras.`
            });
          }
        };

        return (
          <div>
            <div className="arcade-hud">
              <button type="button" onClick={handleBackToLobby} className="arcade-back-btn" aria-label="Voltar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="arcade-hud-pills">
                <span className="arcade-pill score">{forcaScore} pts</span>
                <span className="arcade-pill lives">{forcaMaxMistakes - forcaMistakes} vidas</span>
              </div>
            </div>

            <div className="arcade-progress-track">
              <div className="arcade-progress-fill" style={{ width: `${((forcaIdx + 1) / forcaList.length) * 100}%` }} />
            </div>

            <div className="arcade-helper-bar">
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
                Palavra {forcaIdx + 1} de {forcaList.length}
              </span>
              <button
                type="button"
                className="arcade-hint-btn"
                onClick={handleForcaHint}
                disabled={!!forcaFeedback || userCoins < 5}
              >
                Revelar Letra (-5)
              </button>
            </div>

            <div className="arcade-tip-panel" style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--orange)', fontWeight: 800, marginBottom: 4, textTransform: 'uppercase' }}>
                Dica
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                "{currentWordObj.tip}"
              </div>
            </div>

            <div className="forca-stage">
              <div className="forca-svg-box">
                <ForcaProgressSvg mistakes={forcaMistakes} maxMistakes={forcaMaxMistakes} darkMode={darkMode} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                {forcaWord.split('').map((char, idx) => {
                  if (char === ' ') return <div key={idx} style={{ width: 14 }} />;
                  const revealed = forcaGuesses.includes(char) || forcaFeedback === 'lost';
                  const missed = forcaFeedback === 'lost' && !forcaGuesses.includes(char);
                  return (
                    <div
                      key={idx}
                      style={{
                        width: 34,
                        height: 44,
                        borderBottom: `3px solid ${darkMode ? '#ffffff' : '#111827'}`,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        fontSize: '1.55rem',
                        fontWeight: 900,
                        paddingBottom: 3,
                        color: missed ? '#ef4444' : darkMode ? '#ffffff' : '#111827'
                      }}
                    >
                      {revealed ? char : ''}
                    </div>
                  );
                })}
              </div>
            </div>

            {forcaFeedback ? (
              <div className={`arcade-expl-banner ${forcaFeedback === 'won' ? '' : 'wrong'}`}>
                <div style={{ fontWeight: 800, marginBottom: 4 }}>
                  {forcaFeedback === 'won' ? 'Parabéns, palavra descoberta!' : `A palavra era: ${forcaWord}`}
                </div>
                {currentWordObj.verse && <span className="arcade-expl-verse">{currentWordObj.verse}</span>}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleForcaNext}
                  style={{ width: '100%', marginTop: 12, padding: '12px 18px', borderRadius: 12 }}
                >
                  {forcaIdx + 1 < forcaList.length ? 'Próxima Palavra' : 'Ver Resultado'}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                {ALPHABET.map((letter) => {
                  const guessed = forcaGuesses.includes(letter);
                  const cls = guessed ? (forcaWord.includes(letter) ? 'correct' : 'wrong') : '';
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleForcaGuess(letter)}
                      disabled={guessed}
                      className={`forca-key ${cls}`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* ════════════ JOGO 4: CAÇA-PALAVRAS (DRAG + TOQUE) ════════════ */}
      {activeGame === 'cacapalavras' && (() => {
        const foundCount = cacaWords.filter((w) => w.found).length;

        const handlePointerDown = (cell, e) => {
          e.preventDefault();
          cacaDraggingRef.current = true;
          cacaStartCellRef.current = cell;
          setCacaDragCells([cell]);
        };

        const handlePointerMove = (e) => {
          if (!cacaDraggingRef.current || !cacaStartCellRef.current) return;
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const cellId = el?.getAttribute?.('data-cell-id');
          if (!cellId) return;
          const targetCell = cacaGrid.find((c) => c.id === cellId);
          if (!targetCell) return;
          setCacaDragCells(getLineCells(cacaGrid, cacaSize, cacaStartCellRef.current, targetCell));
        };

        const handlePointerUp = () => {
          if (!cacaDraggingRef.current) return;
          cacaDraggingRef.current = false;
          const current = cacaDragCells;
          const start = cacaStartCellRef.current;
          cacaStartCellRef.current = null;

          if (current.length >= 2) {
            const matched = commitCacaSelection(current);
            if (!matched) playTap();
            setCacaDragCells([]);
            setCacaTapStart(null);
            return;
          }

          // Fallback de acessibilidade: toque na 1ª letra e depois na última
          if (start) {
            if (!cacaTapStart) {
              playTap();
              setCacaTapStart(start);
              setCacaDragCells([start]);
            } else if (cacaTapStart.id === start.id) {
              setCacaTapStart(null);
              setCacaDragCells([]);
            } else {
              const line = getLineCells(cacaGrid, cacaSize, cacaTapStart, start);
              const matched = commitCacaSelection(line);
              if (!matched) playWrong();
              setCacaTapStart(null);
              setCacaDragCells([]);
            }
          }
        };

        const handleCacaHint = () => {
          if (userCoins < 5) return;
          const pending = cacaWords.find((w) => !w.found && w.cellIds?.length > 0);
          if (!pending) return;
          playHint();
          addCoins(-5);
          setCacaHintCell(pending.cellIds[0]);
        };

        return (
          <div>
            <div className="arcade-hud">
              <button type="button" onClick={handleBackToLobby} className="arcade-back-btn" aria-label="Voltar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="arcade-hud-pills">
                <span className="arcade-pill score">
                  {foundCount} / {cacaWords.length}
                </span>
              </div>
            </div>

            <div className="arcade-helper-bar">
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Arraste o dedo sobre a palavra
              </span>
              <button type="button" className="arcade-hint-btn" onClick={handleCacaHint} disabled={userCoins < 5}>
                Dica (-5)
              </button>
            </div>

            <div
              className="caca-grid-wrap"
              style={{ gridTemplateColumns: `repeat(${cacaSize}, 1fr)` }}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              {cacaGrid.map((cell) => {
                const isFound = cacaFoundCells.includes(cell.id);
                const isActive = cacaDragCells.some((c) => c.id === cell.id);
                const isHinted = cacaHintCell === cell.id && !isFound;
                const cls = isActive ? 'active' : isFound ? 'found' : isHinted ? 'hinted' : '';
                return (
                  <div
                    key={cell.id}
                    data-cell-id={cell.id}
                    className={`caca-cell ${cls}`}
                    style={{ fontSize: cacaSize >= 12 ? '0.88rem' : '1.05rem' }}
                    onPointerDown={(e) => handlePointerDown(cell, e)}
                  >
                    {cell.char}
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {cacaWords.map((w) => (
                <span
                  key={w.id}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    background: w.found
                      ? darkMode
                        ? 'rgba(249,115,22,0.22)'
                        : '#ffedd5'
                      : darkMode
                      ? 'rgba(255,255,255,0.08)'
                      : '#ffffff',
                    border: `1.5px solid ${w.found ? '#f97316' : darkMode ? 'rgba(255,255,255,0.12)' : '#cbd5e1'}`,
                    color: w.found ? '#ea580c' : 'var(--text-primary)',
                    textDecoration: w.found ? 'line-through' : 'none',
                    fontWeight: 800,
                    fontSize: '0.8rem'
                  }}
                >
                  {w.word}
                </span>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ════════════ JOGO 5: JOGO DA MEMÓRIA (3 NÍVEIS) ════════════ */}
      {activeGame === 'memoria' && (() => {
        const handleCardClick = (idx) => {
          if (memoriaFlipped.length === 2) return;
          if (memoriaFlipped.includes(idx)) return;
          const card = memoriaCards[idx];
          if (memoriaMatched.includes(card.cardId)) return;

          playFlip();
          const nextFlipped = [...memoriaFlipped, idx];
          setMemoriaFlipped(nextFlipped);

          if (nextFlipped.length === 2) {
            const nextMoves = memoriaMoves + 1;
            setMemoriaMoves(nextMoves);
            const first = memoriaCards[nextFlipped[0]];
            const second = memoriaCards[nextFlipped[1]];

            if (first.cardId === second.cardId) {
              const nextMatched = [...memoriaMatched, first.cardId];
              const nextStreak = memoriaStreak + 1;
              setMemoriaMatched(nextMatched);
              setMemoriaStreak(nextStreak);
              setMemoriaFlipped([]);
              setMemoriaToast(`${first.name} — ${first.verse}`);
              playMatch(nextStreak);

              if (nextMatched.length === memoriaPairTarget) {
                const mult = difficulty === 'avancado' ? 2 : 1;
                const coins = 25 * mult;
                const idealMoves = memoriaPairTarget + 3;
                const ratio = Math.min(1, idealMoves / Math.max(nextMoves, 1));
                addCoins(coins);
                setTimeout(() => {
                  finishGame('memoria', {
                    title: 'Memória Completa!',
                    score: Math.max(50, (memoriaPairTarget * 30 - nextMoves * 4) * mult),
                    ratio,
                    coinsEarned: coins,
                    subtitle: `Você encontrou todos os ${memoriaPairTarget} pares em ${nextMoves} jogadas!`
                  });
                }, 600);
              }
            } else {
              setMemoriaStreak(0);
              setTimeout(() => setMemoriaFlipped([]), 800);
            }
          }
        };

        return (
          <div>
            <div className="arcade-hud">
              <button type="button" onClick={handleBackToLobby} className="arcade-back-btn" aria-label="Voltar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="arcade-hud-pills">
                {memoriaStreak >= 2 && <span className="arcade-pill streak">Combo x{memoriaStreak}</span>}
                <span className="arcade-pill score">{memoriaMoves} jogadas</span>
                <span className="arcade-pill timer">
                  {memoriaMatched.length} / {memoriaPairTarget}
                </span>
              </div>
            </div>

            {memoriaToast && <div className="memoria-toast">{memoriaToast}</div>}

            <div className={memoriaPairTarget === 6 ? 'memoria-grid-3' : 'memoria-grid-4'}>
              {memoriaCards.map((card, idx) => {
                const isOpen = memoriaFlipped.includes(idx) || memoriaMatched.includes(card.cardId);
                return (
                  <div key={card.uniqueId} className="memoria-card-container" onClick={() => handleCardClick(idx)}>
                    <div className={`memoria-card-inner ${isOpen ? 'flipped' : ''}`}>
                      <div className="memoria-card-front" style={{ padding: 0, overflow: 'hidden' }}>
                        <img src={memoriaCardBackImg} alt="Carta 1Convite" className="memoria-card-back-art" />
                      </div>
                      <div
                        className="memoria-card-back"
                        style={{
                          background: darkMode ? card.bgDark : card.bgLight,
                          borderColor: card.color
                        }}
                      >
                        <MemoriaSymbolIcon type={card.iconType} color={card.color} />
                        <span style={{ fontSize: '0.68rem', fontWeight: 800, color: darkMode ? '#f8fafc' : '#1e293b', marginTop: 4, lineHeight: 1.1, textAlign: 'center' }}>
                          {card.name}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* ════════════ JOGO 6: 1CONVITE KIDS (UNIFICADO) ════════════ */}
      {activeGame === 'kids' && (() => {
        const q = kidsList[kidsIdx];
        if (!q) return null;

        const handleKidsSelect = (idx) => {
          if (kidsPicked !== null) return;
          setKidsPicked(idx);
          if (idx === q.correta) {
            const nextStreak = kidsStreak + 1;
            playCorrect(nextStreak);
            setKidsStreak(nextStreak);
            setKidsScore((s) => s + 1);
            setKidsCoinsEarned((c) => c + 5);
            addCoins(5);
          } else {
            playWrong();
            setKidsStreak(0);
          }
        };

        const handleKidsNext = () => {
          playTap();
          if (kidsIdx + 1 < kidsList.length) {
            setKidsIdx((i) => i + 1);
            setKidsPicked(null);
          } else {
            finishGame('kids', {
              title: 'Aventura Kids Concluída!',
              score: kidsScore * 20,
              ratio: kidsList.length ? kidsScore / kidsList.length : 0,
              coinsEarned: kidsCoinsEarned,
              subtitle: `Você acertou ${kidsScore} de ${kidsList.length} histórias bíblicas!`
            });
          }
        };

        return (
          <div>
            <div className="arcade-hud">
              <button
                type="button"
                onClick={() => (onExit && initialGame === 'kids' ? onExit() : handleBackToLobby())}
                className="arcade-back-btn"
                aria-label="Voltar"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="arcade-hud-pills">
                {kidsStreak >= 2 && <span className="arcade-pill streak">Super x{kidsStreak}</span>}
                <span className="arcade-pill score">
                  {kidsScore} acertos
                </span>
              </div>
            </div>

            <div className="arcade-progress-track">
              <div className="arcade-progress-fill" style={{ width: `${((kidsIdx + 1) / kidsList.length) * 100}%` }} />
            </div>

            <div className="arcade-question-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--orange)', marginBottom: 8, textTransform: 'uppercase' }}>
                1Convite Kids • História {kidsIdx + 1} de {kidsList.length}
              </div>
              <h3 style={{ margin: 0, fontSize: '1.18rem', lineHeight: 1.4, fontWeight: 800, color: 'var(--text-primary)' }}>
                {q.pergunta}
              </h3>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {q.opcoes.map((opt, idx) => {
                let statusClass = '';
                if (kidsPicked !== null) {
                  if (idx === q.correta) statusClass = 'correct';
                  else if (idx === kidsPicked) statusClass = 'wrong';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleKidsSelect(idx)}
                    disabled={kidsPicked !== null}
                    className={`arcade-option-btn ${statusClass}`}
                  >
                    <span style={{ display: 'inline-block', width: 28, height: 28, borderRadius: '50%', background: 'rgba(249,115,22,0.12)', color: 'var(--orange)', textAlign: 'center', lineHeight: '28px', marginRight: 10, fontSize: '0.84rem', fontWeight: 800 }}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {kidsPicked !== null && (
              <div className={`arcade-expl-banner ${kidsPicked === q.correta ? '' : 'wrong'}`}>
                <div style={{ fontWeight: 800, marginBottom: 4 }}>
                  {kidsPicked === q.correta ? 'Muito bem!' : 'Vamos aprender juntos!'}
                </div>
                <div style={{ fontSize: '0.9rem', lineHeight: 1.45 }}>{q.explicacao}</div>
                {q.versiculo && <span className="arcade-expl-verse">{q.versiculo}</span>}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleKidsNext}
                  style={{ width: '100%', marginTop: 12, padding: '12px 18px', borderRadius: 12 }}
                >
                  {kidsIdx + 1 < kidsList.length ? 'Próxima História' : 'Ver Minhas Estrelas'}
                </button>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
