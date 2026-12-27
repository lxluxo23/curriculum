/** Tablero: capsula de instrumentos orientada al piloto, soporte elastico y mazo de cables. */
import * as THREE from 'three';
import { ambosLados, barra, cajaRedonda, enHorquilla, pieza, pt, tubo } from './base';
import type { Px } from './base';
import { cascaron, desplazar, marco, polar, redondeado, unir } from './frontal_formas';
import { texturaPantalla } from './frontal_graficas';
import { enFoco } from './frontal_foco';
import type { Materiales } from './materiales';
import { lienzo } from './texturas';

// a = derecha del piloto (z), b = hacia arriba por la cara, n = hacia los ojos del piloto
const CENTRO = pt(379.3, 83.5);
const B = new THREE.Vector3(Math.sin(0.95), Math.cos(0.95), 0);
const N = new THREE.Vector3(-Math.cos(0.95), Math.sin(0.95), 0);
const enTablero = (a: number, b: number, n: number) => new THREE.Vector3(0, 0, a).add(CENTRO).addScaledVector(B, b).addScaledVector(N, n);

/** Lleva al tablero una geometría hecha en ejes (derecha, arriba por la cara, hacia los ojos). */
const alTablero = (geo: THREE.BufferGeometry, a: number, b: number, n: number) =>
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), B, N).setPosition(enTablero(a, b, n)));

/** Altura de la cara frontal y ventana de la pantalla, corrida a la izquierda. */
const CARA = 0.0165;
const LCD = { a0: -0.068, a1: 0.04, b0: -0.0165, b1: 0.0265 };

/** Rótulos y símbolos de la cara, en décimas de milímetro desde el centro: apagados, apenas más claros que el plástico. */
const ZONA = { ancho: 0.17, alto: 0.1 };
const texturaRotulos = () => lienzo(1700, 1000, (c, w, h) => {
  c.translate(w / 2, h / 2);
  c.fillStyle = c.strokeStyle = '#4a4e52';
  c.lineWidth = 5;
  c.lineJoin = c.lineCap = 'round';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 34px Arial, sans-serif';
  c.fillText('SEL', 550, -312);
  c.fillText('MODE', 605, -119);
  const trazo = (p: number[][]) => {
    c.beginPath();
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.stroke();
  };
  for (const [x, s] of [[-560, -1], [545, 1]]) trazo([[-30, -13], [2, -13], [2, -32], [36, 0], [2, 32], [2, 13], [-30, 13]].map(([u, v]) => [x + s * u, 318 + v])); // intermitentes
  c.beginPath(); c.arc(437, 318, 25, -Math.PI / 2, Math.PI / 2); c.closePath(); c.stroke(); // luz alta
  for (const y of [-18, -6, 6, 18]) { c.beginPath(); c.moveTo(426, 318 + y); c.lineTo(400, 318 + y); c.stroke(); }
  c.font = '700 60px Arial, sans-serif';
  c.fillText('N', 653, 322);
});

export function crearTablero(g: THREE.Group, mat: Materiales) {
  // Carcasa poligonal: el canto de abajo deja una escotadura para la chapa de contacto
  const contorno = redondeado([
    [-0.022, 0.053, 0.007], [0.05, 0.05, 0.007], [0.084, 0.016, 0.008], [0.081, -0.032, 0.008], [0.071, -0.045, 0.006], [0.037, -0.045, 0.006], [0.0205, -0.0245, 0.005],
    [-0.0205, -0.0245, 0.005], [-0.037, -0.045, 0.007], [-0.069, -0.045, 0.007], [-0.084, -0.022, 0.008], [-0.0825, 0.03, 0.008],
  ], 0.04, 3);
  const lcd = redondeado([[LCD.a0, LCD.b1, 0.002], [LCD.a1, LCD.b1, 0.002], [LCD.a1, LCD.b0, 0.002], [LCD.a0, LCD.b0, 0.002]], 0.03, 2);
  const medio: Px = [(LCD.a0 + LCD.a1) / 2, (LCD.b0 + LCD.b1) / 2];

  // Losa frontal y cuerpo de atrás más chico, que cabe dentro de la visera
  const centro = (r: number, n: number) => contorno.map(([a, b]) => enTablero(a * r, b * r, n));
  pieza(g, 'tablero', cascaron([
    centro(0.001, -0.026), centro(0.45, -0.026), centro(0.72, -0.024), centro(0.78, -0.018), centro(0.8, 0.002), centro(0.97, 0.003), centro(1, 0.006), centro(1, 0.012), centro(0.98, 0.0155), centro(0.95, CARA), centro(0.5, CARA), centro(0.001, CARA),
  ], { interior: CENTRO, cerrada: true, grosor: 0.0015, pliegue: 0.5 }), mat.negroMate);
  // Reborde de la cara y junta entre las dos mitades
  pieza(g, 'tablero_marco', unir([
    marco(contorno, [[-0.0038, CARA - 0.001], [-0.0032, 0.0176], [-0.0018, 0.0176], [-0.0008, CARA - 0.002]], enTablero),
    marco(lcd, [[0, CARA - 0.001], [0.0016, 0.0192], [0.0032, 0.0192], [0.0046, CARA - 0.001]], enTablero),
  ]), mat.negroMate);
  pieza(g, 'tablero_junta', marco(contorno, [[-0.001, 0.0062], [0.0012, 0.0068], [0.0012, 0.0082], [-0.001, 0.0088]], enTablero), mat.goma);

  // Pantalla: toma solo la ventana de la gráfica compartida
  const uv = (p: THREE.Vector3): [number, number] => {
    const d = p.clone().sub(CENTRO);
    const [u, v] = [(d.z - LCD.a0) / (LCD.a1 - LCD.a0), (LCD.b1 - d.dot(B)) / (LCD.b1 - LCD.b0)];
    return [THREE.MathUtils.lerp(174, 686, u) / 1024, 1 - THREE.MathUtils.lerp(134, 367, v) / 512];
  };
  const imagen = texturaPantalla();
  const pantalla = new THREE.MeshStandardMaterial({ color: imagen ? 0xc4d6d2 : 0x74867f, roughness: 0.4, map: imagen });
  pieza(g, 'tablero_pantalla', cascaron(polar(desplazar(lcd, 0.0006), medio, [0.001, 1], (a, b) => enTablero(a, b, 0.0172)), { interior: CENTRO, cerrada: true, grosor: 0.001, uv }), pantalla);
  const claro = mat.vidrio.clone();
  claro.color.set(0x05070a);
  claro.opacity = 0.1;
  pieza(g, 'tablero_vidrio', cascaron(polar(desplazar(lcd, 0.0008), medio, [0.001, 1], (a, b) => enTablero(a, b, 0.0182)), { interior: CENTRO, cerrada: true, grosor: 0.0005 }), claro).castShadow = false;

  // Botones SEL y MODE en su marco, y ventanas de los testigos en relieve
  const placa = (a: number, b: number, ancho: number, alto: number, n0: number, n1: number, r = 0.001) =>
    alTablero(cajaRedonda(ancho, alto, n1 - n0, r, 1), a, b, (n0 + n1) / 2);
  const cuadro = (a: number, b: number, ancho: number, alto: number) => redondeado([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([u, v]) => [a + (u * ancho) / 2, b + (v * alto) / 2, 0.0015]), 0.1, 2);
  const BOTONES = [[0.055, 0.0215, 0.0135, 0.0092], [0.0605, 0.0024, 0.021, 0.0105]] as const;
  pieza(g, 'tablero_botones', unir(BOTONES.map(([a, b, x, y]) => placa(a, b, x, y, 0.015, 0.0196, 0.0014))), mat.goma);
  const TESTIGOS = [[-0.056, 0.02], [0.0545, 0.0345]] as const;
  pieza(g, 'tablero_relieves', unir([
    ...BOTONES.map(([a, b, x, y]) => marco(cuadro(a, b, x + 0.0016, y + 0.0016), [[0, CARA - 0.001], [0.0003, 0.0175], [0.0011, 0.0175], [0.0016, CARA - 0.001]], enTablero)),
    ...TESTIGOS.map(([a, x]) => marco(cuadro(a, -0.0318, x, 0.0125), [[0, CARA - 0.001], [0.0003, 0.0175], [0.0011, 0.0175], [0.0016, CARA - 0.001]], enTablero)),
  ]), mat.negroMate);
  const testigos = [-0.056, 0.0437, 0.0545, 0.0653];
  pieza(g, 'tablero_testigos', unir(testigos.map((a) => placa(a, -0.0318, 0.0098, 0.0092, 0.0155, 0.0172, 0.0007))), mat.goma);
  const mapa = texturaRotulos();
  if (mapa) {
    const rotulo = (a: number, b: number, x: number, y: number, n: number) => {
      const geo = new THREE.PlaneGeometry(x, y);
      const [pos, uvs] = [geo.getAttribute('position'), geo.getAttribute('uv')];
      for (let i = 0; i < pos.count; i++) uvs.setXY(i, 0.5 + (a + pos.getX(i)) / ZONA.ancho, 0.5 + (b + pos.getY(i)) / ZONA.alto);
      return alTablero(geo, a, b, n);
    };
    pieza(g, 'tablero_rotulos', unir([
      rotulo(0.055, 0.0312, 0.01, 0.005, CARA + 0.0002), rotulo(0.0605, 0.0119, 0.018, 0.005, CARA + 0.0002),
      ...testigos.map((a) => rotulo(a, -0.0318, 0.0092, 0.0086, 0.0174)),
    ]), new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.7 })).castShadow = false;
  }

  // Soporte: dos brazos con silentblock hasta la tija superior
  const [brazos, blocks]: THREE.BufferGeometry[][] = [[], []];
  ambosLados((s) => {
    const [arriba, abajo] = [enTablero(s * 0.036, -0.012, -0.024), enHorquilla(0.77, -0.02, s * 0.036)];
    brazos.push(barra(abajo, arriba, 0.0055, 0.0055, 12));
    blocks.push(barra(arriba.clone().lerp(abajo, 0.02), arriba.clone().lerp(abajo, 0.24), 0.0105, 0.0105, 18));
  });
  pieza(g, 'tablero_brazos', unir(brazos), mat.chasis);
  pieza(g, 'tablero_silentblocks', unir(blocks), mat.goma);

  // Mazo: sale del tablero, baja por delante de la tija y se reparte
  const salida = enTablero(0, -0.005, -0.024);
  pieza(g, 'tablero_conector', barra(salida, salida.clone().addScaledVector(N, -0.016), 0.012, 0.0095, 18), mat.goma);
  const boca = salida.clone().addScaledVector(N, -0.012);
  pieza(g, 'mazo_principal', tubo([boca, pt(387, 91, 0.004), pt(386, 104, 0.012), pt(388, 114, 0.018), pt(393, 126, 0.02), pt(396, 137, 0.02)], 0.0055, 9, 5), mat.cable);
  pieza(g, 'mazo_foco', tubo([boca, pt(389, 90, -0.006), pt(389, 100, -0.012), pt(390.5, 110, -0.006), enFoco(0, -0.0095, -0.106)], 0.0038, 7, 5), mat.cable);
  pieza(g, 'mazo_velocimetro', tubo([boca, pt(385, 92, -0.02), pt(385, 104, -0.034), pt(389, 118, -0.04), pt(395, 137, -0.036)], 0.0034, 7, 5), mat.cable);
  pieza(g, 'mazo_abrazaderas', unir([[0.35, 0], [0.62, 0]].map(([t]) => barra(pt(386 + t * 3, 88 + t * 26, 0.008 + t * 0.01), pt(386.3 + t * 3, 89.4 + t * 26, 0.0085 + t * 0.01), 0.0075, undefined, 12))), mat.negroMate);
}
