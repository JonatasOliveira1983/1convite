import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sanitizeTextForTTS } from '../src/services/ttsService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const monthArg = process.argv.find((a) => a.startsWith('--month='));
const targetMonth = monthArg ? parseInt(monthArg.split('=')[1], 10) : null;

const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const fmtDate = (dayNum, year = 2026) => {
  const d = new Date(year, 0, dayNum);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${year}`;
};

const mainPath = path.join(__dirname, '../../frontend/src/data/cafe_com_deus_365.json');
const mainData = JSON.parse(fs.readFileSync(mainPath, 'utf8'));

const errors = [];
const warnings = [];

// 1. Checagem global de duplicidade de histórias em todos os 365 dias
const seenStoryTitles = new Map();
for (const item of mainData) {
  if (item.storyTitle) {
    const norm = item.storyTitle.trim().toLowerCase();
    if (seenStoryTitles.has(norm)) {
      errors.push(`História duplicada: Dia ${item.day} repete "${item.storyTitle}" do Dia ${seenStoryTitles.get(norm)}`);
    } else {
      seenStoryTitles.set(norm, item.day);
    }
  }
}

// 2. Filtra o mês alvo (ou todos os dias que já têm história)
const items = targetMonth
  ? mainData.filter((d) => Number(d.month) === targetMonth)
  : mainData.filter((d) => Boolean(d.story));

if (targetMonth) {
  const mesPath = path.join(__dirname, `../../frontend/src/data/devocionais_2026/mes_${String(targetMonth).padStart(2, '0')}.json`);
  const mesData = JSON.parse(fs.readFileSync(mesPath, 'utf8'));
  for (const item of items) {
    const mirror = mesData.find((m) => Number(m.day) === Number(item.day));
    if (!mirror || mirror.storyTitle !== item.storyTitle || mirror.story !== item.story) {
      errors.push(`Dessincronia entre cafe_com_deus_365.json e mes_${String(targetMonth).padStart(2, '0')}.json no Dia ${item.day}`);
    }
  }
}

let minWords = Infinity;
let maxWords = 0;
let sumWords = 0;
let minChars = Infinity;
let maxChars = 0;

for (const d of items) {
  if (!d.storyTitle || !d.story || !d.storySource) {
    errors.push(`Dia ${d.day} (${d.dateKey}) sem história completa (storyTitle/story/storySource).`);
    continue;
  }

  const rawScript = [
    `Bom dia! Bem-vindo ao Café com Deus. Hoje é ${fmtDate(d.day, 2026)}.`,
    `A meditação de hoje tem como título: ${d.title}.`,
    `E o versículo bíblico é: ${d.verse}.`,
    `História real de hoje: ${d.storyTitle}.`,
    d.story,
    d.reflection,
    `Para viver hoje: ${d.aplicacao}.`,
    `Vamos orar juntos. ${d.prayer}`,
  ].join(' ');

  const sanitized = sanitizeTextForTTS(rawScript);

  // Checa se restou qualquer número com dois-pontos (risco de TTS ler como horário)
  const leftoverColons = sanitized.match(/\d+\s*:\s*\d+/g);
  if (leftoverColons) {
    errors.push(`Dia ${d.day} (${d.dateKey}) tem formato de horário/dois-pontos após sanitize: ${leftoverColons.join(', ')}`);
  }

  const words = sanitized.trim().split(/\s+/).length;
  const chars = sanitized.length;
  sumWords += words;
  if (words < minWords) minWords = words;
  if (words > maxWords) maxWords = words;
  if (chars < minChars) minChars = chars;
  if (chars > maxChars) maxChars = chars;

  if (words < 450) {
    warnings.push(`Dia ${d.day} (${d.dateKey}) curto: ${words} palavras (~${(words / 145).toFixed(1)} min)`);
  }
  if (words > 720) {
    warnings.push(`Dia ${d.day} (${d.dateKey}) longo: ${words} palavras (~${(words / 145).toFixed(1)} min)`);
  }
  if (chars > 4500) {
    errors.push(`Dia ${d.day} (${d.dateKey}) excede limite seguro do Edge TTS: ${chars} caracteres`);
  }
}

const avgWords = items.length ? Math.round(sumWords / items.length) : 0;
const estMinLow = (minWords / 148).toFixed(1);
const estMinHigh = (maxWords / 140).toFixed(1);

console.log('=== AUDITORIA DE DEVOCIONAIS ===');
console.log(`Escopo: ${targetMonth ? `Mês ${targetMonth} (${MONTHS[targetMonth - 1]})` : 'Todos os dias com história'}`);
console.log(`Dias auditados: ${items.length}`);
console.log(`Histórias únicas no catálogo global: ${seenStoryTitles.size}/365`);
console.log(`Palavras: min=${minWords}, média=${avgWords}, max=${maxWords}`);
console.log(`Caracteres TTS: min=${minChars}, max=${maxChars}`);
console.log(`Duração estimada (Francisca/Antônio -4%): ~${estMinLow} min a ~${estMinHigh} min`);
console.log(`Avisos: ${warnings.length}`);
warnings.forEach((w) => console.log('  [WARN]', w));
console.log(`Erros: ${errors.length}`);
errors.forEach((e) => console.log('  [FAIL]', e));

if (errors.length > 0) {
  process.exit(1);
}
console.log('STATUS: PASSOU 100%');
