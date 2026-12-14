import { useState, useEffect, useCallback, useRef } from 'react'
import { 
  fetchUserModuleProgress, 
  saveUserModuleProgress, 
  readLocalModuleState, 
  writeLocalModuleState, 
  isPersistentUser 
} from '../services/userProgressService'
import { getConteudoDiaTrilha } from '../data/trilhasCrescimentoData'

export function useUserProgress(profileEmail, activeTab) {
  // ============================================================
  // BIBLE STATE
  // ============================================================
  const [bibleSelectedBook, setBibleSelectedBook] = useState({ 
    livro_abrev: 'gn', 
    livro_nome: 'Gênesis' 
  })
  const [bibleSelectedChapter, setBibleSelectedChapter] = useState(1)
  const [bibleSelectedVerse, setBibleSelectedVerse] = useState(null)
  const [bibleVerses, setBibleVerses] = useState([])
  const [bibleChaptersCount, setBibleChaptersCount] = useState(50)
  const [bibleBooks, setBibleBooks] = useState([])
  const [bibleProgress, setBibleProgress] = useState(() => {
    const email = profileEmail || 'membro@1convite.com'
    const saved = readLocalModuleState(email, 'biblia', null, ['bible-progress'])
    return (saved && typeof saved === 'object' && saved.progress) ? saved.progress : {}
  })
  const [bibleShowVersePicker, setBibleShowVersePicker] = useState(false)
  const [bibleShowAudioPlayer, setBibleShowAudioPlayer] = useState(true)
  const [bibleAudioPlaying, setBibleAudioPlaying] = useState(false)
  const [bibleAudioUrl, setBibleAudioUrl] = useState(null)
  const [bibleAudioSpeed, setBibleAudioSpeed] = useState(1.0)
  const [bibleComments, setBibleComments] = useState(() => 
    JSON.parse(localStorage.getItem('bible-comments')) || {}
  )
  const [bibleVerseHighlights, setBibleVerseHighlights] = useState(() => 
    JSON.parse(localStorage.getItem('bible-verse-highlights')) || {}
  )
  const biblePendingAutoPlayRef = useRef(false)
  const bibleLastInteractionRef = useRef(Date.now())
  const bibleAudioRef = useRef(null)
  const ambientAudioRef = useRef(null)

  const isChapterRead = useCallback((bookAbrev, chapter) => 
    !!(bibleProgress[bookAbrev]?.[chapter]), [bibleProgress])

  const markChapterAsRead = useCallback((bookAbrev, chapter, read = true) => {
    setBibleProgress(prev => {
      const next = { ...prev }
      if (read) {
        next[bookAbrev] = { ...next[bookAbrev], [chapter]: true }
      } else if (next[bookAbrev]) {
        delete next[bookAbrev][chapter]
        if (Object.keys(next[bookAbrev]).length === 0) delete next[bookAbrev]
      }
      return next
    })
  }, [])

  const markBookAsRead = useCallback((bookAbrev, totalChapters, read = true) => {
    setBibleProgress(prev => {
      const next = { ...prev }
      if (read) {
        next[bookAbrev] = {}
        for (let i = 1; i <= totalChapters; i++) {
          next[bookAbrev][i] = true
        }
      } else {
        delete next[bookAbrev]
      }
      return next
    })
  }, [])

  const calcBookProgress = useCallback((bookAbrev, totalChapters) => {
    const readCount = Object.keys(bibleProgress[bookAbrev] || {}).length
    const percent = totalChapters > 0 ? Math.round((readCount / totalChapters) * 100) : 0
    return { readCount, totalChapters, percent }
  }, [bibleProgress])

  const [bibleSleepMinutes, setBibleSleepMinutes] = useState(0)

  // Nota: carregamento de livros/versículos/áudio (cascata beblia.bible -> proxy -> LibriVox),
  // controles de player/MediaSession e sync da Bíblia com Turso permanecem centralizados em App.jsx
  // para evitar requisições duplicadas ou conflitos de estado.

  // ============================================================
  // TRILHA STATE
  // ============================================================
  const [trilhaAtiva, setTrilhaAtiva] = useState(null)

  const avancarTrilha = useCallback(() => {
    if (!trilhaAtiva) return
    const proxDia = trilhaAtiva.dia_progresso + 1
    const proxConteudo = getConteudoDiaTrilha(trilhaAtiva.tema, proxDia)
    if (!proxConteudo) {
      setTrilhaAtiva(null)
      return
    }
    const novaTrilha = {
      ...trilhaAtiva,
      dia_progresso: proxDia,
      conteudo: proxConteudo
    }
    setTrilhaAtiva(novaTrilha)
    
    // Persist to localStorage
    if (isPersistentUser(profileEmail)) {
      writeLocalModuleState(profileEmail, 'trilha', novaTrilha)
      saveUserModuleProgress(profileEmail, 'trilha', novaTrilha).catch(console.warn)
    }
  }, [trilhaAtiva, profileEmail])

  const cancelarTrilha = useCallback(() => {
    setTrilhaAtiva(null)
    if (isPersistentUser(profileEmail)) {
      localStorage.removeItem(`trilha-${profileEmail}`)
      saveUserModuleProgress(profileEmail, 'trilha', null).catch(console.warn)
    }
  }, [profileEmail])

  // Load trilha from Turso
  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    const localRaw = readLocalModuleState(profileEmail, 'trilha', null, ['bible-progress'])
    if (localRaw && localRaw.ativa) {
      setTrilhaAtiva(localRaw)
    }
    fetchUserModuleProgress(profileEmail, 'trilha').then((cloudData) => {
      if (cloudData && cloudData.ativa) {
        setTrilhaAtiva(cloudData)
      }
    })
  }, [profileEmail])

  // ============================================================
  // CAFE COM DEUS STATE
  // ============================================================
  const [cafeProgress, setCafeProgress] = useState(() => {
    const email = profileEmail || 'membro@1convite.com'
    const saved = readLocalModuleState(email, 'cafe_com_deus', null, ['bible-progress'])
    return saved?.progress || {}
  })

  const marcarCafeDia = useCallback((dia, concluido = true) => {
    setCafeProgress(prev => {
      const next = { ...prev }
      if (concluido) {
        next[dia] = true
      } else {
        delete next[dia]
      }
      return next
    })
  }, [])

  // Load cafe progress
  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    fetchUserModuleProgress(profileEmail, 'cafe_com_deus').then((cloudData) => {
      if (cloudData?.progress) {
        setCafeProgress(cloudData.progress)
      }
    })
  }, [profileEmail])

  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    saveUserModuleProgress(profileEmail, 'cafe_com_deus', { progress: cafeProgress }).catch(console.warn)
  }, [cafeProgress, profileEmail])

  // ============================================================
  // IDE ESTUDOS STATE
  // ============================================================
  const [ideProgress, setIdeProgress] = useState(() => {
    const email = profileEmail || 'membro@1convite.com'
    const saved = readLocalModuleState(email, 'ide', null, ['bible-progress'])
    return saved?.progress || {}
  })

  const marcarIdeAula = useCallback((aulaId, concluido = true) => {
    setIdeProgress(prev => {
      const next = { ...prev }
      if (concluido) {
        next[aulaId] = true
      } else {
        delete next[aulaId]
      }
      return next
    })
  }, [])

  // Load ide progress
  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    fetchUserModuleProgress(profileEmail, 'ide').then((cloudData) => {
      if (cloudData?.progress) {
        setIdeProgress(cloudData.progress)
      }
    })
  }, [profileEmail])

  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    saveUserModuleProgress(profileEmail, 'ide', { progress: ideProgress }).catch(console.warn)
  }, [ideProgress, profileEmail])

  // ============================================================
  // MULHER VIRTUOSA STATE
  // ============================================================
  const [mulherProgress, setMulherProgress] = useState(() => {
    const email = profileEmail || 'membro@1convite.com'
    const saved = readLocalModuleState(email, 'mulher_virtuosa', null, ['bible-progress'])
    return saved?.progress || {}
  })

  const marcarMulherHabito = useCallback((habitoId, concluido = true) => {
    setMulherProgress(prev => {
      const next = { ...prev }
      if (concluido) {
        next[habitoId] = true
      } else {
        delete next[habitoId]
      }
      return next
    })
  }, [])

  // Load mulher progress
  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    fetchUserModuleProgress(profileEmail, 'mulher_virtuosa').then((cloudData) => {
      if (cloudData?.progress) {
        setMulherProgress(cloudData.progress)
      }
    })
  }, [profileEmail])

  useEffect(() => {
    if (!profileEmail || !isPersistentUser(profileEmail)) return
    saveUserModuleProgress(profileEmail, 'mulher_virtuosa', { progress: mulherProgress }).catch(console.warn)
  }, [mulherProgress, profileEmail])

  // ============================================================
  // BIBLE COMMENTS & HIGHLIGHTS
  // ============================================================
  const addBibleComment = useCallback((bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }, [bibleComments])

  const toggleBibleHighlight = useCallback((bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }, [bibleVerseHighlights])

  // ============================================================
  // RETURN ALL STATE & FUNCTIONS
  // ============================================================
  return {
    // Bible
    bibleSelectedBook,
    setBibleSelectedBook,
    bibleSelectedChapter,
    setBibleSelectedChapter,
    bibleSelectedVerse,
    setBibleSelectedVerse,
    bibleVerses,
    setBibleVerses,
    bibleChaptersCount,
    setBibleChaptersCount,
    bibleBooks,
    setBibleBooks,
    bibleProgress,
    setBibleProgress,
    bibleShowVersePicker,
    setBibleShowVersePicker,
    bibleShowAudioPlayer,
    setBibleShowAudioPlayer,
    bibleAudioPlaying,
    setBibleAudioPlaying,
    bibleAudioUrl,
    setBibleAudioUrl,
    bibleAudioSpeed,
    setBibleAudioSpeed,
    bibleComments,
    setBibleComments,
    bibleVerseHighlights,
    setBibleVerseHighlights,
    bibleSleepMinutes,
    setBibleSleepMinutes,
    isChapterRead,
    markChapterAsRead,
    markBookAsRead,
    calcBookProgress,
    addBibleComment,
    toggleBibleHighlight,
    bibleAudioRef,
    ambientAudioRef,
    biblePendingAutoPlayRef,
    bibleLastInteractionRef,

    // Trilha
    trilhaAtiva,
    setTrilhaAtiva,
    avancarTrilha,
    cancelarTrilha,

    // Cafe com Deus
    cafeProgress,
    setCafeProgress,
    marcarCafeDia,

    // IDE Estudos
    ideProgress,
    setIdeProgress,
    marcarIdeAula,

    // Mulher Virtuosa
    mulherProgress,
    setMulherProgress,
    marcarMulherHabito,
  }
}

export default useUserProgress