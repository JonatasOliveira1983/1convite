/**
 * Cloudflare Pages Function — /c/:code
 * Injeta Open Graph dinâmico (og:title, og:description, og:image) com a imagem
 * do card e o pensamento do dia para um preview impecável no WhatsApp,
 * e entrega o index.html completo da SPA para abrir a página pública do convite.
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
  const urlObj = new URL(request.url);
  const origin = urlObj.origin;

  // Busca o index.html da raiz (usando '/' para evitar redirect 308 do Cloudflare Pages)
  let html = '';
  try {
    const rootRes = await env.ASSETS.fetch(new URL('/', origin));
    if (rootRes.ok) {
      html = await rootRes.text();
    }
  } catch (_) {}

  if (!html || html.length < 100) {
    try {
      const nextRes = await context.next();
      if (nextRes.ok) {
        html = await nextRes.text();
      }
    } catch (_) {}
  }

  if (!html || html.length < 100) {
    return Response.redirect(`${origin}/?c=${encodeURIComponent(code)}`, 302);
  }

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
      `https://oneconvite.onrender.com/api/v1/convites-diarios/public/${encodeURIComponent(code)}?preview=1`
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
    <meta property="og:image:secure_url" content="${escapeAttr(ogImage)}" />
    <meta property="og:image:type" content="image/jpeg" />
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
