# Hexoba — Web de software + panel de administración

Landing y catálogo de **software empresarial** (gestión, CRM, analítica y automatización)
con un **panel de administración real** protegido por usuario y contraseña.
Todo el contenido visible —textos, precios, descripciones, imágenes, SEO, navegación—
se edita desde `/admin` y se guarda en el servidor.

---

## 1. Arranque rápido

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edita .env: cambia SESSION_SECRET y la contraseña inicial

npm run build               # genera dist/ (necesario para que el servidor sirva la web)
npm run server              # API + web en http://localhost:3001
```

Abre:

- Web pública: **http://localhost:3001/**
- Panel: **http://localhost:3001/admin**
- Credenciales iniciales: **`admin` / `Cambiar123!`** (cámbialas en *Seguridad*)

### Desarrollo con recarga automática

```bash
npm run dev:full            # servidor API (:3001) + Vite (:5173) con proxy /api
```

Vite proxy `/api` → `http://localhost:3001` (configurable con `API_TARGET`).
Si solo quieres ver la web sin editar, `npm run dev` funciona: usa los datos
iniciales como respaldo cuando el API no responde.

---

## 2. Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Vite en desarrollo (http://localhost:5173) |
| `npm run server` / `npm start` | Servidor Express: API + `dist/` + panel |
| `npm run dev:full` | Ambos procesos a la vez |
| `npm run typecheck` | TypeScript estricto, sin errores |
| `npm run build` | Typecheck + build de producción |
| `npm run preview` | Preview estático de Vite (sin API) |
| `npm run test:smoke` | Renderiza 14 rutas y valida datos/imágenes |
| `npm run test:api` | Prueba login, sesión, contenido y media contra el servidor (requiere `npm run build`) |
| `node scripts/generate-images.mjs` | Regenera las imágenes SVG de muestra |

---

## 3. Qué se puede administrar

El panel `/admin` tiene estas secciones:

| Sección | Contenido |
| --- | --- |
| **Resumen** | Estado del contenido y accesos rápidos |
| **Textos del sitio** | Nombre, eslogan, navegación, hero (incluidas cifras y badge), textos del home, historia de marca y beneficios, CTA final, contacto, redes, enlaces legales, SEO y un diccionario de frases sueltas. Incluye edición JSON avanzada. |
| **Soluciones** | Alta, edición y borrado de módulos: nombre, slug, precios (actual y anterior), periodicidad, categoría, descripción corta y larga, imágenes, etiquetas, características, especificaciones, variantes, SEO, publicación, destacado y orden |
| **Categorías** | Nombre, slug, imagen, descripción, orden, SEO y publicación |
| **Paquetes** | Planes con precio, periodo, beneficios, etiqueta, destacado y publicación |
| **Imágenes** | Subida, galería y borrado de archivos; copiar URL para pegarla en productos/categorías |
| **Seguridad** | Usuario, aviso de contraseña por defecto y cambio de contraseña |

Los cambios se aplican al **borrador** y solo se publican al pulsar **Guardar cambios**.

---

## 4. Arquitectura

```
data/
  seed.json           Valores iniciales (fuente única; se copia a content.json)
  content.json        Contenido editado desde el panel (se crea automáticamente)
  auth.json           Usuario + hash scrypt de la contraseña (nunca texto plano)
server/index.mjs      Express: API, sesiones firmadas, persistencia, imágenes, SPA
src/
  context/
    ContentContext.tsx  GET/PUT /api/content; fallback a seed.json
    AuthContext.tsx     login / logout / me
  hooks/
    useContentData.ts   useSite, usePublishedProducts, usePublishedPlans, …
    useSeo.ts           metadatos desde el contenido editable
  admin/              Login, panel y editores
  data/               Re-exporta seed.json como respaldo estático
  pages/ components/  Web pública (consumen los hooks, no importan datos)
public/images/        SVG de software + /uploads (subidos desde el panel)
scripts/              smoke-test, api-test, generate-images
```

### API

| Método | Ruta | Acceso | Uso |
| --- | --- | --- | --- |
| `GET` | `/api/health` | público | Comprobación de servicio |
| `GET` | `/api/content` | público | Todo el contenido del sitio |
| `PUT` | `/api/content` | sesión | Guarda (`site`, `products`, `categories`, `plans`) |
| `POST` | `/api/auth/login` | público | Inicia sesión, devuelve cookie `HttpOnly` |
| `POST` | `/api/auth/logout` | público | Cierra sesión |
| `GET` | `/api/auth/me` | público | Estado de la sesión |
| `POST` | `/api/auth/password` | sesión | Cambia la contraseña |
| `GET` | `/api/media` | sesión | Lista imágenes subidas |
| `POST` | `/api/media` | sesión | Sube imagen (base64, máx. 8 MB) |
| `DELETE` | `/api/media/:name` | sesión | Borra imagen |

**Seguridad:** las contraseñas se guardan con `scrypt` + sal; la sesión es una cookie
`HttpOnly`, `SameSite=Lax` firmada con HMAC-SHA256; hay límite de intentos de login;
las credenciales y el secreto nunca se envían al frontend. En producción define
`SESSION_SECRET` y `COOKIE_SECURE=true` (HTTPS).

---

## 5. Variables de entorno

Copia `.env.example` a `.env`. El servidor lo lee directamente.

| Variable | Default | Descripción |
| --- | --- | --- |
| `PORT` | `3001` | Puerto del servidor |
| `ADMIN_USERNAME` | `admin` | Usuario inicial del panel |
| `ADMIN_PASSWORD` | `Cambiar123!` | Contraseña inicial (cámbiala) |
| `SESSION_SECRET` | valor dev | Secreto de las cookies; **obligatorio en producción** |
| `COOKIE_SECURE` | `false` | `true` si sirves por HTTPS |
| `VITE_SITE_URL` | `https://www.tudominio.com` | URL pública para canonical/OG (actualiza también `site.url` en el panel) |
| `VITE_SITE_NAME` | `Hexoba` | Nombre en metadatos |

---

## 6. Publicación (Docker / Docker Compose)

El proyecto incluye `Dockerfile` + `docker-compose.yml` para desplegarlo en un servidor.

```bash
# En el servidor
cp .env.docker.example .env
# Edita .env: VITE_SITE_URL, SESSION_SECRET (obligatorio), contraseña inicial y COOKIE_SECURE=true si hay HTTPS

docker compose up -d --build
```

Queda disponible en `http://TU_SERVIDOR:3001` (o el puerto que definas en `PORT`).

**Persistencia (importante):** el compose crea dos volúmenes:
- `hexoba_data`: guarda `content.json` y `auth.json` (contenido y credenciales).
- `hexoba_uploads`: guarda las imágenes subidas desde el panel.

No se pierden al actualizar/recrear el contenedor. Haz backup periódico de estos volúmenes.

**Notas:**
- `VITE_SITE_URL` se aplica en el *build* del frontend (canonical/OG). Si lo cambias, reconstruye: `docker compose up -d --build`.
- `SESSION_SECRET` y las credenciales iniciales se leen en runtime desde `.env`.
- Pon el servicio detrás de un reverse proxy con HTTPS (Nginx/Caddy/Traefik) y usa `COOKIE_SECURE=true`.
  Ejemplo con Caddy en `deploy/Caddyfile.example`.
- Actualizar: `git pull && docker compose up -d --build`.

### Publicación sin Docker

El servidor Express sirve `dist/` y el API en el mismo puerto, y hace fallback a
`index.html` para rutas como `/productos/hexoba-core` o `/admin`.

- **Servidor propio / VPS:** `npm install && npm run build && npm start`.
  Asegura persistencia para `data/` y `public/images/uploads/` (o configura `HEX_DATA_DIR`/`HEX_UPLOADS_DIR`).
- **Netlify / Vercel / hosting estático:** el panel **no funcionará** porque no hay
  API ni sistema de archivos. Puedes publicar solo `dist/`, pero entonces el
  contenido queda congelado en `data/seed.json`. Para CMS necesitas el servidor Node.

---

## 7. Notas de contenido y SEO

- La imagen del hero, la de marca y las de categorías/productos se editan en el panel
  (sube el archivo en **Imágenes**, copia la URL y pégala en el campo correspondiente).
- Periodicidad de precios: los módulos muestran `billingPeriod` y los paquetes `period`
  (por ejemplo, "por mes" o "pago único"). No hay pasarela de pago: los CTAs llevan a
  `/contacto?plan=<slug>` o a WhatsApp.
- `useSeo` inyecta título, descripción, Open Graph, Twitter Card, canonical, keywords
  y JSON-LD usando el contenido editable. Las fichas de producto usan `schema.org/Product`
  con precio real; no se inventan reseñas ni disponibilidad.
- **SPA:** los metadatos se inyectan en el cliente. Para indexación más agresiva,
  añade prerenderizado o SSR; la separación entre datos y componentes ya está hecha.
- `robots.txt`, `sitemap.xml`, `_redirects` y `vercel.json` siguen disponibles en `public/`.

---

## 8. Estado verificado

- `npm run typecheck` — sin errores.
- `npm run test:smoke` — 14 rutas + coherencia de datos e imágenes: TODO OK.
- `npm run test:api` — 15 comprobaciones de sesión, contenido y media: TODO OK.
- `npm run build` — build de producción correcto.

Credenciales por defecto: **admin / Cambiar123!**. Cámbialas en `/admin → Seguridad`.
