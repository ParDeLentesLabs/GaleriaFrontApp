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

# ── Stage 3: Publish (preparar artefactos) ────────────────────────────────────
FROM build AS publish
RUN npm run build --if-present

# ── Stage 4: Final ────────────────────────────────────────────────────────────
FROM base AS final
WORKDIR /usr/share/nginx/html

COPY --from=publish /app/dist .
COPY nginx.conf /etc/nginx/conf.d/default.conf

ENV NGINX_ENVSUBST_TEMPLATE_SUFFIX=.conf

ENTRYPOINT ["nginx", "-g", "daemon off;"]
