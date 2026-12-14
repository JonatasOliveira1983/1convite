import { useState, useEffect, useCallback } from 'react'
import { getDefaultAvatar } from '../utils/defaultAvatars'

const ADMIN_EMAIL = 'jonatasprojetos2013@gmail.com'
const API_BASE = '/api/v1'

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [isVip, setIsVip] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [userEntitlements, setUserEntitlements] = useState([])
  const [userVipExpiry, setUserVipExpiry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileName, setProfileName] = useState(() => localStorage.getItem('1convite_user_name') || 'Membro Convidado')
  const [profileEmail, setProfileEmail] = useState(() => localStorage.getItem('1convite_user_email') || 'membro@1convite.com')
  const [userGender, setUserGender] = useState(() => localStorage.getItem('1convite_user_gender') || 'homem')
  const [isCustomAvatar, setIsCustomAvatar] = useState(() => localStorage.getItem('1convite_custom_avatar_uploaded') === 'true')
  const [profileAvatar, setProfileAvatar] = useState(() => {
    const custom = localStorage.getItem('1convite_custom_avatar')
    if (custom) return custom
    const gender = localStorage.getItem('1convite_user_gender') || 'homem'
    return getDefaultAvatar(gender)
  })

  const checkAuth = useCallback(async () => {
    try {
      const loggedIn = localStorage.getItem('1convite_logged_in') === 'true'
      const premium = localStorage.getItem('1convite-premium') === 'true'
      const expiry = localStorage.getItem('1convite_premium_expiry')
      const email = localStorage.getItem('1convite_user_email')?.toLowerCase() || ''
      const entitlements = JSON.parse(localStorage.getItem('1convite_entitlements') || '[]')
      const isAdminUser = localStorage.getItem('1convite_is_admin') === 'true' || email === ADMIN_EMAIL
      const name = localStorage.getItem('1convite_user_name') || email.split('@')[0]
      const gender = localStorage.getItem('1convite_user_gender') || 'homem'
      const avatar = localStorage.getItem('1convite_custom_avatar') || localStorage.getItem('1convite_user_avatar') || getDefaultAvatar(gender)

      setIsLoggedIn(loggedIn)
      setIsVip(premium && (!expiry || parseInt(expiry) > Date.now()))
      setIsAdmin(isAdminUser)
      setUserEntitlements(Array.isArray(entitlements) ? entitlements : [])
      setUserVipExpiry(expiry ? parseInt(expiry) : null)
      setProfileName(name)
      setProfileEmail(email)
      setProfileAvatar(avatar)
      
      if (loggedIn) {
        setUser({
          email,
          name,
          isVip: premium,
          isAdmin: isAdminUser,
          avatar,
          entitlements: Array.isArray(entitlements) ? entitlements : [],
          expiryTimestamp: expiry ? parseInt(expiry) : null,
        })
      } else {
        setUser(null)
      }
    } catch (e) {
      console.warn('Auth check failed:', e)
      setIsLoggedIn(false)
      setIsVip(false)
      setIsAdmin(false)
      setUserEntitlements([])
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkAuth()
    
    // Listen for storage changes (other tabs)
    const handleStorage = () => checkAuth()
    window.addEventListener('storage', handleStorage)
    
    // Listen for custom auth events
    const handleAuthChange = () => checkAuth()
    window.addEventListener('1convite-auth-change', handleAuthChange)
    
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('1convite-auth-change', handleAuthChange)
    }
  }, [checkAuth])

  const login = useCallback(async (userData, remember = true) => {
    if (remember) {
      localStorage.setItem('1convite_logged_in', 'true')
      localStorage.setItem('1convite_user_email', userData.email)
      localStorage.setItem('1convite-premium', userData.isVip ? 'true' : 'false')
      localStorage.setItem('1convite_user_name', userData.name)
      if (userData.expiryTimestamp) {
        localStorage.setItem('1convite_premium_expiry', String(userData.expiryTimestamp))
      }
      if (userData.entitlements) {
        localStorage.setItem('1convite_entitlements', JSON.stringify(userData.entitlements))
      }
      if (userData.isAdmin) {
        localStorage.setItem('1convite_is_admin', 'true')
      }
      if (userData.avatar) {
        localStorage.setItem('1convite_user_avatar', userData.avatar)
      }
    }
    checkAuth()
    window.dispatchEvent(new CustomEvent('1convite-auth-change'))
    return { success: true }
  }, [checkAuth])

  const googleLogin = useCallback(async (googleUser) => {
    try {
      const res = await fetch(`${API_BASE}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(googleUser)
      })
      if (res.ok) {
        const data = await res.json()
        const userData = data.user
        await login({
          email: userData.email,
          name: userData.nome,
          isVip: userData.isVip,
          expiryTimestamp: userData.expiryTimestamp,
          entitlements: userData.entitlements,
          isAdmin: userData.isAdmin,
          avatar: userData.avatar,
        })
        setProfileName(userData.nome)
        setProfileEmail(userData.email)
        setProfileAvatar(userData.avatar)
        return { success: true }
      }
      return { success: false, message: 'Falha no login com Google' }
    } catch (err) {
      console.error('Erro de rede ao logar com o Google:', err)
      return { success: false, message: err.message }
    }
  }, [login])

  const guestLogin = useCallback(async () => {
    const guestUser = {
      nome: "Convidado Visitante",
      email: "visitante@1convite.com",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Visitante"
    }
    return googleLogin(guestUser)
  }, [googleLogin])

  const logout = useCallback(() => {
    if (!window.confirm('Deseja realmente sair da conta e voltar para a tela de login?')) return
    try {
      localStorage.removeItem('1convite_logged_in')
      localStorage.removeItem('1convite_guest_mode')
      localStorage.removeItem('1convite_user_auth')
      localStorage.removeItem('1convite_active_tab')
      localStorage.removeItem('1convite_admin_session')
      localStorage.removeItem('1convite_custom_avatar')
      localStorage.removeItem('1convite_custom_avatar_uploaded')
      localStorage.removeItem('1convite_entitlements')
      localStorage.removeItem('1convite_user_gender')
      localStorage.removeItem('1convite_user_name')
      localStorage.removeItem('1convite_user_email')
      localStorage.removeItem('1convite_user_uuid')
      localStorage.removeItem('1convite_is_admin')
      localStorage.removeItem('1convite_user_avatar')
      localStorage.removeItem('1convite-premium')
      localStorage.removeItem('1convite_premium_expiry')
    } catch (e) {
      console.warn(e)
    }
    checkAuth()
    window.dispatchEvent(new CustomEvent('1convite-auth-change'))
  }, [checkAuth])

  const hasModuleAccess = useCallback((entKey) => {
    if (!entKey) return true
    if (isAdmin) return true
    try {
      if (localStorage.getItem('1convite_is_admin') === 'true') return true
      const em = (localStorage.getItem('1convite_user_email') || '').toLowerCase()
      if (em.includes('spcompensa') || em.includes('jonatas')) return true
    } catch {}
    return userEntitlements.includes(entKey)
  }, [isAdmin, userEntitlements])

  return {
    isLoggedIn,
    setIsLoggedIn,
    user,
    setUser,
    isVip,
    isAdmin,
    setIsAdmin,
    userEntitlements,
    setUserEntitlements,
    userVipExpiry,
    loading,
    profileName,
    setProfileName,
    profileEmail,
    setProfileEmail,
    profileAvatar,
    setProfileAvatar,
    userGender,
    setUserGender,
    isCustomAvatar,
    setIsCustomAvatar,
    login,
    googleLogin,
    guestLogin,
    logout,
    hasModuleAccess,
    refreshAuth: checkAuth,
  }
}

export default useAuth