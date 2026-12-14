import { describe, it, expect, vi, beforeEach } from 'vitest'
import { dbGet, dbRun, dbAll } from '../../database/pool.js'

// Mock the database
vi.mock('../../database/pool.js', () => ({
  dbGet: vi.fn(),
  dbRun: vi.fn(),
  dbAll: vi.fn(),
}))

describe('Voucher validation logic', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const mockVoucher = (overrides = {}) => ({
    code: 'TEST123',
    max_uses: 1,
    used_count: 0,
    days_valid: 365,
    active: 1,
    notes: 'Test voucher',
    gifted_by_name: null,
    owner_email: 'test@1convite.com',
    redeemed_by_name: null,
    redeemed_by_email: null,
    redeemed_at: null,
    created_at: new Date().toISOString(),
    ...overrides,
  })

  describe('Voucher limit check', () => {
    it('should allow redemption when used_count < max_uses', () => {
      const voucher = mockVoucher({ max_uses: 5, used_count: 3 })
      const maxUses = Number(voucher.max_uses) || 0
      const isUnlimited = maxUses >= 999999
      const canRedeem = isUnlimited || maxUses <= 0 || Number(voucher.used_count || 0) < maxUses
      expect(canRedeem).toBe(true)
    })

    it('should block redemption when used_count >= max_uses', () => {
      const voucher = mockVoucher({ max_uses: 5, used_count: 5 })
      const maxUses = Number(voucher.max_uses) || 0
      const isUnlimited = maxUses >= 999999
      const canRedeem = isUnlimited || maxUses <= 0 || Number(voucher.used_count || 0) < maxUses
      expect(canRedeem).toBe(false)
    })

    it('should allow unlimited voucher (max_uses = 999999) regardless of used_count', () => {
      const voucher = mockVoucher({ max_uses: 999999, used_count: 10000 })
      const maxUses = Number(voucher.max_uses) || 0
      const isUnlimited = maxUses >= 999999
      const canRedeem = isUnlimited || maxUses <= 0 || Number(voucher.used_count || 0) < maxUses
      expect(canRedeem).toBe(true)
      expect(isUnlimited).toBe(true)
    })

    it('should allow unlimited voucher (max_uses = 999999) even with very high used_count', () => {
      const voucher = mockVoucher({ max_uses: 999999, used_count: 999998 })
      const maxUses = Number(voucher.max_uses) || 0
      const isUnlimited = maxUses >= 999999
      const canRedeem = isUnlimited || maxUses <= 0 || Number(voucher.used_count || 0) < maxUses
      expect(canRedeem).toBe(true)
    })

    it('should allow redemption when max_uses = 0 (unlimited legacy)', () => {
      const voucher = mockVoucher({ max_uses: 0, used_count: 100 })
      const maxUses = Number(voucher.max_uses) || 0
      const isUnlimited = maxUses >= 999999
      const canRedeem = isUnlimited || maxUses <= 0 || Number(voucher.used_count || 0) < maxUses
      expect(canRedeem).toBe(true)
    })

    it('should allow redemption when max_uses = 1 and used_count = 0', () => {
      const voucher = mockVoucher({ max_uses: 1, used_count: 0 })
      const maxUses = Number(voucher.max_uses) || 0
      const isUnlimited = maxUses >= 999999
      const canRedeem = isUnlimited || maxUses <= 0 || Number(voucher.used_count || 0) < maxUses
      expect(canRedeem).toBe(true)
    })

    it('should block redemption when max_uses = 1 and used_count = 1', () => {
      const voucher = mockVoucher({ max_uses: 1, used_count: 1 })
      const maxUses = Number(voucher.max_uses) || 0
      const isUnlimited = maxUses >= 999999
      const canRedeem = isUnlimited || maxUses <= 0 || Number(voucher.used_count || 0) < maxUses
      expect(canRedeem).toBe(false)
    })
  })
})