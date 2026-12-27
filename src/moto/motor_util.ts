/** Utilidades geometricas y materiales propios del motor (uso interno de los archivos motor_*.ts). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ESCALA, pernos, pieza, pt, uvCaja } from './base';
import type { Perno, Px } from './base';
import type { Materiales } from './materiales';

export type V2 = [x: number, y: number];
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const EJE_X = V(1, 0, 0);
export const EJE_Y = V(0, 1, 0);
export const EJE_Z = V(0, 0, 1);

export function crearMaterialesMotor(mat: Materiales) {
  return {
    ...mat,
    // Fundicion pintada de negro: el relieve se lee por el brillo de los cantos, no por aclarar el color
    motor: Object.assign(mat.motor.clone(), { color: new THREE.Color(0x16171a), metalness: 0.35, roughness: 0.42, bumpScale: 0.3 }),
    /** Tapas laterales: negro satinado algo mas oscuro y brillante que el carter. */
    tapa: new THREE.MeshPhysicalMaterial({ color: 0x08090a, roughness: 0.4, specularIntensity: 0.5, clearcoat: 1, clearcoatRoughness: 0.09 }),
    /** Fundición del cárter: gris muy oscuro y mate, distinta del negro de las tapas. */
    carter: Object.assign(mat.motor.clone(), { color: new THREE.Color(0x292929), metalness: 0.3, roughness: 0.55, bumpScale: 0.35 }),
    /** Pintura negra mate de las aletas: solo brilla su canto fresado. */
    aleta: new THREE.MeshStandardMaterial({ color: 0x0f1011, roughness: 0.72, metalness: 0.05 }),
    /** Plastico negro del cubrecarter. */
    protector: new THREE.MeshStandardMaterial({ color: 0x121315, roughness: 0.46, metalness: 0.1 }),
    /** Pintura termica del escape. */
    termico: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.5, metalness: 0.35 }),
    /** Protectores del escape: acero satinado claro. */
    acerado: new THREE.MeshStandardMaterial({ color: 0xbdc0c3, roughness: 0.42, metalness: 0.5 }),
    /** Palancas forjadas: negro satinado. */
    forja: new THREE.MeshStandardMaterial({ color: 0x212121, roughness: 0.36, metalness: 0.5 }),
    /** Canto fresado de las aletas. */
    canto: new THREE.MeshStandardMaterial({ color: 0xc6c7c8, roughness: 0.45, metalness: 0.5 }),
    /** Carcasa del motor de partida: gris oscuro satinado. */
    partida: new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.6, metalness: 0.35 }),
    /** Zamak envejecido del carburador. */
    zamak: new THREE.MeshStandardMaterial({ color: 0x363636, roughness: 0.52, metalness: 0.45 }),
  };
}
export type MaterialesMotor = ReturnType<typeof crearMaterialesMotor>;

/** Quita triangulos sin area (los que deja un torno en su eje) y deja solo las posiciones. */
function sinDegenerados(geo: THREE.BufferGeometry) {
  const p = geo.getAttribute('position').array;
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const util: number[] = [];
  for (let i = 0; i < p.length; i += 9) {
    a.fromArray(p, i); b.fromArray(p, i + 3).sub(a); c.fromArray(p, i + 6).sub(a);
    if (b.cross(c).lengthSq() > 1e-20) for (let k = 0; k < 9; k++) util.push(p[i + k]);
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(util, 3));
}

/**
 * Normales suavizadas ponderadas por area: las caras planas grandes quedan planas y los biseles
 * se ven redondos. Las aristas con angulo mayor a `pliegue` quedan vivas.
 */
export function suavizar(geometria: THREE.BufferGeometry, pliegue = 0.62) {
  const geo = sinDegenerados(geometria.index ? geometria.toNonIndexed() : geometria);
  const pos = geo.getAttribute('position');
  const caras = pos.count / 3;
  const area = new Float32Array(caras * 3);
  const unidad = new Float32Array(caras * 3);
  const vecinos = new Map<string, number[]>();
  const claves: string[] = [];
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let f = 0; f < caras; f++) {
    [a, b, c].forEach((v, k) => {
      v.fromBufferAttribute(pos, f * 3 + k);
      const clave = `${Math.round(v.x * 5e4)},${Math.round(v.y * 5e4)},${Math.round(v.z * 5e4)}`;
      claves.push(clave);
      const lista = vecinos.get(clave);
      if (lista) lista.push(f);
      else vecinos.set(clave, [f]);
    });
    const n = b.sub(a).cross(c.sub(a));
    n.toArray(area, f * 3);
    n.normalize().toArray(unidad, f * 3);
  }
  const normal = new Float32Array(pos.count * 3);
  const limite = Math.cos(pliegue);
  for (let i = 0; i < pos.count; i++) {
    const f = Math.floor(i / 3) * 3;
    a.set(0, 0, 0);
    for (const g of vecinos.get(claves[i])!) {
      const k = g * 3;
      if (unidad[f] * unidad[k] + unidad[f + 1] * unidad[k + 1] + unidad[f + 2] * unidad[k + 2] < limite) continue;
      a.add(b.set(area[k], area[k + 1], area[k + 2]));
    }
    if (a.lengthSq() < 1e-24) a.set(unidad[f], unidad[f + 1], unidad[f + 2]);
    a.normalize().toArray(normal, i * 3);
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  return geo;
}

/** Funde varias geometrias en una sola malla (una llamada de dibujo) con UV de grano. */
export function fundir(padre: THREE.Object3D, nombre: string, mat: THREE.Material, geos: THREE.BufferGeometry[]) {
  return pieza(padre, nombre, mergeGeometries(geos.map((g) => uvCaja(g, 0.07))), mat);
}

/** Forma cerrada con esquinas redondeadas; `radio` unico o por vertice. */
export function forma(puntos: V2[], radio: number | number[], destino: THREE.Path = new THREE.Shape()) {
  const v = puntos.map(([x, y]) => new THREE.Vector2(x, y));
  const n = v.length;
  v.forEach((p, i) => {
    const [antes, luego] = [v[(i + n - 1) % n], v[(i + 1) % n]];
    const r = typeof radio === 'number' ? radio : radio[i];
    const e = p.clone().lerp(antes, Math.min(0.499, r / p.distanceTo(antes)));
    const s = p.clone().lerp(luego, Math.min(0.499, r / p.distanceTo(luego)));
    if (i) destino.lineTo(e.x, e.y);
    else destino.moveTo(e.x, e.y);
    destino.quadraticCurveTo(p.x, p.y, s.x, s.y);
  });
  destino.closePath();
  return destino;
}
export const formaRect = (w: number, h: number, r: number, cx = 0, cy = 0) =>
  forma([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], r * 1.35) as THREE.Shape;

/** Contorno en pixeles de la foto -> metros. */
export const aMetros = (c: Px[]): V2[] => c.map(([x, y]) => { const p = pt(x, y); return [p.x, p.y]; });

interface OpcionesRelieve { bisel?: number; segmentos?: number; curva?: number; expandir?: number }

/** Extrusion entre z0 y z1 con cantos redondeados y normales limpias. */
export function relieve(f: THREE.Shape, z0: number, z1: number, { bisel = 0.004, segmentos = 3, curva = 4, expandir = 0 }: OpcionesRelieve = {}) {
  const [a, b] = [Math.min(z0, z1), Math.max(z0, z1)];
  const canto = Math.min(bisel, (b - a) / 2.05);
  return suavizar(new THREE.ExtrudeGeometry(f, {
    depth: b - a - 2 * canto, bevelEnabled: canto > 0, bevelThickness: canto, bevelSize: bisel,
    bevelOffset: expandir - bisel, bevelSegments: segmentos, curveSegments: curva,
  }).translate(0, 0, a + canto));
}
/** Lo mismo, con el contorno leido de la foto lateral (`radio` en pixeles). */
export const relievePx = (contorno: Px[], radio: number | number[], z0: number, z1: number, op?: OpcionesRelieve) =>
  relieve(forma(aMetros(contorno), typeof radio === 'number' ? radio * ESCALA : radio.map((r) => r * ESCALA)) as THREE.Shape, z0, z1, op);

/** Extrusion vertical: la forma se da en planta (x, -z) y sube de y0 a y1. */
export const losa = (f: THREE.Shape, y0: number, y1: number, op?: OpcionesRelieve) => relieve(f, y0, y1, op).rotateX(-Math.PI / 2);

/** Revolucion sobre un eje cualquiera. Perfil [radio, altura] desde la base hacia la punta. */
export function giro(perfil: V2[], pos: THREE.Vector3, eje = EJE_Z, caras = 32, pliegue = 0.62) {
  return suavizar(new THREE.LatheGeometry(perfil.map(([r, h]) => new THREE.Vector2(r, h)), caras), pliegue)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EJE_Y, eje.clone().normalize()))
    .translate(pos.x, pos.y, pos.z);
}
/** Cilindro con cantos redondeados entre dos puntos. */
export function vastago(a: THREE.Vector3, b: THREE.Vector3, r: number, caras = 18, canto = Math.min(0.0015, r * 0.3)) {
  const l = a.distanceTo(b);
  const c = Math.min(canto, l / 3);
  return giro([[0, 0], [r - c, 0], [r, c], [r, l - c], [r - c, l], [0, l]], a, b.clone().sub(a), caras, 0.9);
}
/** Anillo torico: cordones de soldadura, abrazaderas y labios. */
export const aro = (pos: THREE.Vector3, eje: THREE.Vector3, r: number, grueso: number, caras = 28, lados = 7) =>
  new THREE.TorusGeometry(r, grueso, lados, caras)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EJE_Z, eje.clone().normalize()))
    .translate(pos.x, pos.y, pos.z);

/** Tubo suave de alta resolucion con tapas. */
export function cano(curva: THREE.Curve<THREE.Vector3>, r: number, tramos: number, caras = 18) {
  const tapas = [0, 1].map((t) => {
    const p = curva.getPointAt(t);
    return new THREE.CircleGeometry(r, caras)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EJE_Z, curva.getTangentAt(t).multiplyScalar(t ? 1 : -1)))
      .translate(p.x, p.y, p.z);
  });
  return mergeGeometries([new THREE.TubeGeometry(curva, tramos, r, caras, false), ...tapas]);
}

/** Manguera o cable flexible. */
export const manguera = (puntos: THREE.Vector3[], r: number, caras = 8) => cano(new THREE.CatmullRomCurve3(puntos, false, 'centripetal'), r, puntos.length * 7, caras);

/** Resorte de traccion con ganchos rectos en ambos extremos. */
export function resorte(a: THREE.Vector3, b: THREE.Vector3, radio: number, alambre: number, vueltas: number) {
  const eje = b.clone().sub(a);
  const lado = new THREE.Vector3().crossVectors(eje, Math.abs(eje.z) > Math.abs(eje.x) ? EJE_X : EJE_Z).normalize();
  const otro = new THREE.Vector3().crossVectors(eje, lado).normalize();
  const puntos = [a.clone()];
  const n = vueltas * 8;
  for (let i = 0; i <= n; i++) {
    const g = (i / 8) * Math.PI * 2;
    puntos.push(a.clone().addScaledVector(eje, 0.2 + (0.6 * i) / n).addScaledVector(lado, Math.cos(g) * radio).addScaledVector(otro, Math.sin(g) * radio));
  }
  puntos.push(b.clone());
  return cano(new THREE.CatmullRomCurve3(puntos), alambre, n + 8, 4);
}

export interface OpcionesChapa {
  contorno: V2[];
  huecos?: V2[][];
  /** Superficie exterior: (u, v) en metros -> espacio. La normal es dF/du x dF/dv. */
  f: (u: number, v: number) => THREE.Vector3;
  grosor: number;
  /** Largo maximo de arista de la malla. */
  paso: number;
}

/** Mejora la triangulacion volteando diagonales hasta cumplir (casi) el criterio de Delaunay. */
function voltearAristas(v: THREE.Vector2[], caras: number[][]) {
  const cruz = (a: number, b: number, c: number) => (v[b].x - v[a].x) * (v[c].y - v[a].y) - (v[b].y - v[a].y) * (v[c].x - v[a].x);
  const coseno = (p: number, a: number, b: number) => {
    const [x1, y1, x2, y2] = [v[a].x - v[p].x, v[a].y - v[p].y, v[b].x - v[p].x, v[b].y - v[p].y];
    return (x1 * x2 + y1 * y2) / Math.sqrt((x1 * x1 + y1 * y1) * (x2 * x2 + y2 * y2));
  };
  const angulo = (p: number, a: number, b: number) => Math.acos(THREE.MathUtils.clamp(coseno(p, a, b), -1, 1));
  const t = caras.map((c) => [...c]);
  for (let vuelta = 0; vuelta < 8; vuelta++) {
    const dueno = new Map<string, number>();
    t.forEach((c, f) => c.forEach((a, k) => dueno.set(`${a}_${c[(k + 1) % 3]}`, f)));
    const tocadas = new Set<number>();
    for (let f = 0; f < t.length; f++) {
      for (let k = 0; k < 3 && !tocadas.has(f); k++) {
        const [a, b, c] = [t[f][k], t[f][(k + 1) % 3], t[f][(k + 2) % 3]];
        const g = dueno.get(`${b}_${a}`);
        if (g === undefined || tocadas.has(g)) continue;
        const d = t[g].find((x) => x !== a && x !== b)!;
        if (angulo(c, a, b) + angulo(d, a, b) <= Math.PI + 1e-6 || cruz(c, a, d) <= 1e-14 || cruz(d, b, c) <= 1e-14) continue;
        t[f] = [c, a, d];
        t[g] = [d, b, c];
        tocadas.add(f).add(g);
      }
    }
    if (!tocadas.size) break;
  }
  return t;
}

/** Chapa curva con perforaciones reales y normales calculadas sobre la superficie. */
export function chapa({ contorno, huecos = [], f, grosor, paso }: OpcionesChapa) {
  const v = [contorno, ...huecos].flat().map(([x, y]) => new THREE.Vector2(x, y));
  let caras = THREE.ShapeUtils.triangulateShape(contorno.map(([x, y]) => new THREE.Vector2(x, y)), huecos.map((h) => h.map(([x, y]) => new THREE.Vector2(x, y))));
  caras = caras.map(([a, b, c]) => (v[b].clone().sub(v[a]).cross(v[c].clone().sub(v[a])) > 0 ? [a, b, c] : [a, c, b]));
  for (let pasada = 0; pasada < 30; pasada++) {
    caras = voltearAristas(v, caras);
    // Solo se parte la arista mas larga de cada triangulo: evita astillas y mantiene la malla conforme
    const marcadas = new Map<string, number>();
    const clave = (a: number, b: number) => (a < b ? `${a}_${b}` : `${b}_${a}`);
    for (const [a, b, c] of caras) {
      const [i, j] = ([[a, b], [b, c], [c, a]] as const).reduce((m, q) => (v[q[0]].distanceToSquared(v[q[1]]) > v[m[0]].distanceToSquared(v[m[1]]) + 1e-12 ? q : m));
      if (v[i].distanceTo(v[j]) > paso && !marcadas.has(clave(i, j))) marcadas.set(clave(i, j), v.push(v[i].clone().lerp(v[j], 0.5)) - 1);
    }
    if (!marcadas.size) break;
    const nuevas: number[][] = [];
    for (const [a, b, c] of caras) {
      const [ab, bc, ca] = [clave(a, b), clave(b, c), clave(c, a)].map((k) => marcadas.get(k) ?? -1);
      const borde = [a, ab, b, bc, c, ca].filter((i) => i >= 0);
      if (borde.length === 6) nuevas.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      else {
        // Abanico desde un punto medio (nunca desde un vertice alineado con su lado)
        const inicio = ab >= 0 ? borde.indexOf(ab) : bc >= 0 ? borde.indexOf(bc) : Math.max(0, borde.indexOf(ca));
        const r = [...borde.slice(inicio), ...borde.slice(0, inicio)];
        for (let k = 1; k < r.length - 1; k++) nuevas.push([r[0], r[k], r[k + 1]]);
      }
    }
    caras = nuevas;
  }
  const e = 2e-4;
  const fuera = v.map((q) => f(q.x, q.y));
  const normales = v.map((q) => f(q.x + e, q.y).sub(f(q.x - e, q.y)).cross(f(q.x, q.y + e).sub(f(q.x, q.y - e))).normalize());
  const dentro = fuera.map((p, i) => p.clone().addScaledVector(normales[i], -grosor));
  const [pos, nor]: number[][] = [[], []];
  const poner = (p: THREE.Vector3, n: THREE.Vector3, s = 1) => { pos.push(p.x, p.y, p.z); nor.push(n.x * s, n.y * s, n.z * s); };
  const aristas = new Set(caras.flatMap(([a, b, c]) => [`${a}_${b}`, `${b}_${c}`, `${c}_${a}`]));
  for (const [a, b, c] of caras) {
    for (const i of [a, b, c]) poner(fuera[i], normales[i]);
    for (const i of [a, c, b]) poner(dentro[i], normales[i], -1);
    for (const [i, j] of [[a, b], [b, c], [c, a]]) {
      if (aristas.has(`${j}_${i}`)) continue;
      const n = fuera[j].clone().sub(fuera[i]).cross(normales[i]).normalize();
      for (const p of [fuera[i], dentro[i], dentro[j], fuera[i], dentro[j], fuera[j]]) poner(p, n);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geo;
}

/**
 * Cuerpo ovalado cerrado a lo largo de un eje, con normales exactas (sin manchas en los reflejos).
 * `perfil`: [avance, semialto, semiancho]; `punto` ubica cada valor en el espacio.
 */
export function ovalo(perfil: [number, number, number][], punto: (t: number, a: number, rv: number, rl: number) => THREE.Vector3, pasos = 3, caras = 36) {
  const riel = new THREE.CatmullRomCurve3(perfil.map(([t, rv, rl]) => V(t, rv, rl)), false, 'centripetal');
  const total = (perfil.length - 1) * pasos;
  const f = (s: number, a: number) => { const q = riel.getPoint(THREE.MathUtils.clamp(s, 0, 1)); return punto(q.x, a, q.y, q.z); };
  const [pos, nor, idx]: number[][] = [[], [], []];
  const e = 1e-3;
  for (let i = 0; i <= total; i++) {
    for (let j = 0; j <= caras; j++) {
      const [s, a] = [i / total, (j / caras) * Math.PI * 2];
      const n = f(s, a + e).sub(f(s, a - e)).cross(f(Math.min(1, s + e), a).sub(f(Math.max(0, s - e), a))).normalize();
      pos.push(...f(s, a).toArray());
      nor.push(...n.toArray());
    }
  }
  for (let i = 0; i < total; i++) for (let j = 0; j < caras; j++) {
    const [p, q] = [i * (caras + 1) + j, (i + 1) * (caras + 1) + j];
    idx.push(p, p + 1, q, p + 1, q + 1, q);
  }
  for (const s of [0, 1]) {
    const c = pos.length / 3;
    const centro = f(s, 0).add(f(s, Math.PI)).multiplyScalar(0.5);
    const n = centro.clone().sub(f(s ? 0.5 : 0.5, 0).add(f(0.5, Math.PI)).multiplyScalar(0.5)).normalize();
    pos.push(...centro.toArray());
    nor.push(...n.toArray());
    for (let j = 0; j <= caras; j++) { pos.push(...f(s, (j / caras) * Math.PI * 2).toArray()); nor.push(...n.toArray()); }
    for (let j = 0; j < caras; j++) idx.push(c, ...(s ? [c + 1 + j, c + 2 + j] : [c + 2 + j, c + 1 + j]));
  }
  const geo = new THREE.BufferGeometry().setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geo;
}

/** Puntos de una forma para usarla como contorno o hueco de `chapa`. */
export const puntosDe = (f: THREE.Path, curva = 5): V2[] => {
  const p = f.getPoints(curva).map((q): V2 => [q.x, q.y]);
  return p.filter(([x, y], i) => { const [a, b] = p[(i + p.length - 1) % p.length]; return Math.hypot(x - a, y - b) > 1e-6; });
};
export const circulo = (x: number, y: number, r: number, n = 14): V2[] =>
  Array.from({ length: n }, (_, i): V2 => [x + Math.cos((i / n) * Math.PI * 2) * r, y + Math.sin((i / n) * Math.PI * 2) * r]);

/**
 * Tornilleria del conjunto: junta todos los pernos de igual cabeza y material en una sola malla
 * instanciada (el tamano va en la escala de cada copia).
 */
export function crearTornilleria() {
  const grupos = new Map<string, { mat: THREE.Material; tipo: 'hex' | 'allen'; lista: (Perno & { r: number })[] }>();
  return {
    /** `padre` solo se usa para llevar posiciones locales a coordenadas de la moto. */
    poner(padre: THREE.Object3D, lista: Perno[], mat: THREE.Material, r: number, tipo: 'hex' | 'allen' = 'hex') {
      padre.updateMatrix();
      const clave = `${tipo}_${mat.uuid}`;
      const grupo = grupos.get(clave) ?? { mat, tipo, lista: [] };
      grupos.set(clave, grupo);
      for (const { pos, normal } of lista) grupo.lista.push({ pos: pos.clone().applyMatrix4(padre.matrix), normal: normal.clone().applyQuaternion(padre.quaternion), r });
    },
    montar(g: THREE.Object3D) {
      for (const { mat, tipo, lista } of grupos.values()) {
        const inst = pernos(g, `pernos_${tipo}`, lista, mat, 1, tipo);
        const [m, escala] = [new THREE.Matrix4(), new THREE.Matrix4()];
        lista.forEach(({ r }, i) => {
          inst.getMatrixAt(i, m);
          inst.setMatrixAt(i, m.multiply(escala.makeScale(r, r, r)));
        });
      }
    },
  };
}
export type Tornilleria = ReturnType<typeof crearTornilleria>;
