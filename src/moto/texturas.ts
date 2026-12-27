/** Texturas generadas en canvas: nada se descarga. Sin DOM (Node) devuelven null. */
import * as THREE from 'three';

type Dibujo = (ctx: CanvasRenderingContext2D, ancho: number, alto: number) => void;

/** Crea una textura dibujando en un canvas. `color` = true para mapas de color (sRGB). */
export function lienzo(ancho: number, alto: number, dibujar: Dibujo, color = true): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  dibujar(ctx, ancho, alto);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Generador pseudoaleatorio con semilla: el modelo sale idéntico en cada carga. */
export function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Grano repetible para bump: plástico texturado, cuero o fundición. */
export function grano(semilla: number, celdas: number, radio: number) {
  const t = lienzo(256, 256, (ctx, w, h) => {
    const r = azar(semilla);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < celdas; i++) {
      const [x, y, q] = [r() * w, r() * h, radio * (0.5 + r())];
      ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.35)';
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, q, 0, 7);
        ctx.fill();
      }
    }
  }, false);
  if (t) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/**
 * Pintura descascarada: ruido fractal recortado por un umbral, que da escamas de borde quebrado con
 * migajas alrededor. `cubre(x, y)` en [0, 1] es la fraccion pintada; `escama` el tamano de las manchas y
 * `estira`/`angulo` su direccion. Todo en las unidades del contexto; `res` = pixeles por unidad.
 */
export function descascarar(
  ctx: CanvasRenderingContext2D,
  semilla: number,
  [x0, y0, x1, y1]: [number, number, number, number],
  color: string,
  cubre: (x: number, y: number) => number,
  { escama = 3, estira = 1.6, angulo = 0, res = 9 } = {},
) {
  const [w, h] = [Math.ceil((x1 - x0) * res), Math.ceil((y1 - y0) * res)];
  const capa = document.createElement('canvas');
  capa.width = w;
  capa.height = h;
  const c = capa.getContext('2d');
  if (!c) return;
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  const img = c.getImageData(0, 0, w, h);
  const celda = (i: number, j: number) => {
    let t = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(semilla, 1274126177);
    t = Math.imul(t ^ (t >>> 13), 1274126177);
    return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
  };
  const ruido = (u: number, v: number) => {
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [(u - i) ** 2 * (3 - 2 * (u - i)), (v - j) ** 2 * (3 - 2 * (v - j))];
    return (celda(i, j) * (1 - a) + celda(i + 1, j) * a) * (1 - b) + (celda(i, j + 1) * (1 - a) + celda(i + 1, j + 1) * a) * b;
  };
  const [ca, sa] = [Math.cos(angulo), Math.sin(angulo)];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const [x, y] = [x0 + (i + 0.5) / res, y0 + (j + 0.5) / res];
    const p = Math.min(0.995, cubre(x, y));
    let alfa = 0;
    if (p > 0.004) {
      const [u, v] = [(x * ca + y * sa) / (escama * estira), (y * ca - x * sa) / escama];
      let n = 0;
      for (const [f, k] of [[1, 0.42], [2.3, 0.26], [5.1, 0.18], [11.3, 0.14]]) n += ruido(u * f + f * 17, v * f + f * 5) * k;
      // El ruido se reparte casi como una campana (media 0,5 y desviacion 0,13)
      const umbral = 0.5 - (0.13 * Math.log(p / (1 - p))) / 1.7;
      alfa = Math.min(1, Math.max(0, 0.5 + (n - umbral) * 26));
    }
    img.data[(j * w + i) * 4 + 3] = alfa * 255;
  }
  c.putImageData(img, 0, 0);
  ctx.drawImage(capa, x0, y0, w / res, h / res);
}

const rombos = (color: boolean) => lienzo(512, 256, (c, w, h) => {
  c.fillStyle = color ? '#5d6673' : '#808080';
  c.fillRect(0, 0, w, h);
  for (let f = 0; f < 6; f++) for (let k = 0; k < 9; k++) {
    const [x, y] = [k * 62 + (f % 2) * 31, f * 48 + 8];
    const caras = color ? ['#eef2f7', '#76808f', '#cdd5df', '#98a2b1'] : ['#ffffff', '#303030', '#c0c0c0', '#606060'];
    [[-29, 0, 0, -23], [0, -23, 29, 0], [29, 0, 0, 23], [0, 23, -29, 0]].forEach(([ax, ay, bx, by], q) => {
      c.fillStyle = caras[(q + ((k + f) % 3 === 0 ? 1 : 0)) % 4];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + ax, y + ay);
      c.lineTo(x + bx, y + by);
      c.fill();
    });
  }
}, color);

/** Lente de intermitente: rombos facetados transparentes. Las UV las pone cada pieza. */
export function materialRombos() {
  const claro = rombos(true);
  return new THREE.MeshPhysicalMaterial({ color: claro ? 0xffffff : 0xc3cad4, map: claro, bumpMap: rombos(false), bumpScale: 0.6, roughness: 0.18, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.04 });
}
