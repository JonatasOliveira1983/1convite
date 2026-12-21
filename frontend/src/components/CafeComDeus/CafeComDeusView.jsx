import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { renderCardToHD } from '../../utils/cardCanvasGenerator';
import cafeData from '../../data/cafe_com_deus_365.json';
import sinteseData from '../../data/cafeComDeusSintese365.json';
import {
  CARD_BG_CATEGORIES,
  CARD_BACKGROUNDS_LIBRARY,
  CARD_FONT_PRESETS,
  CARD_STYLE_PRESETS,
  CARD_TEXT_COLORS,
  getDailyReadyTemplates,
} from '../../data/cardBackgroundsLibrary';
import {
  playMeditationAudio,
  pauseNeuralSpeech,
  resumeNeuralSpeech,
  stopNeuralSpeech,
  seekNeuralSpeech,
} from '../../services/neuralAudioPlayer';
import {
  syncCurrentWeekAudio,
  getWeekCacheStatus,
  normalizeVoiceSlug,
} from '../../services/weeklyAudioCache';
import {
  createDailyInvite,
  fetchDailyInviteDashboard,
  saveDailyInviteMeta,
} from '../../services/dailyInviteService';
import { markDailyJourneyCompleted } from '../../utils/dailyBadgeTracker';
import {
  fetchUserModuleProgress,
  saveUserModuleProgress,
  readLocalModuleState,
  isPersistentUser,
} from '../../services/userProgressService';
import './CafeComDeusView.css';

const MONTHS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MONTH_THEMES_PT = [
  'Identidade de Filho & A Mesa do Rei',
  'Renovação da Mente & Quebra de Bloqueios',
  'Governo Pessoal & Domínio Próprio',
  'Sabedoria & Decisões de Alto Nível',
  'Propósito, Chamado & Mordomia',
  'Coragem & Superação no Deserto',
  'Família, Casa & Aliança',
  'Trabalho, Excelência & Frutificação',
  'Oração, Intimidade & Direção do Pai',
  'Caráter, Justiça & Integridade',
  'A Mesa, O Ide & O Próximo',
  'Legado, Eternidade & O Vencedor',
];
const GOAL_PRESETS = [3, 5, 7, 10];

export default function CafeComDeusView({
  onBack,
  isPremium = true,
  onOpenUpgrade,
  isDarkMode,
  initialStep = 1,
  onNavigateTemplo,
  userEmail = '',
  userName = '',
}) {
  const currentYear = new Date().getFullYear();

  const getDayOfYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    return Math.max(1, Math.min(365, Math.floor(diff / 86400000)));
  };

  const getDateInfo = (dayNum, year = currentYear) => {
    const date = new Date(year, 0, dayNum);
    const weekday = date.toLocaleDateString('pt-BR', { weekday: 'long' });
    const day = date.getDate();
    const month = date.toLocaleDateString('pt-BR', { month: 'long' });
    const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    const capMonth = month.charAt(0).toUpperCase() + month.slice(1);
    return {
      formatted: `${capWeekday}, ${day} de ${capMonth}`,
      fullWithYear: `${capWeekday}, ${day} de ${capMonth} de ${year}`,
      weekday: capWeekday,
      short: `${day} de ${capMonth}`,
      dayMonth: `${day} ${month.substring(0, 3)}`,
      headerTag: `${capWeekday.toUpperCase()}, ${day} DE ${capMonth.toUpperCase()} DE ${year}`,
    };
  };

  const todayDayNumber = getDayOfYear();
  const [selectedDay, setSelectedDay] = useState(todayDayNumber);
  // 1 = Meditação & Oração | 2 = Criar 1Convite (Studio) | 3 = Minha Meta (Próximo)
  const [currentStep, setCurrentStep] = useState(() => {
    const s = Number(initialStep) || 1;
    return Math.max(1, Math.min(3, s));
  });

  useEffect(() => {
    const s = Number(initialStep);
    if (s >= 1 && s <= 3) setCurrentStep(s);
  }, [initialStep]);

  const [completedDays, setCompletedDays] = useState(() => {
    const saved = readLocalModuleState(userEmail, 'cafe_com_deus', null, ['cafe-com-deus-completed']);
    if (Array.isArray(saved)) return saved;
    if (Array.isArray(saved?.completedDays)) return saved.completedDays;
    return [];
  });

  useEffect(() => {
    if (!isPersistentUser(userEmail)) return;
    let cancelled = false;
    fetchUserModuleProgress(userEmail, 'cafe_com_deus').then((cloudData) => {
      if (cancelled || !cloudData) return;
      const cloudDays = Array.isArray(cloudData)
        ? cloudData
        : Array.isArray(cloudData.completedDays)
        ? cloudData.completedDays
        : [];
      setCompletedDays((prev) => {
        const merged = Array.from(new Set([...(prev || []), ...cloudDays]));
        try {
          localStorage.setItem('cafe-com-deus-completed', JSON.stringify(merged));
        } catch {}
        if (merged.length !== cloudDays.length) {
          saveUserModuleProgress(userEmail, 'cafe_com_deus', { completedDays: merged });
        }
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [userEmail]);

  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(currentYear, 0, todayDayNumber).getMonth());

  // ── ESTADOS DO PLAYER DE ÁUDIO PRÉ-GRAVADO + CACHE SEMANAL ──
  const [selectedVoice, setSelectedVoice] = useState('pt-BR-FranciscaNeural');
  const [ambientPiano, setAmbientPiano] = useState(true);
  const [showAudioOptions, setShowAudioOptions] = useState(false);
  const [audioPhase, setAudioPhase] = useState('idle'); // 'idle' | 'loading' | 'intro' | 'playing' | 'paused' | 'error'
  const [audioErrorMsg, setAudioErrorMsg] = useState('');
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [weekCacheInfo, setWeekCacheInfo] = useState({ cachedCount: 0, totalDays: 7, syncing: false, weekKey: '' });

  // ── ESTADOS DO PASSO 2: STUDIO 1CONVITE UNIFICADO ──
  const currentMeditation = useMemo(
    () => cafeData.find((item) => item.day === selectedDay) || cafeData[0],
    [selectedDay]
  );
  const currentSintese = useMemo(
    () => sinteseData.find((item) => item.day === selectedDay) || sinteseData[0],
    [selectedDay]
  );
  const dailyTemplates = useMemo(
    () => getDailyReadyTemplates(selectedDay, currentMeditation, currentSintese),
    [selectedDay, currentMeditation, currentSintese]
  );

  const [selectedTemplateId, setSelectedTemplateId] = useState('pensamento');
  const [cardFormat, setCardFormat] = useState('square'); // 'square' | 'story'
  const [cardTag, setCardTag] = useState('');
  const [cardText, setCardText] = useState('');
  const [cardRef, setCardRef] = useState('');
  const [cardBgId, setCardBgId] = useState('');
  const [bgCategoryFilter, setBgCategoryFilter] = useState('todos');
  const [cardFontId, setCardFontId] = useState('sans');
  const [cardStyleId, setCardStyleId] = useState('glass');
  const [cardColorId, setCardColorId] = useState('white');
  const [cardFontScale, setCardFontScale] = useState(1);
  const [cardOverlayOpacity, setCardOverlayOpacity] = useState(0.36);
  const [showCustomizePanel, setShowCustomizePanel] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [lastShareFeedback, setLastShareFeedback] = useState('');

  // Aplica o modelo pronto selecionado sempre que mudar o dia ou o modelo
  const applyDailyTemplate = useCallback((tpl) => {
    if (!tpl) return;
    setSelectedTemplateId(tpl.id);
    setCardTag(tpl.tag);
    setCardText(tpl.text);
    setCardRef(tpl.ref);
    setCardBgId(tpl.bg?.id || CARD_BACKGROUNDS_LIBRARY[0].id);
    setCardStyleId(tpl.cardStyle || 'glass');
    setCardFontId(tpl.fontPreset || 'serif');
  }, []);

  useEffect(() => {
    const match = dailyTemplates.find((t) => t.id === selectedTemplateId) || dailyTemplates[0];
    applyDailyTemplate(match);
  }, [selectedDay]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── ESTADOS DO PASSO 3: MINHA META & PAINEL DO PRÓXIMO ──
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [goalPeriod, setGoalPeriod] = useState('semanal');
  const [goalTarget, setGoalTarget] = useState(5);
  const [goalFocusNote, setGoalFocusNote] = useState('');
  const [goalSavedToast, setGoalSavedToast] = useState(false);
  const [periodStats, setPeriodStats] = useState({ sent: 0, clicked: 0, viewed: 0, listened: 0, responded: 0 });
  const [allTimeStats, setAllTimeStats] = useState({ sent: 0, clicked: 0, viewed: 0, listened: 0, responded: 0 });
  const [recentInvites, setRecentInvites] = useState([]);

  const loadMissionDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const data = await fetchDailyInviteDashboard(userEmail);
      if (data?.meta) {
        setGoalPeriod(data.meta.period || 'semanal');
        setGoalTarget(Number(data.meta.target_count) || 5);
        setGoalFocusNote(data.meta.focus_note || '');
      }
      if (data?.periodStats) setPeriodStats(data.periodStats);
      if (data?.allTimeStats) setAllTimeStats(data.allTimeStats);
      if (Array.isArray(data?.recentInvites)) setRecentInvites(data.recentInvites);
    } finally {
      setDashboardLoading(false);
    }
  }, [userEmail]);

  useEffect(() => {
    if (currentStep === 3) {
      loadMissionDashboard();
    }
  }, [currentStep, loadMissionDashboard]);

  // Sincronização silenciosa do cache semanal (7 dias no celular, limpando semanas anteriores)
  useEffect(() => {
    let cancelled = false;
    const slug = normalizeVoiceSlug(selectedVoice);

    getWeekCacheStatus(selectedDay, slug).then((status) => {
      if (cancelled) return;
      setWeekCacheInfo({
        cachedCount: status.cachedDays.length,
        totalDays: status.totalDays,
        syncing: !status.ready,
        weekKey: status.weekKey,
      });

      if (!status.ready) {
        syncCurrentWeekAudio(selectedDay, slug, (prog) => {
          if (cancelled) return;
          setWeekCacheInfo({
            cachedCount: prog.completed,
            totalDays: prog.total,
            syncing: prog.completed < prog.total,
            weekKey: prog.weekKey,
          });
        }).then((finalStatus) => {
          if (cancelled) return;
          setWeekCacheInfo({
            cachedCount: finalStatus.cachedDays.length,
            totalDays: finalStatus.totalDays,
            syncing: false,
            weekKey: finalStatus.weekKey,
          });
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [selectedDay, selectedVoice]);

  // Interrompe áudio ao trocar de dia, passo ou sair da tela
  useEffect(() => {
    stopNeuralSpeech();
    setAudioPhase('idle');
    setAudioErrorMsg('');
    setAudioProgress(0);
    setAudioCurrentTime(0);
    setAudioDuration(0);
  }, [selectedDay, currentStep, selectedVoice]);

  useEffect(() => {
    return () => stopNeuralSpeech();
  }, []);

  const currentDateInfo = getDateInfo(selectedDay);
  const prevDateInfo = selectedDay > 1 ? getDateInfo(selectedDay - 1) : null;
  const nextDateInfo = selectedDay < 365 ? getDateInfo(selectedDay + 1) : null;
  const isCompleted = completedDays.includes(selectedDay);

  const formatAudioTime = (sec) => {
    if (!sec || isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const toggleDayCompletion = (dayToToggle = selectedDay) => {
    setCompletedDays((prev) => {
      const isAdding = !prev.includes(dayToToggle);
      const updated = isAdding
        ? [...prev, dayToToggle]
        : prev.filter((d) => d !== dayToToggle);
      try {
        localStorage.setItem('cafe-com-deus-completed', JSON.stringify(updated));
      } catch {}
      if (isPersistentUser(userEmail)) {
        saveUserModuleProgress(userEmail, 'cafe_com_deus', { completedDays: updated });
      }
      if (isAdding && dayToToggle === todayDayNumber) {
        markDailyJourneyCompleted('cafe');
      }
      return updated;
    });
  };

  // Monta roteiro completo de fallback (Abertura + Data + Versículo + História Real + Reflexão + Aplicação + Oração)
  const buildFullNarrationFallback = () => {
    const spokenDate = `${currentDateInfo.weekday.toLowerCase()}, ${currentDateInfo.short.toLowerCase()} de ${currentYear}`;
    const parts = [
      `Bom dia! Bem-vindo ao Café com Deus. Hoje é ${spokenDate}.`,
      currentMeditation?.title ? `A meditação de hoje tem como título: ${currentMeditation.title}.` : '',
      currentMeditation?.verse ? `E o versículo bíblico é: ${currentMeditation.verse}.` : '',
      currentMeditation?.story
        ? `${currentMeditation?.storyTitle ? `História real de hoje: ${currentMeditation.storyTitle}. ` : ''}${currentMeditation.story}`
        : '',
      currentMeditation?.reflection || '',
      currentSintese?.aplicacao
        ? `Para viver hoje: ${currentSintese.aplicacao}.`
        : currentSintese?.sintese
        ? `Para guardar no coração: ${currentSintese.sintese}.`
        : '',
      currentMeditation?.prayer ? `Vamos orar juntos. ${currentMeditation.prayer}` : '',
    ];
    return parts.filter(Boolean).join(' ');
  };

  const handleTogglePlayMeditation = () => {
    if (audioPhase === 'playing' || audioPhase === 'intro') {
      pauseNeuralSpeech();
      setAudioPhase('paused');
      return;
    }
    if (audioPhase === 'paused') {
      resumeNeuralSpeech();
      setAudioPhase('playing');
      return;
    }

    setAudioErrorMsg('');
    setAudioPhase('loading');

    playMeditationAudio({
      day: selectedDay,
      voice: selectedVoice,
      fallbackText: buildFullNarrationFallback(),
      title: `${currentMeditation?.title || 'Reflexão Diária'} • 1Convite`,
      ambient: ambientPiano,
      ambientVolume: 0.11,
      introDelayMs: 3500,
      onLoading: (isLoad) => {
        if (isLoad) setAudioPhase('loading');
      },
      onIntro: () => {
        setAudioPhase('intro');
      },
      onStart: () => {
        setAudioPhase('playing');
      },
      onProgress: (cur, dur, pct) => {
        setAudioCurrentTime(cur);
        setAudioDuration(dur);
        setAudioProgress(pct);
      },
      onEnd: () => {
        setAudioPhase('idle');
        setAudioProgress(100);
        if (!completedDays.includes(selectedDay)) {
          toggleDayCompletion(selectedDay);
        }
      },
      onError: (err) => {
        setAudioPhase('error');
        setAudioErrorMsg(err?.message || 'Não foi possível carregar o áudio agora. Tente novamente.');
      },
    });
  };

  const handleStopAudio = () => {
    stopNeuralSpeech();
    setAudioPhase('idle');
    setAudioProgress(0);
    setAudioCurrentTime(0);
  };

  const handleSeekBarClick = (e) => {
    if (!audioDuration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    seekNeuralSpeech(pct);
    setAudioProgress(pct);
  };

  // ── HELPERS DO PASSO 2 (STUDIO UNIFICADO) ──
  const activeBg = useMemo(
    () => CARD_BACKGROUNDS_LIBRARY.find((b) => b.id === cardBgId) || CARD_BACKGROUNDS_LIBRARY[0],
    [cardBgId]
  );
  const activeFont = useMemo(
    () => CARD_FONT_PRESETS.find((f) => f.id === cardFontId) || CARD_FONT_PRESETS[0],
    [cardFontId]
  );
  const activeColor = useMemo(
    () => CARD_TEXT_COLORS.find((c) => c.id === cardColorId) || CARD_TEXT_COLORS[0],
    [cardColorId]
  );
  const filteredBgs = useMemo(() => {
    if (bgCategoryFilter === 'todos') return CARD_BACKGROUNDS_LIBRARY;
    return CARD_BACKGROUNDS_LIBRARY.filter((b) => b.category === bgCategoryFilter);
  }, [bgCategoryFilter]);

  const generateCurrentCardHD = async () => {
    return renderCardToHD({
      format: cardFormat,
      bg: activeBg,
      content: {
        tag: cardTag || '1CONVITE',
        text: cardText,
        ref: cardRef,
        date: currentDateInfo.headerTag,
        senderName: userName || '',
      },
      style: {
        cardStyle: cardStyleId,
        fontFamily: activeFont.canvasFont,
        fontItalic: activeFont.italic,
        fontScale: cardFontScale,
        textColor: activeColor.color,
        accentColor: activeColor.accent,
        overlayOpacity: cardOverlayOpacity,
      },
    });
  };

  const handleDownloadCard = async () => {
    setIsGeneratingCard(true);
    try {
      const dataUrl = await generateCurrentCardHD();
      const link = document.createElement('a');
      link.download = `1convite-dia-${selectedDay}-${cardFormat}.jpg`;
      link.href = dataUrl;
      link.click();
      setLastShareFeedback('Imagem HD salva no seu aparelho!');
      setTimeout(() => setLastShareFeedback(''), 3500);
    } finally {
      setIsGeneratingCard(false);
    }
  };

  const handleSendTrackedInvite = async (channel = 'whatsapp') => {
    setIsGeneratingCard(true);
    try {
      // 1. Registra o convite rastreável no backend (Turso)
      const created = await createDailyInvite({
        userEmail,
        senderName: userName || 'Um amigo no 1Convite',
        recipientName: recipientName.trim(),
        dayNumber: selectedDay,
        templateId: selectedTemplateId,
        tag: cardTag || '1CONVITE',
        title: currentMeditation?.title || 'Reflexão Diária',
        quoteText: cardText,
        verseRef: cardRef,
        bgId: activeBg.id,
        bgUrl: activeBg.type === 'image' ? activeBg.url : '',
        channel,
      });

      const shareUrl = created?.shareUrl || 'https://1convite.com.br';
      const greeting = recipientName.trim()
        ? `Oi ${recipientName.trim()}, lembrei de você hoje e preparei esse 1Convite!`
        : 'Oi! Lembrei de você hoje e preparei esse 1Convite!';
      const shareMessage = `${greeting}\n\nToque no link abaixo para ouvir a reflexão de 2 minutos (com piano) e me responder em 1 toque:\n${shareUrl}`;

      // 2. Gera imagem HD (1080p) para enviar JUNTO no WhatsApp / Compartilhamento
      if (channel === 'copy') {
        await navigator.clipboard?.writeText(shareMessage);
      } else {
        let sharedWithImage = false;
        try {
          const dataUrl = await generateCurrentCardHD();
          const res = await fetch(dataUrl);
          const blob = await res.blob();
          const file = new File([blob], `1convite-dia-${selectedDay}.jpg`, { type: 'image/jpeg' });

          if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: '1Convite para Você',
              text: shareMessage,
              files: [file],
            });
            sharedWithImage = true;
          } else if (channel === 'whatsapp') {
            // Desktop: baixa a imagem HD automaticamente e abre o WhatsApp com o link (que tem preview OG)
            const dl = document.createElement('a');
            dl.download = `1convite-dia-${selectedDay}.jpg`;
            dl.href = dataUrl;
            dl.click();
          }
        } catch (shareErr) {
          // Se o usuário cancelou o share nativo, não abre wa.me à força
          if (shareErr?.name === 'AbortError') {
            sharedWithImage = true;
          }
        }

        if (!sharedWithImage) {
          if (channel === 'native' && typeof navigator !== 'undefined' && navigator.share) {
            try {
              await navigator.share({ title: '1Convite para Você', text: shareMessage, url: shareUrl });
            } catch (_) {}
          } else {
            const waUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
            window.open(waUrl, '_blank', 'noopener,noreferrer');
          }
        }
      }

      setRecipientName('');
      setLastShareFeedback(
        channel === 'copy'
          ? 'Link rastreável copiado! Contabilizado na sua Meta do Próximo.'
          : 'Convite preparado com Card HD + Link rastreável! Acompanhe no Passo 3 quando abrirem.'
      );
      setTimeout(() => setLastShareFeedback(''), 5000);
      loadMissionDashboard();
    } finally {
      setIsGeneratingCard(false);
    }
  };

  const handleSaveGoal = async (nextPeriod = goalPeriod, nextTarget = goalTarget, nextNote = goalFocusNote) => {
    setGoalPeriod(nextPeriod);
    setGoalTarget(nextTarget);
    setGoalFocusNote(nextNote);
    await saveDailyInviteMeta(userEmail, {
      period: nextPeriod,
      targetCount: nextTarget,
      focusNote: nextNote,
    });
    setGoalSavedToast(true);
    setTimeout(() => setGoalSavedToast(false), 2600);
    loadMissionDashboard();
  };

  // Dias do mês selecionado no calendário
  const calendarDaysForMonth = useMemo(() => {
    const list = [];
    for (let d = 1; d <= 365; d++) {
      const dt = new Date(currentYear, 0, d);
      if (dt.getMonth() === calendarMonth) {
        list.push({ dayOfYear: d, dayOfMonth: dt.getDate() });
      }
    }
    return list;
  }, [calendarMonth, currentYear]);

  const goalProgressPct = Math.min(100, Math.round((periodStats.sent / Math.max(1, goalTarget)) * 100));

  const formatShortDate = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    } catch {
      return '';
    }
  };

  return (
    <div className={`cafe-container ${isDarkMode ? 'dark' : 'light'}`}>
      {/* ── CABEÇALHO SUPERIOR ── */}
      <header className="cafe-header">
        <button type="button" className="cafe-back-btn" onClick={onBack} aria-label="Voltar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="cafe-title-wrap">
          <div className="cafe-badge cafe-badge-prominent">
            <span className="cafe-badge-dot" />
            <span>{currentDateInfo.fullWithYear}</span>
            <span className="cafe-badge-day-pill">Dia {selectedDay}</span>
          </div>
          <h1 className="cafe-main-title">Reflexão Diária</h1>
        </div>

        <div className="cafe-header-actions">
          <button
            type="button"
            className={`cafe-cal-btn ${showCalendar ? 'active' : ''}`}
            onClick={() => setShowCalendar((v) => !v)}
            aria-label="Abrir calendário dos 365 dias"
            title="Calendário 365 Dias"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </button>
        </div>
      </header>

      {/* ── CALENDÁRIO 365 DIAS ── */}
      {showCalendar && (
        <div className="cafe-calendar-panel">
          <div className="cafe-calendar-header">
            <h3>Jornada 365 Dias ({completedDays.length}/365 concluídos)</h3>
            <span className="cafe-cal-sub">
              Tema de {MONTHS_PT[calendarMonth]}: <strong>{MONTH_THEMES_PT[calendarMonth]}</strong>
            </span>
          </div>

          <div className="cafe-quick-actions">
            <button
              type="button"
              className="cafe-btn-today"
              onClick={() => {
                setSelectedDay(todayDayNumber);
                setCalendarMonth(new Date(currentYear, 0, todayDayNumber).getMonth());
                setShowCalendar(false);
              }}
            >
              Ir para Hoje ({getDateInfo(todayDayNumber).short})
            </button>
          </div>

          <div className="cafe-months-row">
            {MONTHS_PT.map((m, idx) => (
              <button
                key={m}
                type="button"
                className={`cafe-month-pill ${calendarMonth === idx ? 'active' : ''}`}
                onClick={() => setCalendarMonth(idx)}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="cafe-cal-days-grid">
            {calendarDaysForMonth.map((item) => {
              const isSel = item.dayOfYear === selectedDay;
              const isDone = completedDays.includes(item.dayOfYear);
              const isToday = item.dayOfYear === todayDayNumber;
              return (
                <button
                  key={item.dayOfYear}
                  type="button"
                  className={`cafe-cal-day-btn ${isSel ? 'selected' : ''} ${isDone ? 'done' : ''} ${isToday ? 'today' : ''}`}
                  onClick={() => {
                    setSelectedDay(item.dayOfYear);
                    setShowCalendar(false);
                  }}
                >
                  {item.dayOfMonth}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── JORNADA DIDÁTICA EM 3 ETAPAS (BOTÕES TÁTEIS) ── */}
      <div className="cafe-journey-shell">
        <div className="cafe-journey-meta">
          <span className="cafe-journey-kicker">
            JORNADA DE HOJE • PASSO {currentStep} DE 3
          </span>
          <span className="cafe-journey-pct">
            {completedDays.includes(selectedDay) ? 'Concluído' : `${Math.round((currentStep / 3) * 100)}%`}
          </span>
        </div>
        <div className="cafe-journey-track" aria-hidden="true">
          <div
            className="cafe-journey-fill"
            style={{ width: `${completedDays.includes(selectedDay) ? 100 : Math.round((currentStep / 3) * 100)}%` }}
          />
        </div>

        <nav className="cafe-steps-3" aria-label="Etapas da Reflexão Diária">
          {[
            {
              step: 1,
              label: 'Ouvir',
              sub: 'Palavra & Oração',
              icon: (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
              ),
            },
            {
              step: 2,
              label: 'Enviar',
              sub: 'Criar 1Convite',
              icon: (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              ),
            },
            {
              step: 3,
              label: 'Meta',
              sub: 'Ver Alcance',
              icon: (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
              ),
            },
          ].map((item) => {
            const isActive = currentStep === item.step;
            const isDone = completedDays.includes(selectedDay) || item.step < currentStep;
            return (
              <button
                key={item.step}
                type="button"
                className={`cafe-step3-btn ${isActive ? 'active' : ''} ${isDone && !isActive ? 'done' : ''}`}
                onClick={() => setCurrentStep(item.step)}
              >
                <span className={`cafe-step3-badge ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}>
                  {isDone && !isActive ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    item.step
                  )}
                </span>
                <span className="cafe-step3-icon">{item.icon}</span>
                <span className="cafe-step3-title">{item.label}</span>
                <span className="cafe-step3-sub">{item.sub}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* PASSO 1: MEDITAÇÃO COMPLETA + PENSAMENTO PRÁTICO + ORAÇÃO      */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 1 && (
        <section className="cafe-step-panel">
          {/* Player Unificado Pré-Gravado + Cache Semanal + Piano Intro */}
          <div className="cafe-audio-card-v2">
            <div className="cafe-audio-top-row">
              <button
                type="button"
                className={`cafe-play-circle ${audioPhase === 'playing' || audioPhase === 'intro' ? 'is-playing' : ''}`}
                onClick={handleTogglePlayMeditation}
                aria-label={audioPhase === 'playing' ? 'Pausar meditação' : 'Ouvir meditação completa'}
              >
                {audioPhase === 'loading' ? (
                  <span className="cafe-spinner" />
                ) : audioPhase === 'playing' || audioPhase === 'intro' ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1.2" />
                    <rect x="14" y="4" width="4" height="16" rx="1.2" />
                  </svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '2px' }}>
                    <polygon points="6 3 20 12 6 21 6 3" />
                  </svg>
                )}
              </button>

              <div className="cafe-audio-meta">
                <div className="cafe-audio-heading">
                  {audioPhase === 'loading' && 'Preparando narração...'}
                  {audioPhase === 'intro' && 'Piano suave • A narração já vai começar'}
                  {audioPhase === 'playing' && 'Ouvindo Meditação & Oração'}
                  {audioPhase === 'paused' && 'Meditação pausada'}
                  {audioPhase === 'error' && 'Falha temporária no áudio'}
                  {audioPhase === 'idle' && 'Ouvir Meditação Completa'}
                </div>
                <div className="cafe-audio-sub">
                  <span>{selectedVoice.includes('Antonio') ? 'Voz: Antônio' : 'Voz: Francisca'}</span>
                  <span>•</span>
                  <span>{ambientPiano ? 'Piano de introdução ativo' : 'Somente voz'}</span>
                </div>
              </div>

              <div className="cafe-audio-right-actions">
                {(audioPhase === 'playing' || audioPhase === 'paused' || audioPhase === 'intro') && (
                  <button type="button" className="cafe-audio-mini-btn" onClick={handleStopAudio} title="Parar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="6" width="12" height="12" rx="2" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  className={`cafe-audio-mini-btn ${showAudioOptions ? 'active' : ''}`}
                  onClick={() => setShowAudioOptions((v) => !v)}
                  title="Voz e Piano"
                  aria-label="Opções de voz e piano"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
                    <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
                    <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Barra de Progresso */}
            <div className="cafe-audio-progress-wrap">
              <div className="cafe-audio-bar-track" onClick={handleSeekBarClick} role="progressbar" aria-valuenow={Math.round(audioProgress)} aria-valuemin={0} aria-valuemax={100}>
                <div className="cafe-audio-bar-fill" style={{ width: `${audioProgress}%` }} />
              </div>
              <div className="cafe-audio-times">
                <span>{formatAudioTime(audioCurrentTime)}</span>
                <span className="cafe-week-cache-badge">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  {weekCacheInfo.syncing
                    ? `Baixando semana (${weekCacheInfo.cachedCount}/${weekCacheInfo.totalDays})`
                    : `Semana pronta offline (${weekCacheInfo.cachedCount}/${weekCacheInfo.totalDays})`}
                </span>
                <span>{formatAudioTime(audioDuration)}</span>
              </div>
            </div>

            {audioErrorMsg && (
              <div className="cafe-audio-error-box">
                <span>{audioErrorMsg}</span>
                <button type="button" onClick={handleTogglePlayMeditation}>Tentar de novo</button>
              </div>
            )}

            {showAudioOptions && (
              <div className="cafe-audio-options-panel">
                <div className="cafe-voice-pills">
                  <button
                    type="button"
                    className={`cafe-voice-pill ${selectedVoice === 'pt-BR-FranciscaNeural' ? 'active' : ''}`}
                    onClick={() => setSelectedVoice('pt-BR-FranciscaNeural')}
                  >
                    Francisca (Feminina)
                  </button>
                  <button
                    type="button"
                    className={`cafe-voice-pill ${selectedVoice === 'pt-BR-AntonioNeural' ? 'active' : ''}`}
                    onClick={() => setSelectedVoice('pt-BR-AntonioNeural')}
                  >
                    Antônio (Masculina)
                  </button>
                </div>
                <label className="cafe-piano-toggle">
                  <input
                    type="checkbox"
                    checked={ambientPiano}
                    onChange={(e) => setAmbientPiano(e.target.checked)}
                  />
                  <span>Começar com piano suave (3,5s) e manter trilha ao fundo</span>
                </label>
              </div>
            )}
          </div>

          {/* Card Principal de Leitura Contínua: Data em Destaque -> Versículo -> História Real -> Reflexão -> Aplicação -> Oração */}
          <article className="cafe-reading-card-v2">
            <div className="cafe-reading-date-banner">
              <div className="cafe-reading-date-main">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{currentDateInfo.fullWithYear}</span>
              </div>
              {currentMeditation?.monthTheme && (
                <div className="cafe-reading-theme-tag">{currentMeditation.monthTheme}</div>
              )}
            </div>
            <h2 className="cafe-reading-title">{currentMeditation?.title}</h2>

            {/* 1. Versículo */}
            {currentMeditation?.verse && (
              <blockquote className="cafe-verse-box-v2">
                <span className="cafe-section-kicker">PALAVRA DO DIA</span>
                <p>{currentMeditation.verse}</p>
              </blockquote>
            )}

            {/* 2. História Real do Dia */}
            {currentMeditation?.story && (
              <section className="cafe-story-box-v2" aria-label="História real do dia">
                <div className="cafe-story-head">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                  <span>HISTÓRIA REAL</span>
                </div>
                {currentMeditation?.storyTitle && (
                  <h3 className="cafe-story-title">{currentMeditation.storyTitle}</h3>
                )}
                <div className="cafe-story-body">
                  {String(currentMeditation.story)
                    .split(/\n+/)
                    .filter(Boolean)
                    .map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                </div>
                {currentMeditation?.storySource && (
                  <div className="cafe-story-source">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                    <span>Registro histórico: {currentMeditation.storySource}</span>
                  </div>
                )}
              </section>
            )}

            {/* 3. Reflexão */}
            <div className="cafe-reflection-body-v2">
              {String(currentMeditation?.reflection || '')
                .split(/\n+/)
                .filter(Boolean)
                .map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
            </div>

            {/* 3. Bloco curto: Pensamento & Aplicação Prática */}
            {(currentSintese?.aplicacao || currentSintese?.sintese) && (
              <div className="cafe-practice-box-v2">
                <div className="cafe-practice-head">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18h6" /><path d="M10 22h4" />
                    <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
                  </svg>
                  <span>PENSAMENTO & APLICAÇÃO PRÁTICA</span>
                </div>
                {currentSintese?.sintese && <p className="cafe-practice-summary">{currentSintese.sintese}</p>}
                {currentSintese?.aplicacao && (
                  <p className="cafe-practice-action">
                    <strong>Para viver hoje:</strong> {currentSintese.aplicacao}
                  </p>
                )}
              </div>
            )}

            {/* 4. Oração Final integrada */}
            {currentMeditation?.prayer && (
              <div className="cafe-prayer-box-v2">
                <div className="cafe-prayer-head">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <span>ORAÇÃO DO DIA</span>
                </div>
                <p>{currentMeditation.prayer}</p>
              </div>
            )}

            {/* Ações finais do Passo 1 */}
            <div className="cafe-step1-actions">
              <button
                type="button"
                className={`cafe-complete-btn ${isCompleted ? 'completed' : ''}`}
                onClick={() => toggleDayCompletion(selectedDay)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{isCompleted ? 'Meditação Concluída' : 'Marcar Dia como Concluído'}</span>
              </button>

              <button
                type="button"
                className="cafe-next-step-btn"
                onClick={() => setCurrentStep(2)}
              >
                <span>Ir para Passo 2: Enviar 1Convite</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>
          </article>

          {/* Navegação Anterior / Próximo dia */}
          <div className="cafe-day-nav-row">
            <button
              type="button"
              className="cafe-day-nav-btn"
              disabled={!prevDateInfo}
              onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              <span>{prevDateInfo ? prevDateInfo.short : 'Início'}</span>
            </button>
            <button
              type="button"
              className="cafe-day-nav-btn"
              disabled={!nextDateInfo}
              onClick={() => setSelectedDay((d) => Math.min(365, d + 1))}
            >
              <span>{nextDateInfo ? nextDateInfo.short : 'Fim'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* PASSO 2: CRIAR & ENVIAR 1CONVITE (STUDIO UNIFICADO)            */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 2 && (
        <section className="cafe-step-panel">
          {/* 3 Modelos Prontos do Dia (trocam fundo automaticamente todos os dias) */}
          <div className="cafe-studio-header-box">
            <div className="cafe-section-kicker">O IDE NA PRÁTICA • MARCOS 16:15</div>
            <h2 className="cafe-studio-heading">Escolha um modelo e envie 1Convite hoje</h2>
            <p className="cafe-anchor-verse">
              “Ide por todo o mundo e pregai o evangelho a toda criatura.” — Comece por quem está perto de você hoje.
            </p>
            <div className="cafe-daily-models-grid">
              {dailyTemplates.map((tpl) => {
                const isSelected = selectedTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`cafe-model-pill ${isSelected ? 'active' : ''}`}
                    onClick={() => applyDailyTemplate(tpl)}
                    style={{
                      backgroundImage: tpl.bg?.url
                        ? `linear-gradient(180deg, rgba(10,12,18,0.08) 0%, rgba(10,12,18,0.28) 48%, rgba(10,12,18,0.78) 100%), url(${tpl.bg.url})`
                        : tpl.bg?.css,
                    }}
                  >
                    <span className="cafe-model-badge">{tpl.badge}</span>
                    <strong className="cafe-model-title">{tpl.title}</strong>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview ao Vivo do Card */}
          <div className="cafe-preview-stage">
            <div className="cafe-format-switch">
              <button
                type="button"
                className={cardFormat === 'square' ? 'active' : ''}
                onClick={() => setCardFormat('square')}
              >
                Post (1:1)
              </button>
              <button
                type="button"
                className={cardFormat === 'story' ? 'active' : ''}
                onClick={() => setCardFormat('story')}
              >
                Story / Status (9:16)
              </button>
            </div>

            <div
              className={`cafe-live-card format-${cardFormat} style-${cardStyleId}`}
              style={{
                backgroundImage:
                  activeBg.type === 'image'
                    ? `url(${activeBg.url})`
                    : activeBg.css,
              }}
            >
              <div
                className="cafe-live-overlay"
                style={{
                  background: `linear-gradient(180deg, rgba(0,0,0,${Math.max(0.14, cardOverlayOpacity * 0.6)}) 0%, rgba(0,0,0,${cardOverlayOpacity}) 50%, rgba(0,0,0,${Math.min(0.92, cardOverlayOpacity + 0.25)}) 100%)`,
                }}
              />
              <div className={`cafe-live-inner style-${cardStyleId}`}>
                <div className="cafe-live-top">
                  <span className="cafe-live-tag">{cardTag || '1CONVITE'}</span>
                  <span className="cafe-live-date">{currentDateInfo.headerTag}</span>
                </div>
                <p
                  className="cafe-live-quote"
                  style={{
                    fontFamily: activeFont.cssFont,
                    fontStyle: activeFont.italic ? 'italic' : 'normal',
                    color: activeColor.color,
                    fontSize: `${(cardFormat === 'story' ? 1.05 : 0.98) * cardFontScale}rem`,
                  }}
                >
                  “{cardText}”
                </p>
                {cardRef && (
                  <div className="cafe-live-ref" style={{ color: activeColor.accent }}>
                    {cardRef}
                  </div>
                )}
              </div>
              <div className="cafe-live-footer">
                <span>1CONVITE.COM.BR</span>
              </div>
            </div>
          </div>

          {/* Acervo Rico de Fundos (Fotos, Ilustrações e Estúdio) */}
          <div className="cafe-studio-box">
            <div className="cafe-studio-box-head">
              <strong>Acervo de Fundos ({CARD_BACKGROUNDS_LIBRARY.length})</strong>
              <span>Fotos, desenhos e ilustrações próprias</span>
            </div>

            <div className="cafe-bg-cats-row">
              {CARD_BG_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`cafe-bg-cat-pill ${bgCategoryFilter === cat.id ? 'active' : ''}`}
                  onClick={() => setBgCategoryFilter(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="cafe-bg-thumbs-grid">
              {filteredBgs.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  className={`cafe-bg-thumb ${cardBgId === bg.id ? 'active' : ''}`}
                  onClick={() => setCardBgId(bg.id)}
                  title={bg.label}
                  style={{
                    backgroundImage: bg.type === 'image' ? `url(${bg.url})` : bg.css,
                  }}
                >
                  <span>{bg.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Personalização Rápida (Sanfona limpa para manter poucos cliques) */}
          <div className="cafe-studio-box">
            <button
              type="button"
              className="cafe-customize-toggle"
              onClick={() => setShowCustomizePanel((v) => !v)}
            >
              <span>Personalizar Texto, Fonte, Cor & Moldura</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                style={{ transform: showCustomizePanel ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {showCustomizePanel && (
              <div className="cafe-customize-body">
                <label className="cafe-field-label">
                  <span>Mensagem do Card</span>
                  <textarea
                    rows={3}
                    value={cardText}
                    onChange={(e) => setCardText(e.target.value)}
                    placeholder="Escreva ou edite a mensagem do convite..."
                  />
                </label>

                <div className="cafe-two-cols">
                  <label className="cafe-field-label">
                    <span>Selo / Etiqueta</span>
                    <input type="text" value={cardTag} onChange={(e) => setCardTag(e.target.value)} maxLength={40} />
                  </label>
                  <label className="cafe-field-label">
                    <span>Referência / Assinatura</span>
                    <input type="text" value={cardRef} onChange={(e) => setCardRef(e.target.value)} maxLength={80} />
                  </label>
                </div>

                <div className="cafe-control-group">
                  <span className="cafe-control-label">Estilo da Moldura</span>
                  <div className="cafe-chip-row">
                    {CARD_STYLE_PRESETS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`cafe-chip-btn ${cardStyleId === st.id ? 'active' : ''}`}
                        onClick={() => setCardStyleId(st.id)}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cafe-control-group">
                  <span className="cafe-control-label">Tipografia</span>
                  <div className="cafe-chip-row">
                    {CARD_FONT_PRESETS.map((ft) => (
                      <button
                        key={ft.id}
                        type="button"
                        className={`cafe-chip-btn ${cardFontId === ft.id ? 'active' : ''}`}
                        onClick={() => setCardFontId(ft.id)}
                      >
                        {ft.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cafe-control-group">
                  <span className="cafe-control-label">Cor do Texto</span>
                  <div className="cafe-color-row">
                    {CARD_TEXT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className={`cafe-color-dot ${cardColorId === c.id ? 'active' : ''}`}
                        onClick={() => setCardColorId(c.id)}
                        title={c.label}
                        style={{ backgroundColor: c.color, borderColor: c.accent }}
                      />
                    ))}
                  </div>
                </div>

                <div className="cafe-two-cols">
                  <label className="cafe-field-label">
                    <span>Tamanho da Letra ({Math.round(cardFontScale * 100)}%)</span>
                    <input
                      type="range"
                      min="0.82"
                      max="1.2"
                      step="0.04"
                      value={cardFontScale}
                      onChange={(e) => setCardFontScale(parseFloat(e.target.value))}
                    />
                  </label>
                  <label className="cafe-field-label">
                    <span>Contraste do Fundo ({Math.round(cardOverlayOpacity * 100)}%)</span>
                    <input
                      type="range"
                      min="0.25"
                      max="0.82"
                      step="0.04"
                      value={cardOverlayOpacity}
                      onChange={(e) => setCardOverlayOpacity(parseFloat(e.target.value))}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Envio Rastreável para o Próximo */}
          <div className="cafe-studio-box cafe-send-box">
            <label className="cafe-field-label">
              <span>Para quem você está enviando este convite? (opcional)</span>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Ex.: Minha mãe, João do trabalho, prima Ana..."
                maxLength={60}
              />
            </label>

            {lastShareFeedback && <div className="cafe-share-toast">{lastShareFeedback}</div>}

            <div className="cafe-send-actions-grid">
              <button
                type="button"
                className="cafe-btn-wa"
                disabled={isGeneratingCard}
                onClick={() => handleSendTrackedInvite('whatsapp')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>{isGeneratingCard ? 'Gerando Card HD...' : 'Enviar no WhatsApp (Imagem HD + Link)'}</span>
              </button>

              <div className="cafe-send-secondary-row">
                <button
                  type="button"
                  className="cafe-btn-sec"
                  disabled={isGeneratingCard}
                  onClick={handleDownloadCard}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>Baixar HD</span>
                </button>

                <button
                  type="button"
                  className="cafe-btn-sec"
                  disabled={isGeneratingCard}
                  onClick={() => handleSendTrackedInvite('native')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span>Compartilhar</span>
                </button>

                <button
                  type="button"
                  className="cafe-btn-sec"
                  disabled={isGeneratingCard}
                  onClick={() => handleSendTrackedInvite('copy')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  <span>Copiar Link</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              className="cafe-link-step3"
              onClick={() => setCurrentStep(3)}
            >
              Ver minha Meta & quem abriu meus convites (Passo 3) →
            </button>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* PASSO 3: MINHA META & PAINEL DO PRÓXIMO                        */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 3 && (
        <section className="cafe-step-panel">
          <div className="cafe-goal-hero-card">
            <div className="cafe-section-kicker">AMAR A DEUS E AO PRÓXIMO • MATEUS 22:37-39</div>
            <h2 className="cafe-goal-title">Quem está perto de você hoje?</h2>
            <p className="cafe-goal-desc">
              “Amarás o teu próximo como a ti mesmo.” Não se trata de disparar para dezenas de desconhecidos, mas de lembrar com carinho de quem divide a vida com você — esposa, marido, filho, pai, amigo ou colega de trabalho.
            </p>

            {/* Progresso da Meta Atual */}
            <div className="cafe-goal-progress-box">
              <div className="cafe-goal-progress-top">
                <span>
                  Meta {goalPeriod === 'mensal' ? 'do Mês' : 'da Semana'}:{' '}
                  <strong>{periodStats.sent} de {goalTarget} pessoas</strong>
                </span>
                <span className="cafe-goal-pct">{goalProgressPct}%</span>
              </div>
              <div className="cafe-goal-bar-track">
                <div className="cafe-goal-bar-fill" style={{ width: `${goalProgressPct}%` }} />
              </div>
            </div>

            {/* Configuração rápida da Meta (Padrão 5 pessoas) */}
            <div className="cafe-goal-config">
              <div className="cafe-goal-row">
                <span className="cafe-control-label">Período</span>
                <div className="cafe-chip-row">
                  <button
                    type="button"
                    className={`cafe-chip-btn ${goalPeriod === 'semanal' ? 'active' : ''}`}
                    onClick={() => handleSaveGoal('semanal', goalTarget, goalFocusNote)}
                  >
                    Por Semana
                  </button>
                  <button
                    type="button"
                    className={`cafe-chip-btn ${goalPeriod === 'mensal' ? 'active' : ''}`}
                    onClick={() => handleSaveGoal('mensal', goalTarget, goalFocusNote)}
                  >
                    Por Mês
                  </button>
                </div>
              </div>

              <div className="cafe-goal-row">
                <span className="cafe-control-label">Quantas pessoas próximas?</span>
                <div className="cafe-chip-row">
                  {GOAL_PRESETS.map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`cafe-chip-btn ${goalTarget === num ? 'active' : ''}`}
                      onClick={() => handleSaveGoal(goalPeriod, num, goalFocusNote)}
                    >
                      {num} {num === 5 ? '(Ideal)' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {goalSavedToast && <div className="cafe-goal-saved">Meta atualizada!</div>}
            </div>
          </div>

          {/* 4 Métricas Reais de Impacto */}
          <div className="cafe-metrics-grid">
            <div className="cafe-metric-card">
              <span className="cafe-metric-val">{periodStats.sent}</span>
              <span className="cafe-metric-lbl">Convidados</span>
            </div>
            <div className="cafe-metric-card">
              <span className="cafe-metric-val">{periodStats.clicked}</span>
              <span className="cafe-metric-lbl">Acessaram</span>
            </div>
            <div className="cafe-metric-card">
              <span className="cafe-metric-val">{Math.max(periodStats.viewed, periodStats.listened)}</span>
              <span className="cafe-metric-lbl">Viram / Ouviram</span>
            </div>
            <div className="cafe-metric-card highlight">
              <span className="cafe-metric-val">{periodStats.responded}</span>
              <span className="cafe-metric-lbl">Responderam</span>
            </div>
          </div>

          {/* Lista de Convites Enviados com Status Individual */}
          <div className="cafe-studio-box">
            <div className="cafe-studio-box-head">
              <strong>Pessoas que Você Convidou</strong>
              <button type="button" className="cafe-refresh-btn" onClick={loadMissionDashboard}>
                {dashboardLoading ? 'Atualizando...' : 'Atualizar'}
              </button>
            </div>

            {recentInvites.length === 0 ? (
              <div className="cafe-empty-invites">
                <p>Você ainda não enviou nenhum convite rastreável nesta conta.</p>
                <button type="button" className="cafe-next-step-btn" onClick={() => setCurrentStep(2)}>
                  Criar meu primeiro 1Convite agora
                </button>
              </div>
            ) : (
              <div className="cafe-invites-list">
                {recentInvites.map((inv) => {
                  const hasClicked = Number(inv.clicks_count || 0) > 0;
                  const hasViewed = Number(inv.views_count || 0) > 0 || Number(inv.listened_count || 0) > 0;
                  const hasResponded = Number(inv.responded_count || 0) > 0;
                  return (
                    <div key={inv.code} className="cafe-invite-row">
                      <div className="cafe-invite-row-top">
                        <strong>{inv.recipient_name || `Convite do Dia ${inv.day_number}`}</strong>
                        <span className="cafe-invite-date">{formatShortDate(inv.created_at)}</span>
                      </div>
                      <p className="cafe-invite-snippet">“{String(inv.quote_text || '').slice(0, 95)}{String(inv.quote_text || '').length > 95 ? '...' : ''}”</p>

                      <div className="cafe-invite-badges">
                        <span className="cafe-st-pill sent">Enviado</span>
                        <span className={`cafe-st-pill ${hasClicked ? 'active' : ''}`}>
                          {hasClicked ? `Abriu (${inv.clicks_count}x)` : 'Aguardando clique'}
                        </span>
                        {hasViewed && <span className="cafe-st-pill active">Viu / Ouviu</span>}
                        {hasResponded && <span className="cafe-st-pill responded">Respondeu</span>}
                      </div>

                      {inv.last_response_message && (
                        <div className="cafe-invite-reply">
                          <strong>Resposta:</strong> “{inv.last_response_message}”
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {allTimeStats.sent > 0 && (
              <div className="cafe-alltime-footer">
                Histórico total: <strong>{allTimeStats.sent}</strong> enviados • <strong>{allTimeStats.clicked}</strong> acessados • <strong>{allTimeStats.responded}</strong> respondidos
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
