/**
 * Cloudflare Pages Function — /c/:code
 * Injeta Open Graph dinâmico (og:title, og:description, og:image) com a mesma
 * imagem de fundo e o pensamento do dia para um preview impecável no WhatsApp,
 * e entrega o index.html do React SPA para abrir a página pública do convite.
 */
function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function onRequest(context) {
  const { params, request, env } = context;
  const code = String(params?.code || '').trim().toUpperCase();
  const origin = new URL(request.url).origin;

  // Busca o index.html base da SPA
  const assetResponse = await env.ASSETS.fetch(new Request(`${origin}/index.html`, request));
  let html = await assetResponse.text();

  if (!code || code.length < 4 || code.length > 16) {
    return new Response(html, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  let ogTitle = '1Convite Especial para Você';
  let ogDesc = 'Toque para ler o pensamento de hoje, ouvir a meditação narrada (2 min) e responder.';
  let ogImage = `${origin}/card-backgrounds/ilustracao-amanhecer.jpg`;

  try {
    const apiRes = await fetch(
      `https://oneconvite.onrender.com/api/v1/convites-diarios/public/${encodeURIComponent(code)}?preview=1`,
      { cf: { cacheTtl: 60 } }
    );
    if (apiRes.ok) {
      const data = await apiRes.json();
      const inv = data?.invite;
      if (inv) {
        const sender = inv.sender_name || 'Um amigo no 1Convite';
        const recipient = inv.recipient_name ? ` para ${inv.recipient_name}` : '';
        ogTitle = `${sender} enviou 1Convite${recipient}`;
        const snippet = String(inv.quote_text || '').replace(/\s+/g, ' ').trim().slice(0, 155);
        ogDesc = snippet
          ? `“${snippet}” — Toque para ouvir a meditação de hoje (2 min).`
          : ogDesc;
        if (inv.bg_url) {
          ogImage = inv.bg_url.startsWith('http')
            ? inv.bg_url
            : `${origin}${inv.bg_url.startsWith('/') ? '' : '/'}${inv.bg_url}`;
        }
      }
    }
  } catch (_) {}

  const shareUrl = `${origin}/c/${code}`;

  // Remove meta tags OG/Twitter estáticas antigas para não duplicar no WhatsApp
  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(ogTitle)} | 1Convite</title>`)
    .replace(/<meta[^>]+property=["']og:(title|description|image|url|type|image:width|image:height)["'][^>]*>/gi, '')
    .replace(/<meta[^>]+name=["']twitter:(title|description|image|card)["'][^>]*>/gi, '');

  const ogBlock = `
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="1Convite" />
    <meta property="og:url" content="${escapeAttr(shareUrl)}" />
    <meta property="og:title" content="${escapeAttr(ogTitle)}" />
    <meta property="og:description" content="${escapeAttr(ogDesc)}" />
    <meta property="og:image" content="${escapeAttr(ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="800" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(ogTitle)}" />
    <meta name="twitter:description" content="${escapeAttr(ogDesc)}" />
    <meta name="twitter:image" content="${escapeAttr(ogImage)}" />
  `;

  html = html.replace('</head>', `${ogBlock}\n</head>`);

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
    },
  });
}
