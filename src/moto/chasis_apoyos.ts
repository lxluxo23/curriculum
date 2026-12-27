/** Posapies del piloto y del pasajero, pata lateral y bomba del freno trasero. */
import * as THREE from 'three';
import { ambosLados, barra, cajaRedonda, loftSuave, pernos, pieza, pt, tubo } from './base';
import type { Perno, Px } from './base';
import { V, base3, buje, chapa, espiral, juntar, orientar, revolucion } from './chasis_util';
import { FIJACIONES_BOMBA } from './chasis_cuadro';
import type { MaterialesChasis } from './chasis';

export function crearApoyos(g: THREE.Group, mat: MaterialesChasis) {
  posapiesPiloto(g, mat);
  posapiesPasajero(g, mat);
  pataLateral(g, mat);
  bombaFreno(g, mat);
}

/** Posapie negro con taco de goma en bloques, plegable sobre un pasador. */
function posapiesPiloto(g: THREE.Group, mat: MaterialesChasis) {
  const soportes: THREE.BufferGeometry[] = [];
  const acero: THREE.BufferGeometry[] = [];
  const goma: THREE.BufferGeometry[] = [];
  const resortes: THREE.BufferGeometry[] = [];
  const lista: Perno[] = [];
  const C = pt(290, 259);

  ambosLados((s) => {
    // Brazo forjado que nace en el tubo de la cuna y termina en la horquilla
    const raiz = pt(288, 261.3, s * 0.092);
    soportes.push(barra(raiz, V(C.x, C.y - 0.001, s * 0.131), 0.0105, 0.0095, 14));
    soportes.push(cajaRedonda(0.039, 0.022, 0.013, 0.003, 1).translate(C.x, C.y, s * 0.1335));
    // Horquilla y pasador
    for (const dx of [-0.0165, 0.0165]) {
      soportes.push(cajaRedonda(0.006, 0.026, 0.028, 0.0028, 1).translate(C.x + dx, C.y, s * 0.144));
    }
    acero.push(barra(V(C.x - 0.0235, C.y, s * 0.15), V(C.x + 0.0235, C.y, s * 0.15), 0.0042));
    lista.push({ pos: V(C.x + 0.0205, C.y, s * 0.15), normal: V(1, 0, 0) });
    resortes.push(espiral(V(C.x - 0.013, C.y, s * 0.15), V(C.x - 0.001, C.y, s * 0.15), 0.0072, 0.0014, 5, { porVuelta: 8, caras: 3 }));
    acero.push(buje(V(C.x + 0.001, C.y, s * 0.15), V(C.x + 0.013, C.y, s * 0.15), 0.009));
    // Marco del estribo: anillo de acero abierto en el centro (contorno en X/Z)
    const contorno = (m: number) => {
      const w = 0.0235 - m;
      return [[0.156 + m, 0.0125 - m * 0.4], [0.17 + m * 0.3, w], [0.228 - m, w], [0.24 - m, w - 0.008], [0.24 - m, -w + 0.008], [0.228 - m, -w], [0.17 + m * 0.3, -w], [0.156 + m, -0.0125 + m * 0.4]].map(([z, x]) => new THREE.Vector2(x, z));
    };
    const forma = new THREE.Shape(contorno(0));
    forma.holes.push(new THREE.Path(contorno(0.0065)));
    const marco = new THREE.ExtrudeGeometry(forma, { depth: 0.0125, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 1, bevelOffset: -0.0008 });
    // (x, z, alto) -> mundo: la extrusion queda hacia abajo o arriba segun el lado, siempre centrada
    acero.push(marco.applyMatrix4(base3(V(C.x, C.y + (s > 0 ? 0.0055 : -0.0085), 0), V(1, 0, 0), V(0, 0, s))));
    acero.push(cajaRedonda(0.012, 0.01, 0.022, 0.002, 1).translate(C.x + 0.006, C.y - 0.001, s * 0.157));
    acero.push(cajaRedonda(0.036, 0.004, 0.066, 0.0015, 1).translate(C.x, C.y - 0.0055, s * 0.199));
    // Taco de goma que cubre el estribo: rejilla de bloques arriba y topes abajo
    goma.push(cajaRedonda(0.041, 0.011, 0.073, 0.004, 2).translate(C.x, C.y + 0.0045, s * 0.2005));
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) {
      goma.push(cajaRedonda(0.0082, 0.005, 0.0098, 0.0012, 1).translate(C.x - 0.0147 + k * 0.0098, C.y + 0.0115, s * (0.1712 + i * 0.0117)));
    }
    for (let i = 0; i < 3; i++) goma.push(cajaRedonda(0.024, 0.009, 0.011, 0.003, 1).translate(C.x, C.y - 0.0095, s * (0.185 + i * 0.018)));
  });

  juntar(g, 'soporte_posapie', soportes, mat.basculante);
  juntar(g, 'posapie', acero, mat.basculante);
  juntar(g, 'posapie_goma', goma, mat.goma);
  juntar(g, 'posapie_resorte', resortes, mat.zinc);
  pernos(g, 'perno_posapie', lista, mat.acero, 0.0066);
}

/** Estribos del pasajero: soporte en Y apernado al cuadro y taco de goma acanalado, plegado hacia atras. */
function posapiesPasajero(g: THREE.Group, mat: MaterialesChasis) {
  const placas: THREE.BufferGeometry[] = [];
  const goma: THREE.BufferGeometry[] = [];
  const lista: Perno[] = [];
  const P: Px = [242, 219.5];
  const [F1, F2]: Px[] = [[258.5, 226.4], [246.6, 212.3]];
  ambosLados((s) => {
    const [z0, z1] = [s * 0.1185, s * 0.1245];
    // Dos brazos que se juntan en el pivote
    placas.push(chapa([[238.4, 218], [244.5, 215.8], [250.4, 220.6], [258.6, 223], [261.8, 226.4], [258.6, 229.8], [248.8, 227], [241.4, 223.8]], z0, z1, { radio: 0.009 }));
    placas.push(chapa([[238.6, 220], [240.4, 216], [243.2, 213.6], [243.6, 210.6], [246.8, 209.2], [249.8, 212], [248.4, 215], [246.4, 217], [245.6, 220]], z0 + s * 0.0003, z1 - s * 0.0003, { radio: 0.009 }));
    placas.push(buje(pt(267.2, 225.4, s * 0.1), pt(...F1, s * 0.119), 0.0075), barra(pt(266, 206.5, s * 0.0965), pt(...F2, s * 0.115), 0.0075, undefined, 12), buje(pt(...F2, s * 0.108), pt(...F2, s * 0.1188), 0.0095));
    for (const p of [F1, F2]) lista.push({ pos: pt(...p, s * 0.1258), normal: V(0, 0, s) });
    // Horquilla cuadrada y taco: `x` a lo largo del taco, `y` hacia su cara acanalada
    const a = s > 0 ? 0.1 : 0.5;
    const x = V(-Math.cos(a), Math.sin(a), s * 0.12).normalize();
    const z = V(0, 0, 1).addScaledVector(x, -x.z).normalize();
    const y = z.clone().cross(x).multiplyScalar(-1);
    const o = pt(...P, s * 0.139);
    const caja = (lx: number, ly: number, lz: number, r: number, dx: number, dy = 0) =>
      cajaRedonda(lx, ly, lz, r, 2).applyMatrix4(base3(o.clone().addScaledVector(x, dx).addScaledVector(y, dy), x, y));
    placas.push(caja(0.03, 0.033, 0.03, 0.004, 0.002), buje(pt(...P, s * 0.117), pt(...P, s * 0.156), 0.0085));
    lista.push({ pos: pt(...P, s * 0.157), normal: V(0, 0, s) });
    goma.push(caja(0.084, 0.0255, 0.0265, 0.006, 0.055));
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) goma.push(caja(0.0048, 0.004, 0.029, 0.0015, 0.0225 + i * 0.0083, d * 0.0128));
    goma.push(caja(0.008, 0.0305, 0.031, 0.0035, 0.0965));
  });
  juntar(g, 'posapie_pasajero_soporte', placas, mat.basculante);
  juntar(g, 'posapie_pasajero', goma, mat.goma);
  pernos(g, 'perno_posapie_pasajero', lista, mat.acero, 0.0056);
}

function pataLateral(g: THREE.Group, mat: MaterialesChasis) {
  const [a, b] = [pt(264.5, 250, -0.1235), pt(252.5, 318.3, -0.285)];
  const dir = b.clone().sub(a).normalize();
  const ancho = V(1, 0, 0).addScaledVector(dir, -dir.x).normalize();
  const fondo = dir.clone().cross(ancho);
  const largo = a.distanceTo(b);
  const en = (t: number) => a.clone().addScaledVector(dir, t * largo);
  const N = fondo.clone().multiplyScalar(fondo.z < 0 ? 1 : -1);
  const atras = ancho.clone().negate();
  const enPie = (x: number, z: number) => en(0.91).addScaledVector(atras, x).addScaledVector(N, z);
  // De pletina a tubo: [t, medio ancho, medio espesor]
  const anillos = ([[-0.055, 0.009, 0.0035], [-0.045, 0.0145, 0.0055], [0, 0.0175, 0.006], [0.09, 0.0165, 0.0065], [0.2, 0.012, 0.0095], [0.3, 0.0108, 0.0105], [0.65, 0.0104, 0.0104], [1.015, 0.0104, 0.0104]] as const)
    .map(([t, u, w]) => Array.from({ length: 8 }, (_, i) => {
      const k = (i / 8) * Math.PI * 2;
      return en(t).addScaledVector(ancho, Math.cos(k) * u).addScaledVector(fondo, Math.sin(k) * w);
    }));
  juntar(g, 'pata_lateral', [
    loftSuave(anillos, 3, 2, 0.6),
    // Orejeta doblada para accionarla con el pie, apernada a una lengüeta corta
    cajaRedonda(0.03, 0.03, 0.005, 0.002, 1).applyMatrix4(base3(enPie(0.02, 0), atras, dir)),
    cajaRedonda(0.028, 0.034, 0.004, 0.0018, 1).applyMatrix4(base3(enPie(0.026, 0.0043), atras, dir)),
    cajaRedonda(0.004, 0.034, 0.02, 0.0018, 1).applyMatrix4(base3(enPie(0.038, 0.0122), atras, dir)),
  ], mat.basculante);
  pernos(g, 'perno_orejeta', [{ pos: enPie(0.024, 0.0066), normal: N }], mat.acero, 0.0052);
  // Soporte soldado a la cuna, con oreja doblada para el resorte
  juntar(g, 'pata_soporte', [
    chapa([[258, 244.5], [270, 244.5], [273.5, 251], [269.5, 257.5], [259.5, 257.5], [256, 251]], -0.108, -0.1175, { radio: 0.009 }),
    buje(a.clone().addScaledVector(N, -0.012), a, 0.0115),
    barra(pt(269.5, 248.6, -0.112), pt(270.5, 248, -0.137), 0.0035),
    barra(en(0.33), en(0.33).addScaledVector(ancho, 0.0165).addScaledVector(N, 0.004), 0.003),
  ], mat.chasis);
  pernos(g, 'perno_pata', [{ pos: a.clone().addScaledVector(N, 0.0085), normal: N }], mat.acero, 0.0092);
  // Resorte de retorno oxidado, de espiras casi juntas, con ganchos
  const [r0, r1] = [pt(270.3, 248.1, -0.134), en(0.33).addScaledVector(ancho, 0.0145).addScaledVector(N, 0.0035)];
  const enR = (t: number) => r0.clone().lerp(r1, t);
  juntar(g, 'pata_resorte', [
    espiral(enR(0.16), enR(0.84), 0.0068, 0.0016, 17, { porVuelta: 8, caras: 4 }),
    tubo([enR(-0.01), enR(0.08), enR(0.17).addScaledVector(ancho, 0.0066)], 0.0016, 4, 5),
    tubo([enR(1.01), enR(0.92), enR(0.83).addScaledVector(ancho, 0.0066)], 0.0016, 4, 5),
  ], mat.oxido);
  // Placa ovalada de canto levantado, plana en el suelo y más larga hacia adelante
  const pie = b.clone().setY(0);
  const zapata = revolucion([[0, 0], [0.027, 0], [0.0295, 0.002], [0.0295, 0.0075], [0.028, 0.0085], [0.0262, 0.0075], [0.025, 0.004], [0, 0.006]], 28).scale(1.3, 1, 0.85);
  pieza(g, 'pata_base', zapata.translate(pie.x + 0.012, 0, pie.z), mat.negroMate);
}

/** Bomba del freno trasero junto al posapie derecho, con deposito remoto y palanca del pedal. */
function bombaFreno(g: THREE.Group, mat: MaterialesChasis) {
  const Z = 0.1415;
  const [a, b] = [pt(251.3, 254.5, Z), pt(251.3, 236.2, Z)];
  juntar(g, 'bomba_freno', [
    orientar(revolucion([[0, 0], [0.0122, 0], [0.0132, 0.0015], [0.0132, 0.014], [0.0112, 0.017], [0.0112, 0.055], [0.0122, 0.058], [0.0122, 0.07], [0.0085, 0.0725], [0.0085, 0.087], [0, 0.087]], 20), a, b.clone().sub(a)),
    chapa([[247.8, 242], [255.5, 241.5], [255.5, 251], [247.8, 251]], 0.1312, 0.1365, { radio: 0.006 }),
    // Placa comun con la bomba, apernada a la placa del pivote
    chapa([[248, 240], [257, 239.8], [262, 243.5], [266.2, 250.5], [265.5, 255.6], [259, 256], [248, 252.5]], 0.1245, 0.1315, { radio: 0.008 }),
    barra(pt(252, 243.5, Z), pt(256.6, 242, Z), 0.0052),
  ], mat.basculante);
  pernos(g, 'perno_bomba', [...FIJACIONES_BOMBA.map((p) => ({ pos: pt(...p, 0.1322), normal: V(0, 0, 1) })), { pos: pt(254.6, 249.6, 0.1375), normal: V(0, 0, 1) }, { pos: pt(248.6, 249.8, 0.1375), normal: V(0, 0, 1) }, { pos: pt(251.3, 235.2, Z), normal: V(0, 1, 0) }], mat.acero, 0.005);
  // Fuelle corrugado que se angosta hacia abajo, vastago regulable y horquilla bicromatada
  const fuelle: Px[] = [[0, -0.003], [0.0068, -0.003], [0.0078, 0]];
  for (let i = 0; i < 5; i++) { const r = 0.0092 + i * 0.0011; fuelle.push([r - 0.0014, 0.0012 + i * 0.0048], [r + 0.0012, 0.0036 + i * 0.0048]); }
  fuelle.push([0.0142, 0.0255], [0.0142, 0.033], [0, 0.033]);
  pieza(g, 'bomba_fuelle', orientar(revolucion(fuelle, 22, 0.9), pt(251.3, 259.6, Z), V(0, 1, 0)), mat.goma);
  const union = pt(250.8, 268.6, 0.1385);
  juntar(g, 'bomba_vastago', [
    barra(pt(251.3, 259, Z), union.clone().add(V(0, 0.012, 0.002)), 0.0042),
    barra(union.clone().add(V(0, 0.021, 0.0022)), union.clone().add(V(0, 0.013, 0.0012)), 0.0066, undefined, 6),
    ...[-0.0055, 0.0055].map((d) => cajaRedonda(0.0125, 0.022, 0.003, 0.0012, 1).translate(union.x, union.y + 0.002, union.z + d)),
    cajaRedonda(0.0125, 0.0045, 0.014, 0.0012, 1).translate(union.x, union.y + 0.0118, union.z),
    barra(union.clone().setZ(union.z - 0.009), union.clone().setZ(union.z + 0.0095), 0.0036),
  ], mat.bicromato);
  // Buje donde llega el brazo del pedal
  juntar(g, 'palanca_bomba', [
    buje(union.clone().setZ(union.z - 0.0034), union.clone().setZ(union.z + 0.0034), 0.0066, 0.0008),
  ], mat.basculante);

  // Deposito de liquido traslucido con tapa y soporte
  const d = pt(255, 220.2, 0.1275);
  pieza(g, 'deposito_freno', orientar(revolucion([[0, -0.007], [0.0042, -0.007], [0.0042, 0], [0.012, 0.001], [0.014, 0.004], [0.014, 0.031], [0, 0.031]], 24), d, V(0, 1, 0)), mat.deposito);
  pieza(g, 'deposito_freno_tapa', orientar(revolucion([[0, 0], [0.0155, 0], [0.0155, 0.008], [0.0145, 0.0095], [0, 0.0095]], 20), d.clone().add(V(0, 0.029, 0)), V(0, 1, 0)), mat.plastico);
  juntar(g, 'deposito_freno_soporte', [chapa([[254, 212.6], [266, 212.6], [266, 216.6], [254, 216.6]], 0.107, 0.1115), buje(pt(255.2, 214.6, 0.106), pt(255.2, 214.6, 0.116), 0.0042)], mat.chasis);
  // Manguera protegida por un espiral de alambre
  const ruta = [d.clone().add(V(0, -0.004, 0)), pt(255.4, 222.4, 0.1375), pt(257, 226, 0.1515), pt(257.4, 235, 0.1485), pt(257, 240.5, 0.1425), pt(255, 242.5, Z)];
  const curva = new THREE.CatmullRomCurve3(ruta, false, 'centripetal');
  const perfil: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 22; i++) {
    const t = 0.16 + i * 0.031;
    perfil.push(new THREE.TorusGeometry(0.0056, 0.0011, 4, 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), curva.getTangentAt(t))).translate(...curva.getPointAt(t).toArray()));
  }
  pieza(g, 'deposito_freno_manguera', tubo(ruta, 0.0048, 8, 6), mat.cable);
  juntar(g, 'deposito_freno_espiral', perfil, mat.estribo);
}
