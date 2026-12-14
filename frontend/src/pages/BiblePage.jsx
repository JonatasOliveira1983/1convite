import React, { useEffect, useRef, useCallback, useState } from 'react'
import { ChaminhaVideo } from '../hooks/useGamificacao'

export default function BiblePage({
  // Bible state from useUserProgress
  bibleSelectedBook,
  setBibleSelectedBook,
  bibleSelectedChapter,
  setBibleSelectedChapter,
  bibleSelectedVerse,
  setBibleSelectedVerse,
  bibleVerses,
  setBibleVerses,
  bibleChaptersCount,
  bibleBooks,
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
  // Bible view mode
  bibleViewMode,
  setBibleViewMode,
  bibleTestamentTab,
  setBibleTestamentTab,
  bibleBookFilter,
  setBibleBookFilter,
  bibleSearchQuery,
  setBibleSearchQuery,
  bibleResults,
  setBibleResults,
  bibleLoading,
  setBibleLoading,
  bibleError,
  setBibleError,
  // Other
  profileEmail,
  darkMode,
  theme,
  currentConfig,
  activeTab,
  // Sync functions
  fetchUserModuleProgress,
  saveUserModuleProgress,
  readLocalModuleState,
  writeLocalModuleState,
  isPersistentUser,
  // Audio
  playNeuralSpeech,
  stopNeuralSpeech,
  isNeuralSpeaking,
}) {
  const [bibleAudioDuration, setBibleAudioDuration] = useState(0)
  const [bibleAudioCurrentTime, setBibleAudioCurrentTime] = useState(0)
  const [bibleAutoAdvance, setBibleAutoAdvance] = useState(() => localStorage.getItem('bible-auto-advance') !== 'false')
  const [bibleSleepRemainingSec, setBibleSleepRemainingSec] = useState(0)
  const [bibleChapterLimit, setBibleChapterLimit] = useState(0)
  const [bibleChaptersHeardCount, setBibleChaptersHeardCount] = useState(0)
  const [bibleShowSleepMenu, setBibleShowSleepMenu] = useState(false)
  const biblePrevOutputCountRef = useRef(null)
  const bibleAudioCandidatesRef = useRef([])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible persistence sync
  useEffect(() => {
    if (!isPersistentUser(profileEmail)) return
    let cancelled = false
    const localRaw = readLocalModuleState(profileEmail, 'biblia', null, ['bible-progress'])
    const localProg = localRaw?.progress && typeof localRaw.progress === 'object'
      ? localRaw.progress
      : (localRaw && typeof localRaw === 'object' && !localRaw.progress ? localRaw : {})

    fetchUserModuleProgress(profileEmail, 'biblia').then((cloudData) => {
      if (cancelled) return
      const cloudProg = cloudData?.progress && typeof cloudData.progress === 'object'
        ? cloudData.progress
        : (cloudData && typeof cloudData === 'object' && !cloudData.progress ? cloudData : {})

      const merged = { ...cloudProg }
      for (const [bk, chMap] of Object.entries(localProg || {})) {
        if (!chMap || typeof chMap !== 'object') continue
        merged[bk] = { ...(merged[bk] || {}) }
        for (const [ch, val] of Object.entries(chMap)) {
          if (val) merged[bk][ch] = true
        }
      }

      setBibleProgress(merged)
      writeLocalModuleState(profileEmail, 'biblia', {
        progress: merged,
        lastBook: cloudData?.lastBook || localRaw?.lastBook || null,
        lastChapter: cloudData?.lastChapter || localRaw?.lastChapter || null
      })

      if (cloudData?.lastBook?.livro_abrev && bibleSelectedBook.livro_abrev === 'gn' && bibleSelectedChapter === 1) {
        setBibleSelectedBook(cloudData.lastBook)
        if (cloudData.lastChapter) setBibleSelectedChapter(Number(cloudData.lastChapter))
      }

      if (JSON.stringify(merged) !== JSON.stringify(cloudProg)) {
        saveUserModuleProgress(profileEmail, 'biblia', {
          progress: merged,
          lastBook: cloudData?.lastBook || localRaw?.lastBook || bibleSelectedBook,
          lastChapter: cloudData?.lastChapter || localRaw?.lastChapter || bibleSelectedChapter
        })
      }
    })
    return () => { cancelled = true; }
  }, [profileEmail])

  // Save Bible progress to Turso
  useEffect(() => {
    if (!profileEmail || !profileEmail.includes('@') || profileEmail === 'membro@1convite.com' || profileEmail === 'convidado@1convite.com.br') return
    saveUserModuleProgress(profileEmail, 'biblia', {
      progress: bibleProgress,
      lastBook: bibleSelectedBook,
      lastChapter: bibleSelectedChapter
    }).catch(console.warn)
  }, [bibleProgress, bibleSelectedBook, bibleSelectedChapter, profileEmail])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // Bible persistence sync
  useEffect(() => {
    if (!isPersistentUser(profileEmail)) return
    let cancelled = false
    const localRaw = readLocalModuleState(profileEmail, 'biblia', null, ['bible-progress'])
    const localProg = localRaw?.progress && typeof localRaw.progress === 'object'
      ? localRaw.progress
      : (localRaw && typeof localRaw === 'object' && !localRaw.progress ? localRaw : {})

    fetchUserModuleProgress(profileEmail, 'biblia').then((cloudData) => {
      if (cancelled) return
      const cloudProg = cloudData?.progress && typeof cloudData.progress === 'object'
        ? cloudData.progress
        : (cloudData && typeof cloudData === 'object' && !cloudData.progress ? cloudData : {})

      const merged = { ...cloudProg }
      for (const [bk, chMap] of Object.entries(localProg || {})) {
        if (!chMap || typeof chMap !== 'object') continue
        merged[bk] = { ...(merged[bk] || {}) }
        for (const [ch, val] of Object.entries(chMap)) {
          if (val) merged[bk][ch] = true
        }
      }

      setBibleProgress(merged)
      writeLocalModuleState(profileEmail, 'biblia', {
        progress: merged,
        lastBook: cloudData?.lastBook || localRaw?.lastBook || null,
        lastChapter: cloudData?.lastChapter || localRaw?.lastChapter || null
      })

      if (cloudData?.lastBook?.livro_abrev && bibleSelectedBook.livro_abrev === 'gn' && bibleSelectedChapter === 1) {
        setBibleSelectedBook(cloudData.lastBook)
        if (cloudData.lastChapter) setBibleSelectedChapter(Number(cloudData.lastChapter))
      }

      if (JSON.stringify(merged) !== JSON.stringify(cloudProg)) {
        saveUserModuleProgress(profileEmail, 'biblia', {
          progress: merged,
          lastBook: cloudData?.lastBook || localRaw?.lastBook || bibleSelectedBook,
          lastChapter: cloudData?.lastChapter || localRaw?.lastChapter || bibleSelectedChapter
        })
      }
    })
    return () => { cancelled = true; }
  }, [profileEmail])

  // Save Bible progress to Turso
  useEffect(() => {
    if (!profileEmail || !profileEmail.includes('@') || profileEmail === 'membro@1convite.com' || profileEmail === 'convidado@1convite.com.br') return
    saveUserModuleProgress(profileEmail, 'biblia', {
      progress: bibleProgress,
      lastBook: bibleSelectedBook,
      lastChapter: bibleSelectedChapter
    }).catch(console.warn)
  }, [bibleProgress, bibleSelectedBook, bibleSelectedChapter, profileEmail])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // Bible persistence sync
  useEffect(() => {
    if (!isPersistentUser(profileEmail)) return
    let cancelled = false
    const localRaw = readLocalModuleState(profileEmail, 'biblia', null, ['bible-progress'])
    const localProg = localRaw?.progress && typeof localRaw.progress === 'object'
      ? localRaw.progress
      : (localRaw && typeof localRaw === 'object' && !localRaw.progress ? localRaw : {})

    fetchUserModuleProgress(profileEmail, 'biblia').then((cloudData) => {
      if (cancelled) return
      const cloudProg = cloudData?.progress && typeof cloudData.progress === 'object'
        ? cloudData.progress
        : (cloudData && typeof cloudData === 'object' && !cloudData.progress ? cloudData : {})

      const merged = { ...cloudProg }
      for (const [bk, chMap] of Object.entries(localProg || {})) {
        if (!chMap || typeof chMap !== 'object') continue
        merged[bk] = { ...(merged[bk] || {}) }
        for (const [ch, val] of Object.entries(chMap)) {
          if (val) merged[bk][ch] = true
        }
      }

      setBibleProgress(merged)
      writeLocalModuleState(profileEmail, 'biblia', {
        progress: merged,
        lastBook: cloudData?.lastBook || localRaw?.lastBook || null,
        lastChapter: cloudData?.lastChapter || localRaw?.lastChapter || null
      })

      if (cloudData?.lastBook?.livro_abrev && bibleSelectedBook.livro_abrev === 'gn' && bibleSelectedChapter === 1) {
        setBibleSelectedBook(cloudData.lastBook)
        if (cloudData.lastChapter) setBibleSelectedChapter(Number(cloudData.lastChapter))
      }

      if (JSON.stringify(merged) !== JSON.stringify(cloudProg)) {
        saveUserModuleProgress(profileEmail, 'biblia', {
          progress: merged,
          lastBook: cloudData?.lastBook || localRaw?.lastBook || bibleSelectedBook,
          lastChapter: cloudData?.lastChapter || localRaw?.lastChapter || bibleSelectedChapter
        })
      }
    })
    return () => { cancelled = true; }
  }, [profileEmail])

  // Save Bible progress to Turso
  useEffect(() => {
    if (!profileEmail || !profileEmail.includes('@') || profileEmail === 'membro@1convite.com' || profileEmail === 'convidado@1convite.com.br') return
    saveUserModuleProgress(profileEmail, 'biblia', {
      progress: bibleProgress,
      lastBook: bibleSelectedBook,
      lastChapter: bibleSelectedChapter
    }).catch(console.warn)
  }, [bibleProgress, bibleSelectedBook, bibleSelectedChapter, profileEmail])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load Bible books
  useEffect(() => {
    const stored = localStorage.getItem('bible-books-cache')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length) {
          setBibleBooks(parsed)
          const gn = parsed.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      } catch {}
    }
    fetch('/api/v1/biblia/livros')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setBibleBooks(data)
          localStorage.setItem('bible-books-cache', JSON.stringify(data))
          const gn = data.find(b => b.livro_abrev === 'gn')
          if (gn) setBibleChaptersCount(gn.chapters || 50)
        }
      })
      .catch(console.warn)
  }, [])

  // Load verses when book/chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    fetch(`/api/v1/biblia/texto/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBibleVerses(data)
        }
      })
      .catch(() => {
        setBibleVerses([])
      })
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Load audio URL when chapter changes
  useEffect(() => {
    const abrev = bibleSelectedBook?.livro_abrev || 'gn'
    const cap = bibleSelectedChapter || 1
    const capPad = String(cap).padStart(3, '0')
    fetch(`/api/v1/biblia/audio/${abrev}/${cap}`)
      .then(r => r.json())
      .then(data => {
        if (data?.proxy) {
          setBibleAudioUrl(data.proxy)
        } else if (data?.fallbackProxy) {
          setBibleAudioUrl(data.fallbackProxy)
        } else if (data?.url) {
          setBibleAudioUrl(data.url)
        }
      })
      .catch(() => setBibleAudioUrl(null))
  }, [bibleSelectedBook, bibleSelectedChapter])

  // Bible audio controls
  useEffect(() => {
    if (!bibleAudioPlaying || bibleSleepMinutes <= 0) return
    const timer = setTimeout(() => {
      setBibleAudioPlaying(false)
      setBibleSleepMinutes(0)
    }, bibleSleepMinutes * 60 * 1000)
    return () => clearTimeout(timer)
  }, [bibleAudioPlaying, bibleSleepMinutes])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    bibleAudioRef.current.playbackRate = bibleAudioSpeed
  }, [bibleAudioSpeed])

  useEffect(() => {
    if (!bibleAudioRef.current) return
    if (bibleAudioPlaying) {
      bibleAudioRef.current.play().catch(() => {})
    } else {
      bibleAudioRef.current.pause()
    }
  }, [bibleAudioPlaying])

  useEffect(() => {
    if (!navigator.mediaSession) return
    navigator.mediaSession.setActionHandler('play', () => setBibleAudioPlaying(true))
    navigator.mediaSession.setActionHandler('pause', () => setBibleAudioPlaying(false))
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1)
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
    }
  }, [bibleSelectedChapter, bibleChaptersCount])

  useEffect(() => {
    if (!bibleAudioRef.current || !bibleAudioUrl) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${bibleSelectedBook?.livro_nome || 'Bíblia'} — Capítulo ${bibleSelectedChapter}`,
      artist: '1Convite - Bíblia Sagrada',
      album: 'Bíblia ACF',
    })
  }, [bibleSelectedBook, bibleSelectedChapter, bibleAudioUrl])

  // Bible comment & highlight
  const addBibleComment = (bookAbrev, chapter, verse, text) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleComments(prev => ({ ...prev, [key]: text }))
    localStorage.setItem('bible-comments', JSON.stringify({ ...bibleComments, [key]: text }))
  }

  const toggleBibleHighlight = (bookAbrev, chapter, verse) => {
    const key = `${bookAbrev}-${chapter}-${verse}`
    setBibleVerseHighlights(prev => {
      const next = { ...prev }
      next[key] = !next[key]
      return next
    })
    localStorage.setItem('bible-verse-highlights', JSON.stringify({ ...bibleVerseHighlights, [key]: !bibleVerseHighlights[key] }))
  }

  // ============================================================
  // RENDER
  // ============================================================
  if (activeTab !== 'biblia') return null

  const isOT = bibleSelectedBook?.livro_abrev && ['gn','ex','lv','nm','dt','js','jz','rt','1sm','2sm','1rs','2rs','1cr','2cr','ed','ne','et','jó','sl','pv','ec','ct','is','jr','lm','ez','dn','os','jl','am','ob','jn','mq','na','hc','sf','ag','zc','ml'].includes(bibleSelectedBook.livro_abrev)

  const testamentBooks = bibleBooks.filter(b => {
    if (!bibleTestamentTab || bibleTestamentTab === 'all') return true
    if (bibleTestamentTab === 'ot') return ['gn','ex','lv','nm','dt','js','jz','rt','1sm','2sm','1rs','2rs','1cr','2cr','ed','ne','et','jó','sl','pv','ec','ct','is','jr','lm','ez','dn','os','jl','am','ob','jn','mq','na','hc','sf','ag','zc','ml'].includes(b.livro_abrev)
    if (bibleTestamentTab === 'nt') return ['mt','mc','lc','jo','atos','rm','1co','2co','gl','ef','fp','cl','1ts','2ts','1tm','2tm','tt','fm','hb','tg','1pe','2pe','1jo','2jo','3jo','jd','ap'].includes(b.livro_abrev)
    return true
  })

  const filteredBooks = testamentBooks.filter(b => !bibleBookFilter || b.livro_nome.toLowerCase().includes(bibleBookFilter.toLowerCase()))

  const isReadingMode = bibleViewMode === 'reading'
  const isSelectBook = bibleViewMode === 'select-book'
  const isSelectChapter = bibleViewMode === 'select-chapter'

  // Bible select book modal
  if (isSelectBook) {
    return (
      <div className="bible-modal-overlay" onClick={() => setBibleViewMode('reading')}>
        <div className="bible-modal" onClick={e => e.stopPropagation()}>
          <div className="bible-modal-header">
            <h3>Selecione o Livro</h3>
            <input
              type="text"
              placeholder="Buscar livro..."
              value={bibleBookFilter}
              onChange={e => setBibleBookFilter(e.target.value)}
              style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(249,115,22,0.3)', background: 'rgba(0,0,0,0.1)', color: 'var(--text-primary)', width: '100%' }}
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
              {['all', 'ot', 'nt'].map(t => (
                <button
                  key={t}
                  onClick={() => setBibleTestamentTab(t)}
                  style={{
                    padding: '4px 12px',
                    borderRadius: '999px',
                    border: 'none',
                    background: bibleTestamentTab === t ? 'var(--orange)' : 'rgba(255,255,255,0.1)',
                    color: bibleTestamentTab === t ? '#fff' : 'var(--text-primary)',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  {t === 'all' ? 'Todos' : t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="bible-modal-books" style={{ maxHeight: '60vh', overflow: 'auto' }}>
            {filteredBooks.map(b => {
              const prog = calcBookProgress(b.livro_abrev, b.chapters || 50)
              return (
                <button
                  key={b.livro_abrev}
                  onClick={() => {
                    setBibleSelectedBook(b)
                    setBibleSelectedChapter(1)
                    setBibleViewMode('reading')
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.1)',
                    textAlign: 'left',
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem'
                  }}
                >
                  <div style={{ fontSize: '1.2rem' }}>{isOT ? '📜' : '📖'}</div>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontWeight: '700' }}>{b.livro_nome}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {b.chapters || 50} capítulos • {prog.percent}% lido
                    </div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--orange)', fontWeight: '700' }}>
                    {prog.percent}%
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )
    }

  // Bible select chapter modal
  if (isSelectChapter) {
    const totalChapters = bibleChaptersCount
    const chapters = Array.from({ length: totalChapters }, (_, i) => i + 1)
    return (
      <div className="bible-modal-overlay" onClick={() => setBibleViewMode('reading')}>
        <div className="bible-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
          <div className="bible-modal-header">
            <h3>{bibleSelectedBook.livro_nome}</h3>
            <input
              type="text"
              placeholder="Buscar capítulo..."
              value={bibleSearchQuery}
              onChange={e => setBibleSearchQuery(e.target.value)}
              style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(249,115,22,0.3)', background: 'rgba(0,0,0,0.1)', color: 'var(--text-primary)', width: '100%' }}
            />
          </div>
          <div className="bible-modal-chapters" style={{ maxHeight: '60vh', overflow: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '8px', padding: '16px' }}>
            {chapters.filter(c => !bibleSearchQuery || String(c).includes(bibleSearchQuery)).map(c => {
              const read = isChapterRead(bibleSelectedBook.livro_abrev, c)
              return (
                <button
                  key={c}
                  onClick={() => {
                    setBibleSelectedChapter(c)
                    setBibleViewMode('reading')
                  }}
                  style={{
                    aspectRatio: '1',
                    borderRadius: '12px',
                    border: read ? '2px solid var(--orange)' : '1px solid rgba(148,163,184,0.2)',
                    background: read ? 'rgba(249,115,22,0.15)' : 'rgba(0,0,0,0.05)',
                    color: read ? 'var(--orange)' : 'var(--text-primary)',
                    fontWeight: read ? '800' : '600',
                    fontSize: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {c}
                  {read && <span style={{ position: 'absolute', top: '2px', right: '2px', fontSize: '0.6rem' }}>✓</span>}
                </button>
              )
            })}
          </div>
        </div>
      )
    }

  // ============================================================
  // MAIN READING VIEW
  // ============================================================
  const currentVerses = bibleVerses || []
  const currentVerse = bibleSelectedVerse ? currentVerses.find(v => v.versiculo === bibleSelectedVerse?.versiculo) : null
  const verseToShow = bibleSelectedVerse || (currentVerses[0] ? { ...currentVerses[0], versiculo: currentVerses[0].versiculo } : null)

  return (
    <div className="bible-page">
      {/* Bible Header with book selector */}
      <div className="bible-header" style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--bg-app)', borderBottom: '1px solid var(--slate-border)', padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="bible-select-btn" onClick={() => setBibleViewMode(bibleViewMode === 'select-book' ? 'reading' : 'select-book')} style={{
              border: '1px solid rgba(249, 115, 22, 0.35)',
              background: 'rgba(249, 115, 22, 0.12)',
              padding: '6px 14px',
              borderRadius: '999px',
              fontSize: '0.95rem',
              fontWeight: '700',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              <span>{bibleSelectedBook.livro_nome} {bibleSelectedChapter}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <button onClick={() => setBibleViewMode(bibleViewMode === 'select-chapter' ? 'reading' : 'select-chapter')} style={{
              border: '1px solid rgba(249, 115, 22, 0.35)',
              background: 'rgba(249, 115, 22, 0.12)',
              padding: '6px 14px',
              borderRadius: '999px',
              fontSize: '0.95rem',
              fontWeight: '700',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              Capítulo {bibleSelectedChapter}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button onClick={() => setBibleShowAudioPlayer(!bibleShowAudioPlayer)} style={{
              background: bibleShowAudioPlayer ? 'var(--orange-light)' : 'transparent',
              border: bibleShowAudioPlayer ? '1px solid var(--orange)' : 'none',
              fontSize: '1.1rem',
              color: bibleShowAudioPlayer ? 'var(--orange)' : 'var(--text-primary)',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }} title="Ouvir Áudio do Capítulo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13"/>
                <circle cx="6" cy="18" r="3"/>
                <circle cx="18" cy="16" r="3"/>
              </svg>
            </button>
            <button onClick={() => setBibleShowVersePicker(!bibleShowVersePicker)} style={{
              background: bibleShowVersePicker ? 'var(--orange-light)' : 'transparent',
              border: bibleShowVersePicker ? '1px solid var(--orange)' : 'none',
              fontSize: '1.1rem',
              color: bibleShowVersePicker ? 'var(--orange)' : 'var(--text-primary)',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }} title="Escolher Versículo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
            </button>
            <button onClick={() => { if (bibleSelectedChapter > 1) setBibleSelectedChapter(c => c - 1) }} disabled={bibleSelectedChapter <= 1} style={{ padding: '8px 12px', borderRadius: '999px', background: 'rgba(15,23,42,0.58)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.28)', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: bibleSelectedChapter <= 1 ? 'not-allowed' : 'pointer', opacity: bibleSelectedChapter <= 1 ? 0.45 : 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <span style={{ padding: '0 8px', fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)' }}>Cap. {bibleSelectedChapter}</span>
            <button onClick={() => { if (bibleSelectedChapter < bibleChaptersCount) setBibleSelectedChapter(c => c + 1) }} disabled={bibleSelectedChapter >= bibleChaptersCount} style={{ padding: '8px 12px', borderRadius: '999px', background: 'rgba(15,23,42,0.58)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.28)', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: bibleSelectedChapter >= bibleChaptersCount ? 'not-allowed' : 'pointer', opacity: bibleSelectedChapter >= bibleChaptersCount ? 0.45 : 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6"/></svg>
            </button>
          </div>
        </div>

      {/* Audio Player */}
      {bibleShowAudioPlayer && bibleAudioUrl && (
        <div style={{ 
          position: 'sticky', 
          bottom: 0, 
          zIndex: 50, 
          background: 'var(--bg-app)', 
          borderTop: '1px solid var(--slate-border)', 
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          paddingBottom: 'max(12px, env(safe-area-inset-bottom))'
        }}>
          <audio
            ref={bibleAudioRef}
            src={bibleAudioUrl}
            onTimeUpdate={e => setBibleAudioCurrentTime(e.target.currentTime)}
            onLoadedMetadata={e => setBibleAudioDuration(e.target.duration)}
            onEnded={() => {
              setBibleAudioPlaying(false)
              if (bibleAutoAdvance && bibleSelectedChapter < bibleChaptersCount) {
                setBibleSelectedChapter(c => c + 1)
              }
            }}
            onError={() => {
              console.warn('Erro ao carregar áudio, tentando fallback...')
            }}
          />
          <button onClick={() => setBibleAudioPlaying(!bibleAudioPlaying)} style={{ width: '44px', height: '44px', borderRadius: '50%', border: 'none', background: 'var(--orange)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} aria-label={bibleAudioPlaying ? 'Pausar' : 'Ouvir'}>
            {bibleAudioPlaying ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            )}
          </button>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span>{bibleSelectedBook?.livro_nome} {bibleSelectedChapter}</span>
              <span style={{ width: '1px', height: '12px', background: 'rgba(148,163,184,0.3)' }} />
              <span>{bibleAudioPlaying ? 'Ouvindo' : 'Pausado'}</span>
            </div>
            <div style={{ height: '4px', background: 'rgba(148,163,184,0.2)', borderRadius: '2px', overflow: 'hidden', flex: 1 }}>
              <div style={{ height: '100%', width: `${bibleAudioDuration > 0 ? (bibleAudioCurrentTime / bibleAudioDuration) * 100 : 0}%`, background: 'var(--orange)', borderRadius: '2px', transition: 'width 0.1s linear' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
              <span>{Math.floor(bibleAudioCurrentTime / 60)}:{String(Math.floor(bibleAudioCurrentTime % 60)).padStart(2, '0')}</span>
              <span>{Math.floor(bibleAudioDuration / 60)}:{String(Math.floor(bibleAudioDuration % 60)).padStart(2, '0')}</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <select
              value={bibleAudioSpeed}
              onChange={e => setBibleAudioSpeed(parseFloat(e.target.value))}
              style={{ padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(249,115,22,0.3)', background: 'rgba(249,115,22,0.1)', color: 'var(--text-primary)', fontSize: '0.8rem', cursor: 'pointer' }}
            >
              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1.0}>1x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2.0}>2x</option>
            </select>
            <button onClick={() => setBibleShowSleepMenu(!bibleShowSleepMenu)} style={{ padding: '8px', borderRadius: '50%', border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a6 6 0 0 0 0 12"/><path d="M12 4a8 8 0 0 1 0 16"/><path d="M6 12a6 6 0 0 1 12 0"/></svg>
            </button>
          </div>
        </div>
      )}

      {/* Bible Verses */}
      <div className="bible-verses" style={{ padding: '16px', paddingBottom: '100px' }}>
        {bibleVerses.map(v => {
          const key = `${bibleSelectedBook.livro_abrev}-${bibleSelectedChapter}-${v.versiculo}`
          const isHighlighted = bibleVerseHighlights[key]
          const comment = bibleComments[key]
          const isSelected = bibleSelectedVerse?.versiculo === v.versiculo

          return (
            <div
              key={v.versiculo}
              onClick={() => {
                setBibleSelectedVerse(v)
                setBibleShowVersePicker(false)
              }}
              style={{
                padding: isSelected ? '16px' : '12px 16px',
                marginBottom: '8px',
                borderRadius: '12px',
                background: isSelected ? 'rgba(249,115,22,0.1)' : (isHighlighted ? 'rgba(255,255,0,0.15)' : 'transparent'),
                border: isSelected ? '1px solid var(--orange)' : (isHighlighted ? '1px solid rgba(255,255,0,0.3)' : '1px solid transparent'),
                borderLeft: isSelected ? '4px solid var(--orange)' : (isHighlighted ? '4px solid #FFD700' : 'none'),
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ fontWeight: '800', color: 'var(--orange)', fontSize: '1.1rem', minWidth: '36px', textAlign: 'right', flexShrink: 0 }}>
                  {v.versiculo}
                </span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, lineHeight: '1.7', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                    {v.texto}
                  </p>
                  {comment && (
                    <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(249,115,22,0.1)', borderRadius: '8px', borderLeft: '3px solid var(--orange)', fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                      {comment}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Verse Picker */}
      {bibleShowVersePicker && bibleVerses.length > 0 && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100, background: 'var(--bg-app)', borderTop: '1px solid var(--slate-border)', borderRadius: '16px 16px 0 0', padding: '16px', maxHeight: '60vh', overflow: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Ir para o versículo ({bibleVerses.length})</h3>
            <button onClick={() => setBibleShowVersePicker(false)} style={{ padding: '8px', borderRadius: '50%', border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {bibleVerses.map(v => (
              <button
                key={v.versiculo}
                onClick={() => {
                  setBibleSelectedVerse(v)
                  setBibleShowVersePicker(false)
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '999px',
                  border: bibleSelectedVerse?.versiculo === v.versiculo ? '2px solid var(--orange)' : '1px solid rgba(148,163,184,0.2)',
                  background: bibleSelectedVerse?.versiculo === v.versiculo ? 'rgba(249,115,22,0.15)' : 'rgba(0,0,0,0.05)',
                  color: bibleSelectedVerse?.versiculo === v.versiculo ? 'var(--orange)' : 'var(--text-primary)',
                  fontWeight: bibleSelectedVerse?.versiculo === v.versiculo ? '700' : '500',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                {v.versiculo}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Verse Detail Modal */}
      {bibleSelectedVerse && (
        <div className="verse-modal-overlay" onClick={() => setBibleSelectedVerse(null)}>
          <div className="verse-modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
                {bibleSelectedBook.livro_nome} {bibleSelectedChapter}:{bibleSelectedVerse.versiculo}
              </h3>
              <button onClick={() => setBibleSelectedVerse(null)} style={{ padding: '8px', borderRadius: '50%', border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <p style={{ margin: '0 0 16px', lineHeight: '1.7', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              {bibleSelectedVerse.texto}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                onClick={() => toggleBibleHighlight(bibleSelectedBook.livro_abrev, bibleSelectedChapter, bibleSelectedVerse.versiculo)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  border: bibleVerseHighlights[`${bibleSelectedBook.livro_abrev}-${bibleSelectedChapter}-${bibleSelectedVerse.versiculo}`] ? '2px solid #FFD700' : '1px solid rgba(148,163,184,0.2)',
                  background: bibleVerseHighlights[`${bibleSelectedBook.livro_abrev}-${bibleSelectedChapter}-${bibleSelectedVerse.versiculo}`] ? 'rgba(255,215,0,0.15)' : 'rgba(0,0,0,0.05)',
                  color: bibleVerseHighlights[`${bibleSelectedBook.livro_abrev}-${bibleSelectedChapter}-${bibleSelectedVerse.versiculo}`] ? '#FFD700' : 'var(--text-primary)',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {bibleVerseHighlights[`${bibleSelectedBook.livro_abrev}-${bibleSelectedChapter}-${bibleSelectedVerse.versiculo}`] ? '✦ Destaque Ativo' : '✦ Marcar Destaque'}
              </button>
              <button
                onClick={() => {
                  const comment = prompt('Seu comentário:', bibleComments[`${bibleSelectedBook.livro_abrev}-${bibleSelectedChapter}-${bibleSelectedVerse.versiculo}`] || '')
                  if (comment !== null) {
                    addBibleComment(bibleSelectedBook.livro_abrev, bibleSelectedChapter, bibleSelectedVerse.versiculo, comment)
                  }
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(249,115,22,0.3)',
                  background: 'rgba(249,115,22,0.1)',
                  color: 'var(--orange)',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {bibleComments[`${bibleSelectedBook.livro_abrev}-${bibleSelectedChapter}-${bibleSelectedVerse.versiculo}`] ? '✎ Editar Nota' : '✎ Adicionar Nota'}
              </button>
              <button
                onClick={() => {
                  const text = `"${bibleSelectedVerse.texto}" - ${bibleSelectedBook.livro_nome} ${bibleSelectedChapter}:${bibleSelectedVerse.versiculo}`
                  navigator.clipboard.writeText(text)
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(148,163,184,0.2)',
                  background: 'rgba(0,0,0,0.05)',
                  color: 'var(--text-primary)',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                📋 Copiar
              </button>
              <button
                onClick={() => {
                  const text = `"${bibleSelectedVerse.texto}" - ${bibleSelectedBook.livro_nome} ${bibleSelectedChapter}:${bibleSelectedVerse.versiculo}`
                  if (navigator.share) {
                    navigator.share({ title: 'Versículo', text })
                  } else {
                    navigator.clipboard.writeText(text)
                  }
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(148,163,184,0.2)',
                  background: 'rgba(0,0,0,0.05)',
                  color: 'var(--text-primary)',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                📤 Compartilhar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}