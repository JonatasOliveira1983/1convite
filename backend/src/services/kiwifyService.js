import crypto from 'crypto';

/**
 * Serviço de integração com webhooks e catálogo oficial da Kiwify para o 1Convite.
 *
 * Regras de negócio oficiais:
 * - Todos os Vales-Presente VIP (Mensal, Anual, Avulso e Pacotes) liberam 90 dias (3 meses).
 * - Assinatura Mensal: acesso total até Subscription.customer_access.access_until + 1 vale de 90 dias apenas na 1ª compra.
 * - Anual VIP Reino: acesso total até Subscription.customer_access.access_until + 3 vales de 90 dias na 1ª compra e a cada renovação.
 * - Convite avulso / Sementeira / Colheita / Embaixadores: 1 / 10 / 15 / 20 vales de 90 dias.
 * - Devocional 21 Dias Sem Andar Sozinho: bônus de 90 dias de acesso total no 1Convite (PDF entregue na área de membros Kiwify).
 * - Reembolso / Chargeback: revoga acesso do pedido e desativa apenas vales NÃO usados daquele order_id; vales já resgatados permanecem ativos.
 */

export const STANDARD_INVITE_DAYS = 90;

export const ALL_APP_ENTITLEMENTS = ['ebooks', 'pregador', 'mulher_virtuosa'];

export const KIWIFY_PRODUCTS = {
  mensal: {
    key: 'mensal',
    kind: 'subscription',
    name: 'Assinatura Mensal — 1Convite',
    shortName: 'Assinatura Mensal',
    priceReais: 9.9,
    checkoutUrl: 'https://pay.kiwify.com.br/UEgzDfH',
    invitesFirstPurchase: 1,
    invitesOnRenewal: 0,
    inviteDays: STANDARD_INVITE_DAYS,
    defaultDurationDays: 30,
    entitlements: ALL_APP_ENTITLEMENTS,
    envKeys: ['KIWIFY_PRODUCT_MENSAL', 'KIWIFY_PLAN_MENSAL'],
  },
  anual: {
    key: 'anual',
    kind: 'subscription',
    name: 'Anual VIP Reino — 1Convite',
    shortName: 'Anual VIP Reino',
    priceReais: 97,
    checkoutUrl: 'https://pay.kiwify.com.br/2ZmBz5h',
    invitesFirstPurchase: 3,
    invitesOnRenewal: 3,
    inviteDays: STANDARD_INVITE_DAYS,
    defaultDurationDays: 365,
    entitlements: ALL_APP_ENTITLEMENTS,
    envKeys: ['KIWIFY_PRODUCT_ANUAL', 'KIWIFY_PLAN_ANUAL'],
  },
  convite_avulso: {
    key: 'convite_avulso',
    kind: 'invites',
    name: 'Convite VIP Avulso (3 Meses)',
    shortName: 'Convite VIP Avulso',
    priceReais: 7,
    checkoutUrl: 'https://pay.kiwify.com.br/OeaXqxD',
    invitesCount: 1,
    inviteDays: STANDARD_INVITE_DAYS,
    entitlements: [],
    envKeys: ['KIWIFY_PRODUCT_CONVITE_AVULSO'],
  },
  sementeira: {
    key: 'sementeira',
    kind: 'invites',
    name: 'Pacote Sementeira — 10 Convites VIP',
    shortName: 'Pacote Sementeira',
    priceReais: 66.5,
    checkoutUrl: 'https://pay.kiwify.com.br/V5DqEe4',
    invitesCount: 10,
    inviteDays: STANDARD_INVITE_DAYS,
    entitlements: [],
    envKeys: ['KIWIFY_PRODUCT_SEMENTEIRA'],
  },
  colheita: {
    key: 'colheita',
    kind: 'invites',
    name: 'Pacote Colheita — 15 Convites VIP',
    shortName: 'Pacote Colheita',
    priceReais: 94.5,
    checkoutUrl: 'https://pay.kiwify.com.br/jyTjhvD',
    invitesCount: 15,
    inviteDays: STANDARD_INVITE_DAYS,
    entitlements: [],
    envKeys: ['KIWIFY_PRODUCT_COLHEITA'],
  },
  embaixadores: {
    key: 'embaixadores',
    kind: 'invites',
    name: 'Pacote Embaixadores do Reino — 20 Convites VIP',
    shortName: 'Pacote Embaixadores do Reino',
    priceReais: 119,
    checkoutUrl: 'https://pay.kiwify.com.br/houJqlB',
    invitesCount: 20,
    inviteDays: STANDARD_INVITE_DAYS,
    entitlements: [],
    envKeys: ['KIWIFY_PRODUCT_EMBAIXADORES'],
  },
  devocional: {
    key: 'devocional',
    kind: 'devotional_bonus',
    name: 'Devocional 21 Dias Sem Andar Sozinho (+ 3 Meses 1Convite)',
    shortName: 'Devocional 21 Dias',
    priceReais: 19.9,
    checkoutUrl: 'https://pay.kiwify.com.br/v10Dx2X',
    bonusDays: STANDARD_INVITE_DAYS,
    entitlements: ALL_APP_ENTITLEMENTS,
    envKeys: ['KIWIFY_PRODUCT_DEVOCIONAL'],
  },
};

/**
 * Retorna a lista de tokens configurados para validação de webhooks Kiwify.
 * Suporta múltiplos tokens em KIWIFY_WEBHOOK_TOKENS (separados por vírgula, ponto e vírgula ou quebra de linha)
 * e mantém compatibilidade com KIWIFY_WEBHOOK_TOKEN (único ou também separado por vírgula).
 */
export function getKiwifyWebhookTokens(env = process.env) {
  const combined = [
    String(env.KIWIFY_WEBHOOK_TOKENS || ''),
    String(env.KIWIFY_WEBHOOK_TOKEN || ''),
  ].join(',');

  const unique = new Set();
  for (const part of combined.split(/[,;\n\r]+/)) {
    const clean = part.trim();
    if (clean) unique.add(clean);
  }
  return Array.from(unique);
}

export function getKiwifyWebhookToken(env = process.env) {
  return getKiwifyWebhookTokens(env)[0] || '';
}

export function isKiwifyConfigured(env = process.env) {
  return getKiwifyWebhookTokens(env).length > 0;
}

/**
 * Valida a assinatura ?signature= enviada pela Kiwify.
 * A Kiwify assina o corpo CRU (raw bytes) com HMAC-SHA1 em hexadecimal usando o token do webhook.
 * Aceita um único token ou uma lista de tokens (ex.: 1 token por produto/webhook na Kiwify).
 * A comparação é feita em tempo constante via crypto.timingSafeEqual.
 */
export function computeKiwifySignature(rawBody, token) {
  const buf = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody || ''), 'utf8');
  return crypto.createHmac('sha1', String(token)).update(buf).digest('hex');
}

export function verifyKiwifySignature(rawBody, receivedSignature, tokensOrToken = getKiwifyWebhookTokens()) {
  const cleanSig = String(receivedSignature || '').trim().toLowerCase();
  if (!cleanSig || !rawBody || !/^[a-f0-9]{40}$/.test(cleanSig)) {
    return false;
  }

  const tokenList = Array.isArray(tokensOrToken)
    ? tokensOrToken.map((t) => String(t || '').trim()).filter(Boolean)
    : String(tokensOrToken || '')
        .split(/[,;\n\r]+/)
        .map((t) => t.trim())
        .filter(Boolean);

  if (tokenList.length === 0) {
    return false;
  }

  const receivedBuf = Buffer.from(cleanSig, 'hex');
  for (const candidateToken of tokenList) {
    const expectedHex = computeKiwifySignature(rawBody, candidateToken).toLowerCase();
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (receivedBuf.length === expectedBuf.length && crypto.timingSafeEqual(receivedBuf, expectedBuf)) {
      return true;
    }
  }
  return false;
}

/**
 * Lê os IDs de produto/plano configurados via variáveis de ambiente.
 * Permite múltiplos IDs separados por vírgula em cada variável.
 */
export function buildKiwifyProductIdMap(env = process.env) {
  const map = new Map();
  for (const product of Object.values(KIWIFY_PRODUCTS)) {
    for (const envKey of product.envKeys) {
      const raw = String(env[envKey] || '').trim();
      if (!raw) continue;
      for (const part of raw.split(',')) {
        const cleanId = part.trim().toLowerCase();
        if (cleanId) {
          map.set(cleanId, product);
        }
      }
    }
  }
  return map;
}

/**
 * Identifica o produto estritamente pelo ID do plano ou produto enviado pela Kiwify.
 * Nunca utiliza o valor pago para inferir o produto.
 */
export function resolveKiwifyProduct({ productId, planId } = {}, env = process.env) {
  const idMap = buildKiwifyProductIdMap(env);
  const cleanPlanId = String(planId || '').trim().toLowerCase();
  const cleanProductId = String(productId || '').trim().toLowerCase();

  if (cleanPlanId && idMap.has(cleanPlanId)) {
    return idMap.get(cleanPlanId);
  }
  if (cleanProductId && idMap.has(cleanProductId)) {
    return idMap.get(cleanProductId);
  }
  return null;
}

/**
 * Converte datas dentro de Subscription (sempre UTC na Kiwify) para timestamp em ms.
 * Se a string não contiver fuso/Z explícito, interpreta como UTC.
 */
export function parseKiwifyUtcTimestampMs(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;

  // Já possui indicador de fuso (Z ou +HH:MM / -HH:MM)
  const hasTimezone = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(raw);
  const normalized = hasTimezone ? raw : raw.replace(' ', 'T') + 'Z';
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Normaliza o payload bruto do webhook da Kiwify para um objeto tipado e seguro.
 */
export function parseKiwifyWebhookPayload(payload = {}) {
  const sub = payload.Subscription && typeof payload.Subscription === 'object' ? payload.Subscription : {};
  const customerAccess = sub.customer_access && typeof sub.customer_access === 'object' ? sub.customer_access : {};
  const plan = sub.plan && typeof sub.plan === 'object' ? sub.plan : {};
  const product = payload.Product && typeof payload.Product === 'object' ? payload.Product : {};
  const customer = payload.Customer && typeof payload.Customer === 'object' ? payload.Customer : {};
  const commissions = payload.Commissions && typeof payload.Commissions === 'object' ? payload.Commissions : {};

  const orderId = String(payload.order_id || '').trim();
  const webhookEventType = String(payload.webhook_event_type || '').trim().toLowerCase();
  const orderStatus = String(payload.order_status || '').trim().toLowerCase();
  const subscriptionId = String(payload.subscription_id || sub.id || '').trim();
  const productId = String(product.product_id || '').trim();
  const productName = String(product.product_name || '').trim();
  const planId = String(plan.id || '').trim();
  const planName = String(plan.name || '').trim();
  const planFrequency = String(plan.frequency || '').trim().toLowerCase();

  const accessUntilIso = customerAccess.access_until ? String(customerAccess.access_until).trim() : null;
  const accessUntilMs = parseKiwifyUtcTimestampMs(accessUntilIso);
  const hasAccess = typeof customerAccess.has_access === 'boolean' ? customerAccess.has_access : null;

  const customerEmail = String(customer.email || '').trim().toLowerCase();
  const customerName = String(customer.full_name || customer.first_name || 'Membro 1Convite').trim();
  const customerPhone = String(customer.mobile || '').trim();
  const chargeAmountCents = Number(commissions.charge_amount || 0);

  return {
    orderId,
    webhookEventType,
    orderStatus,
    subscriptionId,
    productId,
    productName,
    planId,
    planName,
    planFrequency,
    accessUntilIso,
    accessUntilMs,
    hasAccess,
    customerEmail,
    customerName,
    customerPhone,
    chargeAmountCents,
  };
}

/**
 * Calcula quantos convites devem ser creditados para um produto de assinatura,
 * respeitando a regra: Mensal só na 1ª compra; Anual na 1ª compra e a cada renovação.
 */
export function getSubscriptionInvitesToCredit(product, isRenewal) {
  if (!product || product.kind !== 'subscription') return 0;
  return isRenewal ? Number(product.invitesOnRenewal || 0) : Number(product.invitesFirstPurchase || 0);
}

/**
 * Retorna um resumo de diagnóstico das variáveis Kiwify configuradas (sem expor segredos).
 */
export function getKiwifyConfigStatus(env = process.env) {
  const mappedProducts = {};
  for (const product of Object.values(KIWIFY_PRODUCTS)) {
    const configured = product.envKeys.some((k) => Boolean(String(env[k] || '').trim()));
    mappedProducts[product.key] = {
      name: product.shortName,
      configured,
      envKeys: product.envKeys,
    };
  }
  const tokens = getKiwifyWebhookTokens(env);
  return {
    webhookTokenConfigured: tokens.length > 0,
    webhookTokensCount: tokens.length,
    mappedProducts,
  };
}
