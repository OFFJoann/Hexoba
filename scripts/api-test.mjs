/**
 * Prueba de extremo a extremo del servidor del panel.
 * Levanta el API con directorios temporales, valida login, sesión, contenido,
 * imágenes y el fallback SPA, y limpia todo al terminar.
 * Uso: npm run test:api  (requiere npm run build previo)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMP = fs.mkdtempSync(path.join(os.tmpdir(), 'hexoba-api-test-'));
const DATA_DIR = path.join(TEMP, 'data');
const UPLOADS_DIR = path.join(TEMP, 'uploads');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'data', 'seed.json'), path.join(DATA_DIR, 'seed.json'));

const PORT = 3100 + Math.floor(Math.random() * 800);
const BASE = `http://127.0.0.1:${PORT}`;

const server = spawn(process.execPath, [path.join(ROOT, 'server', 'index.mjs')], {
  cwd: ROOT,
  env: {
    ...process.env,
    PORT: String(PORT),
    HEX_DATA_DIR: DATA_DIR,
    HEX_UPLOADS_DIR: UPLOADS_DIR,
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD: 'Cambiar123!',
    SESSION_SECRET: 'test-secret-solo-para-pruebas',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});

let serverLog = '';
server.stdout.on('data', (chunk) => { serverLog += String(chunk); });
server.stderr.on('data', (chunk) => { serverLog += String(chunk); });

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sleep = async () => {
  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch(`${BASE}/api/health`);
      if (response.ok) return;
    } catch {
      // todavía arrancando
    }
    await wait(200);
  }
  throw new Error(`El servidor no arrancó:\n${serverLog}`);
};

let failures = 0;
const check = (label, condition, detail = '') => {
  if (condition) {
    console.log(`OK    ${label}`);
  } else {
    failures += 1;
    console.log(`FALLA ${label}${detail ? ` -> ${detail}` : ''}`);
  }
};

try {
  await sleep();

  const health = await (await fetch(`${BASE}/api/health`)).json();
  check('health del API', health.ok === true);

  const contentResponse = await fetch(`${BASE}/api/content`);
  const content = await contentResponse.json();
  check('GET /api/content público', contentResponse.ok && content.site.name === 'Hexoba' && content.products.length === 10);

  const denied = await fetch(`${BASE}/api/content`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(content),
  });
  check('PUT /api/content sin sesión devuelve 401', denied.status === 401, `status ${denied.status}`);

  const badLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'incorrecta' }),
  });
  check('login con contraseña incorrecta devuelve 401', badLogin.status === 401, `status ${badLogin.status}`);

  const login = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Cambiar123!' }),
  });
  const cookie = login.headers.get('set-cookie')?.split(';')[0] ?? '';
  check('login correcto devuelve cookie HttpOnly', login.ok && cookie.startsWith('hexoba_session=') && /HttpOnly/i.test(login.headers.get('set-cookie') ?? ''));

  const me = await (await fetch(`${BASE}/api/auth/me`, { headers: { Cookie: cookie } })).json();
  check('GET /api/auth/me autenticado', me.authenticated === true && me.username === 'admin' && me.defaultPassword === true);

  const modified = { ...content, site: { ...content.site, name: 'Hexoba QA' } };
  const saved = await fetch(`${BASE}/api/content`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(modified),
  });
  const savedBody = await saved.json();
  check('PUT /api/content con sesión guarda y aumenta revisión', saved.ok && savedBody.revision === 1, JSON.stringify(savedBody));

  const reloaded = await (await fetch(`${BASE}/api/content`)).json();
  check('el contenido guardado persiste', reloaded.site.name === 'Hexoba QA');

  const mediaList = await (await fetch(`${BASE}/api/media`, { headers: { Cookie: cookie } })).json();
  check('GET /api/media vacío', Array.isArray(mediaList.files) && mediaList.files.length === 0);

  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>';
  const upload = await fetch(`${BASE}/api/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ fileName: 'prueba qa.svg', dataBase64: Buffer.from(svg).toString('base64') }),
  });
  const uploadBody = await upload.json();
  check('POST /api/media sube imagen', upload.ok && uploadBody.url === '/images/uploads/prueba-qa.svg', JSON.stringify(uploadBody));
  check('el archivo se escribió en disco', fs.existsSync(path.join(UPLOADS_DIR, 'prueba-qa.svg')));

  const removed = await fetch(`${BASE}/api/media/prueba-qa.svg`, { method: 'DELETE', headers: { Cookie: cookie } });
  check('DELETE /api/media elimina imagen', removed.ok && !fs.existsSync(path.join(UPLOADS_DIR, 'prueba-qa.svg')));

  const adminPage = await fetch(`${BASE}/admin/login`);
  const adminHtml = await adminPage.text();
  check('SPA fallback sirve /admin/login', adminPage.ok && adminHtml.includes('<div id="root">'));

  const asset = await fetch(`${BASE}/images/hero/hero-destacada.svg`);
  check('imagen estática servida', asset.ok && asset.headers.get('content-type')?.includes('image/svg+xml'));

  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  check('sitemap dinámico incluye módulos publicados', sitemap.includes('/productos/hexoba-core') && sitemap.includes('/categoria/gestion') && !sitemap.includes('hexoba-onboarding'));

  const logout = await fetch(`${BASE}/api/auth/logout`, { method: 'POST', headers: { Cookie: cookie } });
  const logoutCookie = logout.headers.get('set-cookie') ?? '';
  const afterLogout = await (await fetch(`${BASE}/api/auth/me`, { headers: { Cookie: logoutCookie } })).json();
  check('logout invalida la sesión', afterLogout.authenticated === false);
} catch (error) {
  failures += 1;
  console.log(`FALLA inesperada -> ${error instanceof Error ? error.message : String(error)}`);
  if (serverLog) console.log(serverLog);
} finally {
  server.kill('SIGTERM');
  await wait(150);
  fs.rmSync(TEMP, { recursive: true, force: true });
}

console.log(failures === 0 ? '\nTODO OK (API)' : `\n${failures} comprobaciones fallidas (API)`);
process.exit(failures === 0 ? 0 : 1);
