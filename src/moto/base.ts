/**
 * base.ts — Medidas, sistema de coordenadas y utilidades geométricas compartidas.
 *
 * EJES (metros, regla de la mano derecha)
 *   +X = adelante   +Y = arriba   +Z = lado derecho de la moto (el del escape)
 *   Y = 0 es el suelo · X = 0 es el punto medio entre ejes · Z = 0 es el plano de simetría
 *
 * TRAZADO
 *   Las siluetas están calcadas de la foto lateral de referencia (578 × 346 px).
 *   `pt(px, py, z)` convierte un píxel de esa foto a metros, así que para ajustar una
 *   pieza basta con abrir la foto, leer el píxel y cambiar el número.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ───────────────────────────────────────────────────────────── Configuración ──

export type Variante = 'azul' | 'roja';

export interface OpcionesMoto {
  variante?: Variante;
  /** Giro del manubrio en radianes (+ = izquierda). Se limita a ±GIRO_MAX. */
  giro?: number;
  /** Maletas laterales y top case. La parrilla se mantiene siempre. */
  maletas?: boolean;
}

export const COLOR_CARENADO: Record<Variante, number> = { azul: 0x0a11b4, roja: 0xd0101c };

/** Escala de la foto: 294 px entre ejes = 1,40 m. */
export const ESCALA = 1.4 / 294;
export const PX_CENTRO = 305;
export const PY_SUELO = 320;

export const EJE_DEL = new THREE.Vector3(0.7, 0.325, 0);
export const EJE_TRA = new THREE.Vector3(-0.7, 0.315, 0);

/** Tope de dirección a cada lado, en radianes. */
export const GIRO_MAX = 0.4;

/** Ángulo de lanzamiento de la horquilla y distancia entre barras y eje de dirección. */
export const LANZAMIENTO = THREE.MathUtils.degToRad(27);
export const AVANCE_TIJAS = 0.05;
export const Z_BARRA = 0.112;

export type Px = [px: number, py: number];
export type Px3 = [px: number, py: number, z: number];
export type Lado = 1 | -1;

// ─────────────────────────────────────────────────── Utilidades geométricas ──

/** Píxel de la foto lateral → metros. */
export const pt = (px: number, py: number, z = 0) =>
  new THREE.Vector3((px - PX_CENTRO) * ESCALA, (PY_SUELO - py) * ESCALA, z);

/** Punto sobre la horquilla: `t` metros desde el eje hacia arriba, `atras` hacia el piloto. */
export const enHorquilla = (t: number, atras = 0, z = 0) =>
  new THREE.Vector3(
    EJE_DEL.x - Math.sin(LANZAMIENTO) * t - Math.cos(LANZAMIENTO) * atras,
    EJE_DEL.y + Math.cos(LANZAMIENTO) * t - Math.sin(LANZAMIENTO) * atras,
    z,
  );

export const ambosLados = (fn: (lado: Lado) => void) => {
  fn(1);
  fn(-1);
};

export const interpolar = (x: number, x0: number, x1: number, y0: number, y1: number) =>
  THREE.MathUtils.lerp(y0, y1, THREE.MathUtils.smoothstep(x, x0, x1));

export function pieza(
  padre: THREE.Object3D,
  nombre: string,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos?: THREE.Vector3,
  rotZ = 0,
) {
  const malla = new THREE.Mesh(geo, mat);
  malla.name = nombre;
  if (pos) malla.position.copy(pos);
  malla.rotation.z = rotZ;
  malla.castShadow = malla.receiveShadow = true;
  padre.add(malla);
  return malla;
}

/**
 * Normales suaves que respetan las aristas de más de `pliegue` radianes. toCreasedNormals agrupa
 * vértices en celdas de 1 cm, enormes a escala de metros: se calcula en milímetros para no mezclar vecinos.
 */
export const normalesVivas = (geo: THREE.BufferGeometry, pliegue: number) =>
  toCreasedNormals(geo.scale(1000, 1000, 1000), pliegue).scale(0.001, 0.001, 0.001);

/** Arma una malla cerrada desde triángulos, con normales hacia afuera y aristas vivas. */
export function solido(tri: THREE.Vector3[], pliegue = 0.6) {
  let volumen = 0;
  for (let i = 0; i < tri.length; i += 3) {
    volumen += tri[i].dot(new THREE.Vector3().crossVectors(tri[i + 1], tri[i + 2]));
  }
  if (volumen < 0) {
    for (let i = 0; i < tri.length; i += 3) [tri[i + 1], tri[i + 2]] = [tri[i + 2], tri[i + 1]];
  }
  return normalesVivas(new THREE.BufferGeometry().setFromPoints(tri), pliegue);
}

/** Une anillos con igual cantidad de puntos y tapa los extremos. */
export function loft(anillos: THREE.Vector3[][], pliegue?: number) {
  const tri: THREE.Vector3[] = [];
  const n = anillos[0].length;
  for (let i = 0; i < anillos.length - 1; i++) {
    const [a, b] = [anillos[i], anillos[i + 1]];
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      tri.push(a[j], a[k], b[k], a[j], b[k], b[j]);
    }
  }
  const tapa = (r: THREE.Vector3[], invertir: boolean) => {
    const c = r.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(n);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      if (invertir) tri.push(c, r[k], r[j]);
      else tri.push(c, r[j], r[k]);
    }
  };
  tapa(anillos[0], true);
  tapa(anillos[anillos.length - 1], false);
  return solido(tri, pliegue);
}

/** Cilindro (o cono) macizo entre dos puntos. */
export function barra(a: THREE.Vector3, b: THREE.Vector3, r: number, r2 = r, caras = 14) {
  const eje = b.clone().sub(a);
  return new THREE.CylinderGeometry(r2, r, eje.length(), caras)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eje.clone().normalize()))
    .translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

/** Tubo doblado que pasa por los puntos dados, con los extremos tapados. */
export function tubo(puntos: THREE.Vector3[], r: number, caras = 10, tramos = 7) {
  const curva = new THREE.CatmullRomCurve3(puntos, false, 'centripetal');
  const cuerpo = new THREE.TubeGeometry(curva, puntos.length * tramos, r, caras, false);
  const tapas = [0, 1].map((t) => {
    const dir = curva.getTangentAt(t).multiplyScalar(t ? 1 : -1);
    const p = curva.getPointAt(t);
    return new THREE.CircleGeometry(r, caras)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir))
      .translate(p.x, p.y, p.z);
  });
  return mergeGeometries([cuerpo, ...tapas]);
}

/** Disco/cilindro con eje en Z, centrado en el origen. */
export const cilindroZ = (r: number, largo: number, caras = 28, r2 = r) =>
  new THREE.CylinderGeometry(r2, r, largo, caras).rotateX(Math.PI / 2);

/** Sólido de revolución alrededor de Z. Perfil cerrado de pares [radio, z]; el borde exterior va de -z a +z. */
export const torno = (perfil: Px[], segmentos = 56) =>
  normalesVivas(
    new THREE.LatheGeometry([...perfil, perfil[0]].map(([r, z]) => new THREE.Vector2(r, z)), segmentos).rotateX(Math.PI / 2),
    0.6,
  );

// ───────────────────────────────────────────── Utilidades de alto detalle ──

/**
 * Loft curvo: interpola con Catmull-Rom entre anillos y alrededor de cada uno.
 * `pasos` = subdivisiones entre anillos; `vuelta` = subdivisiones entre puntos del anillo
 * (1 conserva las esquinas del contorno).
 */
export function loftSuave(anillos: THREE.Vector3[][], pasos = 5, vuelta = 4, pliegue = 0.75) {
  const n = anillos[0].length;
  const densos = vuelta > 1
    ? anillos.map((r) => {
        const c = new THREE.CatmullRomCurve3(r, true, 'centripetal');
        return Array.from({ length: n * vuelta }, (_, i) => c.getPoint(i / (n * vuelta)));
      })
    : anillos;
  const rieles = densos[0].map((_, j) => new THREE.CatmullRomCurve3(densos.map((r) => r[j]), false, 'centripetal'));
  const total = (anillos.length - 1) * pasos;
  return loft(Array.from({ length: total + 1 }, (_, i) => rieles.map((c) => c.getPoint(i / total))), pliegue);
}

/** Caja con aristas redondeadas, centrada en el origen. */
export const cajaRedonda = (x: number, y: number, z: number, radio = 0.004, segmentos = 2) =>
  new RoundedBoxGeometry(x, y, z, segmentos, Math.min(radio, x / 2.01, y / 2.01, z / 2.01));

export interface Perno {
  pos: THREE.Vector3;
  /** Dirección hacia la que mira la cabeza. */
  normal: THREE.Vector3;
}

/** Pernos instanciados (una sola llamada de dibujo): cabeza hexagonal con golilla, o Allen. */
export function pernos(padre: THREE.Object3D, nombre: string, lista: Perno[], mat: THREE.Material, r = 0.006, tipo: 'hex' | 'allen' = 'hex') {
  const perfil = (tipo === 'hex'
    ? [[0, -0.8], [1.25, -0.8], [1.25, 0], [0.92, 0], [0.92, 0.55], [0.75, 0.7], [0, 0.7]]
    : [[0, -0.8], [1, -0.8], [1, 0.6], [0.88, 0.75], [0.5, 0.75], [0.5, 0.2], [0, 0.2]]
  ).map(([a, b]) => new THREE.Vector2(a * r, b * r));
  const geo = normalesVivas(new THREE.LatheGeometry(perfil, tipo === 'hex' ? 6 : 14), 0.6);
  const inst = new THREE.InstancedMesh(geo, mat, lista.length);
  inst.name = nombre;
  inst.castShadow = inst.receiveShadow = true;
  const o = new THREE.Object3D();
  lista.forEach(({ pos, normal }, i) => {
    o.position.copy(pos);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal.clone().normalize());
    o.updateMatrix();
    inst.setMatrixAt(i, o.matrix);
  });
  padre.add(inst);
  return inst;
}

/** Zona de la foto lateral que cubre la textura de gráficas, en píxeles de la foto. */
const ZONA_GRAFICA = { x0: 120, x1: 500, y0: 96, y1: 226 };

/** Proyecta UV de vista lateral: las gráficas se dibujan en coordenadas de la foto. */
export function uvLateral(geo: THREE.BufferGeometry, zona = ZONA_GRAFICA) {
  const pos = geo.getAttribute('position');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) / ESCALA + PX_CENTRO;
    const py = PY_SUELO - pos.getY(i) / ESCALA;
    uv[i * 2] = (px - zona.x0) / (zona.x1 - zona.x0);
    uv[i * 2 + 1] = 1 - (py - zona.y0) / (zona.y1 - zona.y0);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/** UV por proyección de caja en metros, para texturas de grano (una repetición cada `metros`). */
export function uvCaja(geometria: THREE.BufferGeometry, metros = 0.12) {
  const geo = geometria.index ? geometria.toNonIndexed() : geometria;
  const pos = geo.getAttribute('position');
  const uv = new Float32Array(pos.count * 2);
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < pos.count; i += 3) {
    [a, b, c].forEach((v, k) => v.fromBufferAttribute(pos, i + k));
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const [nx, ny, nz] = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)];
    [a, b, c].forEach((v, k) => {
      const [u, w] = nx > ny && nx > nz ? [v.z, v.y] : ny > nz ? [v.x, v.z] : [v.x, v.y];
      uv.set([u / metros, w / metros], (i + k) * 2);
    });
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
