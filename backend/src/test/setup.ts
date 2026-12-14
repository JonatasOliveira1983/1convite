import { vi } from 'vitest'

// Mock environment variables for tests
process.env.TURSO_DATABASE_URL = 'libsql://test-local.db'
process.env.TURSO_AUTH_TOKEN = 'test-token'
process.env.ASAAS_API_KEY = 'test-asaas-key'
process.env.ASAAS_WEBHOOK_TOKEN = 'test-webhook-token'
process.env.RESEND_API_KEY = 're_test-key'
process.env.RESEND_FROM = '1Convite <test@1convite.com.br>'
process.env.FRONTEND_URL = 'http://localhost:5173'
process.env.PUBLIC_SITE_URL = 'https://1convite.com.br'
process.env.ASAAS_SANDBOX = 'true'
process.env.OPENAI_API_KEY = 'test-openai-key'
process.env.JWT_SECRET = 'test-jwt-secret'
process.env.NODE_ENV = 'test'

// Mock console methods to reduce noise in tests
const originalWarn = console.warn
const originalError = console.error

beforeAll(() => {
  console.warn = vi.fn()
  console.error = vi.fn()
})

afterAll(() => {
  console.warn = originalWarn
  console.error = originalError
})

// Global test utilities
global.testUtils = {
  createMockUser: (overrides = {}) => ({
    id: 'usr_test_123',
    name: 'Test User',
    contact: 'test@1convite.com',
    type: 'vip',
    plan: 'Plano Anual VIP',
    vip_code: 'TEST123',
    expiry_timestamp: String(Date.now() + 365 * 24 * 60 * 60 * 1000),
    entitlements_json: JSON.stringify(['ebooks', 'pregador', 'mulher_virtuosa']),
    blocked: 0,
    created_at: new Date().toISOString(),
    last_login: new Date().toISOString(),
    access_count: 1,
    ...overrides,
  }),

  createMockVoucher: (overrides = {}) => ({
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
  }),

  createMockPayment: (overrides = {}) => ({
    payment_id: 'pay_test_123',
    order_id: 'ord_test_123',
    plan_id: 'anual',
    customer_name: 'Test User',
    customer_email: 'test@1convite.com',
    customer_cpf: null,
    customer_phone: null,
    asaas_customer_id: 'cus_test_123',
    billing_type: 'PIX',
    value_cents: 19700,
    status: 'CONFIRMED',
    invoice_url: 'https://asaas.com/invoice/test',
    vouchers_json: JSON.stringify(['TEST123']),
    email_sent: 1,
    email_error: null,
    paid_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    quantity: 1,
    entitlements_json: JSON.stringify(['ebooks']),
    funnel_stage: 'principal',
    ...overrides,
  }),
}