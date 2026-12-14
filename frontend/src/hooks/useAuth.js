import { useState, useEffect, useCallback } from 'react'

const ADMIN_EMAIL = 'jonatasprojetos2013@gmail.com'

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [isVip, setIsVip] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [userEntitlements, setUserEntitlements] = useState([])
  const [userVipExpiry, setUserVipExpiry] = useState(null)
  const [loading, setLoading] = useState(true)

  const checkAuth = useCallback(() => {
    try {
      const loggedIn = localStorage.getItem('1convite_logged_in') === 'true'
      const premium = localStorage.getItem('1convite-premium') === 'true'
      const expiry = localStorage.getItem('1convite_premium_expiry')
      const email = localStorage.getItem('1convite_user_email')?.toLowerCase() || ''
      const entitlements = JSON.parse(localStorage.getItem('1convite_entitlements') || '[]')
      const isAdminUser = localStorage.getItem('1convite_is_admin') === 'true' || email === ADMIN_EMAIL

      setIsLoggedIn(loggedIn)
      setIsVip(premium && (!expiry || parseInt(expiry) > Date.now()))
      setIsAdmin(isAdminUser)
      setUserEntitlements(Array.isArray(entitlements) ? entitlements : [])
      setUserVipExpiry(expiry ? parseInt(expiry) : null)
      
      if (loggedIn) {
        setUser({
          email,
          name: email.split('@')[0],
          isVip: premium,
          isAdmin: isAdminUser,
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

  const login = useCallback((userData, remember = true) => {
    if (remember) {
      localStorage.setItem('1convite_logged_in', 'true')
      localStorage.setItem('1convite_user_email', userData.email)
      localStorage.setItem('1convite-premium', userData.isVip ? 'true' : 'false')
      if (userData.expiryTimestamp) {
        localStorage.setItem('1convite_premium_expiry', String(userData.expiryTimestamp))
      }
      if (userData.entitlements) {
        localStorage.setItem('1convite_entitlements', JSON.stringify(userData.entitlements))
      }
      if (userData.isAdmin) {
        localStorage.setItem('1convite_is_admin', 'true')
      }
    }
    checkAuth()
    window.dispatchEvent(new CustomEvent('1convite-auth-change'))
  }, [checkAuth])

  const logout = useCallback(() => {
    localStorage.removeItem('1convite_logged_in')
    localStorage.removeItem('1convite_user_email')
    localStorage.removeItem('1convite-premium')
    localStorage.removeItem('1convite_premium_expiry')
    localStorage.removeItem('1convite_entitlements')
    localStorage.removeItem('1convite_is_admin')
    checkAuth()
    window.dispatchEvent(new CustomEvent('1convite-auth-change'))
  }, [checkAuth])

  const hasModuleAccess = useCallback((entKey) => {
    if (!entKey) return true
    if (isAdmin) return true
    return userEntitlements.includes(entKey)
  }, [isAdmin, userEntitlements])

  return {
    isLoggedIn,
    user,
    isVip,
    isAdmin,
    userEntitlements,
    userVipExpiry,
    loading,
    login,
    logout,
    hasModuleAccess,
    refreshAuth: checkAuth,
  }
}

export default useAuth