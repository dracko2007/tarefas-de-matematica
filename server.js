#!/usr/bin/env node
/**
 * Backend + servidor estático para "Tarefas de Matemática" (Estudos Shougakkou)
 *
 * Um único processo Node cobre tudo:
 *   - porta 8931: serve o app (allowlist de arquivos) + API na mesma origem
 *   - porta 9000: API (compatibilidade com API_BASE já embutido no bundle)
 *
 * Persistência: SQLite3 em data/app.db (performance + ACID compliance)
 * Fallback: JSON files para compatibilidade (legado)
 *
 * Regras de segurança adotadas:
 *   - o servidor estático NUNCA sai da allowlist, logo .env, src/, data/ e as
 *     páginas de manutenção não são acessíveis por HTTP;
 *   - ids de aluno são validados contra /^[a-zA-Z0-9_-]{1,64}$/ antes de virar
 *     caminho de arquivo (impede path traversal);
 *   - CORS restrito às origens locais do próprio app;
 *   - proxies de IA/TTS têm rate limit e o texto do cliente é sanitizado.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');

// Tentar carregar SQLite3 (se instalado)
let appDB = null;
try {
  appDB = require('./db');
} catch (e) {
  console.warn('⚠️  SQLite3 não disponível, usando fallback JSON');
}

// Carrega .env (se existir) sem dependências externas — permite manter a chave
// fora do código-fonte e não precisar passá-la manualmente toda vez.
function loadDotEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
loadDotEnv();

// Chave da API Gemini: SEMPRE via variável de ambiente/.env, nunca no código-fonte
// nem enviada ao navegador. Defina em um arquivo .env: GEMINI_API_KEY=xxxx
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = 'gemini-3.6-flash';

const DB_DIR = path.join(__dirname, 'data');
const STUDENTS_FILE = path.join(DB_DIR, 'students.json');
const PROGRESS_DIR = path.join(DB_DIR, 'progress');
const TTS_CACHE_DIR = path.join(DB_DIR, 'tts');

const API_PORT = Number(process.env.PORT || 9000);
const WEB_PORT = Number(process.env.WEB_PORT || 8931);

const MAX_BODY = 4 * 1024 * 1024; // 4MB: progresso de anos de estudo cabe folgado
const ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

for (const dir of [DB_DIR, PROGRESS_DIR, TTS_CACHE_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

console.log(`📂 Data directory: ${DB_DIR}`);

// ============================================================================
// LIMPEZA AUTOMÁTICA DE CACHE TTS
// ============================================================================

const TTS_CACHE_MAX_AGE_DAYS = 30; // arquivos com >30 dias são deletados
const TTS_CLEANUP_INTERVAL_MS = 3600000; // roda a cada 1 hora

function cleanupTtsCache() {
  if (!fs.existsSync(TTS_CACHE_DIR)) return;
  const now = Date.now();
  const maxAgeMs = TTS_CACHE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  let deleted = 0, errors = 0;

  try {
    const files = fs.readdirSync(TTS_CACHE_DIR);
    for (const file of files) {
      const path = `${TTS_CACHE_DIR}/${file}`;
      try {
        const stat = fs.statSync(path);
        if (now - stat.mtimeMs > maxAgeMs) {
          fs.unlinkSync(path);
          deleted++;
        }
      } catch (e) {
        errors++;
      }
    }
    if (deleted > 0 || errors > 0) {
      console.log(`🧹 TTS Cache: ${deleted} deletados, ${errors} erros`);
    }
  } catch (e) {
    console.error('❌ Erro ao limpar TTS cache:', e.message);
  }
}

// Executa limpeza ao iniciar
cleanupTtsCache();
// Agenda limpeza periódica
setInterval(cleanupTtsCache, TTS_CLEANUP_INTERVAL_MS);

// ============================================================================
// HELPERS
// ============================================================================

// Sistema de Mutex para evitar race conditions em múltiplas escritas simultâneas
const fileLocks = new Map(); // filePath → fila de callbacks
const fileLocksActive = new Set(); // filePath → lock ativo

function acquireLock(file) {
  if (fileLocksActive.has(file)) return false;
  fileLocksActive.add(file);
  return true;
}

function releaseLock(file) {
  fileLocksActive.delete(file);
}

async function withFileLock(file, callback) {
  while (!acquireLock(file)) {
    await new Promise(resolve => setTimeout(resolve, 10)); // retry com backoff
  }
  try {
    return await callback();
  } finally {
    releaseLock(file);
  }
}

/** Grava sem risco de truncar o arquivo bom: escreve .tmp, guarda .bak, renomeia. */
function atomicWriteJson(file, data, pretty) {
  const tmp = `${file}.tmp`;
  const payload = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  fs.writeFileSync(tmp, payload, 'utf8');
  if (fs.existsSync(file)) {
    try { fs.copyFileSync(file, `${file}.bak`); } catch (e) { /* backup é best-effort */ }
  }
  fs.renameSync(tmp, file); // rename no mesmo filesystem é atômico
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

/** Lê o body como UTF-8 respeitando fronteiras multibyte e com teto de tamanho. */
function readBody(req, res, cb) {
  let body = '';
  let tooBig = false;
  req.setEncoding('utf8'); // usa StringDecoder: não parte 国語 nem "Mãe" ao meio
  req.on('data', (chunk) => {
    if (tooBig) return;
    body += chunk;
    if (body.length > MAX_BODY) {
      tooBig = true;
      sendJson(res, 413, { error: 'Body acima do limite de 4MB' });
      req.destroy();
    }
  });
  req.on('end', () => { if (!tooBig) cb(body); });
  req.on('error', () => { if (!tooBig) { tooBig = true; try { sendJson(res, 400, { error: 'Erro de leitura' }); } catch (e) {} } });
}

/** Rate limit em memória por chave, janela deslizante. */
const rateHits = new Map();
function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const hits = (rateHits.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) { rateHits.set(key, hits); return false; }
  hits.push(now);
  rateHits.set(key, hits);
  return true;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateHits) {
    const alive = v.filter((t) => now - t < 3600_000);
    if (alive.length) rateHits.set(k, alive); else rateHits.delete(k);
  }
}, 600_000).unref();

// ============================================================================
// PERSISTÊNCIA (arquivos JSON, escrita atômica)
// ============================================================================

const DEFAULT_STUDENTS = {
  profiles: [
    { id: 'naoto', name: 'Naoto', color: '#e64980', age: 8 },
    { id: 'eliza', name: 'Eliza', color: '#f59f00', age: 7 },
    { id: 'admin', name: 'Pai&Mãe', admin: true, color: '#1971c2' },
  ],
  activeId: 'naoto',
  goals: { naoto: 150, eliza: 150 },
  autoGoals: { naoto: true, eliza: true },
};

/** @returns {{ registry: object, fromDisk: boolean, corrupt: boolean }} */
function readStudents() {
  try {
    if (fs.existsSync(STUDENTS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STUDENTS_FILE, 'utf8'));
      if (parsed && Array.isArray(parsed.profiles)) return { registry: parsed, fromDisk: true, corrupt: false };
      console.error('❌ students.json sem campo profiles válido');
      return { registry: structuredClone(DEFAULT_STUDENTS), fromDisk: false, corrupt: true };
    }
  } catch (e) {
    console.error('❌ Erro ao ler students.json:', e.message);
    return { registry: structuredClone(DEFAULT_STUDENTS), fromDisk: false, corrupt: true };
  }
  return { registry: structuredClone(DEFAULT_STUDENTS), fromDisk: false, corrupt: false };
}

function profileCount() {
  const { registry } = readStudents();
  return Array.isArray(registry.profiles) ? registry.profiles.length : 0;
}

function saveStudents(data) {
  const file_key = STUDENTS_FILE;

  // Inicializa fila se não existir
  if (!fileLocks.has(file_key)) {
    fileLocks.set(file_key, { queue: [], writing: false });
  }

  const lock = fileLocks.get(file_key);
  lock.queue.push({ data });

  // Processa fila se não estiver escrevendo
  if (!lock.writing) {
    processStudentsQueue(file_key);
  }
}

function processStudentsQueue(file_key) {
  const lock = fileLocks.get(file_key);
  if (!lock || lock.queue.length === 0) {
    lock.writing = false;
    return;
  }

  lock.writing = true;
  const { data } = lock.queue.shift();

  try {
    atomicWriteJson(file_key, data, true);
    console.log('✅ Perfis salvos:', data.profiles.length);
  } catch (e) {
    console.error(`❌ Erro ao salvar perfis:`, e.message);
  }

  // Processa próximo na fila
  setImmediate(() => processStudentsQueue(file_key));
}

function defaultProgress() {
  return {
    xp: 0, stars: {}, bestTime: {}, mastery: {},
    day: {
      key: new Date().toISOString().split('T')[0],
      xpToday: 0, frozen: false, blockedPhone: false,
      errorsToday: 0, minutesToday: 0, goalMet: false, ytLeft: 0,
    },
    history: {}, historyStats: {}, log: [], srs: {},
  };
}

const PROGRESS_KEYS = ['xp', 'stars', 'bestTime', 'mastery', 'day', 'history', 'historyStats', 'log', 'srs'];

/** @returns {{ progress: object, existed: boolean, corrupt: boolean }} */
function readProgress(studentId) {
  const file = path.join(PROGRESS_DIR, `${studentId}.json`);
  try {
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { progress: parsed, existed: true, corrupt: false };
      }
      return { progress: defaultProgress(), existed: true, corrupt: true };
    }
  } catch (e) {
    console.error(`❌ Progresso de ${studentId} ilegível:`, e.message);
    return { progress: defaultProgress(), existed: true, corrupt: true };
  }
  return { progress: defaultProgress(), existed: false, corrupt: false };
}

function saveProgress(studentId, data) {
  const file = path.join(PROGRESS_DIR, `${studentId}.json`);
  const file_key = file;

  // Inicializa fila se não existir
  if (!fileLocks.has(file_key)) {
    fileLocks.set(file_key, { queue: [], writing: false });
  }

  const lock = fileLocks.get(file_key);
  lock.queue.push({ data });

  // Processa fila se não estiver escrevendo
  if (!lock.writing) {
    processProgressQueue(file_key);
  }
}

function processProgressQueue(file_key) {
  const lock = fileLocks.get(file_key);
  if (!lock || lock.queue.length === 0) {
    lock.writing = false;
    return;
  }

  lock.writing = true;
  const { data } = lock.queue.shift();

  try {
    atomicWriteJson(file_key, data, false);
    const studentId = path.basename(file_key, '.json');
    console.log(`✅ Progresso de ${studentId} salvo (xp=${data.xp ?? '?'})`);
  } catch (e) {
    console.error(`❌ Erro ao salvar progresso:`, e.message);
  }

  // Processa próximo na fila
  setImmediate(() => processProgressQueue(file_key));
}

/** Um documento de progresso plausível precisa parecer progresso, não `{}`. */
function validateProgress(doc) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return 'progresso deve ser um objeto';
  if (!PROGRESS_KEYS.some((k) => k in doc)) return 'progresso sem nenhum campo conhecido (xp, stars, srs, ...)';
  if ('xp' in doc && (typeof doc.xp !== 'number' || !Number.isFinite(doc.xp) || doc.xp < 0)) return 'xp inválido';
  return null;
}

/** Detecta sobrescrita que apagaria estudo real (bug de cliente, aba zumbi). */
function looksLikeWipe(oldDoc, newDoc) {
  const oldXp = Number(oldDoc?.xp) || 0;
  const oldLog = Array.isArray(oldDoc?.log) ? oldDoc.log.length : 0;
  const newXp = Number(newDoc?.xp) || 0;
  const newLog = Array.isArray(newDoc?.log) ? newDoc.log.length : 0;
  const oldStars = Object.keys(oldDoc?.stars || {}).length;
  const newStars = Object.keys(newDoc?.stars || {}).length;
  if (oldXp === 0 && oldLog === 0 && oldStars === 0) return false; // nada a perder
  return newXp < oldXp && newLog < oldLog && newStars < oldStars;
}

// ============================================================================
// SERVIDOR ESTÁTICO (allowlist — nada fora desta lista é acessível)
// ============================================================================

const STATIC_FILES = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/sw.js', ['sw.js', 'text/javascript; charset=utf-8']],
  ['/manifest.json', ['manifest.json', 'application/manifest+json; charset=utf-8']],
  ['/icon.svg', ['icon.svg', 'image/svg+xml']],
  ['/icon-192.png', ['icon-192.png', 'image/png']],
  ['/icon-512.png', ['icon-512.png', 'image/png']],
  ['/favicon.ico', ['icon.svg', 'image/svg+xml']],
]);

function serveStatic(req, res, pathname) {
  const entry = STATIC_FILES.get(pathname);
  if (!entry) return false;
  const [name, mime] = entry;
  const file = path.join(__dirname, name);
  if (!fs.existsSync(file)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Arquivo não encontrado');
    return true;
  }
  const stat = fs.statSync(file);
  const etag = `"${stat.size}-${stat.mtimeMs}"`;
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, { ETag: etag });
    res.end();
    return true;
  }
  // Sempre revalida: o app precisa poder atualizar sem o usuário limpar cache.
  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': stat.size,
    'Cache-Control': 'no-cache',
    ETag: etag,
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') { res.end(); return true; }
  fs.createReadStream(file).pipe(res);
  return true;
}

// ============================================================================
// API
// ============================================================================

const ALLOWED_ORIGINS = new Set([
  `http://127.0.0.1:${WEB_PORT}`, `http://localhost:${WEB_PORT}`,
  `http://127.0.0.1:${API_PORT}`, `http://localhost:${API_PORT}`,
]);

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Allow-Reset');
}

/** Bloqueia escrita vinda de página de terceiros (o navegador sempre manda Origin em POST cross-site). */
function originAllowedForWrite(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // curl/scripts locais do próprio usuário
  return ALLOWED_ORIGINS.has(origin);
}

function handleRequest(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  const ip = req.socket.remoteAddress || 'local';

  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // ---- estático (só na allowlist) --------------------------------------
  if ((req.method === 'GET' || req.method === 'HEAD') && !pathname.startsWith('/api/')) {
    if (serveStatic(req, res, pathname)) return;
    if (pathname === '/status') return sendStatusPage(res);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
    return;
  }

  // ---- health ----------------------------------------------------------
  if (pathname === '/api/health') {
    if (req.method === 'HEAD') { res.writeHead(200); res.end(); return; }
    return sendJson(res, 200, { ok: true, profiles: profileCount(), uptime: Math.round(process.uptime()) });
  }

  // ---- perfis ----------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/students') {
    const { registry, fromDisk, corrupt } = readStudents();
    if (corrupt) return sendJson(res, 500, { error: 'students.json corrompido — restaure students.json.bak' });
    if (!fromDisk) return sendJson(res, 404, { error: 'Nenhum perfil salvo no servidor ainda' });
    return sendJson(res, 200, registry);
  }

  if (req.method === 'POST' && pathname === '/api/students') {
    if (!originAllowedForWrite(req)) return sendJson(res, 403, { error: 'Origem não autorizada' });
    return readBody(req, res, (body) => {
      let registry;
      try { registry = JSON.parse(body); } catch (e) { return sendJson(res, 400, { error: 'JSON inválido' }); }
      if (!registry || !Array.isArray(registry.profiles) || registry.profiles.length === 0) {
        return sendJson(res, 400, { error: 'Registro precisa de profiles[] não vazio' });
      }
      if (!registry.profiles.every((p) => p && typeof p.id === 'string' && ID_RE.test(p.id) && typeof p.name === 'string')) {
        return sendJson(res, 400, { error: 'Cada perfil precisa de id alfanumérico e name' });
      }
      try {
        saveStudents(registry);
        sendJson(res, 200, { ok: true, message: 'Perfis salvos' });
      } catch (e) {
        console.error('❌ Falha ao gravar students.json:', e.message);
        sendJson(res, 500, { error: `Falha ao gravar: ${e.message}` });
      }
    });
  }

  // ---- progresso -------------------------------------------------------
  if (pathname.startsWith('/api/progress/')) {
    const studentId = decodeURIComponent(pathname.slice('/api/progress/'.length));
    if (!ID_RE.test(studentId)) {
      return sendJson(res, 400, { error: 'id de aluno inválido (use letras, números, - ou _)' });
    }

    if (req.method === 'GET') {
      const { progress, existed, corrupt } = readProgress(studentId);
      if (corrupt) return sendJson(res, 500, { error: 'progresso corrompido no servidor', recover: `${studentId}.json.bak` });
      if (!existed) return sendJson(res, 404, { error: 'sem progresso salvo para este aluno' });
      return sendJson(res, 200, progress);
    }

    if (req.method === 'POST') {
      if (!originAllowedForWrite(req)) return sendJson(res, 403, { error: 'Origem não autorizada' });
      return readBody(req, res, (body) => {
        let incoming;
        try { incoming = JSON.parse(body); } catch (e) { return sendJson(res, 400, { error: 'JSON inválido' }); }
        const invalid = validateProgress(incoming);
        if (invalid) return sendJson(res, 400, { error: invalid });

        const { progress: current, existed, corrupt } = readProgress(studentId);
        const allowReset = req.headers['x-allow-reset'] === '1';

        if (existed && !corrupt && !allowReset) {
          const curUpdated = Number(current.updatedAt) || 0;
          const newUpdated = Number(incoming.updatedAt) || 0;
          if (curUpdated && newUpdated && newUpdated < curUpdated) {
            return sendJson(res, 409, { error: 'versão mais antiga que a do servidor', serverUpdatedAt: curUpdated });
          }
          if (looksLikeWipe(current, incoming)) {
            console.warn(`⚠️  Recusado wipe de ${studentId} (xp ${current.xp} → ${incoming.xp})`);
            return sendJson(res, 409, {
              error: 'gravação recusada: apagaria progresso existente. Reenvie com o header X-Allow-Reset: 1 se for intencional.',
              serverXp: current.xp,
            });
          }
        }
        try {
          saveProgress(studentId, incoming);
          sendJson(res, 200, { ok: true, message: `Progresso de ${studentId} salvo` });
        } catch (e) {
          console.error(`❌ Falha ao gravar progresso de ${studentId}:`, e.message);
          sendJson(res, 500, { error: `Falha ao gravar: ${e.message}` });
        }
      });
    }
  }

  // ---- proxy de IA (tutor de inglês) -----------------------------------
  if (req.method === 'POST' && pathname === '/api/chat') {
    if (!originAllowedForWrite(req)) return sendJson(res, 403, { error: 'Origem não autorizada' });
    if (!rateLimit(`chat:${ip}`, 20, 60_000) || !rateLimit(`chat-day:${ip}`, 400, 86_400_000)) {
      return sendJson(res, 429, { error: 'Muitas mensagens em pouco tempo. Espere um pouquinho.' });
    }
    return readBody(req, res, async (body) => {
      try {
        if (!GEMINI_API_KEY) {
          return sendJson(res, 503, { error: 'GEMINI_API_KEY não configurada no servidor.' });
        }
        let parsed;
        try { parsed = JSON.parse(body); } catch (e) { return sendJson(res, 400, { error: 'JSON inválido' }); }
        // Sanitiza o que vai para dentro do system prompt: sem quebra de linha,
        // sem aspas, tamanho limitado — impede reescrita das regras do tutor.
        const topic = String(parsed.topic || 'free talk').replace(/["'`\n\r{}]/g, ' ').slice(0, 60).trim() || 'free talk';
        const message = String(parsed.message || '').slice(0, 1000);
        if (!message.trim()) return sendJson(res, 400, { error: 'mensagem vazia' });
        const history = (Array.isArray(parsed.history) ? parsed.history : []).slice(-12);

        const systemPrompt = `You are a friendly English conversation partner for a Brazilian elementary-school child who is learning English. The child chose to talk about: "${topic}". Reply ALWAYS in English first, using short, simple, warm sentences (max 2-3 sentences) suitable for a child. After your English reply, add a new line starting exactly with "PT:" followed by a short Portuguese translation of what you said. The child may answer in Portuguese, broken English, or perfect English — that's completely fine, keep the conversation flowing naturally about their chosen topic (sports, movies, actors, games, whatever they bring up), asking curious follow-up questions. Never lecture about grammar unless asked. Be warm, curious, and age-appropriate. Never discuss violence, romance, politics or anything not suitable for a child; if the child brings it up, gently change the subject to something fun.`;
        const contents = [
          ...history.map((h) => ({ role: h.role === 'bot' ? 'model' : 'user', parts: [{ text: String(h.text || '').slice(0, 1000) }] })),
          { role: 'user', parts: [{ text: message }] },
        ];
        const payload = JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { maxOutputTokens: 300, temperature: 0.9 },
          safetySettings: [
            'HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH',
            'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT',
          ].map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })),
        });
        const apiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
        const data = await apiRes.json();
        if (!apiRes.ok) {
          console.error('Erro Gemini:', data?.error?.message || apiRes.status);
          return sendJson(res, 502, { error: data?.error?.message || 'Erro ao consultar a IA.' });
        }
        const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? '';
        const ptIdx = raw.indexOf('PT:');
        const en = (ptIdx >= 0 ? raw.slice(0, ptIdx) : raw).trim();
        const pt = (ptIdx >= 0 ? raw.slice(ptIdx + 3) : '').trim();
        sendJson(res, 200, { en, pt });
      } catch (e) {
        console.error('Erro /api/chat:', e);
        sendJson(res, 500, { error: e.message });
      }
    });
  }

  // ---- proxy de voz (TTS) com cache em disco ---------------------------
  if (req.method === 'GET' && pathname === '/api/tts') {
    if (!rateLimit(`tts:${ip}`, 120, 60_000)) {
      return sendJson(res, 429, { error: 'Muitos pedidos de voz. Espere um instante.' });
    }
    (async () => {
      try {
        const text = String(query.text || '').slice(0, 1500).trim();
        const lang = String(query.lang || 'en-US').split('-')[0].replace(/[^a-zA-Z]/g, '') || 'en';
        if (!text) return sendJson(res, 400, { error: 'text vazio' });

        // Cache: a criança reouve a mesma palavra muitas vezes; sem isso são
        // segundos de espera e nenhum áudio quando a internet cai.
        const key = crypto.createHash('sha1').update(`${lang}|${text}`).digest('hex');
        const cacheFile = path.join(TTS_CACHE_DIR, `${key}.mp3`);
        const audioHeaders = {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': 'public, max-age=31536000, immutable',
        };
        if (fs.existsSync(cacheFile)) {
          const stat = fs.statSync(cacheFile);
          res.writeHead(200, { ...audioHeaders, 'Content-Length': stat.size, 'X-Cache': 'HIT' });
          fs.createReadStream(cacheFile).pipe(res);
          return;
        }

        // A API não-oficial do Google Translate limita ~200 caracteres por chamada;
        // quebramos em pedaços por frase/espaço e concatenamos os MP3s resultantes.
        const chunks = [];
        let rest = text;
        while (rest.length) {
          if (rest.length <= 200) { chunks.push(rest); break; }
          let cut = rest.lastIndexOf(' ', 200);
          if (cut <= 0) cut = 200;
          chunks.push(rest.slice(0, cut));
          rest = rest.slice(cut).trim();
        }
        const buffers = [];
        for (const chunk of chunks) {
          const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${encodeURIComponent(lang)}&client=tw-ob`;
          const r = await fetch(ttsUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } });
          if (!r.ok) throw new Error(`translate_tts respondeu ${r.status}`);
          buffers.push(Buffer.from(await r.arrayBuffer()));
        }
        const audio = Buffer.concat(buffers);
        try { atomicWriteBuffer(cacheFile, audio); } catch (e) { /* cache é best-effort */ }
        res.writeHead(200, { ...audioHeaders, 'Content-Length': audio.length, 'X-Cache': 'MISS' });
        res.end(audio);
      } catch (e) {
        console.error('Erro /api/tts:', e.message);
        sendJson(res, 502, { error: e.message });
      }
    })();
    return;
  }

  // ---- IA Tutor ---------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/tutor') {
    if (!originAllowedForWrite(req)) return sendJson(res, 403, { error: 'Origem não autorizada' });
    return readBody(req, res, async (body) => {
      try {
        if (!GEMINI_API_KEY) {
          return sendJson(res, 503, { error: 'GEMINI_API_KEY não configurada' });
        }
        let parsed;
        try { parsed = JSON.parse(body); } catch (e) { return sendJson(res, 400, { error: 'JSON inválido' }); }
        const prompt = String(parsed.prompt || '').slice(0, 2000);
        const studentName = String(parsed.studentName || 'Aluno').slice(0, 100);
        if (!prompt.trim()) return sendJson(res, 400, { error: 'prompt vazio' });

        const payload = JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: `Você é um tutor personalizado para ${studentName}. Seja encorajador, conciso e adaptado ao estilo de aprendizado do aluno.` }] },
          generationConfig: { maxOutputTokens: 500, temperature: 0.8 },
        });

        const apiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });

        const data = await apiRes.json();
        if (!apiRes.ok) {
          console.error('Erro Gemini (tutor):', data?.error?.message || apiRes.status);
          return sendJson(res, 502, { error: data?.error?.message || 'Erro ao consultar IA' });
        }

        const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? '';
        sendJson(res, 200, { text, response: text });
      } catch (e) {
        console.error('Erro /api/tutor:', e);
        sendJson(res, 500, { error: e.message });
      }
    });
  }

  sendJson(res, 404, { error: 'Not Found' });
}

function atomicWriteBuffer(file, buf) {
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, file);
}

function sendStatusPage(res) {
  const { registry, fromDisk } = readStudents();
  const profiles = Array.isArray(registry.profiles) ? registry.profiles : [];
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Backend - Tarefas de Matemática</title>
  <style>
    body { font-family: monospace; margin: 20px; background: #f5f5f5; }
    .box { background: white; padding: 20px; border-radius: 8px; margin: 10px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    h1 { color: #667eea; }
    .ok { color: #27ae60; }
    code { background: #eee; padding: 2px 5px; border-radius: 3px; }
  </style>
</head>
<body>
  <div class="box">
    <h1>✅ Backend ativo — Tarefas de Matemática</h1>
    <p class="ok">Node.js, persistência em arquivos JSON com escrita atômica</p>
  </div>
  <div class="box">
    <h2>📊 Dados atuais</h2>
    <p><strong>Perfis:</strong> ${profiles.length}${fromDisk ? '' : ' (ainda não salvos em disco)'}</p>
    <ul>${profiles.map((p) => `<li>${escapeHtml(p.name)} (${escapeHtml(p.id)})${p.admin ? ' 👤' : ' 👧'}</li>`).join('')}</ul>
  </div>
  <div class="box">
    <h2>💾 Persistência</h2>
    <p>Pasta: <code>${escapeHtml(DB_DIR)}</code></p>
    <p>Perfis: <code>students.json</code> (+ <code>.bak</code>)</p>
    <p>Progresso: <code>progress/&lt;id&gt;.json</code> (+ <code>.bak</code>)</p>
    <p>Voz em cache: <code>tts/&lt;hash&gt;.mp3</code></p>
  </div>
</body>
</html>`;
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

// ============================================================================
// INICIALIZAR SERVIDORES
// ============================================================================

function listen(port, label) {
  const srv = http.createServer(handleRequest);
  srv.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
      console.error(`\n❌ Porta ${port} (${label}) já está em uso.`);
      console.error('   Já existe um servidor rodando. Feche-o antes (ou use a janela já aberta).');
      process.exit(1);
    }
    console.error(`❌ Erro no servidor ${label}:`, e.message);
    process.exit(1);
  });
  srv.listen(port, '127.0.0.1', () => console.log(`   ${label}: http://127.0.0.1:${port}`));
  return srv;
}

// Inicializar banco de dados antes de criar servidores
async function startServers() {
  if (appDB) {
    try {
      await appDB.init();
      console.log('✅ Banco SQLite3 inicializado');
    } catch (e) {
      console.error('❌ Erro ao inicializar SQLite3:', e.message);
      console.warn('⚠️  Continuando com fallback JSON...');
      appDB = null;
    }
  }

  console.log(`
╔════════════════════════════════════════════╗
║   🚀 Estudos Shougakkou — servidor local   ║
╚════════════════════════════════════════════╝
`);
  const webServer = listen(WEB_PORT, 'App    ');
  const apiServer = listen(API_PORT, 'API    ');
  console.log(`
👥 Perfis salvos: ${profileCount()}
💾 Dados:  ${DB_DIR}
🔌 API:    /api/health · /api/students · /api/progress/:id · /api/chat · /api/tts

Abra:  http://127.0.0.1:${WEB_PORT}/index.html
Pressione Ctrl+C para parar
`);

  // Primeira execução: cria o registro de perfis para o app ter de onde partir.
  if (!fs.existsSync(STUDENTS_FILE)) {
    console.log('📝 Criando registro inicial de perfis (Naoto + Eliza)...');
    try { saveStudents(structuredClone(DEFAULT_STUDENTS)); } catch (e) { console.error(e.message); }
  }

  // Um request ruim não pode derrubar o estudo das crianças.
  process.on('uncaughtException', (e) => console.error('⚠️  Exceção não tratada:', e));
  process.on('unhandledRejection', (e) => console.error('⚠️  Promise rejeitada:', e));

  let shuttingDown = false;
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(sig, () => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log('\n✅ Encerrando servidores...');
      webServer.close();
      apiServer.close();
      setTimeout(() => process.exit(0), 300).unref();
    });
  }
}

// Iniciar servidores
startServers().catch(err => {
  console.error('❌ Erro ao iniciar:', err.message);
  process.exit(1);
});
