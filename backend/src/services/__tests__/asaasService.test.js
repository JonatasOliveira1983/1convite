import { describe, it, expect, vi, beforeEach } from 'vitest'
import { 
  PLANOS_1CONVITE, 
  FUNNEL_OFFERS, 
  PAID_EVENTS, 
  PAID_STATUSES,
  getPlanById,
  getFunnelOfferById,
  isAsaasConfigured,
  isSandboxKey,
  isValidCpfCnpj,
} from '../asaasService.js'

describe('asaasService - utilities', () => {
  describe('getPlanById', () => {
    it('should return plan for valid id', () => {
      const plan = getPlanById('anual')
      expect(plan).toBeDefined()
      expect(plan.id).toBe('anual')
      expect(plan.nome).toBe('Plano Anual VIP — 1Convite')
    })

    it('should return null for invalid id', () => {
      const plan = getPlanById('inexistente')
      expect(plan).toBeNull()
    })

    it('should return mensal for basico alias', () => {
      const plan = getPlanById('basico')
      expect(plan).toBeDefined()
      expect(plan.id).toBe('mensal')
    })
  })

  describe('getFunnelOfferById', () => {
    it('should return offer for valid id', () => {
      const offer = getFunnelOfferById('order_bump_ebooks')
      expect(offer).toBeDefined()
      expect(offer.id).toBe('order_bump_ebooks')
      expect(offer.valorCentavos).toBe(990)
    })

    it('should return null for invalid id', () => {
      const offer = getFunnelOfferById('inexistente')
      expect(offer).toBeNull()
    })
  })

  describe('isAsaasConfigured', () => {
    it('should return true when ASAAS_API_KEY is set', () => {
      process.env.ASAAS_API_KEY = 'test-key'
      expect(isAsaasConfigured()).toBe(true)
    })

    it('should return false when ASAAS_API_KEY is not set', () => {
      delete process.env.ASAAS_API_KEY
      expect(isAsaasConfigured()).toBe(false)
    })
  })

  describe('isSandboxKey', () => {
    it('should return true for sandbox key', () => {
      expect(isSandboxKey('sandbox_test_key')).toBe(true)
      expect(isSandboxKey('$aact_sandbox_123')).toBe(true)
    })

    it('should return false for production key', () => {
      expect(isSandboxKey('$aact_prod_123')).toBe(false)
    })

    it('should return true when token is empty', () => {
      expect(isSandboxKey('')).toBe(true)
      expect(isSandboxKey(null)).toBe(true)
    })
  })

  describe('isValidCpfCnpj', () => {
    it('should validate CPF correctly', () => {
      // CPF válido: 111.444.777-35
      expect(isValidCpfCnpj('11144477735')).toBe(true)
      expect(isValidCpfCnpj('111.444.777-35')).toBe(true)
    })

    it('should reject invalid CPF', () => {
      expect(isValidCpfCnpj('12345678900')).toBe(false)
      expect(isValidCpfCnpj('11111111111')).toBe(false)
    })

    it('should validate CNPJ correctly', () => {
      // CNPJ válido: 11.222.333/0001-81
      expect(isValidCpfCnpj('11222333000181')).toBe(true)
      expect(isValidCpfCnpj('11.222.333/0001-81')).toBe(true)
    })

    it('should reject invalid CNPJ', () => {
      expect(isValidCpfCnpj('12345678000100')).toBe(false)
    })

    it('should reject empty or wrong length', () => {
      expect(isValidCpfCnpj('')).toBe(false)
      expect(isValidCpfCnpj('123')).toBe(false)
    })
  })

  describe('PLANOS_1CONVITE', () => {
    it('should have all required plans', () => {
      expect(PLANOS_1CONVITE.mensal).toBeDefined()
      expect(PLANOS_1CONVITE.anual).toBeDefined()
      expect(PLANOS_1CONVITE.basico).toBeDefined()
      expect(PLANOS_1CONVITE.popular).toBeDefined()
      expect(PLANOS_1CONVITE.avancado).toBeDefined()
    })

    it('should have correct values', () => {
      expect(PLANOS_1CONVITE.mensal.valorCentavos).toBe(990)
      expect(PLANOS_1CONVITE.mensal.conviteDias).toBe(90)
      expect(PLANOS_1CONVITE.anual.valorCentavos).toBe(9700)
      expect(PLANOS_1CONVITE.anual.convites).toBe(3)
      expect(PLANOS_1CONVITE.anual.conviteDias).toBe(180)
      expect(FUNNEL_OFFERS.order_bump_ebooks.valorCentavos).toBe(990)
      expect(FUNNEL_OFFERS.upsell_combo.valorCentavos).toBe(2990)
      expect(FUNNEL_OFFERS.downsell_mulher.valorCentavos).toBe(1790)
      expect(FUNNEL_OFFERS.downsell_pregador.valorCentavos).toBe(1790)
      expect(FUNNEL_OFFERS.convite_extra.valorCentavos).toBe(700)
      expect(FUNNEL_OFFERS.convite_extra.conviteDias).toBe(90)
      expect(FUNNEL_OFFERS.convite_pacote_10.valorCentavos).toBe(6650)
      expect(FUNNEL_OFFERS.convite_pacote_15.valorCentavos).toBe(9450)
      expect(FUNNEL_OFFERS.convite_pacote_20.valorCentavos).toBe(11900)
    })
  })

  describe('FUNNEL_OFFERS', () => {
    it('should have all funnel stages', () => {
      expect(FUNNEL_OFFERS.order_bump_ebooks).toBeDefined()
      expect(FUNNEL_OFFERS.upsell_combo).toBeDefined()
      expect(FUNNEL_OFFERS.downsell_mulher).toBeDefined()
      expect(FUNNEL_OFFERS.downsell_pregador).toBeDefined()
      expect(FUNNEL_OFFERS.convite_extra).toBeDefined()
      expect(FUNNEL_OFFERS.convite_pacote_10).toBeDefined()
      expect(FUNNEL_OFFERS.convite_pacote_15).toBeDefined()
      expect(FUNNEL_OFFERS.convite_pacote_20).toBeDefined()
    })
  })

  describe('PAID_EVENTS and PAID_STATUSES', () => {
    it('should contain expected paid events', () => {
      expect(PAID_EVENTS.has('PAYMENT_CONFIRMED')).toBe(true)
      expect(PAID_EVENTS.has('PAYMENT_RECEIVED')).toBe(true)
      expect(PAID_EVENTS.has('PAYMENT_CREDIT_CARD_CAPTURED')).toBe(true)
    })

    it('should contain expected paid statuses', () => {
      expect(PAID_STATUSES.has('RECEIVED')).toBe(true)
      expect(PAID_STATUSES.has('CONFIRMED')).toBe(true)
      expect(PAID_STATUSES.has('RECEIVED_IN_CASH')).toBe(true)
    })
  })
})