/** Utilidades propias del tren de direccion: barridos, revoluciones, piezas fundidas y marcos locales. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LANZAMIENTO, enHorquilla, loft, normalesVivas, uvCaja } from './base';
import type { Lado, Px } from './base';

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const { lerp } = THREE.MathUtils;

/** Funde geometrias en una sola malla, con UV de caja para los materiales con grano. */
export function fundir(geos: THREE.BufferGeometry[], metros = 0.09) {
  return mergeGeometries(geos.map((g) => {
    const plana = uvCaja(g, metros);
    for (const n of Object.keys(plana.attributes)) if (!['position', 'normal', 'uv'].includes(n)) plana.deleteAttribute(n);
    plana.clearGroups();
    return plana;
  }));
}

/** Une las mallas de igual nombre y material (derecha e izquierda) para ahorrar llamadas de dibujo. */
export function unirRepetidas(g: THREE.Group) {
  const grupos = new Map<string, THREE.Mesh[]>();
  for (const o of g.children) {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) continue;
    const clave = `${o.name}|${(o.material as THREE.Material).uuid}`;
    grupos.set(clave, [...(grupos.get(clave) ?? []), o]);
  }
  for (const [primera, ...resto] of grupos.values()) {
    const geos = [primera, ...resto].map(({ geometry }) => {
      if (!geometry.getAttribute('uv')) return uvCaja(geometry, 0.09);
      return geometry.index ? geometry.toNonIndexed() : geometry;
    });
    primera.geometry = mergeGeometries(geos);
    g.remove(...resto);
  }
}

/** Solido de revolucion en torno a Y. Perfil [radio, altura] de abajo hacia arriba. */
export const revolucion = (perfil: Px[], caras = 18, pliegue = 0.5) =>
  normalesVivas(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), caras), pliegue);

/** Barrido de seccion eliptica variable: `radios` = [horizontal, vertical] en cada punto. */
export function barrido(puntos: THREE.Vector3[], radios: Px[], caras = 12, pasos = 7, arriba = V(0, 1, 0), pliegue = 0.8) {
  const curva = new THREE.CatmullRomCurve3(puntos, false, 'centripetal');
  const n = puntos.length - 1;
  return loft(Array.from({ length: n * pasos + 1 }, (_, i) => {
    const u = i / (n * pasos);
    const k = Math.min(n - 1, Math.floor(u * n));
    const f = u * n - k;
    const [ra, rb] = [lerp(radios[k][0], radios[k + 1][0], f), lerp(radios[k][1], radios[k + 1][1], f)];
    const c = curva.getPoint(u);
    const t = curva.getTangent(u);
    const lado = t.clone().cross(arriba).normalize();
    const alto = lado.clone().cross(t);
    return Array.from({ length: caras }, (_, j) => {
      const a = (j / caras) * Math.PI * 2;
      return c.clone().addScaledVector(lado, Math.cos(a) * ra).addScaledVector(alto, Math.sin(a) * rb);
    });
  }), pliegue);
}

/** Redondea las esquinas de un poligono con arcos cuadraticos. */
export function redondear(contorno: Px[], radio: number, pasos = 4): Px[] {
  return contorno.flatMap((p, i) => {
    const hacia = (q: Px): Px => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const k = Math.min(radio, d * 0.45) / d;
      return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    };
    const a = hacia(contorno[(i + contorno.length - 1) % contorno.length]);
    const b = hacia(contorno[(i + 1) % contorno.length]);
    return Array.from({ length: pasos + 1 }, (_, j): Px => {
      const t = j / pasos;
      return [0, 1].map((e) => (1 - t) ** 2 * a[e] + 2 * t * (1 - t) * p[e] + t * t * b[e]) as Px;
    });
  });
}

/** Forma 2D desde un contorno. */
export const forma = (c: Px[]) => new THREE.Shape(c.map(([x, y]) => new THREE.Vector2(x, y)));

/** Placa con canto redondeado, tendida en XZ y centrada en Y. La forma usa (x, -z). */
export function placaTendida(f: THREE.Shape, alto: number, bisel: number) {
  const geo = new THREE.ExtrudeGeometry(f, {
    depth: alto - 2 * bisel, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 2, curveSegments: 6,
  });
  return normalesVivas(geo.translate(0, 0, bisel - alto / 2).rotateX(-Math.PI / 2), 0.45);
}

/** Lleva una geometria hecha en ejes (adelante, a lo largo de la barra, Z) al marco de la horquilla. */
export function enMarco(geo: THREE.BufferGeometry, t: number, atras = 0, z = 0) {
  const p = enHorquilla(t, atras, z);
  return geo.rotateZ(LANZAMIENTO).translate(p.x, p.y, p.z);
}

/** Las patas van detras de la linea del eje: la rueda se toma por delante de la puntera. */
export const RETRASO = 0.012;
/** Punto respecto del centro de la pata. */
export const enPata = (t: number, atras = 0, z = 0) => enHorquilla(t, atras + RETRASO, z);

export const DIR_FRENTE = V(Math.cos(LANZAMIENTO), Math.sin(LANZAMIENTO), 0);
export const DIR_ARRIBA = V(-Math.sin(LANZAMIENTO), Math.cos(LANZAMIENTO), 0);

/** Plastico satinado liso de carcasas y espejos. */
export const materialSatinado = () => new THREE.MeshPhysicalMaterial({ color: 0x0d0e10, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 });

// ─────────────────────────────────────────────── Marcos del manubrio ──

const CENTRO_BAR = enHorquilla(0.862, 0.03);
/** Punto relativo al centro del manubrio. */
export const enBar = (dx: number, dy: number, z: number) => CENTRO_BAR.clone().add(V(dx, dy, z));

/** Tramo recto del manubrio donde van puno y mandos (lado derecho). */
const PUNO_A = V(-0.052, 0.104, 0.2);
const PUNO_B = V(-0.128, 0.066, 0.41);
/** Trazado del manubrio desde el centro hacia afuera. */
export const TRAZO_BAR = [V(0, 0, 0.056), V(-0.005, 0.014, 0.088), V(-0.032, 0.092, 0.157), PUNO_A, PUNO_A.clone().lerp(PUNO_B, 0.5), PUNO_B];

const EJE_PUNO = PUNO_B.clone().sub(PUNO_A).normalize();
const marcoPuno = (s: Lado, z: number) => {
  const eje = V(EJE_PUNO.x * s, EJE_PUNO.y * s, EJE_PUNO.z);
  const frente = V(eje.z, 0, -eje.x).normalize();
  const p = PUNO_A.clone().lerp(PUNO_B, (z - PUNO_A.z) / (PUNO_B.z - PUNO_A.z));
  return new THREE.Matrix4().makeBasis(frente, eje.clone().cross(frente), eje).setPosition(enBar(p.x, p.y, p.z * s));
};
/** Punto en el marco del puno: `z` a lo largo del manubrio, x adelante, y arriba. */
export const pPuno = (s: Lado, z: number, x = 0, y = 0) => V(x, y, 0).applyMatrix4(marcoPuno(s, z));
/** Lleva una geometria centrada en el origen (ejes X adelante, Y arriba, Z manubrio) al puno. */
export const enPuno = (geo: THREE.BufferGeometry, s: Lado, z: number) => geo.applyMatrix4(marcoPuno(s, z));
/** Direccion en el marco del puno. */
export const dPuno = (s: Lado, x: number, y: number, z = 0) => V(x, y, z * s).transformDirection(marcoPuno(s, 0.3));
