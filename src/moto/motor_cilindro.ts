/** Cilindro aleteado, culata, tapa de valvulas, bujia y tensor. Coordenadas locales al eje del cilindro. */
import * as THREE from 'three';
import { cajaRedonda, pieza, pt } from './base';
import type { Perno } from './base';
import { manguera, EJE_X, EJE_Y, EJE_Z, V, cano, forma, formaRect, fundir, giro, losa, relieve, vastago } from './motor_util';
import type { Tornilleria, MaterialesMotor, V2 } from './motor_util';

const INCLINACION = -0.2;
const BASE_CILINDRO = pt(317, 214);
/** Tacos verticales entre las aletas de la izquierda (x local). */
const TACOS = [-0.037, 0.026];
/** Punto local del cilindro -> coordenadas de la moto. */
export const delCilindro = (x: number, y: number, z: number) => V(x, y, z).applyAxisAngle(EJE_Z, INCLINACION).add(BASE_CILINDRO);

type Tramo = [x0: number, x1: number];
/** Canto mecanizado de una aleta: tramos finos de aluminio desnudo, de puntas afiladas, solo en la cara lateral `z`. */
function filo(tramos: Tramo[], y: number, z: number) {
  const s = Math.sign(z);
  const pos = tramos.flatMap(([a, b]) => {
    const p = [[a, 0.0017], [a + 0.003, 0.0008], [b - 0.003, 0.0008], [b, 0.0017], [b - 0.003, 0.0026], [a + 0.003, 0.0026]].map(([x, h]) => [x, y + h, z + s * 0.0003]);
    return [1, 2, 3, 4].flatMap((k) => (s > 0 ? [p[0], p[k], p[k + 1]] : [p[0], p[k + 1], p[k]]).flat());
  });
  const nor = pos.map((_, k) => (k % 3 === 2 ? s : 0));
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
}
/** Los filos son más finos que la resolución de la sombra. */
const ponerFilos = (cil: THREE.Group, nombre: string, mat: THREE.Material, geos: THREE.BufferGeometry[]) => {
  const malla = fundir(cil, nombre, mat, geos);
  malla.castShadow = malla.receiveShadow = false;
};

export function crearCilindro(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const cil = new THREE.Group();
  cil.name = 'cilindro';
  cil.position.copy(BASE_CILINDRO);
  cil.rotation.z = INCLINACION;
  g.add(cil);

  // Camisa con aletas delgadas y aire real entre ellas
  const planta = formaRect(0.128, 0.142, 0.013);
  const alturas = Array.from({ length: 8 }, (_, i) => 0.0285 + i * 0.011);
  const aletas = alturas.map((y) => losa(planta, y, y + 0.0034, { bisel: 0.0004, segmentos: 1, curva: 4 }));
  fundir(cil, 'camisa', mat.motor, [
    losa(formaRect(0.112, 0.126, 0.02), -0.03, 0.0215, { bisel: 0.003 }),
    giro([[0, 0.015], [0.049, 0.015], [0.049, 0.13], [0, 0.13]], V(0, 0, 0), EJE_Y, 48),
    // Tunel de la cadena de distribucion (izquierda), oculto entre las aletas, y dos tacos a ras que cortan las de abajo
    losa(formaRect(0.07, 0.028, 0.009, 0, 0.0515), 0.012, 0.192, { bisel: 0.002 }),
    ...TACOS.map((x) => cajaRedonda(0.011, 0.0455, 0.014, 0.0012, 1).translate(x, 0.0607, -0.0643)),
    // Columnas de los esparragos
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => vastago(V(x * 0.046, 0.012, z * 0.05), V(x * 0.046, 0.186, z * 0.05), 0.0088, 16))),
  ]);
  fundir(cil, 'aletas_cilindro', mat.aleta, aletas);
  const entero: Tramo = [-0.051, 0.051];
  const cortado: Tramo[] = [[-0.051, TACOS[0] - 0.007], [TACOS[0] + 0.007, TACOS[1] - 0.007], [TACOS[1] + 0.007, 0.051]];
  ponerFilos(cil, 'aletas_cilindro_canto', mat.canto, alturas.flatMap((y, i) => [filo([entero], y, 0.071), filo(i > 0 && i < 5 ? cortado : [entero], y, -0.071)]));
  fundir(cil, 'juntas_cilindro', mat.cable, [
    losa(formaRect(0.1135, 0.1275, 0.02), 0.0205, 0.0232, { bisel: 0 }),
    losa(formaRect(0.108, 0.1, 0.018), 0.1155, 0.1172, { bisel: 0 }),
  ]);

  crearCulata(cil, mat, tor);
  crearBujia(g, cil, mat, tor);

  // Tensor de la cadena, detras del cilindro
  const eje = EJE_X.clone().negate();
  const tensor = V(-0.052, 0.078, -0.052);
  fundir(cil, 'tensor_distribucion', mat.partida, [
    relieve(formaRect(0.03, 0.03, 0.006), 0, 0.022, { bisel: 0.0015 }).rotateY(-Math.PI / 2).translate(tensor.x, tensor.y, tensor.z),
    giro([[0, 0.02], [0.0105, 0.02], [0.0105, 0.03], [0.009, 0.0315], [0, 0.0315]], tensor, eje, 20),
    giro([[0, 0.03], [0.0072, 0.03], [0.0072, 0.037], [0.006, 0.0385], [0, 0.0385]], tensor, eje, 6),
  ]);
  tor.poner(cil, [-1, 1].flatMap((x) => [-1, 1].map((z): Perno => ({ pos: V(x * 0.0595, 0.002, z * 0.045), normal: V(x, 0, 0) }))), mat.acero, 0.005);
  return cil;
}

function crearCulata(cil: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  // Las aletas de la culata se abren a la derecha para dar paso a la bujia (y va como -z)
  const conMuesca: V2[] = [[-0.079, 0.076], [-0.079, -0.076], [-0.031, -0.076], [-0.021, -0.046], [0.027, -0.046], [0.037, -0.076], [0.079, -0.076], [0.079, 0.076]];
  const f = forma(conMuesca, [0.018, 0.018, 0.004, 0.012, 0.012, 0.004, 0.018, 0.018]) as THREE.Shape;
  const alturas = Array.from({ length: 6 }, (_, i) => 0.1185 + i * 0.0114);
  fundir(cil, 'aletas_culata', mat.aleta, alturas.map((y) => losa(f, y, y + 0.0034, { bisel: 0.0004, segmentos: 1, curva: 4 })));
  // Tapa lateral de media luna (izquierda): interrumpe las aletas de arriba y las deja en tramos cada vez más cortos
  const luna = { x: 0.002, y: 0.189, r: 0.043 };
  ponerFilos(cil, 'aletas_culata_canto', mat.canto, alturas.flatMap((y, i) => {
    const corte = Math.sqrt(Math.max(0, luna.r ** 2 - (luna.y - y - 0.0017) ** 2)) + 0.004;
    return [
      filo([[-0.062, -0.036], [0.042, 0.062]], y, 0.076),
      filo(i < 3 ? [[-0.062, 0.062]] : [[-0.062, luna.x - corte], [luna.x + corte, 0.062]], y, -0.076),
    ];
  }));
  const borde = Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (1 + i / 20); return new THREE.Vector2(luna.x + Math.cos(a) * luna.r, luna.y + Math.sin(a) * luna.r); });
  const orejas = [-1, 1].map((s) => V(luna.x + s * 0.04, 0.176, 0)).concat(V(luna.x, 0.1475, 0));
  fundir(cil, 'culata_tapa_lateral', mat.motor, [
    relieve(new THREE.Shape(borde), -0.045, -0.0785, { bisel: 0.002, segmentos: 2 }),
    relieve(formaRect(0.06, 0.014, 0.004, luna.x, 0.181), -0.075, -0.0808, { bisel: 0.0015, segmentos: 1 }),
    ...orejas.map((p) => vastago(p.clone().setZ(-0.045), p.clone().setZ(-0.0792), 0.0078, 16)),
  ]);
  tor.poner(cil, orejas.map((p) => ({ pos: p.clone().setZ(-0.08), normal: V(0, 0, -1) })), mat.acero, 0.005);
  fundir(cil, 'culata', mat.motor, [
    losa(formaRect(0.1, 0.092, 0.016), 0.112, 0.19, { bisel: 0.002 }),
    // Puertos de escape (adelante) y admision (atras)
    vastago(V(0.03, 0.145, 0), V(0.0825, 0.145, 0), 0.026, 28, 0.003),
    vastago(V(-0.03, 0.145, 0), V(-0.0825, 0.145, 0), 0.024, 28, 0.003),
    // Asiento de la bujia
    vastago(V(0.003, 0.147, 0.03), V(0.005, 0.1515, 0.052), 0.0155, 24, 0.002),
    // Asiento de la tapa de valvulas
    losa(formaRect(0.138, 0.13, 0.02), 0.1845, 0.1935, { bisel: 0.002 }),
  ]);

  // Tapa de valvulas con nervios y tapones de reglaje
  const inclinado = (s: number) => V(s, 0.55, 0);
  fundir(cil, 'tapa_valvulas', mat.motor, [
    losa(formaRect(0.132, 0.124, 0.022), 0.1955, 0.2145, { bisel: 0.004 }),
    losa(formaRect(0.108, 0.102, 0.022), 0.208, 0.2335, { bisel: 0.01, segmentos: 4 }),
    ...[-0.036, -0.018, 0, 0.018, 0.036].map((z) => cajaRedonda(0.074, 0.006, 0.0036, 0.0016).translate(0, 0.2345, z)),
    ...[-1, 1].map((s) => giro([[0, 0], [0.0225, 0], [0.0225, 0.02], [0.021, 0.022], [0, 0.022]], V(s * 0.036, 0.205, 0.004), inclinado(s), 28)),
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => vastago(V(x * 0.0535, 0.196, z * 0.0495), V(x * 0.0535, 0.2215, z * 0.048), 0.0092, 16))),
  ]);
  pieza(cil, 'junta_valvulas', losa(formaRect(0.1335, 0.1255, 0.02), 0.1928, 0.1962, { bisel: 0 }), mat.cable);
  fundir(cil, 'tapones_reglaje', mat.aluminio, [-1, 1].flatMap((s) => {
    const p = V(s * 0.036, 0.205, 0.004).addScaledVector(inclinado(s).normalize(), 0.021);
    return [giro([[0, 0], [0.0195, 0], [0.0195, 0.003], [0.018, 0.0045], [0, 0.0045]], p, inclinado(s), 28), giro([[0, 0.004], [0.0125, 0.004], [0.0125, 0.0095], [0.011, 0.011], [0, 0.011]], p, inclinado(s), 6)];
  }));
  tor.poner(cil, [-1, 1].flatMap((x) => [-1, 1].map((z) => ({ pos: V(x * 0.0535, 0.2225, z * 0.0495), normal: EJE_Y }))), mat.acero, 0.0058);
}

/** Bujia con capuchon, bobina colgada del chasis y cable de alta. */
function crearBujia(g: THREE.Group, cil: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const base = V(0.005, 0.1512, 0.051);
  const dir = V(0.09, 0.2, 1).normalize();
  const en = (t: number) => base.clone().addScaledVector(dir, t);
  fundir(cil, 'bujia_rosca', mat.acero, [
    giro([[0, 0], [0.0115, 0], [0.0115, 0.002], [0.0085, 0.002], [0.0085, 0.0035], [0, 0.0035]], en(0), dir, 20),
    giro([[0, 0.003], [0.0105, 0.003], [0.0105, 0.0105], [0.0092, 0.012], [0, 0.012]], en(0), dir, 6),
  ]);
  pieza(cil, 'bujia_ceramica', giro([[0, 0.01], [0.0064, 0.01], [0.0058, 0.022], [0, 0.022]], en(0), dir, 18), mat.blanco);
  const codo = [en(0.018), en(0.03), en(0.038).add(V(-0.004, -0.004, 0)), en(0.042).add(V(-0.02, -0.02, 0))];
  fundir(cil, 'bujia_capuchon', mat.goma, [
    cano(new THREE.CatmullRomCurve3(codo), 0.0092, 18, 16),
    giro([[0, 0], [0.0098, 0], [0.0102, 0.004], [0.0085, 0.006], [0, 0.006]], en(0.0165), dir, 18),
  ]);
  const salida = delCilindro(codo[3].x, codo[3].y, codo[3].z);
  // Pletina colgada del tubo superior: sostiene la valvula de aire
  const bob = pt(341, 168, 0.028);
  pieza(g, 'bobina_soporte', relieve(formaRect(0.022, 0.135, 0.005), 0, 0.003, { bisel: 0.0008, segmentos: 1 }).translate(bob.x - 0.004, bob.y + 0.056, bob.z - 0.0155), mat.chasis);
  // Bobina de caja metalica junto al carburador; el cable baja por delante de las aletas y vuelve a subir
  const caja = pt(299, 184.6, 0.05);
  fundir(g, 'bobina', mat.zinc, [
    cajaRedonda(0.03, 0.02, 0.022, 0.0022, 1).rotateZ(-0.2).translate(caja.x, caja.y, caja.z),
    vastago(caja.clone().add(V(-0.008, 0, -0.03)), caja.clone().add(V(-0.008, 0, 0)), 0.0045, 12),
  ]);
  tor.poner(g, [{ pos: caja.clone().add(V(0, 0.001, 0.0115)), normal: EJE_Z }], mat.acero, 0.0042);
  const fin = caja.clone().add(V(0.013, -0.004, 0.003));
  pieza(g, 'cable_bujia', manguera([salida.clone().add(V(0.003, 0.004, 0)), salida.clone().add(V(-0.01, -0.016, 0.003)), pt(314, 189.5, 0.093), pt(309.5, 191.6, 0.087), pt(304.5, 189.6, 0.07), fin.clone().add(V(0.009, -0.004, 0.002)), fin], 0.0042, 10), mat.cable);
}
