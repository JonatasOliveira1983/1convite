import { describe, it, expect } from 'vitest';
import {
  STANDARD_INVITE_DAYS,
  KIWIFY_PRODUCTS,
  getKiwifyWebhookTokens,
  computeKiwifySignature,
  verifyKiwifySignature,
  resolveKiwifyProduct,
  parseKiwifyUtcTimestampMs,
  parseKiwifyWebhookPayload,
  getSubscriptionInvitesToCredit,
} from '../kiwifyService.js';

describe('kiwifyService', () => {
  const secretToken = 'super_secret_random_token_kiwify_2026_1convite';

  describe('verifyKiwifySignature (HMAC-SHA1 em corpo cru)', () => {
    it('valida assinatura correta calculada sobre Buffer cru', () => {
      const raw = Buffer.from('{"order_id":"ord_123","webhook_event_type":"order_approved"}', 'utf8');
      const sig = computeKiwifySignature(raw, secretToken);
      expect(verifyKiwifySignature(raw, sig, secretToken)).toBe(true);
    });

    it('rejeita se o JSON for re-serializado com espaços/ordem diferente', () => {
      const originalRaw = Buffer.from('{"order_id":"ord_123","webhook_event_type":"order_approved"}', 'utf8');
      const sig = computeKiwifySignature(originalRaw, secretToken);
      const reserialized = Buffer.from('{ "webhook_event_type": "order_approved", "order_id": "ord_123" }', 'utf8');
      expect(verifyKiwifySignature(reserialized, sig, secretToken)).toBe(false);
    });

    it('rejeita token vazio, assinatura ausente ou assinatura inválida', () => {
      const raw = Buffer.from('{"order_id":"ord_123"}', 'utf8');
      const sig = computeKiwifySignature(raw, secretToken);
      expect(verifyKiwifySignature(raw, sig, '')).toBe(false);
      expect(verifyKiwifySignature(raw, '', secretToken)).toBe(false);
      expect(verifyKiwifySignature(raw, 'a'.repeat(40), secretToken)).toBe(false);
      expect(verifyKiwifySignature(raw, 'nao-hex', secretToken)).toBe(false);
    });

    it('aceita múltiplos tokens em KIWIFY_WEBHOOK_TOKENS separados por vírgula', () => {
      const tokens = getKiwifyWebhookTokens({
        KIWIFY_WEBHOOK_TOKENS: 'tok_1, tok_2 , tok_3,tok_4,tok_5,tok_6,tok_7',
      });
      expect(tokens).toHaveLength(7);

      const raw = Buffer.from('{"order_id":"ord_777","webhook_event_type":"order_approved"}', 'utf8');
      const sigToken4 = computeKiwifySignature(raw, 'tok_4');
      const sigToken7 = computeKiwifySignature(raw, 'tok_7');
      const sigOutro = computeKiwifySignature(raw, 'tok_nao_cadastrado');

      expect(verifyKiwifySignature(raw, sigToken4, tokens)).toBe(true);
      expect(verifyKiwifySignature(raw, sigToken7, tokens)).toBe(true);
      expect(verifyKiwifySignature(raw, sigOutro, tokens)).toBe(false);
    });
  });

  describe('resolveKiwifyProduct (mapeamento estrito por ID)', () => {
    const mockEnv = {
      KIWIFY_PRODUCT_MENSAL: 'prod_mensal_01',
      KIWIFY_PLAN_ANUAL: 'plan_anual_01,plan_anual_02',
      KIWIFY_PRODUCT_CONVITE_AVULSO: 'prod_avulso_01',
      KIWIFY_PRODUCT_SEMENTEIRA: 'prod_sem_10',
      KIWIFY_PRODUCT_COLHEITA: 'prod_col_15',
      KIWIFY_PRODUCT_EMBAIXADORES: 'prod_emb_20',
      KIWIFY_PRODUCT_DEVOCIONAL: 'prod_dev_21',
    };

    it('resolve todos os 7 produtos pelos seus IDs', () => {
      expect(resolveKiwifyProduct({ productId: 'prod_mensal_01' }, mockEnv)?.key).toBe('mensal');
      expect(resolveKiwifyProduct({ planId: 'plan_anual_02' }, mockEnv)?.key).toBe('anual');
      expect(resolveKiwifyProduct({ productId: 'prod_avulso_01' }, mockEnv)?.key).toBe('convite_avulso');
      expect(resolveKiwifyProduct({ productId: 'prod_sem_10' }, mockEnv)?.key).toBe('sementeira');
      expect(resolveKiwifyProduct({ productId: 'prod_col_15' }, mockEnv)?.key).toBe('colheita');
      expect(resolveKiwifyProduct({ productId: 'prod_emb_20' }, mockEnv)?.key).toBe('embaixadores');
      expect(resolveKiwifyProduct({ productId: 'prod_dev_21' }, mockEnv)?.key).toBe('devocional');
    });

    it('retorna null para ID desconhecido (nunca infere por preço)', () => {
      expect(resolveKiwifyProduct({ productId: 'prod_desconhecido' }, mockEnv)).toBeNull();
    });
  });

  describe('regras padronizadas de convites (90 dias / 3 meses)', () => {
    it('padroniza todos os convites em 90 dias', () => {
      expect(STANDARD_INVITE_DAYS).toBe(90);
      expect(KIWIFY_PRODUCTS.mensal.inviteDays).toBe(90);
      expect(KIWIFY_PRODUCTS.anual.inviteDays).toBe(90);
      expect(KIWIFY_PRODUCTS.convite_avulso.inviteDays).toBe(90);
      expect(KIWIFY_PRODUCTS.sementeira.inviteDays).toBe(90);
      expect(KIWIFY_PRODUCTS.colheita.inviteDays).toBe(90);
      expect(KIWIFY_PRODUCTS.embaixadores.inviteDays).toBe(90);
      expect(KIWIFY_PRODUCTS.devocional.bonusDays).toBe(90);
    });

    it('Mensal dá 1 convite só na 1ª compra; Anual dá 3 na 1ª compra e 3 na renovação', () => {
      expect(getSubscriptionInvitesToCredit(KIWIFY_PRODUCTS.mensal, false)).toBe(1);
      expect(getSubscriptionInvitesToCredit(KIWIFY_PRODUCTS.mensal, true)).toBe(0);
      expect(getSubscriptionInvitesToCredit(KIWIFY_PRODUCTS.anual, false)).toBe(3);
      expect(getSubscriptionInvitesToCredit(KIWIFY_PRODUCTS.anual, true)).toBe(3);
    });
  });

  describe('parseKiwifyUtcTimestampMs e parseKiwifyWebhookPayload', () => {
    it('interpreta datas dentro de Subscription sempre em UTC', () => {
      const withZ = parseKiwifyUtcTimestampMs('2027-01-17T22:00:00Z');
      const withoutZ = parseKiwifyUtcTimestampMs('2027-01-17 22:00:00');
      expect(withZ).toBe(withoutZ);
      expect(new Date(withZ).toISOString()).toBe('2027-01-17T22:00:00.000Z');
    });

    it('normaliza payload oficial da Kiwify', () => {
      const parsed = parseKiwifyWebhookPayload({
        order_id: 'ord_999',
        webhook_event_type: 'order_approved',
        order_status: 'paid',
        subscription_id: 'sub_abc',
        Product: { product_id: 'prod_1', product_name: 'Anual VIP Reino' },
        Customer: { full_name: 'João Silva', email: 'JOAO@Exemplo.com', mobile: '11999999999' },
        Subscription: {
          id: 'sub_abc',
          plan: { id: 'plan_1', name: 'Anual', frequency: 'annually' },
          customer_access: { has_access: true, access_until: '2027-12-17T23:59:59Z' },
        },
        Commissions: { charge_amount: 9700 },
      });

      expect(parsed.orderId).toBe('ord_999');
      expect(parsed.webhookEventType).toBe('order_approved');
      expect(parsed.subscriptionId).toBe('sub_abc');
      expect(parsed.customerEmail).toBe('joao@exemplo.com');
      expect(parsed.hasAccess).toBe(true);
      expect(parsed.accessUntilMs).toBe(Date.parse('2027-12-17T23:59:59Z'));
    });
  });
});
