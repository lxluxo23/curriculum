/** Graficas del frontal dibujadas en canvas: cupula, alas del guardabarros, pantalla y parabola. */
import * as THREE from 'three';
import { descascarar, lienzo } from './texturas';

type Ctx = CanvasRenderingContext2D;

const poligono = (c: Ctx, p: number[][]) => {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

/**
 * Paneles de la visera, en milimetros sobre el plano de cada uno: x desde la arista central hacia afuera,
 * y hacia arriba. La mitad derecha de la textura es el panel izquierdo de la moto (el que dice "Touring").
 */
export const PANEL = { ancho: 131, alto: 118, margen: 5 };
const TOURING: number[][][] = [
  [[-3, 12.5], [1, 14.2], [7, 13.4], [13, 13.8]], [[6.5, 13], [5, 6], [4.4, 0.4], [6.6, 1.2]],
  [[14, 8], [10.6, 7.6], [9.6, 3.6], [11.6, 0.4], [14.6, 2.6], [15, 7], [13, 7.6], [17, 6.6]],
  [[18.6, 8], [17.6, 2.4], [19.8, 0.2], [23, 4], [24, 8], [23.2, 2], [25.2, 0.4], [27, 3]], [[27.6, 8], [27, 0.4], [28.2, 5.4], [31, 8], [32.4, 6.6]],
  [[34.4, 7.8], [33.6, 1.6], [35, 0.3], [37.4, 3]], [[35.2, 11.4], [35.6, 11.8]],
  [[39, 8], [38.2, 0.4], [39.6, 5], [42.4, 8], [43.8, 5.6], [43.2, 1], [45, 0.6], [47, 3.4]],
  [[53, 7.2], [49.6, 8], [48.2, 3.6], [50.2, 0.6], [53, 4.4], [53.6, 8], [52.4, -3], [49, -6], [47, -3.8], [52, -0.6], [57, 2.6]],
];
export const texturaPaneles = () => lienzo(2048, 1024, (c, w, h) => {
  c.fillStyle = '#0f1113';
  c.fillRect(0, 0, w, h);
  c.lineJoin = c.lineCap = 'round';
  for (const s of [1, -1]) {
    const izquierdo = s > 0;
    // Algo encogido y subido para dejar el 300 bajo el marco
    const X = (x: number) => w / 2 + (s * (x * 0.95 + PANEL.margen) * w) / 2 / PANEL.ancho;
    const Y = (y: number) => h - ((y * 0.92 + 6.5 + PANEL.margen) * h) / PANEL.alto;
    const q = (p: number[][]) => poligono(c, p.map(([x, y]) => [X(x), Y(y)]));
    // Marco en angulo abierto hacia la arista, con filete rojo por fuera
    const marco = [[73, 79], [114.5, 42], [95.5, 5.6], [22, 0.6], [88, 11.8], [103, 38.6], [90, 55]];
    if (!izquierdo) {
      c.strokeStyle = '#d3141f';
      c.lineWidth = 26;
      c.beginPath();
      [[72, 80], [114.5, 42], [95.5, 5.6], [20, 0.6]].forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
      c.stroke();
    }
    const g = c.createLinearGradient(0, Y(80), 0, Y(0));
    g.addColorStop(0, '#f3f4f5');
    g.addColorStop(0.5, '#dfe2e5');
    g.addColorStop(1, '#c4c9ce');
    c.fillStyle = g;
    q(marco);
    c.fill();
    // Persianas paralelas al borde inferior
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const [a, b] = [[36.4 - 4.4 * t, 24 - 17.6 * t], [101 - 10.5 * t, 34 - 18.6 * t]];
      q([a, b, [b[0] - 0.9, b[1] - 1.75], [a[0] - 0.5, a[1] - 1.75]]);
      c.fillStyle = '#dfe3e7';
      c.fill();
    }
    if (!izquierdo) continue;
    // Rubrica: trazo rojo ancho y alma clara, como letra con contorno
    c.save();
    c.translate(X(29), Y(27.5));
    c.rotate(-0.235);
    const k = w / 2 / PANEL.ancho;
    c.scale(k, -k);
    c.transform(1, 0, 0.16, 1, 0, 0);
    for (const [color, ancho] of [['#d8182a', 2.7], ['#fbf3f2', 1.25]] as const) {
      c.strokeStyle = color;
      c.lineWidth = ancho;
      for (const trazo of TOURING) {
        const curva = new THREE.CatmullRomCurve3(trazo.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(trazo.length * 7);
        c.beginPath();
        curva.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
        c.stroke();
      }
    }
    // Vuelo de la T sobre toda la palabra
    c.fillStyle = '#d8182a';
    c.beginPath();
    c.moveTo(-5, 14);
    c.quadraticCurveTo(24, 15, 55, 20.5);
    c.quadraticCurveTo(26, 18.6, -5, 17.4);
    c.fill();
    c.restore();
    c.save();
    c.translate(X(68), Y(-5.6));
    c.rotate(-0.02);
    c.transform(1, 0, -0.35, 1, 0, 0);
    c.font = '900 52px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#d3141f';
    c.scale(3, 1);
    c.fillText('300', 0, 0);
    c.restore();
  }
});

/**
 * Alas del guardabarros. Horizontal: px de la foto (394 a 492). Cada mitad vertical es un lado
 * (arriba el derecho), del lomo al borde. El izquierdo se dibuja reflejado, pero su texto se lee bien.
 */
const NEGRO = '#0b0c0e';
export const ALA = { x0: 386, x1: 494 };
export const texturaAla = (color: number) => lienzo(2048, 1024, (c, w, h) => {
  const base = `#${color.toString(16).padStart(6, '0')}`;
  const alto = h / 2;
  const X = (px: number) => ((px - ALA.x0) / (ALA.x1 - ALA.x0)) * w;
  for (const lado of [0, 1]) {
    c.save();
    c.beginPath();
    c.rect(0, lado * alto, w, alto);
    c.clip();
    c.translate(0, lado * alto);
    c.fillStyle = base;
    c.fillRect(0, 0, w, alto);
    c.fillStyle = NEGRO;
    // Franja negra junto al lomo y raiz que se deshace en jirones hacia la punta
    c.fillRect(0, 0, w, alto * 0.33);
    const [suave, px] = [THREE.MathUtils.smoothstep, (x: number) => ALA.x0 + (x / w) * (ALA.x1 - ALA.x0)];
    const escamas = (semilla: number, tono: string, cubre: (x: number, y: number) => number, escama = 28, angulo = 0.12) =>
      descascarar(c, semilla + lado, [0, 0, w, alto], tono, (x, y) => cubre(px(x), y / alto), { escama, estira: 3.2, angulo, res: 0.8 });
    escamas(71, NEGRO, (x, y) => 0.98 * (1 - suave(x, 408, 438)) + 0.55 * (1 - suave(y, 0.3, 0.62)) * (1 - suave(x, 452, 474)), 46);
    escamas(83, NEGRO, (x, y) => 0.2 * suave(x, 418, 432) * (1 - suave(x, 446, 470)) * (1 - suave(y, 0.6, 0.85)), 34);
    // Manchas grises con sombra negra sobre la panza del ala
    const panza = (x: number, y: number) => suave(x, 434, 446) * (1 - suave(x, 456, 478)) * suave(y, 0.42, 0.62);
    escamas(91, NEGRO, (x, y) => 0.24 * panza(x, y), 34, -0.3);
    escamas(95, '#aeb4bb', (x, y) => 0.13 * panza(x, y), 30, -0.3);
    // Canto negro de todo el borde y remate de la punta
    c.fillStyle = NEGRO;
    c.fillRect(0, alto * 0.885, w, alto);
    c.fillRect(X(489), 0, w, alto);
    c.restore();
  }
});

/** Estrias verticales de la parabola, en bloques desfasados. */
const estrias = (oscuro: string, claro: string, color: boolean) => lienzo(512, 512, (c, w) => {
  const [filas, n] = [4, 9];
  for (let f = 0; f < filas; f++) {
    for (let k = -1; k <= n; k++) {
      const a = w / n;
      const x = (k + (f % 2) * 0.5) * a;
      const g = c.createLinearGradient(x, 0, x + a, 0);
      g.addColorStop(0, oscuro);
      g.addColorStop(0.5, claro);
      g.addColorStop(1, oscuro);
      c.fillStyle = g;
      c.fillRect(x, (f * w) / filas, a + 1, w / filas + 1);
    }
  }
}, color);
export const relieveParabola = () => estrias('#101010', '#f0f0f0', false);
export const brilloParabola = () => estrias('#8d959d', '#ffffff', true);

/** Tablero: vidrio negro con LCD verdoso apaisado, botonera y testigos a la derecha. */
export const texturaPantalla = () => lienzo(1024, 512, (c, w, h) => {
  c.fillStyle = '#090b0c';
  c.fillRect(0, 0, w, h);
  const lcd = c.createLinearGradient(150, 120, 700, 400);
  lcd.addColorStop(0, '#93a395');
  lcd.addColorStop(1, '#74867a');
  c.fillStyle = lcd;
  poligono(c, [[170, 128], [690, 128], [730, 372], [128, 372]]);
  c.fill();
  c.strokeStyle = '#1c2220';
  c.lineWidth = 7;
  c.stroke();
  // Segmentos oscuros: tacometro de barras, velocidad, marcha, bencina y odometro
  c.fillStyle = '#1d2622';
  for (let i = 0; i < 26; i++) c.fillRect(186 + i * 14.5, 190 - 34 * Math.sqrt((i + 1) / 26), 9, 14 + 24 * Math.sqrt((i + 1) / 26));
  c.textAlign = 'right';
  c.font = 'italic 700 150px "Courier New", monospace';
  c.fillText('0', 470, 326);
  c.textAlign = 'left';
  c.font = '700 28px Arial, sans-serif';
  c.fillText('km/h', 486, 322);
  c.font = '700 84px Arial, sans-serif';
  c.fillText('N', 196, 316);
  c.font = '700 32px "Courier New", monospace';
  c.fillText('ODO 012580', 206, 360);
  for (let i = 0; i < 6; i++) if (i < 5) c.fillRect(620, 330 - i * 24, 36 + i * 6, 16);
  // Botonera y testigos apagados
  const testigos = ['#1f6b3c', '#264f9c', '#1f6b3c', '#8a6414', '#8c241d'];
  testigos.forEach((t, i) => {
    c.fillStyle = '#15191b';
    c.beginPath();
    c.roundRect(770, 106 + i * 58, 150 - i * 10, 44, 8);
    c.fill();
    c.fillStyle = t;
    c.beginPath();
    c.arc(800, 128 + i * 58, 11, 0, 7);
    c.fill();
  });
  c.fillStyle = '#8b9196';
  c.font = '700 26px Arial, sans-serif';
  c.fillText('MODE', 300, 430);
  c.fillText('SET', 500, 430);
});

/** Copia un material y le pone la textura; sin DOM conserva el color liso. */
export function conMapa<M extends THREE.MeshStandardMaterial>(base: M, mapa: THREE.Texture | null): M {
  const m = base.clone() as M;
  if (mapa) {
    m.map = mapa;
    m.color.set(0xffffff);
  }
  return m;
}
