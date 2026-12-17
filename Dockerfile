# Build stage: instala deps y genera el frontend (dist/)
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# Variables Vite públicas (opcionales en build). SITE_URL puede pasarse como build arg.
ARG VITE_SITE_URL=
ENV VITE_SITE_URL=${VITE_SITE_URL}
RUN npm run build

# Runtime stage: solo lo necesario para servir la web + API
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Dependencias de producción (express) + runtime
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# App compilada y servidor
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
# Seed inicial (solo lectura). Los datos reales viven en /app/data (volumen).
COPY --from=build /app/data/seed.json ./seed/seed.json

# Directorios persistentes (se montan como volúmenes)
RUN mkdir -p /app/data /app/uploads

ENV PORT=3001 \
    HEX_DATA_DIR=/app/data \
    HEX_UPLOADS_DIR=/app/uploads \
    HEX_SEED_FILE=/app/seed/seed.json

EXPOSE 3001

# Usuario no-root
RUN addgroup -S hexoba && adduser -S hexoba -G hexoba \
    && chown -R hexoba:hexoba /app
USER hexoba

CMD ["node", "server/index.mjs"]
