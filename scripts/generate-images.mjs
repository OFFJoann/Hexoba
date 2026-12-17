/**
 * Genera las imágenes SVG de muestra del catálogo de software.
 * Uso: node scripts/generate-images.mjs
 * Las imágenes se pueden reemplazar desde /admin → Imágenes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMAGES = path.join(ROOT, 'public', 'images');

const write = (relative, content) => {
  const target = path.join(IMAGES, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content.trim() + '\n', 'utf8');
};

const esc = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function chrome(x, y, w, h, accent, dark = false) {
  const bg = dark ? '#111a2e' : '#ffffff';
  const line = dark ? '#26324a' : '#e6eaf1';
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${bg}" stroke="${line}" stroke-width="2"/>
    <path d="M${x} ${y + 46}h${w}" stroke="${line}" stroke-width="2"/>
    <circle cx="${x + 28}" cy="${y + 24}" r="6" fill="#f87171"/>
    <circle cx="${x + 50}" cy="${y + 24}" r="6" fill="#fbbf24"/>
    <circle cx="${x + 72}" cy="${y + 24}" r="6" fill="#34d399"/>
    <rect x="${x + w - 150}" y="${y + 14}" width="120" height="20" rx="10" fill="${line}"/>
  `;
}

function sidebar(x, y, h, accent, dark = false) {
  const base = dark ? '#0b1220' : '#f7f9fc';
  const line = dark ? '#26324a' : '#e6eaf1';
  const items = [0.7, 0.45, 0.8, 0.55, 0.65];
  return `
    <rect x="${x}" y="${y}" width="150" height="${h}" rx="18" fill="${base}" stroke="${line}" stroke-width="2"/>
    <rect x="${x + 18}" y="${y + 66}" width="60" height="14" rx="7" fill="${accent}" opacity="0.85"/>
    ${items
      .map(
        (width, i) => `
      <rect x="${x + 18}" y="${y + 112 + i * 40}" width="${Math.round(96 * width)}" height="10" rx="5" fill="${accent}" opacity="${i === 0 ? 0.6 : 0.16}"/>
      <circle cx="${x + 24}" cy="${y + 117 + i * 40}" r="4" fill="${accent}" opacity="${i === 0 ? 0.9 : 0.28}"/>
    `,
      )
      .join('')}
  `;
}

function bars(x, y, w, h, accent) {
  const heights = [0.42, 0.68, 0.52, 0.86, 0.63, 0.95, 0.74];
  const gap = 12;
  const barW = (w - gap * (heights.length - 1)) / heights.length;
  return heights
    .map((ratio, i) => {
      const bh = h * ratio;
      return `<rect x="${x + i * (barW + gap)}" y="${y + h - bh}" width="${barW}" height="${bh}" rx="6" fill="${accent}" opacity="${0.35 + i * 0.08}"/>`;
    })
    .join('');
}

function lineChart(x, y, w, h, accent) {
  const points = [
    [0, 0.72],
    [0.16, 0.5],
    [0.32, 0.62],
    [0.48, 0.32],
    [0.64, 0.44],
    [0.8, 0.18],
    [1, 0.28],
  ];
  const path = points
    .map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${x + px * w} ${y + py * h}`)
    .join(' ');
  return `
    ${[0.25, 0.5, 0.75].map((r) => `<path d="M${x} ${y + h * r}h${w}" stroke="${accent}" stroke-width="1" opacity="0.12"/>`).join('')}
    <path d="${path}" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${points
      .map(([px, py]) => `<circle cx="${x + px * w}" cy="${y + py * h}" r="6" fill="#fff" stroke="${accent}" stroke-width="4"/>`)
      .join('')}
  `;
}

function dashboard({ title, subtitle, accent, accent2, dark = false, kind = 'bars', width = 1200, height = 900 }) {
  const bg = dark ? '#0b1220' : '#f2f5fa';
  const text = dark ? '#e7edf8' : '#152238';
  const muted = dark ? '#8fa3c2' : '#6b7a90';
  const card = dark ? '#111a2e' : '#ffffff';
  const line = dark ? '#26324a' : '#e6eaf1';
  const w = width - 80;
  const h = height - 80;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="${dark ? 0.18 : 0.08}"/>
    </linearGradient>
    <linearGradient id="ac" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accent2}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <circle cx="${width - 60}" cy="20" r="220" fill="${accent}" opacity="0.06"/>
  ${chrome(40, 40, w, h, accent, dark)}
  ${sidebar(40, 86, h - 46, accent, dark)}
  <text x="220" y="112" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="700" fill="${text}">${esc(title)}</text>
  <text x="220" y="138" font-family="Inter, Arial, sans-serif" font-size="14" fill="${muted}">${esc(subtitle)}</text>
  <rect x="220" y="158" width="150" height="30" rx="15" fill="url(#ac)"/>
  <text x="295" y="178" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#fff">Nuevo registro</text>
  ${[0, 1, 2].
    map((i) => {
      const x = 220 + i * 188;
      return `
        <rect x="${x}" y="212" width="170" height="96" rx="12" fill="${card}" stroke="${line}" stroke-width="2"/>
        <rect x="${x + 16}" y="230" width="52" height="8" rx="4" fill="${muted}" opacity="0.7"/>
        <text x="${x + 16}" y="272" font-family="Inter, Arial, sans-serif" font-size="27" font-weight="700" fill="${text}">${['1.284', '98,4%', '36'][i]}</text>
        <rect x="${x + 16}" y="284" width="76" height="7" rx="3" fill="${accent}" opacity="0.35"/>
      `;
    })
    .join('')}
  <rect x="220" y="330" width="546" height="${height - 430}" rx="12" fill="${card}" stroke="${line}" stroke-width="2"/>
  <text x="244" y="364" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="700" fill="${text}">${kind === 'line' ? 'Evolución mensual' : 'Actividad de la operación'}</text>
  ${kind === 'line'
    ? lineChart(250, 390, 490, height - 500, accent)
    : bars(250, 390, 490, height - 500, accent)}
  <rect x="790" y="330" width="${width - 830}" height="${height - 430}" rx="12" fill="${card}" stroke="${line}" stroke-width="2"/>
  <text x="814" y="364" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="700" fill="${text}">Resumen</text>
  ${[0, 1, 2, 3, 4]
    .map(
      (i) => `
      <circle cx="828" cy="${402 + i * 54}" r="10" fill="${accent2}" opacity="${0.18 + i * 0.12}"/>
      <rect x="850" y="${397 + i * 54}" width="90" height="8" rx="4" fill="${text}" opacity="0.55"/>
      <rect x="850" y="${411 + i * 54}" width="130" height="6" rx="3" fill="${muted}" opacity="0.45"/>`,
    )
    .join('')}
  <rect x="40" y="${height - 14}" width="${w}" height="6" rx="3" fill="url(#ac)"/>
</svg>`;
}

function cover({ title, subtitle, accent, accent2, icon, width = 1200, height = 900, dark = true }) {
  const label = esc(title);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${dark ? '#101c33' : accent}"/>
      <stop offset="100%" stop-color="${accent2}"/>
    </linearGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0H0V60" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.06"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <rect width="${width}" height="${height}" fill="url(#grid)"/>
  <circle cx="${width * 0.82}" cy="${height * 0.18}" r="${height * 0.34}" fill="#ffffff" opacity="0.05"/>
  <circle cx="${width * 0.1}" cy="${height * 0.88}" r="${height * 0.28}" fill="#ffffff" opacity="0.04"/>
  <g transform="translate(${width * 0.5 - 90}, ${height * 0.32 - 90})" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.95">
    ${icon}
  </g>
  <text x="${width / 2}" y="${height * 0.68}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${Math.round(height * 0.075)}" font-weight="700" fill="#ffffff">${label}</text>
  <text x="${width / 2}" y="${height * 0.76}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${Math.round(height * 0.028)}" letter-spacing="4" fill="#ffffff" opacity="0.75">${esc(subtitle.toUpperCase())}</text>
  <rect x="${width * 0.5 - 70}" y="${height * 0.84}" width="140" height="6" rx="3" fill="#ffffff" opacity="0.6"/>
</svg>`;
}

const icons = {
  core: '<rect x="20" y="20" width="140" height="140" rx="24"/><path d="M20 70h140M70 70v90"/><path d="M96 110h36M96 130h24"/>',
  crm: '<circle cx="58" cy="58" r="24"/><circle cx="130" cy="58" r="24"/><path d="M24 150c0-24 15-38 34-38s34 14 34 38M98 150c0-24 15-38 32-38s32 14 32 38"/>',
  analytics: '<path d="M20 150V90M60 150V50M100 150v-70M140 150V30"/>',
  flows: '<rect x="10" y="70" width="46" height="42" rx="10"/><rect x="124" y="20" width="46" height="42" rx="10"/><rect x="124" y="120" width="46" height="42" rx="10"/><path d="M56 91h34c18 0 18-51 34-51M56 91h34c18 0 18 49 34 49"/>',
  docs: '<path d="M48 12h70l34 34v122H48z"/><path d="M118 12v36h34M68 84h64M68 110h64M68 136h44"/>',
  api: '<path d="M64 40 20 90l44 50M116 40l44 50-44 50M100 24 80 156"/>',
  support: '<path d="M24 96c0-40 30-70 66-70s66 30 66 70v34c0 16-14 28-30 28h-18v-46h48M24 130h48v46H54c-18 0-30-14-30-32z"/>',
  mobile: '<rect x="48" y="10" width="84" height="160" rx="18"/><path d="M78 28h24M60 56h60M60 84h44M60 112h60M60 140h36"/>',
  security: '<path d="M90 12 150 40v52c0 38-26 66-60 80-34-14-60-42-60-80V40z"/><path d="m62 92 20 20 38-40"/>',
  onboarding: '<path d="M20 60 90 20l70 40-70 40zM20 94l70 40 70-40M20 128l70 40 70-40"/>',
};

const products = [
  { slug: 'hexoba-core', title: 'Hexoba Core', subtitle: 'Gestión empresarial', accent: '#4f46e5', accent2: '#7c3aed', icon: icons.core, kind: 'bars' },
  { slug: 'hexoba-crm', title: 'Hexoba CRM', subtitle: 'Gestión comercial', accent: '#0ea5e9', accent2: '#2563eb', icon: icons.crm, kind: 'line' },
  { slug: 'hexoba-analytics', title: 'Hexoba Analytics', subtitle: 'Analítica de datos', accent: '#7c3aed', accent2: '#db2777', icon: icons.analytics, kind: 'line' },
  { slug: 'hexoba-flows', title: 'Hexoba Flows', subtitle: 'Automatización', accent: '#0891b2', accent2: '#0ea5e9', icon: icons.flows, kind: 'bars' },
  { slug: 'hexoba-docs', title: 'Hexoba Docs', subtitle: 'Documentación', accent: '#ea580c', accent2: '#f59e0b', icon: icons.docs, kind: 'bars' },
  { slug: 'hexoba-api-gateway', title: 'API Gateway', subtitle: 'Integraciones', accent: '#059669', accent2: '#0d9488', icon: icons.api, kind: 'line' },
  { slug: 'hexoba-support', title: 'Hexoba Support', subtitle: 'Mesa de ayuda', accent: '#dc2626', accent2: '#f97316', icon: icons.support, kind: 'bars' },
  { slug: 'hexoba-mobile', title: 'Hexoba Mobile', subtitle: 'Movilidad', accent: '#4f46e5', accent2: '#06b6d4', icon: icons.mobile, kind: 'line' },
  { slug: 'hexoba-seguridad', title: 'Hexoba Seguridad', subtitle: 'Accesos y auditoría', accent: '#334155', accent2: '#0f766e', icon: icons.security, kind: 'bars' },
  { slug: 'hexoba-onboarding', title: 'Onboarding', subtitle: 'Programa de adopción', accent: '#be185d', accent2: '#7c3aed', icon: icons.onboarding, kind: 'line' },
];

for (const product of products) {
  write(
    `products/${product.slug}/portada.svg`,
    cover({ title: product.title, subtitle: product.subtitle, accent: product.accent, accent2: product.accent2, icon: product.icon }),
  );
  write(
    `products/${product.slug}/detalle.svg`,
    dashboard({ title: product.title, subtitle: product.subtitle, accent: product.accent, accent2: product.accent2, kind: product.kind }),
  );
}
write(
  'products/hexoba-core/panel.svg',
  dashboard({ title: 'Panel de operación', subtitle: 'Clientes, órdenes y facturación', accent: '#4f46e5', accent2: '#7c3aed', kind: 'line', dark: true }),
);

write(
  'hero/hero-destacada.svg',
  dashboard({
    title: 'Plataforma Hexoba',
    subtitle: 'Gestión · CRM · Analítica · Flows',
    accent: '#4f46e5',
    accent2: '#06b6d4',
    kind: 'line',
    dark: true,
    width: 960,
    height: 1200,
  }),
);

write(
  'brand/equipo.svg',
  cover({
    title: 'Equipo Hexoba',
    subtitle: 'Software hecho en Colombia',
    accent: '#1e3a8a',
    accent2: '#4f46e5',
    icon: '<circle cx="46" cy="60" r="24"/><circle cx="134" cy="60" r="24"/><path d="M8 150c0-26 17-42 38-42s38 16 38 42M96 150c0-26 17-42 38-42s38 16 38 42"/>',
    width: 960,
    height: 1200,
    dark: true,
  }),
);

const categories = [
  { slug: 'gestion', title: 'Gestión', subtitle: 'Core y CRM', accent: '#4f46e5', accent2: '#7c3aed', icon: icons.core },
  { slug: 'productividad', title: 'Productividad', subtitle: 'Flows y Docs', accent: '#0891b2', accent2: '#0ea5e9', icon: icons.flows },
  { slug: 'analitica', title: 'Analítica', subtitle: 'Datos y reportes', accent: '#7c3aed', accent2: '#db2777', icon: icons.analytics },
  { slug: 'integraciones', title: 'Integraciones', subtitle: 'APIs y conectores', accent: '#059669', accent2: '#0d9488', icon: icons.api },
];
for (const category of categories) {
  write(
    `categories/${category.slug}.svg`,
    cover({ ...category, width: 800, height: 600, dark: false }),
  );
}

write(
  'og/hexoba-og.svg',
  cover({
    title: 'Hexoba',
    subtitle: 'Software para equipos que avanzan',
    accent: '#312e81',
    accent2: '#4f46e5',
    icon: '<path d="M90 12 162 54v84L90 180 18 138V54z"/><path d="M66 58v72M116 58 84 94l32 36"/>',
    width: 1200,
    height: 630,
  }),
);

console.log('Imágenes de software generadas en public/images/');
