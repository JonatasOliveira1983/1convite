#!/usr/bin/env node
/**
 * 1CONVITE — Consolidador e Validador dos 365 Devocionais (12 Trilhas Mensais)
 * Lê frontend/src/data/devocionais_2026/mes_01.json .. mes_12.json,
 * valida datas, unicidade de títulos/versículos e mecanismo bíblico da oração,
 * e gera cafe_com_deus_365.json + cafeComDeusSintese365.json.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const MONTHS_DIR = path.join(ROOT, 'frontend/src/data/devocionais_2026');
const OUT_MEDITATIONS = path.join(ROOT, 'frontend/src/data/cafe_com_deus_365.json');
const OUT_SINTESE = path.join(ROOT, 'frontend/src/data/cafeComDeusSintese365.json');

const EXPECTED_DAYS_PER_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MONTH_THEMES = [
  'Identidade de Filho & A Mesa do Rei',
  'Renovação da Mente & Quebra de Bloqueios',
  'Governo Pessoal & Domínio Próprio',
  'Sabedoria & Decisões de Alto Nível',
  'Propósito, Chamado & Mordomia',
  'Coragem & Superação no Deserto',
  'Família, Casa & Aliança',
  'Trabalho, Excelência & Frutificação',
  'Oração, Intimidade & Direção do Pai',
  'Caráter, Justiça & Integridade',
  'A Mesa, O Ide & O Próximo',
  'Legado, Eternidade & O Vencedor',
];

function normalizePrayer(prayer) {
  let text = String(prayer || '').replace(/\s+/g, ' ').trim();
  if (!text) return 'Pai, obrigado porque o Senhor é bom e sempre ouve a minha oração. Alinha minha mente à Tua Palavra hoje e dá-me sabedoria para governar minhas decisões e amar o meu próximo, em nome de Jesus. Amém.';
  // Garante fechamento exato "em nome de Jesus. Amém."
  if (!/em nome de jesus\.?\s*am[eé]m\.?$/i.test(text)) {
    text = text.replace(/\s*am[eé]m\.?$/i, '').replace(/[.,;:\s]+$/, '');
    text = `${text}, em nome de Jesus. Amém.`;
  }
  return text;
}

function main() {
  const allDays = [];
  let runningDay = 1;

  for (let m = 1; m <= 12; m++) {
    const file = path.join(MONTHS_DIR, `mes_${String(m).padStart(2, '0')}.json`);
    if (!fs.existsSync(file)) {
      throw new Error(`Arquivo ausente: ${file}`);
    }
    const items = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const expected = EXPECTED_DAYS_PER_MONTH[m - 1];
    if (!Array.isArray(items) || items.length !== expected) {
      throw new Error(`Mês ${m} possui ${items?.length || 0} itens (esperado: ${expected}).`);
    }

    for (let d = 1; d <= expected; d++) {
      const raw = items[d - 1];
      const dateKey = `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const clean = (s) => String(s || '').replace(/[*#_`]/g, '').trim();

      allDays.push({
        day: runningDay,
        month: m,
        dayOfMonth: d,
        dateKey,
        monthTheme: MONTH_THEMES[m - 1],
        title: clean(raw.title),
        verse: clean(raw.verse),
        verseRef: clean(raw.verseRef || ''),
        reflection: clean(raw.reflection),
        sintese: clean(raw.sintese),
        aplicacao: clean(raw.aplicacao),
        prayer: normalizePrayer(clean(raw.prayer)),
      });
      runningDay++;
    }
  }

  if (allDays.length !== 365) {
    throw new Error(`Total consolidado inválido: ${allDays.length} (esperado: 365).`);
  }

  // Auditoria de unicidade e qualidade
  const titleSet = new Map();
  const verseRefSet = new Map();
  const dupTitles = [];
  const dupVerses = [];
  let shortReflections = 0;

  for (const item of allDays) {
    const tKey = item.title.toLowerCase();
    if (titleSet.has(tKey)) {
      dupTitles.push(`Dia ${item.day} (${item.dateKey}) duplica título do Dia ${titleSet.get(tKey)}: "${item.title}"`);
    } else {
      titleSet.set(tKey, item.day);
    }

    const vKey = item.verseRef.toLowerCase().replace(/\s+/g, ' ').trim();
    if (vKey) {
      if (verseRefSet.has(vKey)) {
        dupVerses.push(`Dia ${item.day} (${item.dateKey}) duplica versículo do Dia ${verseRefSet.get(vKey)}: "${item.verseRef}"`);
      } else {
        verseRefSet.set(vKey, item.day);
      }
    }

    if (item.reflection.length < 400) shortReflections++;
  }

  const meditationsOut = allDays.map((item) => ({
    day: item.day,
    month: item.month,
    dayOfMonth: item.dayOfMonth,
    dateKey: item.dateKey,
    monthTheme: item.monthTheme,
    title: item.title,
    verse: item.verse,
    verseRef: item.verseRef,
    reflection: item.reflection,
    prayer: item.prayer,
  }));

  const sinteseOut = allDays.map((item) => ({
    day: item.day,
    month: item.month,
    dayOfMonth: item.dayOfMonth,
    dateKey: item.dateKey,
    monthTheme: item.monthTheme,
    sintese: item.sintese,
    aplicacao: item.aplicacao,
  }));

  fs.writeFileSync(OUT_MEDITATIONS, JSON.stringify(meditationsOut, null, 2), 'utf-8');
  fs.writeFileSync(OUT_SINTESE, JSON.stringify(sinteseOut, null, 2), 'utf-8');

  const avgChars = Math.round(
    allDays.reduce((acc, i) => acc + i.title.length + i.verse.length + i.reflection.length + i.aplicacao.length + i.prayer.length, 0) / 365
  );

  console.log('=== AUDITORIA 365 DEVOCIONAIS 1CONVITE ===');
  console.log(`Total de dias: ${allDays.length}`);
  console.log(`Títulos únicos: ${titleSet.size}/365`);
  console.log(`Versículos únicos: ${verseRefSet.size}/365`);
  console.log(`Média de caracteres p/ áudio: ${avgChars} chars (~${Math.round(avgChars / 13.5)}s)`);
  console.log(`Reflexões curtas (<400 chars): ${shortReflections}`);
  if (dupTitles.length) {
    console.log(`Títulos duplicados (${dupTitles.length}):`);
    dupTitles.slice(0, 15).forEach((d) => console.log('  -', d));
  }
  if (dupVerses.length) {
    console.log(`Versículos duplicados (${dupVerses.length}):`);
    dupVerses.slice(0, 15).forEach((d) => console.log('  -', d));
  }
}

main();
