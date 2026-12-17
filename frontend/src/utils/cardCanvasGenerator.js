// ═════════════════════════════════════════════════════════════════
// 1CONVITE — MOTOR DE RENDERIZAÇÃO EM CANVAS NATIVO FULL HD
// Gera imagens perfeitas em 1080x1080 (Post) e 1080x1920 (Story)
// Suporta estilos (Vidro, Limpo, Moldura Dourada), fontes, cores e overlay.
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
      if (width < maxWidth) {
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
 * @param {Object} options
 * @param {string} options.format - 'square' (1080x1080) ou 'story' (1080x1920)
 * @param {Object} options.bg - { type: 'image'|'gradient', url, colors }
 * @param {Object} options.content - { tag, text, ref, date, senderName }
 * @param {Object} [options.style] - { cardStyle, fontFamily, fontItalic, fontScale, textColor, accentColor, overlayOpacity, textAlign }
 */
export async function renderCardToHD(options) {
  const { format = 'square', bg, content = {}, style = {} } = options;

  const cardStyle = style.cardStyle || 'glass'; // 'glass' | 'clean' | 'editorial'
  const fontFamily = style.fontFamily || 'Georgia, "Playfair Display", serif';
  const fontItalic = style.fontItalic !== undefined ? style.fontItalic : true;
  const fontScale = Number(style.fontScale) || 1;
  const textColor = style.textColor || '#FFFFFF';
  const accentColor = style.accentColor || '#FDBA74';
  const overlayOpacity = style.overlayOpacity !== undefined ? Number(style.overlayOpacity) : 0.56;
  const textAlign = style.textAlign || (cardStyle === 'clean' ? 'center' : 'left');

  const width = 1080;
  const height = format === 'story' ? 1920 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. PINTAR FUNDO
  if (bg && bg.type === 'image' && bg.url) {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = () => resolve(null);
        img.src = bg.url;
      });

      if (img.width && img.height) {
        const imgRatio = img.width / img.height;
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
        ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
      } else {
        throw new Error('Falha ao carregar imagem');
      }
    } catch {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(0.5, '#1E293B');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }
  } else if (bg && bg.colors) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, bg.colors[0] || '#1E1B4B');
    grad.addColorStop(1, bg.colors[1] || '#030712');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#1A1829');
    grad.addColorStop(1, '#08080C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. OVERLAY DE CONTRASTE AJUSTÁVEL
  const topAlpha = Math.max(0.12, Math.min(0.85, overlayOpacity * 0.62));
  const midAlpha = Math.max(0.2, Math.min(0.9, overlayOpacity));
  const botAlpha = Math.max(0.45, Math.min(0.94, overlayOpacity + 0.28));

  const overlay = ctx.createLinearGradient(0, 0, 0, height);
  overlay.addColorStop(0, `rgba(0, 0, 0, ${topAlpha})`);
  overlay.addColorStop(0.45, `rgba(0, 0, 0, ${midAlpha})`);
  overlay.addColorStop(1, `rgba(0, 0, 0, ${botAlpha})`);
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, width, height);

  // 3. MEDIÇÃO DO TEXTO PRINCIPAL
  const cardMargin = 78;
  const cardWidth = width - cardMargin * 2;
  const cardRadius = 36;
  const maxTextWidth = cardWidth - 104;

  const baseFontSize = format === 'story' ? 44 : 40;
  const textFontSize = Math.round(baseFontSize * fontScale);
  const textLineHeight = Math.round(textFontSize * 1.46);
  const fontPrefix = fontItalic ? 'italic 500' : '600';

  ctx.font = `${fontPrefix} ${textFontSize}px ${fontFamily}`;
  const cleanQuote = (content.text || '').replace(/^["“”]+|["“”]+$/g, '').trim();
  const textLines = getLines(ctx, `“${cleanQuote}”`, maxTextWidth);

  const maxLines = format === 'story' ? 9 : 7;
  const displayedLines = textLines.slice(0, maxLines);
  if (textLines.length > maxLines) {
    displayedLines[maxLines - 1] = displayedLines[maxLines - 1] + '...';
  }

  const textBlockHeight = displayedLines.length * textLineHeight;
  const cardPaddingY = 52;
  const tagHeight = 44;
  const refHeight = content.ref ? 46 : 0;
  const cardHeight = Math.min(
    height - (format === 'story' ? 340 : 210),
    cardPaddingY * 2 + tagHeight + 34 + textBlockHeight + (content.ref ? 32 + refHeight : 0)
  );
  const cardY = (height - cardHeight) / 2 - (format === 'story' ? 42 : 24);

  // 4. MOLDURA CONFORME O ESTILO ESCOLHIDO
  if (cardStyle === 'glass') {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = 'rgba(12, 16, 28, 0.72)';
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, cardRadius);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2.5;
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, cardRadius);
    ctx.stroke();
    ctx.restore();
  } else if (cardStyle === 'editorial') {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 10, 14, 0.54)';
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
    ctx.lineWidth = 3;
    drawRoundRect(ctx, cardMargin, cardY, cardWidth, cardHeight, 22);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.28)';
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, cardMargin + 12, cardY + 12, cardWidth - 24, cardHeight - 24, 14);
    ctx.stroke();
    ctx.restore();
  }

  // 5. TAG & DATA
  let currentY = cardY + cardPaddingY;
  const tagText = (content.tag || '1CONVITE').toUpperCase();
  ctx.font = '800 22px "Outfit", "Inter", sans-serif';
  const tagTextWidth = ctx.measureText(tagText).width;
  const tagPadX = 24;
  const tagTotalW = tagTextWidth + tagPadX * 2;
  const tagX = textAlign === 'center' ? (width - tagTotalW) / 2 : cardMargin + 52;

  ctx.save();
  ctx.fillStyle = 'rgba(249, 115, 22, 0.24)';
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.62)';
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, tagX, currentY, tagTotalW, tagHeight, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FED7AA';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, tagX + tagTotalW / 2, currentY + tagHeight / 2 + 1);
  ctx.restore();

  if (content.date && textAlign !== 'center') {
    ctx.save();
    ctx.font = '700 20px "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(content.date).toUpperCase(), cardMargin + cardWidth - 52, currentY + tagHeight / 2);
    ctx.restore();
  }

  currentY += tagHeight + 36;

  // 6. CITAÇÃO PRINCIPAL
  ctx.save();
  ctx.font = `${fontPrefix} ${textFontSize}px ${fontFamily}`;
  ctx.fillStyle = textColor;
  ctx.textAlign = textAlign === 'center' ? 'center' : 'left';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 2;

  const textAnchorX = textAlign === 'center' ? width / 2 : cardMargin + 52;
  displayedLines.forEach((line) => {
    ctx.fillText(line, textAnchorX, currentY);
    currentY += textLineHeight;
  });
  ctx.restore();

  // 7. REFERÊNCIA / ASSINATURA
  if (content.ref) {
    currentY += 16;
    ctx.save();
    ctx.font = '800 23px "Outfit", "Inter", sans-serif';
    ctx.fillStyle = accentColor;
    ctx.textAlign = textAlign === 'center' ? 'center' : 'left';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 8;
    ctx.fillText(String(content.ref).toUpperCase(), textAnchorX, currentY);
    ctx.restore();
  }

  // 8. RODAPÉ OFICIAL 1CONVITE
  const footerH = format === 'story' ? 160 : 114;
  ctx.save();
  ctx.fillStyle = 'rgba(9, 9, 11, 0.84)';
  ctx.fillRect(0, height - footerH, width, footerH);
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, height - footerH);
  ctx.lineTo(width, height - footerH);
  ctx.stroke();
  ctx.restore();

  const footerY = height - (format === 'story' ? 96 : 68);
  const centerX = width / 2;

  drawFlameIcon(ctx, centerX - 138, footerY, 28, '#F97316');

  ctx.save();
  ctx.font = '800 26px "Outfit", "Inter", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 10;
  ctx.fillText('1CONVITE.COM.BR', centerX - 110, footerY);

  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillStyle = '#FDBA74';
  ctx.textAlign = 'center';
  const subFooter = content.senderName
    ? `Enviado com carinho por ${content.senderName} • 1convite.com.br`
    : 'Reflexão Diária • Bíblia em Áudio • 1convite.com.br';
  ctx.fillText(subFooter, centerX, footerY + 34);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.95);
}
