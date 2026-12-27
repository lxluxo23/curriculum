/** Herramientas propias del equipaje: contornos redondeados, chapas curvas, espejo y union de mallas. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ESCALA, pt } from './base';
import type { Px } from './base';

/** Vertice de contorno con radio de esquina, todo en pixeles de la foto. */
export type Esquina = [px: number, py: number, radio: number];
export type Altura = (px: number, py: number) => number;

export const suave = (x: number, a: number, b: number) => THREE.MathUtils.smoothstep(x, a, b);

/**
 * Redondea las esquinas de varios contornos que se corresponden vertice a vertice y los muestrea con
 * la misma cantidad de puntos, para poder interpolar entre ellos. `paso` = separacion aproximada (px).
 */
export function muestrear(contornos: Esquina[][], paso: number, porEsquina = 6): Px[][] {
  const n = contornos[0].length;
  const tramos = contornos.map((c) => c.map(([x, y, r], i) => {
    const p = new THREE.Vector2(x, y);
    const [a, b] = [c[(i + n - 1) % n], c[(i + 1) % n]].map(([u, v]) => new THREE.Vector2(u - x, v - y));
    const medio = Math.acos(THREE.MathUtils.clamp(a.clone().normalize().dot(b.clone().normalize()), -1, 1)) / 2;
    const corte = Math.min(r / Math.tan(medio), a.length() * 0.49, b.length() * 0.49);
    return { p, ini: p.clone().addScaledVector(a.normalize(), corte), fin: p.clone().addScaledVector(b.normalize(), corte) };
  }));
  return tramos.map((t) => t.flatMap(({ p, ini, fin }, i) => {
    const sig = t[(i + 1) % n].ini;
    const largo = tramos[0][i].fin.distanceTo(tramos[0][(i + 1) % n].ini);
    const cortes = Math.max(1, Math.round(largo / paso));
    const curva = new THREE.QuadraticBezierCurve(ini, p, fin);
    return [
      ...curva.getPoints(porEsquina),
      ...Array.from({ length: cortes - 1 }, (_, k) => fin.clone().lerp(sig, (k + 1) / cortes)),
    ].map((v): Px => [v.x, v.y]);
  }));
}

export const redondear = (c: Esquina[], paso = 6, porEsquina = 5) => muestrear([c], paso, porEsquina)[0];

/** Normales 2D hacia afuera (en pixeles, y hacia abajo). */
export function normales2D(c: Px[]): Px[] {
  let area = 0;
  c.forEach(([x, y], i) => { const [u, v] = c[(i + 1) % c.length]; area += x * v - u * y; });
  const s = Math.sign(area);
  return c.map((_, i) => {
    const [a, b] = [c[(i + c.length - 1) % c.length], c[(i + 1) % c.length]];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    return [(s * dy) / l, (-s * dx) / l];
  });
}

/** Desplaza un contorno denso `d` pixeles hacia afuera (negativo = hacia adentro). */
export function desplazar(c: Px[], d: number): Px[] {
  const n = normales2D(c);
  return c.map(([x, y], i) => [x + n[i][0] * d, y + n[i][1] * d]);
}

export const mezclar = (a: Px[], b: Px[], t: number) =>
  a.map(([x, y], i): Px => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

/** Subdivide triangulos (indices sobre `v`) hasta que ningun lado supere `largo`; no deja grietas. */
function subdividir(v: THREE.Vector2[], caras: number[][], largo: number) {
  for (let pasada = 0; pasada < 7; pasada++) {
    const medios = new Map<number, number>();
    const medio = (a: number, b: number) => {
      if (v[a].distanceTo(v[b]) <= largo) return -1;
      const clave = Math.min(a, b) * 1e6 + Math.max(a, b);
      let i = medios.get(clave);
      if (i === undefined) medios.set(clave, (i = v.push(v[a].clone().lerp(v[b], 0.5)) - 1));
      return i;
    };
    const nuevas: number[][] = [];
    for (const [a, b, c] of caras) {
      const m = [medio(a, b), medio(b, c), medio(c, a)];
      const [ab, bc, ca] = m;
      const borde = [a, ab, b, bc, c, ca].filter((i) => i >= 0);
      if (borde.length === 6) nuevas.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      else {
        const inicio = Math.max(0, borde.indexOf(m.find((i) => i >= 0) ?? a));
        const r = [...borde.slice(inicio), ...borde.slice(0, inicio)];
        for (let i = 1; i < r.length - 1; i++) nuevas.push([r[0], r[i], r[i + 1]]);
      }
    }
    caras = nuevas;
    if (!medios.size) break;
  }
  return caras;
}

/**
 * Triangula un contorno con agujeros conservando todos sus puntos. Los puntos alineados se apartan antes
 * (earcut los descarta o arma astillas) y despues se reparten en abanico, asi el borde calza con las piezas vecinas.
 */
function triangular(contornos: THREE.Vector2[][]) {
  const v = contornos.flat();
  const siguientes = new Map<string, number[]>();
  const indices: number[][] = [];
  let base = 0;
  for (const c of contornos) {
    const n = c.length;
    const alineado = (i: number) => {
      const [a, b] = [c[(i + n - 1) % n], c[(i + 1) % n]];
      const u = b.clone().sub(a);
      return Math.abs(u.cross(c[i].clone().sub(a))) / u.length() < 1e-4;
    };
    const quedan = c.map((_, i) => i).filter((i) => !alineado(i));
    quedan.forEach((i, k) => {
      const fin = quedan[(k + 1) % quedan.length];
      const medio: number[] = [];
      for (let q = (i + 1) % n; q !== fin; q = (q + 1) % n) medio.push(base + q);
      if (!medio.length) return;
      siguientes.set(`${base + i}_${base + fin}`, medio);
      siguientes.set(`${base + fin}_${base + i}`, [...medio].reverse());
    });
    indices.push(quedan.map((i) => base + i));
    base += n;
  }
  const plano = indices.flat();
  const [fuera, ...agujeros] = indices.map((l) => l.map((i) => v[i]));
  const caras: number[][] = [];
  for (const t of THREE.ShapeUtils.triangulateShape(fuera, agujeros)) {
    const [a, b, c] = t.map((i) => plano[i]);
    const vuelta = [[a, b], [b, c], [c, a]].flatMap(([p, q]) => [p, ...(siguientes.get(`${p}_${q}`) ?? [])]);
    if (vuelta.length === 3) caras.push([a, b, c]);
    else {
      const centro = v.push(v[a].clone().add(v[b]).add(v[c]).divideScalar(3)) - 1;
      vuelta.forEach((p, i) => caras.push([centro, p, vuelta[(i + 1) % vuelta.length]]));
    }
  }
  return { v, caras };
}

export interface OpcionesChapa {
  altura: Altura;
  /** Distancia de la cara visible a la superficie `altura`, medida sobre la normal. */
  relieve?: number;
  grosor?: number;
  /** Radio del canto redondeado, en metros. */
  borde?: number;
  agujeros?: Px[][];
  /** Tamano maximo de triangulo, en pixeles. */
  malla?: number;
}

/**
 * Chapa que sigue la superficie z = altura(px, py), con canto redondeado y agujeros opcionales.
 * Las normales salen de la funcion, asi que el sombreado es continuo aunque la malla sea simple.
 */
export function chapa(contorno: Px[], { altura, relieve = 0, grosor = 0.004, borde = 0.0012, agujeros = [], malla = 6 }: OpcionesChapa) {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const xs = contorno.map((p) => p[0]);
  const ys = contorno.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];

  const normal = ([x, y]: Px) => {
    const e = 0.4;
    const k = 1 / (2 * e * ESCALA);
    return new THREE.Vector3(-(altura(x + e, y) - altura(x - e, y)) * k, (altura(x, y + e) - altura(x, y - e)) * k, 1).normalize();
  };
  interface Vertice { p: THREE.Vector3; n: THREE.Vector3; u: number; v: number }
  const vertice = (q: Px, n: THREE.Vector3, baja: number, nf = n): Vertice =>
    ({ p: pt(q[0], q[1], altura(q[0], q[1])).addScaledVector(n, relieve - baja), n: nf, u: (q[0] - x0) / (x1 - x0), v: 1 - (q[1] - y0) / (y1 - y0) });
  const [ab, ac] = [new THREE.Vector3(), new THREE.Vector3()];
  /** `haciaZ` fija la orientacion de las caras: en triangulos muy finos la normal no es confiable. */
  const tri = (a: Vertice, b: Vertice, c: Vertice, haciaZ = 0) => {
    const cruz = ab.subVectors(b.p, a.p).cross(ac.subVectors(c.p, a.p));
    const alDerecho = (haciaZ ? cruz.z * haciaZ : cruz.dot(a.n.clone().add(b.n).add(c.n))) >= 0;
    for (const { p, n, u, v } of alDerecho ? [a, b, c] : [a, c, b]) {
      pos.push(p.x, p.y, p.z);
      nor.push(n.x, n.y, n.z);
      uv.push(u, v);
    }
  };

  // Cantos: cuarto de circulo mas pared recta, tanto en el contorno como en los agujeros
  const interiores = [contorno, ...agujeros].map((c, i) => {
    const s = i ? -1 : 1;
    const n2 = normales2D(c);
    const base = desplazar(c, (-s * borde) / ESCALA).map((q) => normal(q));
    const PASOS = borde > 0 ? 3 : 0;
    const filas = Array.from({ length: PASOS + 2 }, (_, k) => {
      const pared = k > PASOS;
      // Sin canto, la pared exterior se sombrea como la cara: no asoma como un filo claro en la union
      const a = PASOS ? (Math.min(k, PASOS) / PASOS) * (Math.PI / 2) : pared && i ? Math.PI / 2 : 0;
      return c.map(([x, y], j) => {
        const d = (-s * borde * (1 - Math.sin(a))) / ESCALA;
        const lado = new THREE.Vector3(n2[j][0] * s, -n2[j][1] * s, 0);
        const nf = base[j].clone().multiplyScalar(Math.cos(a)).addScaledVector(lado, Math.sin(a)).normalize();
        return vertice([x + n2[j][0] * d, y + n2[j][1] * d], base[j], pared ? grosor : borde * (1 - Math.cos(a)), nf);
      });
    });
    for (let k = 0; k < filas.length - 1; k++) {
      c.forEach((_, j) => {
        const m = (j + 1) % c.length;
        tri(filas[k][j], filas[k][m], filas[k + 1][m]);
        tri(filas[k][j], filas[k + 1][m], filas[k + 1][j]);
      });
    }
    return desplazar(c, (-s * borde) / ESCALA).map(([x, y]) => new THREE.Vector2(x, y));
  });

  const { v, caras: gruesas } = triangular(interiores);
  const aVertice = (q: THREE.Vector2, baja: number, signo: number) => {
    const n = normal([q.x, q.y]);
    return vertice([q.x, q.y], n, baja, signo > 0 ? n : n.clone().negate());
  };
  const fondo = v.map((q) => aVertice(q, grosor, -1));
  for (const [a, b, c] of gruesas) tri(fondo[a], fondo[b], fondo[c], -1);
  const finas = subdividir(v, gruesas, malla);
  const cara = v.map((q) => aVertice(q, 0, 1));
  for (const [a, b, c] of finas) tri(cara[a], cara[b], cara[c], 1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return geo;
}

/** Superficie abierta por filas de puntos, cerrada alrededor, con normales suaves hacia afuera. */
export function piel(filas: THREE.Vector3[][]) {
  const n = filas[0].length;
  const indices: number[] = [];
  for (let i = 0; i < filas.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      const [a, b, c, d] = [i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j];
      indices.push(a, b, c, a, c, d);
    }
  }
  const puntos = filas.flat();
  const centro = new THREE.Box3().setFromPoints(puntos).getCenter(new THREE.Vector3());
  let volumen = 0;
  const [p, q, r] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < indices.length; i += 3) {
    p.copy(puntos[indices[i]]).sub(centro);
    q.copy(puntos[indices[i + 1]]).sub(centro);
    r.copy(puntos[indices[i + 2]]).sub(centro);
    volumen += p.dot(q.cross(r));
  }
  if (volumen < 0) for (let i = 0; i < indices.length; i += 3) [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
  const geo = new THREE.BufferGeometry().setFromPoints(puntos);
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Une geometrias en una sola malla (una llamada de dibujo). */
export function unir(...geos: THREE.BufferGeometry[]) {
  return mergeGeometries(geos.map((g) => {
    const s = g.index ? g.toNonIndexed() : g;
    const limpia = new THREE.BufferGeometry();
    const total = s.getAttribute('position').count;
    limpia.setAttribute('position', s.getAttribute('position'));
    limpia.setAttribute('normal', s.getAttribute('normal'));
    limpia.setAttribute('uv', s.getAttribute('uv') ?? new THREE.Float32BufferAttribute(new Float32Array(total * 2), 2));
    return limpia;
  }));
}

/** Copia reflejada en Z con las caras bien orientadas. `texto` invierte U para que se lea igual. */
export function espejo(geometria: THREE.BufferGeometry, texto = false) {
  const g = geometria.index ? geometria.toNonIndexed() : geometria.clone();
  for (const [nombre, atributo] of Object.entries(g.attributes)) {
    const a = atributo as THREE.BufferAttribute;
    if (nombre === 'position' || nombre === 'normal') for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i));
    if (nombre === 'uv' && texto) for (let i = 0; i < a.count; i++) a.setX(i, 1 - a.getX(i));
    const t = a.array;
    const k = a.itemSize;
    for (let i = 0; i < a.count; i += 3) {
      for (let c = 0; c < k; c++) [t[(i + 1) * k + c], t[(i + 2) * k + c]] = [t[(i + 2) * k + c], t[(i + 1) * k + c]];
    }
  }
  return g;
}

/** Bocallave: cilindro de cerradura con eje +Y (cuerpo, aro y ranura por separado). */
export function cerradura(r: number, alto: number) {
  const perfil = [[0, -0.004], [r * 1.35, -0.004], [r * 1.35, alto * 0.55], [r * 1.2, alto * 0.72], [r, alto * 0.72], [r, alto], [r * 0.86, alto + 0.0008], [0, alto + 0.0008]];
  const cuerpo = new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 20);
  const ranura = new THREE.BoxGeometry(r * 0.28, 0.002, r * 1.15).translate(0, alto + 0.0006, 0);
  return { cuerpo, ranura };
}
