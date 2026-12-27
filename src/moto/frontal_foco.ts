/** Foco angular en forma de escudo e intermitentes en hoja. La mascara vive en su propio archivo. */
import * as THREE from 'three';
import { ambosLados, barra, loft, loftSuave, normalesVivas, pieza, pt, tubo } from './base';
import type { Px } from './base';
import { cascaron, curvaViva, densificar, desplazar, marco, polar, rango, unir } from './frontal_formas';
import type { Rejilla } from './frontal_formas';
import { brilloParabola, relieveParabola } from './frontal_graficas';
import { crearMascara } from './frontal_mascara';
import { materialRombos } from './texturas';
import type { Materiales } from './materiales';

// ───────────────────────────────────────────────────────── Marco de trabajo ──
// Coordenadas del foco: u = z de la moto, v = hacia arriba por la cara, w = hacia adelante.
const ORIGEN = pt(414.7, 110);
const ARRIBA = new THREE.Vector3(-0.29, 0.957, 0);
const FRENTE = new THREE.Vector3(0.957, 0.29, 0);
export const enFoco = (u: number, v: number, w: number) =>
  new THREE.Vector3(0, 0, u).add(ORIGEN).addScaledVector(ARRIBA, v).addScaledVector(FRENTE, w);

/** Curvatura del vidrio: abombado y con las puntas de arriba muy echadas hacia atras. */
export const altoLente = (u: number, v: number) => 0.013 - 5.5 * u * u - 1.3 * v * v;

/** Medio contorno del vidrio, del centro de arriba al de abajo. Los indices 2 y 5 son la punta y el codo de abajo. */
const MEDIO_LENTE: Px[] = [[0, 0.031], [0.054, 0.041], [0.11, 0.067], [0.099, 0.021], [0.0885, -0.018], [0.0785, -0.051], [0.05, -0.0825], [0.039, -0.0895], [0, -0.094]];

/** Medio anillo -> anillo cerrado y denso, con quiebres en el centro de arriba y en las puntas. */
export function anilloCompleto(medio: THREE.Vector3[]) {
  const n = medio.length;
  const izquierda = medio.slice(1, -1).reverse().map((p) => new THREE.Vector3(p.x, p.y, -p.z));
  return curvaViva([...medio, ...izquierda, medio[0]], 4, [2, 5, 2 * n - 7, 2 * n - 4]).slice(0, -1);
}
export const CONTORNO_LENTE: Px[] = anilloCompleto(MEDIO_LENTE.map(([u, v]) => new THREE.Vector3(0, v, u))).map((p) => [p.z, p.y]);

// ──────────────────────────────────────────────────────────────────── Foco ──

/** Vidrio aun mas limpio que el comun: deja ver el reflector sin velo. */
function cristalClaro(mat: Materiales) {
  const m = mat.vidrio.clone();
  m.color.set(0x8fa0b0);
  m.opacity = 0.09;
  m.envMapIntensity = 3;
  return m;
}

const R_CUENCO = 0.05;
const C_CUENCO: Px = [0, -0.0245];

function crearFoco(g: THREE.Group, mat: Materiales) {
  const cromoFoco = mat.cromo.clone();
  cromoFoco.roughness = 0.13;
  cromoFoco.color.set(0xf4f7fb);
  cromoFoco.emissive.set(0x4a5157);
  const estriado = cromoFoco.clone();
  estriado.bumpMap = relieveParabola();
  estriado.bumpScale = 5;
  estriado.map = brilloParabola();

  // Cuenco parabolico con estrias verticales
  const circulo: Px[] = rango(47, 0, Math.PI * 2 * (47 / 48)).map((a) => [C_CUENCO[0] + Math.cos(a) * R_CUENCO, C_CUENCO[1] + Math.sin(a) * R_CUENCO]);
  const fondo = (r: number) => -0.06 + 0.048 * r * r;
  const cuenco = cascaron(polar(circulo, C_CUENCO, rango(6, 0.2, 1), (u, v, r) => enFoco(u, v, fondo(r))), {
    interior: enFoco(0, 0, -0.2), cerrada: true, grosor: 0.0015,
    uv: (p) => {
      const d = p.clone().sub(ORIGEN);
      return [0.5 + d.z / 0.104, 0.5 + (d.dot(ARRIBA) - C_CUENCO[1]) / 0.104];
    },
  });
  pieza(g, 'foco_parabola', cuenco, estriado);

  // Contorno facetado: del aro del cuenco al borde del vidrio, en planos que alternan de altura
  const borde = desplazar(CONTORNO_LENTE, -0.001).filter((_, i) => i % 2 === 0);
  const facetas: Rejilla = ([[0, 0], [0.4, 0.0055], [0.75, -0.005], [1, 0]] as Px[]).map(([t, dw], fila) => borde.map((p, i) => {
    const a = Math.atan2(p[1] - C_CUENCO[1], p[0] - C_CUENCO[0]);
    const [cu, cv] = [C_CUENCO[0] + Math.cos(a) * R_CUENCO, C_CUENCO[1] + Math.sin(a) * R_CUENCO];
    const espacio = Math.min(1, Math.hypot(p[0] - cu, p[1] - cv) / 0.03); // sin relieve donde casi no hay lugar
    const w = THREE.MathUtils.lerp(-0.0125, altoLente(p[0], p[1]) - 0.013, t) + dw * espacio * ((i + fila) % 2 ? 1 : -0.6);
    return enFoco(cu + (p[0] - cu) * t, cv + (p[1] - cv) * t, w);
  }));
  // Mas satinado que el cuenco: de cerca se lee claro, no como un espejo del estudio
  const facetado = cromoFoco.clone();
  facetado.metalness = 0.55;
  facetado.roughness = 0.22;
  facetado.emissive.set(0x3a4045);
  pieza(g, 'foco_facetas', cascaron(facetas, { interior: enFoco(0, 0, -0.2), cerrada: true, grosor: 0.0012, pliegue: 0.05 }), facetado);
  // Dos dardos cromados por lado que apuntan a la oreja, y el diamante bajo el cuenco
  const dardo = (s: number, a: Px, b: Px, ancho: number) => {
    const w = (u: number, v: number) => altoLente(u, v) - 0.006;
    const d = new THREE.Vector2(b[0] - a[0], b[1] - a[1]).normalize();
    const corte = (p: Px, k: number) => ([[k, -0.007], [0, 0.0005], [-k, -0.007]] as Px[]).map(([n, h]) => enFoco(s * (p[0] - d.y * n), p[1] + d.x * n, w(p[0], p[1]) + h));
    return loft([corte(a, ancho), corte([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ancho * 0.62), corte(b, 0.0004)], 0.1);
  };
  pieza(g, 'foco_dardos', unir([1, -1].flatMap((s) => [
    dardo(s, [0.047, 0.016], [0.099, 0.052], 0.0042), dardo(s, [0.057, -0.002], [0.097, 0.041], 0.0036), dardo(s, [0.044, 0.018], [0.056, -0.012], 0.0022),
    dardo(s, [0.046, -0.054], [0.071, -0.026], 0.003),
  ])), cromoFoco);
  pieza(g, 'foco_aro', marco(circulo, [[-0.0022, -0.0135], [-0.0012, -0.0085], [0.0012, -0.0078], [0.0034, -0.0095], [0.0036, -0.0145]], enFoco), cromoFoco);

  // Ampolleta H4: casquillo, ampolla y escudo sujeto por dos patas
  const eje = (a: number, b: number, r: number, r2 = r, caras = 20) => barra(enFoco(0, C_CUENCO[1], a), enFoco(0, C_CUENCO[1], b), r, r2, caras);
  pieza(g, 'ampolleta_base', unir([eje(-0.066, -0.054, 0.0145), eje(-0.054, -0.05, 0.0095, 0.007)]), mat.acero);
  const cristal = new THREE.MeshPhysicalMaterial({ color: 0xfff6dd, roughness: 0.08, clearcoat: 1, emissive: 0x6b5a34 });
  pieza(g, 'ampolleta', new THREE.CapsuleGeometry(0.0062, 0.018, 5, 14).rotateZ(-Math.PI / 2 + 0.294), cristal, enFoco(0, C_CUENCO[1], -0.04));
  const escudo = new THREE.LatheGeometry([[0, 0.006], [0.006, 0.0055], [0.0105, 0.003], [0.0122, -0.001], [0.0122, -0.009], [0.0112, -0.009], [0.0108, -0.001], [0, 0.003]].reverse().map(([a, b]) => new THREE.Vector2(a, b)), 28)
    .rotateZ(-Math.PI / 2 + 0.294);
  const c = enFoco(0, C_CUENCO[1], -0.025);
  const patas = [-1, 1].map((s) => tubo([enFoco(s * 0.0116, C_CUENCO[1], -0.031), enFoco(s * 0.016, C_CUENCO[1], -0.045), enFoco(s * 0.0165, C_CUENCO[1], -0.0605)], 0.0009, 6, 4));
  pieza(g, 'ampolleta_escudo', unir([normalesVivas(escudo.translate(c.x, c.y, c.z), 0.6), ...patas]), mat.cromo);

  // Vidrio transparente: un cascaron delgado, sin sombra para que el fondo se vea iluminado
  const vidrio = pieza(g, 'foco_vidrio', cascaron(polar(CONTORNO_LENTE, [0, -0.004], rango(6), (u, v) => enFoco(u, v, altoLente(u, v))), {
    interior: enFoco(0, 0, -0.2), cerrada: true, grosor: 0.0018,
  }), cristalClaro(mat));
  vidrio.castShadow = false;
  // Bisel negro + filete cromado del borde
  const sobreVidrio = (u: number, v: number, w: number) => enFoco(u, v, altoLente(u, v) + w);
  pieza(g, 'foco_filete', marco(CONTORNO_LENTE, [[-0.0055, -0.014], [-0.0055, -0.0022], [-0.0003, -0.0018], [-0.0003, -0.014]], sobreVidrio), cromoFoco);
  pieza(g, 'foco_bisel', marco(CONTORNO_LENTE, [[-0.0008, -0.016], [-0.0008, 0.0006], [0.0002, 0.0014], [0.002, 0.0016], [0.0034, 0.0006], [0.0038, -0.016]], sobreVidrio, 0.4), mat.negroMate);

  // Carcasa trasera con conector y tapa de goma
  const tras = [[1.03, -0.017], [1.05, -0.045], [0.75, -0.075], [0.45, -0.086]].map(([k, w]) =>
    rango(23, 0, Math.PI * 2 * (23 / 24)).map((a) => enFoco(C_CUENCO[0] + Math.cos(a) * R_CUENCO * k, C_CUENCO[1] + Math.sin(a) * R_CUENCO * k, w)));
  // Es un vaso: por dentro sigue de largo detras de la parabola
  const vaso = cascaron(densificar(tras.map((r) => [...r, r[0]]), 3, 1).map((r) => r.slice(0, -1)), { interior: enFoco(0, C_CUENCO[1], -0.03), cerrada: true, grosor: 0.002 });
  pieza(g, 'foco_carcasa', vaso, mat.negroMate);
  pieza(g, 'foco_goma', unir([eje(-0.1, -0.082, 0.02, 0.027, 24), eje(-0.112, -0.098, 0.011, 0.012, 16)]), mat.goma);
}

// ─────────────────────────────────────────────────────────── Intermitentes ──

function crearIntermitentes(g: THREE.Group, mat: Materiales) {
  const centro = pt(391, 107);
  const rombos = materialRombos();
  ambosLados((s) => {
    // Seccion en D: x adelante, y arriba; se afina hacia la punta y se echa atras
    const est: [z: number, h: number, d: number][] = [[0.158, 0.009, 0.7], [0.166, 0.0145, 0.95], [0.18, 0.0165, 1], [0.2, 0.0125, 0.85], [0.218, 0.0068, 0.55], [0.229, 0.0016, 0.18]];
    const punto = (z: number, x: number, y: number) => centro.clone().add(new THREE.Vector3(x - (z - 0.158) * 0.28, y - (z - 0.158) * 0.05, s * z));
    const medio = (fondo: number, k: number) => est.map(([z, h, d]) =>
      rango(8).map((t) => { const a = Math.PI * (t - 0.5); return punto(z, Math.cos(a) * fondo * d, Math.sin(a) * h * k); }));
    const cerrar = (r: Rejilla) => loftSuave(r, 5, 1, 0.9);
    pieza(g, 'intermitente_del', cerrar(medio(-0.017, 1.14)), mat.negroMate);
    const reflector = est.slice(1, 5).map(([z, h, d]) => rango(6).map((t) => { const a = Math.PI * (t - 0.5); return punto(z, Math.cos(a) * 0.0032 * d, Math.sin(a) * h * 0.86); }));
    const panal = loftSuave(reflector, 4, 1);
    const pos = panal.getAttribute('position');
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) uv.set([(Math.abs(pos.getZ(i)) - 0.158) / 0.072, 0.5 + (pos.getY(i) - centro.y) / 0.036], i * 2);
    panal.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    pieza(g, 'intermitente_del_reflector', panal, rombos);
    const lente = pieza(g, 'intermitente_del_lente', cascaron(densificar(medio(0.0125, 1), 5, 1), { interior: punto(0.185, -0.02, 0), grosor: 0.001 }), mat.vidrio);
    lente.castShadow = false;
    // Vastago de goma con anillos
    const [a, b] = [pt(394, 106, s * 0.088), punto(0.163, -0.004, 0)];
    const anillos = rango(16).map((t) => {
      const r = 0.0066 + (t > 0.15 && t < 0.8 ? (Math.round(t * 16) % 2) * 0.0017 : 0.0016);
      const p = a.clone().lerp(b, t);
      return rango(13, 0, Math.PI * 2 * (13 / 14)).map((q) => p.clone().add(new THREE.Vector3(Math.cos(q) * r, Math.sin(q) * r * 0.9, 0)));
    });
    pieza(g, 'intermitente_del_brazo', loftSuave(anillos, 2, 1, 0.9), mat.goma);
    pieza(g, 'intermitente_del_cable', tubo([a.clone().lerp(b, 0.3).add(new THREE.Vector3(-0.004, 0, 0)), pt(388, 109, s * 0.098), pt(388, 106, s * 0.076), pt(390, 104, s * 0.04), enFoco(0, C_CUENCO[1], -0.108)], 0.0022, 6, 4), mat.cable);
  });
}

export function crearCara(g: THREE.Group, mat: Materiales) {
  crearFoco(g, mat);
  crearMascara(g, mat);
  crearIntermitentes(g, mat);
}
