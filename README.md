# Videoanálisis Fútbol — UI

Frontend **React + Vite + TypeScript + Tailwind CSS v4**, basado en la estética del HTML original de U.A.C. (panel oscuro, tipografía Barlow Condensed, KPIs y tablas).

## Ejecución

```bash
cp .env.example .env
pnpm install
pnpm dev
```

API por defecto: `http://localhost:3016/api`.

## Rutas

- `/` — landing pública con capturas, módulos, roles y paleta.
- `/login`, `/registro` — Firebase Auth.
- `/demo` — app completa con datos ficticios del **Demo Fútbol Club**, solo lectura.
- `/app` — app autenticada. Si el usuario no tiene rol, cae en modo demo de solo lectura.
- `/app/jugadores`, `/app/comparar`, `/app/asistencias`, `/app/evaluaciones`, `/app/lesiones`, `/app/sesiones`, `/app/partidos`, `/app/general`.
- `/app/clubes`, `/app/clubes/nuevo`, `/app/usuarios`, `/app/permisos` — administración.

## Paleta

- Header en verde de marca y footer negro con texto blanco: fijos.
- El admin elige 3 colores por club: **acento**, **sidebar** y **contenido**.
- `src/lib/theme.ts` calcula luminancia y contraste WCAG y decide si el texto va oscuro o claro. Muestra el ratio y el nivel (AA/AAA) en `Datos generales → Apariencia del club`.
- Paletas iniciales:
  - **U.A.C.**: rojo `#e3232b`, negro `#120b0c`, contenido `#0a0607`.
  - **Demo Fútbol Club**: verde `#1b7f4b`, negro `#0b0b0b`, contenido `#ffffff`.

## Capturas de la landing

`public/screens/` contiene capturas reales de la demo. Se pueden reemplazar por las definitivas sin tocar código:

- `inicio.png`
- `jugadores.png`
- `asistencia.png`
- `evaluaciones.png`
- `partidos.png`
- `general.png`

## Deploy

`.github/workflows/deploy.yml` hace push a `main` → SSH → `docker compose build/up` en `/var/www/gestion-futbol/gestion-futbol-ui`. Requiere `DROPLET_HOST`, `DROPLET_USER`, `DROPLET_SSH_KEY` y opcional `DROPLET_PORT`.

El build acepta las variables `VITE_*` como build args (ver `docker-compose.yml` y `Dockerfile`). Apache sirve la SPA con `public/.htaccess`.
