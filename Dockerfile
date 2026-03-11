# ── Stage 1: Base (runtime) ───────────────────────────────────────────────────
FROM nginx:stable-alpine AS base
WORKDIR /usr/share/nginx/html
EXPOSE 4200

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

ENTRYPOINT ["nginx", "-g", "daemon off;"]
