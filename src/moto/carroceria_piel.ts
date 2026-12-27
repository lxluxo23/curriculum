/**
 * Mallas de carrocería: paneles gruesos de canto redondeado sobre una superficie z = f(px, py)
 * (con pliegues, canales y escalones) y rejillas paramétricas para cuerpos curvos.
 */
import * as THREE from 'three';
import { ESCALA, pt } from './base';
import type { Lado, Px } from './base';

/** Superficie lateral: semiancho en metros en cada píxel de la foto. */
export type Superficie = (px: number, py: number) => number;

/** Detalle de relieve. `guias` son líneas donde la malla pone vértices para que el pliegue quede nítido. */
export interface Rasgo {
  f: Superficie;
  guias: Px[][];
}

// ──────────────────────────────────────────────── Distancias en la foto ──

/** Distancia con signo a una línea que se prolonga por ambas puntas: positiva a la derecha del avance. */
function distanciaLinea(linea: Px[], px: number, py: number) {
  let mejor = Infinity;
  let signo = 1;
  for (let i = 0; i < linea.length - 1; i++) {
    const [ax, ay] = linea[i];
    const [dx, dy] = [linea[i + 1][0] - ax, linea[i + 1][1] - ay];
    let t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    if (i > 0) t = Math.max(0, t);
    if (i < linea.length - 2) t = Math.min(1, t);
    const d = Math.hypot(px - ax - dx * t, py - ay - dy * t);
    if (d < mejor - 1e-9) {
      mejor = d;
      signo = Math.sign(dx * (py - ay) - dy * (px - ax)) || 1;
    }
  }
  return mejor * signo;
}

/** Distancia con signo a un contorno cerrado: positiva adentro. */
function distanciaContorno(c: Px[], px: number, py: number) {
  let mejor = Infinity;
  let dentro = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const [ax, ay] = c[j];
    const [bx, by] = c[i];
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    mejor = Math.min(mejor, (px - ax - dx * t) ** 2 + (py - ay - dy * t) ** 2);
    if (ay > py !== by > py && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) dentro = !dentro;
  }
  return Math.sqrt(mejor) * (dentro ? 1 : -1);
}

/** Línea paralela a `d` píxeles (aproximada, suficiente para guías). */
const paralela = (linea: Px[], d: number, cerrada = false) =>
  linea.map(([x, y], i): Px => {
    const n = linea.length;
    const a = linea[cerrada ? (i + n - 1) % n : Math.max(0, i - 1)];
    const b = linea[cerrada ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    return [x - (dy / l) * d, y + (dx / l) * d];
  });

/** Línea de carácter: desde la línea hacia su derecha la superficie cambia de pendiente. */
export const quiebre = (linea: Px[], pendiente: number, ancho = 1): Rasgo => ({
  f: (px, py) => {
    const d = (2 * distanciaLinea(linea, px, py)) / ancho;
    return pendiente * ESCALA * (ancho / 2) * (d > 30 ? d : Math.log1p(Math.exp(d)));
  },
  // Los pares lejanos dejan planas las caras vecinas: sin ellos el reflejo sale dentado junto al pliegue
  guias: [0, 1, -1, 2.3, -2.3].map((k) => paralela(linea, k * ancho)),
});

/** Canal (o nervio, con profundidad negativa) que sigue una línea. */
export const canal = (linea: Px[], profundidad: number, ancho = 0.6): Rasgo => ({
  f: (px, py) => -profundidad * Math.exp(-((distanciaContornoAbierto(linea, px, py) / ancho) ** 2)),
  guias: [-1.6 * ancho, -0.7 * ancho, 0, 0.7 * ancho, 1.6 * ancho].map((d) => paralela(linea, d)),
});

function distanciaContornoAbierto(l: Px[], px: number, py: number) {
  let mejor = Infinity;
  for (let i = 0; i < l.length - 1; i++) {
    const [ax, ay] = l[i];
    const [dx, dy] = [l[i + 1][0] - ax, l[i + 1][1] - ay];
    const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    mejor = Math.min(mejor, Math.hypot(px - ax - dx * t, py - ay - dy * t));
  }
  return mejor;
}

/** Zona elevada (o hundida, con alto negativo) de borde suavizado. */
export function zona(contorno: Px[], alto: number, ancho = 1): Rasgo {
  const c = redondear(contorno, 1.2);
  return {
    f: (px, py) => alto * THREE.MathUtils.smoothstep(distanciaContorno(c, px, py), -ancho / 2, ancho / 2),
    guias: [-ancho / 2, 0, ancho / 2].map((d) => { const p = paralela(c, d, true); return [...p, p[0]]; }),
  };
}

export const sumar = (base: Superficie, rasgos: Rasgo[], relieve = 0): Superficie =>
  (px, py) => rasgos.reduce((s, r) => s + r.f(px, py), base(px, py) + relieve);

// ─────────────────────────────────────────────────────── Panel redondeado ──

/** Redondea las esquinas de un contorno con curvas cuadráticas. */
function redondear(contorno: Px[], radio: number | number[]) {
  const n = contorno.length;
  return contorno.flatMap(([x, y], i): Px[] => {
    const r = typeof radio === 'number' ? radio : radio[i % radio.length];
    const [a, b] = [contorno[(i + n - 1) % n], contorno[(i + 1) % n]];
    const corte = (q: Px): Px => {
      const l = Math.hypot(q[0] - x, q[1] - y);
      const t = Math.min(r, l * 0.45) / l;
      return [x + (q[0] - x) * t, y + (q[1] - y) * t];
    };
    const [p, q] = [corte(a), corte(b)];
    const pasos = Math.max(3, Math.min(8, Math.ceil(r * 1.1)));
    return Array.from({ length: pasos + 1 }, (_, k): Px => {
      const t = k / pasos;
      return [0, 1].map((e) => (1 - t) ** 2 * p[e] + 2 * t * (1 - t) * [x, y][e] + t * t * q[e]) as Px;
    });
  });
}

/** Subdivide una línea para que ningún tramo supere `paso` píxeles. */
function subdividir(l: Px[], paso: number, cerrada: boolean) {
  const r: Px[] = [];
  for (let i = 0; i < l.length - (cerrada ? 0 : 1); i++) {
    const [a, b] = [l[i], l[(i + 1) % l.length]];
    const k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / paso);
    for (let j = 0; j < k; j++) r.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!cerrada) r.push(l[l.length - 1]);
  return r;
}

/** Triangulación de Delaunay (Bowyer-Watson barriendo en x). */
function delaunay(p: Px[]) {
  const n = p.length;
  const orden = p.map((_, i) => i).sort((a, b) => p[a][0] - p[b][0]);
  const q: Px[] = [...p, [-9000, -8000], [9500, -8000], [250, 12000]];
  type Tri = [a: number, b: number, c: number, cx: number, cy: number, r2: number];
  const circulo = (a: number, b: number, c: number): Tri => {
    const [ax, ay] = q[a];
    const [bx, by, dx, dy] = [q[b][0] - ax, q[b][1] - ay, q[c][0] - ax, q[c][1] - ay];
    const d = 2 * (bx * dy - by * dx) || 1e-12;
    const ux = (dy * (bx * bx + by * by) - by * (dx * dx + dy * dy)) / d;
    const uy = (bx * (dx * dx + dy * dy) - dx * (bx * bx + by * by)) / d;
    return [a, b, c, ax + ux, ay + uy, ux * ux + uy * uy];
  };
  let abiertos = [circulo(n, n + 1, n + 2)];
  const listos: Tri[] = [];
  for (const i of orden) {
    const [x, y] = q[i];
    const bordes = new Map<string, [number, number]>();
    abiertos = abiertos.filter((t) => {
      const dx = x - t[3];
      if (dx > 0 && dx * dx > t[5]) { listos.push(t); return false; }
      if (dx * dx + (y - t[4]) ** 2 >= t[5]) return true;
      for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) {
        if (!bordes.delete(`${b}_${a}`)) bordes.set(`${a}_${b}`, [a, b]);
      }
      return false;
    });
    for (const [a, b] of bordes.values()) abiertos.push(circulo(a, b, i));
  }
  return [...listos, ...abiertos].filter((t) => t[0] < n && t[1] < n && t[2] < n).map((t) => [t[0], t[1], t[2]]);
}

export interface OpcionesPiel {
  contorno: Px[];
  superficie: Superficie;
  /** Rasgos ya sumados en `superficie`, para poner vértices en sus líneas. */
  rasgos?: Rasgo[];
  grosor?: number;
  /** Cara interior propia (por defecto, paralela a `grosor` metros). */
  fondo?: Superficie;
  /** Radio de esquinas en planta, en píxeles (uno o uno por esquina). */
  esquina?: number | number[];
  /** Radio del canto en píxeles. */
  canto?: number;
  /** Tamaño de malla en píxeles. */
  paso?: number;
}

const suma = (acc: THREE.Vector3, v: THREE.Vector3, k: number) => acc.addScaledVector(v, k);

/** Panel de carrocería cerrado: cara exterior con canto redondeado, borde y cara interior. Lado derecho. */
export function piel({ contorno, superficie, rasgos = [], grosor = 0.004, fondo, esquina = 1.5, canto = 0.7, paso = 2.6 }: OpcionesPiel) {
  const borde = subdividir(redondear(contorno, esquina), Math.min(1.5, paso), true);
  const cx = borde.reduce((s, [x, y], i) => { const b = borde[(i + 1) % borde.length]; return s + x * b[1] - b[0] * y; }, 0);
  if (cx < 0) borde.reverse(); // en la foto (y hacia abajo) queda horario visto de frente

  const triangular = (tam: number, conDetalle: boolean) => {
    const puntos: Px[] = [...borde];
    const celdas = new Map<string, Px[]>();
    const clave = (x: number, y: number) => `${Math.floor(x / 3)}_${Math.floor(y / 3)}`;
    const anotar = (q: Px) => { const k = clave(q[0], q[1]); celdas.set(k, [...(celdas.get(k) ?? []), q]); };
    borde.forEach(anotar);
    const agregar = (x: number, y: number, sep: number, margen: number) => {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        for (const [a, b] of celdas.get(clave(x + i * 3, y + j * 3)) ?? []) if ((a - x) ** 2 + (b - y) ** 2 < sep * sep) return;
      }
      if (distanciaContorno(borde, x, y) < margen) return;
      puntos.push([x, y]);
      anotar([x, y]);
    };
    if (conDetalle) {
      for (const k of [0.12, 0.42, 1]) for (const [x, y] of paralela(borde, k * canto, true)) agregar(x, y, 0.07, k * canto * 0.93);
      for (const r of rasgos) for (const g of r.guias) for (const [x, y] of subdividir(g, 1.9, false)) agregar(x, y, 0.42, canto * 1.15);
    }
    const [xs, ys] = [borde.map((q) => q[0]), borde.map((q) => q[1])];
    for (let y = Math.min(...ys), f = 0; y < Math.max(...ys); y += tam * 0.866, f++) {
      for (let x = Math.min(...xs) + (f % 2) * tam * 0.5; x < Math.max(...xs); x += tam) agregar(x + Math.sin(f * 7 + x) * 0.05, y + Math.cos(x * 5) * 0.05, tam * 0.62, Math.max(tam * 0.4, canto * 1.9));
    }
    const caras = delaunay(puntos)
      // Solo un triángulo con sus tres vértices en el borde puede caer fuera del contorno
      .filter(([a, b, c]) => Math.max(a, b, c) >= borde.length || distanciaContorno(borde, (puntos[a][0] + puntos[b][0] + puntos[c][0]) / 3, (puntos[a][1] + puntos[b][1] + puntos[c][1]) / 3) > 0)
      .map(([a, b, c]) => {
        const [p, q, r] = [puntos[a], puntos[b], puntos[c]];
        const area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
        return area < 0 ? [a, b, c] : [a, c, b]; // antihorario en metros (y hacia arriba)
      });
    const dirigidas = new Set(caras.flatMap(([a, b, c]) => [`${a}_${b}`, `${b}_${c}`, `${c}_${a}`]));
    const libres = [...dirigidas].map((s) => s.split('_').map(Number)).filter(([a, b]) => !dirigidas.has(`${b}_${a}`));
    return { puntos, caras, libres };
  };

  const frente = triangular(paso, true);
  let dorso = triangular(paso * 3, false);
  if (dorso.libres.length !== frente.libres.length || dorso.libres.some(([a, b]) => a >= borde.length || b >= borde.length)) dorso = frente;

  const caida = (d: number) => (d >= canto ? 0 : canto * ESCALA * (1 - Math.sqrt(1 - (1 - Math.max(0, d) / canto) ** 2)));
  const zFrente = (x: number, y: number) => superficie(x, y) - caida(distanciaContorno(borde, x, y));
  const zDorso = fondo ?? ((x: number, y: number) => superficie(x, y) - grosor);

  const pos: number[] = [];
  const nor: number[] = [];
  const cara: number[] = []; // 1 = exterior (lleva gráfica), 0 = canto e interior (plástico negro)
  const indice: number[] = [];
  const cargar = (v: THREE.Vector3[], tris: number[][], exterior: number, exacta?: (i: number) => THREE.Vector3 | null) => {
    const normales = v.map(() => new THREE.Vector3());
    for (const [a, b, c] of tris) {
      const n = v[b].clone().sub(v[a]).cross(v[c].clone().sub(v[a])).normalize();
      for (const [i, j, k] of [[a, b, c], [b, c, a], [c, a, b]]) suma(normales[i], n, v[j].clone().sub(v[i]).angleTo(v[k].clone().sub(v[i])) || 0);
    }
    const inicio = pos.length / 3;
    v.forEach((q, i) => { pos.push(...q); nor.push(...(exacta?.(i) ?? normales[i].normalize())); cara.push(exterior); });
    for (const t of tris) indice.push(...t.map((i) => i + inicio));
  };
  const vFrente = frente.puntos.map(([x, y], i) => pt(x, y, i < borde.length ? superficie(x, y) - caida(0) : zFrente(x, y)));
  // Lejos del canto la normal sale de la función y no de la malla: los reflejos no copian los triángulos
  cargar(vFrente, frente.caras, 1, (i) => {
    const [x, y] = frente.puntos[i];
    return i >= borde.length && distanciaContorno(borde, x, y) > canto * 0.9 ? enSuperficie(superficie, x, y, 1).normal : null;
  });
  const vDorso = dorso.puntos.map(([x, y]) => pt(x, y, Math.min(zDorso(x, y), superficie(x, y) - 0.0012 - caida(0))));
  cargar(vDorso, dorso.caras.map(([a, b, c]) => [a, c, b]), 0);
  // Canto: vértices propios; las normales se suavizan a lo largo del contorno
  const m = frente.puntos.length;
  cargar([...vFrente, ...dorso.puntos.map((_, i) => vDorso[i])], frente.libres.flatMap(([a, b]) => [[b, a, a + m], [b, a + m, b + m]]), 0);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('exterior', new THREE.Float32BufferAttribute(cara, 1));
  geo.setIndex(indice);
  return limpiar(geo);
}

/** Quita vértices que ningún triángulo usa. */
function limpiar(geo: THREE.BufferGeometry) {
  const idx = geo.index!;
  const nuevo = new Map<number, number>();
  const orden: number[] = [];
  const indice = Array.from(idx.array, (i) => {
    let k = nuevo.get(i);
    if (k === undefined) { nuevo.set(i, (k = orden.length)); orden.push(i); }
    return k;
  });
  for (const [nombre, a] of Object.entries(geo.attributes)) {
    const datos = new Float32Array(orden.length * a.itemSize);
    orden.forEach((i, j) => { for (let e = 0; e < a.itemSize; e++) datos[j * a.itemSize + e] = a.getComponent(i, e); });
    geo.setAttribute(nombre, new THREE.BufferAttribute(datos, a.itemSize));
  }
  geo.setIndex(indice);
  return geo;
}

/** Copia de una geometría del lado derecho para el lado pedido (espejo en Z con las caras corregidas). */
export function paraLado(geo: THREE.BufferGeometry, lado: Lado) {
  const g = geo.clone();
  if (lado === 1) return g;
  g.scale(1, 1, -1);
  if (!g.index) g.setIndex(Array.from({ length: g.getAttribute('position').count }, (_, i) => i));
  const i = g.index!;
  for (let k = 0; k < i.count; k += 3) { const t = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, t); }
  return g;
}

/** Punto y normal exterior sobre una superficie, para apoyar pernos y calcomanías. */
export function enSuperficie(f: Superficie, px: number, py: number, lado: Lado, alza = 0) {
  const e = 0.4;
  const normal = new THREE.Vector3(-(f(px + e, py) - f(px - e, py)) / (2 * e * ESCALA), (f(px, py + e) - f(px, py - e)) / (2 * e * ESCALA), 1).normalize();
  const pos = pt(px, py, f(px, py)).addScaledVector(normal, alza);
  pos.z *= lado;
  normal.z *= lado;
  return { pos, normal };
}

// ───────────────────────────────────────────────── Rejillas paramétricas ──

/** Interpola filas de números (Catmull-Rom uniforme); u en [0, 1] recorre todas las filas. */
export function tabla(filas: readonly (readonly number[])[]) {
  const n = filas.length - 1;
  return (u: number) => {
    const s = Math.min(Math.max(u, 0), 1) * n;
    const i = Math.min(n - 1, Math.floor(s));
    const t = s - i;
    const [p0, p1, p2, p3] = [filas[Math.max(0, i - 1)], filas[i], filas[i + 1], filas[Math.min(n, i + 2)]];
    return p1.map((_, k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3));
  };
}

/**
 * Cuerpo cerrado a partir de anillos f(i, j): j da la vuelta y los extremos se tapan.
 * `grupo(j)` permite usar varios materiales por franjas.
 */
export function rejilla(nu: number, nv: number, f: (i: number, j: number) => THREE.Vector3, grupo?: (j: number) => number, uv?: (i: number, j: number) => Px) {
  const v: THREE.Vector3[] = [];
  const uvs: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    v.push(f(i, j % nv));
    uvs.push(...(uv ? uv(i, j) : [j / nv, i / nu]));
  }
  const id = (i: number, j: number) => i * (nv + 1) + j;
  const porGrupo: number[][] = [];
  const meter = (g: number, ...t: number[]) => (porGrupo[g] ??= []).push(...t);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const g = grupo?.(j) ?? 0;
    meter(g, id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i + 1, j));
  }
  for (const i of [0, nu]) {
    const c = v.push(Array.from({ length: nv }, (_, j) => v[id(i, j)]).reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(nv)) - 1;
    uvs.push(0.5, 0.5);
    for (let j = 0; j < nv; j++) meter(grupo?.(j) ?? 0, ...(i ? [c, id(i, j), id(i, j + 1)] : [c, id(i, j + 1), id(i, j)]));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(v);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const plano = porGrupo.flatMap((g) => g ?? []);
  // Orientación hacia afuera según el volumen con signo
  let vol = 0;
  for (let k = 0; k < plano.length; k += 3) vol += v[plano[k]].dot(new THREE.Vector3().crossVectors(v[plano[k + 1]], v[plano[k + 2]]));
  if (vol < 0) for (let k = 0; k < plano.length; k += 3) [plano[k], plano[k + 1]] = [plano[k + 1], plano[k]];
  geo.setIndex(plano);
  if (grupo) {
    let inicio = 0;
    porGrupo.forEach((g, k) => { geo.addGroup(inicio, g.length, k); inicio += g.length; });
  }
  geo.computeVertexNormals();
  // La costura j = 0 / j = nv comparte normal
  const n = geo.getAttribute('normal');
  for (let i = 0; i <= nu; i++) {
    const s = new THREE.Vector3().fromBufferAttribute(n, id(i, 0)).add(new THREE.Vector3().fromBufferAttribute(n, id(i, nv))).normalize();
    n.setXYZ(id(i, 0), s.x, s.y, s.z);
    n.setXYZ(id(i, nv), s.x, s.y, s.z);
  }
  return geo;
}
