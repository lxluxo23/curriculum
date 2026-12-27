/** Carter, tapas laterales, motor de partida y anclajes al chasis. */
import * as THREE from 'three';
import { pieza, pt, cajaRedonda } from './base';
import type { Perno, Px } from './base';
import { lienzo } from './texturas';
import { cano, manguera, EJE_Z, V, forma, fundir, giro, relieve, relievePx, vastago, aMetros } from './motor_util';
import type { Tornilleria, MaterialesMotor, V2 } from './motor_util';
import { crearTapaDerecha } from './motor_tapa';

const ATRAS_Z = EJE_Z.clone().negate();
const CARTER: Px[] = [[276, 221], [286, 214], [300, 211.5], [327, 211.5], [336, 217.5], [343.6, 226], [345, 238], [340.5, 249], [331, 257], [292, 258], [277, 253], [272.5, 246], [273, 232]];

export function crearBloque(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  crearCarter(g, mat, tor);
  crearTapaDerecha(g, mat, tor);
  crearTapaEncendido(g, mat, tor);
  crearTapaPinon(g, mat, tor);
  crearPartida(g, mat, tor);
  crearAnclajes(g, mat, tor);
}

function crearCarter(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  // El lado izquierdo se recoge y ciñe la tapa del generador; el resto de la nariz queda más adentro
  const delantero: Px[] = [[300, 211.5], [325, 211.5], [332.5, 216.5], [336.8, 224.5], [337.6, 238], [334, 246.5], [327, 252.5], [300, 253]];
  // Mitades separadas 1,6 mm por la junta central; el labio de union sobresale del contorno
  fundir(g, 'carter', mat.carter, [
    relievePx(CARTER, 2, 0.0008, 0.079, { bisel: 0.007 }),
    relievePx(CARTER, 2, -0.0008, -0.032, { bisel: 0.007 }),
    relievePx([[272.8, 236], [274.5, 224], [286, 214], [301, 211.5], [301, 257], [292, 258], [277, 253]], 2, -0.025, -0.055, { bisel: 0.006 }),
    relievePx(delantero, 2, -0.02, -0.08, { bisel: 0.006 }),
    relievePx(CARTER, 2, 0.0008, 0.0075, { bisel: 0.002, expandir: 0.006 }),
    relievePx(CARTER, 2, -0.0008, -0.0075, { bisel: 0.002, expandir: 0.006 }),
    // Nervios de refuerzo bajo el carter y en el techo trasero
    ...[-0.028, 0.028, 0.05].map((z) => relievePx([[286, 254], [334, 249], [331, 260], [289, 260.3]], 2, z - 0.0022, z + 0.0022, { bisel: 0.0015, segmentos: 1, curva: 3 })),
    ...[-0.034, 0.024, 0.046].map((z) => relievePx([[277, 222], [288, 211], [302, 209.5], [302, 216], [284, 224]], 2, z - 0.002, z + 0.002, { bisel: 0.0014, segmentos: 1, curva: 3 })),
    // Alojamientos de los pernos de union
    ...([[279, 218.5], [293, 211.6], [338.6, 219], [345, 235], [337, 253], [310, 258.6], [284, 256.6]] as Px[]).map(([x, y]) => vastago(pt(x, y, -0.02), pt(x, y, 0.02), 0.0075, 16)),
  ]);
  pieza(g, 'junta_carter', relievePx(CARTER, 2, -0.002, 0.002, { bisel: 0, expandir: 0.0048 }), mat.cable);
  tor.poner(g, ([[279, 218.5], [293, 211.6], [338.6, 219], [345, 235], [337, 253], [310, 258.6], [284, 256.6]] as Px[])
    .flatMap(([x, y]): Perno[] => [{ pos: pt(x, y, 0.0215), normal: EJE_Z }, { pos: pt(x, y, -0.0215), normal: ATRAS_Z }]), mat.zinc, 0.0042);
  // Tapon de drenaje con golilla
  const dren = pt(312, 257.6, 0.012);
  fundir(g, 'tapon_drenaje', mat.zinc, [
    giro([[0, -0.004], [0.0125, -0.004], [0.0125, 0.0025], [0.0118, 0.003], [0, 0.003]], dren, V(0, -1, 0), 24),
    giro([[0, 0], [0.0095, 0], [0.0095, 0.0085], [0.008, 0.01], [0, 0.01]], dren, V(0, -1, 0), 6),
  ]);
}

/** Tapa del generador (izquierda): tambor de cara plana, aro hundido y rotulo que sigue el circulo. */
function crearTapaEncendido(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const c = pt(319, 235, 0);
  const n = ATRAS_Z;
  const K = 0.8; // diametro medido en la foto de la moto en la nieve
  const R = 0.0835;
  /** Perfil [radio, z] a escala. */
  const perfil = (p: V2[]) => p.map(([r, z]): V2 => [r * K, z]);
  const en = (a: number, r: number, z: number) => V(c.x + Math.cos(a) * r * K, c.y + Math.sin(a) * r * K, z);
  const fijas: Px[] = [[334.6, 228.4], [335.4, 238.4], [321.8, 213.6]];
  fundir(g, 'tapa_encendido', mat.tapa, [
    giro(perfil([[0, 0.07], [0.086, 0.07], [0.086, 0.0805], [R, 0.0825], [R, 0.1085], [0.0822, 0.1125], [0.079, 0.1148], [0.0555, 0.1152], [0.0545, 0.1168], [0.053, 0.1172], [0.0515, 0.1168], [0.0505, 0.1148], [0.0285, 0.1148], [0.0275, 0.1138], [0, 0.1138]]), c, n, 64),
    ...fijas.map(([x, y]) => vastago(pt(x, y, -0.06), pt(x, y, -0.083), 0.0085, 16)),
    // Nervios radiales entre el aro y el canto
    ...[0.62, 1.95, 3.3, 5.1].map((a) => { const p = en(a, 0.067, -0.1153); return cajaRedonda(0.024 * K, 0.0026, 0.0022, 0.0009, 1).rotateZ(a).translate(p.x, p.y, p.z); }),
    // Salida del cableado del estator hacia atras
    relievePx([[299, 226], [306, 218], [313, 224], [304, 236]], 1.5, -0.06, -0.093, { bisel: 0.004, segmentos: 2 }),
  ]);
  pieza(g, 'junta_encendido', giro(perfil([[0, 0.074], [0.0868, 0.074], [0.0868, 0.0782], [0, 0.0782]]), c, n, 64), mat.aluminio);
  tor.poner(g, fijas.map(([x, y]) => ({ pos: pt(x, y, -0.084), normal: n })), mat.acero, 0.0052);
  // Tapón ranurado de la marca de encendido, entre la tapa y el cilindro
  const marca = pt(314.6, 216.6, 0);
  fundir(g, 'tapon_encendido', mat.carter, [giro([[0.0062, 0.078], [0.0115, 0.078], [0.0115, 0.0825], [0.0105, 0.0838], [0.0085, 0.0838], [0.008, 0.0825], [0, 0.0825]], marca, n, 28), cajaRedonda(0.0145, 0.0022, 0.002, 0.0006, 1).rotateZ(0.2).translate(marca.x, marca.y, -0.083)]);
  const arco = lienzo(512, 512, (x, w) => {
    x.clearRect(0, 0, w, w);
    x.fillStyle = x.strokeStyle = '#ffffff';
    x.lineWidth = 5;
    x.lineJoin = 'round';
    x.font = '900 82px "Arial Black", Arial, Helvetica, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const letras = 'MOTORRAD';
    [...letras].forEach((l, i) => {
      x.save();
      x.translate(w / 2, w / 2);
      x.rotate((i - (letras.length - 1) / 2) * 0.355);
      x.translate(0, -w * 0.385);
      x.fillText(l, 0, 0, 64);
      x.strokeText(l, 0, 0, 64);
      x.restore();
    });
  });
  if (arco) {
    const rotulo = new THREE.MeshStandardMaterial({ map: arco, transparent: true, alphaTest: 0.4, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    pieza(g, 'rotulo_encendido', new THREE.CircleGeometry(0.0502 * K, 40).rotateY(Math.PI), rotulo, V(c.x, c.y, -0.1153)).castShadow = false;
  }
  pieza(g, 'cable_estator', manguera([pt(304, 226, -0.085), pt(296.5, 219, -0.09), pt(291, 208, -0.074), pt(287, 199, -0.06), pt(284, 194, -0.055)], 0.0045), mat.cable);
}

/** Tapa del pinon, angulosa y con tres ranuras: abierta atras para que la cadena entre sin tocarla. */
function crearTapaPinon(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const cara: Px[] = [[275.8, 224], [278.5, 214.2], [289, 211.8], [297.5, 217.5], [301.5, 227], [301.5, 243], [295, 251.5], [284, 252.8], [276.5, 246]];
  const pared: Px[] = [[278.5, 214.2], [289, 211.8], [297.5, 217.5], [301.5, 227], [301.5, 243], [295, 251.5], [281, 252.6], [281, 250.2], [293.8, 249.2], [298.6, 242.2], [298.6, 227.6], [295.4, 219.8], [288.4, 215], [279.4, 216.8]];
  const fij: Px[] = [[280.6, 216.4], [298.8, 226], [298.4, 242.6], [284, 250.8]];
  fundir(g, 'tapa_pinon', mat.tapa, [
    relievePx(pared, 0.6, -0.05, -0.108, { bisel: 0.001, segmentos: 1 }),
    relievePx(cara, 1, -0.106, -0.1195, { bisel: 0.005, segmentos: 2 }),
    relievePx([[278.4, 229], [281.5, 221.5], [291.5, 218.8], [296.4, 225.6], [296.4, 238.5], [279.4, 241]], 1.6, -0.112, -0.1262, { bisel: 0.0045, segmentos: 2 }),
    ...fij.map(([x, y]) => vastago(pt(x, y, -0.06), pt(x, y, -0.1185), 0.0072, 16)),
  ]);
  fundir(g, 'tapa_pinon_ranuras', mat.cable, [283, 287, 291].map((x) => relievePx([[x, 236], [x + 1.4, 236], [x + 2.8, 225.6], [x + 1.4, 225.6]], 0.6, -0.12, -0.1265, { bisel: 0.0003, segmentos: 1 })));
  tor.poner(g, fij.map(([x, y]) => ({ pos: pt(x, y, -0.1202), normal: ATRAS_Z })), mat.acero, 0.0048);
}

/** Motor de partida: cilindro gris oscuro atravesado detrás del cilindro, con su tapa de engranajes debajo. */
function crearPartida(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const [x, y] = [298.2, 201.2];
  const eje = pt(x, y, -0.07);
  // Pernos largos que cierran el cabezal
  const largos = [2.75, 5.9].map((a) => V(eje.x + Math.cos(a) * 0.0265, eje.y + Math.sin(a) * 0.0265, 0));
  fundir(g, 'motor_partida', mat.partida, [
    giro([[0, 0.002], [0.02, 0.002], [0.0258, 0.0045], [0.0274, 0.0085], [0.0274, 0.0235], [0.0262, 0.0242], [0.0262, 0.0258], [0.0272, 0.0265], [0.0272, 0.099], [0.025, 0.103], [0, 0.103]], eje, EJE_Z, 44),
    ...largos.map((p) => vastago(p.clone().setZ(-0.0685), p.clone().setZ(-0.05), 0.0056, 14)),
  ]);
  tor.poner(g, largos.map((p) => ({ pos: p.clone().setZ(-0.0695), normal: ATRAS_Z })), mat.acero, 0.0042);
  // Caja de reducción: disco con la mitad inferior realzada, tres pernos y nariz que recibe el eje del motor
  const t = pt(302, 213.6, 0);
  const fijas = [0.5, 2.6, 4.72];
  const enBorde = (a: number, z: number) => V(t.x + Math.cos(a) * 0.043, t.y + Math.sin(a) * 0.043, z);
  const borde = Array.from({ length: 19 }, (_, i): V2 => { const a = Math.PI * (1.02 + (0.96 * i) / 18); return [t.x + Math.cos(a) * 0.0355, t.y + 0.006 + Math.sin(a) * 0.0355]; });
  fundir(g, 'tapa_reduccion', mat.tapa, [
    giro([[0, 0.045], [0.0425, 0.045], [0.0425, 0.0835], [0.041, 0.0865], [0.038, 0.0875], [0, 0.0875]], t, ATRAS_Z, 40),
    relieve(new THREE.Shape(borde.map(([a, b]) => new THREE.Vector2(a, b))), -0.08, -0.0905, { bisel: 0.0015, segmentos: 1 }),
    vastago(pt(x + 0.3, y + 1.4, -0.06), pt(x + 0.3, y + 1.4, -0.0845), 0.0155, 26, 0.004),
    relievePx([[295.4, 203], [301.6, 202.2], [306.6, 209], [295.6, 210]], 1, -0.06, -0.084, { bisel: 0.004, segmentos: 2 }),
    ...fijas.map((a) => vastago(enBorde(a, -0.05), enBorde(a, -0.0835), 0.0078, 14)),
  ]);
  tor.poner(g, fijas.map((a) => ({ pos: enBorde(a, -0.0845), normal: ATRAS_Z })), mat.acero, 0.0052);
  // Terminal arriba del motor: capuchón de goma acodado, tramo rojo a la vista y funda hasta el ramal
  const borne = pt(299.2, 195.8, -0.052);
  const codo = [borne, borne.clone().add(V(0, 0.011, -0.001)), borne.clone().add(V(-0.006, 0.0165, -0.003)), borne.clone().add(V(-0.0165, 0.013, -0.006))];
  fundir(g, 'borne_partida', mat.goma, [cano(new THREE.CatmullRomCurve3(codo), 0.0062, 14, 14), vastago(borne.clone().add(V(0, -0.004, 0)), borne.clone().add(V(0, 0.003, 0)), 0.0085, 16)]);
  const [sale, funda] = [codo[3], pt(292.4, 195.6, -0.064)];
  pieza(g, 'cable_partida_rojo', manguera([codo[2], sale, funda, pt(290.5, 196.8, -0.068)], 0.0028), mat.rojo);
  pieza(g, 'cable_partida', manguera([funda, pt(290.5, 196.8, -0.068), pt(286, 197.6, -0.076), pt(279, 195.5, -0.0785), pt(270.4, 191, -0.08)], 0.0042), mat.cable);
}

function crearAnclajes(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const lados = [-1, 1];
  const oreja = (c: V2[], r: number, z: number, e = 0.005) => relieve(forma(c, r) as THREE.Shape, z - e / 2, z + e / 2, { bisel: 0.0012, segmentos: 2 });
  fundir(g, 'anclaje_motor', mat.chasis, [
    // Delantero: dos placas soldadas al tubo del chasis que toman la nariz del carter
    ...lados.map((s) => oreja(aMetros([[336, 224], [342, 214.5], [350.5, 215], [352.5, 230], [345, 233], [340, 231]]), 0.006, s * 0.0205)),
    // Trasero: placas al pivote
    vastago(pt(275, 249.5, -0.108), pt(275, 249.5, 0.108), 0.0082, 18),
    // Inferior: orejas al travesano de la cuna
    ...[-0.034, 0.034].map((z) => oreja(aMetros([[294, 254], [306, 254], [304, 264.4], [296, 264.4]]), 0.012, z)),
  ]);
  const pasador = (x: number, y: number, z: number): Perno[] => [{ pos: pt(x, y, z), normal: EJE_Z }, { pos: pt(x, y, -z), normal: ATRAS_Z }];
  tor.poner(g, [...pasador(347.6, 218.4, 0.0238), ...pasador(275, 249.5, 0.1085), ...pasador(300, 262, 0.0375)], mat.acero, 0.0085);
}
