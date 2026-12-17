/**
 * Servidor del panel de administración de Hexoba.
 *
 * - Sirve el build de producción (dist/) y el API /api.
 * - Persiste todo el contenido en data/content.json (JSON legible).
 * - Autenticación con usuario/contraseña + cookie de sesión firmada HMAC.
 * - Las contraseñas se guardan como hash scrypt, nunca en texto plano.
 *
 * No hay claves privadas en el frontend: este archivo corre solo en el servidor.
 */
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.resolve(process.env.HEX_DATA_DIR || path.join(ROOT, 'data'));
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const SEED_FILE = (() => {
  const candidates = [
    process.env.HEX_SEED_FILE,
    path.join(ROOT, 'seed', 'seed.json'),
    path.join(DATA_DIR, 'seed.json'),
    path.join(ROOT, 'data', 'seed.json'),
  ]
    .filter(Boolean)
    .map((p) => path.resolve(p));
  return candidates.find((p) => fs.existsSync(p)) || candidates[candidates.length - 1];
})();
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');
const UPLOADS_DIR = path.resolve(process.env.HEX_UPLOADS_DIR || path.join(ROOT, 'public', 'images', 'uploads'));
const DIST_DIR = path.join(ROOT, 'dist');
const COOKIE_NAME = 'hexoba_session';
const SESSION_DAYS = 7;

/* -------------------------------------------------------------------------- */
/*                         Variables de entorno (.env)                        */
/* -------------------------------------------------------------------------- */
function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const index = line.indexOf('=');
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}
loadDotEnv();

const PORT = Number(process.env.PORT || 3001);
const SESSION_SECRET =
  process.env.SESSION_SECRET || 'hexoba-development-secret-cambialo-en-produccion';
const ADMIN_USER = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Cambiar123!';
/** Se recalcula en cada petición: la contraseña puede cambiar sin reiniciar. */
const isDefaultPassword = () => { const auth = getAuth(); return auth.hash === hashPassword(ADMIN_PASSWORD, auth.salt).hash; };

/* -------------------------------------------------------------------------- */
/*                              Persistencia                                  */
/* -------------------------------------------------------------------------- */
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJson(file, value) {
  const temp = `${file}.tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, file);
}

if (!fs.existsSync(CONTENT_FILE)) {
  if (!fs.existsSync(SEED_FILE)) {
    throw new Error(`[hexoba] No se encontró seed.json. Define HEX_SEED_FILE o monta el archivo en /app/seed/seed.json`);
  }
  writeJson(CONTENT_FILE, readJson(SEED_FILE));
  console.log(`[hexoba] Contenido inicial copiado a ${path.relative(ROOT, CONTENT_FILE)}`);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

if (!fs.existsSync(AUTH_FILE)) {
  writeJson(AUTH_FILE, { username: ADMIN_USER, ...hashPassword(ADMIN_PASSWORD), createdAt: new Date().toISOString() });
  console.log(`[hexoba] Usuario inicial creado: ${ADMIN_USER}`);
}

function getAuth() {
  return readJson(AUTH_FILE);
}

function verifyPassword(password, auth) {
  const candidate = crypto.scryptSync(password, auth.salt, 64);
  const stored = Buffer.from(auth.hash, 'hex');
  return candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
}

/* -------------------------------------------------------------------------- */
/*                                Sesiones                                    */
/* -------------------------------------------------------------------------- */
function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${signature}`;
}

function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, signature] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function readCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return '';
}

function setSessionCookie(res, username) {
  const token = sign({ u: username, exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000 });
  const secure = process.env.COOKIE_SECURE === 'true' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 24 * 60 * 60}${secure}`,
  );
}

const loginAttempts = new Map();

function requireAuth(req, res, next) {
  const session = verify(readCookie(req, COOKIE_NAME));
  if (!session || session.u !== getAuth().username) {
    return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta acción.' });
  }
  next();
}

/* -------------------------------------------------------------------------- */
/*                                  API                                       */
/* -------------------------------------------------------------------------- */
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '24mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'hexoba-admin' }));

app.get('/api/content', (_req, res) => {
  res.json(readJson(CONTENT_FILE));
});

app.put('/api/content', requireAuth, (req, res) => {
  const body = req.body;
  if (
    !body ||
    typeof body !== 'object' ||
    !body.site ||
    typeof body.site !== 'object' ||
    !Array.isArray(body.products) ||
    !Array.isArray(body.categories) ||
    !Array.isArray(body.plans)
  ) {
    return res.status(400).json({
      error: 'Estructura de contenido no válida: se esperan site, products, categories y plans.',
    });
  }

  const current = readJson(CONTENT_FILE);
  const next = {
    site: body.site,
    products: body.products,
    categories: body.categories,
    plans: body.plans,
    updatedAt: new Date().toISOString(),
    revision: (current.revision || 0) + 1,
  };

  writeJson(CONTENT_FILE, next);
  res.json({ ok: true, updatedAt: next.updatedAt, revision: next.revision });
});

app.get('/api/auth/me', (req, res) => {
  const session = verify(readCookie(req, COOKIE_NAME));
  const auth = getAuth();
  const authenticated = Boolean(session && session.u === auth.username);
  res.json({
    authenticated,
    username: authenticated ? auth.username : null,
    defaultPassword: authenticated ? isDefaultPassword() : false,
  });
});

app.post('/api/auth/login', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const attempt = loginAttempts.get(ip);
  if (attempt && attempt.until > Date.now() && attempt.count >= 10) {
    return res.status(429).json({ error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' });
  }

  const { username, password } = req.body || {};
  const auth = getAuth();
  const ok =
    typeof username === 'string' &&
    typeof password === 'string' &&
    username === auth.username &&
    verifyPassword(password, auth);

  if (!ok) {
    const count = attempt && attempt.until > Date.now() ? attempt.count + 1 : 1;
    loginAttempts.set(ip, { count, until: Date.now() + 10 * 60 * 1000 });
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
  }

  loginAttempts.delete(ip);
  setSessionCookie(res, auth.username);
  res.json({ ok: true, username: auth.username });
});

app.post('/api/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
  res.json({ ok: true });
});

app.post('/api/auth/password', requireAuth, (req, res) => {
  const { current, next, username } = req.body || {};
  if (typeof next !== 'string' || next.length < 8) {
    return res.status(400).json({ error: 'La contraseña nueva debe tener al menos 8 caracteres.' });
  }
  const nextUsername = typeof username === 'string' && username.trim() ? username.trim() : getAuth().username;
  if (nextUsername.length < 3 || nextUsername.length > 60) {
    return res.status(400).json({ error: 'El usuario debe tener entre 3 y 60 caracteres.' });
  }
  const auth = getAuth();
  if (typeof current !== 'string' || !verifyPassword(current, auth)) {
    return res.status(401).json({ error: 'La contraseña actual no es correcta.' });
  }
  writeJson(
    AUTH_FILE,
    { ...auth, username: nextUsername, ...hashPassword(next), updatedAt: new Date().toISOString() },
  );
  setSessionCookie(res, nextUsername);
  res.json({ ok: true, username: nextUsername });
});
});

/* Gestión sencilla de imágenes subidas desde el panel ----------------------- */
function safeFileName(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^\.+/, '')
    .slice(0, 120);
}

app.get('/api/media', requireAuth, (_req, res) => {
  const files = fs
    .readdirSync(UPLOADS_DIR)
    .filter((file) => fs.statSync(path.join(UPLOADS_DIR, file)).isFile())
    .map((file) => ({
      name: file,
      url: `/images/uploads/${file}`,
      size: fs.statSync(path.join(UPLOADS_DIR, file)).size,
      modified: fs.statSync(path.join(UPLOADS_DIR, file)).mtime.toISOString(),
    }))
    .sort((a, b) => b.modified.localeCompare(a.modified));
  res.json({ files });
});

app.post('/api/media', requireAuth, (req, res) => {
  const { fileName, dataBase64 } = req.body || {};
  const name = safeFileName(fileName);
  if (!name || !/\.(webp|png|jpe?g|svg|gif|avif)$/i.test(name)) {
    return res.status(400).json({ error: 'Nombre de archivo no válido o formato no permitido.' });
  }
  if (typeof dataBase64 !== 'string' || dataBase64.length > 18 * 1024 * 1024) {
    return res.status(400).json({ error: 'Archivo demasiado grande (máximo 8 MB).' });
  }
  const buffer = Buffer.from(dataBase64.replace(/^data:[^;]+;base64,/, ''), 'base64');
  if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
    return res.status(400).json({ error: 'Archivo vacío o demasiado grande.' });
  }
  fs.writeFileSync(path.join(UPLOADS_DIR, name), buffer);
  res.json({ ok: true, url: `/images/uploads/${name}`, name });
});

app.delete('/api/media/:name', requireAuth, (req, res) => {
  const name = safeFileName(req.params.name);
  const file = path.join(UPLOADS_DIR, name);
  if (!name || !fs.existsSync(file) || !file.startsWith(UPLOADS_DIR)) {
    return res.status(404).json({ error: 'Archivo no encontrado.' });
  }
  fs.unlinkSync(file);
  res.json({ ok: true });
});

/* Sitemap generado a partir del contenido publicado -------------------------- */
function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

app.get('/sitemap.xml', (_req, res) => {
  const content = readJson(CONTENT_FILE);
  const base = String(content.site?.url || 'https://www.tudominio.com').replace(/\/$/, '');
  const paths = [
    { path: '/', priority: '1.0' },
    { path: '/productos', priority: '0.9' },
    { path: '/planes', priority: '0.8' },
    { path: '/contacto', priority: '0.6' },
    ...content.categories
      .filter((category) => category.published)
      .map((category) => ({ path: `/categoria/${category.slug}`, priority: '0.7' })),
    ...content.products
      .filter((product) => product.published)
      .map((product) => ({ path: `/productos/${product.slug}`, priority: '0.7' })),
  ];
  const urls = paths
    .map(
      ({ path: route, priority }) =>
        `  <url><loc>${escapeXml(base + route)}</loc><priority>${priority}</priority></url>`,
    )
    .join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
});

/* Static + fallback SPA ----------------------------------------------------- */
// Sirve imágenes subidas desde el directorio configurable (persistente en Docker).
app.use('/images/uploads', express.static(UPLOADS_DIR));

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res
      .status(200)
      .type('html')
      .send(
        '<h1>Hexoba API</h1><p>El build de la web aún no existe. Ejecuta <code>npm run build</code> o usa <code>npm run dev</code>.</p>',
      );
  });
}

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint no encontrado.' }));

app.use((error, _req, res, _next) => {
  console.error('[hexoba] Error del servidor:', error);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`[hexoba] Panel y API listos en http://localhost:${PORT}`);
  console.log(`[hexoba] Contenido: ${path.relative(ROOT, CONTENT_FILE)}`);
  if (isDefaultPassword()) {
    console.warn('[hexoba] AVISO: estás usando la contraseña por defecto. Cámbiala en /admin → Seguridad.');
  }
  if (SESSION_SECRET.startsWith('hexoba-development')) {
    console.warn('[hexoba] AVISO: define SESSION_SECRET en .env antes de publicar.');
  }
});
