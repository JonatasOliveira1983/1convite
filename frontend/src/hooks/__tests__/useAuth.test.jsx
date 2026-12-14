import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAuth } from '../useAuth'

// Mock fetch globally
global.fetch = vi.fn()

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('should return initial state', () => {
    const { result } = renderHook(() => useAuth())
    
    expect(result.current.isLoggedIn).toBe(false)
    expect(result.current.user).toBeNull()
    expect(result.current.isVip).toBe(false)
    expect(result.current.isAdmin).toBe(false)
  })

  it('should detect VIP user from localStorage', () => {
    localStorage.setItem('1convite_logged_in', 'true')
    localStorage.setItem('1convite-premium', 'true')
    localStorage.setItem('1convite_user_email', 'vip@test.com')
    localStorage.setItem('1convite_entitlements', '["ebooks","pregador"]')

    const { result } = renderHook(() => useAuth())
    
    expect(result.current.isLoggedIn).toBe(true)
    expect(result.current.isVip).toBe(true)
    expect(result.current.userEntitlements).toContain('ebooks')
  })

  it('should detect admin user', () => {
    localStorage.setItem('1convite_logged_in', 'true')
    localStorage.setItem('1convite_is_admin', 'true')
    localStorage.setItem('1convite_user_email', 'jonatasprojetos2013@gmail.com')

    const { result } = renderHook(() => useAuth())
    
    expect(result.current.isAdmin).toBe(true)
  })

  it('hasModuleAccess should check entitlements', () => {
    localStorage.setItem('1convite_logged_in', 'true')
    localStorage.setItem('1convite-premium', 'true')
    localStorage.setItem('1convite_entitlements', '["ebooks","pregador"]')

    const { result } = renderHook(() => useAuth())
    
    expect(result.current.hasModuleAccess('ebooks')).toBe(true)
    expect(result.current.hasModuleAccess('pregador')).toBe(true)
    expect(result.current.hasModuleAccess('mulher_virtuosa')).toBe(false)
    expect(result.current.hasModuleAccess('')).toBe(true)
  })
})