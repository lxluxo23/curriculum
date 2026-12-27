# lcespedes.dev

Sitio personal de Luis: una sola página (ES/EN) con estética de escritorio
cálido. Un "Hola, soy Luis." con una terminal que se escribe sola, una nota
adhesiva con lo que hago estos días, cosas que he hecho, una habitación ilustrada
con lo de fuera de horario (los objetos se tocan y el casete suena de verdad) y
la trayectoria con un CV imprimible.

## Stack

React 19 + TypeScript + Vite 8. three.js va en un chunk aparte, para la dona de
la terminal y los modelos de `public/assets`. CSS plano (`src/styles/styles.css`), sin librerías
de rutas ni de i18n. Tipografías: Young Serif, Spline Sans y Spline Sans Mono. Se publica
en GitHub Pages con dominio propio.

## Editar contenido

Todo el texto, el CV y la salida de la terminal viven en **`src/content.ts`**
(un bloque `es` y uno `en`). Los comandos de la terminal están en
`src/terminal/commands.ts`. Los dibujos de la
habitación están en `src/components/scene/Art.tsx` y su posición en
`src/components/OffHours.tsx`. Las pistas del casete están en `src/data/music.ts`
y los mp3 en `public/sounds/matrix/`.

La moto en 3D (estacionada en la ventana, y en grande con el botón «Ver en detalle») se carga desde
`src/assets/moto-mrc300.glb`. Ese modelo salió de `src/moto/`, que la arma por código, pieza por pieza, con las medidas en
`base.ts`; ese camino está desactivado y se enciende con `DESDE_CODIGO` en `src/components/moto/load.ts`. Un cambio en
el código no se ve en la página hasta volver a exportar el modelo. La ventana, la ruta al
atardecer y las animaciones están en `src/components/moto/`. El dibujo SVG se ve mientras carga o si no hay WebGL.

Las fotos que salen al tocar un objeto se listan en `src/data/photos.ts` y su
texto alternativo (no se ve en la página) va en `src/content.ts`. Cada una son dos archivos 4:5 en `public/img/fotos/`:
`<id>.webp` (hasta 1200×1500) y `<id>-m.webp` (320×400). Antes de sumar una, quitarle
los metadatos y recortar lo privado (llaves, pantallas, caras, patentes).

## Comandos

```sh
pnpm install
pnpm run dev      # desarrollo
pnpm run build    # tsc + vite build + dist/CNAME
pnpm run lint
pnpm run deploy   # build + gh-pages (dist, con dotfiles)
```

Usar pnpm: el lockfile del repo es `pnpm-lock.yaml`.

El idioma sale de `?lang=es|en`, luego de la última elección guardada y luego del
navegador.

`public/404.html` redirige las rutas del sitio anterior (`/cv`, `/terminal`)
a sus secciones (`#trayectoria`, `#terminal`). `public/app-ads.txt` y
`public/.nojekyll` son necesarios para AdMob y GitHub Pages.
