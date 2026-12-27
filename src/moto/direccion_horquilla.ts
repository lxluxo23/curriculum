/** Horquilla: barras doradas, deslizantes de acero, punteras fundidas, protectores en canal, tijas y reflector. */
import * as THREE from 'three';
import { AVANCE_TIJAS, EJE_DEL, Z_BARRA, ambosLados, barra, cajaRedonda, enHorquilla, pernos, pieza } from './base';
import type { Lado, Perno, Px } from './base';
import type { Materiales } from './materiales';
import { DIR_ARRIBA, DIR_FRENTE, RETRASO, V, barrido, enMarco, enPata, forma, fundir, placaTendida, redondear, revolucion } from './direccion_comun';
import { cascaron, densificar } from './frontal_formas';
import { lienzo } from './texturas';

const T_TIJA = { inferior: 0.592, superior: 0.768 };

/** Barra dorada lisa: remata abajo en un collar conico y se engruesa apenas donde aprietan las tijas. */
function barraDorada() {
  const R = 0.0245;
  const p: Px[] = [[0, 0.318], [0.0255, 0.318], [0.0288, 0.3205], [0.0288, 0.35], [0.0278, 0.353], [0.0252, 0.366], [R, 0.374]];
  for (const t of [T_TIJA.inferior, T_TIJA.superior]) {
    p.push([R, t - 0.031], [R + 0.0011, t - 0.029], [R + 0.0011, t + (t > 0.7 ? 0.015 : 0.029)]);
    if (t < 0.7) p.push([R, t + 0.031]);
  }
  p.push([R - 0.0006, 0.785], [0, 0.785]);
  return revolucion(p, 32);
}

/** Puntera fundida: vaso redondeado en el que entra la barra, con el buje del eje por delante. */
function puntera(z: number) {
  const vaso = enMarco(revolucion([[0, -0.081], [0.0165, -0.081], [0.0227, -0.0785], [0.0262, -0.073], [0.0274, -0.065], [0.0274, 0.036], [0.0266, 0.042], [0.0236, 0.045], [0.0205, 0.046], [0, 0.046]], 30, 0.7), 0, RETRASO, z);
  const buje = revolucion([[0, -0.0275], [0.0165, -0.0275], [0.018, -0.0255], [0.018, 0.0265], [0.0165, 0.0285], [0, 0.0285]], 28)
    .rotateX(Math.PI / 2).translate(EJE_DEL.x, EJE_DEL.y, z);
  const tapon = enMarco(revolucion([[0, -0.0855], [0.0075, -0.0855], [0.0083, -0.0845], [0.0083, -0.079], [0, -0.079]], 6), 0, RETRASO, z);
  return fundir([vaso, buje, tapon, enMarco(cajaRedonda(0.026, 0.034, 0.046, 0.005, 2).translate(-0.008, 0, 0), 0, 0, z)]);
}

/** Seccion del protector a la altura `t`: orilla de atras, cara del frente y ancho hacia afuera. */
type Corte = [t: number, atras: number, frente: number, ancho: number];
const COMUN: Corte[] = [[0.356, 0.012, 0.056, 0.0375], [0.35, 0.004, 0.0605, 0.038], [0.33, -0.002, 0.063, 0.038], [0.24, -0.002, 0.063, 0.038], [0.15, -0.003, 0.058, 0.038]];
/** El derecho termina sobre la tuerca del eje; el izquierdo baja en una bota que tapa la puntera. */
const PROTECTOR: Record<Lado, Corte[]> = {
  1: [...COMUN, [0.085, -0.004, 0.0505, 0.038], [0.05, -0.002, 0.0455, 0.0375], [0.034, 0.004, 0.041, 0.036], [0.027, 0.012, 0.035, 0.034]],
  [-1]: [...COMUN.map(([t, a, f, w]): Corte => [t, a - 0.012, f, w]), [0.085, -0.014, 0.0525, 0.0395], [0.045, -0.034, 0.05, 0.0425], [0.005, -0.047, 0.046, 0.0435], [-0.045, -0.049, 0.034, 0.0425], [-0.074, -0.04, 0.018, 0.0405], [-0.086, -0.026, 0.002, 0.038]],
};

/** Protector: canal abierto por detras, con cara exterior plana, frente angosto y pestana interior. */
function protector(s: Lado) {
  const filas = PROTECTOR[s].map(([t, atras, f, w]) =>
    ([[atras, w], [(atras + f) / 2, w + 0.0006], [f - 0.009, w - 0.0004], [f - 0.0012, w - 0.009], [f, 0.006], [f - 0.0016, -0.012], [f - 0.011, -0.0185]] as Px[])
      .map(([x, k]) => enHorquilla(t, -x, s * (Z_BARRA + k))));
  return cascaron(densificar(filas, 4, 2, [], [2, 3, 5]), { interior: enPata(0.17, 0, s * Z_BARRA), grosor: 0.003, pliegue: 0.45 });
}

/** Tija: dos ojos para las barras unidos por un alma curva con alivianes. */
function tija(alto: number, R: number, frente: number, atras: number) {
  const f = new THREE.Shape();
  const a = 0.45;
  const D = RETRASO;
  f.absarc(-D, Z_BARRA, R, -a, Math.PI + a, false);
  f.bezierCurveTo(-D - R * 1.1, 0.07, -atras, 0.056, -atras, 0.024);
  f.lineTo(-atras, -0.024);
  f.bezierCurveTo(-atras, -0.056, -D - R * 1.1, -0.07, -D + Math.cos(Math.PI - a) * R, -Z_BARRA + Math.sin(Math.PI - a) * R);
  f.absarc(-D, -Z_BARRA, R, Math.PI - a, Math.PI * 2 + a, false);
  f.bezierCurveTo(-D + R * 0.6, -0.07, frente, -0.05, frente, -0.03);
  f.lineTo(frente, 0.03);
  f.bezierCurveTo(frente, 0.05, -D + R * 0.6, 0.07, -D + Math.cos(-a) * R, Z_BARRA + Math.sin(-a) * R);
  for (const s of [1, -1]) {
    const hueco = new THREE.Path();
    hueco.absellipse(-0.022, s * 0.066, 0.0085, 0.0115, 0, Math.PI * 2, true, s * 0.4);
    f.holes.push(hueco);
  }
  return placaTendida(f, alto, 0.0045);
}

function crearPata(g: THREE.Group, s: Lado, mat: Materiales, { fundicion, pulido, amarillo }: Record<'fundicion' | 'pulido' | 'amarillo', THREE.Material>) {
  const z = s * Z_BARRA;
  pieza(g, 'barra_dorada', enMarco(barraDorada(), 0, RETRASO, z), mat.dorado);
  pieza(g, 'barra_deslizante', enMarco(revolucion([[0, 0.04], [0.0188, 0.04], [0.0188, 0.33], [0, 0.33]], 28), 0, RETRASO, z), pulido);
  pieza(g, 'reten', enMarco(revolucion([[0, 0.3135], [0.0215, 0.3135], [0.0232, 0.3155], [0.0232, 0.319], [0, 0.319]], 28), 0, RETRASO, z), mat.goma);
  pieza(g, 'puntera', puntera(z), fundicion);
  pieza(g, 'protector_botella', protector(s), mat.negroMate);
  // Escuadra que toma el protector a la puntera
  pieza(g, 'protector_soporte', enMarco(cajaRedonda(0.056, 0.02, 0.022, 0.003, 1).translate(0.022, 0, 0), 0.037, 0, z - s * 0.004), mat.negroMate);
  // Cinta reflectante pegada en la cara exterior, cerca de la orilla de atras
  const cinta = [[0.288, 0.0045, 0.0215], [0.19, 0.0035, 0.0205]].map(([t, x0, x1]) =>
    [0, 0.5, 1].map((k) => enHorquilla(t + k * 0.0065, -THREE.MathUtils.lerp(x0, x1, k), z + s * 0.0398)));
  pieza(g, 'cinta_reflectante', cascaron(densificar(cinta, 5, 1), { interior: enPata(0.24, 0, z), grosor: 0.0013 }), amarillo);

  // Tapon ancho torneado con hexagono
  pieza(g, 'tapon_barra', enMarco(fundir([
    revolucion([[0, 0.78], [0.0295, 0.78], [0.0295, 0.787], [0.028, 0.7892], [0.0195, 0.7904], [0.0185, 0.7888], [0, 0.7888]], 34),
    revolucion([[0, 0.788], [0.0135, 0.788], [0.0135, 0.7975], [0.0122, 0.7992], [0, 0.7992]], 6),
  ]), 0, RETRASO, z), mat.aluminio);

  // Orejas partidas: detras del ojo en la tija inferior; delante en la superior, para librar el estanque al girar
  const oreja = (alto: number, lado: number, x: number) => cajaRedonda(0.017, alto, 0.0095, 0.0025, 1).translate(x, 0, lado * 0.0062);
  for (const [nombre, t, alto, x] of [['orejas_tija_inferior', T_TIJA.inferior, 0.03, -0.0385], ['orejas_tija_superior', T_TIJA.superior, 0.022, 0.0365]] as const) {
    pieza(g, nombre, enMarco(fundir([oreja(alto, 1, x), oreja(alto, -1, x)]), t, RETRASO, z), mat.negroMate);
  }
}

/** Reflector redondo de la pata izquierda, sobre un brazo que sale hacia atras desde el collar. */
function crearReflector(g: THREE.Group, s: Lado, mat: Materiales) {
  const c = enPata(0.312, 0.07, s * (Z_BARRA + 0.013));
  pieza(g, 'reflector_soporte', fundir([
    enMarco(revolucion([[0.028, 0.324], [0.0312, 0.324], [0.0312, 0.343], [0.028, 0.343]], 28), 0, RETRASO, s * Z_BARRA),
    barrido([enPata(0.334, 0.026, s * (Z_BARRA + 0.002)), enPata(0.328, 0.05, s * (Z_BARRA + 0.003)), enPata(0.312, 0.07, s * (Z_BARRA + 0.0055))], [[0.0045, 0.008], [0.004, 0.007], [0.004, 0.008]], 10, 6, V(0, 0, 1)),
  ]), mat.negroMate);
  const giro = (geo: THREE.BufferGeometry) => geo.rotateX((s * Math.PI) / 2).translate(c.x, c.y, c.z);
  pieza(g, 'reflector_bisel', giro(revolucion([[0, -0.009], [0.012, -0.009], [0.0225, -0.004], [0.0225, 0.003], [0.0212, 0.004], [0.02, 0.003], [0.02, 0.001], [0, 0.001]], 28)), mat.negroMate);
  // Lente con prismas concentricos
  const lente: Px[] = [[0, 0], [0.0199, 0]];
  for (let i = 0; i < 6; i++) {
    const r = 0.0199 - i * 0.0031;
    lente.push([r, 0.0028 + i * 0.00035], [r - 0.0023, 0.0038 + i * 0.00035]);
  }
  const rojizo = mat.ambar.clone();
  rojizo.color.set(0xd63a14);
  pieza(g, 'reflector', giro(revolucion([...lente, [0, 0.006]], 20, 0.3)), rojizo);
}

export function crearHorquilla(g: THREE.Group, mat: Materiales) {
  const allen: Perno[] = [];
  const chicos: Perno[] = [];
  const fundicion = mat.aluminio.clone();
  fundicion.color.set(0xb4b7ba);
  fundicion.metalness = 0.45;
  fundicion.roughness = 0.58;
  const pulido = mat.cromo.clone();
  pulido.color.set(0xa3a8ae);
  pulido.roughness = 0.13;
  const amarillo = new THREE.MeshStandardMaterial({ color: 0xe6ee1c, roughness: 0.4, emissive: 0x2e3000 });
  ambosLados((s) => {
    crearPata(g, s, mat, { fundicion, pulido, amarillo });
    const z = s * Z_BARRA;
    // Pernos de apriete de las tijas (cruzan las orejas) y del eje
    for (const [t, dt] of [[T_TIJA.inferior, 0.008], [T_TIJA.inferior, -0.008], [T_TIJA.superior, 0]]) {
      allen.push({ pos: enPata(t + dt, t > 0.7 ? -0.0385 : 0.0405, z + s * 0.0125), normal: V(0, 0, s) });
    }
    // Tornillos del protector: dos arriba en el frente y uno al costado, abajo
    for (const t of [0.326, 0.3]) chicos.push({ pos: enHorquilla(t, -0.0636, s * (Z_BARRA + 0.004)), normal: DIR_FRENTE });
    chicos.push(s > 0 ? { pos: enHorquilla(0.062, -0.026, z + 0.0392), normal: V(0, 0, 1) } : { pos: enHorquilla(0.028, -0.004, z - 0.0442), normal: V(0, 0, -1) });
  });
  crearReflector(g, -1, mat);
  // Grapa de la manguera de freno sobre el protector izquierdo
  pieza(g, 'grapa_freno', enMarco(cajaRedonda(0.005, 0.017, 0.034, 0.002, 1), 0.351, -0.066, -Z_BARRA + 0.002), mat.zinc);
  for (const k of [-0.011, 0.011]) chicos.push({ pos: enHorquilla(0.351, -0.0695, -Z_BARRA + 0.002 + k), normal: DIR_FRENTE });
  pernos(g, 'pernos_tijas', allen, mat.acero, 0.0046, 'allen');
  pernos(g, 'tornillos_horquilla', chicos, mat.acero, 0.0042, 'allen');

  // Eje pasante: cabeza a la izquierda, golilla y tuerca a la derecha
  const enEje = (geo: THREE.BufferGeometry) => geo.rotateX(Math.PI / 2).translate(EJE_DEL.x, EJE_DEL.y, 0);
  pieza(g, 'eje_delantero', fundir([
    enEje(revolucion([[0, -0.15], [0.0075, -0.15], [0.0095, -0.148], [0.0082, 0.168], [0.0072, 0.17], [0, 0.17]], 20)),
    enEje(revolucion([[0, 0.139], [0.0185, 0.139], [0.0185, 0.1428], [0, 0.1428]], 28)),
    enEje(revolucion([[0, 0.1425], [0.0148, 0.1425], [0.0148, 0.155], [0.0132, 0.1565], [0, 0.1565]], 6)),
    enEje(revolucion([[0, -0.1545], [0.0125, -0.1545], [0.0145, -0.1525], [0.0145, -0.139], [0, -0.139]], 6)),
  ]), mat.acero);

  pieza(g, 'tija_inferior', enMarco(tija(0.036, 0.035, 0.012, 0.074), T_TIJA.inferior), mat.negroMate);
  pieza(g, 'tija_superior', enMarco(tija(0.026, 0.0332, 0.046, 0.074), T_TIJA.superior), mat.negroMate);
  pieza(g, 'vastago', barra(enHorquilla(0.58, AVANCE_TIJAS), enHorquilla(0.785, AVANCE_TIJAS), 0.014, 0.014, 24), mat.acero);
  pieza(g, 'tuerca_vastago', enMarco(fundir([
    revolucion([[0, 0.78], [0.0195, 0.78], [0.0195, 0.7832], [0, 0.7832]], 28),
    revolucion([[0, 0.783], [0.0165, 0.783], [0.0165, 0.7935], [0.0148, 0.7955], [0.0085, 0.7955], [0.0085, 0.79], [0, 0.79]], 6),
  ]), 0, AVANCE_TIJAS), mat.zinc);
  crearChapa(g, mat);
  crearTorre(g, mat);
}

/** Marcas alrededor del cilindro de contacto: posiciones arriba y a la izquierda, letrero abajo. */
const texturaChapa = () => lienzo(512, 512, (c, w, h) => {
  c.fillStyle = '#4a4e52';
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  c.fillStyle = c.strokeStyle = '#e4e7ea';
  c.lineWidth = 7;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 50px Arial, sans-serif';
  [...'IGNITION'].forEach((l, i) => {
    c.save();
    c.rotate(0.98 - i * 0.28);
    c.fillText(l, 0, 211);
    c.restore();
  });
  for (const [giro, t] of [[-0.05, 'ON'], [-0.85, 'OFF'], [-1.65, 'LOCK']] as const) {
    c.save();
    c.rotate(giro);
    c.fillText(t, 0, -208);
    c.restore();
  }
});

/** Chapa de contacto entre el tablero y el manubrio: cuerpo y aro negros, disco con marcas y cilindro ranurado. */
function crearChapa(g: THREE.Group, mat: Materiales) {
  const atras = -0.007;
  const T = 0.858;
  pieza(g, 'chapa_contacto', enMarco(revolucion([
    [0, 0.775], [0.0165, 0.775], [0.0165, T - 0.024], [0.0188, T - 0.021], [0.0195, T - 0.018], [0.0195, T - 0.004], [0.0188, T - 0.0015], [0.0162, T], [0.0142, T], [0.0134, T - 0.0025], [0, T - 0.0025],
  ], 36), 0, atras), mat.negroMate);
  const marcas = texturaChapa();
  pieza(g, 'chapa_marcas', enMarco(new THREE.CircleGeometry(0.0134, 32).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), T - 0.0022, atras),
    new THREE.MeshStandardMaterial({ color: marcas ? 0xffffff : 0x4a4e52, map: marcas, roughness: 0.5, metalness: 0.3 }));
  pieza(g, 'chapa_cilindro', enMarco(revolucion([[0, T - 0.006], [0.0084, T - 0.006], [0.0084, T - 0.001], [0.0077, T - 0.0002], [0.0066, T - 0.0002], [0.0062, T - 0.0009], [0, T - 0.0009]], 28), 0, atras), mat.aluminio);
  pieza(g, 'chapa_ranura', enMarco(cajaRedonda(0.0016, 0.0012, 0.0082, 0.0004, 1), T - 0.0008, atras), mat.cable);
}

/** Torre común del manubrio y dos bridas ovaladas, cada una con un perno delante y otro detrás del tubo. */
function crearTorre(g: THREE.Group, mat: Materiales) {
  const ATRAS = 0.03;
  const Z = 0.044;
  // Contornos en planta: x hacia adelante, y a lo ancho
  const ovalo = (largo: number, ancho: number) => {
    const [l, r] = [largo / 2, ancho / 2];
    return forma(redondear([[l, -r * 0.42], [l, r * 0.42], [l * 0.6, r * 0.93], [0, r], [-l * 0.6, r * 0.93], [-l, r * 0.42], [-l, -r * 0.42], [-l * 0.6, -r * 0.93], [0, -r], [l * 0.6, -r * 0.93]], 0.008, 3));
  };
  const puente = () => forma(redondear([[0.0145, -0.014], [0.0145, 0.014], [0.022, 0.034], [0.022, 0.044], [-0.022, 0.044], [-0.022, 0.034], [-0.0155, 0.014], [-0.0155, -0.014], [-0.022, -0.034], [-0.022, -0.044], [0.022, -0.044], [0.022, -0.034]], 0.006, 2));
  // Tapa del puente con un bolsillo de cinco lados junto a cada brida
  const tapa = puente();
  for (const s of [1, -1]) {
    tapa.holes.push(new THREE.Path([[0.0115, 0.0285], [0.0065, 0.022], [-0.0065, 0.022], [-0.0115, 0.0285], [-0.0115, 0.036], [0.0115, 0.036]].map(([x, z]) => new THREE.Vector2(x, z * s))));
  }
  const torre = [enMarco(placaTendida(puente(), 0.0375, 0.002), 0.85675, ATRAS), enMarco(placaTendida(tapa, 0.0045, 0.0008), 0.8765, ATRAS)];
  const bridas: THREE.BufferGeometry[] = [];
  const lista: Perno[] = [];
  ambosLados((s) => {
    // Pata sobre la tija, media brida de abajo y tapa ovalada separada por una rendija
    torre.push(enMarco(placaTendida(ovalo(0.042, 0.026), 0.068, 0.002), 0.812, ATRAS, s * Z), enMarco(placaTendida(ovalo(0.056, 0.026), 0.024, 0.002), 0.849, ATRAS, s * Z));
    bridas.push(enMarco(placaTendida(ovalo(0.058, 0.027), 0.0215, 0.0028), 0.87325, ATRAS, s * Z));
    for (const d of [-0.0185, 0.0185]) lista.push({ pos: enHorquilla(0.8835, ATRAS + d, s * Z), normal: DIR_ARRIBA });
  });
  pieza(g, 'torre_manubrio', fundir(torre), mat.negroMate);
  pieza(g, 'bridas_manubrio', fundir(bridas), mat.negroMate);
  pernos(g, 'pernos_torres', lista, mat.acero, 0.0056, 'allen');
}
