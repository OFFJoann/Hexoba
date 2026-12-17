import React from 'react';
import { renderToReadableStream, renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { createServer } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { products } from '../src/data/products.ts';
import { getPublishedProducts } from '../src/data/products.ts';
import { categories } from '../src/data/categories.ts';
import { plans } from '../src/data/plans.ts';
import { siteConfig } from '../src/data/siteConfig.ts';

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

const { App } = await vite.ssrLoadModule('/src/App.tsx');
const { ContentProvider } = await vite.ssrLoadModule('/src/context/ContentContext.tsx');
const { AuthProvider } = await vite.ssrLoadModule('/src/context/AuthContext.tsx');

async function renderRoute(location, { lazy }) {
  const element = React.createElement(
    StaticRouter,
    { location },
    React.createElement(
      ContentProvider,
      null,
      React.createElement(AuthProvider, null, React.createElement(App)),
    ),
  );

  if (!lazy) {
    try {
      return { html: renderToString(element), errors: [] };
    } catch (error) {
      return { html: '', errors: [error] };
    }
  }

  const errors = [];
  const stream = await renderToReadableStream(element, {
    onError: (error) => errors.push(error),
  });
  await stream.allReady;
  const html = await new Response(stream).text();
  return { html, errors };
}

const published = getPublishedProducts();
const cases = [
  { location: '/', expect: ['Software que ordena', 'Explora por categoría', 'Módulos más solicitados', 'Menos herramientas'] },
  { location: '/productos', expect: ['Todas las soluciones', 'Hexoba Core', 'Hexoba Analytics', 'módulos publicados'] },
  { location: '/productos/hexoba-core', expect: ['Hexoba Core', 'Especificaciones', 'Gestión empresarial', 'Productos relacionados', 'Consultar por WhatsApp', 'por mes'] },
  { location: '/productos/hexoba-crm', expect: ['Hexoba CRM', 'Embudo visual', 'Pronósticos en tiempo real'] },
  { location: '/productos/producto-que-no-existe', expect: ['Este producto no existe'] },
  { location: '/productos/hexoba-onboarding', expect: ['Este producto no existe'] },
  { location: '/categoria/gestion', expect: ['Gestión', 'Hexoba Core', 'Hexoba CRM', 'Hexoba Mobile'] },
  { location: '/categoria/integraciones', expect: ['Integraciones', 'API Gateway'] },
  { location: '/categoria/no-existe', expect: ['La categoría no existe'] },
  { location: '/planes', expect: ['Planes y paquetes', 'Pack Equipo', 'Sin pagos en línea'] },
  { location: '/contacto', expect: ['Hablemos', 'Datos de contacto', 'Envíanos un mensaje', 'ventas@hexoba.com'] },
  { location: '/contacto?plan=pack-equipo', expect: ['Pack Equipo'] },
  { location: '/ruta-inexistente', expect: ['404', 'Este enlace no lleva a ninguna parte'] },
  { location: '/admin/login', expect: ['Acceso administrativo', 'Ingresar'] },
];

let failures = 0;

for (const { location, expect } of cases) {
  const { html, errors } = await renderRoute(location, { lazy: location !== '/' });
  const problems = [];

  for (const text of expect) {
    if (!html.includes(text)) problems.push(`falta "${text}"`);
  }
  if (errors.length > 0) problems.push(`errores React: ${errors.map((e) => e.message).join(' | ')}`);
  if (/undefined|NaN|\[object Object\]/.test(html)) problems.push('se renderizó undefined/NaN/[object Object]');
  const minLength = location.startsWith('/admin') ? 800 : 1500;
  if (html.length < minLength) problems.push(`HTML sospechosamente corto (${html.length} bytes)`);

  if (problems.length > 0) {
    failures += 1;
    console.log(`FALLA ${location} -> ${problems.join('; ')}`);
  } else {
    console.log(`OK    ${location} (${html.length} bytes)`);
  }
}

/* Coherencia de datos: imágenes declaradas frente a archivos reales. */
const allImages = [
  siteConfig.hero.image,
  siteConfig.brand.image,
  siteConfig.seo.image,
  ...categories.map((category) => category.image),
  ...products.flatMap((product) => product.images),
  ...plans.map((plan) => plan.seo?.image).filter(Boolean),
].filter(Boolean);
const missingImages = allImages.filter(
  (image) => !existsSync(path.join(process.cwd(), 'public', image.replace(/^\//, ''))),
);
if (missingImages.length > 0) {
  failures += 1;
  console.log(`FALLA imágenes faltantes: ${missingImages.join(', ')}`);
} else {
  console.log(`OK    imágenes referenciadas existentes en public/ (${new Set(allImages).size} rutas)`);
}

/* Slugs e ids duplicados. */
let duplicates = 0;
for (const [label, items] of [
  ['productos', products],
  ['categorías', categories],
  ['paquetes', plans],
]) {
  const ids = new Set();
  const slugs = new Set();
  for (const item of items) {
    if (ids.has(item.id) || slugs.has(item.slug)) {
      duplicates += 1;
      console.log(`FALLA ${label}: id o slug duplicado (${item.slug})`);
    }
    ids.add(item.id);
    slugs.add(item.slug);
  }
}
if (duplicates === 0) {
  console.log(`OK    ${products.length} módulos, ${categories.length} categorías, ${plans.length} paquetes sin ids/slugs duplicados`);
} else {
  failures += duplicates;
}

/* Coherencia: todo producto publicado debe pertenecer a una categoría publicada. */
const publishedCategories = categories.filter((category) => category.published);
const orphanProducts = published.filter((product) => !publishedCategories.some((category) => category.slug === product.category));
if (orphanProducts.length > 0) {
  failures += 1;
  console.log(`FALLA productos sin categoría publicada: ${orphanProducts.map((p) => p.slug).join(', ')}`);
} else {
  console.log('OK    todos los módulos publicados tienen una categoría publicada');
}

/* Comprobación de la lógica de filtros / búsqueda / orden. */
const { queryProducts } = await vite.ssrLoadModule('/src/utils/catalog.ts');
const assert = (label, condition) => {
  if (condition) {
    console.log(`OK    ${label}`);
  } else {
    failures += 1;
    console.log(`FALLA ${label}`);
  }
};

assert(
  'búsqueda "crm" devuelve el módulo CRM',
  queryProducts(published, { search: 'crm', category: '', sort: 'default' }).some((p) => p.slug === 'hexoba-crm'),
);
assert(
  'búsqueda sin resultados devuelve 0',
  queryProducts(published, { search: 'zzzz', category: '', sort: 'default' }).length === 0,
);
assert(
  'filtro por categoría "gestion" devuelve solo módulos de gestión',
  queryProducts(published, { search: '', category: 'gestion', sort: 'default' }).every(
    (product) => product.category === 'gestion',
  ),
);
const asc = queryProducts(published, { search: '', category: '', sort: 'price-asc' });
assert(
  'orden por precio ascendente correcto',
  asc.every((product, index) => index === 0 || asc[index - 1].price <= product.price),
);
const desc = queryProducts(published, { search: '', category: '', sort: 'price-desc' });
assert(
  'orden por precio descendente correcto',
  desc.every((product, index) => index === 0 || desc[index - 1].price >= product.price),
);
assert('los módulos no publicados nunca aparecen', asc.every((product) => product.published));

/* El archivo semilla y los módulos que renderiza la web deben coincidir. */
const seed = JSON.parse(readFileSync(path.join(process.cwd(), 'data', 'seed.json'), 'utf8'));
assert('data/seed.json coincide con los módulos de la web', seed.products.length === products.length);
assert('data/seed.json coincide con los paquetes de la web', seed.plans.length === plans.length);

await vite.close();
console.log(failures === 0 ? '\nTODO OK' : `\n${failures} comprobaciones fallidas`);
process.exit(failures === 0 ? 0 : 1);
