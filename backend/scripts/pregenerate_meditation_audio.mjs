#!/usr/bin/env node
/**
 * 1CONVITE — Gerador de Áudios Pré-Gravados (Francisca & Antônio)
 * Gera MP3s prontos (Meditação + Aplicação Prática + Oração) para eliminar
 * falhas de síntese ao vivo e permitir cache semanal leve no celular.
 *
 * Exemplos de uso:
 *   node backend/scripts/pregenerate_meditation_audio.mjs --from=1 --to=7
 *   node backend/scripts/pregenerate_meditation_audio.mjs --week=current
 *   node backend/scripts/pregenerate_meditation_audio.mjs --all --voices=francisca,antonio
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { synthesizeNeuralTTS } from '../src/services/ttsService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const MEDITATIONS_PATH = path.join(ROOT, 'frontend/src/data/cafe_com_deus_365.json');
const SINTESE_PATH = path.join(ROOT, 'frontend/src/data/cafeComDeusSintese365.json');
const OUTPUT_ROOT = path.join(ROOT, 'backend/audio_meditations');

const VOICE_CONFIG = {
  francisca: 'pt-BR-FranciscaNeural',
  antonio: 'pt-BR-AntonioNeural',
};

function getDayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  return Math.max(1, Math.min(365, Math.floor(diff / 86400000)));
}

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    from: null,
    to: null,
    week: null,
    all: false,
    force: false,
    voices: ['francisca', 'antonio'],
  };
  for (const arg of args) {
    if (arg === '--all') opts.all = true;
    else if (arg === '--force') opts.force = true;
    else if (arg.startsWith('--from=')) opts.from = parseInt(arg.split('=')[1], 10);
    else if (arg.startsWith('--to=')) opts.to = parseInt(arg.split('=')[1], 10);
    else if (arg.startsWith('--week=')) opts.week = arg.split('=')[1];
    else if (arg.startsWith('--voices=')) {
      opts.voices = arg
        .split('=')[1]
        .split(',')
        .map((v) => v.trim().toLowerCase())
        .filter((v) => VOICE_CONFIG[v]);
    }
  }
  return opts;
}

function buildNarrationText(med, sin) {
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const parts = [];
  if (med.title) parts.push(`${clean(med.title)}.`);
  if (med.verse) parts.push(`Palavra do dia: ${clean(med.verse)}.`);
  if (med.reflection) parts.push(clean(med.reflection));
  if (sin?.aplicacao) {
    parts.push(`Para viver hoje: ${clean(sin.aplicacao)}.`);
  } else if (sin?.sintese) {
    parts.push(`Para guardar no coração: ${clean(sin.sintese)}.`);
  }
  if (med.prayer) {
    parts.push(`Vamos orar juntos. ${clean(med.prayer)}`);
  }
  return parts.join(' ');
}

async function main() {
  const opts = parseArgs();
  const meditations = JSON.parse(fs.readFileSync(MEDITATIONS_PATH, 'utf-8'));
  const sinteses = JSON.parse(fs.readFileSync(SINTESE_PATH, 'utf-8'));

  let startDay = 1;
  let endDay = 7;

  if (opts.all) {
    startDay = 1;
    endDay = 365;
  } else if (opts.week === 'current') {
    const today = getDayOfYear();
    const weekIdx = Math.floor((today - 1) / 7);
    startDay = weekIdx * 7 + 1;
    endDay = Math.min(365, startDay + 6);
  } else if (opts.week && !isNaN(parseInt(opts.week, 10))) {
    const w = Math.max(1, Math.min(53, parseInt(opts.week, 10)));
    startDay = (w - 1) * 7 + 1;
    endDay = Math.min(365, startDay + 6);
  } else if (opts.from || opts.to) {
    startDay = Math.max(1, opts.from || 1);
    endDay = Math.min(365, opts.to || startDay);
  }

  console.log(`[1Convite Audio] Gerando dias ${startDay} a ${endDay} para vozes: ${opts.voices.join(', ')}`);

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const voiceSlug of opts.voices) {
    const voiceFull = VOICE_CONFIG[voiceSlug];
    const dir = path.join(OUTPUT_ROOT, voiceSlug);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    for (let day = startDay; day <= endDay; day++) {
      const padded = String(day).padStart(3, '0');
      const outPath = path.join(dir, `day-${padded}.mp3`);

      if (!opts.force && fs.existsSync(outPath) && fs.statSync(outPath).size > 1024) {
        skipped++;
        continue;
      }

      const med = meditations.find((m) => Number(m.day) === day);
      const sin = sinteses.find((s) => Number(s.day) === day);
      if (!med) continue;

      const script = buildNarrationText(med, sin);
      try {
        const buffer = await synthesizeNeuralTTS({
          text: script,
          voice: voiceFull,
          rate: '-4%',
          pitch: '0%',
        });
        fs.writeFileSync(outPath, buffer);
        const kb = Math.round(buffer.length / 1024);
        console.log(`  [OK] ${voiceSlug} dia ${padded} (${kb} KB)`);
        generated++;
        // Pausa curta para não sobrecarregar o serviço
        await new Promise((r) => setTimeout(r, 350));
      } catch (err) {
        console.error(`  [ERRO] ${voiceSlug} dia ${padded}: ${err.message}`);
        failed++;
      }
    }
  }

  console.log(`[1Convite Audio] Concluído: ${generated} gerados, ${skipped} já existentes, ${failed} falhas.`);
}

main().catch((err) => {
  console.error('[1Convite Audio] Erro fatal:', err);
  process.exit(1);
});
