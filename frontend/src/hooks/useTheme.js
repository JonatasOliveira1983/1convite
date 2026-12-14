import { useState, useEffect, useCallback } from 'react'

const themeColors = {
  'theme-orange': {
    primary: '#F97316',
    dark: '#EA580C',
    light: '#FFF7ED',
    mid: '#FFEDD5',
    glow: 'rgba(249, 115, 22, 0.20)',
    grad: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    shadow: '0 8px 24px rgba(249, 115, 22, 0.15)'
  },
  'theme-blue': {
    primary: '#3B82F6',
    dark: '#2563EB',
    light: '#EFF6FF',
    mid: '#DBEAFE',
    glow: 'rgba(59, 130, 246, 0.20)',
    grad: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    shadow: '0 8px 24px rgba(59, 130, 246, 0.15)'
  },
  'theme-green': {
    primary: '#10B981',
    dark: '#059669',
    light: '#ECFDF5',
    mid: '#D1FAE5',
    glow: 'rgba(16, 185, 129, 0.20)',
    grad: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    shadow: '0 8px 24px rgba(16, 185, 129, 0.15)'
  },
  'theme-purple': {
    primary: '#8B5CF6',
    dark: '#7C3AED',
    light: '#F5F3FF',
    mid: '#EDE9FE',
    glow: 'rgba(139, 92, 246, 0.20)',
    grad: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    shadow: '0 8px 24px rgba(139, 92, 246, 0.15)'
  },
  'theme-sepia': {
    primary: '#D97706',
    dark: '#B45309',
    light: '#FFFBEB',
    mid: '#FEF3C7',
    glow: 'rgba(217, 119, 6, 0.20)',
    grad: 'linear-gradient(135deg, #D97706 0%, #B45309 100%)',
    shadow: '0 8px 24px rgba(217, 119, 6, 0.15)'
  }
}

const THEME_CLASSES = ['theme-orange', 'theme-blue', 'theme-green', 'theme-purple', 'theme-sepia']

export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('app-theme') || 'theme-green')
  const [fontSizeScale, setFontSizeScale] = useState(() => parseInt(localStorage.getItem('app-font-size') || '16'))
  const [enableCustomFontSize, setEnableCustomFontSize] = useState(() => localStorage.getItem('app-enable-font-size') === 'true')
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false
    const saved = localStorage.getItem('1convite_dark_mode')
    if (saved !== null) return saved === 'true'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  // Apply theme to document
  useEffect(() => {
    THEME_CLASSES.forEach(c => {
      document.body.classList.remove(c)
      document.documentElement.classList.remove(c)
    })
    document.body.classList.add(theme)
    document.documentElement.classList.add(theme)
    localStorage.setItem('app-theme', theme)

    const cfg = themeColors[theme] || themeColors['theme-green']
    const r = document.documentElement
    r.style.setProperty('--orange', cfg.primary)
    r.style.setProperty('--orange-dark', cfg.dark)
    r.style.setProperty('--orange-light', cfg.light)
    r.style.setProperty('--orange-mid', cfg.mid)
    r.style.setProperty('--orange-glow', cfg.glow)
    r.style.setProperty('--grad-orange', cfg.grad)
    r.style.setProperty('--shadow-orange', cfg.shadow)
    r.style.setProperty('--primary-color', cfg.primary)
  }, [theme])

  // Apply font size
  useEffect(() => {
    const scale = enableCustomFontSize ? fontSizeScale : 16
    document.documentElement.style.fontSize = `${scale}px`
    document.documentElement.style.setProperty('--app-base-font', `${scale}px`)
    document.documentElement.style.setProperty('--reading-font-size', `${scale * 1.05}px`)
    document.documentElement.style.setProperty('--verse-font-size', `${scale * 1.05}px`)
    localStorage.setItem('app-font-size', fontSizeScale)
    localStorage.setItem('app-enable-font-size', enableCustomFontSize)
  }, [enableCustomFontSize, fontSizeScale])

  // Apply dark mode
  useEffect(() => {
    localStorage.setItem('1convite_dark_mode', darkMode)
    if (darkMode) {
      document.documentElement.classList.add('dark-mode')
      document.body.classList.add('dark-mode')
    } else {
      document.documentElement.classList.remove('dark-mode')
      document.body.classList.remove('dark-mode')
    }
  }, [darkMode])

  const toggleTheme = useCallback((newTheme) => {
    if (themeColors[newTheme]) {
      setTheme(newTheme)
    }
  }, [])

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => !prev)
  }, [])

  const setFontSize = useCallback((size) => {
    setFontSizeScale(Math.max(12, Math.min(24, size)))
  }, [])

  const toggleCustomFontSize = useCallback(() => {
    setEnableCustomFontSize(prev => !prev)
  }, [])

  // Get current theme config for components that need it
  const currentConfig = themeColors[theme] || themeColors['theme-green']

  return {
    theme,
    setTheme: toggleTheme,
    fontSizeScale,
    setFontSizeScale,
    setFontSize,
    enableCustomFontSize,
    setEnableCustomFontSize,
    toggleCustomFontSize,
    darkMode,
    toggleDarkMode,
    setDarkMode,
    currentConfig,
    themeColors,
  }
}

export default useTheme