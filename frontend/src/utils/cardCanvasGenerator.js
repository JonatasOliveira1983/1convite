// ═════════════════════════════════════════════════════════════════
// 1CONVITE — MOTOR DE RENDERIZAÇÃO EM CANVAS NATIVO FULL HD (V2)
// Gera cards 1080x1080 (Post) e 1080x1920 (Story) com leitura
// impecável no WhatsApp, quebra de linha segura em todos os textos
// e rodapé oficial com a logomarca real do 1Convite em destaque.
// ═════════════════════════════════════════════════════════════════

function getLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      if (width <= maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
  }
  return lines;
}

function drawRoundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function formatHumanName(rawName) {
  const clean = String(rawName || '').trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const parts = clean.split(' ');
  const pick = parts.length > 2 ? [parts[0], parts[parts.length - 1]] : parts;
  const minor = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return pick
    .map((w, idx) => {
      const low = w.toLowerCase();
      if (idx > 0 && minor.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

function loadImageSafe(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img.width && img.height ? img : null);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawFlameIcon(ctx, cx, cy, size, color = '#F97316') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  const scale = size / 24;
  ctx.translate(cx - 12 * scale, cy - 12 * scale);
  ctx.scale(scale, scale);
  ctx.moveTo(12, 2);
  ctx.bezierCurveTo(8, 7, 5, 11, 5, 15);
  ctx.bezierCurveTo(5, 18.87, 8.13, 22, 12, 22);
  ctx.bezierCurveTo(15.87, 22, 19, 18.87, 19, 15);
  ctx.bezierCurveTo(19, 11, 16, 7, 12, 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FED7AA';
  ctx.beginPath();
  ctx.moveTo(12, 20);
  ctx.bezierCurveTo(9.79, 20, 8, 18.21, 8, 16);
  ctx.bezierCurveTo(8, 13.5, 10.5, 10, 12, 8.5);
  ctx.bezierCurveTo(13.5, 10, 16, 13.5, 16, 16);
  ctx.bezierCurveTo(16, 18.21, 14.21, 20, 12, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Gera um Card em Alta Definição (1080p) via Canvas Nativo
 */
export async function renderCardToHD(options) {
  const { format = 'square', bg, content = {}, style = {} } = options;

  const isStory = format === 'story';
  const cardStyle = style.cardStyle || 'glass'; // 'glass' | 'clean' | 'editorial'
  const fontFamily = style.fontFamily || 'Georgia, "Playfair Display", serif';
  const fontItalic = style.fontItalic !== undefined ? style.fontItalic : false;
  const fontScale = Number(style.fontScale) || 1;
  const textColor = style.textColor || '#FFFFFF';
  const accentColor = style.accentColor || '#FDBA74';
  const overlayOpacity = style.overlayOpacity !== undefined ? Number(style.overlayOpacity) : 0.36;
  const textAlign = style.textAlign || (cardStyle === 'clean' ? 'center' : 'left');

  const width = 1080;
  const height = isStory ? 1920 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Carrega imagem de fundo e logomarca oficial em paralelo
  const [bgImg, logoImg] = await Promise.all([
    bg && bg.type === 'image' && bg.url ? loadImageSafe(bg.url) : Promise.resolve(null),
    loadImageSafe('/LOGOMARCA_DARK.png'),
  ]);

  // 1. PINTAR FUNDO
  if (bgImg) {
    const imgRatio = bgImg.width / bgImg.height;
    const canvasRatio = width / height;
    let renderW, renderH, offsetX, offsetY;

    if (imgRatio > canvasRatio) {
      renderH = height;
      renderW = height * imgRatio;
      offsetX = (width - renderW) / 2;
      offsetY = 0;
    } else {
      renderW = width;
      renderH = width / imgRatio;
      offsetX = 0;
      offsetY = (height - renderH) / 2;
    }
    ctx.drawImage(bgImg, offsetX, offsetY, renderW, renderH);
  } else if (bg && bg.colors) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, bg.colors[0] || '#D97706');
    grad.addColorStop(1, bg.colors[1] || '#451A03');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#1E293B');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. OVERLAY SUAVE PARA MANTER A FOTO VIVA E O TEXTO NÍTIDO
  const topAlpha = Math.max(0.08, Math.min(0.75, overlayOpacity * 0.48));
  const midAlpha = Math.max(0.16, Math.min(0.82, overlayOpacity * 0.88));
  const botAlpha = Math.max(0.32, Math.min(0.88, overlayOpacity + 0.2));

  const overlay = ctx.createLinearGradient(0, 0, 0, height);
  overlay.addColorStop(0, `rgba(0, 0, 0, ${topAlpha})`);
  overlay.addColorStop(0.5, `rgba(0, 0, 0, ${midAlpha})`);
  overlay.addColorStop(1, `rgba(0, 0, 0, ${botAlpha})`);
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, width, height);

  // 3. DIMENSÕES DO RODAPÉ (GENEROSO E BEM LEGÍVEL NO WHATSAPP)
  const footerH = isStory ? 220 : 164;
  const usableHeight = height - footerH;

  // 4. MEDIÇÃO ADAPTATIVA DO TEXTO PRINCIPAL (FONTE GRANDE P/ LEITURA NO WHATSAPP)
  const cardMargin = 58;
  const cardWidth = width - cardMargin * 2; // 964px
  const cardPadX = 54;
  const maxTextWidth = cardWidth - cardPadX * 2; // 856px
  const cardRadius = 38;

  const cleanQuote = (content.text || '').replace(/^["“”]+|["“”]+$/g, '').trim();
  const quoteLen = cleanQuote.length;

  // Fonte grande auto-adaptativa (muito mais legível no WhatsApp!)
  let adaptiveBase = isStory ? 62 : 56;
  if (quoteLen > 145) adaptiveBase = isStory ? 48 : 44;
  else if (quoteLen > 105) adaptiveBase = isStory ? 54 : 50;

  const textFontSize = Math.round(adaptiveBase * fontScale);
  const textLineHeight = Math.round(textFontSize * 1.36);
  const fontPrefix = fontItalic ? 'italic 600' : '700';

  ctx.font = `${fontPrefix} ${textFontSize}px ${fontFamily}`;
  const allQuoteLines = getLines(ctx, `“${cleanQuote}”`, maxTextWidth);
  const maxQuoteLines = isStory ? 8 : 6;
  const displayedLines = allQuoteLines.slice(0, maxQuoteLines);
  if (allQuoteLines.length > maxQuoteLines) {
    displayedLines[maxQuoteLines - 1] = displayedLines[maxQuoteLines - 1].replace(/[.,;:\s]+$/, '') + '...';
  }

  // Medição com QUEBRA DE LINHA SEGURA para a referência/subtítulo (nunca vaza da caixa!)
  const cleanRef = String(content.ref || '')
    .replace(/\s*[•·-]\s*toque no link.*$/i, '')
    .replace(/\s*[•·-]\s*ouça a oração.*$/i, '')
    .trim();
  const refFontSize = isStory ? 28 : 25;
  const refLineHeight = Math.round(refFontSize * 1.38);
  ctx.font = `800 ${refFontSize}px "Outfit", "Inter", sans-serif`;
  const refLines = cleanRef ? getLines(ctx, cleanRef.toUpperCase(), maxTextWidth).slice(0, 2) : [];

  const tagHeight = 48;
  const cardPaddingY = 50;
  const quoteBlockH = displayedLines.length * textLineHeight;
  const refBlockH = refLines.length ? 26 + refLines.length * refLineHeight : 0;

  const cardHeight = Math.min(
    usableHeight - 72,
    cardPaddingY * 2 + tagHeight + 36 + quoteBlockH + refBlockH
  );
  const cardY = Math.max(36, (usableHeight - cardHeight) / 2);

  // 5. MOLDURA CONFORME O ESTILO ESCOLHIDO
  if (cardStyle === 'glass') {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = 'rgba(11, 15, 25, 0.72)';
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, cardRadius);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 2.5;
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, cardRadius);
    ctx.stroke();
    ctx.restore();
  } else if (cardStyle === 'editorial') {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 18, 0.6)';
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
    ctx.lineWidth = 3.5;
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, 26);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.3)';
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, cardMargin + 14, cardY + 14, cardWidth - 28, cardHeight - 28, 16);
    ctx.stroke();
    ctx.restore();
  }

  // 6. TAG DA CATEGORIA + DATA
  let currentY = cardY + cardPaddingY;
  const tagText = (content.tag || '1CONVITE').toUpperCase();
  ctx.font = '800 24px "Outfit", "Inter", sans-serif';
  const tagTextWidth = ctx.measureText(tagText).width;
  const tagPadX = 28;
  const tagTotalW = Math.min(maxTextWidth, tagTextWidth + tagPadX * 2);
  const tagX = textAlign === 'center' ? (width - tagTotalW) / 2 : cardMargin + cardPadX;

  ctx.save();
  ctx.fillStyle = 'rgba(249, 115, 22, 0.3)';
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.75)';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, tagX, currentY, tagTotalW, tagHeight, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FED7AA';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, tagX + tagTotalW / 2, currentY + tagHeight / 2 + 1);
  ctx.restore();

  if (content.date && textAlign !== 'center') {
    ctx.save();
    ctx.font = '700 22px "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(content.date).toUpperCase(), cardMargin + cardWidth - cardPadX, currentY + tagHeight / 2);
    ctx.restore();
  }

  currentY += tagHeight + 36;

  // 7. CITAÇÃO PRINCIPAL (GRANDE, NÍTIDA E CENTRALIZADA/ALINHADA)
  ctx.save();
  ctx.font = `${fontPrefix} ${textFontSize}px ${fontFamily}`;
  ctx.fillStyle = textColor;
  ctx.textAlign = textAlign === 'center' ? 'center' : 'left';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 3;

  const textAnchorX = textAlign === 'center' ? width / 2 : cardMargin + cardPadX;
  displayedLines.forEach((line) => {
    ctx.fillText(line, textAnchorX, currentY);
    currentY += textLineHeight;
  });
  ctx.restore();

  // 8. REFERÊNCIA / TÍTULO COM QUEBRA DE LINHA SEGURA (ZERO VAZAMENTO)
  if (refLines.length > 0) {
    currentY += 22;
    ctx.save();
    ctx.font = `800 ${refFontSize}px "Outfit", "Inter", sans-serif`;
    ctx.fillStyle = accentColor;
    ctx.textAlign = textAlign === 'center' ? 'center' : 'left';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 10;
    refLines.forEach((line) => {
      ctx.fillText(line, textAnchorX, currentY);
      currentY += refLineHeight;
    });
    ctx.restore();
  }

  // 9. RODAPÉ OFICIAL PREMIUM (LOGOMARCA GRANDE + SITE LEGÍVEL + REMETENTE HUMANO)
  const footerTop = height - footerH;
  ctx.save();
  ctx.fillStyle = 'rgba(9, 11, 17, 0.92)';
  ctx.fillRect(0, footerTop, width, footerH);
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, footerTop);
  ctx.lineTo(width, footerTop);
  ctx.stroke();
  ctx.restore();

  const centerX = width / 2;
  const brandRowY = footerTop + (isStory ? 74 : 56);

  if (logoImg) {
    const logoH = isStory ? 66 : 54;
    const logoW = Math.round((logoImg.width / logoImg.height) * logoH);
    const siteText = '1CONVITE.COM.BR';
    ctx.font = `800 ${isStory ? 34 : 30}px "Outfit", "Inter", sans-serif`;
    const siteW = ctx.measureText(siteText).width;
    const sepW = 36;
    const totalBrandW = logoW + sepW + siteW;
    const startX = centerX - totalBrandW / 2;

    ctx.drawImage(logoImg, startX, brandRowY - logoH / 2, logoW, logoH);

    // Divisória vertical laranja sutil
    ctx.save();
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX + logoW + sepW / 2, brandRowY - 18);
    ctx.lineTo(startX + logoW + sepW / 2, brandRowY + 18);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(siteText, startX + logoW + sepW, brandRowY + 2);
    ctx.restore();
  } else {
    drawFlameIcon(ctx, centerX - 180, brandRowY, 44, '#F97316');
    ctx.save();
    ctx.font = `800 ${isStory ? 38 : 34}px "Outfit", "Inter", sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('1CONVITE.COM.BR', centerX - 144, brandRowY + 2);
    ctx.restore();
  }

  // Subtítulo do rodapé (Assinatura humana + chamada para ouvir)
  const humanSender = formatHumanName(content.senderName);
  const subFooter = humanSender
    ? `Enviado com carinho por ${humanSender}  •  Ouça a reflexão de hoje no link`
    : 'Reflexão Diária Narrada  •  Toque no link para ouvir hoje';

  ctx.save();
  ctx.font = `600 ${isStory ? 25 : 22}px "Inter", sans-serif`;
  ctx.fillStyle = '#FDBA74';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subFooter, centerX, footerTop + footerH - (isStory ? 54 : 38));
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.95);
}
