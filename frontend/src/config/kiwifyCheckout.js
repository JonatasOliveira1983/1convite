/**
 * Links oficiais de checkout da Kiwify para o 1Convite.
 */

export const KIWIFY_CHECKOUT_URLS = {
  mensal: 'https://pay.kiwify.com.br/UEgzDfH',
  anual: 'https://pay.kiwify.com.br/2ZmBz5h',
  convite_avulso: 'https://pay.kiwify.com.br/OeaXqxD',
  sementeira: 'https://pay.kiwify.com.br/V5DqEe4',
  colheita: 'https://pay.kiwify.com.br/jyTjhvD',
  embaixadores: 'https://pay.kiwify.com.br/houJqlB',
  devocional: 'https://pay.kiwify.com.br/v10Dx2X',
};

const ALIASES = {
  basico: 'mensal',
  semente: 'mensal',
  popular: 'anual',
  edificacao: 'anual',
  avancado: 'anual',
  familia: 'anual',
  reino: 'anual',
  convite_extra: 'convite_avulso',
  convite_pacote_10: 'sementeira',
  convite_pacote_15: 'colheita',
  convite_pacote_20: 'embaixadores',
  order_bump_ebooks: 'anual',
  upsell_combo: 'anual',
  downsell_mulher: 'anual',
  downsell_pregador: 'anual',
};

export function getKiwifyCheckoutUrl(productKey, { email = '', name = '' } = {}) {
  const normalized = String(productKey || '').trim().toLowerCase();
  const resolvedKey = KIWIFY_CHECKOUT_URLS[normalized]
    ? normalized
    : (ALIASES[normalized] || 'anual');
  const baseUrl = KIWIFY_CHECKOUT_URLS[resolvedKey];

  const params = new URLSearchParams();
  const cleanEmail = String(email || '').trim();
  const cleanName = String(name || '').trim();
  if (cleanEmail && cleanEmail.includes('@') && !cleanEmail.includes('convidado@') && !cleanEmail.includes('membro@1convite.com')) {
    params.set('email', cleanEmail);
  }
  if (cleanName && cleanName.toLowerCase() !== 'visitante') {
    params.set('name', cleanName);
  }

  const query = params.toString();
  return query ? `${baseUrl}?${query}` : baseUrl;
}

export function openKiwifyCheckout(productKey, options = {}) {
  const url = getKiwifyCheckoutUrl(productKey, options);
  if (typeof window === 'undefined') return url;
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  if (!opened) {
    window.location.href = url;
  }
  return url;
}
