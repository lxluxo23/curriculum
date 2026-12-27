/** Tapa derecha del motor: base poligonal, tambor del embrague cortado por un arco, tapa delantera, mirilla y soporte del cable. */
import * as THREE from 'three';
import { ESCALA, cajaRedonda, pieza, pt } from './base';
import type { Px } from './base';
import { lienzo } from './texturas';
import { EJE_Z, V, aMetros, forma, fundir, giro, manguera, relieve, relievePx, vastago } from './motor_util';
import type { Tornilleria, MaterialesMotor, V2 } from './motor_util';

/** Contorno facetado de la tapa, en pixeles de la foto lateral. */
const BASE: Px[] = [[286.2, 230], [289.8, 222.2], [296.5, 217], [312, 216.6], [321, 218.5], [325.5, 222.5], [334, 222.8], [341.5, 227.8], [344.3, 235.5], [343.6, 244], [338.5, 250.5], [332, 254], [320, 255.6], [313, 252.6], [303, 250.2], [293.4, 250], [288, 244.4]];
const FIJACIONES: Px[] = [[292.4, 218.8], [304.6, 215.4], [318.2, 216.8], [336, 223.4], [342.8, 229.8], [344, 241.5], [333, 253.2], [298, 250.8]];
const DISCO = { c: pt(303.6, 234.4), r: 14 * ESCALA };
const PIVOTE = pt(320.2, 237);
const FRENTE = pt(332.4, 239.6);
const MIRILLA = pt(319.4, 249.2);

const polar = (c: THREE.Vector3, r: number, a: number): V2 => [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r];
const arco = (c: THREE.Vector3, r: number, a0: number, a1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => polar(c, r, a0 + ((a1 - a0) * i) / n));
const G = Math.PI / 180;
/** Arco que separa la cara del rotulo de la zona hundida de atras. */
const CORTE = (() => {
  const [p, q, s] = [pt(293.9, 224.8), pt(298.9, 234.6), pt(299.8, 247.6)];
  return new THREE.QuadraticBezierCurve3(p, q.multiplyScalar(2).addScaledVector(p, -0.5).addScaledVector(s, -0.5), s).getPoints(16);
})();

export function crearTapaDerecha(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const enForma = (p: V2[], r = 0) => (r ? forma(p, r) : new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)))) as THREE.Shape;
  const [ini, fin] = [CORTE[0], CORTE[CORTE.length - 1]].map((p) => Math.atan2(p.y - DISCO.c.y, p.x - DISCO.c.x));
  const cara: V2[] = [...arco(DISCO.c, DISCO.r - 0.0015, fin, ini, 40), ...CORTE.slice(1, -1).map((p): V2 => [p.x, p.y])];
  /** Sector de corona escalonado, como los hombros que rodean el embrague. */
  const hombro = (r0: number, r1: number, a0: number, a1: number, z: number) =>
    relieve(enForma([...arco(DISCO.c, r1, a0 * G, a1 * G, 18), ...arco(DISCO.c, r0, a1 * G, a0 * G, 18)]), 0.09, z, { bisel: 0.0028, segmentos: 1 });
  const lengueta = (a: number, z: number) => {
    const [x, y] = polar(DISCO.c, DISCO.r - 0.0012, a * G);
    return cajaRedonda(0.0075, 0.0125, 0.012, 0.0016, 1).rotateZ(a * G).translate(x, y, z);
  };
  const octogono = (c: THREE.Vector3, r: number, giroA: number, n = 9) => arco(c, r, giroA, giroA + Math.PI * 2 * (1 - 1 / n), n - 1);

  fundir(g, 'tapa_embrague', mat.tapa, [
    relievePx(BASE, 1.1, 0.0775, 0.0855, { bisel: 0.0015, expandir: 0.0032, segmentos: 1 }),
    relievePx(BASE, 1.1, 0.08, 0.0985, { bisel: 0.0055, segmentos: 2 }),
    ...FIJACIONES.map(([x, y]) => vastago(pt(x, y, 0.07), pt(x, y, 0.0955), 0.0078, 14)),
    // Hombros concentricos y puente facetado hacia adelante
    hombro(0.03, DISCO.r + 0.0155, 92, 168, 0.1045),
    hombro(0.03, DISCO.r + 0.0085, 84, 172, 0.1125),
    relievePx([[309.5, 219.3], [320, 220.4], [324.6, 224.4], [327.4, 224.8], [326, 236], [321, 243.8], [313.4, 247.6], [306, 247]], 0.8, 0.09, 0.1095, { bisel: 0.004, segmentos: 1 }),
    relievePx([[312, 246], [324, 242.5], [327, 249.5], [321.5, 254.2], [315.6, 252.6]], 0.8, 0.09, 0.1035, { bisel: 0.003, segmentos: 1 }),
    // Tambor del embrague: zona trasera hundida y de canto muy redondo; cara plana del rotulo encima
    giro([[0, 0.085], [DISCO.r + 0.002, 0.085], [DISCO.r + 0.002, 0.0985], [DISCO.r + 0.0008, 0.105], [DISCO.r - 0.003, 0.1095], [DISCO.r - 0.009, 0.1122], [DISCO.r - 0.018, 0.1135], [0, 0.1135]], DISCO.c, EJE_Z, 56),
    relieve(enForma(cara), 0.1, 0.1245, { bisel: 0.0026, segmentos: 2 }),
    ...[152, 118, 66, 32, -34, -82].map((a) => lengueta(a, 0.1165)),
    // Pivote con su nervio diagonal
    giro([[0, 0.09], [5.4 * ESCALA, 0.09], [5.4 * ESCALA, 0.1105], [5.05 * ESCALA, 0.1125], [0, 0.1125]], PIVOTE, EJE_Z, 32),
    relievePx([[319.7, 237.6], [321.3, 238.3], [328.6, 226], [327, 225.1]], 0.7, 0.1, 0.1195, { bisel: 0.0014, segmentos: 2 }),
    // Tapa delantera: poligono con aro central y dientes de refuerzo abajo
    relieve(enForma(octogono(FRENTE, 9.4 * ESCALA, 0.2), 0.006), 0.09, 0.1055, { bisel: 0.004, segmentos: 2 }),
    relieve(enForma(octogono(FRENTE, 7.6 * ESCALA, 0.2), 0.006), 0.1, 0.1095, { bisel: 0.002, segmentos: 1 }),
    giro([[0, 0.1], [0.0215, 0.1], [0.0215, 0.1112], [0.0202, 0.1128], [0.018, 0.1128], [0.0172, 0.1108], [0, 0.1108]], FRENTE, EJE_Z, 36),
    ...Array.from({ length: 7 }, (_, i) => { const a = (-158 + i * 17) * G; const [x, y] = polar(FRENTE, 8.6 * ESCALA, a); return cajaRedonda(0.014, 0.0034, 0.014, 0.0012, 1).rotateZ(a).translate(x, y, 0.1015); }),
    // Mirilla de aceite
    giro([[0, 0.085], [4.4 * ESCALA, 0.085], [4.4 * ESCALA, 0.1075], [3.9 * ESCALA, 0.11], [0, 0.11]], MIRILLA, EJE_Z, 32),
  ]);
  fundir(g, 'tapa_embrague_agujeros', mat.cable, Array.from({ length: 6 }, (_, i) => { const [x, y] = polar(FRENTE, 0.0282, (i * 60 + 20) * G); return vastago(V(x, y, 0.105), V(x, y, 0.1099), 0.0028, 12, 0.0004); }));
  pieza(g, 'junta_embrague', relievePx(BASE, 1.1, 0.0762, 0.0782, { bisel: 0, expandir: 0.0026 }), mat.aluminio);
  tor.poner(g, FIJACIONES.map(([x, y]) => ({ pos: pt(x, y, 0.0968), normal: EJE_Z })), mat.acero, 0.0056);
  // Canto mecanizado que remarca el corte de la cara
  pieza(g, 'tapa_embrague_filete', manguera(CORTE.filter((_, i) => i % 3 === 0 && i > 0 && i < 15).map((p) => V(p.x + 0.0006, p.y, 0.1238)), 0.0009, 6), mat.aluminio);
  fundir(g, 'mirilla_aceite', mat.motor, [giro([[0.0085, 0.109], [0.0142, 0.109], [0.0142, 0.1122], [0.0134, 0.113], [0.0095, 0.113], [0.0085, 0.1118], [0.0085, 0.109]], MIRILLA, EJE_Z, 32)]);
  tor.poner(g, [{ pos: MIRILLA.clone().setZ(0.1128), normal: EJE_Z }], mat.acero, 0.0062, 'allen');

  const letras = lienzo(1024, 200, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#ffffff';
    c.lineWidth = 9;
    c.lineJoin = 'round';
    c.font = 'italic 900 170px "Arial Black", Arial, Helvetica, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('MOTORRAD', w / 2, h / 2 + 8, w * 0.96);
    c.strokeText('MOTORRAD', w / 2, h / 2 + 8, w * 0.96);
  });
  if (letras) {
    const rotulo = new THREE.MeshStandardMaterial({ map: letras, transparent: true, alphaTest: 0.4, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    pieza(g, 'rotulo_embrague', new THREE.PlaneGeometry(0.073, 0.0143), rotulo, pt(306.7, 233.6, 0.1249), 3 * G).castShadow = false;
  }
  crearRemates(g, mat, tor);
}

/** Tapon de aceite, soporte plateado con el cable del embrague y tapon ranurado del carter. */
function crearRemates(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const boca = pt(309.4, 219.2, 0.101);
  const eje = V(0, 1, 0.45);
  fundir(g, 'tapon_aceite', mat.tapa, [giro([[0, -0.012], [0.0135, -0.012], [0.0135, 0.007], [0.0165, 0.0085], [0.0165, 0.0135], [0.0155, 0.0145], [0, 0.0145]], boca, eje, 28)]);
  fundir(g, 'tapon_aceite_tuerca', mat.acero, [giro([[0, 0.014], [0.0135, 0.014], [0.0135, 0.022], [0.0122, 0.0235], [0.0085, 0.0235], [0.008, 0.0225], [0, 0.0225]], boca, eje, 6)]);

  // Pletina con oreja doblada: sujeta el ajustador del cable
  const chapa = (c: Px[], z: number, r = 0.8) => relieve(forma(aMetros(c), r * ESCALA) as THREE.Shape, z, z + 0.0028, { bisel: 0.0007, segmentos: 1 });
  fundir(g, 'soporte_cable', mat.acerado, [
    chapa([[302.4, 212.8], [306, 212.4], [319, 215], [325.4, 216], [325.8, 218], [318, 218.2], [305, 215.8], [302.2, 215.2]], 0.0965),
    chapa([[323.2, 209.2], [325.7, 209.7], [325.8, 218], [323, 217.6]], 0.0965),
    cajaRedonda(0.0032, 0.017, 0.02, 0.001, 1).translate(pt(324, 0).x, pt(0, 210.8).y, 0.0885),
  ]);
  const [a, b, c, d] = [pt(299.5, 206.6, 0.083), pt(312, 208.8, 0.083), pt(319, 210.1, 0.083), pt(329, 212, 0.083)];
  const dir = d.clone().sub(a).normalize();
  const largo = a.distanceTo(b);
  const fuelle: V2[] = [[0, 0], [0.004, 0]];
  for (let i = 0; i < 9; i++) fuelle.push([0.0085, 0.003 + (i * (largo - 0.004)) / 9], [0.006, 0.003 + ((i + 0.55) * (largo - 0.004)) / 9]);
  fuelle.push([0.0075, largo], [0, largo]);
  fundir(g, 'cable_embrague_fuelle', mat.goma, [giro(fuelle, a, dir, 18)]);
  fundir(g, 'cable_embrague_ajuste', mat.acero, [
    vastago(b, c, 0.0042, 12), vastago(c, d, 0.0036, 12),
    ...[0.15, 0.62, 1.15].map((t) => giro([[0, 0], [0.0068, 0], [0.0068, 0.005], [0, 0.005]], c.clone().lerp(d, t * 0.72), dir, 6)),
  ]);
  pieza(g, 'cable_embrague', manguera([c.clone().lerp(d, 0.8), d, pt(341, 214.5, 0.075), pt(352, 217, 0.045), pt(360, 212, 0.032), pt(365.5, 201, 0.03), pt(366.5, 187, 0.025), pt(367, 172, 0.027)], 0.0036), mat.cable);
  // Palanca de accionamiento, escondida tras el fuelle
  fundir(g, 'palanca_embrague', mat.zinc, [
    vastago(pt(297, 216, 0.07), pt(297, 206.8, 0.07), 0.0062),
    cajaRedonda(0.016, 0.0036, 0.026, 0.0014, 1).translate(pt(298, 0).x, pt(0, 207).y, 0.0765),
  ]);
  const tapon = pt(281, 231, 0.0785);
  fundir(g, 'tapon_carter', mat.aluminio, [
    giro([[0, -0.004], [0.0125, -0.004], [0.0125, 0.003], [0.0112, 0.0042], [0, 0.0042]], tapon, EJE_Z, 28),
    cajaRedonda(0.019, 0.0032, 0.005, 0.001, 1).rotateZ(-0.7).translate(tapon.x, tapon.y, tapon.z + 0.0045),
  ]);
  tor.poner(g, ([[304.6, 214.4], [318.2, 216.7]] as Px[]).map(([x, y]) => ({ pos: pt(x, y, 0.1), normal: EJE_Z })), mat.acero, 0.0056);
  tor.poner(g, ([[280.5, 220], [279.5, 243]] as Px[]).map(([x, y]) => ({ pos: pt(x, y, 0.0795), normal: EJE_Z })), mat.acero, 0.0062);
}
