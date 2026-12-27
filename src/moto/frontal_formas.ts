/** Superficies curvas del frontal: rejillas de puntos con aristas vivas elegidas a mano y espesor real. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { normalesVivas, pt } from './base';
import type { Px, Px3 } from './base';

export type Rejilla = THREE.Vector3[][];
type FnUv = (p: THREE.Vector3, i: number, j: number) => [number, number];

/** Curva suave por los puntos que se quiebra solo en los indices `vivos`. */
export function curvaViva(p: THREE.Vector3[], pasos: number, vivos: number[] = []) {
  const cortes = [0, ...vivos.filter((i) => i > 0 && i < p.length - 1).sort((a, b) => a - b), p.length - 1];
  const salida = [p[0].clone()];
  for (let c = 1; c < cortes.length; c++) {
    const [a, b] = [cortes[c - 1], cortes[c]];
    const curva = new THREE.CatmullRomCurve3(p.slice(a, b + 1), false, 'centripetal');
    const total = (b - a) * pasos;
    for (let k = 1; k <= total; k++) salida.push(curva.getPoint(k / total));
  }
  return salida;
}

/** Subdivide una rejilla en ambos sentidos (i = filas, j = columnas). */
export function densificar(filas: Rejilla, pasosI: number, pasosJ: number, vivosI: number[] = [], vivosJ: number[] = []): Rejilla {
  const anchas = filas.map((f) => curvaViva(f, pasosJ, vivosJ));
  const columnas = anchas[0].map((_, j) => curvaViva(anchas.map((f) => f[j]), pasosI, vivosI));
  return columnas[0].map((_, i) => columnas.map((c) => c[i]));
}

/** Filas trazadas solo en el lado derecho (la primera columna es el centro) -> fila completa simetrica. */
export const simetrica = (filas: Px3[][]): Rejilla =>
  filas.map((f) => [...f.slice(1).reverse().map(([x, y, z]) => pt(x, y, -z)), ...f.map(([x, y, z]) => pt(x, y, z))]);
export const vivosSimetricos = (columnas: number, vivos: number[]) =>
  vivos.flatMap((j) => (j ? [columnas - 1 - j, columnas - 1 + j] : [columnas - 1]));

/** Malla desde triangulos con UV; se orienta sola hacia afuera (debe ser cerrada). */
function armar(tri: THREE.Vector3[], uv: number[], pliegue: number) {
  let volumen = 0;
  const cruz = new THREE.Vector3();
  for (let i = 0; i < tri.length; i += 3) volumen += tri[i].dot(cruz.crossVectors(tri[i + 1], tri[i + 2]));
  if (volumen < 0) {
    for (let i = 0; i < tri.length; i += 3) {
      [tri[i + 1], tri[i + 2]] = [tri[i + 2], tri[i + 1]];
      for (const k of [0, 1]) [uv[i * 2 + 2 + k], uv[i * 2 + 4 + k]] = [uv[i * 2 + 4 + k], uv[i * 2 + 2 + k]];
    }
  }
  const geo = new THREE.BufferGeometry().setFromPoints(tri);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return normalesVivas(geo, pliegue);
}

/** Normales de la rejilla, orientadas para alejarse de `interior`. */
export function normalesRejilla(r: Rejilla, cerrada: boolean, interior: THREE.Vector3) {
  const [ni, nj] = [r.length, r[0].length];
  const n = r.map((f, i) => f.map((_, j) => {
    const di = r[Math.min(i + 1, ni - 1)][j].clone().sub(r[Math.max(i - 1, 0)][j]);
    const [a, b] = cerrada ? [(j + nj - 1) % nj, (j + 1) % nj] : [Math.max(j - 1, 0), Math.min(j + 1, nj - 1)];
    return di.cross(r[i][b].clone().sub(r[i][a])).normalize();
  }));
  // Filas colapsadas en un punto (centro de un parche polar): usan la normal media de la vecina
  for (const [i, vecina] of [[0, 1], [ni - 1, ni - 2]]) {
    if (n[i].some((v) => v.lengthSq() < 0.5)) {
      const media = n[vecina].reduce((s, v) => s.add(v), new THREE.Vector3()).normalize();
      n[i] = n[i].map(() => media.clone());
    }
  }
  let signo = 0;
  r.forEach((f, i) => f.forEach((p, j) => { signo += n[i][j].dot(p.clone().sub(interior)); }));
  if (signo < 0) n.flat().forEach((v) => v.negate());
  return n;
}

export interface OpcionesCascaron {
  grosor?: number;
  /** Punto del lado de adentro: el espesor crece hacia el. */
  interior: THREE.Vector3;
  /** Las columnas dan la vuelta completa. */
  cerrada?: boolean;
  pliegue?: number;
  uv?: FnUv;
  /** UV fijo para la cara interior: evita que la grafica se vea por dentro. */
  uvDentro?: [number, number];
}

/** Lamina con espesor y canto redondeado a partir de una rejilla ya densa (cara exterior). */
export function cascaron(r: Rejilla, { grosor = 0.003, interior, cerrada = false, pliegue = 0.5, uv = (_p, i, j) => [i, j], uvDentro }: OpcionesCascaron) {
  const [ni, nj] = [r.length, r[0].length];
  const n = normalesRejilla(r, cerrada, interior);
  const dentro = r.map((f, i) => f.map((p, j) => p.clone().addScaledVector(n[i][j], -grosor)));
  const mapa = r.map((f, i) => f.map((p, j) => uv(p, i / (ni - 1), j / (cerrada ? nj : nj - 1))));
  const tri: THREE.Vector3[] = [];
  const uvs: number[] = [];
  type V = [THREE.Vector3, [number, number]];
  const cuadro = (a: V, b: V, c: V, d: V) => {
    for (const [p, q] of [a, b, c, a, c, d]) {
      tri.push(p.clone());
      uvs.push(...q);
    }
  };
  const fin = cerrada ? nj : nj - 1;
  for (let i = 0; i < ni - 1; i++) {
    for (let j = 0; j < fin; j++) {
      const k = (j + 1) % nj;
      const q = (m: Rejilla, a: number, b: number): V => [m[a][b], mapa[a][b]];
      cuadro(q(r, i, j), q(r, i + 1, j), q(r, i + 1, k), q(r, i, k));
      const d = (a: number, b: number): V => [dentro[a][b], uvDentro ?? mapa[a][b]];
      cuadro(d(i, j), d(i, k), d(i + 1, k), d(i + 1, j));
    }
  }
  // Canto: media cana entre la cara de afuera y la de adentro
  const canto = (ruta: [number, number][], vecino: (i: number, j: number) => [number, number], vuelta: boolean) => {
    const medio = ruta.map(([i, j]) => {
      const [vi, vj] = vecino(i, j);
      const afuera = r[i][j].clone().sub(r[vi][vj]).normalize();
      return r[i][j].clone().addScaledVector(n[i][j], -grosor / 2).addScaledVector(afuera, grosor * 0.4);
    });
    for (let s = 0; s < (vuelta ? ruta.length : ruta.length - 1); s++) {
      const t = (s + 1) % ruta.length;
      const [[ia, ja], [ib, jb]] = [ruta[s], ruta[t]];
      const [ua, ub] = [mapa[ia][ja], mapa[ib][jb]];
      cuadro([medio[s], ua], [medio[t], ub], [r[ib][jb], ub], [r[ia][ja], ua]);
      cuadro([dentro[ia][ja], ua], [dentro[ib][jb], ub], [medio[t], ub], [medio[s], ua]);
    }
  };
  const fila = Array.from({ length: nj }, (_, j) => j);
  const columna = Array.from({ length: ni }, (_, i) => i);
  canto(fila.map((j) => [0, j] as [number, number]).reverse(), (i, j) => [i + 1, j], cerrada);
  canto(fila.map((j) => [ni - 1, j]), (i, j) => [i - 1, j], cerrada);
  if (!cerrada) {
    canto(columna.map((i) => [i, 0]), (i, j) => [i, j + 1], false);
    canto(columna.map((i) => [i, nj - 1] as [number, number]).reverse(), (i, j) => [i, j - 1], false);
  }
  return armar(tri, uvs, pliegue);
}

/** Cuerpo en forma de rosca: anillos cerrados unidos en ciclo (marcos, biseles, mascara). */
export function rosca(anillos: Rejilla, pliegue = 0.5) {
  const tri: THREE.Vector3[] = [];
  const uvs: number[] = [];
  const [ni, nj] = [anillos.length, anillos[0].length];
  for (let i = 0; i < ni; i++) {
    for (let j = 0; j < nj; j++) {
      const [a, b] = [anillos[i], anillos[(i + 1) % ni]];
      const k = (j + 1) % nj;
      for (const p of [a[j], a[k], b[k], a[j], b[k], b[j]]) {
        tri.push(p.clone());
        uvs.push(i / ni, j / nj);
      }
    }
  }
  return armar(tri, uvs, pliegue);
}

/** Desplaza un contorno cerrado hacia afuera en su plano (inglete en las esquinas). */
export function desplazar(c: Px[], d: number): Px[] {
  const n = c.length;
  let area = 0;
  for (let i = 0; i < n; i++) area += c[i][0] * c[(i + 1) % n][1] - c[(i + 1) % n][0] * c[i][1];
  const s = Math.sign(area);
  return c.map(([x, y], i) => {
    const [a, b] = [c[(i + n - 1) % n], c[(i + 1) % n]];
    const e1 = new THREE.Vector2(x - a[0], y - a[1]).normalize();
    const e2 = new THREE.Vector2(b[0] - x, b[1] - y).normalize();
    const t = e1.clone().add(e2).normalize();
    const k = Math.min(2, 1 / Math.max(0.3, t.dot(e1)));
    return [x + t.y * s * d * k, y - t.x * s * d * k];
  });
}

/** Marco de seccion constante sobre un contorno; `perfil` = pares [afuera, alto] y `ubicar` lleva al espacio. */
export const marco = (contorno: Px[], perfil: Px[], ubicar: (u: number, v: number, w: number) => THREE.Vector3, pliegue = 0.6) =>
  rosca(perfil.map(([o, w]) => desplazar(contorno, o).map(([u, v]) => ubicar(u, v, w))), pliegue);

/** Poligono [x, y, radio] con esquinas redondeadas y lados subdivididos. */
export function redondeado(vertices: Px3[], tramoMax = 0.012, pasos = 5): Px[] {
  const n = vertices.length;
  const puntos: Px[] = [];
  const v = vertices.map(([x, y]) => new THREE.Vector2(x, y));
  for (let i = 0; i < n; i++) {
    const [a, p, b] = [v[(i + n - 1) % n], v[i], v[(i + 1) % n]];
    const r = Math.min(vertices[i][2], a.distanceTo(p) * 0.48, b.distanceTo(p) * 0.48);
    const [e, s] = [p.clone().lerp(a, r / a.distanceTo(p)), p.clone().lerp(b, r / b.distanceTo(p))];
    const curva = new THREE.QuadraticBezierCurve(e, p, s);
    for (let k = 0; k <= pasos; k++) puntos.push(curva.getPoint(k / pasos).toArray() as Px);
    const sigR = Math.min(vertices[(i + 1) % n][2], b.distanceTo(p) * 0.48);
    const largo = b.distanceTo(p) - r - sigR;
    const m = Math.floor(largo / tramoMax);
    for (let k = 1; k <= m; k++) puntos.push(s.clone().lerp(b, (k / (m + 1)) * (largo / s.distanceTo(b))).toArray() as Px);
  }
  return puntos;
}

/** Parche polar: rejilla desde `centro` hasta el contorno; `alto` da el relieve en cada punto. */
export const polar = (contorno: Px[], centro: Px, radios: number[], ubicar: (u: number, v: number, r: number) => THREE.Vector3): Rejilla =>
  radios.map((r) => contorno.map(([u, v]) => ubicar(centro[0] + (u - centro[0]) * r, centro[1] + (v - centro[1]) * r, r)));

export const rango = (n: number, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Une geometrias en una sola malla (iguala indices y atributos). */
export const unir = (geos: THREE.BufferGeometry[]) =>
  mergeGeometries(geos.map((g) => {
    const s = g.index ? g.toNonIndexed() : g;
    if (!s.getAttribute('uv')) s.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(s.getAttribute('position').count * 2), 2));
    return s;
  }));
