# Frontend Docker deployment config

Esta guia deja un precedente de configuracion para contenedores frontend en VPS.

## Regla base

`VITE_API_*` se compila en build-time.
Eso significa que cambiar variables en `docker run` NO cambia endpoints en una imagen ya construida.

## Como configurar correctamente

Antes de `docker build`, generar `.env.production` con la URL backend del entorno.

## Mapeo backend por entorno

- Develop backend: `http://38.250.161.89:5091`
- Release/QA backend: `http://38.250.161.89:5092`
- Prod backend: `http://38.250.161.89:5090`

## Variables VITE recomendadas

- `VITE_API_AUTH_URL`
- `VITE_API_PISOS_URL`
- `VITE_API_MANTENIMIENTO_URL`
- `VITE_API_CORE_URL`
- `VITE_APP_NAME`

## Ejemplo .env.production (develop)

```env
VITE_API_AUTH_URL=http://38.250.161.89:5091
VITE_API_PISOS_URL=http://38.250.161.89:5091
VITE_API_MANTENIMIENTO_URL=http://38.250.161.89:5091
VITE_API_CORE_URL=http://38.250.161.89:5091
VITE_APP_NAME=Sistema de Gestion de Galeria
```

## Puertos frontend por entorno

- Dev: `3001 -> 4200`
- Release/QA: `3002 -> 4200`
- Prod: `3000 -> 4200`

## CI/CD

Los workflows de frontend ya crean `.env.production` por branch (develop/release/master) antes de `docker build`.
No versionar secretos en `.env`.
