/**
 * Top case cuadrado de la moto real: cajon rectangular de paredes planas, tapa baja con cantoneras negras y
 * una plancha de aluminio que cruza el techo y dobla sobre los costados. Se modela derecho en su propio
 * grupo (X adelante, Y arriba, origen sobre la parrilla) y el grupo se inclina con ella.
 */
import * as THREE from 'three';
import { loft, pieza, uvCaja } from './base';
import type { Materiales } from './materiales';
import { ALTO_TAPA, COSTURA, R_FONDO, Y_BASE, Y_COSTURA, Y_ESCALON, Y_FONDO, anillo, crecer, plantaCuerpo } from './equipaje_topcase_forma';
import type { Planta } from './equipaje_topcase_forma';
import { crearBase, crearChapaInferior, crearCierre } from './equipaje_topcase_herrajes';
import { unir } from './equipaje_util';

function crearCuerpo() {
  const filas: [y: number, sobre: number][] = [
    ...Array.from({ length: 8 }, (_, i): [number, number] => [Y_FONDO + R_FONDO * (1 - Math.cos((i / 7) * (Math.PI / 2))), 0]),
    [Y_FONDO + R_FONDO + 0.005, 0], [Y_ESCALON - 0.009, 0], [Y_ESCALON - 0.0045, -0.0006], [Y_ESCALON - 0.003, -0.0035], // hombro del cajon inferior
    [Y_ESCALON - 0.001, -0.0035], [Y_ESCALON, 0.0012], [Y_ESCALON + 0.002, 0.0026], [Y_ESCALON + 0.006, 0.0026], // la franja superior vuela sobre el
    [Y_COSTURA - 0.014, 0.0012], [Y_COSTURA - 0.0095, 0.0012], [Y_COSTURA - 0.008, 0.0032], [Y_COSTURA - 0.0035, 0.0036], [Y_COSTURA - 0.002, 0.003], [Y_COSTURA - 0.0018, -0.002],
  ];
  return loft(filas.map(([y, sobre]) => anillo(plantaCuerpo(y, sobre), y)), 0.5);
}

// ── Tapa
const DESPLOME = { atras: 0.011, frente: 0.02, lado: 0.004 };
const R_FILO = 0.015; // canto superior delantero y trasero
const R_DOBLEZ = 0.034; // doblez de los costados

const cuarto = (h: number, r: number) => (h > ALTO_TAPA - r ? r - Math.sqrt(Math.max(0, r * r - (h - ALTO_TAPA + r) ** 2)) : 0);
const plantaTapa = (h: number): Planta => {
  const t = h / ALTO_TAPA;
  const filo = cuarto(h, R_FILO);
  const [x0, x1, w, r] = COSTURA;
  return [x0 + DESPLOME.atras * t + filo, x1 - DESPLOME.frente * t - filo, w - DESPLOME.lado * t - cuarto(h, R_DOBLEZ), Math.max(0.01, r - filo * 0.7)];
};
/** Alturas del doblez, repartidas en angulo. */
const DOBLEZ = Array.from({ length: 10 }, (_, i) => ALTO_TAPA - R_DOBLEZ + R_DOBLEZ * Math.sin((i / 9) * (Math.PI / 2)));

function crearTapaCaja() {
  const reborde: [h: number, d: number][] = [[0.0015, -0.002], [0.0016, 0.0025], [0.003, 0.004], [0.0075, 0.004], [0.009, 0.0025], [0.0092, 0]];
  return loft([
    ...reborde.map(([h, d]) => anillo(crecer(plantaTapa(h), d), Y_COSTURA + h)),
    ...[0.014, ...DOBLEZ].map((h) => anillo(plantaTapa(h), Y_COSTURA + h)),
  ], 0.5);
}

const crearJunta = () => loft([-0.004, 0.004].map((d) => anillo(crecer(COSTURA, -0.0015), Y_COSTURA + d)), 0.7);

/** Plancha de aluminio: cruza el techo entre los cantos negros y dobla hacia los dos costados. */
function crearPlancha() {
  const [x0, x1] = COSTURA;
  const GRUESO = 0.0014;
  const z0 = COSTURA[2] - DESPLOME.lado - R_DOBLEZ; // donde termina el techo plano
  const medio: { y: number; z: number; ny: number; nz: number; e: number }[] = [
    ...[0.0105, 0.014, ALTO_TAPA - R_DOBLEZ - 0.004].map((h) => ({ y: h, z: plantaTapa(h)[2], ny: 0, nz: 1, e: 1 })),
    ...DOBLEZ.map((h, i) => { const a = (i / 9) * (Math.PI / 2); return { y: h, z: plantaTapa(h)[2], ny: Math.sin(a), nz: Math.cos(a), e: 1 }; }),
    // En el techo la plancha se ensancha hasta los filos, con esquina redonda
    ...[0.05, 0.15, 0.3, 0.5, 0.75, 1, 1.4].map((k) => ({ y: ALTO_TAPA, z: z0 - k * 0.026, ny: 1, nz: 0, e: k >= 1 ? 0 : 1 - Math.sqrt(1 - (1 - k) ** 2) })),
  ];
  const seccion = [...medio, ...medio.map((p) => ({ ...p, z: -p.z, nz: -p.nz })).reverse()];
  return loft(seccion.map(({ y, z, ny, nz, e }) => {
    const a = x0 + DESPLOME.atras + R_FILO + 0.001 + e * 0.028;
    const b = x1 - DESPLOME.frente - R_FILO - 0.001 - e * 0.02;
    const p = (x: number, d: number) => new THREE.Vector3(x, Y_COSTURA + y + ny * d, z + nz * d);
    return [p(a, -0.003), p(a, GRUESO * 0.5), p(a + 0.0012, GRUESO), p(a + 0.004, GRUESO), p(b - 0.004, GRUESO), p(b - 0.0012, GRUESO), p(b, GRUESO * 0.5), p(b, -0.003)];
  }), 0.5);
}

/** Bloques rectangulares encajados en los cantos de la tapa: abrazan el filo y asoman sobre el techo. */
function crearBloques() {
  const bloques: THREE.BufferGeometry[] = [];
  const ranuras: THREE.BufferGeometry[] = [];
  const contorno = (adelante: boolean, sobre: number, vuelo: number) => {
    const s = adelante ? 1 : -1;
    const x = (h: number) => plantaTapa(h)[adelante ? 1 : 0];
    const filo = x(ALTO_TAPA - R_FILO);
    const [pie, alto] = [0.0105, ALTO_TAPA + sobre];
    const f = new THREE.Shape();
    f.moveTo(x(pie) + s * sobre, pie).lineTo(filo + s * sobre, ALTO_TAPA - R_FILO * 0.75);
    f.quadraticCurveTo(filo + s * (sobre - 0.0005), alto, filo - s * 0.009, alto);
    f.lineTo(filo - s * vuelo, alto).lineTo(filo - s * (vuelo + 0.002), ALTO_TAPA - 0.004).lineTo(x(pie) - s * 0.012, pie);
    return f;
  };
  const extruir = (f: THREE.Shape, z0: number, z1: number, b: number) =>
    new THREE.ExtrudeGeometry(f, { depth: z1 - z0 - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 6 }).translate(0, Y_COSTURA, z0 + b);
  for (const adelante of [false, true]) for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [0.116, 0.206] : [-0.206, -0.116];
    bloques.push(extruir(contorno(adelante, 0.0036, 0.02), a, b, 0.0012));
    // Junta oscura alrededor y ceja que asoma por el lado de afuera
    ranuras.push(extruir(contorno(adelante, 0.0006, 0.0215), a - 0.0028, b + 0.0028, 0.0002));
    const c = s * 0.2105;
    bloques.push(extruir(contorno(adelante, 0.0026, 0.012), c - 0.0016, c + 0.0016, 0.0006));
  }
  return { bloques: unir(...bloques), ranuras: unir(...ranuras) };
}

// ── Respaldo: una almohada gruesa y lisa apoyada en el canto delantero de la tapa
function crearRespaldo(padre: THREE.Group, mat: Materiales) {
  const vinilo = mat.asiento.clone();
  vinilo.color.set(0x1b1c1f);
  vinilo.roughness = 0.58;
  vinilo.bumpScale = 0.3;
  const W = 0.126;
  const perfil = new THREE.CatmullRomCurve3(
    ([[0.126, 0.394], [0.133, 0.416], [0.153, 0.429], [0.182, 0.428], [0.208, 0.415], [0.226, 0.39], [0.233, 0.36], [0.23, 0.332], [0.217, 0.315], [0.196, 0.309], [0.165, 0.315], [0.14, 0.35]] as const)
      .map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal');
  const linea = perfil.getPoints(44).slice(0, -1);
  const centro = new THREE.Vector3(0.166, 0.367, 0);
  const N = 16;
  const zs = Array.from({ length: 2 * N + 1 }, (_, i) => { const a = ((i - N) / N) * (Math.PI / 2) * 0.985; return Math.sign(a) * Math.abs(Math.sin(a)) ** 0.8 * W; });
  const secciones = zs.map((z) => {
    const k = (1 - Math.min(0.9999, Math.abs(z) / W) ** 6) ** (1 / 2.6);
    return linea.map((p) => centro.clone().lerp(p, k).setZ(z));
  });
  pieza(padre, 'topcase_respaldo', uvCaja(loft(secciones, 1.2), 0.05), vinilo);
}

/** Las secciones se trazaron a mayor escala; calzada con las fotos la caja mide 47 x 34 cm y va corrida hacia atras. */
const ESCALA_CAJA = 0.865;

export function crearTopCase(parrilla: THREE.Group, mat: Materiales, plastico: THREE.Material) {
  const padre = new THREE.Group();
  padre.name = 'top_case_caja';
  padre.scale.setScalar(ESCALA_CAJA);
  padre.position.set(-0.09, 0.0036 - Y_BASE * ESCALA_CAJA, 0);
  parrilla.add(padre);
  // La tapa es del mismo plastico, pero mas liso y satinado que el cajon
  const satinado = (plastico as THREE.MeshStandardMaterial).clone();
  satinado.color.set(0x131417);
  satinado.roughness = 0.42;
  satinado.bumpScale = 0.12;
  const aluminio = mat.plata.clone();
  aluminio.color.set(0xb9bdc2);
  aluminio.roughness = 0.42;

  const cajon = (plastico as THREE.MeshStandardMaterial).clone();
  cajon.color.set(0x232529);
  cajon.bumpScale = 0.2;

  crearBase(padre, cajon);
  pieza(padre, 'topcase_cuerpo', uvCaja(crearCuerpo(), 0.06), cajon);
  pieza(padre, 'topcase_junta', crearJunta(), mat.goma);
  const { bloques, ranuras } = crearBloques();
  pieza(padre, 'topcase_tapa', uvCaja(unir(crearTapaCaja(), bloques), 0.1), satinado);
  pieza(padre, 'topcase_ranuras', ranuras, mat.goma);
  pieza(padre, 'topcase_plancha', crearPlancha(), aluminio);
  crearRespaldo(padre, mat);
  crearCierre(padre, mat, satinado);
  crearChapaInferior(padre, mat, cajon);
}
