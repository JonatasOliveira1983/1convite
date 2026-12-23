import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join, basename } from 'path';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import crypto from 'crypto';
import https from 'https';
import dotenv from 'dotenv';
import pool from './database/pool.js';
import { LayaEngine, LAYA_MENTORES, LAYA_CONSELHOS, LAYA_ORACULO_TEMAS } from './services/layaEngine.js';
import { ragService } from './services/ragService.js';
import { mcpServer } from './services/mcpServer.js';
import { synthesizeNeuralTTS } from './services/ttsService.js';
import {
  PLANOS_1CONVITE,
  FUNNEL_OFFERS,
  PAID_EVENTS,
  PAID_STATUSES,
  getPlanById,
  getFunnelOfferById,
  isAsaasConfigured,
  isSandboxKey,
  isValidCpfCnpj,
  upsertCustomer,
  createCharge,
  getPayment,
  confirmSandboxPayment,
} from './services/asaasService.js';
import {
  isResendConfigured,
  sendWelcomeAndVouchersEmail,
  sendPixPendingEmail,
  sendLeadWelcomeEmail,
  sendInviteRedeemedEmail,
  sendFunnelAddonWelcomeEmail,
  sendConvitesPackPurchaseEmail,
  sendDevotionalBonusEmail,
  sendSubscriptionLateEmail,
  getEmailPipelineStages,
  sendPipelineTestEmail,
} from './services/resendService.js';
import {
  STANDARD_INVITE_DAYS,
  ALL_APP_ENTITLEMENTS,
  getKiwifyWebhookTokens,
  isKiwifyConfigured,
  verifyKiwifySignature,
  resolveKiwifyProduct,
  parseKiwifyWebhookPayload,
  getSubscriptionInvitesToCredit,
  getKiwifyConfigStatus,
} from './services/kiwifyService.js';

dotenv.config();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3001;

// ── SECURITY HEADERS & RATE LIMITING (HARDENING CLOUDFLARE/EXPRESS) ──
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

const rateLimitStore = new Map();
const createRateLimiter = (windowMs, maxHits) => (req, res, next) => {
  const ip = req.ip || req.headers['cf-connecting-ip'] || 'unknown';
  const key = `${req.baseUrl || ''}:${ip}`;
  const now = Date.now();
  const entry = rateLimitStore.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  rateLimitStore.set(key, entry);
  if (rateLimitStore.size > 5000) rateLimitStore.clear();
  if (entry.count > maxHits) {
    return res.status(429).json({ success: false, message: 'Muitas tentativas. Aguarde um instante e tente novamente.' });
  }
  return next();
};

app.use('/api/v1/auth', createRateLimiter(60_000, 60));
app.use('/api/v1/pagamentos/checkout', createRateLimiter(60_000, 30));
app.use('/api/v1/admin', createRateLimiter(60_000, 120));
app.use('/api/v1/arcade/trilha-luz', createRateLimiter(60_000, 90));

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:8080',
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'https://1convite.com.br',
  'https://www.1convite.com.br',
  'https://1convite.pages.dev',
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.pages.dev') || origin.endsWith('.1convite.com.br')) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true
}));

// Configurar variáveis do Blog SvelteKit (reaproveita o mesmo Turso DB do backend)
if (!process.env.DATABASE_URL && process.env.TURSO_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TURSO_DATABASE_URL;
}
if (!process.env.DATABASE_AUTH_TOKEN && process.env.TURSO_AUTH_TOKEN) {
  process.env.DATABASE_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN;
}
if (!process.env.PROTOCOL_HEADER) process.env.PROTOCOL_HEADER = 'x-forwarded-proto';
if (!process.env.HOST_HEADER) process.env.HOST_HEADER = 'x-forwarded-host';
if (!process.env.SITE_URL) process.env.SITE_URL = 'https://1convite.com.br/blog';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Montar o Blog SvelteKit (/blog) ANTES de express.json() para preservar req stream nos POSTs
const __blogHandlerPath = join(__dirname, '..', '..', 'blog', 'build', 'handler.js');
let blogMounted = false;
let blogError = null;
if (existsSync(__blogHandlerPath)) {
  try {
    const { handler: blogHandler } = await import(`file://${__blogHandlerPath.replace(/\\/g, '/')}`);
    app.use((req, res, next) => {
      if (req.path === '/blog' || req.path.startsWith('/blog/')) {
        return blogHandler(req, res, next);
      }
      return next();
    });
    blogMounted = true;
    console.log('[Blog] Handler SvelteKit montado em /blog');
  } catch (err) {
    blogError = err.message;
    console.error('[Blog] Falha ao carregar handler do blog:', err.message);
  }
} else {
  blogError = `Not found: ${__blogHandlerPath}`;
}

app.use(express.json({
  limit: '50mb',
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Helper wrappers around pool.query (resilientes no dev local)
const dbRun = async (query, params = []) => {
  try {
    return await pool.query(query, params);
  } catch (err) {
    console.warn('[DB Query Warning]:', err.message);
    return { rows: [], rowCount: 0 };
  }
};
const dbGet = async (query, params = []) => {
  try {
    const { rows } = await pool.query(query, params);
    return rows[0] || null;
  } catch (err) {
    console.warn('[DB Get Warning]:', err.message);
    return null;
  }
};
const dbAll = async (query, params = []) => {
  try {
    const { rows } = await pool.query(query, params);
    return rows || [];
  } catch (err) {
    console.warn('[DB All Warning]:', err.message);
    return [];
  }
};

// Instância do motor LAYA nativo
const layaEngine = new LayaEngine(dbRun, dbGet, dbAll);

// ── MIGRATIONS: criar tabelas se não existirem ──
async function ensureTables() {
  try {
    const client = await pool.connect();
    try {
      const isTurso = pool.isTurso;
      const file1 = isTurso ? '../migrations/001_initial_sqlite.sql' : '../migrations/001_initial.sql';
      const file2 = isTurso ? '../migrations/002_laya_knowledge_base_sqlite.sql' : '../migrations/002_laya_knowledge_base.sql';

      const runStatements = async (sqlText) => {
        const cleanContent = sqlText
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/--.*$/gm, '');

        const statements = cleanContent
          .split(';')
          .map(s => s.trim())
          .filter(s => s.length > 0);

        for (const st of statements) {
          if (st) await client.query(st);
        }
      };

      const sql1 = readFileSync(join(__dirname, file1), 'utf-8');
      await runStatements(sql1);

      const pathLayaSql = join(__dirname, file2);
      if (existsSync(pathLayaSql)) {
        const sql2 = readFileSync(pathLayaSql, 'utf-8');
        await runStatements(sql2);
      }

      // Tabelas de Gestão de Vouchers e Acessos (Admin / Auth)
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_vouchers (
          code TEXT PRIMARY KEY,
          max_uses INTEGER DEFAULT 1,
          used_count INTEGER DEFAULT 0,
          days_valid INTEGER DEFAULT 365,
          active INTEGER DEFAULT 1,
          notes TEXT,
          created_at TEXT
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_acessos_usuarios (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          contact TEXT UNIQUE NOT NULL,
          password TEXT,
          type TEXT DEFAULT 'gratis',
          plan TEXT,
          vip_code TEXT,
          expiry_timestamp TEXT,
          created_at TEXT,
          last_login TEXT,
          access_count INTEGER DEFAULT 1
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_pagamentos_asaas (
          payment_id TEXT PRIMARY KEY,
          order_id TEXT NOT NULL,
          plan_id TEXT NOT NULL,
          customer_name TEXT NOT NULL,
          customer_email TEXT NOT NULL,
          customer_cpf TEXT,
          customer_phone TEXT,
          asaas_customer_id TEXT,
          billing_type TEXT DEFAULT 'PIX',
          value_cents INTEGER NOT NULL,
          status TEXT DEFAULT 'PENDING',
          invoice_url TEXT,
          vouchers_json TEXT,
          email_sent INTEGER DEFAULT 0,
          email_error TEXT,
          paid_at TEXT,
          created_at TEXT NOT NULL
        )
      `);
      try {
        await client.query(`ALTER TABLE tb_pagamentos_asaas ADD COLUMN email_error TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_pagamentos_asaas ADD COLUMN entitlements_json TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_pagamentos_asaas ADD COLUMN funnel_stage TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_acessos_usuarios ADD COLUMN entitlements_json TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_acessos_usuarios ADD COLUMN avatar TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_acessos_usuarios ADD COLUMN genero TEXT DEFAULT 'homem'`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_acessos_usuarios ADD COLUMN blocked INTEGER DEFAULT 0`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_vouchers ADD COLUMN gifted_by_name TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_vouchers ADD COLUMN owner_email TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_vouchers ADD COLUMN redeemed_by_name TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_vouchers ADD COLUMN redeemed_by_email TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_vouchers ADD COLUMN redeemed_at TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_pagamentos_asaas ADD COLUMN quantity INTEGER DEFAULT 1`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_acessos_usuarios ADD COLUMN kiwify_subscription_id TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_acessos_usuarios ADD COLUMN subscription_status TEXT`);
      } catch {}
      try {
        await client.query(`ALTER TABLE tb_vouchers ADD COLUMN source_order_id TEXT`);
      } catch {}

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_kiwify_webhooks (
          id TEXT PRIMARY KEY,
          event_key TEXT UNIQUE,
          order_id TEXT,
          webhook_event_type TEXT NOT NULL,
          order_status TEXT,
          subscription_id TEXT,
          product_id TEXT,
          product_name TEXT,
          customer_email TEXT,
          result TEXT NOT NULL,
          details TEXT,
          payload_json TEXT,
          created_at TEXT NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_kiwify_orders (
          order_id TEXT PRIMARY KEY,
          subscription_id TEXT,
          product_key TEXT,
          product_id TEXT,
          customer_email TEXT NOT NULL,
          customer_name TEXT,
          status TEXT NOT NULL,
          is_renewal INTEGER DEFAULT 0,
          fulfilled INTEGER DEFAULT 0,
          revoked INTEGER DEFAULT 0,
          vouchers_json TEXT,
          access_until TEXT,
          email_sent INTEGER DEFAULT 0,
          email_error TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);

      // Tabelas do módulo TemploFit (evolução, histórico de sessões, cargas, peso e rotinas)
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_templofit_sessoes (
          id TEXT PRIMARY KEY,
          user_contact TEXT NOT NULL,
          rotina_id TEXT NOT NULL,
          rotina_titulo TEXT NOT NULL,
          fase TEXT DEFAULT 'fase-1',
          duracao_minutos INTEGER DEFAULT 15,
          calorias INTEGER DEFAULT 120,
          volume_kg REAL DEFAULT 0,
          series_json TEXT,
          created_at TEXT NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_templofit_metricas (
          id TEXT PRIMARY KEY,
          user_contact TEXT NOT NULL,
          peso_kg REAL NOT NULL,
          created_at TEXT NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_templofit_rotinas_custom (
          id TEXT PRIMARY KEY,
          user_contact TEXT NOT NULL,
          titulo TEXT NOT NULL,
          categoria TEXT DEFAULT 'custom',
          nivel TEXT DEFAULT 'Personalizado',
          exercicios_json TEXT NOT NULL,
          created_at TEXT NOT NULL
        )
      `);

      // Tabelas de Gamificação (Chaminhas & Lojinha do Reino), Mulher Virtuosa e Biblioteca do Pregador
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_gamificacao (
          user_contact TEXT PRIMARY KEY,
          chaminhas INTEGER DEFAULT 0,
          itens_desbloqueados TEXT DEFAULT '[]',
          updated_at TEXT NOT NULL
        )
      `);

      // Memória persistente unificada por usuário para todos os módulos (Bíblia, IDE, Café com Deus, Trilha, Mulher Virtuosa)
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_usuario_estado_modulos (
          user_contact TEXT NOT NULL,
          module_key TEXT NOT NULL,
          state_json TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          PRIMARY KEY (user_contact, module_key)
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_mulher_virtuosa (
          id TEXT PRIMARY KEY,
          user_contact TEXT NOT NULL,
          tipo TEXT NOT NULL,
          titulo TEXT NOT NULL,
          conteudo TEXT,
          horario TEXT,
          concluido INTEGER DEFAULT 0,
          created_at TEXT NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_pregador_esbocos (
          id TEXT PRIMARY KEY,
          user_contact TEXT NOT NULL,
          titulo TEXT NOT NULL,
          tema TEXT DEFAULT 'Geral',
          versiculo TEXT,
          introducao TEXT,
          pontos_json TEXT,
          ilustracao TEXT,
          conclusao TEXT,
          created_at TEXT NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_trilhas_usuarios (
          user_contact TEXT PRIMARY KEY,
          trilha_ativa TEXT NOT NULL,
          dia_progresso INTEGER DEFAULT 1,
          updated_at TEXT NOT NULL
        )
      `);

      // Tabelas de Convites Diários Rastreáveis & Metas do Próximo (Reflexão Diária 3 Passos)
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_convites_diarios (
          code TEXT PRIMARY KEY,
          user_contact TEXT NOT NULL,
          sender_name TEXT NOT NULL,
          recipient_name TEXT DEFAULT '',
          day_number INTEGER NOT NULL,
          template_id TEXT DEFAULT 'palavra',
          tag TEXT DEFAULT '1CONVITE',
          title TEXT DEFAULT '',
          quote_text TEXT NOT NULL,
          verse_ref TEXT DEFAULT '',
          bg_id TEXT DEFAULT '',
          bg_url TEXT DEFAULT '',
          channel TEXT DEFAULT 'whatsapp',
          clicks_count INTEGER DEFAULT 0,
          views_count INTEGER DEFAULT 0,
          listened_count INTEGER DEFAULT 0,
          responded_count INTEGER DEFAULT 0,
          last_response_type TEXT DEFAULT '',
          last_response_message TEXT DEFAULT '',
          last_activity_at TEXT,
          created_at TEXT NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_convites_metas (
          user_contact TEXT PRIMARY KEY,
          period TEXT NOT NULL DEFAULT 'semanal',
          target_count INTEGER NOT NULL DEFAULT 5,
          focus_note TEXT DEFAULT '',
          updated_at TEXT NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_convites_eventos (
          id TEXT PRIMARY KEY,
          convite_code TEXT NOT NULL,
          event_type TEXT NOT NULL,
          responder_name TEXT DEFAULT '',
          response_type TEXT DEFAULT '',
          response_message TEXT DEFAULT '',
          created_at TEXT NOT NULL
        )
      `);

      // Tabelas competitivas do Arcade — Chaminha: Trilha da Luz (Ranking Global/Semanal & Duelos 1x1)
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_trilha_luz_scores (
          id TEXT PRIMARY KEY,
          user_email TEXT NOT NULL,
          player_name TEXT NOT NULL,
          score INTEGER NOT NULL,
          level_reached INTEGER DEFAULT 1,
          stars INTEGER DEFAULT 1,
          mode TEXT DEFAULT 'solo',
          created_at TEXT NOT NULL
        )
      `);
      await client.query(`CREATE INDEX IF NOT EXISTS idx_trilha_scores_score ON tb_trilha_luz_scores (score DESC)`);
      await client.query(`CREATE INDEX IF NOT EXISTS idx_trilha_scores_email ON tb_trilha_luz_scores (user_email)`);
      await client.query(`CREATE INDEX IF NOT EXISTS idx_trilha_scores_created ON tb_trilha_luz_scores (created_at)`);

      // Tabela de Ranking do Arcade — Chaminha Bros.
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_chaminha_bros_scores (
          id TEXT PRIMARY KEY,
          user_email TEXT NOT NULL,
          player_name TEXT NOT NULL,
          score INTEGER NOT NULL,
          worlds_cleared INTEGER DEFAULT 0,
          stages_cleared INTEGER DEFAULT 1,
          hero TEXT DEFAULT 'chaminha',
          created_at TEXT NOT NULL
        )
      `);
      await client.query(`CREATE INDEX IF NOT EXISTS idx_bros_scores_score ON tb_chaminha_bros_scores (score DESC)`);
      await client.query(`CREATE INDEX IF NOT EXISTS idx_bros_scores_email ON tb_chaminha_bros_scores (user_email)`);

      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_trilha_luz_duels (
          code TEXT PRIMARY KEY,
          challenger_email TEXT NOT NULL,
          challenger_name TEXT NOT NULL,
          challenger_score INTEGER NOT NULL,
          challenger_level INTEGER DEFAULT 1,
          opponent_email TEXT DEFAULT '',
          opponent_name TEXT DEFAULT '',
          opponent_score INTEGER DEFAULT 0,
          opponent_level INTEGER DEFAULT 1,
          level_id INTEGER DEFAULT 1,
          status TEXT NOT NULL DEFAULT 'pending',
          winner_email TEXT DEFAULT '',
          winner_name TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          completed_at TEXT DEFAULT ''
        )
      `);
      await client.query(`CREATE INDEX IF NOT EXISTS idx_trilha_duels_challenger ON tb_trilha_luz_duels (challenger_email)`);
      await client.query(`CREATE INDEX IF NOT EXISTS idx_trilha_duels_opponent ON tb_trilha_luz_duels (opponent_email)`);

      // Tabela estruturada dos 365 Devocionais vinculados ao calendário (12 Trilhas Mensais)
      await client.query(`
        CREATE TABLE IF NOT EXISTS tb_devocionais_365 (
          day INTEGER PRIMARY KEY,
          month INTEGER NOT NULL,
          day_of_month INTEGER NOT NULL,
          date_key TEXT NOT NULL,
          month_theme TEXT NOT NULL,
          title TEXT NOT NULL,
          verse TEXT NOT NULL,
          verse_ref TEXT DEFAULT '',
          reflection TEXT NOT NULL,
          sintese TEXT DEFAULT '',
          aplicacao TEXT DEFAULT '',
          prayer TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);

      // Garante registro persistente para o Administrador Mestre na tabela tb_acessos_usuarios
      const adminRow = await client.query('SELECT id FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [ADMIN_EMAIL]);
      if (!adminRow.rows || adminRow.rows.length === 0) {
        const nowIso = new Date().toISOString();
        await client.query(
          `INSERT INTO tb_acessos_usuarios (id, name, contact, password, type, plan, entitlements_json, genero, created_at, last_login, access_count)
           VALUES ($1, $2, $3, $4, 'admin', $5, $6, 'homem', $7, $8, 1)`,
          ['usr_admin_master', 'Jonatas', ADMIN_EMAIL, ADMIN_PASS, 'Administrador Mestre', JSON.stringify(['ebooks', 'pregador', 'mulher_virtuosa']), nowIso, nowIso]
        );
      }

      // Seed inicial de vouchers padrão caso a tabela esteja vazia
      const vCount = await client.query('SELECT COUNT(*) as total FROM tb_vouchers');
      const totalVouchers = Number(vCount.rows?.[0]?.total || 0);
      if (totalVouchers === 0) {
        const nowIso = new Date().toISOString();
        const defaults = [
          ['REINO1A', 100, 0, 365, 1, 'Código de Boas-Vindas do Reino (1 Ano)', nowIso],
          ['VIP2026', 50, 0, 365, 1, 'Voucher Promocional de Lançamento 2026 (1 Ano)', nowIso],
          ['FAMILIA1C', 10, 0, 365, 1, 'Acesso Especial para Família (1 Ano)', nowIso],
        ];
        for (const v of defaults) {
          await client.query(
            'INSERT INTO tb_vouchers (code, max_uses, used_count, days_valid, active, notes, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            v
          );
        }
      }

      console.log('[DB] Tabelas 1Convite, LAYA & Admin/Vouchers verificadas com sucesso');
    } finally {
      client.release();
    }
  } catch (err) {
    console.warn('[DB] Aviso na verificação de tabelas:', err.message);
  }
}

// Seed data (runs only when tables are empty)
async function seedData() {
  // Insere o progresso inicial se não existir
  const user = await dbGet('SELECT * FROM tb_usuario_progresso LIMIT 1');
  if (!user) {
    await dbRun(
      "INSERT INTO tb_usuario_progresso (dia_atual, checkpoint_completado, status_plano, nome, email, avatar) VALUES (1, false, 'FREE', 'Membro Convidado', 'membro@1convite.com', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80')"
    );
  }

  // Preenche a tabela tb_matriz_diaria (se vazio)
  const countRow = await dbGet('SELECT COUNT(*) as count FROM tb_matriz_diaria');
  if (Number(countRow.count) === 0) {
    console.log('Populando tabela de 365 dias...');
    const reais = [
      {
        dia_id: 1,
        pilar_origem: 'PROPÓSITO_M2414',
        codigo_verbal: 'Código 01: O Reino começa no quintal da sua casa.',
        versiculo_chave: 'E este evangelho do reino será pregado em todo o mundo como testemunho a todas as nações, então, virá o fim. - Mateus 24:14',
        texto_reflexao: 'O evangelismo eficaz não começa em outra nação, mas no próximo contato que você fizer hoje. Note quem está ao seu redor no agora de Deus e faça uma conexão real. \n\n📖 HISTÓRIA CRISTÃ REAL:\nEdward Kimball era um simples professor voluntário de escola dominical. Em 1855, ele decidiu fazer uma conexão simples no quintal de sua casa: entrou na sapataria onde um jovem de 17 anos trabalhava para falar sobre Cristo. Esse jovem era Dwight L. Moody, que veio a pregar para milhões e fundou grandes instituições cristãs. O impacto mundial de Moody começou com a conexão intencional de Kimball em uma sapataria comum.',
        texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração de Ação de Graças e Propósito"
Duração aproximada: 3 a 4 minutos

Trilha de fundo sugerida: Tom suave, seguro e focado. Sem desespero, com tom de certeza e autoridade espiritual.

🟢 1. O Ponto de Partida: Ação de Graças pelo Hoje
(Tom de voz: Calmo, grato, pausado)

Repita comigo em seu coração ou em alta voz:

"Pai, a Ti rendo graças.

Obrigado porque o Senhor é bom e sempre me ouve.

(Pausa de 3 segundos)

Agradeço pela oportunidade de despertar para mais este dia incrível.

Obrigado pelo ar nos meus pulmões, pelo pão na minha mesa e por esta nova chance de viver."

🟡 2. O Alinhamento: Tudo o que Tenho é Suficiente
(Inspirado na Multiplicação dos Pães - Marcos 6:41)

"Senhor, assim como Jesus não olhou para a escassez dos cinco pães e dois peixes, mas ergueu os olhos para o céu e deu graças... eu entrego nas Tuas mãos o que eu tenho hoje.

(Pausa de 4 segundos)

Não vou reclamar do que me falta. Eu abençoo o pouco ou o muito que está nas minhas mãos agora, sabendo que a Tua graça multiplica o meu esforço."

🟠 3. O Propósito e o Mover no Agora
(Tom de voz: Firme, consciente, de governo)

"Pai, o meu dia não será em vão.

Eu desperto hoje para trabalhar alinhado ao meu propósito e à visão do Teu Reino.

(Pausa de 3 segundos)

Dá-me olhos para notar as pessoas ao meu redor.

Usa a minha vida como um testemunho vivo. Que onde eu colocar as minhas mãos, haja bênção, sabedoria e multiplicação."

🔴 4. A Selagem do Convite
(Tom de voz: Decidido, pronto para a ação)

"Eu não andarei ansioso pelo amanhã.

Eu tomo posse da vitória e da paz que já foram conquistadas na cruz.

Em nome de Jesus, o meu dia está abençoado.

Amém!"`,
        url_audio_meditacao: '/piano.mp3'
      },
      {
        dia_id: 2,
        pilar_origem: 'RECOMPENSA_AP321',
        codigo_verbal: 'Código 02: Desfrute da vitória que você não teve que conquistar.',
        versiculo_chave: 'Ao vencedor darei o direito de sentar-se comigo em meu trono, assim como eu também venci e sentei-me com meu Pai em seu trono. - Apocalipse 3:21',
        texto_reflexao: 'A ansiedade morre quando você entende que a batalha principal já foi ganha. Você não trabalha para ser aceito, mas opera a partir da vitória consumada. Descanse nesse sábado eterno. \n\n📖 HISTÓRIA CRISTÃ REAL:\nMartinho Lutero viveu anos sob severa angústia e culpa em um mosteiro agostiniano, tentando alcançar a aceitação de Deus através de jejuns, vigílias e autoflagelação sem sucesso. Ao estudar a epístola aos Romanos na torre do mosteiro, ele teve a revelação de que a salvação é um presente gratuito de Deus aceito pela fé. Lutero parou de lutar para conquistar o céu e pôde finalmente descansar na vitória consumada por Jesus Cristo.',
        texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração do Descanse na Vitória"
Duração aproximada: 3 minutos

Trilha de fundo sugerida: Tom suave, seguro e focado. Sem desespero, com tom de certeza e autoridade espiritual.

🟢 1. O Ponto de Partida: Ação de Graças pela Vitória
(Tom de voz: Calmo, grato, pausado)

Repita comigo em seu coração ou em alta voz:

"Pai, eu Te dou graças.

Obrigado porque a batalha principal já foi ganha por Jesus na cruz.

(Pausa de 3 segundos)

Agradeço porque meu valor não vem do meu esforço humano, mas do Teu amor gratuito.

Eu recebo hoje a Tua paz que excede todo o entendimento."

🟡 2. O Alinhamento: Assentado no Trono (Inspirado em Apocalipse 3:21)

"Senhor, assim como Martinho Lutero compreendeu que a aceitação vem pela fé e não por autoflagelação ou ativismo... eu paro de lutar para ser aceito.

(Pausa de 4 segundos)

Eu me assento na Tua vitória hoje. Eu sou Teu filho, e o Teu favor me basta agora."

🟠 3. O Propósito e o Mover no Agora
(Tom de voz: Firme, consciente, de governo)

"Pai, eu não andarei aflito para provar meu valor para os outros hoje.

Tudo o que eu fizer fluirá a partir do descanso e da certeza da minha herança.

(Pausa de 3 segundos)

Que as minhas atitudes reflitam a segurança de quem já venceu com Cristo.

Que eu traga paz e justiça aos ambientes onde eu pisar."

🔴 4. A Selagem do Convite
(Tom de voz: Decidido, pronto para a ação)

"Eu declaro cancelada toda ansiedade de desempenho na minha vida.

Estou livre para amar, servir e compartilhar sem medo.

Em nome de Jesus, o meu dia está guardado.

Amém!"`,
        url_audio_meditacao: '/piano.mp3'
      },
      {
        dia_id: 3,
        pilar_origem: 'PROPÓSITO_M2414',
        codigo_verbal: 'Código 03: Pague um café para comprar um tempo de atenção.',
        versiculo_chave: 'Ninguém tem maior amor do que este: de dar alguém a própria vida pelos seus amigos. - João 15:13',
        texto_reflexao: 'Um convite intencional demonstra valor. Pagar um café ou dedicar 15 minutos para ouvir alguém genuinamente é doar um fragmento da sua vida pelo outro. \n\n📖 HISTÓRIA CRISTÃ REAL:\nC. S. Lewis, autor das Crônicas de Nárnia e um dos intelectuais mais famosos do século XX, recebia milhares de cartas de leitores do mundo inteiro. Ele estabeleceu como prioridade pessoal responder a cada uma delas à mão, dedicando horas de suas manhãs para acolher dúvidas de crianças e desconhecidos. Lewis preferia sacrificar seu tempo acadêmico para doar atenção focada e individual, sabendo que ouvir e responder a um irmão era servir a Cristo.',
        texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração do Tempo como Oferta"
Duração aproximada: 3 minutos

Trilha de fundo sugerida: Tom suave, seguro e focado. Sem desespero, com tom de certeza e autoridade espiritual.

🟢 1. O Ponto de Partida: Ação de Graças pela Atenção
(Tom de voz: Calmo, grato, pausado)

Repita comigo em seu coração ou em alta voz:

"Pai, a Ti rendo graças.

Obrigado por este momento de silêncio e por me ouvir com total atenção.

(Pausa de 3 segundos)

Agradeço porque diante de Ti eu posso desacelerar sem culpa.

Obrigado porque o Senhor nunca tem pressa para comigo."

🟡 2. O Alinhamento: Consagração do Tempo (Inspirado em João 15:13)

"Senhor, assim como C.S. Lewis sacrificou seu tempo acadêmico para responder com atenção e amor a cada carta de crianças desconhecidas... eu coloco o meu tempo em Tuas mãos.

(Pausa de 4 segundos)

A minha vida não é medida pelo meu relógio, mas pelo amor que dedico.

Entrego o meu dia para ser uma oferta de amor ao meu próximo."

🟠 3. O Propósito e o Mover no Agora
(Tom de voz: Firme, consciente, de governo)

"Pai, ajuda-me a não olhar apenas para as minhas telas hoje.

Dá-me sensibilidade para notar quem precisa de atenção.

(Pausa de 3 segundos)

Eu escolho parar e ouvir com o coração a pessoa que o Senhor colocar no meu caminho.

Serei a presença de Cristo para o meu próximo no agora."

🔴 4. A Selagem do Convite
(Tom de voz: Decidido, pronto para a ação)

"Eu não serei escravo da pressa hoje.

Eu tomo posse da paz e da presença do Senhor em cada conversa.

Em nome de Jesus, o meu dia está consagrado.

Amém!"`,
        url_audio_meditacao: '/piano.mp3'
      },
      {
        dia_id: 4,
        pilar_origem: 'RECOMPENSA_AP321',
        codigo_verbal: 'Código 04: A pressa é uma mentira que tenta roubar a sua eternidade.',
        versiculo_chave: 'Portanto, resta ainda um descanso sabático para o povo de Deus. - Hebreus 4:9',
        texto_reflexao: 'A pressa e o ativismo tentam nos convencer de que nosso valor vem da nossa produtividade. Acalme o seu coração no Agora. Respire fundo, e sinta o repouso divino de Apocalipse 3:21. \n\n📖 HISTÓRIA CRISTÃ REAL:\nEric Liddell, velocista escocês e cristão fervoroso, descobriu que as eliminatórias dos 100 metros nas Olimpíadas de Paris em 1924 seriam realizadas em um domingo. Ele se recusou a correr, afirmando que o Dia do Senhor era sagrado para o descanso e adoração. Liddell sofreu imensa rejeição pública, mas manteve sua decisão. Dias depois, correu a prova de 400 metros (distância para a qual não havia treinado tanto) e conquistou a medalha de ouro olímpica estabelecendo um novo recorde mundial.',
        texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração do Descanso da Alma"
Duração aproximada: 3 minutos

Trilha de fundo sugerida: Tom suave, seguro e focado. Sem desespero, com tom de certeza e autoridade espiritual.

🟢 1. O Ponto de Partida: Ação de Graças pelo Sábado
(Tom de voz: Calmo, grato, pausado)

Repita comigo em seu coração ou em alta voz:

"Pai, a Ti rendo graças.

Obrigado por providenciar um descanso sabático para o Teu povo.

(Pausa de 3 segundos)

Agradeço porque o Senhor renova as minhas forças no silêncio.

Obrigado por me lembrar de que a minha produtividade não determina o meu valor."

🟡 2. O Alinhamento: O Sábado do Coração (Inspirado em Hebreus 4:9)

"Senhor, assim como Eric Liddell abriu mão da glória olímpica no domingo para honrar o Teu descanso... eu decido parar agora.

(Pausa de 4 segundos)

Eu calo o barulho das minhas preocupações.

O Senhor sustenta o meu amanhã enquanto eu descanso na Tua presença hoje."

🟠 3. O Propósito e o Mover no Agora
(Tom de voz: Firme, consciente, de governo)

"Pai, eu rejeito todo o cansaço e esgotamento mental.

Eu escolho focar na Tua graça e no Teu refrigério.

(Pausa de 3 segundos)

Que este tempo de descanso recarregue as minhas energias para servir melhor.

Que eu leve leveza e paz a todos ao meu redor."

🔴 4. A Selagem do Convite
(Tom de voz: Decidido, pronto para a ação)

"Eu tomo posse da promessa do descanso eterno em Cristo.

O meu amanhã está seguro em Tuas mãos.

Em nome de Jesus, eu declaro meu coração em paz.

Amém!"`,
        url_audio_meditacao: '/piano.mp3'
      },
      {
        dia_id: 5,
        pilar_origem: 'PROPÓSITO_M2414',
        codigo_verbal: 'Código 05: A conexão real vence o algoritmo digital.',
        versiculo_chave: 'E não nos cansemos de fazer o bem, pois no tempo próprio colheremos, se não desanimarmos. - Gálatas 6:9',
        texto_reflexao: 'Substitua 10 minutos de feed infinito por uma mensagem direcionada a um amigo ou familiar que você não vê há tempos. Um convite sincero é uma semente do Reino. \n\n📖 HISTÓRIA CRISTÃ REAL:\nDietrich Bonhoeffer, pastor luterano que se opôs ativamente ao regime de Hitler, organizou um seminário clandestino em Finkenwalde. Longe da propaganda em massa do Estado nazista, ele reuniu pastores em uma comunidade real e física descrita em seu livro "Vida em Comunhão". Ele defendia que a comunhão real, física e o partir do pão face a face tinham o poder de sustentar a fé viva contra qualquer barulho artificial do mundo moderno.',
        texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração da Conexão Real"
Duração aproximada: 3 minutos

Trilha de fundo sugerida: Tom suave, seguro e focado. Sem desespero, com tom de certeza e autoridade espiritual.

🟢 1. O Ponto de Partida: Ação de Graças pela Comunhão
(Tom de voz: Calmo, grato, pausado)

Repita comigo em seu coração ou em alta voz:

"Pai, a Ti rendo graças.

Obrigado pelos amigos, pela família e pelas conexões reais.

(Pausa de 3 segundos)

Agradeço pela bênção de partilhar a vida face a face com outras pessoas.

Obrigado por me resgatar do isolamento e da distração digital."

🟡 2. O Alinhamento: Comunhão Verdadeira (Inspirado em Gálatas 6:9)

"Senhor, assim como Dietrich Bonhoeffer liderou uma comunidade física e real em Finkenwalde para resistir à propaganda e ao caos... eu escolho a realidade hoje.

(Pausa de 4 segundos)

Prefiro a presença ao feed infinito.

Abençoo cada pessoa com quem falarei hoje com palavras de vida."

🟠 3. O Propósito e o Mover no Agora
(Tom de voz: Firme, consciente, de governo)

"Pai, eu não me cansarei de fazer o bem.

Substituirei a pressa das telas pelo abraço e pelo tempo dedicado.

(Pausa de 3 segundos)

Usa a minha presença física para trazer conforto e encorajamento a quem precisa.

Serei um canal do Teu amor em conexões genuínas."

🔴 4. A Selagem do Convite
(Tom de voz: Decidido, pronto para a ação)

"Eu quebro toda barreira digital que me afasta do meu próximo.

A minha vida frutificará em relacionamentos intencionais.

Em nome de Jesus, o meu dia está sob a bênção da comunhão.

Amém!"`,
        url_audio_meditacao: '/piano.mp3'
      },
      {
        dia_id: 6,
        pilar_origem: 'RECOMPENSA_AP321',
        codigo_verbal: 'Código 06: Sentar no trono exige aprender a descansar.',
        versiculo_chave: 'Na tranquilidade e na confiança está a vossa força. - Isaías 30:15',
        texto_reflexao: 'Os governantes do Reino não andam ansiosos ou apressados. Eles confiam na soberania e descansam em Deus. Encontre a força do governo próprio no desfrute espiritual. \n\n📖 HISTÓRIA CRISTÃ REAL:\nGeorge Müller, que cuidou de mais de 10 mil órfãos na Bristol do século XIX, comprometeu-se a nunca pedir recursos a homens, mas sim orar e descansar em Deus. Diversas vezes o orfanato amanheceu sem um único pedaço de pão. Müller pedia às crianças que se assentassem à mesa e orava dando graças. Invariavelmente, minutos depois, padeiros ou leiteiros locais batiam à porta doando alimentos devido a imprevistos na entrega ou a toques de Deus em seus corações.',
        texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração do Descanso da Confiança"
Duração aproximada: 3 minutos

Trilha de fundo sugerida: Tom suave, seguro e focado. Sem desespero, com tom de certeza e autoridade espiritual.

🟢 1. O Ponto de Partida: Ação de Graças pela Provisão
(Tom de voz: Calmo, grato, pausado)

Repita comigo em seu coração ou em alta voz:

"Pai, a Ti rendo graças.

Obrigado porque o Senhor é o meu provedor e nada me faltará.

(Pausa de 3 segundos)

Agradeço porque as Tuas promessas são fiéis e o Senhor cuida de cada detalhe.

Obrigado pela paz de saber que minhas necessidades estão supridas."

🟡 2. O Alinhamento: A Provisão na Mesa (Inspirado em Isaías 30:15)

"Senhor, assim como George Müller deu graças diante de pratos vazios na mesa dos órfãos confiando na Tua fidelidade... eu dou graças agora pela provisão que virá.

(Pausa de 4 segundos)

Não andarei ansioso por recursos.

Na tranquilidade e na confiança está a minha força."

🟠 3. O Propósito e o Mover no Agora
(Tom de voz: Firme, consciente, de governo)

"Pai, eu rejeito todo o medo de escassez hoje.

Eu governo sobre minhas finanças e meu futuro com sabedoria do Reino.

(Pausa de 3 segundos)

Usa a minha vida para abençoar e suprir outros em generosidade.

Que eu colha sabedoria e multiplicação onde eu investir o meu esforço."

🔴 4. A Selagem do Convite
(Tom de voz: Decidido, pronto para a ação)

"Eu declaro cancelada toda ansiedade de futuro em nome de Jesus.

O meu suprimento diário está garantido pela cruz.

Em nome de Jesus, a minha casa está abençoada.

Amém!"`,
        url_audio_meditacao: '/piano.mp3'
      },
      {
        dia_id: 7,
        pilar_origem: 'PROPÓSITO_M2414',
        codigo_verbal: 'Código 07: O Reino é construído sobre mesas e refeições.',
        versiculo_chave: 'E eles, perseverando unânimes todos os dias no templo, e partindo o pão em casa, comiam juntos com alegria e singeleza de coração. - Atos 2:46',
        texto_reflexao: 'Abra a porta da sua casa ou convide alguém para uma refeição. A comunhão de mesa é o método mais poderoso de pregar o evangelho de Mateus 24:14 no dia a dia. \n\n📖 HISTÓRIA CRISTÃ REAL:\nJohn Wesley, líder do avivamento do século XVIII que transformou a Inglaterra, organizou a igreja primitiva em pequenas células de comunhão em casas chamadas de "Classes". Nelas, os primeiros metodistas comiam juntos nas chamadas "Festas de Amor" (Ágapes), confessavam suas lutas e oravam uns pelos outros ao redor de mesas simples. O poder transformador que espalhou o evangelho não residia nos grandes templos, mas nas mesas compartilhadas.',
        texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração do Banquete da Mesa"
Duração aproximada: 3 minutos

Trilha de fundo sugerida: Tom suave, seguro e focado. Sem desespero, com tom de certeza e autoridade espiritual.

🟢 1. O Ponto de Partida: Ação de Graças pela Mesa
(Tom de voz: Calmo, grato, pausado)

Repita comigo em seu coração ou em alta voz:

"Pai, a Ti rendo graças.

Obrigado pela alegria do pão partilhado e pela comunhão de mesa.

(Pausa de 3 segundos)

Agradeço pela simplicidade de coração e pela união com meus irmãos.

Obrigado pela oportunidade de acolher pessoas em minha vida."

🟡 2. O Alinhamento: A Festa do Amor (Inspirado em Atos 2:46)

"Senhor, assim como a igreja primitiva e as Classes de John Wesley se reuniam nas casas para partilhar o pão com alegria... eu consagro a minha mesa hoje.

(Pausa de 4 segundos)

Que a minha casa seja um altar do Teu amor.

Eu abro espaço para a reconciliação, a cura e a hospitalidade sincera."

🟠 3. O Propósito e o Mover no Agora
(Tom de voz: Firme, consciente, de governo)

"Pai, ajuda-me a ir além do ativismo religioso hoje.

Usa a comunhão de mesa para curar feridas e resgatar vidas.

(Pausa de 3 segundos)

Dá-me um coração generoso para acolher e compartilhar o meu pão.

Que o meu lar seja o ponto de partida do Teu Reino."

🔴 4. A Selagem do Convite
(Tom de voz: Decidido, pronto para a ação)

"Eu declaro a minha mesa santificada e cheia de alegria espiritual.

O evangelho do Reino se espalhará através do meu convite.

Em nome de Jesus, a minha mesa está abençoada.

Amém!"`,
        url_audio_meditacao: '/piano.mp3'
      }
    ];

    const insertDiaria = 'INSERT INTO tb_matriz_diaria (dia_id, pilar_origem, codigo_verbal, versiculo_chave, texto_reflexao, texto_meditacao, url_audio_meditacao) VALUES ($1, $2, $3, $4, $5, $6, $7)';

    for (let i = 1; i <= 365; i++) {
      const realDay = reais.find(r => r.dia_id === i);
      if (realDay) {
        await dbRun(insertDiaria, [
          realDay.dia_id, realDay.pilar_origem, realDay.codigo_verbal,
          realDay.versiculo_chave, realDay.texto_reflexao, realDay.texto_meditacao,
          realDay.url_audio_meditacao
        ]);
      } else {
        const isProposito = i % 2 !== 0;
        const pilar = isProposito ? 'PROPÓSITO_M2414' : 'RECOMPENSA_AP321';
        const codigo = isProposito
          ? `Código ${String(i).padStart(2, '0')}: Conexão intencional gera o fruto da eternidade.`
          : `Código ${String(i).padStart(2, '0')}: Seu valor não está na sua pressa, mas na sua herança.`;
        const versiculo = isProposito
          ? 'E disse-lhes: Ide por todo o mundo, pregai o evangelho a toda criatura. - Marcos 16:15'
          : 'Aquele que vencer herdará todas as coisas; e eu serei seu Deus, e ele será meu filho. - Apocalipse 21:7';
        const reflexao = isProposito
          ? `O dia ${i} convida você a ir além do seu círculo de conforto. Notar as pessoas e fazer convites de coração aberto é trazer o Reino de Deus à terra em gestos simples.`
          : `Hoje, no dia ${i}, lembre-se de que sentar no trono significa reinar em paz. Pare, respire no silêncio e desfrute da abundância do amor que já preenche a sua identidade.`;
        const meditacao_gen = `Respire fundo... e concentre-se na presença divina do Dia ${i}. Deixe de lado os ruídos e conecte-se com o pilar de hoje. Faça uma pausa de respiração guiada, sintonize seu coração com as promessas eternas e peça a Deus força para colocar essa palavra em prática no seu caminhar diário.`;
        const audio = `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${(i % 15) + 1}.mp3`;

        await dbRun(insertDiaria, [i, pilar, codigo, versiculo, reflexao, meditacao_gen, audio]);
      }
    }
    console.log('Matriz diária populada com sucesso!');
  }

  // Popular dicionário se vazio
  const dicCount = await dbGet('SELECT COUNT(*) as count FROM tb_dicionario');
  if (Number(dicCount.count) === 0) {
    console.log('Populando dicionário teológico...');
    const termos = [
      { termo: 'graça', significado: 'Favor imerecido concedido por Deus ao homem. O amor ativo que resgata sem exigir méritos.' },
      { termo: 'fé', significado: 'Firme fundamento das coisas que se esperam, e a prova das coisas que se não veem (Hebreus 11:1).' },
      { termo: 'reino', significado: 'O governo e a soberania de Deus estabelecidos no coração do homem e manifestados na sociedade.' },
      { termo: 'propósito', significado: 'A intenção divina para a qual cada ser foi criado; o alinhamento com a vontade do Criador.' },
      { termo: 'amor', significado: 'Do grego "Agape", o amor incondicional, sacrificial e baseado em decisão, não em sentimentos.' },
      { termo: 'sabático', significado: 'Repouso ordenado por Deus, não apenas físico, mas espiritual, descansando na suficiência divina.' },
      { termo: 'evangelho', significado: 'As "Boas Novas" da salvação, restauração e reconciliação da criação com Deus através de Cristo.' },
      { termo: 'justiça', significado: 'Retidão moral e conformidade com a vontade de Deus. Estar em posição correta perante o Criador.' }
    ];
    for (const t of termos) {
      await dbRun('INSERT INTO tb_dicionario (termo, significado) VALUES ($1, $2)', [t.termo, t.significado]);
    }
  }

  // Adicionar registro inicial de progresso se vazio
  const trProg = await dbGet('SELECT * FROM tb_usuario_trilha_progresso LIMIT 1');
  if (!trProg) {
    await dbRun('INSERT INTO tb_usuario_trilha_progresso (trilha_ativa, dia_progresso, atualizado_em) VALUES (NULL, 1, 0)');
  }

  // Popular trilhas de 30 dias se vazio
  const trilhaCount = await dbGet('SELECT COUNT(*) as count FROM tb_trilhas');
  if (Number(trilhaCount.count) === 0) {
    console.log('Populando Trilhas de Crescimento (30 dias para cada tema)...');
    const temas = ['Ansiedade', 'Família', 'Finanças', 'Propósito'];

    const insertTrilha = 'INSERT INTO tb_trilhas (tema, dia_trilha, titulo, versiculo, reflexao, acao_pratica) VALUES ($1, $2, $3, $4, $5, $6)';

    for (const tema of temas) {
      for (let dia = 1; dia <= 30; dia++) {
        let titulo, versiculo, reflexao, acao_pratica;

        if (tema === 'Ansiedade') {
          titulo = `Dia ${dia}: Entregando o Controle`;
          versiculo = 'Não andeis ansiosos por coisa alguma... - Filipenses 4:6';
          reflexao = `A ansiedade surge quando tentamos carregar um fardo de amanhã com a força de hoje. No dia ${dia} dessa jornada de paz, lembre-se de que Deus governa o tempo e o agora.`;
          acao_pratica = 'Pare o que está fazendo por 2 minutos, respire fundo e declare: Eu confio no Teu governo.';
        } else if (tema === 'Família') {
          titulo = `Dia ${dia}: Fortalecendo Laços`;
          versiculo = 'Eu e a minha casa serviremos ao Senhor. - Josué 24:15';
          reflexao = `A família é o primeiro laboratório do Reino de Deus na terra. No dia ${dia}, veja o valor sagrado de cultivar relacionamentos saudáveis dentro do seu lar.`;
          acao_pratica = 'Faça um elogio sincero para alguém da sua família hoje ou mande uma mensagem de carinho.';
        } else if (tema === 'Finanças') {
          titulo = `Dia ${dia}: Princípio da Mordomia`;
          versiculo = 'Ao Senhor pertence a terra e tudo o que nela há. - Salmo 24:1';
          reflexao = `Não somos donos, mas mordomos dos recursos que Deus confiou a nós. No dia ${dia}, compreenda que a generosidade é a vacina contra a avareza e o medo da escassez.`;
          acao_pratica = 'Separe um valor ou prepare algo para abençoar alguém que está passando por necessidade.';
        } else {
          titulo = `Dia ${dia}: Descobrindo o Chamado`;
          versiculo = 'Pois Dele, por Ele e para Ele são todas as coisas. - Romanos 11:36';
          reflexao = `Propósito não é o que você faz para Deus, mas o que Deus faz através de você. No dia ${dia}, sintonize seu coração com os planos eternos do Pai.`;
          acao_pratica = 'Escreva em um papel três talentos que você tem e como pode usá-los para servir ao próximo.';
        }

        await dbRun(insertTrilha, [tema, dia, titulo, versiculo, reflexao, acao_pratica]);
      }
    }
  }

  // Importa Bíblia (se tabela vazia)
  const bibleCount = await dbGet('SELECT COUNT(*) as count FROM tb_biblia');
  if (Number(bibleCount.count) === 0) {
    console.log('[Seed] Importando Bíblia ACF...');
    try {
      const bibleData = await new Promise((resolve, reject) => {
        https.get('https://raw.githubusercontent.com/thiagobodruk/bible/master/json/pt_acf.json', (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => {
            try {
              if (data.charCodeAt(0) === 0xFEFF) data = data.slice(1);
              resolve(JSON.parse(data));
            } catch (e) { reject(e); }
          });
        }).on('error', reject);
      });

      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        let count = 0;
        const values = [];
        const params = [];
        for (const book of bibleData) {
          for (let ci = 0; ci < book.chapters.length; ci++) {
            for (let vi = 0; vi < book.chapters[ci].length; vi++) {
              const idx = params.length;
              values.push(`($${idx+1}, $${idx+2}, $${idx+3}, $${idx+4}, $${idx+5})`);
              params.push(book.name, book.abbrev, ci + 1, vi + 1, book.chapters[ci][vi]);
              count++;
              if (params.length >= 5000) {
                await client.query(`INSERT INTO tb_biblia (livro_nome, livro_abrev, capitulo, versiculo, texto) VALUES ${values.join(',')}`, params);
                values.length = 0;
                params.length = 0;
                console.log(`  [Bíblia] ${count} versículos...`);
              }
            }
          }
        }
        if (params.length > 0) {
          await client.query(`INSERT INTO tb_biblia (livro_nome, livro_abrev, capitulo, versiculo, texto) VALUES ${values.join(',')}`, params);
        }
        await client.query('COMMIT');
        console.log(`[Seed] Bíblia importada: ${count} versículos`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } catch (err) {
      console.error('[Seed] Erro ao importar Bíblia:', err.message);
    }
  }

  // Preenche base de mentores e temas da LAYA (se vazio)
  try {
    const mentoresCount = await dbGet('SELECT COUNT(*) as count FROM tb_laya_mentores');
    if (mentoresCount && Number(mentoresCount.count) === 0) {
      console.log('[Seed] Populando Mentores Bíblicos da LAYA...');
      for (const m of LAYA_MENTORES) {
        await dbRun(
          'INSERT INTO tb_laya_mentores (id, nome, titulo, periodo, descricao, avatar, ordem, preco_desbloqueio, especialidades) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [m.id, m.nome, m.titulo, m.periodo, m.descricao, m.avatar, m.ordem, m.preco_desbloqueio, JSON.stringify(m.especialidades)]
        );
      }
      for (const c of LAYA_CONSELHOS) {
        await dbRun(
          'INSERT INTO tb_laya_conselhos (mentor_id, tema, titulo, versiculo_referencia, texto_biblico, conselho_doutrinario, oracao_guiada, desafio_pratico) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
          [c.mentor_id, c.tema, c.titulo, c.versiculo_referencia, c.texto_biblico, c.conselho_doutrinario, c.oracao_guiada, c.desafio_pratico]
        );
      }
      for (const o of LAYA_ORACULO_TEMAS) {
        await dbRun(
          'INSERT INTO tb_laya_oraculo_temas (slug, categoria, titulo, palavras_chave, promessa_biblica, versiculo_chave, direcionamento_laya, oracao_resposta, acao_pratica) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [o.slug, o.categoria, o.titulo, (o.palavras_chave || []).join(','), o.promessa_biblica, o.versiculo_chave, o.direcionamento_laya, o.oracao_resposta, o.acao_pratica]
        );
      }
      console.log('[Seed] Base LAYA populada com sucesso!');
    }
  } catch (err) {
    console.warn('[Seed] Aviso na base Laya (resiliente):', err.message);
  }
}

let cachedBibleData = null;
let localContatos = [];
let localTrilhaProgresso = null;

async function loadBibleToMemory() {
  try {
    console.log('[Memory Bible] Carregando Bíblia ACF na memória...');
    const response = await fetch('https://raw.githubusercontent.com/thiagobodruk/bible/master/json/pt_acf.json', { signal: AbortSignal.timeout(20000) });
    if (response.ok) {
      cachedBibleData = await response.json();
      console.log(`[Memory Bible] Bíblia ACF carregada na memória com sucesso! Total de livros: ${cachedBibleData.length}`);
      // Indexação no RAG BM25
      ragService.indexBible(cachedBibleData);
    }
    // Carregar termos teológicos no RAG
    try {
      const dictRes = await pool.query('SELECT termo, significado FROM tb_dicionario LIMIT 500');
      if (dictRes.rows && dictRes.rows.length > 0) {
        ragService.setTheologicalTerms(dictRes.rows);
        console.log(`[RAG Service] ${dictRes.rows.length} termos teológicos carregados no RAG.`);
      }
    } catch (e) {
      console.warn('[RAG Service] Aviso ao carregar termos teológicos:', e.message);
    }
  } catch (err) {
    console.warn('[Memory Bible] Não foi possível carregar a Bíblia da rede. Usando gerador local:', err.message);
  }
}

let localUser = {
  id: 1,
  dia_atual: 1,
  checkpoint_completado: false,
  checkpoint_started_at: 0,
  status_plano: 'FREE',
  nome: 'Membro Convidado',
  email: 'membro@1convite.com',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  moedas: 100,
  streak: 1
};

const MOCK_CODE = {
  dia_id: 1,
  pilar_origem: 'PROPÓSITO_M2414',
  codigo_verbal: 'Código 01: O Reino começa no quintal da sua casa.',
  versiculo_chave: 'E este evangelho do reino será pregado em todo o mundo como testemunho a todas as nações, então, virá o fim. - Mateus 24:14',
  texto_reflexao: 'O evangelismo eficaz não começa em outra nação, mas no próximo contato que você fizer hoje. Note quem está ao seu redor no agora de Deus e faça uma conexão real. \n\n📖 HISTÓRIA CRISTÃ REAL:\nEdward Kimball era um simples professor voluntário de escola dominical. Em 1855, ele decidiu fazer uma conexão simples no quintal de sua casa: entrou na sapataria onde um jovem de 17 anos trabalhava para falar sobre Cristo. Esse jovem era Dwight L. Moody, que veio a pregar para milhões e fundou grandes instituições cristãs. O impacto mundial de Moody começou com a conexão intencional de Kimball em uma sapataria comum.',
  texto_meditacao: `🎙️ Roteiro de Oração Guiada: "A Oração de Ação de Graças e Propósito"\n\nPai, a Ti rendo graças. Obrigado porque o Senhor é bom e sempre me ouve. Capacita-me a ser bênção hoje. Em nome de Jesus, amém!`,
  url_audio_meditacao: '/piano.mp3'
};

// ---------------- ROTAS LAYA (SABEDORIA BÍBLICA & ORÁCULO EM CPU) ----------------

// Listar todos os mentores bíblicos
app.get('/api/v1/laya/mentores', async (req, res) => {
  try {
    const mentores = await layaEngine.getMentores();
    res.json({ success: true, mentores });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Detalhes e conselhos de um mentor específico
app.get('/api/v1/laya/mentores/:id', async (req, res) => {
  try {
    const mentor = await layaEngine.getMentorById(req.params.id);
    if (!mentor) {
      return res.status(404).json({ success: false, error: 'Mentor não encontrado.' });
    }
    const conselhos = await layaEngine.getConselhosDoMentor(req.params.id);
    res.json({ success: true, mentor, conselhos });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Buscar conselho do mentor por tema
app.get('/api/v1/laya/mentor/:id/tema/:tema', async (req, res) => {
  try {
    const conselho = await layaEngine.getConselho(req.params.id, req.params.tema);
    if (!conselho) {
      return res.status(404).json({ success: false, error: 'Conselho não encontrado para este tema.' });
    }
    res.json({ success: true, conselho });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Listar temas do Oráculo Laya
app.get('/api/v1/laya/temas', async (req, res) => {
  try {
    const temas = await layaEngine.getTemasOraculo();
    res.json({ success: true, temas });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Consulta semântica rápida no Oráculo Laya
app.post('/api/v1/laya/consultar', async (req, res) => {
  try {
    const { texto, categoria } = req.body || {};
    const consulta = await layaEngine.consultarOraculo(texto, categoria);
    res.json({
      success: true,
      query: texto,
      oraculo: consulta.resultado,
      mentorSugerido: consulta.mentorSugerido,
      matchScore: consulta.matchScore
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------- ENDPOINT DE ÁUDIO NEURAL (TTS ESTÚDIO) ----------------
const handleTtsRequest = async (req, res) => {
  try {
    const text = req.method === 'POST' ? req.body.text : req.query.text;
    const voice = (req.method === 'POST' ? req.body.voice : req.query.voice) || 'pt-BR-FranciscaNeural';
    const rate = (req.method === 'POST' ? req.body.rate : req.query.rate) || '-4%';
    const pitch = (req.method === 'POST' ? req.body.pitch : req.query.pitch) || '0%';

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Parâmetro text é obrigatório.' });
    }

    const audioBuffer = await synthesizeNeuralTTS({ text, voice, rate, pitch });

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'public, max-age=604800, immutable',
      'Accept-Ranges': 'bytes'
    });

    return res.end(audioBuffer);
  } catch (error) {
    console.error('[TTS Endpoint Error]:', error);
    return res.status(500).json({ error: 'Falha na síntese de áudio neural.', details: error.message });
  }
};

app.post('/api/v1/tts/synthesize', handleTtsRequest);
app.get('/api/v1/tts/synthesize', handleTtsRequest);
app.post('/api/tts', handleTtsRequest);
app.get('/api/tts', handleTtsRequest);

// ---------------- ÁUDIO PRÉ-GERADO DE MEDITAÇÕES & CACHE SEMANAL ----------------
const VOICE_MAP_MEDITATION = {
  francisca: 'pt-BR-FranciscaNeural',
  antonio: 'pt-BR-AntonioNeural',
  'pt-br-franciscaneural': 'pt-BR-FranciscaNeural',
  'pt-br-antonioneural': 'pt-BR-AntonioNeural',
};

const normalizeMeditationVoice = (rawVoice) => {
  const key = String(rawVoice || 'francisca').trim().toLowerCase();
  const full = VOICE_MAP_MEDITATION[key] || 'pt-BR-FranciscaNeural';
  const slug = full === 'pt-BR-AntonioNeural' ? 'antonio' : 'francisca';
  return { slug, full };
};

let cachedCafeMeditations = null;
let cachedCafeSinteses = null;
const loadMeditationData = () => {
  if (!cachedCafeMeditations) {
    try {
      const medPath = join(__dirname, '../../frontend/src/data/cafe_com_deus_365.json');
      if (existsSync(medPath)) {
        cachedCafeMeditations = JSON.parse(readFileSync(medPath, 'utf-8'));
      }
    } catch (_) {
      cachedCafeMeditations = [];
    }
  }
  if (!cachedCafeSinteses) {
    try {
      const sinPath = join(__dirname, '../../frontend/src/data/cafeComDeusSintese365.json');
      if (existsSync(sinPath)) {
        cachedCafeSinteses = JSON.parse(readFileSync(sinPath, 'utf-8'));
      }
    } catch (_) {
      cachedCafeSinteses = [];
    }
  }
  return {
    meditations: cachedCafeMeditations || [],
    sinteses: cachedCafeSinteses || [],
  };
};

const WEEKDAYS_PT_FULL = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];
const MONTHS_PT_FULL = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const formatMeditationSpokenDate = (dayNum, year = 2026) => {
  const d = new Date(year, 0, Math.max(1, Math.min(365, Number(dayNum) || 1)));
  const weekday = WEEKDAYS_PT_FULL[d.getDay()];
  const day = d.getDate();
  const month = MONTHS_PT_FULL[d.getMonth()];
  return `${weekday}, ${day} de ${month} de ${year}`;
};

const buildMeditationNarrationScript = (dayNum) => {
  const { meditations, sinteses } = loadMeditationData();
  const med = meditations.find((m) => Number(m.day) === dayNum) || meditations[0];
  const sin = sinteses.find((s) => Number(s.day) === dayNum) || sinteses[0];
  if (!med) return '';
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const parts = [];
  const spokenDate = formatMeditationSpokenDate(med.day || dayNum, 2026);
  parts.push(`Bom dia! Bem-vindo ao Café com Deus. Hoje é ${spokenDate}.`);
  if (med.title) parts.push(`A meditação de hoje tem como título: ${clean(med.title)}.`);
  if (med.verse) parts.push(`E o versículo bíblico é: ${clean(med.verse)}.`);
  if (med.story) {
    if (med.storyTitle) {
      parts.push(`História real de hoje: ${clean(med.storyTitle)}.`);
    }
    parts.push(clean(med.story));
  }
  if (med.reflection) parts.push(clean(med.reflection));
  const aplicacao = clean(med.aplicacao || sin?.aplicacao);
  const sintese = clean(med.sintese || sin?.sintese);
  if (aplicacao) {
    parts.push(`Para viver hoje: ${aplicacao}.`);
  } else if (sintese) {
    parts.push(`Para guardar no coração: ${sintese}.`);
  }
  if (med.prayer) {
    parts.push(`Vamos orar juntos. ${clean(med.prayer)}`);
  }
  return parts.join(' ');
};

const resolvePreGeneratedAudioPath = (dayNum, voiceSlug) => {
  const padded = String(dayNum).padStart(3, '0');
  const fileName = `day-${padded}.mp3`;
  const publicPath = join(__dirname, `../../frontend/public/audio/meditations/${voiceSlug}/${fileName}`);
  if (existsSync(publicPath)) return { path: publicPath, isStaticPublic: true, publicUrl: `/audio/meditations/${voiceSlug}/${fileName}` };
  const backendDir = join(__dirname, `../audio_meditations/${voiceSlug}`);
  const backendPath = join(backendDir, fileName);
  return { path: backendPath, dir: backendDir, isStaticPublic: false, publicUrl: null };
};

const getWeekWindowForDay = (dayNum) => {
  const safeDay = Math.max(1, Math.min(365, Number(dayNum) || 1));
  const weekIndex = Math.floor((safeDay - 1) / 7) + 1; // 1..53
  const startDay = (weekIndex - 1) * 7 + 1;
  const endDay = Math.min(365, startDay + 6);
  const days = [];
  for (let d = startDay; d <= endDay; d++) days.push(d);
  const year = new Date().getFullYear();
  return {
    weekKey: `${year}-W${String(weekIndex).padStart(2, '0')}`,
    weekIndex,
    startDay,
    endDay,
    days,
  };
};

app.get('/api/v1/audio/week-manifest', (req, res) => {
  const rawDay = parseInt(req.query.day, 10) || 1;
  const { slug, full } = normalizeMeditationVoice(req.query.voice);
  const windowInfo = getWeekWindowForDay(rawDay);

  const items = windowInfo.days.map((d) => {
    const resolved = resolvePreGeneratedAudioPath(d, slug);
    const availableStatic = resolved.isStaticPublic;
    const availableBackend = !availableStatic && existsSync(resolved.path);
    return {
      day: d,
      voice: slug,
      staticUrl: availableStatic ? resolved.publicUrl : null,
      apiUrl: `/api/v1/audio/meditation/${d}?voice=${slug}`,
      preGenerated: availableStatic || availableBackend,
    };
  });

  res.json({
    success: true,
    voice: slug,
    voiceName: full,
    ...windowInfo,
    items,
  });
});

// ---------------- DEVOCIONAIS 365 VINCULADOS AO CALENDÁRIO ----------------
app.get('/api/v1/devocionais/date/:dateKey', (req, res) => {
  const dateKey = String(req.params.dateKey || '').trim();
  const { meditations, sinteses } = loadMeditationData();
  const med = meditations.find((m) => m.dateKey === dateKey);
  if (!med) return res.status(404).json({ success: false, error: 'Devocional não encontrado para esta data.' });
  const sin = sinteses.find((s) => Number(s.day) === Number(med.day)) || {};
  res.json({ success: true, devotional: { ...med, sintese: sin.sintese || '', aplicacao: sin.aplicacao || '' } });
});

app.get('/api/v1/devocionais/:day', (req, res) => {
  const dayNum = parseInt(req.params.day, 10);
  const { meditations, sinteses } = loadMeditationData();
  const med = meditations.find((m) => Number(m.day) === dayNum);
  if (!med) return res.status(404).json({ success: false, error: 'Devocional não encontrado.' });
  const sin = sinteses.find((s) => Number(s.day) === dayNum) || {};
  res.json({ success: true, devotional: { ...med, sintese: sin.sintese || '', aplicacao: sin.aplicacao || '' } });
});

app.get('/api/v1/audio/meditation/:day', async (req, res) => {
  try {
    const dayNum = parseInt(req.params.day, 10);
    if (!Number.isFinite(dayNum) || dayNum < 1 || dayNum > 365) {
      return res.status(400).json({ error: 'Dia inválido. Use um valor entre 1 e 365.' });
    }
    const { slug, full } = normalizeMeditationVoice(req.query.voice);
    const resolved = resolvePreGeneratedAudioPath(dayNum, slug);

    const hasVersion = Boolean(req.query.v);
    const cacheHeader = hasVersion ? 'public, max-age=604800, immutable' : 'public, max-age=300';

    if (existsSync(resolved.path)) {
      const buffer = readFileSync(resolved.path);
      if (buffer && buffer.length > 256) {
        res.set({
          'Content-Type': 'audio/mpeg',
          'Content-Length': buffer.length,
          'Cache-Control': cacheHeader,
          'Accept-Ranges': 'bytes',
          'X-Audio-Source': resolved.isStaticPublic ? 'pre-generated-static' : 'pre-generated-backend',
        });
        return res.end(buffer);
      }
    }

    // Caso ainda não pré-gerado para esse dia, sintetiza uma vez e salva em disco
    const script = buildMeditationNarrationScript(dayNum);
    if (!script) {
      return res.status(404).json({ error: 'Meditação não encontrada para o dia informado.' });
    }

    const audioBuffer = await synthesizeNeuralTTS({
      text: script,
      voice: full,
      rate: '-4%',
      pitch: '0%',
    });

    try {
      if (resolved.dir && !existsSync(resolved.dir)) {
        mkdirSync(resolved.dir, { recursive: true });
      }
      writeFileSync(resolved.path, audioBuffer);
    } catch (_) {}

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'public, max-age=604800, immutable',
      'Accept-Ranges': 'bytes',
      'X-Audio-Source': 'synthesized-cached',
    });
    return res.end(audioBuffer);
  } catch (err) {
    console.error('[Meditation Audio Error]:', err.message);
    return res.status(500).json({ error: 'Falha ao carregar áudio da meditação.', details: err.message });
  }
});

// ---------------- CONVITES DIÁRIOS RASTREÁVEIS & METAS DO PRÓXIMO ----------------
const generateDailyInviteCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
};

const normalizeUserContact = (val) => String(val || '').trim().toLowerCase();

app.post('/api/v1/convites-diarios', async (req, res) => {
  try {
    const userContact = normalizeUserContact(req.body?.user_contact || req.body?.userEmail);
    const senderName = String(req.body?.sender_name || req.body?.senderName || 'Um amigo no 1Convite').trim().slice(0, 80);
    const recipientName = String(req.body?.recipient_name || req.body?.recipientName || '').trim().slice(0, 80);
    const dayNumber = Math.max(1, Math.min(365, parseInt(req.body?.day_number || req.body?.dayNumber, 10) || 1));
    const templateId = String(req.body?.template_id || req.body?.templateId || 'palavra').trim().slice(0, 40);
    const tag = String(req.body?.tag || '1CONVITE').trim().slice(0, 60);
    const title = String(req.body?.title || '').trim().slice(0, 140);
    const quoteText = String(req.body?.quote_text || req.body?.quoteText || '').trim().slice(0, 900);
    const verseRef = String(req.body?.verse_ref || req.body?.verseRef || '').trim().slice(0, 140);
    const bgId = String(req.body?.bg_id || req.body?.bgId || '').trim().slice(0, 80);
    const bgUrl = String(req.body?.bg_url || req.body?.bgUrl || '').trim().slice(0, 300);
    const channel = String(req.body?.channel || 'whatsapp').trim().slice(0, 40);

    if (!userContact || !quoteText) {
      return res.status(400).json({ success: false, error: 'user_contact e quote_text são obrigatórios.' });
    }

    let code = generateDailyInviteCode();
    const existing = await dbGet('SELECT code FROM tb_convites_diarios WHERE code = $1', [code]);
    if (existing) code = generateDailyInviteCode();

    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_convites_diarios (
        code, user_contact, sender_name, recipient_name, day_number, template_id,
        tag, title, quote_text, verse_ref, bg_id, bg_url, channel, last_activity_at, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [code, userContact, senderName, recipientName, dayNumber, templateId, tag, title, quoteText, verseRef, bgId, bgUrl, channel, nowIso, nowIso]
    );

    const shareUrl = `https://1convite.com.br/c/${code}`;
    res.json({
      success: true,
      code,
      shareUrl,
      invite: {
        code,
        user_contact: userContact,
        sender_name: senderName,
        recipient_name: recipientName,
        day_number: dayNumber,
        template_id: templateId,
        tag,
        title,
        quote_text: quoteText,
        verse_ref: verseRef,
        bg_id: bgId,
        bg_url: bgUrl,
        channel,
        clicks_count: 0,
        views_count: 0,
        listened_count: 0,
        responded_count: 0,
        created_at: nowIso,
      },
    });
  } catch (err) {
    console.error('[Convites Diarios Create Error]:', err.message);
    res.status(500).json({ success: false, error: 'Erro ao registrar convite.' });
  }
});

app.get('/api/v1/convites-diarios/dashboard', async (req, res) => {
  try {
    const userContact = normalizeUserContact(req.query.user_contact || req.query.userEmail);
    if (!userContact) {
      return res.status(400).json({ success: false, error: 'user_contact é obrigatório.' });
    }

    const metaRow = await dbGet('SELECT * FROM tb_convites_metas WHERE user_contact = $1', [userContact]);
    const meta = metaRow
      ? {
          period: metaRow.period || 'semanal',
          target_count: Number(metaRow.target_count) || 5,
          focus_note: metaRow.focus_note || '',
          updated_at: metaRow.updated_at,
        }
      : {
          period: 'semanal',
          target_count: 5,
          focus_note: '',
          updated_at: null,
        };

    const invites = await dbAll(
      `SELECT * FROM tb_convites_diarios WHERE user_contact = $1 ORDER BY created_at DESC LIMIT 60`,
      [userContact]
    );

    const now = Date.now();
    const periodMs = meta.period === 'mensal' ? 30 * 86400000 : 7 * 86400000;
    const cutoff = now - periodMs;

    const periodInvites = invites.filter((inv) => {
      const ts = Date.parse(inv.created_at || '');
      return !isNaN(ts) && ts >= cutoff;
    });

    const summarize = (list) => {
      let sent = list.length;
      let clicked = 0;
      let viewed = 0;
      let listened = 0;
      let responded = 0;
      for (const item of list) {
        if (Number(item.clicks_count || 0) > 0) clicked++;
        if (Number(item.views_count || 0) > 0) viewed++;
        if (Number(item.listened_count || 0) > 0) listened++;
        if (Number(item.responded_count || 0) > 0) responded++;
      }
      return { sent, clicked, viewed, listened, responded };
    };

    res.json({
      success: true,
      meta,
      periodStats: summarize(periodInvites),
      allTimeStats: summarize(invites),
      recentInvites: invites.slice(0, 20),
    });
  } catch (err) {
    console.error('[Convites Diarios Dashboard Error]:', err.message);
    res.status(500).json({ success: false, error: 'Erro ao carregar painel de convites.' });
  }
});

app.post('/api/v1/convites-diarios/meta', async (req, res) => {
  try {
    const userContact = normalizeUserContact(req.body?.user_contact || req.body?.userEmail);
    const periodRaw = String(req.body?.period || 'semanal').toLowerCase();
    const period = periodRaw === 'mensal' ? 'mensal' : 'semanal';
    const targetCount = Math.max(1, Math.min(30, parseInt(req.body?.target_count ?? req.body?.targetCount, 10) || 5));
    const focusNote = String(req.body?.focus_note ?? req.body?.focusNote ?? '').trim().slice(0, 220);

    if (!userContact) {
      return res.status(400).json({ success: false, error: 'user_contact é obrigatório.' });
    }

    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_convites_metas (user_contact, period, target_count, focus_note, updated_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_contact) DO UPDATE SET
         period = excluded.period,
         target_count = excluded.target_count,
         focus_note = excluded.focus_note,
         updated_at = excluded.updated_at`,
      [userContact, period, targetCount, focusNote, nowIso]
    );

    res.json({
      success: true,
      meta: { period, target_count: targetCount, focus_note: focusNote, updated_at: nowIso },
    });
  } catch (err) {
    console.error('[Convites Diarios Meta Error]:', err.message);
    res.status(500).json({ success: false, error: 'Erro ao salvar meta.' });
  }
});

app.get('/api/v1/convites-diarios/public/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code || code.length > 16) {
      return res.status(400).json({ success: false, error: 'Código inválido.' });
    }
    const invite = await dbGet('SELECT * FROM tb_convites_diarios WHERE code = $1', [code]);
    if (!invite) {
      return res.status(404).json({ success: false, error: 'Convite não encontrado.' });
    }

    const isPreview = String(req.query.preview || '') === '1';
    if (!isPreview) {
      const nowIso = new Date().toISOString();
      await dbRun(
        `UPDATE tb_convites_diarios SET clicks_count = COALESCE(clicks_count, 0) + 1, last_activity_at = $1 WHERE code = $2`,
        [nowIso, code]
      );
      await dbRun(
        `INSERT INTO tb_convites_eventos (id, convite_code, event_type, created_at) VALUES ($1, $2, 'clicked', $3)`,
        [`evt_${crypto.randomUUID()}`, code, nowIso]
      );
    }

    res.json({
      success: true,
      invite: {
        code: invite.code,
        sender_name: invite.sender_name,
        recipient_name: invite.recipient_name,
        day_number: invite.day_number,
        template_id: invite.template_id,
        tag: invite.tag,
        title: invite.title,
        quote_text: invite.quote_text,
        verse_ref: invite.verse_ref,
        bg_id: invite.bg_id,
        bg_url: invite.bg_url,
        created_at: invite.created_at,
      },
    });
  } catch (err) {
    console.error('[Convite Public Get Error]:', err.message);
    res.status(500).json({ success: false, error: 'Erro ao abrir convite.' });
  }
});

app.post('/api/v1/convites-diarios/public/:code/event', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const eventType = String(req.body?.event_type || req.body?.eventType || '').trim().toLowerCase();
    const responderName = String(req.body?.responder_name || req.body?.responderName || '').trim().slice(0, 80);
    const responseType = String(req.body?.response_type || req.body?.responseType || '').trim().slice(0, 80);
    const responseMessage = String(req.body?.response_message || req.body?.responseMessage || '').trim().slice(0, 400);

    if (!['viewed', 'listened', 'responded'].includes(eventType)) {
      return res.status(400).json({ success: false, error: 'event_type inválido.' });
    }

    const invite = await dbGet('SELECT code FROM tb_convites_diarios WHERE code = $1', [code]);
    if (!invite) {
      return res.status(404).json({ success: false, error: 'Convite não encontrado.' });
    }

    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_convites_eventos (id, convite_code, event_type, responder_name, response_type, response_message, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [`evt_${crypto.randomUUID()}`, code, eventType, responderName, responseType, responseMessage, nowIso]
    );

    if (eventType === 'viewed') {
      await dbRun(
        `UPDATE tb_convites_diarios SET views_count = COALESCE(views_count, 0) + 1, last_activity_at = $1 WHERE code = $2`,
        [nowIso, code]
      );
    } else if (eventType === 'listened') {
      await dbRun(
        `UPDATE tb_convites_diarios SET listened_count = COALESCE(listened_count, 0) + 1, views_count = COALESCE(views_count, 0) + 1, last_activity_at = $1 WHERE code = $2`,
        [nowIso, code]
      );
    } else if (eventType === 'responded') {
      await dbRun(
        `UPDATE tb_convites_diarios
         SET responded_count = COALESCE(responded_count, 0) + 1,
             last_response_type = $1,
             last_response_message = $2,
             last_activity_at = $3
         WHERE code = $4`,
        [responseType || 'Respondeu', responseMessage || responderName || '', nowIso, code]
      );
    }

    res.json({ success: true, eventType });
  } catch (err) {
    console.error('[Convite Public Event Error]:', err.message);
    res.status(500).json({ success: false, error: 'Erro ao registrar interação.' });
  }
});

// ---------------- ROTAS DO CORE ----------------

// Helper resiliente: Obter ou criar usuário na tabela tb_usuarios por uuid ou email
const getOrCreateUser = async (uuid, email, nome, avatar) => {
  try {
    // 1. Tentar localizar por uuid
    if (uuid) {
      const uByUuid = await dbGet('SELECT * FROM tb_usuarios WHERE uuid = $1', [uuid]);
      if (uByUuid) {
        if (email && !uByUuid.email) {
          await dbRun('UPDATE tb_usuarios SET email = $1 WHERE uuid = $2', [email, uuid]);
          uByUuid.email = email;
        }
        return uByUuid;
      }
    }

    // 2. Tentar localizar por email
    if (email) {
      const uByEmail = await dbGet('SELECT * FROM tb_usuarios WHERE email = $1', [email]);
      if (uByEmail) {
        if (uuid && uByEmail.uuid !== uuid) {
          await dbRun('UPDATE tb_usuarios SET uuid = $1 WHERE email = $2', [uuid, email]);
          uByEmail.uuid = uuid;
        }
        return uByEmail;
      }
    }

    // 3. Se nenhum uuid/email informado e existir algum usuário na tabela, retorna o mais recente
    if (!uuid && !email) {
      const single = await dbGet('SELECT * FROM tb_usuarios ORDER BY id DESC LIMIT 1');
      if (single) return single;
    }

    // 4. Criar novo usuário registrado no banco de dados
    const finalUuid = uuid || ('usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10));
    const finalNome = nome || 'Membro Convidado';
    const finalEmail = email || null;
    const finalAvatar = avatar || null;

    await dbRun(
      `INSERT INTO tb_usuarios (uuid, email, nome, avatar, genero, status_plano, dia_atual, checkpoint_completado) 
       VALUES ($1, $2, $3, $4, 'homem', 'FREE', 1, 0)`,
      [finalUuid, finalEmail, finalNome, finalAvatar]
    );

    const created = await dbGet('SELECT * FROM tb_usuarios WHERE uuid = $1', [finalUuid]);
    return created || {
      uuid: finalUuid,
      email: finalEmail,
      nome: finalNome,
      avatar: finalAvatar,
      genero: 'homem',
      status_plano: 'FREE',
      dia_atual: 1,
      checkpoint_completado: 0
    };
  } catch (err) {
    console.warn('[DB getOrCreateUser Warning]:', err.message);
    return localUser;
  }
};

// Obter dados do usuário e progresso
app.get('/api/v1/usuario', async (req, res) => {
  try {
    const userUuid = req.headers['x-user-uuid'] || req.query.uuid;
    const userEmail = req.headers['x-user-email'] || req.query.email;
    const user = await getOrCreateUser(userUuid, userEmail);
    res.json(user || localUser);
  } catch (err) {
    res.json(localUser);
  }
});

// Atualizar dados de perfil do usuário (nome, email, avatar, genero)
app.post('/api/v1/usuario/perfil', async (req, res) => {
  try {
    const userUuid = req.headers['x-user-uuid'] || req.body.uuid;
    const { nome, email, avatar, genero, clearAvatar = false } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const isRealEmail = cleanEmail && cleanEmail !== 'convidado@1convite.com.br' && cleanEmail !== 'membro@1convite.com';

    if (isRealEmail) {
      if (cleanEmail === ADMIN_EMAIL) {
        const adminRow = await dbGet('SELECT id FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [ADMIN_EMAIL]);
        if (!adminRow) {
          const nowIso = new Date().toISOString();
          await dbRun(
            `INSERT INTO tb_acessos_usuarios (id, name, contact, password, type, plan, entitlements_json, avatar, genero, created_at, last_login, access_count)
             VALUES ($1, $2, $3, $4, 'admin', $5, $6, $7, $8, $9, $10, 1)`,
            ['usr_admin_master', nome || 'Jonatas', ADMIN_EMAIL, ADMIN_PASS, 'Administrador Mestre', JSON.stringify(['ebooks', 'pregador', 'mulher_virtuosa']), clearAvatar ? null : (avatar || null), genero || 'homem', nowIso, nowIso]
          );
        }
      }

      if (clearAvatar) {
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET name = COALESCE($1, name),
               avatar = NULL,
               genero = COALESCE($2, genero)
           WHERE LOWER(contact) = $3`,
          [nome || null, genero || null, cleanEmail]
        );
      } else {
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET name = COALESCE($1, name),
               avatar = COALESCE($2, avatar),
               genero = COALESCE($3, genero)
           WHERE LOWER(contact) = $4`,
          [nome || null, avatar || null, genero || null, cleanEmail]
        );
      }
    }

    const user = await getOrCreateUser(userUuid, isRealEmail ? cleanEmail : null, nome, avatar);

    if (user && user.uuid) {
      await dbRun(
        `UPDATE tb_usuarios 
         SET nome = COALESCE($1, nome), 
             email = COALESCE($2, email), 
             avatar = COALESCE($3, avatar), 
             genero = COALESCE($4, genero),
             updated_at = datetime('now')
         WHERE uuid = $5`,
        [nome, isRealEmail ? cleanEmail : email, avatar, genero, user.uuid]
      );
    }

    const updated = await dbGet('SELECT * FROM tb_usuarios WHERE uuid = $1', [user?.uuid || userUuid]);
    res.json(updated || { ...localUser, ...req.body });
  } catch (err) {
    console.error('Erro em /usuario/perfil:', err);
    res.json({ ...localUser, ...req.body });
  }
});

// Autenticação / Sincronização com o Google Sign-In
app.post('/api/v1/auth/google', async (req, res) => {
  try {
    const userUuid = req.headers['x-user-uuid'] || req.body.uuid;
    const { nome, email, avatar } = req.body;

    const user = await getOrCreateUser(userUuid, email, nome, avatar);

    if (user && user.uuid) {
      await dbRun(
        `UPDATE tb_usuarios 
         SET nome = COALESCE($1, nome), 
             email = COALESCE($2, email), 
             avatar = COALESCE($3, avatar), 
             updated_at = datetime('now')
         WHERE uuid = $4 OR email = $5`,
        [nome, email, avatar, user.uuid, email]
      );
    }

    if (nome) localUser.nome = nome;
    if (email) localUser.email = email;
    if (avatar) localUser.avatar = avatar;

    const updatedUser = await dbGet('SELECT * FROM tb_usuarios WHERE uuid = $1 OR email = $2', [user?.uuid || userUuid, email]);
    res.json({ success: true, user: updatedUser || localUser });
  } catch (err) {
    res.json({ success: true, user: { ...localUser, ...req.body } });
  }
});

// Obter código do dia atual do usuário
app.get('/api/v1/codigo-dia', async (req, res) => {
  try {
    const userUuid = req.headers['x-user-uuid'] || req.query.uuid;
    const userEmail = req.headers['x-user-email'] || req.query.email;
    const user = await getOrCreateUser(userUuid, userEmail);

    const diaAtual = user.dia_atual || 1;
    const code = (await dbGet('SELECT * FROM tb_matriz_diaria WHERE dia_id = $1', [diaAtual])) || { ...MOCK_CODE, dia_id: diaAtual };
    res.json({ user: user || localUser, code });
  } catch (err) {
    res.json({ user: localUser, code: { ...MOCK_CODE, dia_id: localUser.dia_atual } });
  }
});

// Salvar código do dia enriquecido gerado pela IA
app.post('/api/v1/codigo-dia/save', async (req, res) => {
  try {
    const { dia_id, codigo_verbal, versiculo_chave, texto_reflexao, texto_meditacao } = req.body;
    if (!dia_id || !codigo_verbal || !versiculo_chave || !texto_reflexao) {
      return res.status(400).json({ error: 'Parâmetros ausentes' });
    }

    if (texto_meditacao) {
      await dbRun(
        'UPDATE tb_matriz_diaria SET codigo_verbal = $1, versiculo_chave = $2, texto_reflexao = $3, texto_meditacao = $4 WHERE dia_id = $5',
        [codigo_verbal, versiculo_chave, texto_reflexao, texto_meditacao, dia_id]
      );
    } else {
      await dbRun(
        'UPDATE tb_matriz_diaria SET codigo_verbal = $1, versiculo_chave = $2, texto_reflexao = $3 WHERE dia_id = $4',
        [codigo_verbal, versiculo_chave, texto_reflexao, dia_id]
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.json({ success: true });
  }
});

// Iniciar cronômetro do checkpoint (Pedágio)
app.post('/api/v1/checkpoint/start', async (req, res) => {
  try {
    const now = Date.now();
    localUser.checkpoint_started_at = now;
    localUser.checkpoint_completado = false;
    await dbRun('UPDATE tb_usuario_progresso SET checkpoint_started_at = $1, checkpoint_completado = false', [now]);
    res.json({ success: true, startedAt: now });
  } catch (err) {
    res.json({ success: true, startedAt: Date.now() });
  }
});

// Sincronizar Checkpoint e Validar 12 segundos
app.post('/api/v1/sync-checkpoint', async (req, res) => {
  try {
    localUser.checkpoint_completado = true;
    localUser.checkpoint_started_at = 0;
    await dbRun('UPDATE tb_usuario_progresso SET checkpoint_completado = true, checkpoint_started_at = 0');
    res.json({ success: true, message: 'O Agora foi destravado com sucesso!', user: localUser });
  } catch (err) {
    localUser.checkpoint_completado = true;
    res.json({ success: true, message: 'O Agora foi destravado com sucesso!', user: localUser });
  }
});

// Avançar de Dia (Só após completar o checkpoint anterior)
app.post('/api/v1/avancar-dia', async (req, res) => {
  try {
    localUser.dia_atual = localUser.dia_atual >= 365 ? 1 : localUser.dia_atual + 1;
    localUser.checkpoint_completado = false;
    localUser.checkpoint_started_at = 0;
    await dbRun('UPDATE tb_usuario_progresso SET dia_atual = $1, checkpoint_completado = false, checkpoint_started_at = 0', [localUser.dia_atual]);

    const updatedUser = (await dbGet('SELECT * FROM tb_usuario_progresso LIMIT 1')) || localUser;
    const updatedCode = (await dbGet('SELECT * FROM tb_matriz_diaria WHERE dia_id = $1', [localUser.dia_atual])) || { ...MOCK_CODE, dia_id: localUser.dia_atual };
    res.json({ user: updatedUser, code: updatedCode });
  } catch (err) {
    res.json({ user: localUser, code: { ...MOCK_CODE, dia_id: localUser.dia_atual } });
  }
});

// Reiniciar Jornada (Para testes)
app.post('/api/v1/reiniciar-jornada', async (req, res) => {
  try {
    localUser.dia_atual = 1;
    localUser.checkpoint_completado = false;
    localUser.checkpoint_started_at = 0;
    await dbRun('UPDATE tb_usuario_progresso SET dia_atual = 1, checkpoint_completado = false, checkpoint_started_at = 0');
    res.json({ success: true, message: 'Jornada resetada para o Dia 1', user: localUser });
  } catch (err) {
    localUser.dia_atual = 1;
    localUser.checkpoint_completado = false;
    res.json({ success: true, message: 'Jornada resetada para o Dia 1', user: localUser });
  }
});

// ---------------- GESTÃO DE CONTATOS ----------------

app.get('/api/v1/contatos', async (req, res) => {
  try {
    const contatos = await dbAll('SELECT * FROM tb_contatos');
    if (contatos && contatos.length > 0) {
      const parseContatos = contatos.map(c => ({
        ...c,
        prioritario: !!c.prioritario,
        historico_acoes: c.historico_acoes || []
      }));
      return res.json(parseContatos);
    }
    res.json(localContatos);
  } catch (err) {
    res.json(localContatos);
  }
});

app.post('/api/v1/contatos', async (req, res) => {
  try {
    const { nome, relacao, prioritario } = req.body;
    const user = (await dbGet('SELECT status_plano FROM tb_usuario_progresso LIMIT 1')) || localUser;

    if (user.status_plano === 'FREE') {
      const countRow = await dbGet('SELECT COUNT(*) as count FROM tb_contatos');
      const count = countRow ? Number(countRow.count) : localContatos.length;
      if (count >= 3) {
        return res.status(403).json({
          error: 'Limite de 3 contatos atingido no plano Gratuito. Atualize para o Premium para contatos ilimitados!'
        });
      }
    }

    const newId = Date.now();
    const newContact = {
      id: newId,
      nome,
      relacao,
      prioritario: !!prioritario,
      historico_acoes: [],
      ultimo_convite_timestamp: null
    };
    localContatos.push(newContact);

    const result = await dbRun(
      'INSERT INTO tb_contatos (nome, relacao, prioritario, historico_acoes) VALUES ($1, $2, $3, $4) RETURNING id',
      [nome, relacao, prioritario || false, '[]']
    );

    res.json({ success: true, id: (result.rows && result.rows[0]) ? result.rows[0].id : newId });
  } catch (err) {
    res.json({ success: true, id: Date.now() });
  }
});

// Registrar ação (Check-in) de um convite
app.post('/api/v1/contatos/:id/acao', async (req, res) => {
  try {
    const { id } = req.params;
    const { tipoAcao } = req.body;
    const now = Date.now();

    const contactMemory = localContatos.find(c => String(c.id) === String(id));
    if (contactMemory) {
      contactMemory.ultimo_convite_timestamp = now;
      if (!contactMemory.historico_acoes) contactMemory.historico_acoes = [];
      contactMemory.historico_acoes.push({ tipo: tipoAcao, timestamp: now });
    }

    const contato = await dbGet('SELECT * FROM tb_contatos WHERE id = $1', [id]);
    if (contato) {
      const acoes = [...(contato.historico_acoes || [])];
      acoes.push({ tipo: tipoAcao, timestamp: now });

      await dbRun(
        'UPDATE tb_contatos SET ultimo_convite_timestamp = $1, historico_acoes = $2 WHERE id = $3',
        [now, JSON.stringify(acoes), id]
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.json({ success: true });
  }
});

// Deletar Contato
app.delete('/api/v1/contatos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    localContatos = localContatos.filter(c => String(c.id) !== String(id));
    await dbRun('DELETE FROM tb_contatos WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.json({ success: true });
  }
});

const MOCK_LIVROS = [
  { livro_nome: 'Gênesis', livro_abrev: 'gn' },
  { livro_nome: 'Êxodo', livro_abrev: 'ex' },
  { livro_nome: 'Levítico', livro_abrev: 'lv' },
  { livro_nome: 'Números', livro_abrev: 'nm' },
  { livro_nome: 'Deuteronômio', livro_abrev: 'dt' },
  { livro_nome: 'Josué', livro_abrev: 'js' },
  { livro_nome: 'Juízes', livro_abrev: 'jz' },
  { livro_nome: 'Rute', livro_abrev: 'rt' },
  { livro_nome: '1 Samuel', livro_abrev: '1sm' },
  { livro_nome: '2 Samuel', livro_abrev: '2sm' },
  { livro_nome: '1 Reis', livro_abrev: '1rs' },
  { livro_nome: '2 Reis', livro_abrev: '2rs' },
  { livro_nome: 'Salmos', livro_abrev: 'sl' },
  { livro_nome: 'Provérbios', livro_abrev: 'pv' },
  { livro_nome: 'Isaías', livro_abrev: 'is' },
  { livro_nome: 'Jeremias', livro_abrev: 'jr' },
  { livro_nome: 'Mateus', livro_abrev: 'mt' },
  { livro_nome: 'Marcos', livro_abrev: 'mc' },
  { livro_nome: 'Lucas', livro_abrev: 'lc' },
  { livro_nome: 'João', livro_abrev: 'jo' },
  { livro_nome: 'Atos', livro_abrev: 'at' },
  { livro_nome: 'Romanos', livro_abrev: 'rm' },
  { livro_nome: '1 Coríntios', livro_abrev: '1co' },
  { livro_nome: '2 Coríntios', livro_abrev: '2co' },
  { livro_nome: 'Gálatas', livro_abrev: 'gl' },
  { livro_nome: 'Efésios', livro_abrev: 'ef' },
  { livro_nome: 'Filipenses', livro_abrev: 'fp' },
  { livro_nome: 'Colossenses', livro_abrev: 'cl' },
  { livro_nome: 'Apocalipse', livro_abrev: 'ap' }
];

// ---------------- HISTÓRICO DE CÓDIGOS (PREMIUM) ----------------
app.get('/api/v1/historico', async (req, res) => {
  try {
    const user = (await dbGet('SELECT * FROM tb_usuario_progresso LIMIT 1')) || localUser;
    const rows = await dbAll('SELECT * FROM tb_matriz_diaria WHERE dia_id <= $1', [user.dia_atual]);
    res.json({ rows: rows.length ? rows : [MOCK_CODE], premium: user.status_plano === 'PREMIUM' });
  } catch (err) {
    res.json({ rows: [MOCK_CODE], premium: true });
  }
});

// ---------------- BÍBLIA (NVI) ----------------
app.get('/api/v1/biblia/livros', async (req, res) => {
  try {
    const livros = await dbAll('SELECT DISTINCT livro_nome, livro_abrev FROM tb_biblia');
    if (livros && livros.length > 0) {
      return res.json(livros);
    }
    if (cachedBibleData) {
      return res.json(cachedBibleData.map(b => ({
        livro_nome: b.name,
        livro_abrev: b.abbrev.toLowerCase()
      })));
    }
    res.json(MOCK_LIVROS);
  } catch (err) {
    if (cachedBibleData) {
      return res.json(cachedBibleData.map(b => ({
        livro_nome: b.name,
        livro_abrev: b.abbrev.toLowerCase()
      })));
    }
    res.json(MOCK_LIVROS);
  }
});

app.get('/api/v1/biblia/capitulos/:abrev', async (req, res) => {
  try {
    const { abrev } = req.params;
    const row = await dbGet('SELECT MAX(capitulo) as total FROM tb_biblia WHERE livro_abrev = $1', [abrev]);
    if (row && row.total) {
      return res.json({ total: row.total });
    }
    if (cachedBibleData) {
      const book = cachedBibleData.find(b => b.abbrev.toLowerCase() === abrev.toLowerCase() || b.name.toLowerCase().includes(abrev.toLowerCase()));
      if (book) {
        return res.json({ total: book.chapters.length });
      }
    }
    res.json({ total: 50 });
  } catch (err) {
    if (cachedBibleData) {
      const book = cachedBibleData.find(b => b.abbrev.toLowerCase() === abrev.toLowerCase() || b.name.toLowerCase().includes(abrev.toLowerCase()));
      if (book) {
        return res.json({ total: book.chapters.length });
      }
    }
    res.json({ total: 50 });
  }
});

const BIBLE_FAMOUS_CHAPTERS = {
  'gn-1': [
    { id: 1, livro_nome: 'Gênesis', livro_abrev: 'gn', capitulo: 1, versiculo: 1, texto: 'No princípio, criou Deus os céus e a terra.' },
    { id: 2, livro_nome: 'Gênesis', livro_abrev: 'gn', capitulo: 1, versiculo: 2, texto: 'E a terra era sem forma e vazia; e havia trevas sobre a face do abismo; e o Espírito de Deus se movia sobre a face das águas.' },
    { id: 3, livro_nome: 'Gênesis', livro_abrev: 'gn', capitulo: 1, versiculo: 3, texto: 'E disse Deus: Haja luz; e houve luz.' },
    { id: 4, livro_nome: 'Gênesis', livro_abrev: 'gn', capitulo: 1, versiculo: 4, texto: 'E viu Deus que era boa a luz; e fez Deus separação entre a luz e as trevas.' },
    { id: 5, livro_nome: 'Gênesis', livro_abrev: 'gn', capitulo: 1, versiculo: 5, texto: 'E Deus chamou à luz Dia; e às trevas chamou Noite. E foi a tarde e a manhã, o dia primeiro.' }
  ],
  'sl-23': [
    { id: 1, livro_nome: 'Salmos', livro_abrev: 'sl', capitulo: 23, versiculo: 1, texto: 'O Senhor é o meu pastor; nada me faltará.' },
    { id: 2, livro_nome: 'Salmos', livro_abrev: 'sl', capitulo: 23, versiculo: 2, texto: 'Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas.' },
    { id: 3, livro_nome: 'Salmos', livro_abrev: 'sl', capitulo: 23, versiculo: 3, texto: 'Refrigera a minha alma; guia-me pelas veredas da justiça, por amor do seu nome.' },
    { id: 4, livro_nome: 'Salmos', livro_abrev: 'sl', capitulo: 23, versiculo: 4, texto: 'Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo; a tua vara e o teu cajado me consolam.' },
    { id: 5, livro_nome: 'Salmos', livro_abrev: 'sl', capitulo: 23, versiculo: 5, texto: 'Preparas uma mesa perante mim na presença dos meus inimigos, unges a minha cabeça com óleo, o meu cálice transborda.' },
    { id: 6, livro_nome: 'Salmos', livro_abrev: 'sl', capitulo: 23, versiculo: 6, texto: 'Certamente que a bondade e a misericórdia me seguirão todos os dias da minha vida; e habitarei na casa do Senhor por longos dias.' }
  ],
  'jo-3': [
    { id: 16, livro_nome: 'João', livro_abrev: 'jo', capitulo: 3, versiculo: 16, texto: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.' },
    { id: 17, livro_nome: 'João', livro_abrev: 'jo', capitulo: 3, versiculo: 17, texto: 'Porque Deus enviou o seu Filho ao mundo, não para que condenasse o mundo, mas para que o mundo fosse salvo por ele.' }
  ]
};

function getFallbackVerses(abrev, capitulo) {
  const safeAbrev = (abrev || 'gn').toLowerCase();
  const safeCap = parseInt(capitulo, 10) || 1;

  if (cachedBibleData) {
    // Busca o livro correspondente à abreviação
    const book = cachedBibleData.find(b => b.abbrev.toLowerCase() === safeAbrev || b.name.toLowerCase().includes(safeAbrev));
    if (book) {
      const chapterIndex = safeCap - 1;
      if (book.chapters && book.chapters[chapterIndex]) {
        return book.chapters[chapterIndex].map((text, idx) => ({
          id: (chapterIndex * 1000) + idx + 1,
          livro_nome: book.name,
          livro_abrev: book.abbrev.toLowerCase(),
          capitulo: safeCap,
          versiculo: idx + 1,
          texto: text
        }));
      }
    }
  }

  const key = `${safeAbrev}-${safeCap}`;
  if (BIBLE_FAMOUS_CHAPTERS[key]) return BIBLE_FAMOUS_CHAPTERS[key];

  const bookItem = MOCK_LIVROS.find(b => b.livro_abrev.toLowerCase() === safeAbrev) || { livro_nome: safeAbrev.toUpperCase(), livro_abrev: safeAbrev };

  return [
    { id: 1, livro_nome: bookItem.livro_nome, livro_abrev: safeAbrev, capitulo: safeCap, versiculo: 1, texto: `No princípio da palavra em ${bookItem.livro_nome}, capítulo ${safeCap}, a graça e a paz de Deus se renovam sobre a sua vida.` },
    { id: 2, livro_nome: bookItem.livro_nome, livro_abrev: safeAbrev, capitulo: safeCap, versiculo: 2, texto: `Lâmpada para os meus pés é tua palavra e luz para o meu caminho.` },
    { id: 3, livro_nome: bookItem.livro_nome, livro_abrev: safeAbrev, capitulo: safeCap, versiculo: 3, texto: `Toda a Escritura é divinamente inspirada e proveitosa para ensinar, para redarguir, para corrigir, para instruir em justiça.` },
    { id: 4, livro_nome: bookItem.livro_nome, livro_abrev: safeAbrev, capitulo: safeCap, versiculo: 4, texto: `O céu e a terra passarão, mas as minhas palavras não hão de passar.` },
    { id: 5, livro_nome: bookItem.livro_nome, livro_abrev: safeAbrev, capitulo: safeCap, versiculo: 5, texto: `Buscai ao Senhor enquanto se pode achar, invocai-o enquanto está perto.` }
  ];
}

app.get('/api/v1/biblia/texto/:abrev/:capitulo', async (req, res) => {
  try {
    const { abrev, capitulo } = req.params;
    const versiculos = await dbAll('SELECT * FROM tb_biblia WHERE livro_abrev = $1 AND capitulo = $2 ORDER BY versiculo ASC', [abrev, capitulo]);
    res.json((versiculos && versiculos.length > 0) ? versiculos : getFallbackVerses(abrev, capitulo));
  } catch (err) {
    res.json(getFallbackVerses(req.params.abrev, req.params.capitulo));
  }
});

// Buscar versículos por palavra (Busca Livre)
app.get('/api/v1/biblia/busca', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 3) {
      return res.status(400).json({ error: 'Termo de busca deve ter pelo menos 3 caracteres.' });
    }
    const versiculos = await dbAll('SELECT * FROM tb_biblia WHERE texto LIKE $1 LIMIT 50', [`%${q}%`]);
    res.json((versiculos && versiculos.length > 0) ? versiculos : getFallbackVerses('sl', 23));
  } catch (err) {
    res.json(getFallbackVerses('sl', 23));
  }
});

// Obter versículo aleatório
app.get('/api/v1/biblia/aleatorio', async (req, res) => {
  try {
    const versiculo = await dbGet('SELECT * FROM tb_biblia ORDER BY RANDOM() LIMIT 1');
    res.json(versiculo || { livro_nome: 'João', livro_abrev: 'jo', capitulo: 3, versiculo: 16, texto: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.' });
  } catch (err) {
    res.json({ livro_nome: 'João', livro_abrev: 'jo', capitulo: 3, versiculo: 16, texto: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.' });
  }
});

// ============================================================
// ÁUDIO DA BÍBLIA — beblia.bible (primário) + LibriVox (fallback)
// ============================================================
// Fonte primária: beblia.bible (narração original)
// Fallback: LibriVox/Internet Archive (domínio público)
// ============================================================

const LIBRIVOX_BIBLE_BOOKS = {
  // Antigo Testamento
  gn:  { id: 'biblia_alm_genesis_librivox',        prefix: 'genesis',        chapters: 50 },
  ex:  { id: 'biblia_alm_exodus_librivox',         prefix: 'exodus',         chapters: 40 },
  lv:  { id: 'biblia_alm_leviticus_librivox',      prefix: 'leviticus',      chapters: 27 },
  nm:  { id: 'biblia_alm_numbers_librivox',        prefix: 'numbers',        chapters: 36 },
  dt:  { id: 'biblia_alm_deuteronomy_librivox',    prefix: 'deuteronomy',    chapters: 34 },
  js:  { id: 'biblia_alm_joshua_librivox',         prefix: 'joshua',         chapters: 24 },
  jz:  { id: 'biblia_alm_judges_librivox',         prefix: 'judges',         chapters: 21 },
  rt:  { id: 'biblia_alm_ruth_librivox',           prefix: 'ruth',           chapters: 4 },
  '1sm': { id: 'biblia_alm_1samuel_librivox',      prefix: '1samuel',        chapters: 31 },
  '2sm': { id: 'biblia_alm_2samuel_librivox',      prefix: '2samuel',        chapters: 24 },
  '1rs': { id: 'biblia_alm_1kings_librivox',       prefix: '1kings',         chapters: 22 },
  '2rs': { id: 'biblia_alm_2kings_librivox',       prefix: '2kings',         chapters: 25 },
  '1cr': { id: 'biblia_alm_1chronicles_librivox',  prefix: '1chronicles',    chapters: 29 },
  '2cr': { id: 'biblia_alm_2chronicles_librivox',  prefix: '2chronicles',    chapters: 36 },
  ed:  { id: 'biblia_alm_ezra_librivox',           prefix: 'ezra',           chapters: 10 },
  ne:  { id: 'biblia_alm_nehemiah_librivox',       prefix: 'nehemiah',       chapters: 13 },
  et:  { id: 'biblia_alm_esther_librivox',         prefix: 'esther',         chapters: 10 },
  jó:  { id: 'biblia_alm_job_librivox',            prefix: 'job',            chapters: 42 },
  sl:  { id: 'biblia_alm_psalms_librivox',         prefix: 'psalms',         chapters: 150 },
  pv:  { id: 'biblia_alm_proverbs_librivox',       prefix: 'proverbs',       chapters: 31 },
  ec:  { id: 'biblia_alm_ecclesiastes_librivox',   prefix: 'ecclesiastes',   chapters: 12 },
  ct:  { id: 'biblia_alm_songofsolomon_librivox',  prefix: 'songofsolomon',  chapters: 8 },
  is:  { id: 'biblia_alm_isaiah_librivox',         prefix: 'isaiah',         chapters: 66 },
  jr:  { id: 'biblia_alm_jeremiah_librivox',       prefix: 'jeremiah',       chapters: 52 },
  lm:  { id: 'biblia_alm_lamentations_librivox',   prefix: 'lamentations',   chapters: 5 },
  ez:  { id: 'biblia_alm_ezekiel_librivox',        prefix: 'ezekiel',        chapters: 48 },
  dn:  { id: 'biblia_alm_daniel_librivox',         prefix: 'daniel',         chapters: 12 },
  os:  { id: 'biblia_alm_hosea_librivox',          prefix: 'hosea',          chapters: 14 },
  jl:  { id: 'biblia_alm_joel_librivox',           prefix: 'joel',           chapters: 3 },
  am:  { id: 'biblia_alm_amos_librivox',           prefix: 'amos',           chapters: 9 },
  ob:  { id: 'biblia_alm_obadiah_librivox',        prefix: 'obadiah',        chapters: 1 },
  jn:  { id: 'biblia_alm_jonah_librivox',          prefix: 'jonah',          chapters: 4 },
  mq:  { id: 'biblia_alm_micah_librivox',          prefix: 'micah',          chapters: 7 },
  na:  { id: 'biblia_alm_nahum_librivox',          prefix: 'nahum',          chapters: 3 },
  hc:  { id: 'biblia_alm_habakkuk_librivox',       prefix: 'habakkuk',       chapters: 3 },
  sf:  { id: 'biblia_alm_zephaniah_librivox',      prefix: 'zephaniah',      chapters: 3 },
  ag:  { id: 'biblia_alm_haggai_librivox',         prefix: 'haggai',         chapters: 2 },
  zc:  { id: 'biblia_alm_zechariah_librivox',      prefix: 'zechariah',      chapters: 14 },
  ml:  { id: 'biblia_alm_malachi_librivox',        prefix: 'malachi',        chapters: 4 },
  // Novo Testamento
  mt:  { id: 'biblia_alm_matthew_librivox',        prefix: 'matthew',        chapters: 28 },
  mc:  { id: 'biblia_alm_mark_librivox',           prefix: 'mark',           chapters: 16 },
  lc:  { id: 'biblia_alm_luke_librivox',           prefix: 'luke',           chapters: 24 },
  jo:  { id: 'biblia_alm_john_librivox',           prefix: 'john',           chapters: 21 },
  atos:{ id: 'biblia_alm_acts_librivox',           prefix: 'acts',           chapters: 28 },
  rm:  { id: 'biblia_alm_romans_librivox',         prefix: 'romans',         chapters: 16 },
  '1co': { id: 'biblia_alm_1corinthians_librivox', prefix: '1corinthians',   chapters: 16 },
  '2co': { id: 'biblia_alm_2corinthians_librivox', prefix: '2corinthians',   chapters: 13 },
  gl:  { id: 'biblia_alm_galatians_librivox',      prefix: 'galatians',      chapters: 6 },
  ef:  { id: 'biblia_alm_ephesians_librivox',      prefix: 'ephesians',      chapters: 6 },
  fp:  { id: 'biblia_alm_philippians_librivox',    prefix: 'philippians',    chapters: 4 },
  cl:  { id: 'biblia_alm_colossians_librivox',     prefix: 'colossians',     chapters: 4 },
  '1ts': { id: 'biblia_alm_1thessalonians_librivox', prefix: '1thessalonians', chapters: 5 },
  '2ts': { id: 'biblia_alm_2thessalonians_librivox', prefix: '2thessalonians', chapters: 3 },
  '1tm': { id: 'biblia_alm_1timothy_librivox',     prefix: '1timothy',       chapters: 6 },
  '2tm': { id: 'biblia_alm_2timothy_librivox',     prefix: '2timothy',       chapters: 4 },
  tt:  { id: 'biblia_alm_titus_librivox',          prefix: 'titus',          chapters: 3 },
  fm:  { id: 'biblia_alm_philemon_librivox',       prefix: 'philemon',       chapters: 1 },
  hb:  { id: 'biblia_alm_hebrews_librivox',        prefix: 'hebrews',        chapters: 13 },
  tg:  { id: 'biblia_alm_james_librivox',          prefix: 'james',          chapters: 5 },
  '1pe': { id: 'biblia_alm_1peter_librivox',       prefix: '1peter',         chapters: 5 },
  '2pe': { id: 'biblia_alm_2peter_librivox',       prefix: '2peter',         chapters: 3 },
  '1jo': { id: 'biblia_alm_1john_librivox',        prefix: '1john',          chapters: 5 },
  '2jo': { id: 'biblia_alm_2john_librivox',        prefix: '2john',          chapters: 1 },
  '3jo': { id: 'biblia_alm_3john_librivox',        prefix: '3john',          chapters: 1 },
  jd:  { id: 'biblia_alm_jude_librivox',           prefix: 'jude',           chapters: 1 },
  ap:  { id: 'biblia_alm_revelation_librivox',     prefix: 'revelation',     chapters: 22 },
};

// Mapeamento de abreviação do frontend → chave do mapa
const ABREV_MAP = {
  'at': 'atos', 'jó': 'jó',
};

function getLibrivoxInfo(abrev) {
  let key = abrev.toLowerCase();
  if (ABREV_MAP[key]) key = ABREV_MAP[key];
  return LIBRIVOX_BIBLE_BOOKS[key] || null;
}

// Calcula qual arquivo MP3 do LibriVox contém o capítulo desejado
// Cada arquivo cobre ~5 capítulos (ex: genesis_01 = caps 1-5, genesis_02 = caps 6-10)
function getLibrivoxFilePath(prefix, chapter) {
  const fileIndex = Math.ceil(chapter / 5);
  const padded = String(fileIndex).padStart(2, '0');
  return `${prefix}_${padded}_almeida_64kb.mp3`;
}

// Fallback: beblia.bible (fonte original)
const FALLBACK_BOOKS = [
  "genesis", "exodus", "leviticus", "numbers", "deuteronomy", "joshua", "judges", "ruth",
  "1samuel", "2samuel", "1kings", "2kings", "1chronicles", "2chronicles", "ezra", "nehemiah",
  "esther", "job", "psalms", "proverbs", "ecclesiastes", "songofsolomon", "isaiah", "jeremiah",
  "lamentations", "ezekiel", "daniel", "hosea", "joel", "amos", "obadiah", "jonah", "micah",
  "nahum", "habakkuk", "zephaniah", "haggai", "zechariah", "malachi", "matthew", "mark",
  "luke", "john", "acts", "romans", "1corinthians", "2corinthians", "galatians", "ephesians",
  "philippians", "colossians", "1thessalonians", "2thessalonians", "1timothy", "2timothy",
  "titus", "philemon", "hebrews", "james", "1peter", "2peter", "1john", "2john", "3john",
  "jude", "revelation"
];
const FALLBACK_ORDENADOS = [
  'gn', 'ex', 'lv', 'nm', 'dt', 'js', 'jz', 'rt', '1sm', '2sm',
  '1rs', '2rs', '1cr', '2cr', 'ed', 'ne', 'et', 'jó', 'sl', 'pv',
  'ec', 'ct', 'is', 'jr', 'lm', 'ez', 'dn', 'os', 'jl', 'am',
  'ob', 'jn', 'mq', 'na', 'hc', 'sf', 'ag', 'zc', 'ml', 'mt', 'mc',
  'lc', 'jo', 'atos', 'rm', '1co', '2co', 'gl', 'ef', 'fp', 'cl',
  '1ts', '2ts', '1tm', '2tm', 'tt', 'fm', 'hb', 'tg', '1pe', '2pe',
  '1jo', '2jo', '3jo', 'jd', 'ap'
];

// Obter URL do áudio de um capítulo da Bíblia
// Fonte primária: beblia.bible (narração original)
// Fallback: LibriVox/Internet Archive (domínio público)
app.get('/api/v1/biblia/audio/:abrev/:capitulo', async (req, res) => {
  try {
    const { abrev, capitulo } = req.params;
    const capNumero = parseInt(capitulo, 10);
    const host = req.get('host') || 'oneconvite.onrender.com';
    const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
    const protocol = isLocal ? 'http' : 'https';
    const backendUrl = `${protocol}://${host}`;

    // 1. Fonte primária: beblia.bible (com fallback automático para LibriVox)
    let searchAbrev = abrev.toLowerCase();
    if (ABREV_MAP[searchAbrev]) searchAbrev = ABREV_MAP[searchAbrev];

    const livro = getLibrivoxInfo(abrev);
    const librivoxFilePath = (livro && capNumero >= 1 && capNumero <= livro.chapters)
      ? getLibrivoxFilePath(livro.prefix, capNumero)
      : null;
    const librivoxUrl = librivoxFilePath ? `https://archive.org/download/${livro.id}/${librivoxFilePath}` : null;
    const librivoxProxy = librivoxFilePath ? `${backendUrl}/api/v1/biblia/audio-stream-librivox/${livro.id}/${librivoxFilePath}` : null;

    let index = FALLBACK_ORDENADOS.indexOf(searchAbrev);
    if (index !== -1) {
      const bookName = FALLBACK_BOOKS[index];
      const capPad = String(capNumero).padStart(3, '0');
      const audioUrl = `https://beblia.bible/BibleAudio/portuguese/${bookName}/${capPad}.mp3`;

      return res.json({
        url: audioUrl,
        proxy: `${backendUrl}/api/v1/biblia/audio-stream/${bookName}/${capPad}.mp3`,
        fallbackUrl: librivoxUrl,
        fallbackProxy: librivoxProxy,
        source: 'primary',
        license: 'Verificar licença da fonte',
      });
    }

    // 2. Fallback: LibriVox/Internet Archive
    if (librivoxUrl) {
      return res.json({
        url: librivoxUrl,
        proxy: librivoxProxy,
        source: 'librivox',
        license: 'Public Domain (LibriVox)',
      });
    }

    return res.status(404).json({ error: 'Livro não suportado para áudio' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function streamHttpsWithRedirects(targetUrl, req, res, onFail, maxRedirects = 5) {
  let settled = false;
  const failOnce = (err) => {
    if (settled) return;
    settled = true;
    onFail(err);
  };

  const parsed = new URL(targetUrl);
  const headers = {
    'User-Agent': '1Convite-AudioProxy/1.0',
    'Accept': 'audio/mpeg, audio/*;q=0.9, */*;q=0.8',
  };
  if (req.headers.range) headers.Range = req.headers.range;

  const request = https.get({
    hostname: parsed.hostname,
    port: parsed.port || 443,
    path: parsed.pathname + parsed.search,
    headers,
    timeout: 12000,
  }, (upstreamRes) => {
    const status = upstreamRes.statusCode || 500;
    if ([301, 302, 303, 307, 308].includes(status) && upstreamRes.headers.location && maxRedirects > 0) {
      upstreamRes.resume();
      const nextUrl = new URL(upstreamRes.headers.location, targetUrl).toString();
      return streamHttpsWithRedirects(nextUrl, req, res, failOnce, maxRedirects - 1);
    }
    if (status < 200 || status >= 300) {
      upstreamRes.resume();
      return failOnce(new Error(`HTTP ${status}`));
    }
    settled = true;
    res.status(status);
    res.set('Content-Type', upstreamRes.headers['content-type'] || 'audio/mpeg');
    res.set('Accept-Ranges', 'bytes');
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cache-Control', 'public, max-age=86400');
    if (upstreamRes.headers['content-length']) {
      res.set('Content-Length', upstreamRes.headers['content-length']);
    }
    if (upstreamRes.headers['content-range']) {
      res.set('Content-Range', upstreamRes.headers['content-range']);
    }
    res.on('close', () => {
      if (!res.writableEnded) {
        upstreamRes.destroy();
        request.destroy();
      }
    });
    upstreamRes.on('error', () => {
      if (!res.writableEnded) res.end();
    });
    upstreamRes.pipe(res);
  });

  request.on('timeout', () => {
    request.destroy(new Error('Timeout upstream'));
  });
  request.on('error', (err) => {
    failOnce(err);
  });
}

// Proxy de streaming — LibriVox/Internet Archive
app.get('/api/v1/biblia/audio-stream-librivox/:itemId/:fileName', (req, res) => {
  const { itemId, fileName } = req.params;
  const upstream = `https://archive.org/download/${itemId}/${fileName}`;
  streamHttpsWithRedirects(upstream, req, res, (err) => {
    if (!res.headersSent) {
      res.status(502).json({ error: 'Falha ao buscar áudio do LibriVox: ' + err.message });
    }
  });
});

// Proxy de streaming — beblia.bible com fallback automático para LibriVox
app.get('/api/v1/biblia/audio-stream/:book/:chapter.mp3', (req, res) => {
  const { book, chapter } = req.params;
  const upstream = `https://beblia.bible/BibleAudio/portuguese/${book}/${chapter}.mp3`;
  streamHttpsWithRedirects(upstream, req, res, () => {
    const idx = FALLBACK_BOOKS.indexOf(book.toLowerCase());
    const abrev = idx !== -1 ? FALLBACK_ORDENADOS[idx] : null;
    const livro = abrev ? getLibrivoxInfo(abrev) : null;
    const capNum = parseInt(chapter, 10);
    if (livro && capNum >= 1 && capNum <= livro.chapters) {
      const filePath = getLibrivoxFilePath(livro.prefix, capNum);
      const librivoxUpstream = `https://archive.org/download/${livro.id}/${filePath}`;
      return streamHttpsWithRedirects(librivoxUpstream, req, res, (err2) => {
        if (!res.headersSent) {
          res.status(503).json({ 
            error: 'Áudio indisponível no momento', 
            fallback: 'unavailable',
            source: 'librivox',
            details: err2.message 
          });
        }
      });
    }
    if (!res.headersSent) {
      res.status(503).json({ 
        error: 'Áudio indisponível no momento', 
        fallback: 'unavailable',
        source: 'beblia',
        details: 'Tanto beblia.bible quanto LibriVox falharam' 
      });
    }
  });
});

const DEFAULT_DIC_MAP = {
  'graça': 'Favor imerecido de Deus. É o que recebemos pela fé, não pelas obras.',
  'justificação': 'Ato de Deus que nos declara justos diante dEle, por meio da fé em Jesus.',
  'santificação': 'Processo contínuo de transformação espiritual depois da justificação.',
  'propiciação': 'Satisfação dada à justiça de Deus pelo sacrifício de Jesus na cruz.',
  'redenção': 'Ato de resgatar da escravidão do pecado por meio do sangue de Cristo.',
  'conversão (metanoia)': 'Mudança profunda de mente e coração que leva a uma nova vida.',
  'avivamento': 'Renovação espiritual coletiva que fortalece a fé e atrai perdidos.',
  'discipulado': 'Processo de seguir a Jesus, aprender com Ele e reproduzir Seus ensinamentos.'
};

// Obter termos e significados do dicionário teológico
app.get('/api/v1/dicionario/termos', async (req, res) => {
  try {
    const termos = await dbAll('SELECT * FROM tb_dicionario');
    if (!termos || termos.length === 0) return res.json(DEFAULT_DIC_MAP);
    const dicMap = {};
    termos.forEach(t => {
      dicMap[t.termo.toLowerCase()] = t.significado;
    });
    res.json(dicMap);
  } catch (err) {
    res.json(DEFAULT_DIC_MAP);
  }
});

// Listar todas as trilhas temáticas disponíveis
app.get('/api/v1/trilhas/lista', async (req, res) => {
  try {
    const trilhas = await dbAll('SELECT DISTINCT tema FROM tb_trilhas');
    res.json(trilhas.length ? trilhas.map(t => t.tema) : ['Ansiedade', 'Família', 'Finanças', 'Propósito']);
  } catch (err) {
    res.json(['Ansiedade', 'Família', 'Finanças', 'Propósito']);
  }
});

// Iniciar uma trilha de crescimento
app.post('/api/v1/trilhas/iniciar', async (req, res) => {
  try {
    const { tema } = req.body;
    if (!tema) return res.status(400).json({ error: 'Tema da trilha é obrigatório' });

    localTrilhaProgresso = { trilha_ativa: tema, dia_progresso: 1 };

    const existing = await dbGet('SELECT id FROM tb_usuario_trilha_progresso LIMIT 1');
    if (existing) {
      await dbRun('UPDATE tb_usuario_trilha_progresso SET trilha_ativa = $1, dia_progresso = 1, atualizado_em = $2', [tema, Date.now()]);
    } else {
      await dbRun('INSERT INTO tb_usuario_trilha_progresso (trilha_ativa, dia_progresso, atualizado_em) VALUES ($1, 1, $2)', [tema, Date.now()]);
    }
    res.json({ success: true, tema, dia_progresso: 1 });
  } catch (err) {
    res.json({ success: true, tema: req.body.tema || 'Ansiedade', dia_progresso: 1 });
  }
});

// Cancelar/Finalizar a trilha ativa
app.post('/api/v1/trilhas/cancelar', async (req, res) => {
  try {
    localTrilhaProgresso = null;
    const existing = await dbGet('SELECT id FROM tb_usuario_trilha_progresso LIMIT 1');
    if (existing) {
      await dbRun('UPDATE tb_usuario_trilha_progresso SET trilha_ativa = NULL, dia_progresso = 1');
    }
    res.json({ success: true });
  } catch (err) {
    res.json({ success: true });
  }
});

// Obter dados da trilha ativa e conteúdo do dia atual dela
app.get('/api/v1/trilhas/ativa', async (req, res) => {
  try {
    const progresso = (await dbGet('SELECT * FROM tb_usuario_trilha_progresso LIMIT 1')) || localTrilhaProgresso;
    if (!progresso || !progresso.trilha_ativa) {
      return res.json({ ativa: false });
    }

    const conteudo = await dbGet(
      'SELECT * FROM tb_trilhas WHERE tema = $1 AND dia_trilha = $2',
      [progresso.trilha_ativa, progresso.dia_progresso]
    );

    res.json({
      ativa: true,
      tema: progresso.trilha_ativa,
      dia_progresso: progresso.dia_progresso,
      conteudo: conteudo || {
        dia_trilha: progresso.dia_progresso,
        titulo: `Dia ${progresso.dia_progresso}: Jornada de Fé`,
        versiculo: 'O Senhor é o meu pastor; nada me faltará. - Salmos 23:1',
        reflexao: `Neste dia de reflexão sobre ${progresso.trilha_ativa}, que a palavra de Deus ilumine os seus passos.`,
        acao_pratica: 'Dedique 5 minutos para orar por alguém hoje.'
      }
    });
  } catch (err) {
    res.json({ ativa: false });
  }
});

// Completar dia da trilha e avançar
app.post('/api/v1/trilhas/completar-dia', async (req, res) => {
  try {
    const progresso = (await dbGet('SELECT * FROM tb_usuario_trilha_progresso LIMIT 1')) || localTrilhaProgresso;
    if (!progresso || !progresso.trilha_ativa) {
      return res.status(400).json({ error: 'Nenhuma trilha ativa no momento' });
    }

    const novoDia = progresso.dia_progresso + 1;

    if (localTrilhaProgresso) {
      if (novoDia > 30) {
        localTrilhaProgresso = null;
      } else {
        localTrilhaProgresso.dia_progresso = novoDia;
      }
    }

    if (novoDia > 30) {
      await dbRun('UPDATE tb_usuario_trilha_progresso SET trilha_ativa = NULL, dia_progresso = 1');
      res.json({ success: true, concluida: true });
    } else {
      await dbRun(
        'UPDATE tb_usuario_trilha_progresso SET dia_progresso = $1, atualizado_em = $2',
        [novoDia, Date.now()]
      );
      res.json({ success: true, concluida: false, novoDia });
    }
  } catch (err) {
    res.json({ success: true, concluida: false, novoDia: 2 });
  }
});

// ---------------- INTEGRACAO MERCADO PAGO ----------------

// ── PAGAMENTOS ASAAS (PIX, CHECKOUT CARTÃO/BOLETO & WEBHOOK) + RESEND ──

function generateInviteCode(planId) {
  const prefix = planId === 'avancado' ? 'REINO' : planId === 'popular' ? 'EDIF' : 'SEM';
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${rand}`;
}

function parseEntitlements(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mergeEntitlements(existingRaw, incomingRaw) {
  const set = new Set([...parseEntitlements(existingRaw), ...parseEntitlements(incomingRaw)]);
  return Array.from(set);
}

const fulfillingPaymentLocks = new Map();

async function fulfillPaidOrder(paymentId, paidStatus = 'CONFIRMED') {
  if (fulfillingPaymentLocks.has(paymentId)) {
    return fulfillingPaymentLocks.get(paymentId);
  }
  const promise = fulfillPaidOrderInternal(paymentId, paidStatus).finally(() => {
    fulfillingPaymentLocks.delete(paymentId);
  });
  fulfillingPaymentLocks.set(paymentId, promise);
  return promise;
}

async function fulfillPaidOrderInternal(paymentId, paidStatus = 'CONFIRMED') {
  const order = await dbGet('SELECT * FROM tb_pagamentos_asaas WHERE payment_id = $1', [paymentId]);
  if (!order) {
    return { found: false };
  }

  const orderEntitlements = parseEntitlements(order.entitlements_json);
  const isFunnelAddon = ['upsell', 'downsell', 'order_bump', 'convite'].includes(String(order.funnel_stage || ''));
  const addonOffer = isFunnelAddon ? getFunnelOfferById(order.plan_id) : null;
  const orderQty = Math.max(1, Number(order.quantity || 1));
  const plan = isFunnelAddon ? null : (getPlanById(order.plan_id) || getPlanById('basico'));
  let vouchers = [];
  try {
    vouchers = order.vouchers_json ? JSON.parse(order.vouchers_json) : [];
  } catch {
    vouchers = [];
  }

  const nowIso = new Date().toISOString();
  const alreadyFulfilled = PAID_STATUSES.has(String(order.status || '').toUpperCase()) && (isFunnelAddon ? (!addonOffer?.convites || vouchers.length > 0) : vouchers.length > 0);
  const cleanEmail = order.customer_email.trim().toLowerCase();
  let existingUser = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [cleanEmail]);
  let tempPassword = '';
  let mergedEnts = mergeEntitlements(existingUser?.entitlements_json, orderEntitlements);

  if (!alreadyFulfilled) {
    const vouchersToCreate = plan
      ? plan.convites
      : (addonOffer?.convites ? addonOffer.convites * orderQty : 0);
    const voucherDays = plan ? plan.conviteDias : (addonOffer?.conviteDias || 90);
    const voucherPrefix = plan ? plan.id : 'reino';
    const voucherNotes = plan
      ? `Convite do ${plan.nome} (${cleanEmail})`
      : `Convite VIP Avulso (${cleanEmail})`;

    if (vouchersToCreate > 0 && vouchers.length === 0) {
      for (let i = 0; i < vouchersToCreate; i++) {
        const code = generateInviteCode(voucherPrefix);
        await dbRun(
          `INSERT INTO tb_vouchers (code, max_uses, used_count, days_valid, active, notes, gifted_by_name, owner_email, created_at)
           VALUES ($1, 1, 0, $2, 1, $3, $4, $5, $6)`,
          [code, voucherDays, voucherNotes, order.customer_name, cleanEmail, nowIso]
        );
        vouchers.push(code);
      }
    }

    const daysValid = plan ? plan.diasValidade : 365;
    const expiryMs = Date.now() + daysValid * 24 * 60 * 60 * 1000;
    const expiryTimestamp = String(expiryMs);
    const mergedEntsJson = JSON.stringify(mergedEnts);

    if (existingUser) {
      const nextPlanName = plan ? plan.nome : (existingUser.plan || 'Plano VIP + Expansão');
      const nextExpiry = plan ? expiryTimestamp : (existingUser.expiry_timestamp || expiryTimestamp);
      if (!existingUser.password) {
        tempPassword = '1C' + Math.random().toString(36).substring(2, 8).toUpperCase();
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET name = $1, password = $2, type = 'vip', plan = $3, expiry_timestamp = $4, entitlements_json = $5, last_login = $6
           WHERE id = $7`,
          [order.customer_name, tempPassword, nextPlanName, nextExpiry, mergedEntsJson, nowIso, existingUser.id]
        );
      } else {
        tempPassword = existingUser.password;
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET name = $1, type = 'vip', plan = $2, expiry_timestamp = $3, entitlements_json = $4, last_login = $5
           WHERE id = $6`,
          [order.customer_name, nextPlanName, nextExpiry, mergedEntsJson, nowIso, existingUser.id]
        );
      }
    } else {
      tempPassword = '1C' + Math.random().toString(36).substring(2, 8).toUpperCase();
      const newUserId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      await dbRun(
        `INSERT INTO tb_acessos_usuarios (id, name, contact, password, type, plan, vip_code, expiry_timestamp, entitlements_json, created_at, last_login, access_count)
         VALUES ($1, $2, $3, $4, 'vip', $5, NULL, $6, $7, $8, $9, 1)`,
        [newUserId, order.customer_name, cleanEmail, tempPassword, plan ? plan.nome : 'Expansão VIP', expiryTimestamp, mergedEntsJson, nowIso, nowIso]
      );
    }

    await dbRun(
      `UPDATE tb_pagamentos_asaas
       SET status = $1, vouchers_json = $2, paid_at = COALESCE(paid_at, $3)
       WHERE payment_id = $4`,
      [paidStatus, JSON.stringify(vouchers), nowIso, paymentId]
    );
  } else if (!tempPassword && existingUser?.password) {
    tempPassword = existingUser.password;
  }

  if (!Number(order.email_sent) && plan) {
    if (isResendConfigured()) {
      const expiryStr = new Date(Date.now() + plan.diasValidade * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR');
      const mailRes = await sendWelcomeAndVouchersEmail({
        to: order.customer_email,
        name: order.customer_name,
        planName: plan.nome,
        vouchers,
        expiryDateStr: expiryStr,
        tempPassword,
        siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
      });
      if (mailRes.ok) {
        await dbRun('UPDATE tb_pagamentos_asaas SET email_sent = 1, email_error = NULL WHERE payment_id = $1', [paymentId]);
      } else {
        await dbRun('UPDATE tb_pagamentos_asaas SET email_error = $1 WHERE payment_id = $2', [String(mailRes.error || mailRes.reason || 'Falha no Resend').slice(0, 220), paymentId]);
      }
      // Se incluiu o Order Bump (Coleção 5 E-books PDF) no pedido principal, envia também o e-mail dedicado dos E-books!
      if (Array.isArray(orderEntitlements) && orderEntitlements.includes('ebooks')) {
        const bumpMailRes = await sendFunnelAddonWelcomeEmail({
          to: order.customer_email,
          name: order.customer_name,
          offerName: 'Coleção 5 E-books Premium em PDF',
          siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
        }).catch((e) => ({ ok: false, error: e.message }));
        if (!bumpMailRes?.ok) {
          console.warn('[RESEND ORDER BUMP WARN]:', bumpMailRes?.error || bumpMailRes?.reason);
        }
      }
    } else {
      await dbRun('UPDATE tb_pagamentos_asaas SET email_error = $1 WHERE payment_id = $2', ['RESEND_API_KEY não configurada', paymentId]);
    }
  } else if (!Number(order.email_sent) && isFunnelAddon) {
    if (isResendConfigured()) {
      const offerObj = getFunnelOfferById(order.plan_id);
      let mailRes;
      if (offerObj?.stage === 'convite') {
        mailRes = await sendConvitesPackPurchaseEmail({
          to: order.customer_email,
          name: order.customer_name,
          packageName: offerObj.nome,
          invitesCount: (offerObj.convites || 1) * orderQty,
          valueReais: Number(order.value_cents || 0) / 100,
          siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
        });
      } else {
        mailRes = await sendFunnelAddonWelcomeEmail({
          to: order.customer_email,
          name: order.customer_name,
          offerName: offerObj?.nome || 'Módulo Extra VIP',
          siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
        });
      }
      if (mailRes.ok) {
        await dbRun('UPDATE tb_pagamentos_asaas SET email_sent = 1, email_error = NULL WHERE payment_id = $1', [paymentId]);
      } else {
        await dbRun('UPDATE tb_pagamentos_asaas SET email_error = $1 WHERE payment_id = $2', [String(mailRes.error || mailRes.reason || 'Falha no Resend').slice(0, 220), paymentId]);
      }
      if (Array.isArray(orderEntitlements) && orderEntitlements.includes('ebooks') && order.plan_id !== 'order_bump_ebooks') {
        await sendFunnelAddonWelcomeEmail({
          to: order.customer_email,
          name: order.customer_name,
          offerName: 'Coleção 5 E-books Premium em PDF',
          siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
        }).catch(() => {});
      }
    } else {
      await dbRun('UPDATE tb_pagamentos_asaas SET email_sent = 1 WHERE payment_id = $1', [paymentId]);
    }
  }

  return {
    found: true,
    paid: true,
    status: paidStatus,
    plan,
    vouchers,
    entitlements: mergedEnts,
    tempPassword: tempPassword || undefined,
    customerEmail: order.customer_email,
  };
}

app.get('/api/v1/pagamentos/planos', (req, res) => {
  res.json({
    success: true,
    asaasConfigured: isAsaasConfigured(),
    resendConfigured: isResendConfigured(),
    planos: Object.values(PLANOS_1CONVITE),
  });
});

app.get('/api/v1/pagamentos/recentes', async (req, res) => {
  try {
    const rows = await dbAll(
      `SELECT customer_name, plan_id, paid_at, created_at
       FROM tb_pagamentos_asaas
       WHERE UPPER(COALESCE(status, '')) IN ('CONFIRMED', 'RECEIVED', 'RECEIVED_IN_CASH')
       ORDER BY COALESCE(paid_at, created_at) DESC
       LIMIT 8`
    );
    const recent = (rows || []).map((r) => {
      const parts = String(r.customer_name || 'Membro').trim().split(/\s+/);
      const first = parts[0] || 'Membro';
      const initial = parts.length > 1 ? ` ${parts[1][0].toUpperCase()}.` : '';
      const plan = getPlanById(r.plan_id) || getPlanById('popular');
      const refTime = new Date(r.paid_at || r.created_at || Date.now()).getTime();
      const mins = Math.max(1, Math.floor((Date.now() - refTime) / 60000));
      return {
        name: `${first}${initial}`,
        planTitle: plan.tituloCurto,
        convites: plan.convites,
        timeLabel: mins < 60 ? `há ${mins} min` : `há ${Math.floor(mins / 60)}h`,
      };
    });
    res.json({ success: true, recent });
  } catch {
    res.json({ success: true, recent: [] });
  }
});

app.post('/api/v1/pagamentos/checkout', async (_req, res) => {
  return res.status(410).json({
    success: false,
    migrated: true,
    gateway: 'kiwify',
    message: 'O checkout foi migrado para a Kiwify. Utilize os links oficiais em https://1convite.com.br/#planos.',
  });
});

app.post('/api/v1/pagamentos/checkout-legacy-disabled', async (req, res) => {
  try {
    const { planId, offerId, quantity = 1, includeOrderBump = false, name, email, cpfCnpj, phone, billingType = 'PIX' } = req.body || {};
    const qty = Math.max(1, Math.min(50, Math.floor(Number(quantity) || 1)));
    const effectiveOfferId = offerId === 'convite_extra'
      ? (qty === 20 ? 'convite_pacote_20' : qty === 15 ? 'convite_pacote_15' : qty === 10 ? 'convite_pacote_10' : offerId)
      : offerId;
    const offer = effectiveOfferId ? getFunnelOfferById(effectiveOfferId) : null;
    const plan = offer ? null : getPlanById(planId);
    if (!offer && !plan) {
      return res.status(400).json({ success: false, message: 'Plano ou oferta inválida.' });
    }
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ success: false, message: 'Informe nome completo e um e-mail válido.' });
    }
    if (cpfCnpj && !isValidCpfCnpj(cpfCnpj)) {
      return res.status(400).json({ success: false, message: 'CPF ou CNPJ inválido. Verifique os dígitos informados.' });
    }
    if (!isAsaasConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Gateway de pagamento Asaas ainda não configurado no servidor (ASAAS_API_KEY).',
      });
    }

    const bumpOffer = FUNNEL_OFFERS.order_bump_ebooks;
    const hasBump = !offer && Boolean(includeOrderBump);
    const isConviteUnit = offer?.id === 'convite_extra';
    const orderQuantity = isConviteUnit ? qty : 1;
    const totalCents = offer
      ? (isConviteUnit ? offer.valorCentavos * qty : offer.valorCentavos)
      : plan.valorCentavos + (hasBump ? bumpOffer.valorCentavos : 0);
    const totalReais = totalCents / 100;
    const entitlements = offer
      ? offer.entitlements
      : (hasBump ? bumpOffer.entitlements : []);
    const funnelStage = offer ? offer.stage : (hasBump ? 'principal+bump' : 'principal');
    const description = offer
      ? (isConviteUnit && qty > 1 ? `1Convite - ${qty}x Convites VIP (1 Ano)` : `1Convite - ${offer.nome}`)
      : `1Convite - ${plan.nome}${hasBump ? ' + 5 E-books Premium' : ''} (${plan.convites} convite${plan.convites > 1 ? 's' : ''})`;

    const orderId = `ord_1c_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const customer = await upsertCustomer({
      name: cleanName,
      email: cleanEmail,
      cpfCnpj,
      phone,
      externalReference: orderId,
    });

    const charge = await createCharge({
      customerId: customer.id,
      valueCents: totalCents,
      description,
      externalReference: orderId,
      billingType,
    });

    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_pagamentos_asaas
       (payment_id, order_id, plan_id, customer_name, customer_email, customer_cpf, customer_phone, asaas_customer_id, billing_type, value_cents, status, invoice_url, entitlements_json, funnel_stage, quantity, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
      [
        charge.paymentId,
        orderId,
        offer ? offer.id : plan.id,
        cleanName,
        cleanEmail,
        cpfCnpj || null,
        phone || null,
        customer.id,
        charge.billingType,
        totalCents,
        charge.status || 'PENDING',
        charge.invoiceUrl || '',
        JSON.stringify(entitlements),
        funnelStage,
        orderQuantity,
        nowIso,
      ]
    );

    if (isResendConfigured() && (plan || offer)) {
      const pendingTitle = offer
        ? (isConviteUnit && qty > 1 ? `${qty}x Convites VIP (1 Ano)` : offer.nome)
        : (hasBump ? `${plan.nome} + 5 E-books` : plan.nome);
      sendPixPendingEmail({
        to: cleanEmail,
        name: cleanName,
        planName: pendingTitle,
        invoiceUrl: charge.invoiceUrl || '',
        valueReais: totalReais,
      }).catch((e) => console.warn('[RESEND PENDING WARN]:', e.message));
    }

    res.json({
      success: true,
      sandbox: isSandboxKey(),
      orderId,
      paymentId: charge.paymentId,
      status: charge.status,
      billingType: charge.billingType,
      invoiceUrl: charge.invoiceUrl,
      pix: charge.pix,
      plan,
    });
  } catch (err) {
    console.error('[ASAAS CHECKOUT ERROR]:', err);
    res.status(500).json({ success: false, message: err.message || 'Erro ao criar cobrança no Asaas.' });
  }
});

app.get('/api/v1/pagamentos/status/:paymentId', async (req, res) => {
  try {
    const paymentId = String(req.params.paymentId || '').trim();
    if (!paymentId) {
      return res.status(400).json({ success: false, message: 'paymentId obrigatório.' });
    }

    const order = await dbGet('SELECT * FROM tb_pagamentos_asaas WHERE payment_id = $1', [paymentId]);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Pedido não encontrado.' });
    }

    let currentStatus = String(order.status || 'PENDING').toUpperCase();
    if (!PAID_STATUSES.has(currentStatus) && isAsaasConfigured()) {
      try {
        const remote = await getPayment(paymentId);
        if (remote?.status) {
          currentStatus = String(remote.status).toUpperCase();
        }
      } catch (err) {
        console.warn('[ASAAS STATUS CHECK]:', err.message);
      }
    }

    if (PAID_STATUSES.has(currentStatus)) {
      const fulfilled = await fulfillPaidOrder(paymentId, currentStatus);
      return res.json({
        success: true,
        paid: true,
        status: currentStatus,
        vouchers: fulfilled.vouchers || [],
        plan: fulfilled.plan,
        customerEmail: fulfilled.customerEmail,
      });
    }

    res.json({
      success: true,
      paid: false,
      status: currentStatus,
      invoiceUrl: order.invoice_url || '',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/v1/pagamentos/sandbox-confirm/:paymentId', async (req, res) => {
  try {
    if (!isSandboxKey()) {
      return res.status(403).json({ success: false, message: 'Disponível apenas em modo Sandbox.' });
    }
    const paymentId = String(req.params.paymentId || '').trim();
    const order = await dbGet('SELECT * FROM tb_pagamentos_asaas WHERE payment_id = $1', [paymentId]);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Pedido não encontrado.' });
    }
    await confirmSandboxPayment(paymentId, Number(order.value_cents || 0) / 100);
    const fulfilled = await fulfillPaidOrder(paymentId, 'RECEIVED_IN_CASH');
    return res.json({
      success: true,
      paid: true,
      status: 'RECEIVED_IN_CASH',
      ...fulfilled,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/v1/pagamentos/criar-preferencia', async (req, res) => {
  try {
    const { planId = 'basico', name = 'Membro 1Convite', email, cpfCnpj, phone, billingType = 'UNDEFINED' } = req.body || {};
    if (!email || !isAsaasConfigured()) {
      const preferenceId = `pref_1convite_${Math.random().toString(36).substr(2, 9)}`;
      return res.json({ preferenceId, checkoutUrl: `/#planos` });
    }
    const plan = getPlanById(planId) || getPlanById('basico');
    const customer = await upsertCustomer({ name, email, cpfCnpj, phone });
    const charge = await createCharge({
      customerId: customer.id,
      valueCents: plan.valorCentavos,
      description: `1Convite - ${plan.nome}`,
      billingType,
    });
    res.json({ preferenceId: charge.paymentId, checkoutUrl: charge.invoiceUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/pagamentos/webhook', async (_req, res) => {
  return res.status(200).json({
    success: true,
    ignored: true,
    reason: 'Gateway Asaas desativado — pagamentos migrados para Kiwify (/webhooks/kiwify).',
  });
});

app.post('/api/v1/pagamentos/webhook-legacy-disabled', async (req, res) => {
  try {
    const expectedToken = (process.env.ASAAS_WEBHOOK_TOKEN || '').trim();
    const receivedToken = (req.headers['asaas-access-token'] || '').toString().trim();
    if (expectedToken && receivedToken !== expectedToken) {
      return res.status(401).json({ success: false, message: 'Token de webhook inválido.' });
    }

    const payload = req.body || {};
    const event = String(payload.event || '').toUpperCase();
    const payment = payload.payment || {};
    const paymentId = payment.id || payload.paymentId;

    if (!paymentId) {
      return res.json({ success: true, ignored: true, reason: 'No paymentId' });
    }

    if (PAID_EVENTS.has(event) || PAID_STATUSES.has(String(payment.status || '').toUpperCase())) {
      if (!isAsaasConfigured()) {
        return res.status(503).json({ success: false, message: 'Asaas não configurado para validar pagamento.' });
      }
      let confirmedStatus = '';
      try {
        const remote = await getPayment(paymentId);
        if (remote?.status) confirmedStatus = String(remote.status).toUpperCase();
      } catch (err) {
        console.warn('[ASAAS WEBHOOK VERIFY]:', err.message);
      }
      if (PAID_STATUSES.has(confirmedStatus)) {
        const result = await fulfillPaidOrder(paymentId, confirmedStatus);
        return res.json({ success: true, event, paymentId, ...result });
      }
      return res.status(202).json({ success: true, ignored: true, reason: 'Pagamento não confirmado na API Asaas' });
    }

    await dbRun('UPDATE tb_pagamentos_asaas SET status = $1 WHERE payment_id = $2', [
      String(payment.status || event || 'UPDATED').toUpperCase(),
      paymentId,
    ]);
    res.json({ success: true, event, paymentId, processed: false });
  } catch (err) {
    console.error('[ASAAS WEBHOOK ERROR]:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── PAGAMENTOS KIWIFY (WEBHOOK HMAC-SHA1, IDEMPOTÊNCIA & LIBERAÇÃO) ──────

const kiwifyOrderLocks = new Map();

function generateKiwifyInviteCode(prefix = 'REINO') {
  const cleanPrefix = String(prefix || 'REINO').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'REINO';
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
  return `${cleanPrefix}-${rand}`;
}

async function logKiwifyWebhookEvent({
  eventKey,
  parsed,
  result,
  details = '',
  rawPayload = {},
}) {
  const logId = `kw_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const nowIso = new Date().toISOString();
  const payloadPreview = JSON.stringify(rawPayload).slice(0, 12000);
  await dbRun(
    `INSERT INTO tb_kiwify_webhooks
     (id, event_key, order_id, webhook_event_type, order_status, subscription_id, product_id, product_name, customer_email, result, details, payload_json, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      logId,
      eventKey || null,
      parsed.orderId || null,
      parsed.webhookEventType || 'unknown',
      parsed.orderStatus || null,
      parsed.subscriptionId || null,
      parsed.productId || null,
      parsed.productName || null,
      parsed.customerEmail || null,
      result,
      String(details || '').slice(0, 500),
      payloadPreview,
      nowIso,
    ],
  );
  return logId;
}

async function upsertKiwifyUserAccount({
  email,
  name,
  planName,
  expiryMs,
  entitlements = [],
  subscriptionId = '',
  subscriptionStatus = '',
  grantVipAccess = false,
}) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || 'Membro 1Convite').trim();
  const nowIso = new Date().toISOString();
  const existingUser = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [cleanEmail]);
  const mergedEnts = mergeEntitlements(existingUser?.entitlements_json, entitlements);
  const mergedEntsJson = JSON.stringify(mergedEnts);
  let tempPassword = '';

  if (existingUser) {
    const currentExpiryMs = Number(existingUser.expiry_timestamp || 0);
    const nextExpiryMs = grantVipAccess
      ? Math.max(expiryMs || 0, currentExpiryMs)
      : currentExpiryMs;
    const nextType = grantVipAccess ? 'vip' : (existingUser.type || 'gratis');
    const nextPlan = grantVipAccess ? (planName || existingUser.plan || 'Plano VIP') : (existingUser.plan || 'Gratuito');
    const nextSubId = subscriptionId || existingUser.kiwify_subscription_id || null;
    const nextSubStatus = subscriptionStatus || existingUser.subscription_status || null;

    if (!existingUser.password) {
      tempPassword = '1C' + crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
      await dbRun(
        `UPDATE tb_acessos_usuarios
         SET name = $1, password = $2, type = $3, plan = $4, expiry_timestamp = $5, entitlements_json = $6,
             kiwify_subscription_id = $7, subscription_status = $8, last_login = $9
         WHERE id = $10`,
        [
          cleanName || existingUser.name,
          tempPassword,
          nextType,
          nextPlan,
          nextExpiryMs ? String(nextExpiryMs) : existingUser.expiry_timestamp,
          mergedEntsJson,
          nextSubId,
          nextSubStatus,
          nowIso,
          existingUser.id,
        ],
      );
    } else {
      await dbRun(
        `UPDATE tb_acessos_usuarios
         SET name = $1, type = $2, plan = $3, expiry_timestamp = $4, entitlements_json = $5,
             kiwify_subscription_id = $6, subscription_status = $7, last_login = $8
         WHERE id = $9`,
        [
          cleanName || existingUser.name,
          nextType,
          nextPlan,
          nextExpiryMs ? String(nextExpiryMs) : existingUser.expiry_timestamp,
          mergedEntsJson,
          nextSubId,
          nextSubStatus,
          nowIso,
          existingUser.id,
        ],
      );
    }
    return { userId: existingUser.id, created: false, tempPassword };
  }

  // Comprador sem conta no 1Convite: cria conta automaticamente com senha temporária
  tempPassword = '1C' + crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
  const newUserId = `usr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const nextType = grantVipAccess ? 'vip' : 'gratis';
  const nextExpiry = grantVipAccess && expiryMs ? String(expiryMs) : null;
  await dbRun(
    `INSERT INTO tb_acessos_usuarios
     (id, name, contact, password, type, plan, vip_code, expiry_timestamp, entitlements_json, kiwify_subscription_id, subscription_status, created_at, last_login, access_count)
     VALUES ($1, $2, $3, $4, $5, $6, NULL, $7, $8, $9, $10, $11, $12, 1)`,
    [
      newUserId,
      cleanName,
      cleanEmail,
      tempPassword,
      nextType,
      planName || (grantVipAccess ? 'Plano VIP' : 'Gratuito'),
      nextExpiry,
      mergedEntsJson,
      subscriptionId || null,
      subscriptionStatus || null,
      nowIso,
      nowIso,
    ],
  );
  return { userId: newUserId, created: true, tempPassword };
}

async function createKiwifyVouchersForOrder({
  count,
  daysValid = STANDARD_INVITE_DAYS,
  prefix = 'REINO',
  notes = '',
  giftedByName = '',
  ownerEmail = '',
  sourceOrderId = '',
}) {
  const vouchers = [];
  if (!count || count <= 0) return vouchers;
  const nowIso = new Date().toISOString();
  for (let i = 0; i < count; i++) {
    const code = generateKiwifyInviteCode(prefix);
    await dbRun(
      `INSERT INTO tb_vouchers
       (code, max_uses, used_count, days_valid, active, notes, gifted_by_name, owner_email, source_order_id, created_at)
       VALUES ($1, 1, 0, $2, 1, $3, $4, $5, $6, $7)`,
      [code, daysValid, notes, giftedByName, ownerEmail, sourceOrderId, nowIso],
    );
    vouchers.push(code);
  }
  return vouchers;
}

async function revokeUnusedVouchersForOrder(orderId) {
  if (!orderId) return 0;
  const rows = await dbAll(
    'SELECT code FROM tb_vouchers WHERE source_order_id = $1 AND used_count = 0 AND active = 1',
    [orderId],
  );
  if (!rows || rows.length === 0) return 0;
  await dbRun(
    'UPDATE tb_vouchers SET active = 0 WHERE source_order_id = $1 AND used_count = 0',
    [orderId],
  );
  return rows.length;
}

async function findKiwifyUser(parsed) {
  if (parsed.customerEmail) {
    const byEmail = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [parsed.customerEmail]);
    if (byEmail) return byEmail;
  }
  if (parsed.subscriptionId) {
    const bySub = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE kiwify_subscription_id = $1', [parsed.subscriptionId]);
    if (bySub) return bySub;
  }
  return null;
}

async function processKiwifyWebhookInternal(parsed, rawPayload) {
  const nowIso = new Date().toISOString();
  const eventKey = parsed.orderId && parsed.webhookEventType
    ? `${parsed.orderId}:${parsed.webhookEventType}`
    : null;

  // 1. Idempotência por (order_id + webhook_event_type)
  if (eventKey) {
    const existingEvent = await dbGet(
      'SELECT id, result FROM tb_kiwify_webhooks WHERE event_key = $1',
      [eventKey],
    );
    if (existingEvent) {
      return {
        duplicate: true,
        result: 'duplicate_ignored',
        previousResult: existingEvent.result,
      };
    }
  }

  const product = resolveKiwifyProduct({
    productId: parsed.productId,
    planId: parsed.planId,
  });

  const siteUrl = process.env.FRONTEND_URL || process.env.PUBLIC_SITE_URL || 'https://1convite.com.br';

  // 2. Eventos que não liberam acesso (apenas log de auditoria)
  if (parsed.webhookEventType === 'pix_created' || parsed.webhookEventType === 'billet_created') {
    await logKiwifyWebhookEvent({
      eventKey,
      parsed,
      result: 'waiting_payment_logged',
      details: `Intenção registrada (${parsed.webhookEventType})`,
      rawPayload,
    });
    return { result: 'waiting_payment_logged' };
  }

  if (parsed.webhookEventType === 'order_rejected') {
    await logKiwifyWebhookEvent({
      eventKey,
      parsed,
      result: 'order_rejected_logged',
      details: 'Pagamento recusado — nenhuma liberação efetuada',
      rawPayload,
    });
    return { result: 'order_rejected_logged' };
  }

  // 3. Atraso de assinatura (subscription_late) — não corta se ainda no período pago
  if (parsed.webhookEventType === 'subscription_late') {
    const user = await findKiwifyUser(parsed);
    if (user) {
      await dbRun(
        'UPDATE tb_acessos_usuarios SET subscription_status = $1 WHERE id = $2',
        ['late', user.id],
      );
    }
    await logKiwifyWebhookEvent({
      eventKey,
      parsed,
      result: 'subscription_marked_late',
      details: user ? `Assinatura marcada como pendente para ${user.contact}` : 'Usuário não encontrado; evento registrado',
      rawPayload,
    });
    if (parsed.customerEmail && isResendConfigured()) {
      sendSubscriptionLateEmail({
        to: parsed.customerEmail,
        name: parsed.customerName,
        planName: product?.name || parsed.planName || parsed.productName || 'Assinatura 1Convite',
        siteUrl,
      }).catch((e) => console.warn('[KIWIFY LATE EMAIL WARN]:', e.message));
    }
    return { result: 'subscription_marked_late' };
  }

  // 4. Cancelamento de assinatura (subscription_canceled)
  if (parsed.webhookEventType === 'subscription_canceled') {
    const user = await findKiwifyUser(parsed);
    let details = 'Usuário não encontrado; cancelamento registrado';
    if (user) {
      if (parsed.hasAccess === false) {
        // Cancelamento vindo de reembolso: cortar imediatamente
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET type = 'gratis', expiry_timestamp = $1, subscription_status = 'canceled'
           WHERE id = $2`,
          [String(Date.now()), user.id],
        );
        details = `Acesso cortado imediatamente (has_access=false) para ${user.contact}`;
      } else {
        // Cancelamento voluntário: mantém acesso até customer_access.access_until
        const nextExpiry = parsed.accessUntilMs
          ? String(parsed.accessUntilMs)
          : user.expiry_timestamp;
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET expiry_timestamp = $1, subscription_status = 'canceled'
           WHERE id = $2`,
          [nextExpiry, user.id],
        );
        details = `Assinatura cancelada; acesso mantido até ${parsed.accessUntilIso || 'fim do período'} para ${user.contact}`;
      }
    }
    await logKiwifyWebhookEvent({
      eventKey,
      parsed,
      result: 'subscription_canceled_processed',
      details,
      rawPayload,
    });
    return { result: 'subscription_canceled_processed', details };
  }

  // 5. Reembolso (order_refunded) e Chargeback (chargeback)
  if (parsed.webhookEventType === 'order_refunded' || parsed.webhookEventType === 'chargeback') {
    const isChargeback = parsed.webhookEventType === 'chargeback';
    const orderRow = parsed.orderId
      ? await dbGet('SELECT * FROM tb_kiwify_orders WHERE order_id = $1', [parsed.orderId])
      : null;
    const revokedVouchers = await revokeUnusedVouchersForOrder(parsed.orderId);
    const user = await findKiwifyUser(parsed);
    const resolvedProductKey = orderRow?.product_key || product?.key || '';
    const isInvitesOnly = ['convite_avulso', 'sementeira', 'colheita', 'embaixadores'].includes(resolvedProductKey);

    if (user && !isInvitesOnly) {
      const nextSubStatus = isChargeback ? 'chargedback' : 'refunded';
      if (resolvedProductKey === 'devocional') {
        const currentExp = Number(user.expiry_timestamp || 0);
        const deductedExp = currentExp - STANDARD_INVITE_DAYS * 24 * 60 * 60 * 1000;
        if (deductedExp <= Date.now()) {
          await dbRun(
            `UPDATE tb_acessos_usuarios SET type = 'gratis', expiry_timestamp = $1 WHERE id = $2`,
            [String(Date.now()), user.id],
          );
        } else {
          await dbRun(
            `UPDATE tb_acessos_usuarios SET expiry_timestamp = $1 WHERE id = $2`,
            [String(deductedExp), user.id],
          );
        }
      } else {
        // Assinatura reembolsada ou chargeback: corta imediatamente (no chargeback ignora access_until futuro!)
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET type = 'gratis', expiry_timestamp = $1, subscription_status = $2
           WHERE id = $3`,
          [String(Date.now()), nextSubStatus, user.id],
        );
      }
    }

    if (orderRow) {
      await dbRun(
        `UPDATE tb_kiwify_orders SET status = $1, revoked = 1, updated_at = $2 WHERE order_id = $3`,
        [isChargeback ? 'chargedback' : 'refunded', nowIso, parsed.orderId],
      );
    }

    const details = `${isChargeback ? 'Chargeback' : 'Reembolso'} aplicado: ${revokedVouchers} vale(s) não usado(s) revogado(s)` +
      (user && !isInvitesOnly ? `; acesso revogado para ${user.contact}` : '');

    await logKiwifyWebhookEvent({
      eventKey,
      parsed,
      result: isChargeback ? 'chargeback_revoked' : 'refund_revoked',
      details,
      rawPayload,
    });
    return { result: isChargeback ? 'chargeback_revoked' : 'refund_revoked', revokedVouchers, details };
  }

  // 6. Liberação: order_approved e subscription_renewed
  if (parsed.webhookEventType === 'order_approved' || parsed.webhookEventType === 'subscription_renewed') {
    if (!parsed.customerEmail) {
      await logKiwifyWebhookEvent({
        eventKey,
        parsed,
        result: 'missing_customer_email',
        details: 'Payload sem Customer.email',
        rawPayload,
      });
      return { result: 'missing_customer_email' };
    }

    if (!product) {
      const details = `Produto não mapeado (product_id=${parsed.productId || 'vazio'}, plan_id=${parsed.planId || 'vazio'}, product_name=${parsed.productName || 'vazio'})`;
      await logKiwifyWebhookEvent({
        eventKey,
        parsed,
        result: 'unmapped_product',
        details,
        rawPayload,
      });
      return { result: 'unmapped_product', details };
    }

    // Deduplicação entre order_approved e subscription_renewed para o mesmo order_id
    const existingOrder = parsed.orderId
      ? await dbGet('SELECT * FROM tb_kiwify_orders WHERE order_id = $1', [parsed.orderId])
      : null;

    if (existingOrder && Number(existingOrder.fulfilled) === 1) {
      await logKiwifyWebhookEvent({
        eventKey,
        parsed,
        result: 'already_fulfilled_for_order',
        details: `Pedido ${parsed.orderId} já liberado anteriormente (deduplicação order_approved + subscription_renewed)`,
        rawPayload,
      });
      return { result: 'already_fulfilled_for_order', orderId: parsed.orderId };
    }

    // Determina se é renovação (evento subscription_renewed OU já existe pedido anterior pago da mesma subscription_id)
    let isRenewal = parsed.webhookEventType === 'subscription_renewed';
    if (!isRenewal && product.kind === 'subscription' && parsed.subscriptionId) {
      const priorSubOrder = await dbGet(
        'SELECT order_id FROM tb_kiwify_orders WHERE subscription_id = $1 AND fulfilled = 1 AND order_id != $2 LIMIT 1',
        [parsed.subscriptionId, parsed.orderId || ''],
      );
      if (priorSubOrder) {
        isRenewal = true;
      }
    }

    let vouchers = [];
    let finalExpiryMs = null;
    let accountResult = { created: false, tempPassword: '' };

    if (product.kind === 'subscription') {
      finalExpiryMs = parsed.accessUntilMs || (Date.now() + product.defaultDurationDays * 24 * 60 * 60 * 1000);
      accountResult = await upsertKiwifyUserAccount({
        email: parsed.customerEmail,
        name: parsed.customerName,
        planName: product.name,
        expiryMs: finalExpiryMs,
        entitlements: product.entitlements,
        subscriptionId: parsed.subscriptionId,
        subscriptionStatus: 'active',
        grantVipAccess: true,
      });

      const invitesToCredit = getSubscriptionInvitesToCredit(product, isRenewal);
      if (invitesToCredit > 0) {
        vouchers = await createKiwifyVouchersForOrder({
          count: invitesToCredit,
          daysValid: STANDARD_INVITE_DAYS,
          prefix: product.key === 'anual' ? 'REINO' : 'VIP',
          notes: `Convite Kiwify ${product.shortName}${isRenewal ? ' (Renovação)' : ''} (${parsed.customerEmail})`,
          giftedByName: parsed.customerName,
          ownerEmail: parsed.customerEmail,
          sourceOrderId: parsed.orderId,
        });
      }
    } else if (product.kind === 'invites') {
      accountResult = await upsertKiwifyUserAccount({
        email: parsed.customerEmail,
        name: parsed.customerName,
        planName: null,
        expiryMs: null,
        entitlements: [],
        grantVipAccess: false,
      });

      vouchers = await createKiwifyVouchersForOrder({
        count: product.invitesCount,
        daysValid: STANDARD_INVITE_DAYS,
        prefix: 'REINO',
        notes: `Kiwify ${product.shortName} (${parsed.customerEmail})`,
        giftedByName: parsed.customerName,
        ownerEmail: parsed.customerEmail,
        sourceOrderId: parsed.orderId,
      });
    } else if (product.kind === 'devotional_bonus') {
      const existingUser = await dbGet('SELECT expiry_timestamp FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [parsed.customerEmail]);
      const baseMs = Math.max(Date.now(), Number(existingUser?.expiry_timestamp || 0));
      finalExpiryMs = baseMs + product.bonusDays * 24 * 60 * 60 * 1000;
      accountResult = await upsertKiwifyUserAccount({
        email: parsed.customerEmail,
        name: parsed.customerName,
        planName: product.shortName,
        expiryMs: finalExpiryMs,
        entitlements: product.entitlements,
        grantVipAccess: true,
      });
    }

    if (parsed.orderId) {
      if (existingOrder) {
        await dbRun(
          `UPDATE tb_kiwify_orders
           SET status = 'paid', is_renewal = $1, fulfilled = 1, vouchers_json = $2, access_until = $3, updated_at = $4
           WHERE order_id = $5`,
          [isRenewal ? 1 : 0, JSON.stringify(vouchers), finalExpiryMs ? new Date(finalExpiryMs).toISOString() : null, nowIso, parsed.orderId],
        );
      } else {
        await dbRun(
          `INSERT INTO tb_kiwify_orders
           (order_id, subscription_id, product_key, product_id, customer_email, customer_name, status, is_renewal, fulfilled, revoked, vouchers_json, access_until, email_sent, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, 'paid', $7, 1, 0, $8, $9, 0, $10, $11)`,
          [
            parsed.orderId,
            parsed.subscriptionId || null,
            product.key,
            parsed.productId || parsed.planId || null,
            parsed.customerEmail,
            parsed.customerName,
            isRenewal ? 1 : 0,
            JSON.stringify(vouchers),
            finalExpiryMs ? new Date(finalExpiryMs).toISOString() : null,
            nowIso,
            nowIso,
          ],
        );
      }
    }

    const details = `Liberado ${product.key}${isRenewal ? ' (renovação)' : ''}: ${vouchers.length} vale(s) de ${STANDARD_INVITE_DAYS}d` +
      (finalExpiryMs ? `, acesso até ${new Date(finalExpiryMs).toISOString()}` : '') +
      (accountResult.created ? ', conta criada automaticamente' : '');

    await logKiwifyWebhookEvent({
      eventKey,
      parsed,
      result: 'fulfilled',
      details,
      rawPayload,
    });

    // Envio de e-mail assíncrono (não trava o response 200 da Kiwify)
    if (isResendConfigured()) {
      const expiryStr = finalExpiryMs ? new Date(finalExpiryMs).toLocaleDateString('pt-BR') : '';
      let emailPromise;
      if (product.kind === 'subscription') {
        emailPromise = sendWelcomeAndVouchersEmail({
          to: parsed.customerEmail,
          name: parsed.customerName,
          planName: product.name,
          vouchers,
          voucherDays: STANDARD_INVITE_DAYS,
          expiryDateStr: expiryStr,
          tempPassword: accountResult.tempPassword,
          siteUrl,
        });
      } else if (product.kind === 'invites') {
        emailPromise = sendConvitesPackPurchaseEmail({
          to: parsed.customerEmail,
          name: parsed.customerName,
          packageName: product.name,
          invitesCount: vouchers.length,
          voucherDays: STANDARD_INVITE_DAYS,
          valueReais: parsed.chargeAmountCents > 0 ? parsed.chargeAmountCents / 100 : product.priceReais,
          siteUrl,
        });
      } else if (product.kind === 'devotional_bonus') {
        emailPromise = sendDevotionalBonusEmail({
          to: parsed.customerEmail,
          name: parsed.customerName,
          expiryDateStr: expiryStr,
          tempPassword: accountResult.tempPassword,
          siteUrl,
        });
      }

      if (emailPromise && parsed.orderId) {
        emailPromise
          .then(async (mailRes) => {
            if (mailRes?.ok) {
              await dbRun('UPDATE tb_kiwify_orders SET email_sent = 1, email_error = NULL WHERE order_id = $1', [parsed.orderId]);
            } else {
              await dbRun('UPDATE tb_kiwify_orders SET email_error = $1 WHERE order_id = $2', [
                String(mailRes?.error || mailRes?.reason || 'Falha no Resend').slice(0, 220),
                parsed.orderId,
              ]);
            }
          })
          .catch(async (err) => {
            await dbRun('UPDATE tb_kiwify_orders SET email_error = $1 WHERE order_id = $2', [
              String(err?.message || 'Erro ao enviar e-mail').slice(0, 220),
              parsed.orderId,
            ]);
          });
      }
    }

    return {
      result: 'fulfilled',
      productKey: product.key,
      isRenewal,
      vouchersCount: vouchers.length,
      accountCreated: accountResult.created,
    };
  }

  // Outros eventos não mapeados
  await logKiwifyWebhookEvent({
    eventKey,
    parsed,
    result: 'ignored_event_type',
    details: `Evento ${parsed.webhookEventType || 'desconhecido'} registrado sem ação`,
    rawPayload,
  });
  return { result: 'ignored_event_type' };
}

async function handleKiwifyWebhookRequest(req, res) {
  try {
    const tokens = getKiwifyWebhookTokens();
    if (tokens.length === 0) {
      console.error('[KIWIFY WEBHOOK] KIWIFY_WEBHOOK_TOKENS / KIWIFY_WEBHOOK_TOKEN não configurado no servidor.');
      return res.status(503).json({ success: false, message: 'KIWIFY_WEBHOOK_TOKENS não configurado.' });
    }

    const signature = String(req.query?.signature || '').trim();
    const rawBody = req.rawBody;
    if (!rawBody || !verifyKiwifySignature(rawBody, signature, tokens)) {
      return res.status(401).json({ success: false, message: 'Assinatura HMAC-SHA1 inválida.' });
    }

    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const parsed = parseKiwifyWebhookPayload(payload);
    const lockKey = parsed.orderId || `evt_${Date.now()}`;

    const runWithLock = async () => {
      if (kiwifyOrderLocks.has(lockKey)) {
        await kiwifyOrderLocks.get(lockKey);
      }
      const p = processKiwifyWebhookInternal(parsed, payload).finally(() => {
        kiwifyOrderLocks.delete(lockKey);
      });
      kiwifyOrderLocks.set(lockKey, p);
      return p;
    };

    const outcome = await runWithLock();
    return res.status(200).json({
      success: true,
      event: parsed.webhookEventType,
      orderId: parsed.orderId || null,
      ...outcome,
    });
  } catch (err) {
    console.error('[KIWIFY WEBHOOK ERROR]:', err);
    return res.status(500).json({ success: false, message: 'Erro interno ao processar webhook Kiwify.' });
  }
}

app.post('/webhooks/kiwify', handleKiwifyWebhookRequest);
app.post('/api/v1/webhooks/kiwify', handleKiwifyWebhookRequest);

app.get('/api/v1/admin/kiwify/logs', requireAdminHeader, async (_req, res) => {
  try {
    const logs = await dbAll(
      `SELECT id, event_key, order_id, webhook_event_type, order_status, subscription_id, product_id, product_name, customer_email, result, details, created_at
       FROM tb_kiwify_webhooks
       ORDER BY created_at DESC
       LIMIT 100`,
    );
    const orders = await dbAll(
      `SELECT order_id, subscription_id, product_key, product_id, customer_email, customer_name, status, is_renewal, fulfilled, revoked, vouchers_json, access_until, email_sent, email_error, created_at, updated_at
       FROM tb_kiwify_orders
       ORDER BY created_at DESC
       LIMIT 100`,
    );
    res.json({
      success: true,
      config: getKiwifyConfigStatus(),
      logs: logs || [],
      orders: orders || [],
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/v1/admin/definir-plano', requireAdminHeader, async (req, res) => {
  try {
    const { plano } = req.body;
    await dbRun('UPDATE tb_usuario_progresso SET status_plano = $1', [plano]);
    res.json({ success: true, plano });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── AUTH & GESTÃO DE VOUCHERS / ACESSOS (ADMIN) ──────────────────────
const ADMIN_EMAIL = 'jonatasprojetos2013@gmail.com';
const ADMIN_PASS = 'adm123';

function requireAdminHeader(req, res, next) {
  const adminEmail = (req.headers['x-admin-email'] || '').toString().trim().toLowerCase();
  if (adminEmail !== ADMIN_EMAIL) {
    return res.status(403).json({ success: false, message: 'Acesso restrito ao administrador.' });
  }
  next();
}

app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { name, contact, password = '', vipCode = '' } = req.body || {};
    const cleanName = (name || '').trim();
    const cleanContact = (contact || '').trim();
    const cleanContactLower = cleanContact.toLowerCase();
    const cleanPass = (password || '').trim();
    const cleanVip = (vipCode || '').trim().toUpperCase();

    if (!cleanName || !cleanContact) {
      return res.status(400).json({ success: false, message: 'Informe nome e contato.' });
    }

    if (cleanContactLower === ADMIN_EMAIL && cleanPass === ADMIN_PASS) {
      return res.json({
        success: true,
        isAdmin: true,
        isVip: true,
        user: { name: 'Jonatas', contact: ADMIN_EMAIL, type: 'admin', plan: 'Administrador Mestre' }
      });
    }

    let isVip = false;
    let daysValid = 0;
    let plan = 'Membro Convidado';

    if (!cleanVip) {
      return res.json({
        success: false,
        requiresPlan: true,
        message: 'O acesso ao 1Convite é exclusivo para assinantes ou convidados. Adquira um plano ou informe um Código de Convite VIP válido.',
      });
    }

    if (cleanVip) {
      const voucher = await dbGet('SELECT * FROM tb_vouchers WHERE code = $1', [cleanVip]);
      if (!voucher) {
        return res.json({ success: false, message: 'Código de convite não encontrado.' });
      }
      if (!Number(voucher.active)) {
        return res.json({ success: false, message: 'Este código foi desativado pelo administrador.' });
      }
      const maxUses = Number(voucher.max_uses) || 0;
      const isUnlimited = maxUses >= 999999;
      if (!isUnlimited && maxUses > 0 && Number(voucher.used_count || 0) >= maxUses) {
        return res.json({ success: false, message: 'Este código atingiu o limite máximo de utilizações permitidas.' });
      }
      if (voucher.owner_email && String(voucher.owner_email).trim().toLowerCase() === cleanContactLower) {
        return res.json({ success: false, message: 'Este convite foi emitido na sua conta para presentear outra pessoa.' });
      }
      const prevRedeemed = await dbGet(
        'SELECT code FROM tb_vouchers WHERE LOWER(redeemed_by_email) = $1 AND code != $2 LIMIT 1',
        [cleanContactLower, cleanVip]
      );
      if (prevRedeemed) {
        return res.json({
          success: false,
          message: 'Esta conta já utilizou um Convite VIP anteriormente. Para continuar com acesso total, escolha o plano Mensal (R$ 9,90/mês) ou Anual (R$ 97/ano).'
        });
      }

      await dbRun(
        `UPDATE tb_vouchers
         SET used_count = COALESCE(used_count, 0) + 1,
             redeemed_by_name = COALESCE(redeemed_by_name, $1),
             redeemed_by_email = COALESCE(redeemed_by_email, $2),
             redeemed_at = COALESCE(redeemed_at, $3)
         WHERE code = $4`,
        [cleanName || 'Convidado', cleanContactLower, new Date().toISOString(), cleanVip]
      );
      isVip = true;
      daysValid = Number(voucher.days_valid) || 365;
      plan = `Membro VIP (${cleanVip})`;
    }

    const nowIso = new Date().toISOString();
    const expiryTimestamp = isVip ? String(Date.now() + daysValid * 24 * 60 * 60 * 1000) : null;
    const vipEntitlements = isVip ? ['ebooks', 'pregador', 'mulher_virtuosa'] : [];
    const existing = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [cleanContactLower]);

    let userObj;
    if (existing) {
      const nextType = isVip ? 'vip' : (existing.type || 'gratis');
      const nextPlan = isVip ? plan : (existing.plan || plan);
      const nextVip = cleanVip || existing.vip_code || null;
      const nextExp = expiryTimestamp || existing.expiry_timestamp || null;
      const nextCount = Number(existing.access_count || 0) + 1;
      const mergedEnts = Array.from(new Set([...parseEntitlements(existing.entitlements_json), ...vipEntitlements]));
      await dbRun(
        `UPDATE tb_acessos_usuarios
         SET name = $1, password = COALESCE(NULLIF($2, ''), password), type = $3, plan = $4, vip_code = $5, expiry_timestamp = $6, entitlements_json = $7, last_login = $8, access_count = $9
         WHERE id = $10`,
        [cleanName, cleanPass, nextType, nextPlan, nextVip, nextExp, JSON.stringify(mergedEnts), nowIso, nextCount, existing.id]
      );
      userObj = {
        id: existing.id,
        name: cleanName,
        contact: existing.contact,
        type: nextType,
        plan: nextPlan,
        vipCode: nextVip,
        expiryTimestamp: nextExp ? Number(nextExp) : null,
        entitlements: mergedEnts,
        createdAt: existing.created_at,
        lastLogin: nowIso,
        accessCount: nextCount
      };
    } else {
      const newId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const type = isVip ? 'vip' : 'gratis';
      await dbRun(
        `INSERT INTO tb_acessos_usuarios (id, name, contact, password, type, plan, vip_code, expiry_timestamp, entitlements_json, created_at, last_login, access_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [newId, cleanName, cleanContact, cleanPass, type, plan, cleanVip || null, expiryTimestamp, JSON.stringify(vipEntitlements), nowIso, nowIso, 1]
      );
      userObj = {
        id: newId,
        name: cleanName,
        contact: cleanContact,
        type,
        plan,
        vipCode: cleanVip || null,
        expiryTimestamp: expiryTimestamp ? Number(expiryTimestamp) : null,
        entitlements: vipEntitlements,
        createdAt: nowIso,
        lastLogin: nowIso,
        accessCount: 1
      };
    }

    res.json({
      success: true,
      isAdmin: false,
      isVip: userObj.type === 'vip',
      expiryTimestamp: userObj.expiryTimestamp,
      user: userObj
    });
  } catch (err) {
    console.error('Erro em /auth/register:', err);
    res.status(500).json({ success: false, message: 'Erro interno ao registrar usuário.' });
  }
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { contact, password = '' } = req.body || {};
    const cleanContact = (contact || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (cleanContact === ADMIN_EMAIL && cleanPass === ADMIN_PASS) {
      const adminRow = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [ADMIN_EMAIL]);
      return res.json({
        success: true,
        isAdmin: true,
        isVip: true,
        user: {
          name: adminRow?.name || 'Jonatas',
          contact: ADMIN_EMAIL,
          type: 'admin',
          plan: 'Administrador Mestre',
          entitlements: ['ebooks', 'pregador', 'mulher_virtuosa'],
          avatar: adminRow?.avatar || null,
          genero: adminRow?.genero || 'homem',
        }
      });
    }

    const existing = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [cleanContact]);
    if (!existing) {
      return res.json({
        success: false,
        requiresPlan: true,
        message: 'Nenhuma assinatura encontrada para este contato. Adquira um pacote ou ative um Código de Convite VIP para acessar.'
      });
    }

    if (Number(existing.blocked) === 1) {
      return res.json({
        success: false,
        message: 'Esta conta está temporariamente suspensa pelo administrador. Entre em contato com o suporte.'
      });
    }

    if (existing.password && (!cleanPass || existing.password !== cleanPass)) {
      return res.json({
        success: false,
        message: 'Senha incorreta. Confira a senha enviada no seu e-mail e tente novamente.'
      });
    }

    const isVipActive = (existing.type === 'vip' || existing.type === 'admin') &&
      (!existing.expiry_timestamp || Number(existing.expiry_timestamp) > Date.now());
    if (!isVipActive) {
      return res.json({
        success: false,
        requiresPlan: true,
        message: 'Seu acesso não está ativo ou expirou. Adquira um pacote ou ative um Código de Convite VIP para continuar.'
      });
    }

    const nowIso = new Date().toISOString();
    const nextCount = Number(existing.access_count || 0) + 1;
    await dbRun(
      'UPDATE tb_acessos_usuarios SET last_login = $1, access_count = $2 WHERE id = $3',
      [nowIso, nextCount, existing.id]
    );

    const isVip = existing.type === 'vip' || existing.type === 'admin';
    res.json({
      success: true,
      isAdmin: false,
      isVip,
      user: {
        id: existing.id,
        name: existing.name,
        contact: existing.contact,
        type: existing.type,
        plan: existing.plan,
        vipCode: existing.vip_code,
        expiryTimestamp: existing.expiry_timestamp ? Number(existing.expiry_timestamp) : null,
        entitlements: parseEntitlements(existing.entitlements_json),
        avatar: existing.avatar || null,
        genero: existing.genero || 'homem',
        createdAt: existing.created_at,
        lastLogin: nowIso,
        accessCount: nextCount
      }
    });
  } catch (err) {
    console.error('Erro em /auth/login:', err);
    res.status(500).json({ success: false, message: 'Erro interno ao entrar.' });
  }
});

app.get('/api/v1/auth/me', async (req, res) => {
  try {
    const cleanContact = String(req.query.contact || req.headers['x-user-email'] || '').trim().toLowerCase();
    if (!cleanContact || cleanContact === 'convidado@1convite.com.br' || cleanContact === 'membro@1convite.com') {
      return res.json({ success: false, user: null });
    }
    if (cleanContact === ADMIN_EMAIL) {
      const adminRow = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [ADMIN_EMAIL]);
      return res.json({
        success: true,
        isAdmin: true,
        isVip: true,
        user: {
          name: adminRow?.name || 'Jonatas',
          contact: ADMIN_EMAIL,
          type: 'admin',
          plan: 'Administrador Mestre',
          entitlements: ['ebooks', 'pregador', 'mulher_virtuosa'],
          avatar: adminRow?.avatar || null,
          genero: adminRow?.genero || 'homem',
        },
      });
    }
    const existing = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [cleanContact]);
    if (!existing || Number(existing.blocked) === 1) {
      return res.json({ success: false, user: null, blocked: Boolean(existing && Number(existing.blocked) === 1) });
    }
    res.json({
      success: true,
      isAdmin: false,
      isVip: existing.type === 'vip' || existing.type === 'admin',
      user: {
        id: existing.id,
        name: existing.name,
        contact: existing.contact,
        type: existing.type,
        plan: existing.plan,
        expiryTimestamp: existing.expiry_timestamp ? Number(existing.expiry_timestamp) : null,
        entitlements: parseEntitlements(existing.entitlements_json),
        avatar: existing.avatar || null,
        genero: existing.genero || 'homem',
      },
    });
  } catch (err) {
    console.error('Erro em /auth/me:', err);
    res.status(500).json({ success: false, message: 'Erro ao sincronizar perfil.' });
  }
});

// ── MEMÓRIA PERSISTENTE UNIFICADA DE PROGRESSO POR USUÁRIO (TURSO) ─────────
app.get('/api/v1/usuario/progresso', async (req, res) => {
  try {
    const cleanContact = String(req.query.contact || req.headers['x-user-email'] || '').trim().toLowerCase();
    if (!cleanContact || cleanContact === 'convidado@1convite.com.br' || cleanContact === 'membro@1convite.com' || cleanContact === 'guest') {
      return res.json({ success: true, modules: {} });
    }
    const moduleFilter = String(req.query.moduleKey || '').trim().toLowerCase();
    const rows = moduleFilter
      ? await dbAll(
          'SELECT module_key, state_json, updated_at FROM tb_usuario_estado_modulos WHERE LOWER(user_contact) = $1 AND module_key = $2',
          [cleanContact, moduleFilter]
        )
      : await dbAll(
          'SELECT module_key, state_json, updated_at FROM tb_usuario_estado_modulos WHERE LOWER(user_contact) = $1',
          [cleanContact]
        );
    const modules = {};
    for (const r of rows || []) {
      try {
        modules[r.module_key] = JSON.parse(r.state_json || '{}');
      } catch {
        modules[r.module_key] = {};
      }
    }
    res.json({ success: true, modules });
  } catch (err) {
    console.error('Erro em GET /usuario/progresso:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar progresso do usuário.' });
  }
});

app.post('/api/v1/usuario/progresso', async (req, res) => {
  try {
    const { contact, moduleKey, state } = req.body || {};
    const cleanContact = String(contact || req.headers['x-user-email'] || '').trim().toLowerCase();
    const cleanModule = String(moduleKey || '').trim().toLowerCase();
    if (!cleanContact || !cleanModule || state === undefined) {
      return res.status(400).json({ success: false, message: 'Informe contact, moduleKey e state.' });
    }
    if (cleanContact === 'convidado@1convite.com.br' || cleanContact === 'membro@1convite.com' || cleanContact === 'guest') {
      return res.json({ success: true, skipped: true });
    }
    const nowIso = new Date().toISOString();
    const serialized = JSON.stringify(state);
    const existing = await dbGet(
      'SELECT user_contact FROM tb_usuario_estado_modulos WHERE LOWER(user_contact) = $1 AND module_key = $2',
      [cleanContact, cleanModule]
    );
    if (existing) {
      await dbRun(
        'UPDATE tb_usuario_estado_modulos SET state_json = $1, updated_at = $2 WHERE LOWER(user_contact) = $3 AND module_key = $4',
        [serialized, nowIso, cleanContact, cleanModule]
      );
    } else {
      await dbRun(
        'INSERT INTO tb_usuario_estado_modulos (user_contact, module_key, state_json, updated_at) VALUES ($1, $2, $3, $4)',
        [cleanContact, cleanModule, serialized, nowIso]
      );
    }
    res.json({ success: true, updatedAt: nowIso });
  } catch (err) {
    console.error('Erro em POST /usuario/progresso:', err);
    res.status(500).json({ success: false, message: 'Erro ao salvar progresso do usuário.' });
  }
});

// ── ARCADE COMPETITIVO: CHAMINHA TRILHA DA LUZ (RANKING GLOBAL/SEMANAL + DUELO 1x1) ──
function sanitizeTrilhaName(raw, fallback = 'Jogador') {
  const cleaned = String(raw || '').replace(/[<>]/g, '').trim().slice(0, 24);
  return cleaned || fallback;
}

function normalizeTrilhaEmail(raw) {
  return String(raw || '').trim().toLowerCase().slice(0, 120);
}

function generateDuelCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[crypto.randomInt(0, chars.length)];
  }
  return `TRL-${suffix}`;
}

function formatPtBrShortDate(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch {
    return '';
  }
}

app.post('/api/v1/arcade/trilha-luz/score', async (req, res) => {
  try {
    const body = req.body || {};
    const score = Math.floor(Number(body.score || 0));
    const levelReached = Math.max(1, Math.min(5, Math.floor(Number(body.levelReached || 1))));
    const stars = Math.max(0, Math.min(3, Math.floor(Number(body.stars || 0))));
    const mode = ['solo', 'duelo', 'party'].includes(String(body.mode || '').toLowerCase())
      ? String(body.mode).toLowerCase()
      : 'solo';

    if (!Number.isFinite(score) || score <= 0 || score > 250000) {
      return res.status(400).json({ success: false, message: 'Pontuação inválida.' });
    }

    const rawEmail = normalizeTrilhaEmail(body.userEmail || req.headers['x-user-email']);
    const playerName = sanitizeTrilhaName(body.playerName, rawEmail ? rawEmail.split('@')[0] : 'Jogador');
    const identityEmail = rawEmail || `guest:${playerName.toLowerCase()}`;
    const id = `tls_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const nowIso = new Date().toISOString();

    await dbRun(
      `INSERT INTO tb_trilha_luz_scores (id, user_email, player_name, score, level_reached, stars, mode, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, identityEmail, playerName, score, levelReached, stars, mode, nowIso]
    );

    const bestRow = await dbGet(
      'SELECT MAX(score) as best_score FROM tb_trilha_luz_scores WHERE LOWER(user_email) = $1',
      [identityEmail]
    );

    res.json({
      success: true,
      entry: {
        id,
        userEmail: identityEmail,
        playerName,
        score,
        levelReached,
        stars,
        mode,
        date: formatPtBrShortDate(nowIso),
        createdAt: nowIso
      },
      bestScore: Number(bestRow?.best_score || score)
    });
  } catch (err) {
    console.error('Erro em POST /arcade/trilha-luz/score:', err);
    res.status(500).json({ success: false, message: 'Erro ao gravar pontuação.' });
  }
});

app.get('/api/v1/arcade/trilha-luz/ranking', async (req, res) => {
  try {
    const period = String(req.query.period || 'global').toLowerCase() === 'weekly' ? 'weekly' : 'global';
    const userEmail = normalizeTrilhaEmail(req.query.email || req.headers['x-user-email']);
    const limit = Math.max(5, Math.min(100, Math.floor(Number(req.query.limit || 50))));

    let rows = [];
    if (period === 'weekly') {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      rows = await dbAll(
        `SELECT id, user_email, player_name, score, level_reached, stars, created_at
         FROM tb_trilha_luz_scores
         WHERE created_at >= $1
         ORDER BY score DESC, created_at ASC`,
        [weekAgo]
      );
    } else {
      rows = await dbAll(
        `SELECT id, user_email, player_name, score, level_reached, stars, created_at
         FROM tb_trilha_luz_scores
         ORDER BY score DESC, created_at ASC
         LIMIT 500`
      );
    }

    // Agrega melhor pontuação por jogador (mantendo o recorde mais alto de cada conta)
    const bestByPlayer = new Map();
    const matchCountByPlayer = new Map();
    for (const r of rows || []) {
      const key = String(r.user_email || r.player_name || '').toLowerCase();
      matchCountByPlayer.set(key, (matchCountByPlayer.get(key) || 0) + 1);
      if (!bestByPlayer.has(key)) {
        bestByPlayer.set(key, r);
      }
    }

    const fullBoard = Array.from(bestByPlayer.entries()).map(([key, r], idx) => ({
      rank: idx + 1,
      id: r.id,
      userEmail: r.user_email,
      playerName: r.player_name,
      score: Number(r.score || 0),
      levelReached: Number(r.level_reached || 1),
      stars: Number(r.stars || 0),
      matches: matchCountByPlayer.get(key) || 1,
      date: formatPtBrShortDate(r.created_at),
      createdAt: r.created_at,
      isMe: Boolean(userEmail && key === userEmail)
    }));

    const myRank = userEmail ? fullBoard.find((entry) => entry.isMe) || null : null;

    res.json({
      success: true,
      period,
      totalPlayers: fullBoard.length,
      topScore: fullBoard[0]?.score || 0,
      ranking: fullBoard.slice(0, limit),
      myRank
    });
  } catch (err) {
    console.error('Erro em GET /arcade/trilha-luz/ranking:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar ranking.' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// ARCADE — CHAMINHA BROS. (Ranking Online)
// ═══════════════════════════════════════════════════════════════════
app.post('/api/v1/arcade/chaminha-bros/score', async (req, res) => {
  try {
    const body = req.body || {};
    const score = Math.floor(Number(body.score || 0));
    const worldsCleared = Math.max(0, Math.min(8, Math.floor(Number(body.worldsCleared || 0))));
    const stagesCleared = Math.max(0, Math.min(64, Math.floor(Number(body.stagesCleared || 1))));
    const hero = ['chaminha', 'brasinha', 'livia'].includes(String(body.hero || '').toLowerCase())
      ? String(body.hero).toLowerCase()
      : 'chaminha';

    if (!Number.isFinite(score) || score <= 0 || score > 2000000) {
      return res.status(400).json({ success: false, message: 'Pontuação inválida.' });
    }

    const rawEmail = normalizeTrilhaEmail(body.userEmail || req.headers['x-user-email']);
    const playerName = sanitizeTrilhaName(body.playerName, rawEmail ? rawEmail.split('@')[0] : 'Jogador');
    const identityEmail = rawEmail || `guest:${playerName.toLowerCase()}`;
    const id = `cbs_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const nowIso = new Date().toISOString();

    await dbRun(
      `INSERT INTO tb_chaminha_bros_scores (id, user_email, player_name, score, worlds_cleared, stages_cleared, hero, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, identityEmail, playerName, score, worldsCleared, stagesCleared, hero, nowIso]
    );

    const bestRow = await dbGet(
      'SELECT MAX(score) as best_score FROM tb_chaminha_bros_scores WHERE LOWER(user_email) = $1',
      [identityEmail]
    );

    res.json({
      success: true,
      entry: { id, userEmail: identityEmail, playerName, score, worldsCleared, stagesCleared, hero, createdAt: nowIso },
      bestScore: Number(bestRow?.best_score || score)
    });
  } catch (err) {
    console.error('Erro em POST /arcade/chaminha-bros/score:', err);
    res.status(500).json({ success: false, message: 'Erro ao gravar pontuação.' });
  }
});

app.get('/api/v1/arcade/chaminha-bros/ranking', async (req, res) => {
  try {
    const userEmail = normalizeTrilhaEmail(req.query.email || req.headers['x-user-email']);
    const limit = Math.max(5, Math.min(100, Math.floor(Number(req.query.limit || 30))));

    const rows = await dbAll(
      `SELECT id, user_email, player_name, score, worlds_cleared, stages_cleared, hero, created_at
       FROM tb_chaminha_bros_scores
       ORDER BY score DESC, created_at ASC
       LIMIT 400`
    );

    const bestByPlayer = new Map();
    for (const r of rows || []) {
      const key = String(r.user_email || r.player_name || '').toLowerCase();
      if (!bestByPlayer.has(key)) {
        bestByPlayer.set(key, r);
      }
    }

    const fullBoard = Array.from(bestByPlayer.entries()).map(([key, r], idx) => ({
      rank: idx + 1,
      id: r.id,
      userEmail: r.user_email,
      playerName: r.player_name,
      score: Number(r.score || 0),
      worldsCleared: Number(r.worlds_cleared || 0),
      stagesCleared: Number(r.stages_cleared || 0),
      hero: r.hero || 'chaminha',
      date: formatPtBrShortDate(r.created_at),
      isMe: Boolean(userEmail && key === userEmail)
    }));

    const myRank = userEmail ? fullBoard.find((entry) => entry.isMe) || null : null;

    res.json({
      success: true,
      totalPlayers: fullBoard.length,
      ranking: fullBoard.slice(0, limit),
      myRank
    });
  } catch (err) {
    console.error('Erro em GET /arcade/chaminha-bros/ranking:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar ranking.' });
  }
});

app.post('/api/v1/arcade/trilha-luz/duels', async (req, res) => {
  try {
    const body = req.body || {};
    const challengerEmail = normalizeTrilhaEmail(body.challengerEmail || req.headers['x-user-email']);
    const challengerName = sanitizeTrilhaName(body.challengerName, challengerEmail ? challengerEmail.split('@')[0] : 'Jogador');
    const challengerScore = Math.floor(Number(body.score || 0));
    const challengerLevel = Math.max(1, Math.min(5, Math.floor(Number(body.levelReached || 1))));
    const levelId = Math.max(1, Math.min(5, Math.floor(Number(body.levelId || challengerLevel || 1))));
    const opponentEmail = normalizeTrilhaEmail(body.opponentEmail || '');
    const opponentName = body.opponentName ? sanitizeTrilhaName(body.opponentName, '') : '';

    if (!challengerEmail || challengerEmail === 'guest') {
      return res.status(400).json({ success: false, message: 'Faça login para criar um Duelo 1x1.' });
    }
    if (!Number.isFinite(challengerScore) || challengerScore <= 0 || challengerScore > 250000) {
      return res.status(400).json({ success: false, message: 'Jogue uma partida válida para lançar o desafio.' });
    }

    let code = generateDuelCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await dbGet('SELECT code FROM tb_trilha_luz_duels WHERE code = $1', [code]);
      if (!exists) break;
      code = generateDuelCode();
    }

    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_trilha_luz_duels
       (code, challenger_email, challenger_name, challenger_score, challenger_level, opponent_email, opponent_name, opponent_score, opponent_level, level_id, status, winner_email, winner_name, created_at, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 0, 1, $8, 'pending', '', '', $9, '')`,
      [code, challengerEmail, challengerName, challengerScore, challengerLevel, opponentEmail, opponentName, levelId, nowIso]
    );

    const duel = await dbGet('SELECT * FROM tb_trilha_luz_duels WHERE code = $1', [code]);
    res.json({ success: true, duel });
  } catch (err) {
    console.error('Erro em POST /arcade/trilha-luz/duels:', err);
    res.status(500).json({ success: false, message: 'Erro ao criar desafio 1x1.' });
  }
});

app.get('/api/v1/arcade/trilha-luz/duels/mine', async (req, res) => {
  try {
    const email = normalizeTrilhaEmail(req.query.email || req.headers['x-user-email']);
    if (!email || email === 'guest') {
      return res.json({ success: true, duels: [], stats: { wins: 0, losses: 0, draws: 0, pending: 0 } });
    }

    const duels = await dbAll(
      `SELECT * FROM tb_trilha_luz_duels
       WHERE LOWER(challenger_email) = $1 OR LOWER(opponent_email) = $2
       ORDER BY created_at DESC
       LIMIT 30`,
      [email, email]
    );

    let wins = 0;
    let losses = 0;
    let draws = 0;
    let pending = 0;
    for (const d of duels || []) {
      if (d.status !== 'completed') {
        pending++;
      } else if (!d.winner_email || d.winner_email === 'draw') {
        draws++;
      } else if (String(d.winner_email).toLowerCase() === email) {
        wins++;
      } else {
        losses++;
      }
    }

    res.json({
      success: true,
      duels: duels || [],
      stats: { wins, losses, draws, pending }
    });
  } catch (err) {
    console.error('Erro em GET /arcade/trilha-luz/duels/mine:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar seus duelos.' });
  }
});

app.get('/api/v1/arcade/trilha-luz/duels/:code', async (req, res) => {
  try {
    let rawCode = String(req.params.code || '').trim().toUpperCase();
    if (rawCode && !rawCode.startsWith('TRL-')) {
      rawCode = `TRL-${rawCode}`;
    }
    const duel = await dbGet('SELECT * FROM tb_trilha_luz_duels WHERE UPPER(code) = $1', [rawCode]);
    if (!duel) {
      return res.status(404).json({ success: false, message: 'Desafio não encontrado. Verifique o código.' });
    }
    res.json({ success: true, duel });
  } catch (err) {
    console.error('Erro em GET /arcade/trilha-luz/duels/:code:', err);
    res.status(500).json({ success: false, message: 'Erro ao buscar desafio.' });
  }
});

app.post('/api/v1/arcade/trilha-luz/duels/:code/complete', async (req, res) => {
  try {
    let rawCode = String(req.params.code || '').trim().toUpperCase();
    if (rawCode && !rawCode.startsWith('TRL-')) {
      rawCode = `TRL-${rawCode}`;
    }
    const duel = await dbGet('SELECT * FROM tb_trilha_luz_duels WHERE UPPER(code) = $1', [rawCode]);
    if (!duel) {
      return res.status(404).json({ success: false, message: 'Desafio não encontrado.' });
    }
    if (duel.status === 'completed') {
      return res.json({ success: true, alreadyCompleted: true, duel });
    }

    const body = req.body || {};
    const opponentEmail = normalizeTrilhaEmail(body.opponentEmail || req.headers['x-user-email']) || `guest:${Date.now()}`;
    const opponentName = sanitizeTrilhaName(body.opponentName, opponentEmail.includes('@') ? opponentEmail.split('@')[0] : 'Desafiado');
    const opponentScore = Math.max(0, Math.min(250000, Math.floor(Number(body.score || 0))));
    const opponentLevel = Math.max(1, Math.min(5, Math.floor(Number(body.levelReached || 1))));
    const nowIso = new Date().toISOString();

    const challengerScore = Number(duel.challenger_score || 0);
    let winnerEmail = 'draw';
    let winnerName = 'Empate';
    if (opponentScore > challengerScore) {
      winnerEmail = opponentEmail;
      winnerName = opponentName;
    } else if (challengerScore > opponentScore) {
      winnerEmail = duel.challenger_email;
      winnerName = duel.challenger_name;
    }

    await dbRun(
      `UPDATE tb_trilha_luz_duels
       SET opponent_email = $1, opponent_name = $2, opponent_score = $3, opponent_level = $4,
           status = 'completed', winner_email = $5, winner_name = $6, completed_at = $7
       WHERE code = $8`,
      [opponentEmail, opponentName, opponentScore, opponentLevel, winnerEmail, winnerName, nowIso, duel.code]
    );

    // Registra a pontuação do desafiado também no ranking geral
    if (opponentScore > 0) {
      const scoreId = `tls_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      await dbRun(
        `INSERT INTO tb_trilha_luz_scores (id, user_email, player_name, score, level_reached, stars, mode, created_at)
         VALUES ($1, $2, $3, $4, $5, 1, 'duelo', $6)`,
        [scoreId, opponentEmail, opponentName, opponentScore, opponentLevel, nowIso]
      );
    }

    const updated = await dbGet('SELECT * FROM tb_trilha_luz_duels WHERE code = $1', [duel.code]);
    res.json({ success: true, duel: updated });
  } catch (err) {
    console.error('Erro em POST /arcade/trilha-luz/duels/:code/complete:', err);
    res.status(500).json({ success: false, message: 'Erro ao concluir desafio.' });
  }
});

app.get('/api/v1/admin/dashboard', requireAdminHeader, async (req, res) => {
  try {
    const vouchersRaw = await dbAll('SELECT * FROM tb_vouchers ORDER BY created_at DESC');
    const usersRaw = await dbAll('SELECT id, name, contact, password, type, plan, vip_code, expiry_timestamp, entitlements_json, blocked, created_at, last_login, access_count FROM tb_acessos_usuarios ORDER BY last_login DESC');
    const paymentsRaw = await dbAll('SELECT payment_id, order_id, plan_id, customer_name, customer_email, billing_type, value_cents, status, vouchers_json, email_sent, email_error, paid_at, created_at FROM tb_pagamentos_asaas ORDER BY created_at DESC LIMIT 100');

    const vouchers = vouchersRaw.map(v => ({
      code: v.code,
      maxUses: Number(v.max_uses),
      usedCount: Number(v.used_count || 0),
      daysValid: Number(v.days_valid || 365),
      active: Boolean(Number(v.active)),
      notes: v.notes || '',
      createdAt: v.created_at
    }));

    const users = usersRaw.map(u => ({
      id: u.id,
      name: u.name,
      contact: u.contact,
      password: u.password || '',
      type: u.type,
      plan: u.plan,
      vipCode: u.vip_code,
      expiryTimestamp: u.expiry_timestamp ? Number(u.expiry_timestamp) : null,
      entitlements: parseEntitlements(u.entitlements_json),
      blocked: Boolean(Number(u.blocked)),
      createdAt: u.created_at,
      lastLogin: u.last_login,
      accessCount: Number(u.access_count || 1)
    }));

    const totalUsers = users.length;
    const adminCount = users.filter(u => u.type === 'admin').length;
    const vipCount = users.filter(u => u.type === 'vip').length;
    const gratisCount = users.filter(u => u.type === 'gratis').length;
    const totalVouchers = vouchers.length;
    const activeVouchers = vouchers.filter(v => v.active).length;
    const totalVoucherUses = vouchers.reduce((acc, curr) => acc + (curr.usedCount || 0), 0);

    const recentPayments = (paymentsRaw || []).map((p) => {
      let parsedVouchers = [];
      try {
        parsedVouchers = p.vouchers_json ? JSON.parse(p.vouchers_json) : [];
      } catch {
        parsedVouchers = [];
      }
      return {
        paymentId: p.payment_id,
        planId: p.plan_id,
        customerName: p.customer_name,
        customerEmail: p.customer_email,
        billingType: p.billing_type,
        valueReais: Number(p.value_cents || 0) / 100,
        status: p.status,
        emailSent: Boolean(Number(p.email_sent)),
        emailError: p.email_error || '',
        vouchers: parsedVouchers,
        paidAt: p.paid_at,
        createdAt: p.created_at,
      };
    });

    const totalRevenueReais = recentPayments
      .filter((p) => ['PAID', 'CONFIRMED', 'RECEIVED', 'RECEIVED_IN_CASH'].includes(String(p.status || '').toUpperCase()))
      .reduce((acc, p) => acc + Number(p.valueReais || 0), 0);
    const pendingPaymentsCount = recentPayments
      .filter((p) => String(p.status || '').toUpperCase() === 'PENDING')
      .length;

    res.json({
      success: true,
      totalUsers,
      adminCount,
      vipCount,
      gratisCount,
      totalVouchers,
      activeVouchers,
      totalVoucherUses,
      totalRevenueReais,
      pendingPaymentsCount,
      recentUsers: users,
      vouchers,
      recentPayments
    });
  } catch (err) {
    console.error('Erro em /admin/dashboard:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar painel administrativo.' });
  }
});

app.get('/api/v1/admin/email-pipeline', requireAdminHeader, async (req, res) => {
  try {
    const payments = await dbAll('SELECT status, email_sent FROM tb_pagamentos_asaas');
    const gratisRow = await dbGet(
      "SELECT COUNT(*) as total FROM tb_acessos_usuarios WHERE UPPER(COALESCE(type, '')) IN ('GRATUITO', 'FREE', 'LEAD')"
    );
    const pendingCount = payments.filter((p) => String(p.status).toUpperCase() === 'PENDING').length;
    const paidSentCount = payments.filter(
      (p) => ['PAID', 'CONFIRMED', 'RECEIVED'].includes(String(p.status).toUpperCase()) && Number(p.email_sent) === 1
    ).length;
    const paidFailedCount = payments.filter(
      (p) => ['PAID', 'CONFIRMED', 'RECEIVED'].includes(String(p.status).toUpperCase()) && Number(p.email_sent) !== 1
    ).length;

    const statsMap = {
      cobranca_gerada: { sent: payments.length, failed: 0, pending: pendingCount },
      boas_vindas_vip: { sent: paidSentCount, failed: paidFailedCount },
      boas_vindas_lead: { sent: Number(gratisRow?.total || 0), failed: 0 },
    };

    const siteUrl = process.env.PUBLIC_SITE_URL || 'https://1convite.com.br';
    const stages = getEmailPipelineStages({ statsMap, siteUrl });

    res.json({
      success: true,
      resendConfigured: isResendConfigured(),
      resendFreeLimits: {
        monthlyLimit: 3000,
        dailyLimit: 100,
        contactsLimit: 1000,
      },
      stages,
    });
  } catch (err) {
    console.error('Erro em /admin/email-pipeline:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar pipeline de e-mails.' });
  }
});

app.post('/api/v1/admin/email-pipeline/test', requireAdminHeader, async (req, res) => {
  try {
    const { templateId, to } = req.body || {};
    const targetEmail = String(to || '').trim();
    if (!templateId || !targetEmail || !targetEmail.includes('@')) {
      return res.status(400).json({ success: false, message: 'Informe um templateId e um e-mail de destino válido.' });
    }
    if (!isResendConfigured()) {
      return res.status(400).json({ success: false, message: 'RESEND_API_KEY não configurada no servidor.' });
    }
    const siteUrl = process.env.PUBLIC_SITE_URL || 'https://1convite.com.br';
    const result = await sendPipelineTestEmail({ templateId, to: targetEmail, siteUrl });
    if (!result.ok) {
      return res.status(502).json({ success: false, message: result.error || 'Falha ao enviar e-mail de teste.' });
    }
    res.json({ success: true, id: result.id || null, to: targetEmail });
  } catch (err) {
    console.error('Erro em /admin/email-pipeline/test:', err);
    res.status(500).json({ success: false, message: 'Erro interno ao enviar e-mail de teste.' });
  }
});

// ── NOVOS CONTROLES ADM: BLOQUEIO, SENHA, MÓDULOS, CONVITES E RESET DE TESTES ──
app.post('/api/v1/admin/usuarios/bloquear', requireAdminHeader, async (req, res) => {
  try {
    const { contact, blocked } = req.body || {};
    const clean = String(contact || '').trim().toLowerCase();
    if (!clean || clean === ADMIN_EMAIL) {
      return res.status(400).json({ success: false, message: 'Contato inválido ou protegido.' });
    }
    await dbRun('UPDATE tb_acessos_usuarios SET blocked = $1 WHERE LOWER(contact) = $2', [blocked ? 1 : 0, clean]);
    res.json({ success: true, blocked: Boolean(blocked) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao alterar bloqueio.' });
  }
});

app.post('/api/v1/admin/usuarios/senha', requireAdminHeader, async (req, res) => {
  try {
    const { contact, newPassword } = req.body || {};
    const clean = String(contact || '').trim().toLowerCase();
    const pass = String(newPassword || '').trim();
    if (!clean || !pass) {
      return res.status(400).json({ success: false, message: 'Informe contato e nova senha.' });
    }
    await dbRun('UPDATE tb_acessos_usuarios SET password = $1 WHERE LOWER(contact) = $2', [pass, clean]);
    res.json({ success: true, password: pass });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao atualizar senha.' });
  }
});

app.post('/api/v1/admin/usuarios/modulos', requireAdminHeader, async (req, res) => {
  try {
    const { contact, entitlements = [] } = req.body || {};
    const clean = String(contact || '').trim().toLowerCase();
    if (!clean) {
      return res.status(400).json({ success: false, message: 'Contato obrigatório.' });
    }
    const cleanList = Array.from(new Set(Array.isArray(entitlements) ? entitlements : []));
    await dbRun('UPDATE tb_acessos_usuarios SET entitlements_json = $1 WHERE LOWER(contact) = $2', [JSON.stringify(cleanList), clean]);
    res.json({ success: true, entitlements: cleanList });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao atualizar módulos do usuário.' });
  }
});

app.post('/api/v1/admin/usuarios/presentear-convites', requireAdminHeader, async (req, res) => {
  try {
    const { contact, quantity = 1 } = req.body || {};
    const clean = String(contact || '').trim().toLowerCase();
    const qty = Math.max(1, Math.min(50, Math.floor(Number(quantity) || 1)));
    if (!clean) {
      return res.status(400).json({ success: false, message: 'Contato obrigatório.' });
    }
    const userRow = await dbGet('SELECT name FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [clean]);
    const nowIso = new Date().toISOString();
    const created = [];
    for (let i = 0; i < qty; i++) {
      const code = generateInviteCode('reino');
      await dbRun(
        `INSERT INTO tb_vouchers (code, max_uses, used_count, days_valid, active, notes, gifted_by_name, owner_email, created_at)
         VALUES ($1, 1, 0, 365, 1, $2, $3, $4, $5)`,
        [code, `Cortesia ADM (${clean})`, userRow?.name || 'Membro 1Convite', clean, nowIso]
      );
      created.push(code);
    }
    res.json({ success: true, created });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao gerar convites para usuário.' });
  }
});

app.delete('/api/v1/admin/usuarios/:contact', requireAdminHeader, async (req, res) => {
  try {
    const clean = decodeURIComponent(String(req.params.contact || '')).trim().toLowerCase();
    if (!clean || clean === ADMIN_EMAIL) {
      return res.status(400).json({ success: false, message: 'Não é possível excluir a conta do administrador.' });
    }
    await dbRun('DELETE FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [clean]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao excluir usuário.' });
  }
});

app.post('/api/v1/admin/reset-testes', requireAdminHeader, async (req, res) => {
  try {
    const { scope = 'vendas' } = req.body || {};
    if (scope === 'vendas' || scope === 'tudo') {
      await dbRun('DELETE FROM tb_pagamentos_asaas');
    }
    if (scope === 'usuarios' || scope === 'tudo') {
      await dbRun('DELETE FROM tb_acessos_usuarios WHERE LOWER(contact) <> $1', [ADMIN_EMAIL]);
      await dbRun("DELETE FROM tb_vouchers WHERE code NOT IN ('REINO6M', 'VIP2026', 'FAMILIA1C')");
    }
    res.json({ success: true, scope });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao limpar dados de teste.' });
  }
});

// ── CONTROLE GERAL DO ADMIN: USUÁRIOS, VENDAS ASAAS, CAMPANHAS & SAÚDE ──
app.post('/api/v1/admin/usuarios/plano', requireAdminHeader, async (req, res) => {
  try {
    const { contact, action = 'vip', days = 365, planLabel = '' } = req.body || {};
    const cleanContact = String(contact || '').trim().toLowerCase();
    if (!cleanContact) {
      return res.status(400).json({ success: false, message: 'Contato do usuário é obrigatório.' });
    }
    if (action === 'gratis') {
      await dbRun(
        `UPDATE tb_acessos_usuarios SET type = 'gratis', plan = 'Gratuito', expiry_timestamp = NULL, entitlements_json = '{}' WHERE LOWER(contact) = $1`,
        [cleanContact]
      );
      return res.json({ success: true, type: 'gratis' });
    }
    const numDays = Math.max(1, parseInt(days, 10) || 365);
    const expiryTimestamp = Date.now() + numDays * 24 * 60 * 60 * 1000;
    const label = planLabel || `VIP Manual (${numDays} dias)`;
    const allEnts = JSON.stringify({ ebooks: true, mulherVirtuosa: true, pregador: true });
    await dbRun(
      `UPDATE tb_acessos_usuarios SET type = 'vip', plan = $1, expiry_timestamp = $2, entitlements_json = $3 WHERE LOWER(contact) = $4`,
      [label, expiryTimestamp, allEnts, cleanContact]
    );
    return res.json({ success: true, type: 'vip', plan: label, expiryTimestamp });
  } catch (err) {
    console.error('Erro em /admin/usuarios/plano:', err);
    res.status(500).json({ success: false, message: 'Erro ao atualizar plano do usuário.' });
  }
});

app.post('/api/v1/admin/vendas/:paymentId/confirmar-manual', requireAdminHeader, async (req, res) => {
  try {
    const result = await fulfillPaidOrder(req.params.paymentId, 'CONFIRMED');
    if (!result.found) {
      return res.status(404).json({ success: false, message: 'Pedido não encontrado.' });
    }
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('Erro em /admin/vendas/confirmar-manual:', err);
    res.status(500).json({ success: false, message: 'Erro ao confirmar pagamento manualmente.' });
  }
});

app.post('/api/v1/admin/vendas/:paymentId/reenviar-email', requireAdminHeader, async (req, res) => {
  try {
    const paymentId = req.params.paymentId;
    const order = await dbGet('SELECT * FROM tb_pagamentos_asaas WHERE payment_id = $1', [paymentId]);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Pedido não encontrado.' });
    }
    if (!isResendConfigured()) {
      return res.status(400).json({ success: false, message: 'RESEND_API_KEY não configurada no servidor.' });
    }
    const plan = getPlanById(order.plan_id);
    const offerObj = getFunnelOfferById(order.plan_id);
    let parsedVouchers = [];
    try {
      parsedVouchers = order.vouchers_json ? JSON.parse(order.vouchers_json) : [];
    } catch {}
    let mailRes = { ok: false, error: 'Plano não identificado' };
    if (plan) {
      const expiryStr = new Date(Date.now() + plan.diasValidade * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR');
      mailRes = await sendWelcomeAndVouchersEmail({
        to: order.customer_email,
        name: order.customer_name,
        planName: plan.nome,
        vouchers: parsedVouchers,
        expiryDateStr: expiryStr,
        siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
      });
    } else if (offerObj) {
      mailRes = await sendFunnelAddonWelcomeEmail({
        to: order.customer_email,
        name: order.customer_name,
        offerName: offerObj.nome,
        siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
      });
    }
    if (mailRes.ok) {
      await dbRun('UPDATE tb_pagamentos_asaas SET email_sent = 1, email_error = NULL WHERE payment_id = $1', [paymentId]);
      return res.json({ success: true, message: `E-mail reenviado para ${order.customer_email}.` });
    }
    await dbRun('UPDATE tb_pagamentos_asaas SET email_error = $1 WHERE payment_id = $2', [String(mailRes.error || 'Falha no envio').slice(0, 220), paymentId]);
    return res.status(502).json({ success: false, message: mailRes.error || 'Falha ao reenviar e-mail.' });
  } catch (err) {
    console.error('Erro em /admin/vendas/reenviar-email:', err);
    res.status(500).json({ success: false, message: 'Erro interno ao reenviar e-mail.' });
  }
});

app.post('/api/v1/admin/email-pipeline/campanha', requireAdminHeader, async (req, res) => {
  try {
    const { templateId, segment = 'pendentes' } = req.body || {};
    if (!templateId) {
      return res.status(400).json({ success: false, message: 'Selecione um template para disparar.' });
    }
    if (!isResendConfigured()) {
      return res.status(400).json({ success: false, message: 'RESEND_API_KEY não configurada no servidor.' });
    }
    let rows = [];
    if (segment === 'pendentes') {
      rows = await dbAll("SELECT DISTINCT customer_email as email FROM tb_pagamentos_asaas WHERE UPPER(status) = 'PENDING' AND customer_email LIKE '%@%' LIMIT 50");
    } else if (segment === 'vips') {
      rows = await dbAll("SELECT DISTINCT contact as email FROM tb_acessos_usuarios WHERE type = 'vip' AND contact LIKE '%@%' LIMIT 50");
    } else {
      rows = await dbAll("SELECT DISTINCT contact as email FROM tb_acessos_usuarios WHERE type = 'gratis' AND contact LIKE '%@%' LIMIT 50");
    }
    const emails = Array.from(new Set(rows.map((r) => String(r.email || '').trim().toLowerCase()).filter((e) => e.includes('@'))));
    if (emails.length === 0) {
      return res.json({ success: true, sent: 0, failed: 0, totalTargets: 0, message: 'Nenhum destinatário com e-mail válido encontrado neste segmento.' });
    }
    const siteUrl = process.env.PUBLIC_SITE_URL || 'https://1convite.com.br';
    let sent = 0;
    let failed = 0;
    for (const to of emails) {
      const r = await sendPipelineTestEmail({ templateId, to, siteUrl });
      if (r.ok) sent++;
      else failed++;
    }
    res.json({
      success: true,
      sent,
      failed,
      totalTargets: emails.length,
      message: `Campanha processada: ${sent} enviado(s), ${failed} falha(s).`
    });
  } catch (err) {
    console.error('Erro em /admin/email-pipeline/campanha:', err);
    res.status(500).json({ success: false, message: 'Erro ao disparar campanha de e-mails.' });
  }
});

app.get('/api/v1/admin/system-health', requireAdminHeader, async (req, res) => {
  try {
    let dbOk = false;
    try {
      await dbGet('SELECT 1 as ok');
      dbOk = true;
    } catch {}
    res.json({
      success: true,
      database: { ok: dbOk, provider: process.env.TURSO_DATABASE_URL ? 'Turso Cloud' : 'Local SQLite' },
      asaas: {
        configured: isAsaasConfigured(),
        sandbox: String(process.env.ASAAS_SANDBOX || 'true').toLowerCase() !== 'false',
      },
      kiwify: getKiwifyConfigStatus(),
      resend: {
        configured: isResendConfigured(),
        from: process.env.RESEND_FROM || '1Convite <onboarding@resend.dev>',
      },
      openai: {
        configured: Boolean(process.env.OPENAI_API_KEY),
      },
      publicSiteUrl: process.env.PUBLIC_SITE_URL || 'https://1convite.com.br',
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao verificar saúde do sistema.' });
  }
});

app.post('/api/v1/admin/vouchers', requireAdminHeader, async (req, res) => {
  try {
    const { code, maxUses = 1, daysValid = 365, notes = '' } = req.body || {};
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) {
      return res.status(400).json({ success: false, message: 'Informe um código válido.' });
    }
    const existing = await dbGet('SELECT code FROM tb_vouchers WHERE code = $1', [cleanCode]);
    if (existing) {
      return res.json({ success: false, message: `O código "${cleanCode}" já existe.` });
    }
    const nowIso = new Date().toISOString();
    await dbRun(
      'INSERT INTO tb_vouchers (code, max_uses, used_count, days_valid, active, notes, created_at) VALUES ($1, $2, 0, $3, 1, $4, $5)',
      [cleanCode, Number(maxUses) || 1, Number(daysValid) || 365, (notes || '').trim(), nowIso]
    );
    res.json({
      success: true,
      voucher: {
        code: cleanCode,
        maxUses: Number(maxUses) || 1,
        usedCount: 0,
        daysValid: Number(daysValid) || 365,
        active: true,
        notes: (notes || '').trim(),
        createdAt: nowIso
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao criar código.' });
  }
});

app.patch('/api/v1/admin/vouchers/:code/toggle', requireAdminHeader, async (req, res) => {
  try {
    const cleanCode = (req.params.code || '').trim().toUpperCase();
    const v = await dbGet('SELECT active FROM tb_vouchers WHERE code = $1', [cleanCode]);
    if (!v) return res.status(404).json({ success: false });
    const nextActive = Number(v.active) ? 0 : 1;
    await dbRun('UPDATE tb_vouchers SET active = $1 WHERE code = $2', [nextActive, cleanCode]);
    res.json({ success: true, active: Boolean(nextActive) });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.delete('/api/v1/admin/vouchers/:code', requireAdminHeader, async (req, res) => {
  try {
    const cleanCode = (req.params.code || '').trim().toUpperCase();
    await dbRun('DELETE FROM tb_vouchers WHERE code = $1', [cleanCode]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.get('/api/v1/admin/sales-funnel', requireAdminHeader, async (req, res) => {
  try {
    const rows = await dbAll('SELECT plan_id, value_cents, status, funnel_stage FROM tb_pagamentos_asaas');
    const paidRows = rows.filter((r) => PAID_STATUSES.has(String(r.status || '').toUpperCase()));
    const principalRows = rows.filter((r) => ['principal', 'principal+bump', ''].includes(String(r.funnel_stage || '')));
    const bumpPaid = paidRows.filter((r) => ['principal+bump', 'order_bump'].includes(String(r.funnel_stage || '')));
    const upsellPaid = paidRows.filter((r) => String(r.funnel_stage || '') === 'upsell');
    const downsellPaid = paidRows.filter((r) => String(r.funnel_stage || '') === 'downsell');

    const stages = [
      {
        id: 'landing',
        order: 1,
        title: '1. Página de Vendas (Planos)',
        badge: 'Vitrine Principal',
        priceLabel: 'R$ 9,90/mês • R$ 97/ano',
        trigger: 'Exibe a Assinatura Mensal (R$ 9,90/mês + 1 Convite VIP de 90 dias) e o Plano Anual VIP (R$ 97/ano + 3 Convites VIP de 6 meses).',
        offersSummary: 'Bíblia Narrada, Café com Deus 365, Mentores IA, TemploFit (mini-vídeos), Trilha do Reino, Jogos & Kids e Studio de Cards.',
        stats: { initiated: principalRows.length, converted: paidRows.filter((r) => ['principal', 'principal+bump', ''].includes(String(r.funnel_stage || ''))).length },
        revenueReais: paidRows.filter((r) => ['principal', 'principal+bump', ''].includes(String(r.funnel_stage || ''))).reduce((s, r) => s + Number(r.value_cents || 0) / 100, 0),
      },
      {
        id: 'order_bump',
        order: 2,
        title: '2. Order Bump (No Checkout)',
        badge: 'Pré-Pagamento',
        priceLabel: '+ R$ 9,90',
        trigger: 'Checkbox exclusivo dentro do Modal de Checkout antes de gerar o PIX/Cartão (não aparece na Página de Vendas).',
        offersSummary: 'Desbloqueia a Coleção Completa dos 5 E-books Premium em PDF direto no aplicativo.',
        stats: { initiated: rows.filter((r) => ['principal+bump', 'order_bump'].includes(String(r.funnel_stage || ''))).length, converted: bumpPaid.length },
        revenueReais: bumpPaid.length * 9.9,
      },
      {
        id: 'upsell',
        order: 3,
        title: '3. Upsell 1 (Pós-Compra)',
        badge: '1 Clique Pós-PIX',
        priceLabel: 'R$ 29,90',
        trigger: 'Tela imediata após confirmação do pagamento principal (ou ao clicar no cadeado dos módulos ministeriais).',
        offersSummary: 'Combo Ministério & Lar: Biblioteca do Pregador + Planner da Mulher Virtuosa com desconto especial.',
        stats: { initiated: rows.filter((r) => String(r.funnel_stage || '') === 'upsell').length, converted: upsellPaid.length },
        revenueReais: upsellPaid.reduce((s, r) => s + Number(r.value_cents || 0) / 100, 0),
      },
      {
        id: 'downsell',
        order: 4,
        title: '4. Downsell (Recuperação)',
        badge: 'Se Recusar Upsell',
        priceLabel: 'R$ 17,90',
        trigger: 'Exibido somente se o comprador recusar o Combo Upsell 1 ("Não, obrigado").',
        offersSummary: 'Escolha individual com desconto: Planner da Mulher Virtuosa OU Biblioteca do Pregador.',
        stats: { initiated: rows.filter((r) => String(r.funnel_stage || '') === 'downsell').length, converted: downsellPaid.length },
        revenueReais: downsellPaid.reduce((s, r) => s + Number(r.value_cents || 0) / 100, 0),
      },
    ];

    res.json({ success: true, stages });
  } catch (err) {
    console.error('Erro em /admin/sales-funnel:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar funil de vendas.' });
  }
});

app.get('/api/v1/vouchers/info/:code', async (req, res) => {
  try {
    const cleanCode = decodeURIComponent(String(req.params.code || '')).trim().toUpperCase();
    if (!cleanCode) {
      return res.json({ success: false });
    }
    const voucher = await dbGet('SELECT code, days_valid, gifted_by_name, active FROM tb_vouchers WHERE code = $1', [cleanCode]);
    if (!voucher) {
      return res.json({ success: false });
    }
    return res.json({
      success: true,
      code: voucher.code,
      daysValid: Number(voucher.days_valid) || 365,
      giftedByName: voucher.gifted_by_name || '',
      active: Boolean(Number(voucher.active))
    });
  } catch (err) {
    return res.status(500).json({ success: false });
  }
});

app.post('/api/v1/vouchers/validate', async (req, res) => {
  try {
    const { code, guestName = '', guestEmail = '' } = req.body || {};
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) {
      return res.json({ success: false, message: 'Digite o código do seu convite.' });
    }
    const voucher = await dbGet('SELECT * FROM tb_vouchers WHERE code = $1', [cleanCode]);
    if (!voucher) {
      return res.json({ success: false, message: 'Código de convite não encontrado.' });
    }
    if (!Number(voucher.active)) {
      return res.json({ success: false, message: 'Este código foi desativado pelo administrador.' });
    }
    const maxUses = Number(voucher.max_uses) || 0;
    const isUnlimited = maxUses >= 999999;
    if (!isUnlimited && maxUses > 0 && Number(voucher.used_count || 0) >= maxUses) {
      return res.json({ success: false, message: 'Este código atingiu o limite máximo de utilizações permitidas.' });
    }
    const cleanGuestEmailCheck = String(guestEmail || '').trim().toLowerCase();
    if (cleanGuestEmailCheck && voucher.owner_email && String(voucher.owner_email).trim().toLowerCase() === cleanGuestEmailCheck) {
      return res.json({ success: false, message: 'Este convite foi emitido na sua conta para presentear outra pessoa.' });
    }
    if (cleanGuestEmailCheck && cleanGuestEmailCheck !== 'convidado@1convite.com.br' && cleanGuestEmailCheck !== 'membro@1convite.com') {
      const prevRedeemed = await dbGet(
        'SELECT code FROM tb_vouchers WHERE LOWER(redeemed_by_email) = $1 AND code != $2 LIMIT 1',
        [cleanGuestEmailCheck, cleanCode]
      );
      if (prevRedeemed) {
        return res.json({
          success: false,
          message: 'Esta conta já utilizou um Convite VIP anteriormente. Para continuar com acesso total, escolha o plano Mensal (R$ 9,90/mês) ou Anual (R$ 97/ano).'
        });
      }
    }
    await dbRun(
      `UPDATE tb_vouchers
       SET used_count = COALESCE(used_count, 0) + 1,
           redeemed_by_name = COALESCE(redeemed_by_name, $1),
           redeemed_by_email = COALESCE(redeemed_by_email, $2),
           redeemed_at = COALESCE(redeemed_at, $3)
       WHERE code = $4`,
      [guestName || 'Convidado', guestEmail ? String(guestEmail).trim().toLowerCase() : null, new Date().toISOString(), cleanCode]
    );

    const daysValid = Number(voucher.days_valid) || 365;
    const giftedByName = voucher.gifted_by_name || '';
    const vipEntitlements = ['ebooks', 'pregador', 'mulher_virtuosa'];
    const expiryTimestamp = Date.now() + daysValid * 24 * 60 * 60 * 1000;
    const cleanGuestEmail = String(guestEmail || '').trim().toLowerCase();

    if (cleanGuestEmail && cleanGuestEmail !== 'convidado@1convite.com.br' && cleanGuestEmail !== 'membro@1convite.com') {
      const existingUser = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [cleanGuestEmail]);
      if (existingUser) {
        const mergedEnts = Array.from(new Set([...parseEntitlements(existingUser.entitlements_json), ...vipEntitlements]));
        await dbRun(
          `UPDATE tb_acessos_usuarios
           SET type = 'vip', plan = $1, vip_code = $2, expiry_timestamp = $3, entitlements_json = $4
           WHERE id = $5`,
          [`Membro VIP (${cleanCode})`, cleanCode, String(expiryTimestamp), JSON.stringify(mergedEnts), existingUser.id]
        );
      }
    }

    if (guestEmail && String(guestEmail).includes('@') && isResendConfigured()) {
      sendInviteRedeemedEmail({
        to: cleanGuestEmail,
        name: guestName || 'Convidado(a)',
        giftedByName,
        voucherCode: cleanCode,
        daysValid,
        siteUrl: process.env.FRONTEND_URL || 'https://1convite.com.br',
      }).catch((e) => console.warn('[RESEND CONVIDADO WARN]:', e.message));
    }

    res.json({
      success: true,
      daysValid,
      expiryTimestamp,
      entitlements: vipEntitlements,
      code: cleanCode,
      giftedByName,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao validar código de convite.' });
  }
});

// ── ÁREA DE CONTROLE DE CONVITES VIP (MEUS CONVITES) ─────────────────────────
app.get('/api/v1/convites/meus', async (req, res) => {
  try {
    const cleanContact = String(req.query.contact || req.headers['x-user-email'] || '').trim().toLowerCase();
    if (!cleanContact || cleanContact === 'convidado@1convite.com.br' || cleanContact === 'membro@1convite.com') {
      return res.json({
        success: true,
        userInfo: { name: 'Convidado', contact: cleanContact, isInvitedUser: false, giftedByName: '' },
        vouchers: [],
      });
    }

    const userRow = await dbGet('SELECT * FROM tb_acessos_usuarios WHERE LOWER(contact) = $1', [cleanContact]);
    let giftedByName = '';
    const userVipCode = userRow?.vip_code || '';
    const isInvitedUser = Boolean(userVipCode);

    if (userVipCode) {
      const originVoucher = await dbGet('SELECT gifted_by_name FROM tb_vouchers WHERE code = $1', [userVipCode]);
      giftedByName = originVoucher?.gifted_by_name || '';
    }

    const rows = await dbAll(
      `SELECT * FROM tb_vouchers
       WHERE LOWER(COALESCE(owner_email, '')) = $1
          OR LOWER(COALESCE(notes, '')) LIKE $2
       ORDER BY created_at DESC`,
      [cleanContact, `%(${cleanContact})%`]
    );

    const vouchers = (rows || []).map((v) => ({
      code: v.code,
      maxUses: Number(v.max_uses || 1),
      usedCount: Number(v.used_count || 0),
      daysValid: Number(v.days_valid || 365),
      active: Boolean(Number(v.active ?? 1)),
      giftedByName: v.gifted_by_name || userRow?.name || '',
      redeemedByName: v.redeemed_by_name || '',
      redeemedByEmail: v.redeemed_by_email || '',
      redeemedAt: v.redeemed_at || null,
      createdAt: v.created_at,
    }));

    res.json({
      success: true,
      userInfo: {
        name: userRow?.name || 'Membro 1Convite',
        contact: cleanContact,
        plan: userRow?.plan || 'Membro VIP',
        isInvitedUser,
        vipCode: userVipCode || null,
        giftedByName,
      },
      vouchers,
    });
  } catch (err) {
    console.error('Erro em /convites/meus:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar convites VIP.' });
  }
});

// ── LOCALIZADOR DE IGREJAS & BATISMO (MARCO ZERO + VIACEP + NOMINATIM + OVERPASS) ──
const MARCO_ZERO_CHURCH = {
  id: 'marco_zero_iasd_parque_claudia',
  name: 'IASD Parque Cláudia (Marco Zero)',
  denominationOrNote: 'Marco Zero do Projeto 1Convite / IDE • Igreja Adventista do Sétimo Dia',
  address: 'Rua Durval Guerra de Azevedo, 1177 — Parque Santo Antônio / Parque Cláudia, São Paulo - SP, CEP 05852-440',
  lat: -23.7042,
  lon: -46.7628,
  nextBaptismInfo: 'Celebrações batismais mensais • Agendamento pastoral aberto',
  pastoralContact: 'https://web.facebook.com/IasdPqClaudia/ • Recepção Pastoral Parque Cláudia',
  facebookUrl: 'https://web.facebook.com/IasdPqClaudia/',
  isMarcoZero: true,
  isAdventist: true,
};

const churchCache = new Map();

function calcDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

app.get('/api/v1/igrejas/proximas', async (req, res) => {
  try {
    let lat = parseFloat(req.query.lat);
    let lon = parseFloat(req.query.lon);
    const cepRaw = String(req.query.cep || '').replace(/\D/g, '');
    const queryText = String(req.query.q || '').trim();
    const radiusKm = Math.min(Math.max(2, parseInt(req.query.radius, 10) || 15), 40);
    const onlyAdventist = String(req.query.adventist || '').toLowerCase() === 'true';
    let originLabel = 'Sua localização atual';

    if ((!Number.isFinite(lat) || !Number.isFinite(lon)) && cepRaw.length === 8) {
      // 1) Tenta BrasilAPI v2 (retorna endereço + coordenadas diretamente)
      try {
        const bResp = await fetch(`https://brasilapi.com.br/api/cep/v2/${cepRaw}`);
        if (bResp.ok) {
          const bData = await bResp.json();
          if (bData?.city) {
            originLabel = `${bData.city} - ${bData.state} (CEP ${cepRaw})`;
          }
          const bLat = parseFloat(bData?.location?.coordinates?.latitude);
          const bLon = parseFloat(bData?.location?.coordinates?.longitude);
          if (Number.isFinite(bLat) && Number.isFinite(bLon)) {
            lat = bLat;
            lon = bLon;
          }
        }
      } catch {}

      // 2) Fallback: ViaCEP + Nominatim em cascata
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        const viaResp = await fetch(`https://viacep.com.br/ws/${cepRaw}/json/`);
        const viaData = await viaResp.json();
        const queries = [];
        if (viaData && !viaData.erro) {
          originLabel = `${viaData.localidade} - ${viaData.uf} (CEP ${cepRaw})`;
          if (viaData.logradouro && viaData.localidade) {
            queries.push(`${viaData.logradouro}, ${viaData.localidade}, ${viaData.uf}, Brasil`);
          }
          if (viaData.bairro && viaData.localidade) {
            queries.push(`${viaData.bairro}, ${viaData.localidade}, ${viaData.uf}, Brasil`);
          }
          if (viaData.localidade) {
            queries.push(`${viaData.localidade}, ${viaData.uf}, Brasil`);
          }
        }
        queries.push(`${cepRaw.slice(0, 5)}-${cepRaw.slice(5)}, Brasil`);

        for (const qItem of queries) {
          try {
            const nomResp = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(qItem)}`,
              { headers: { 'User-Agent': '1Convite-IDE/3.3 (https://1convite.com.br)' } }
            );
            const nomList = await nomResp.json();
            if (Array.isArray(nomList) && nomList[0]) {
              lat = parseFloat(nomList[0].lat);
              lon = parseFloat(nomList[0].lon);
              break;
            }
          } catch {}
        }
      }
    } else if ((!Number.isFinite(lat) || !Number.isFinite(lon)) && queryText) {
      const nomResp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(`${queryText}, Brasil`)}`,
        { headers: { 'User-Agent': '1Convite-IDE/3.3 (https://1convite.com.br)' } }
      );
      const nomList = await nomResp.json();
      if (Array.isArray(nomList) && nomList[0]) {
        lat = parseFloat(nomList[0].lat);
        lon = parseFloat(nomList[0].lon);
        originLabel = nomList[0].display_name?.split(',').slice(0, 3).join(', ') || queryText;
      }
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return res.json({
        success: false,
        message:
          cepRaw.length === 8
            ? `CEP ${cepRaw.slice(0, 5)}-${cepRaw.slice(5)} não encontrado nos Correios. Confira os dígitos ou digite sua Cidade/Bairro.`
            : 'Não foi possível localizar esse endereço. Digite um CEP válido, Cidade/Bairro ou use o GPS.',
        marcoZero: MARCO_ZERO_CHURCH,
      });
    }

    const cacheKey = `${lat.toFixed(2)}_${lon.toFixed(2)}_${radiusKm}`;
    const cached = churchCache.get(cacheKey);
    let rawChurches = [];

    if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
      rawChurches = cached.data;
    } else {
      const seenKeys = new Set();
      const pushChurch = (ch) => {
        if (!ch || !Number.isFinite(ch.lat) || !Number.isFinite(ch.lon)) return;
        const dist = calcDistanceKm(lat, lon, ch.lat, ch.lon);
        if (dist > radiusKm) return;
        const key = `${String(ch.name).toLowerCase().slice(0, 22)}_${ch.lat.toFixed(3)}_${ch.lon.toFixed(3)}`;
        if (seenKeys.has(key)) return;
        seenKeys.add(key);
        rawChurches.push(ch);
      };

      // 1) Busca ultrarrápida via Photon Komoot (OpenStreetMap geocoder sem fila de Overpass)
      const photonQueries = ['Igreja Adventista', 'Igreja'];
      await Promise.all(
        photonQueries.map(async (qTerm) => {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 3000); // Reduced from 7s to 3s
            const pResp = await fetch(
              `https://photon.komoot.io/api/?q=${encodeURIComponent(qTerm)}&lat=${lat}&lon=${lon}&limit=25`,
              { headers: { 'User-Agent': '1Convite-IDE/3.3' }, signal: controller.signal }
            );
            clearTimeout(timer);
            if (!pResp.ok) return;
            const pData = await pResp.json();
            const features = Array.isArray(pData?.features) ? pData.features : [];
            for (const f of features) {
              const coords = f?.geometry?.coordinates;
              const props = f?.properties || {};
              if (!Array.isArray(coords) || coords.length < 2) continue;
              const cLon = parseFloat(coords[0]);
              const cLat = parseFloat(coords[1]);
              const name = props.name || 'Comunidade Cristã Local';
              const osmVal = String(props.osm_value || '').toLowerCase();
              const nameLower = name.toLowerCase();
              // Garante que é um templo/igreja ou contém "igreja" / "iasd"
              if (osmVal && osmVal !== 'place_of_worship' && !nameLower.includes('igreja') && !nameLower.includes('iasd') && !nameLower.includes('paróquia') && !nameLower.includes('comunidade')) {
                continue;
              }
              const isAdventist = nameLower.includes('adventista') || nameLower.includes('iasd');
              const addrParts = [props.street, props.housenumber, props.district, props.city, props.state].filter(Boolean);
              const address = addrParts.length ? addrParts.join(', ') : 'Endereço aproximado no mapa';
              pushChurch({
                id: `ph_${props.osm_id || `${cLat.toFixed(4)}_${cLon.toFixed(4)}`}`,
                name,
                denominationOrNote: isAdventist ? 'Igreja Adventista do Sétimo Dia' : 'Igreja Cristã Local',
                address,
                lat: cLat,
                lon: cLon,
                nextBaptismInfo: isAdventist
                  ? 'Agendamento batismal aberto • Consulte a secretaria local'
                  : 'Consulte a secretaria local sobre o próximo batismo',
                pastoralContact: 'Contato presencial no endereço',
                isMarcoZero: false,
                isAdventist,
              });
            }
          } catch (phErr) {
            console.warn('[PHOTON WARN]', qTerm, phErr.message);
          }
        })
      );

      // 2) Complementa com Overpass se ainda houver poucos resultados
      if (rawChurches.length < 3) { // Reduced threshold from 5 to 3
        const radiusMeters = Math.min(radiusKm, 10) * 1000;
        const overpassQuery = `[out:json][timeout:5];(node["amenity"="place_of_worship"]["religion"="christian"](around:${radiusMeters},${lat},${lon});way["amenity"="place_of_worship"]["religion"="christian"](around:${radiusMeters},${lat},${lon}););out center 20;`; // Reduced timeout from 8 to 5, limit from 25 to 20
        const mirrors = [
          'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
          'https://overpass-api.de/api/interpreter',
        ];
        // Run mirrors in parallel, take first successful (Promise.race style)
        await Promise.allSettled(
          mirrors.map(async (mirrorUrl) => {
            try {
              const controller = new AbortController();
              const timer = setTimeout(() => controller.abort(), 3000); // Reduced from 6s to 3s
              const overResp = await fetch(mirrorUrl, {
                method: 'POST',
                body: overpassQuery,
                headers: { 'User-Agent': '1Convite-IDE/3.3' },
                signal: controller.signal,
              });
              clearTimeout(timer);
              if (!overResp.ok) return;
              const ct = String(overResp.headers.get('content-type') || '');
              if (!ct.includes('json')) return;
              const overData = await overResp.json();
              const elements = Array.isArray(overData?.elements) ? overData.elements : [];
              for (const el of elements) {
                const cLat = el.lat ?? el.center?.lat;
                const cLon = el.lon ?? el.center?.lon;
                if (cLat == null || cLon == null) continue;
                const tags = el.tags || {};
                const name = tags.name || 'Comunidade Cristã Local';
                const denom = String(tags.denomination || '').toLowerCase();
                const isAdventist =
                  denom.includes('adventist') ||
                  name.toLowerCase().includes('adventista') ||
                  name.toLowerCase().includes('iasd');
                const addrParts = [tags['addr:street'], tags['addr:housenumber'], tags['addr:suburb'], tags['addr:city']].filter(Boolean);
                pushChurch({
                  id: `osm_${el.id}`,
                  name,
                  denominationOrNote: isAdventist ? 'Igreja Adventista do Sétimo Dia' : 'Igreja Cristã Local',
                  address: addrParts.length ? addrParts.join(', ') : 'Endereço aproximado no mapa',
                  lat: cLat,
                  lon: cLon,
                  nextBaptismInfo: isAdventist
                    ? 'Agendamento batismal aberto • Consulte a secretaria local'
                    : 'Consulte a secretaria local sobre o próximo batismo',
                  pastoralContact: tags.phone || tags['contact:phone'] || tags.website || 'Contato presencial no endereço',
                  isMarcoZero: false,
                  isAdventist,
                });
              }
            } catch (overErr) {
              console.warn('[OVERPASS WARN]', mirrorUrl, overErr.message);
            }
          })
        );
      }

      if (rawChurches.length > 0) {
        churchCache.set(cacheKey, { ts: Date.now(), data: rawChurches });
      }
    }

    const marcoZeroWithDist = {
      ...MARCO_ZERO_CHURCH,
      distanceKm: calcDistanceKm(lat, lon, MARCO_ZERO_CHURCH.lat, MARCO_ZERO_CHURCH.lon),
    };

    const filtered = rawChurches
      .filter((c) => (onlyAdventist ? c.isAdventist : true))
      .map((c) => ({
        ...c,
        distanceKm: calcDistanceKm(lat, lon, c.lat, c.lon),
      }))
      .sort((a, b) => {
        if (a.isAdventist !== b.isAdventist) return a.isAdventist ? -1 : 1;
        return a.distanceKm - b.distanceKm;
      })
      .slice(0, 25);

    res.json({
      success: true,
      originLabel,
      originCoords: { lat, lon },
      marcoZero: marcoZeroWithDist,
      churches: [marcoZeroWithDist, ...filtered],
    });
  } catch (err) {
    console.error('Erro em /igrejas/proximas:', err);
    res.status(500).json({
      success: false,
      message: 'Erro ao consultar igrejas próximas.',
      marcoZero: MARCO_ZERO_CHURCH,
    });
  }
});

// ── ROTAS TEMPLOFIT (BANCO DE DADOS TURSO: SESSÕES, EVOLUÇÃO DE PESO E ROTINAS) ──
function computeConsecutiveStreak(sessions = []) {
  if (!sessions.length) return 0;
  const daysSet = new Set(
    sessions.map((s) => {
      const d = new Date(s.created_at);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })
  );
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    if (daysSet.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

app.get('/api/v1/templofit/state', async (req, res) => {
  try {
    const contact = String(req.query.contact || 'convidado@1convite.com.br').trim().toLowerCase();
    const sessoesRaw = await dbAll(
      'SELECT * FROM tb_templofit_sessoes WHERE LOWER(user_contact) = $1 ORDER BY created_at DESC LIMIT 60',
      [contact]
    );
    const metricasRaw = await dbAll(
      'SELECT * FROM tb_templofit_metricas WHERE LOWER(user_contact) = $1 ORDER BY created_at ASC LIMIT 60',
      [contact]
    );
    const rotinasRaw = await dbAll(
      'SELECT * FROM tb_templofit_rotinas_custom WHERE LOWER(user_contact) = $1 ORDER BY created_at DESC LIMIT 30',
      [contact]
    );

    const sessoes = (sessoesRaw || []).map((s) => {
      let series = {};
      try { series = s.series_json ? JSON.parse(s.series_json) : {}; } catch { series = {}; }
      return {
        id: s.id,
        rotinaId: s.rotina_id,
        titulo: s.rotina_titulo,
        fase: s.fase || 'fase-1',
        duracaoMinutos: Number(s.duracao_minutos || 15),
        calorias: Number(s.calorias || 120),
        volumeKg: Number(s.volume_kg || 0),
        series,
        createdAt: s.created_at,
        diaSemana: new Date(s.created_at).getDay(),
        data: new Date(s.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      };
    });

    const pesoHistorico = (metricasRaw || []).map((m) => ({
      id: m.id,
      pesoKg: Number(m.peso_kg),
      createdAt: m.created_at,
      label: new Date(m.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    }));

    const rotinasCustom = (rotinasRaw || []).map((r) => {
      let exercicios = [];
      try { exercicios = r.exercicios_json ? JSON.parse(r.exercicios_json) : []; } catch { exercicios = []; }
      return {
        id: r.id,
        categoria: r.categoria || 'custom',
        titulo: r.titulo,
        nivel: r.nivel || 'Personalizado',
        duracao: `${Math.max(10, exercicios.length * 5)} min`,
        calorias: `~${Math.max(80, exercicios.length * 45)} kcal`,
        foco: 'Rotina personalizada criada por você',
        musculos: Array.from(new Set(exercicios.flatMap((e) => e.musculos || []))),
        exercicios,
        isCustom: true,
      };
    });

    res.json({
      success: true,
      streak: computeConsecutiveStreak(sessoesRaw || []),
      sessoes,
      pesoHistorico,
      pesoAtual: pesoHistorico.length ? pesoHistorico[pesoHistorico.length - 1].pesoKg : null,
      rotinasCustom,
    });
  } catch (err) {
    console.error('Erro em GET /templofit/state:', err);
    res.status(500).json({ success: false, message: 'Erro ao carregar dados do TemploFit.' });
  }
});

app.post('/api/v1/templofit/sessoes', async (req, res) => {
  try {
    const { contact = 'convidado@1convite.com.br', rotinaId, titulo, fase = 'fase-1', duracaoMinutos = 15, calorias = 120, volumeKg = 0, series = {} } = req.body || {};
    if (!rotinaId || !titulo) {
      return res.status(400).json({ success: false, message: 'rotinaId e titulo são obrigatórios.' });
    }
    const id = `tf_ses_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_templofit_sessoes (id, user_contact, rotina_id, rotina_titulo, fase, duracao_minutos, calorias, volume_kg, series_json, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [id, String(contact).trim().toLowerCase(), rotinaId, titulo, fase, Number(duracaoMinutos) || 15, Number(calorias) || 120, Number(volumeKg) || 0, JSON.stringify(series || {}), nowIso]
    );
    res.json({ success: true, id, createdAt: nowIso });
  } catch (err) {
    console.error('Erro em POST /templofit/sessoes:', err);
    res.status(500).json({ success: false, message: 'Erro ao salvar sessão no Turso.' });
  }
});

app.post('/api/v1/templofit/peso', async (req, res) => {
  try {
    const { contact = 'convidado@1convite.com.br', pesoKg } = req.body || {};
    const numericWeight = Number(String(pesoKg || '').replace(',', '.'));
    if (!Number.isFinite(numericWeight) || numericWeight <= 20 || numericWeight > 350) {
      return res.status(400).json({ success: false, message: 'Informe um peso válido em kg.' });
    }
    const id = `tf_peso_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();
    await dbRun(
      'INSERT INTO tb_templofit_metricas (id, user_contact, peso_kg, created_at) VALUES ($1, $2, $3, $4)',
      [id, String(contact).trim().toLowerCase(), numericWeight, nowIso]
    );
    res.json({ success: true, id, pesoKg: numericWeight, createdAt: nowIso });
  } catch (err) {
    console.error('Erro em POST /templofit/peso:', err);
    res.status(500).json({ success: false, message: 'Erro ao salvar peso no Turso.' });
  }
});

app.post('/api/v1/templofit/rotinas', async (req, res) => {
  try {
    const { contact = 'convidado@1convite.com.br', titulo, exercicios = [] } = req.body || {};
    if (!titulo || !Array.isArray(exercicios) || exercicios.length === 0) {
      return res.status(400).json({ success: false, message: 'Informe um título e pelo menos 1 exercício.' });
    }
    const id = `tf_rot_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_templofit_rotinas_custom (id, user_contact, titulo, categoria, nivel, exercicios_json, created_at)
       VALUES ($1, $2, $3, 'custom', 'Personalizado', $4, $5)`,
      [id, String(contact).trim().toLowerCase(), String(titulo).trim(), JSON.stringify(exercicios), nowIso]
    );
    res.json({ success: true, id });
  } catch (err) {
    console.error('Erro em POST /templofit/rotinas:', err);
    res.status(500).json({ success: false, message: 'Erro ao salvar rotina personalizada.' });
  }
});

app.delete('/api/v1/templofit/rotinas/:id', async (req, res) => {
  try {
    await dbRun('DELETE FROM tb_templofit_rotinas_custom WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao remover rotina.' });
  }
});

app.delete('/api/v1/templofit/reset', async (req, res) => {
  try {
    const contact = (req.body?.contact || req.query?.contact || '').toString().trim().toLowerCase();
    const includeRoutines = Boolean(req.body?.includeRoutines || req.query?.includeRoutines === 'true');
    if (!contact) {
      return res.status(400).json({ success: false, message: 'Contato do usuário é obrigatório.' });
    }
    await dbRun('DELETE FROM tb_templofit_sessoes WHERE LOWER(user_contact) = $1', [contact]);
    await dbRun('DELETE FROM tb_templofit_metricas WHERE LOWER(user_contact) = $1', [contact]);
    if (includeRoutines) {
      await dbRun('DELETE FROM tb_templofit_rotinas_custom WHERE LOWER(user_contact) = $1', [contact]);
    }
    res.json({ success: true, message: 'Registros do TemploFit resetados com sucesso.' });
  } catch (err) {
    console.error('Erro em DELETE /templofit/reset:', err);
    res.status(500).json({ success: false, message: 'Erro ao resetar registros do TemploFit.' });
  }
});

// ── DOWNLOAD DIRETO DE WALLPAPERS 4K & E-BOOKS PDF (COMPATÍVEL COM ANDROID DOWNLOADMANAGER) ──
const resolvePublicAsset = (subFolder, rawFileName) => {
  const safeName = basename(String(rawFileName || '')).replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeName) return null;
  const candidates = [
    join(__dirname, '../../frontend/public', subFolder, safeName),
    join(__dirname, '../../frontend/dist', subFolder, safeName),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return { filePath: candidate, safeName };
    }
  }
  return null;
};

const handleDownloadWallpaper = (req, res) => {
  const found = resolvePublicAsset('wallpapers', req.params.fileName);
  if (!found) {
    return res.status(404).json({ success: false, message: 'Wallpaper não encontrado.' });
  }
  res.setHeader('Content-Disposition', `attachment; filename="${found.safeName}"`);
  res.setHeader('Content-Type', found.safeName.endsWith('.png') ? 'image/png' : 'image/jpeg');
  return res.sendFile(found.filePath);
};

app.get('/api/v1/download-wallpaper/:fileName', handleDownloadWallpaper);
app.get('/download-wallpaper/:fileName', handleDownloadWallpaper);

app.get('/api/v1/download-ebook/:fileName', (req, res) => {
  const found = resolvePublicAsset('ebooks/pdfs', req.params.fileName);
  if (!found) {
    return res.status(404).json({ success: false, message: 'E-book PDF não encontrado.' });
  }
  res.setHeader('Content-Disposition', `attachment; filename="${found.safeName}"`);
  res.setHeader('Content-Type', 'application/pdf');
  return res.sendFile(found.filePath);
});

// ── GAMIFICAÇÃO (CHAMINHAS & LOJINHA DO REINO NO TURSO) ─────────────
app.get('/api/v1/gamificacao/state', async (req, res) => {
  try {
    const contact = String(req.query.contact || 'convidado@1convite.com.br').trim().toLowerCase();
    const row = await dbGet('SELECT * FROM tb_gamificacao WHERE LOWER(user_contact) = $1', [contact]);
    if (!row) {
      return res.json({ success: true, chaminhas: 0, itensDesbloqueados: [] });
    }
    let itens = [];
    try { itens = row.itens_desbloqueados ? JSON.parse(row.itens_desbloqueados) : []; } catch { itens = []; }
    res.json({ success: true, chaminhas: Number(row.chaminhas || 0), itensDesbloqueados: itens });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao buscar estado da Lojinha/Chaminhas.' });
  }
});

app.post('/api/v1/gamificacao/sync', async (req, res) => {
  try {
    const { contact = 'convidado@1convite.com.br', chaminhas, delta, itensDesbloqueados } = req.body || {};
    const normContact = String(contact).trim().toLowerCase();
    const existing = await dbGet('SELECT * FROM tb_gamificacao WHERE LOWER(user_contact) = $1', [normContact]);
    const nowIso = new Date().toISOString();

    let nextCoins = existing ? Number(existing.chaminhas || 0) : 0;
    if (typeof delta === 'number' && Number.isFinite(delta)) {
      nextCoins = Math.max(0, nextCoins + delta);
    } else if (typeof chaminhas === 'number' && Number.isFinite(chaminhas)) {
      nextCoins = Math.max(0, chaminhas);
    }

    let nextItems = [];
    if (existing?.itens_desbloqueados) {
      try { nextItems = JSON.parse(existing.itens_desbloqueados); } catch { nextItems = []; }
    }
    if (Array.isArray(itensDesbloqueados)) {
      nextItems = Array.from(new Set([...nextItems, ...itensDesbloqueados]));
    }

    if (!existing) {
      await dbRun(
        'INSERT INTO tb_gamificacao (user_contact, chaminhas, itens_desbloqueados, updated_at) VALUES ($1, $2, $3, $4)',
        [normContact, nextCoins, JSON.stringify(nextItems), nowIso]
      );
    } else {
      await dbRun(
        'UPDATE tb_gamificacao SET chaminhas = $1, itens_desbloqueados = $2, updated_at = $3 WHERE LOWER(user_contact) = $4',
        [nextCoins, JSON.stringify(nextItems), nowIso, normContact]
      );
    }
    res.json({ success: true, chaminhas: nextCoins, itensDesbloqueados: nextItems });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao sincronizar Chaminhas no Turso.' });
  }
});

// ── PLANNER MULHER VIRTUOSA (TURSO) ──────────────────────────────────
app.get('/api/v1/mulher-virtuosa/state', async (req, res) => {
  try {
    const contact = String(req.query.contact || 'convidado@1convite.com.br').trim().toLowerCase();
    const rows = await dbAll(
      'SELECT * FROM tb_mulher_virtuosa WHERE LOWER(user_contact) = $1 ORDER BY created_at DESC LIMIT 100',
      [contact]
    );
    res.json({ success: true, items: rows || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao carregar dados da Mulher Virtuosa.' });
  }
});

app.post('/api/v1/mulher-virtuosa/item', async (req, res) => {
  try {
    const { contact = 'convidado@1convite.com.br', tipo = 'tarefa', titulo, conteudo = '', horario = '' } = req.body || {};
    if (!titulo) return res.status(400).json({ success: false, message: 'Título é obrigatório.' });
    const id = `mv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();
    await dbRun(
      'INSERT INTO tb_mulher_virtuosa (id, user_contact, tipo, titulo, conteudo, horario, concluido, created_at) VALUES ($1, $2, $3, $4, $5, $6, 0, $7)',
      [id, String(contact).trim().toLowerCase(), tipo, titulo, conteudo, horario, nowIso]
    );
    res.json({ success: true, id, createdAt: nowIso });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao salvar item.' });
  }
});

app.post('/api/v1/mulher-virtuosa/item/:id/toggle', async (req, res) => {
  try {
    const row = await dbGet('SELECT concluido FROM tb_mulher_virtuosa WHERE id = $1', [req.params.id]);
    if (!row) return res.status(404).json({ success: false });
    const next = row.concluido ? 0 : 1;
    await dbRun('UPDATE tb_mulher_virtuosa SET concluido = $1 WHERE id = $2', [next, req.params.id]);
    res.json({ success: true, concluido: next });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.delete('/api/v1/mulher-virtuosa/item/:id', async (req, res) => {
  try {
    await dbRun('DELETE FROM tb_mulher_virtuosa WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

// ── BIBLIOTECA DO PREGADOR (ESBOÇOS PERSONALIZADOS NO TURSO) ─────────
app.get('/api/v1/pregador/esbocos', async (req, res) => {
  try {
    const contact = String(req.query.contact || 'convidado@1convite.com.br').trim().toLowerCase();
    const rows = await dbAll(
      'SELECT * FROM tb_pregador_esbocos WHERE LOWER(user_contact) = $1 ORDER BY created_at DESC LIMIT 50',
      [contact]
    );
    const parsed = (rows || []).map((r) => {
      let points = [];
      try { points = r.pontos_json ? JSON.parse(r.pontos_json) : []; } catch { points = []; }
      return {
        id: r.id,
        title: r.titulo,
        theme: r.tema || 'Meus Esboços',
        verse: r.versiculo || '',
        intro: r.introducao || '',
        points,
        illustration: r.ilustracao || '',
        conclusion: r.conclusao || '',
        isCustom: true,
      };
    });
    res.json({ success: true, esbocos: parsed });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao carregar esboços.' });
  }
});

app.post('/api/v1/pregador/esbocos', async (req, res) => {
  try {
    const { contact = 'convidado@1convite.com.br', title, theme = 'Meus Esboços', verse = '', intro = '', points = [], illustration = '', conclusion = '' } = req.body || {};
    if (!title) return res.status(400).json({ success: false, message: 'Título do sermão é obrigatório.' });
    const id = `preg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO tb_pregador_esbocos (id, user_contact, titulo, tema, versiculo, introducao, pontos_json, ilustracao, conclusao, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [id, String(contact).trim().toLowerCase(), title, theme, verse, intro, JSON.stringify(points || []), illustration, conclusion, nowIso]
    );
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao salvar esboço no Turso.' });
  }
});

app.delete('/api/v1/pregador/esbocos/:id', async (req, res) => {
  try {
    await dbRun('DELETE FROM tb_pregador_esbocos WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.post('/api/v1/leads', async (req, res) => {
  try {
    const { phone, nome, email, origem, pagina } = req.body;
    await dbRun(
      'INSERT INTO tb_leads (telefone, nome, email, origem, pagina) VALUES ($1, $2, $3, $4, $5)',
      [phone || null, nome || null, email || null, origem || null, pagina || null]
    );
    if (email && String(email).includes('@')) {
      sendLeadWelcomeEmail({ to: email, name: nome }).catch((e) =>
        console.warn('[RESEND LEAD]:', e.message)
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── MODEL CONTEXT PROTOCOL (MCP v2024-11-05) & RAG ──────────────────
app.get('/api/v1/mcp/tools', (req, res) => {
  res.json(mcpServer.listTools());
});

app.post('/api/v1/mcp/execute', async (req, res) => {
  const { tool, arguments: args } = req.body || {};
  if (!tool) {
    return res.status(400).json({ status: 'error', error: 'Campo "tool" é obrigatório no payload' });
  }
  const result = await mcpServer.executeTool(tool, args || {});
  res.json(result);
});

app.get('/api/v1/rag/search', async (req, res) => {
  const { q, top_k } = req.query;
  if (!q) {
    return res.status(400).json({ error: 'Parâmetro "q" é obrigatório para busca RAG' });
  }
  const result = ragService.getHybridContext(q, parseInt(top_k) || 5);
  res.json(result);
});

// Health check
app.get('/api/v1/health', async (req, res) => {
  try {
    const r = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', db: 'connected', blogMounted, time: r.rows[0].now });
  } catch (err) {
    res.json({ status: 'ok', db: 'disconnected', blogMounted, warning: 'DB check failed' });
  }
});

// Servir arquivos estáticos do React em produção se compilado localmente
const distPath = join(__dirname, '../../frontend/dist');
const indexPath = join(distPath, 'index.html');
if (existsSync(indexPath)) {
  app.use(express.static(distPath));
  app.get(/.*/, (req, res) => {
    res.sendFile(indexPath);
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      status: 'online',
      service: '1Convite Backend API',
      database: 'Turso LibSQL Cloud',
      health: '/api/v1/health'
    });
  });
}

// Inicia o Servidor — cria tabelas, depois popula dados
async function startServer() {
  await ensureTables();
  await seedData().catch(err => console.error('[Seed] Erro:', err.message));
  loadBibleToMemory().catch(err => console.error('[Memory Bible] Erro:', err.message));
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}
startServer();

process.on('SIGTERM', async () => {
  await pool.end();
  process.exit(0);
});
process.on('SIGINT', async () => {
  await pool.end();
  process.exit(0);
});
