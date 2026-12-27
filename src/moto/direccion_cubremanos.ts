/** Cubremanos delgados y abiertos: banda que vuelve a la punta, placas caladas en triangulos y tira de LED ambar. */
import * as THREE from 'three';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { ambosLados, loft, pernos, pieza } from './base';
import type { Lado, Perno, Px } from './base';
import type { Materiales } from './materiales';
import { V, barrido, enBar, forma, fundir, materialSatinado, redondear, revolucion } from './direccion_comun';

/** Arista entre banda y carcasa: [dx, dy, z, alto de la banda], desde el soporte interior a la punta. */
const ARISTA: [number, number, number, number][] = [
  [0.006, 0.0825, 0.166, 0.017], [0.036, 0.073, 0.182, 0.02], [0.065, 0.061, 0.218, 0.0205], [0.078, 0.052, 0.27, 0.021], [0.077, 0.046, 0.33, 0.022], [0.06, 0.045, 0.388, 0.024],
  [0.028, 0.049, 0.421, 0.027], [-0.018, 0.057, 0.435, 0.028], [-0.08, 0.069, 0.4385, 0.029], [-0.131, 0.079, 0.438, 0.028], [-0.147, 0.082, 0.437, 0.022],
];
const ABAJO = V(0, -1, 0);

function crearRiel(s: Lado) {
  const curva = new THREE.CatmullRomCurve3(ARISTA.map(([x, y, z]) => enBar(x, y, s * z)), false, 'centripetal');
  curva.arcLengthDivisions = 400;
  const largo = curva.getLength();
  /** Punto del riel a `d` metros, con la normal horizontal hacia afuera. */
  const en = (d: number) => {
    const u = THREE.MathUtils.clamp(d / largo, 0, 1);
    const t = curva.getTangentAt(u);
    return { p: curva.getPointAt(u), avance: t, fuera: V(t.z * s, 0, -t.x * s).normalize() };
  };
  return { curva, largo, en };
}
type Riel = ReturnType<typeof crearRiel>;

/**
 * Dobla una lamina dibujada en (distancia, altura) sobre el riel. `caida` = cuanto se recuesta hacia el puno.
 * Las normales se transforman con el marco local, asi la superficie queda lisa aunque la malla sea gruesa.
 */
function doblar(f: THREE.Shape, riel: Riel, s: Lado, n0: number, n1: number, caida: (v: number) => number, bisel = 0.0008, detalle = 0.036) {
  const plana = new THREE.ExtrudeGeometry(f, { depth: n1 - n0 - 2 * bisel, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 1, curveSegments: 3 }).translate(0, 0, n0 + bisel);
  const densa = new TessellateModifier(detalle, 8).modify(plana);
  const [pos, nor] = [densa.getAttribute('position'), densa.getAttribute('normal')];
  const [P, N]: [number[], number[]] = [[], []];
  for (let i = 0; i < pos.count; i++) {
    // En el lado derecho el marco (avance, arriba, fuera) es zurdo: se invierte el orden del triangulo.
    const k = s > 0 ? i + [0, 1, -1][i % 3] : i;
    const { p, fuera, avance } = riel.en(pos.getX(k));
    const v = pos.getY(k);
    P.push(...p.addScaledVector(fuera, pos.getZ(k) - caida(v)).add(V(0, v, 0)).toArray());
    const recuesta = (caida(v + 1e-4) - caida(v)) / 1e-4;
    const arriba = V(0, 1, 0).addScaledVector(fuera, -recuesta).normalize();
    const cara = fuera.clone().add(V(0, recuesta, 0)).normalize();
    N.push(...avance.multiplyScalar(nor.getX(k)).addScaledVector(arriba, nor.getY(k)).addScaledVector(cara, nor.getZ(k)).normalize().toArray());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return geo;
}

/** Banda inferior: perfil con canto redondeado que envuelve hasta la punta del manubrio. */
function banda(s: Lado) {
  const curva = new THREE.CatmullRomCurve3(ARISTA.map(([x, y, z]) => enBar(x, y, s * z)), false, 'centripetal');
  const N = 32;
  return loft(Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    const c = u * (ARISTA.length - 1);
    const k = Math.min(ARISTA.length - 2, Math.floor(c));
    const punta = Math.min(1, 0.55 + Math.min(i, N - i) * 0.3);
    const h = THREE.MathUtils.lerp(ARISTA[k][3], ARISTA[k + 1][3], c - k) * punta;
    const t = curva.getTangent(u);
    const n = V(t.z * s, 0, -t.x * s).normalize();
    const medio = curva.getPoint(u).addScaledVector(ABAJO, h / 2 / punta);
    return ([[-0.0068, 0.44], [-0.005, 0.5], [0.0006, 0.5], [0.0024, 0.45], [0.0032, 0.36], [0.0032, -0.3], [0.002, -0.43], [-0.001, -0.5], [-0.006, -0.5], [-0.0085, -0.45], [-0.0085, -0.35]] as Px[])
      .map(([a, b]) => medio.clone().addScaledVector(n, a).add(V(0, b * h, 0)));
  }), 0.55);
}

/** Placas delgadas sobre y bajo la banda, recostadas hacia el puno y caladas con tres triangulos cada una. */
function carcasa(riel: Riel, s: Lado) {
  const calar = (placa: THREE.Shape, d: number, v: number, k: number, y: number) => {
    const t = redondear(([[-0.0085, 0.0075], [0.0085, -0.0065], [-0.0025, -0.0065]] as Px[]).map(([a, b]): Px => [d + a * k, v + b * k * y]), 0.0014, 2);
    placa.holes.push(new THREE.Path((y > 0 ? t.reverse() : t).map(([a, b]) => new THREE.Vector2(a, b))));
  };
  const alta = forma(redondear([[0.02, -0.004], [0.385, -0.004], [0.36, 0.01], [0.31, 0.021], [0.24, 0.0275], [0.14, 0.0285], [0.075, 0.021], [0.03, 0.008]], 0.012, 3));
  for (const [d, k] of [[0.105, 0.8], [0.157, 0.95], [0.212, 1.1]]) calar(alta, d, 0.0135, k, 1);
  const baja = forma(redondear([[0.055, -0.013], [0.1, -0.034], [0.17, -0.049], [0.25, -0.051], [0.31, -0.038], [0.365, -0.015]], 0.012, 3));
  for (const [d, k] of [[0.165, 0.8], [0.217, 1], [0.27, 1]]) calar(baja, d, -0.034, k, -1);
  return fundir([
    doblar(alta, riel, s, -0.0065, -0.0035, (v) => Math.max(0, v) * 0.95),
    doblar(baja, riel, s, -0.0075, -0.0045, (v) => Math.max(0, -0.016 - v) * 0.8),
  ]);
}

/** Cinta de canto redondeado sobre la banda, afinada en los extremos. */
function cinta(riel: Riel, d0: number, d1: number, v: number, medio: number, n0: number, n1: number) {
  const N = 18;
  const m = (n0 + n1) / 2;
  return loft(Array.from({ length: N + 1 }, (_, i) => {
    const borde = Math.min(i, N - i);
    const h = medio * (borde === 0 ? 0.55 : borde === 1 ? 0.92 : 1);
    const { p, fuera } = riel.en(d0 + (d1 - d0) * (borde === 1 ? (i === 1 ? 0.012 : 0.988) : i / N));
    return ([[n0, -h], [m, -h], [n1, -h * 0.86], [n1, h * 0.86], [m, h], [n0, h]] as Px[]).map(([n, y]) => p.clone().addScaledVector(fuera, n).add(V(0, v + y, 0)));
  }), 0.45);
}

function crearLed(g: THREE.Group, riel: Riel, mat: Materiales, marfil: THREE.Material, chipsMat: THREE.Material) {
  const [d0, d1, v] = [0.075, 0.3, -0.0098];
  pieza(g, 'cubremanos_led_marco', cinta(riel, d0, d1, v, 0.0082, 0.001, 0.0042), mat.negroMate);
  pieza(g, 'cubremanos_led', cinta(riel, d0 + 0.002, d1 - 0.002, v, 0.0068, 0.002, 0.0049), marfil);
  const N = 10;
  const chips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0085, 0.0058, 0.0014), chipsMat, N);
  chips.name = 'cubremanos_led_chips';
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const { p, fuera } = riel.en(d0 + 0.0125 + (i / (N - 1)) * (d1 - d0 - 0.025));
    o.position.copy(p).addScaledVector(fuera, 0.005).add(V(0, v, 0));
    o.quaternion.setFromUnitVectors(V(0, 0, 1), fuera);
    o.updateMatrix();
    chips.setMatrixAt(i, o.matrix);
  }
  g.add(chips);
  pieza(g, 'cubremanos_led_lente', cinta(riel, d0 + 0.0012, d1 - 0.0012, v, 0.0072, 0.0046, 0.0068), mat.vidrio).castShadow = false;
}

export function crearCubremanos(g: THREE.Group, mat: Materiales) {
  const lista: Perno[] = [];
  // Tira apagada: resina marfil con los LED ambar a la vista
  const marfil = new THREE.MeshStandardMaterial({ color: 0xc4b08c, emissive: 0x120d06, roughness: 0.45 });
  const chipsMat = new THREE.MeshStandardMaterial({ color: 0x9a5a28, emissive: 0x1a0c02, roughness: 0.3 });
  const satinado = materialSatinado();
  ambosLados((s) => {
    const riel = crearRiel(s);
    pieza(g, 'cubremanos', carcasa(riel, s), satinado);
    pieza(g, 'cubremanos_banda', banda(s), mat.negroMate);
    crearLed(g, riel, mat, marfil, chipsMat);
    // Soporte de aluminio: abrazadera al manubrio y brazo hasta el extremo interior
    const eje = V(-0.04, 0.105, 0.112 * s).normalize();
    const c = enBar(-0.032, 0.092, s * 0.157);
    const abrazadera = revolucion([[0, -0.0085], [0.0142, -0.0085], [0.0152, -0.0075], [0.0152, 0.0075], [0.0142, 0.0085], [0, 0.0085]], 18)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), eje)).translate(c.x, c.y, c.z);
    pieza(g, 'cubremanos_fijacion', fundir([
      abrazadera,
      barrido([enBar(-0.02, 0.086, s * 0.157), enBar(-0.01, 0.08, s * 0.161), enBar(0.004, 0.076, s * 0.167), enBar(0.024, 0.068, s * 0.178)], [[0.008, 0.006], [0.0085, 0.0055], [0.009, 0.0055], [0.006, 0.0045]], 10, 4),
    ]), mat.negroMate);
    const { p, fuera } = riel.en(0.014);
    lista.push({ pos: p.clone().addScaledVector(fuera, 0.0055).add(V(0, -0.0085, 0)), normal: fuera });
  });
  pernos(g, 'pernos_cubremanos', lista, mat.acero, 0.0068, 'allen');
}
