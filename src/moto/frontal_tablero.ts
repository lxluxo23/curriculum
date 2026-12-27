/** Tablero: capsula de instrumentos orientada al piloto, soporte elastico y mazo de cables. */
import * as THREE from 'three';
import { ambosLados, barra, enHorquilla, pernos, pieza, pt, tubo } from './base';
import type { Px, Px3 } from './base';
import { cascaron, desplazar, marco, polar, rango, redondeado, rosca, unir } from './frontal_formas';
import { texturaPantalla } from './frontal_graficas';
import { enFoco } from './frontal_foco';
import type { Materiales } from './materiales';

// a = derecha del piloto (z), b = hacia arriba por la cara, n = hacia los ojos del piloto
const CENTRO = pt(380.5, 85.2);
const B = new THREE.Vector3(Math.sin(0.95), Math.cos(0.95), 0);
const N = new THREE.Vector3(-Math.cos(0.95), Math.sin(0.95), 0);
const enTablero = (a: number, b: number, n: number) => new THREE.Vector3(0, 0, a).add(CENTRO).addScaledVector(B, b).addScaledVector(N, n);

const simetrico = (medio: Px3[]): Px3[] => [...medio, ...[...medio].reverse().map(([x, y, r]) => [-x, y, r] as Px3)];

export function crearTablero(g: THREE.Group, mat: Materiales) {
  const contorno = redondeado(simetrico([[0.052, 0.046, 0.006], [0.084, 0.014, 0.008], [0.077, -0.024, 0.008], [0.05, -0.0455, 0.007]]), 0.012, 5);
  const visor = redondeado(simetrico([[0.047, 0.0395, 0.004], [0.0745, 0.0125, 0.005], [0.068, -0.0195, 0.005], [0.053, -0.031, 0.004]]), 0.012, 5);
  const anillo = (c: Px[], n: number) => c.map(([a, b]) => enTablero(a, b, n));

  // Cuerpo con canto redondeado; la tapa de atras se cierra hacia el centro
  const centro = (r: number, n: number) => contorno.map(([a, b]) => enTablero(a * r, b * r, n));
  pieza(g, 'tablero', cascaron([
    centro(0.001, -0.026), centro(0.45, -0.026), centro(0.82, -0.024), centro(0.9, -0.018), centro(0.97, 0), centro(1, 0.006), centro(1, 0.012), centro(0.98, 0.0155), centro(0.93, 0.0165), centro(0.5, 0.0165), centro(0.001, 0.0165),
  ], { interior: CENTRO, cerrada: true, grosor: 0.0015, pliegue: 0.6 }), mat.negroMate);

  // Marco brillante + pantalla hundida + vidrio
  pieza(g, 'tablero_marco', rosca([anillo(desplazar(visor, 0), 0.014), anillo(visor, 0.0205), anillo(desplazar(visor, 0.0012), 0.0215), anillo(desplazar(visor, 0.0045), 0.0205), anillo(desplazar(visor, 0.0065), 0.014)], 0.7), mat.negroBrillo);
  const uv = (p: THREE.Vector3): [number, number] => {
    const d = p.clone().sub(CENTRO);
    return [0.5 + d.z / 0.151, (d.dot(B) + 0.0322) / 0.073];
  };
  const imagen = texturaPantalla();
  const pantalla = new THREE.MeshStandardMaterial({ color: imagen ? 0xffffff : 0x4b5a50, roughness: 0.4, map: imagen, emissive: imagen ? 0xffffff : 0x000000, emissiveMap: imagen, emissiveIntensity: 0.08 });
  pieza(g, 'tablero_pantalla', cascaron(polar(desplazar(visor, 0.0006), [0, 0], rango(3), (a, b) => enTablero(a, b, 0.0185)), { interior: CENTRO, cerrada: true, grosor: 0.003, uv }), pantalla);
  const claro = mat.vidrio.clone();
  claro.color.set(0x05070a);
  claro.opacity = 0.16;
  const cristal = pieza(g, 'tablero_vidrio', cascaron(polar(desplazar(visor, 0.0008), [0, 0], rango(3), (a, b, r) => enTablero(a, b, 0.0203 + 0.0012 * (1 - r * r))), { interior: CENTRO, cerrada: true, grosor: 0.0006 }), claro);
  cristal.castShadow = false;

  // Dos botones de goma en el labio inferior y testigo central
  const botones = [-1, 1].map((s) => {
    const c = redondeado([[-0.0095, -0.0028, 0.003], [0.0095, -0.0028, 0.003], [0.0095, 0.0028, 0.003], [-0.0095, 0.0028, 0.003]], 0.02, 3).map(([a, b]) => [a + s * 0.024, b - 0.0385] as Px);
    const cc: Px = [s * 0.024, -0.0385];
    return cascaron([
      ...[0.001, 0.6, 0.9].map((r, i) => polar(c, cc, [r], (a, b) => enTablero(a, b, [0.0205, 0.0203, 0.0194][i]))[0]),
      ...[0.018, 0.0155].map((n) => anillo(c, n)),
    ], { interior: enTablero(cc[0], cc[1], 0.01), cerrada: true, grosor: 0.001, pliegue: 0.8 });
  });
  pieza(g, 'tablero_botones', unir(botones), mat.goma);
  pernos(g, 'tablero_tornillos', [[0.0755, -0.018], [-0.0755, -0.018], [0.0525, 0.0425], [-0.0525, 0.0425]].map(([a, b]) => ({ pos: enTablero(a * 1.0, b, 0.0165), normal: N })), mat.negroBrillo, 0.0024, 'allen');
  // Junta entre las dos mitades de la capsula
  pieza(g, 'tablero_junta', marco(contorno, [[-0.001, 0.0062], [0.0012, 0.0068], [0.0012, 0.0082], [-0.001, 0.0088]], enTablero), mat.goma);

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
