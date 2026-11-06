# ── Stage 1: Base (runtime) ───────────────────────────────────────────────────
FROM nginx:stable-alpine AS base
WORKDIR /usr/share/nginx/html
EXPOSE 4200

# Nota de despliegue:
# Las variables VITE_API_* se resuelven en build-time (no en runtime de nginx).
# Generar .env.production por entorno antes de `docker build`.
# Ver guia: DEPLOY_DOCKER_ENV.md

# ── Stage 2: Build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS build
WORKDIR /app
COPY ["package.json", "package-lock.json", "./"]
RUN npm ci
COPY . .
RUN npm run build

# ── Stage 3: Publish (alias del artefacto final) ──────────────────────────────
FROM build AS publish
# El dist ya fue generado en el stage build, no se vuelve a compilar

# ── Stage 4: Final ────────────────────────────────────────────────────────────
FROM base AS final
WORKDIR /usr/share/nginx/html

COPY --from=publish /app/dist .
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Commit con el que se compiló la imagen (lo pasa el workflow). Se ve con
# docker inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' <contenedor>
ARG GIT_SHA=desconocido
LABEL org.opencontainers.image.revision=$GIT_SHA \
      org.opencontainers.image.source=https://github.com/ParDeLentesLabs/GaleriaFrontApp

ENTRYPOINT ["nginx", "-g", "daemon off;"]
