# lcespedes.dev

Sitio personal de Luis: una sola página (ES/EN) con estética de escritorio
cálido. Un "Hola, soy Luis." con una terminal que se escribe sola, una nota
adhesiva con lo que hago estos días, fichas con cosas que he hecho, una repisa
con lo de fuera de horario (incluido un casete que suena de verdad) y la
trayectoria con un CV imprimible.

## Stack

React 18 + TypeScript + Vite. CSS plano (`src/styles/styles.css`), sin librerías
de rutas ni de i18n. Tipografías: Young Serif y Spline Sans Mono. Se publica
en GitHub Pages con dominio propio.

## Editar contenido

Todo el texto, el CV y la salida de la terminal viven en **`src/content.ts`**
(un bloque `es` y uno `en`). Los comandos de la terminal están en
`src/terminal/commands.ts`. Las pistas del casete están en `src/data/music.ts`
y los mp3 en `public/sounds/matrix/`.

## Comandos

```sh
pnpm install
pnpm run dev      # desarrollo
pnpm run build    # tsc + vite build + dist/CNAME
pnpm run lint
pnpm run deploy   # build + gh-pages (dist, con dotfiles)
```

Usar pnpm (npm rompe los binarios nativos de rollup en Windows).

`public/404.html` redirige las rutas del sitio anterior (`/cv`, `/terminal`)
a sus secciones (`#trayectoria`, `#terminal`). `public/app-ads.txt` y
`public/.nojekyll` son necesarios para AdMob y GitHub Pages.
