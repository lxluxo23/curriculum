/** Utilidades propias del chasis: uniones, placas con agujeros, cordones de soldadura y resortes. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { normalesVivas, pieza, pt, solido, uvCaja } from './base';
import type { Px } from './base';

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const EJE_Y = V(0, 1, 0);

/** Une geometrias en una sola malla (una llamada de dibujo) y proyecta UV de caja para el grano. */
export function unir(geos: THREE.BufferGeometry[]) {
  const limpias = geos.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const a of Object.keys(n.attributes)) if (a !== 'position' && a !== 'normal') n.deleteAttribute(a);
    return n;
  });
  return uvCaja(mergeGeometries(limpias));
}

export const juntar = (padre: THREE.Object3D, nombre: string, geos: THREE.BufferGeometry[], mat: THREE.Material) =>
  pieza(padre, nombre, unir(geos), mat);

/** Lleva una geometria construida a lo largo de +Y hasta `origen`, apuntando hacia `dir`. */
export const orientar = (geo: THREE.BufferGeometry, origen: THREE.Vector3, dir: THREE.Vector3) =>
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EJE_Y, dir.clone().normalize())).translate(origen.x, origen.y, origen.z);

/** Solido de revolucion alrededor de +Y: pares [radio, altura] de abajo hacia arriba. */
export const revolucion = (perfil: Px[], segmentos = 28, pliegue = 0.55) =>
  normalesVivas(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segmentos), pliegue);

/** Cilindro con cantos matados entre dos puntos. */
export function buje(a: THREE.Vector3, b: THREE.Vector3, r: number, bisel = 0.0015, segmentos = 18) {
  const eje = b.clone().sub(a);
  const l = eje.length();
  return orientar(revolucion([[0, 0], [r - bisel, 0], [r, bisel], [r, l - bisel], [r - bisel, l], [0, l]], segmentos), a, eje);
}

/** Matriz 2D -> contorno con las esquinas redondeadas (radio en metros). */
function redondear(p: THREE.Vector2[], radio: number, pasos = 3) {
  return p.flatMap((v, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const b = p[(i + 1) % p.length];
    const hacia = (q: THREE.Vector2) => v.clone().add(q.clone().sub(v).setLength(Math.min(radio, v.distanceTo(q) * 0.45)));
    const [d, h] = [hacia(a), hacia(b)];
    return Array.from({ length: pasos + 1 }, (_, k) => {
      const t = k / pasos;
      return d.clone().multiplyScalar((1 - t) ** 2).addScaledVector(v, 2 * t * (1 - t)).addScaledVector(h, t * t);
    });
  });
}

type Agujero = [px: number, py: number, radio: number];

/** Placa estampada: contorno en pixeles de la foto, esquinas redondeadas, agujeros y cantos biselados. */
export function chapa(contorno: Px[], z0: number, z1: number, { radio = 0.007, agujeros = [], ranuras = [], bisel = 0.0014 }:
  { radio?: number; agujeros?: Agujero[]; ranuras?: Px[][]; bisel?: number } = {}) {
  const aPlano = ([x, y]: Px) => { const v = pt(x, y); return new THREE.Vector2(v.x, v.y); };
  const forma = new THREE.Shape(redondear(contorno.map(aPlano), radio));
  for (const [x, y, r] of agujeros) {
    const c = aPlano([x, y]);
    forma.holes.push(new THREE.Path(Array.from({ length: 12 }, (_, i) => {
      const a = (-i / 12) * Math.PI * 2;
      return new THREE.Vector2(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r);
    })));
  }
  for (const r of ranuras) forma.holes.push(new THREE.Path(redondear(r.map(aPlano), radio * 1.4)));
  const geo = new THREE.ExtrudeGeometry(forma, {
    depth: Math.abs(z1 - z0) - 2 * bisel, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 1,
  });
  return normalesVivas(geo.translate(0, 0, Math.min(z0, z1) + bisel), 0.5);
}

// ───────────────────────────────────────────────────────────── Soldadura ──

export type Superficie = (p: THREE.Vector3) => number;

/** Distancia a un tubo que sigue una polilinea (negativa adentro). */
export function sdTubo(puntos: THREE.Vector3[], r: number): Superficie {
  const q = new THREE.Vector3();
  const seg = puntos.slice(1).map((b, i) => new THREE.Line3(puntos[i], b));
  return (p) => Math.min(...seg.map((s) => s.closestPointToPoint(p, true, q).distanceTo(p))) - r;
}

/** Cordon de soldadura sobre una linea, con las escamas tipicas de cada gota. */
export function cordon(linea: THREE.Vector3[], r: number, cerrado: boolean, afuera: (i: number) => THREE.Vector3) {
  const CARAS = 3;
  const anillos = linea.map((p, i) => {
    const n = linea.length;
    const previo = linea[cerrado ? (i + n - 1) % n : Math.max(0, i - 1)];
    const proximo = linea[cerrado ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const t = proximo.clone().sub(previo).normalize();
    const u = afuera(i).clone().addScaledVector(t, -afuera(i).dot(t)).normalize();
    const w = t.clone().cross(u);
    const gota = r * (i % 2 ? 0.8 : 1.12);
    return Array.from({ length: CARAS }, (_, k) => {
      const a = (k / CARAS) * Math.PI * 2;
      return p.clone().addScaledVector(u, Math.cos(a) * gota).addScaledVector(w, Math.sin(a) * gota);
    });
  });
  const tri: THREE.Vector3[] = [];
  for (let i = 0; i < anillos.length - (cerrado ? 0 : 1); i++) {
    const [a, b] = [anillos[i], anillos[(i + 1) % anillos.length]];
    for (let j = 0; j < CARAS; j++) {
      const k = (j + 1) % CARAS;
      tri.push(a[j], a[k], b[k], a[j], b[k], b[j]);
    }
  }
  return solido(tri, 1.2);
}

/** Cordon alrededor de un tubo (origen, direccion, radio) justo donde entra en otra superficie. */
export function soldar(origen: THREE.Vector3, hacia: THREE.Vector3, r: number, destino: Superficie, grosor = 0.0046) {
  const dir = hacia.clone().sub(origen).normalize();
  const largo = hacia.distanceTo(origen) + 0.02;
  const u = (Math.abs(dir.z) < 0.9 ? V(0, 0, 1) : V(1, 0, 0)).cross(dir).normalize();
  const w = dir.clone().cross(u);
  const N = Math.max(20, 2 * Math.round((Math.PI * r) / 0.0043));
  const radiales = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    return u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
  });
  const linea = radiales.map((n) => {
    const base = origen.clone().addScaledVector(n, r);
    let t = 0;
    while (t < largo && destino(base.clone().addScaledVector(dir, t)) > 0) t += 0.0006;
    return base.addScaledVector(dir, t);
  });
  return cordon(linea, grosor, true, (i) => radiales[i]);
}

/** Puntos de una polilinea cada `paso` metros. */
export function repartir(puntos: THREE.Vector3[], paso: number) {
  const c = new THREE.CurvePath<THREE.Vector3>();
  puntos.slice(1).forEach((b, i) => c.add(new THREE.LineCurve3(puntos[i], b)));
  return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / paso)));
}

// ─────────────────────────────────────────────────────────────── Resortes ──

/** Resorte helicoidal entre dos puntos. `cierre` junta las espiras de los extremos. */
export function espiral(a: THREE.Vector3, b: THREE.Vector3, radio: number, alambre: number, vueltas: number, { porVuelta = 20, caras = 8, cierre = 0 } = {}) {
  const eje = b.clone().sub(a);
  const u = (Math.abs(eje.clone().normalize().z) < 0.9 ? V(0, 0, 1) : V(1, 0, 0)).cross(eje).normalize();
  const w = eje.clone().normalize().cross(u);
  const n = Math.round(vueltas * porVuelta);
  const puntos = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const giro = t * vueltas * Math.PI * 2;
    const avance = THREE.MathUtils.lerp(t, THREE.MathUtils.smoothstep(t, 0, 1), cierre);
    return a.clone().addScaledVector(eje, avance).addScaledVector(u, Math.cos(giro) * radio).addScaledVector(w, Math.sin(giro) * radio);
  });
  const curva = new THREE.CatmullRomCurve3(puntos);
  const tapa = (t: number) => {
    const p = curva.getPoint(t);
    return new THREE.SphereGeometry(alambre, caras, 4).translate(p.x, p.y, p.z);
  };
  return unir([new THREE.TubeGeometry(curva, n, alambre, caras), tapa(0), tapa(1)]);
}

/** Malla instanciada a partir de matrices ya calculadas. */
export function instanciar(padre: THREE.Object3D, nombre: string, geo: THREE.BufferGeometry, mat: THREE.Material, matrices: THREE.Matrix4[]) {
  const inst = new THREE.InstancedMesh(geo, mat, matrices.length);
  inst.name = nombre;
  inst.castShadow = inst.receiveShadow = true;
  matrices.forEach((m, i) => inst.setMatrixAt(i, m));
  padre.add(inst);
  return inst;
}

/** Matriz con la base ortonormal (x, y, x*y) ubicada en `pos`. */
export const base3 = (pos: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3) =>
  new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)).setPosition(pos);

