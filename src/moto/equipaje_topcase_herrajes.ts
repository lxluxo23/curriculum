/** Herrajes del top case: cierre trasero con manilla, chapa inferior con su pulsador, bisagras y base. */
import * as THREE from 'three';
import { cajaRedonda, loft, pieza, uvCaja } from './base';
import type { Materiales } from './materiales';
import { COSTURA, Y_BASE, Y_COSTURA, Y_FONDO, anillo, entrada } from './equipaje_topcase_forma';
import { cerradura, unir } from './equipaje_util';

const X_PARED = COSTURA[0];
/** Plano exterior del marco de la manilla. */
const X_MARCO = X_PARED - 0.017;

function rect<T extends THREE.Path>(f: T, z0: number, y0: number, z1: number, y1: number, [a, b, c, d]: [number, number, number, number]): T {
  f.moveTo(z0 + a, y0).lineTo(z1 - b, y0).quadraticCurveTo(z1, y0, z1, y0 + b);
  f.lineTo(z1, y1 - c).quadraticCurveTo(z1, y1, z1 - c, y1);
  f.lineTo(z0 + d, y1).quadraticCurveTo(z0, y1, z0, y1 - d);
  f.lineTo(z0, y0 + a).quadraticCurveTo(z0, y0, z0 + a, y0);
  return f;
}

/** Extruye hacia atras (-X) un contorno dibujado en Z-Y (medido desde la costura), entre dos planos X. */
const haciaAtras = (f: THREE.Shape, desde: number, hasta: number, b: number, segmentos = 3) =>
  new THREE.ExtrudeGeometry(f, { depth: desde - hasta - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: segmentos, curveSegments: 10 })
    .translate(0, Y_COSTURA, b).rotateY(-Math.PI / 2).translate(desde, 0, 0);

/** Conjunto central: marco en relieve partido por la costura, pulsadores rojos, bocallave y manilla. */
export function crearCierre(padre: THREE.Group, mat: Materiales, negro: THREE.Material) {
  const superior = rect(new THREE.Shape(), -0.12, 0.0025, 0.12, 0.05, [0.004, 0.004, 0.03, 0.03]);
  superior.holes.push(rect(new THREE.Path(), -0.09, 0.0122, 0.066, 0.0388, [0.0095, 0.0095, 0.0105, 0.0105]));
  const inferior = rect(new THREE.Shape(), -0.12, -0.072, 0.12, -0.0025, [0.03, 0.03, 0.004, 0.004]);
  inferior.holes.push(rect(new THREE.Path(), -0.076, -0.061, 0.076, -0.0122, [0.0095, 0.0095, 0.0105, 0.0105]));
  const y = Y_COSTURA;
  const manilla = unir(
    cajaRedonda(0.05, 0.0045, 0.18, 0.0015, 1).translate(-0.025, 0, 0),
    cajaRedonda(0.0055, 0.018, 0.184, 0.002, 2).translate(-0.05, -0.0065, 0),
    ...[-1, 1].map((s) => cajaRedonda(0.05, 0.013, 0.005, 0.0018, 1).translate(-0.028, -0.004, s * 0.0905)),
  ).applyMatrix4(new THREE.Matrix4().makeRotationZ(0.1)).translate(X_PARED + 0.006, y - 0.059, 0.016);
  pieza(padre, 'topcase_cierre', uvCaja(unir(
    haciaAtras(superior, X_PARED + 0.016, X_MARCO, 0.0045),
    haciaAtras(inferior, X_PARED + 0.01, X_MARCO, 0.0045),
    manilla,
    // Resalto que rodea la bocallave
    new THREE.CylinderGeometry(0.0135, 0.015, 0.006, 24).rotateZ(Math.PI / 2).translate(X_MARCO - 0.001, y + 0.024, 0.0935),
  ), 0.1), negro);

  // Pulsador grande sobre la costura y pestana chica debajo
  const cuna = new THREE.Shape([[0.014, 0.027], [0.034, 0.0165], [0.034, 0.0225]].map(([a, b]) => new THREE.Vector2(a, b)));
  const pestana = new THREE.Shape([[-0.012, -0.036], [0.012, -0.036], [0.0095, -0.018], [-0.0095, -0.018]].map(([a, b]) => new THREE.Vector2(a, b)));
  const xp = X_PARED - 0.001;
  pieza(padre, 'topcase_pulsadores', unir(
    cajaRedonda(0.024, 0.027, 0.064, 0.0022, 2).translate(X_PARED + 0.0005, y + 0.0255, 0.012),
    cajaRedonda(0.01, 0.027, 0.01, 0.0018, 1).translate(X_PARED - 0.0095, y + 0.0255, 0.039),
    haciaAtras(cuna, X_PARED - 0.01, X_PARED - 0.0135, 0.0004, 1),
    haciaAtras(pestana, X_PARED + 0.004, xp - 0.004, 0.001, 1).translate(0, 0, 0.002),
    ...[-0.023, -0.027, -0.031].map((d) => cajaRedonda(0.003, 0.0014, 0.014, 0.0005, 1).translate(xp - 0.0042, y + d, 0.002)),
    cajaRedonda(0.01, 0.006, 0.016, 0.0015, 1).translate(xp - 0.001, y - 0.0135, 0.002),
  ), mat.rojo);

  const { cuerpo, ranura } = cerradura(0.0082, 0.004);
  const enMarco = (g: THREE.BufferGeometry) => g.rotateZ(Math.PI / 2).translate(X_MARCO - 0.003, y + 0.024, 0.0935);
  pieza(padre, 'topcase_bocallave', enMarco(cuerpo), mat.acero);
  pieza(padre, 'topcase_bocallave_ranura', enMarco(ranura), mat.cable);

  // Bisagras delanteras, bajo los bloques de la tapa
  const xb = COSTURA[1] + 0.006;
  const orejas = [-1, 1].flatMap((s) => [-0.034, -0.012, 0.012, 0.034].map((d) =>
    cajaRedonda(0.016, 0.02, 0.009, 0.003, 1).translate(xb - 0.004, y - 0.001 + (Math.abs(d) > 0.02 ? -0.005 : 0.005), s * 0.161 + d)));
  pieza(padre, 'topcase_bisagras', unir(...orejas, ...[-1, 1].map((s) => new THREE.CylinderGeometry(0.0042, 0.0042, 0.08, 12).rotateX(Math.PI / 2).translate(xb, y, s * 0.161))), negro);
}

/** Punto de la cara trasera del cajon a la altura `y`, separado `d` de la pared, con su normal. */
function enPared(y: number, d: number, z: number) {
  const x = (h: number) => { const { salida, canto } = entrada(h); return X_PARED + salida + canto; };
  const e = 0.0006;
  const n = new THREE.Vector3(-1, (x(y + e) - x(y - e)) / (2 * e), 0).normalize();
  return { p: new THREE.Vector3(x(y), y, z).addScaledVector(n, d), n };
}

/** Chapa en forma de arco al pie de la cara trasera, con cerradura redonda y pulsador ovalado. */
export function crearChapaInferior(padre: THREE.Group, mat: Materiales, plastico: THREE.Material) {
  const [y0, y1] = [Y_FONDO + 0.004, 0.152];
  /** Semiancho: lados casi rectos, hombros en chaflan y borde superior recto. */
  const ancho = (y: number) => (y < 0.114 ? 0.05 + (y - y0) * 0.03 : 0.0517 - ((y - 0.114) / (y1 - 0.114)) * 0.0185);
  const ys = [y0, 0.058, 0.061, 0.065, 0.07, 0.076, 0.083, 0.09, 0.104, 0.114, 0.117, 0.135, y1 - 0.0012, y1];
  const lamina = (holgura: number, d: number) => loft(ys.map((y0i, i) => {
    const y = i === ys.length - 1 ? y0i + holgura : y0i;
    const w = ancho(y0i) + holgura;
    const canto = i === ys.length - 1 ? d - 0.001 : d;
    return [enPared(y, -0.003, -w), enPared(y, canto - 0.0008, -w), enPared(y, canto, -w + 0.001), enPared(y, canto, w - 0.001), enPared(y, canto - 0.0008, w), enPared(y, -0.003, w)].map((q) => q.p);
  }), 0.5);
  pieza(padre, 'topcase_chapa_junta', lamina(0.0022, 0.0009), mat.goma);
  pieza(padre, 'topcase_chapa', uvCaja(lamina(0, 0.0026), 0.1), plastico);

  const orientar = (g: THREE.BufferGeometry, y: number, d: number) => {
    const { p, n } = enPared(y, d, 0);
    return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)).translate(p.x, p.y, p.z);
  };
  const { cuerpo, ranura } = cerradura(0.0088, 0.0022);
  pieza(padre, 'topcase_cerradura', orientar(cuerpo, 0.115, 0.0026), mat.acero);
  pieza(padre, 'topcase_cerradura_ranura', orientar(ranura, 0.115, 0.0026), mat.cable);

  const ovalo = (r: number, alto: number) => new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(r * 0.42, alto, r);
  pieza(padre, 'topcase_boton_aro', orientar(ovalo(0.0315, 0.0045), 0.078, 0.0022), mat.goma);
  pieza(padre, 'topcase_boton', orientar(ovalo(0.029, 0.0085), 0.078, 0.0022), mat.rojo);
}

/** Base negra de anclaje, mas ancha adelante, con faldon achaflanado; descansa sobre la placa de la parrilla. */
export function crearBase(padre: THREE.Group, plastico: THREE.Material) {
  const filas: [y: number, d: number][] = [[Y_BASE, -0.012], [Y_BASE + 0.0026, -0.0095], [0.0305, -0.001], [0.0325, 0], [0.039, 0], [0.041, -0.0015], [0.0415, -0.011], [Y_FONDO + 0.002, -0.013]];
  const base = loft(filas.map(([y, d]) => anillo([-0.172 - d, 0.158 + d, 0.172 + d, 0.03], y, 2).map((p) => p.setZ(p.z * (0.93 + 0.21 * p.x)))), 0.35);
  pieza(padre, 'topcase_base', uvCaja(base, 0.1), plastico);
}
