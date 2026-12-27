/** Cubrecarter, pedal de freno, arranque y palanca de cambios. */
import * as THREE from 'three';
import { ESCALA, cajaRedonda, pieza, pt } from './base';
import type { Px } from './base';
import { EJE_Z, V, aMetros, cano, chapa, circulo, forma, fundir, giro, losa, puntosDe, relieve, resorte, vastago } from './motor_util';
import type { Tornilleria, MaterialesMotor, V2 } from './motor_util';

export function crearMandos(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  crearCubrecarter(g, mat, tor);
  crearPedalFreno(g, mat, tor);
  crearArranque(g, mat, tor);
  crearPalancaCambios(g, mat, tor);
}

/** Protector envolvente: perfil lateral calcado de la foto y costados que abrazan la cuna. */
function crearCubrecarter(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const perfil = new THREE.CatmullRomCurve3([pt(358, 220), pt(358.2, 230), pt(355, 240.5), pt(349.5, 251), pt(341, 260), pt(330, 265.8), pt(316, 267.6), pt(296, 266.8)], false, 'centripetal');
  const largo = perfil.getLength();
  const suave = THREE.MathUtils.smoothstep;
  /** Semiancho plano antes de doblar hacia arriba. */
  const plano = (u: number) => 0.034 + 0.056 * suave(u, 0.02, 0.13);
  const RADIO = 0.024;
  const superficie = (u: number, v: number) => {
    const t = THREE.MathUtils.clamp(u / largo, 0, 1);
    const p = perfil.getPointAt(t);
    const d = perfil.getTangentAt(t);
    const n = V(-d.y, d.x, 0); // hacia afuera (adelante y abajo)
    const w = plano(u);
    const s = Math.sign(v) || 1;
    const giroMax = 1.25;
    const a = THREE.MathUtils.clamp((Math.abs(v) - w) / RADIO, 0, giroMax);
    const recto = Math.max(0, Math.abs(v) - w - RADIO * giroMax);
    const z = Math.min(Math.abs(v), w) + Math.sin(a) * RADIO + Math.cos(a) * recto;
    const sube = (1 - Math.cos(a)) * RADIO + Math.sin(a) * recto;
    // Nervios longitudinales y canal central
    const nervio = (c: number, ancho: number) => Math.exp(-(((Math.abs(v) - c) / ancho) ** 2));
    const fundido = suave(u, 0.015, 0.05) * (1 - suave(u, largo - 0.06, largo - 0.015));
    const relieveN = fundido * (0.0042 * nervio(0.019, 0.0046) + 0.0042 * nervio(0.045, 0.0046) * suave(u, 0.07, 0.11));
    return p.addScaledVector(n, relieveN - sube).setZ(s * z);
  };
  const m = largo;
  const medio: V2[] = [[0.004, 0.05], [0.05, 0.1], [0.1, 0.134], [0.15, 0.142], [0.2, 0.138], [m - 0.03, 0.122], [m - 0.004, 0.104]];
  const contorno = [...medio.map(([u, v]): V2 => [u, -v]), ...medio.slice().reverse()];
  const radios = [0.014, 0.03, 0.03, 0.03, 0.03, 0.03, 0.014];
  const oblongo = (u: number, v: number, lu: number, lv: number, inclina = 0): V2[] =>
    puntosDe(forma([[u - lu, v - lv - inclina], [u + lu, v - lv + inclina], [u + lu, v + lv + inclina], [u - lu, v + lv - inclina]], Math.min(lu, lv) * 1.1), 4);
  const huecos: V2[][] = [];
  for (const s of [-1, 1]) {
    for (const u of [0.118, 0.142, 0.166]) huecos.push(oblongo(u, s * 0.116, 0.0062, 0.0085, s * 0.002));
    huecos.push(circulo(0.2, s * 0.084, 0.0058), oblongo(m - 0.05, s * 0.0665, 0.016, 0.0045), oblongo(0.112, s * 0.032, 0.016, 0.0042));
  }
  for (const u of [m - 0.075, m - 0.045]) huecos.push(oblongo(u, 0, 0.01, 0.0055));
  // La malla se arma con v estirado 2,4 veces: mas finura a traves de los nervios que a lo largo
  const estirar = (c: V2[]) => c.map(([u, v]): V2 => [u, v * 2.4]);
  pieza(g, 'cubrecarter', chapa({
    contorno: estirar(puntosDe(forma(contorno, [...radios, ...radios.slice().reverse()]), 5)),
    huecos: huecos.map(estirar), f: (u, v) => superficie(u, -v / 2.4), grosor: 0.0032, paso: 0.0195,
  }), mat.protector);

  // Tacos y pernos que lo unen a la cuna
  const puntosFijos: [number, number][] = [[0.026, 0.026], [0.2, 0.0885]];
  const lista = puntosFijos.flatMap(([u, v]) => [-1, 1].map((s) => {
    const p = superficie(u, s * v);
    const n = superficie(u, s * v + 1e-3).sub(p).cross(superficie(u + 1e-3, s * v).sub(p)).normalize();
    return { p, n };
  }));
  fundir(g, 'cubrecarter_tacos', mat.chasis, [
    ...lista.map(({ p, n }) => vastago(p.clone().addScaledVector(n, -0.016), p.clone().addScaledVector(n, -0.002), 0.0085, 14)),
    // Puente superior al tubo delantero
    vastago(pt(354.4, 224.5, -0.03), pt(354.4, 224.5, 0.03), 0.007, 14),
  ]);
  tor.poner(g, lista.map(({ p, n }) => ({ pos: p.clone().addScaledVector(n, 0.0025), normal: n })), mat.acero, 0.0062);
}

/** Pedal de freno forjado: cubo junto al arranque, brazo plano hacia adelante y punta plegable dentada. */
function crearPedalFreno(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const eje = pt(287.4, 246.4, 0);
  const plano = (c: Px[], r: number, z: number, e: number) => relieve(forma(aMetros(c), r * ESCALA) as THREE.Shape, z, z + e, { bisel: 0.0022, segmentos: 2 });
  fundir(g, 'pedal_freno', mat.forja, [
    giro([[0.0085, 0.1], [0.0145, 0.1], [0.0155, 0.1015], [0.0155, 0.1525], [0.0145, 0.154], [0.0095, 0.154], [0.0085, 0.153], [0.0085, 0.1]], eje, EJE_Z, 30),
    plano([[287, 243.8], [299, 246.6], [313, 248.6], [320.6, 246], [322.8, 248.6], [314.6, 252.4], [299, 250.8], [286.8, 249.4]], 1.4, 0.139, 0.0115),
    // Brazo trasero: pletina curva y ancha que baja hasta la horquilla de la bomba
    plano([[285.6, 243.6], [290, 247.4], [284, 251.4], [276, 254.8], [271, 261.2], [263.4, 267], [253, 271.4], [248.4, 270], [249, 266.4], [257.4, 264.8], [264.8, 259.6], [268.4, 252], [275, 247.2]], 1.8, 0.1354, 0.0062),
    // Horquilla de la punta
    cajaRedonda(0.016, 0.017, 0.022, 0.003).rotateZ(0.35).translate(pt(322, 0).x, pt(0, 247.2).y, 0.146),
  ]);
  fundir(g, 'pedal_freno_eje', mat.acero, [vastago(eje.clone().setZ(0.07), eje.clone().setZ(0.151), 0.0088, 20)]);
  // Estribo: anillo de pletina con dientes en el canto superior
  const planta: V2[] = [[0, -0.011], [0.036, -0.0165], [0.056, -0.0135], [0.0625, 0], [0.056, 0.0135], [0.036, 0.0165], [0, 0.011]];
  const aroP = forma(planta, [0.004, 0.012, 0.011, 0.012, 0.011, 0.012, 0.004]) as THREE.Shape;
  const hueco = forma(planta.map(([x, z]): V2 => [0.0045 + x * 0.875, z * 0.76]), [0.003, 0.01, 0.009, 0.01, 0.009, 0.01, 0.003], new THREE.Path());
  aroP.holes.push(hueco);
  const canto = puntosDe(forma(planta, 0.011), 4);
  const largo = new THREE.CatmullRomCurve3(canto.map(([x, z]) => V(x * 0.965 + 0.001, 0, z * 0.9)), true);
  const dientes = Array.from({ length: 22 }, (_, i) => { const p = largo.getPointAt(i / 22); return new THREE.ConeGeometry(0.0038, 0.005, 4).translate(p.x, 0.0128, p.z); });
  const base = pt(323.2, 246.6, 0.146);
  fundir(g, 'pedal_freno_punta', mat.forja, [losa(aroP, 0, 0.0115, { bisel: 0.0012, segmentos: 1 }), ...dientes.filter((_, i) => i !== 0)].map((q) => q.rotateZ(0.1).translate(base.x, base.y - 0.004, base.z)));
  tor.poner(g, [{ pos: pt(322, 247.2, 0.158), normal: EJE_Z }], mat.acero, 0.0052);
  pieza(g, 'pedal_freno_resorte', resorte(pt(268, 266.2, 0.128), pt(284.5, 264.6, 0.12), 0.0042, 0.001, 16), mat.zinc);
  fundir(g, 'pedal_freno_oreja', mat.chasis, [vastago(pt(287, 261, 0.11), pt(284.3, 265, 0.1205), 0.0032, 10), vastago(pt(265.6, 263.6, 0.138), pt(268, 266.4, 0.1265), 0.0032, 10)]);
}

/** Palanca de arranque: barra negra delgada que sube por delante del protector y se dobla arriba hacia adelante. */
function crearArranque(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const eje = pt(284.6, 238, 0);
  const cara = 0.133;
  const q = [pt(285.2, 233, 0.131), pt(285, 226, 0.141), pt(286.4, 212, 0.166), pt(289.4, 195.6, 0.1915), pt(290.1, 193.8, 0.193), pt(291.6, 192.6, 0.194), pt(303.4, 187.4, 0.202)];
  fundir(g, 'arranque', mat.forja, [
    cano(new THREE.CatmullRomCurve3(q, false, 'centripetal'), 0.0072, 60, 14),
    // Mordaza partida que aprieta el eje estriado
    vastago(eje.clone().setZ(cara - 0.03), eje.clone().setZ(cara), 0.0145, 24),
    relieve(forma(aMetros([[282.4, 238], [283.2, 231], [287, 231], [287.6, 238]]), 0.004) as THREE.Shape, cara - 0.018, cara + 0.002, { bisel: 0.002, segmentos: 2 }),
    cajaRedonda(0.017, 0.013, 0.02, 0.002).translate(eje.x + 0.012, eje.y - 0.007, cara - 0.013),
  ]);
  fundir(g, 'arranque_eje', mat.acero, [vastago(eje.clone().setZ(0.07), eje.clone().setZ(cara + 0.0045), 0.0082, 20)]);
  pieza(g, 'arranque_buje', giro([[0, 0.07], [0.021, 0.07], [0.021, 0.0925], [0.0195, 0.0945], [0, 0.0945]], eje, EJE_Z, 30), mat.tapa);
  tor.poner(g, [{ pos: V(eje.x + 0.0125, eje.y - 0.0135, cara - 0.013), normal: V(0, -1, 0) }], mat.zinc, 0.0048);
}

/** Palanca de cambios: pletina negra que baja hacia adelante, se quiebra y termina en un taco de goma estriada. */
function crearPalancaCambios(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const eje = pt(295.4, 248, 0);
  const punta = pt(320.4, 266.4, 0);
  const contorno: Px[] = [[293.4, 249.4], [297.8, 246], [303.4, 252.4], [310, 259.4], [313.4, 261.6], [321, 263.9], [322.6, 266.6], [320.6, 268.8], [311.6, 265], [307, 262], [300.4, 255.4]];
  fundir(g, 'pedal_cambio', mat.forja, [
    giro([[0, 0.126], [0.0132, 0.126], [0.0142, 0.127], [0.0142, 0.1475], [0.0132, 0.1485], [0, 0.1485]], eje, V(0, 0, -1), 26),
    relieve(forma(aMetros(contorno), [0.006, 0.006, 0.02, 0.02, 0.014, 0.008, 0.008, 0.008, 0.014, 0.02, 0.02]) as THREE.Shape, -0.1385, -0.1475, { bisel: 0.0022, segmentos: 2 }),
    cajaRedonda(0.018, 0.02, 0.016, 0.002).translate(eje.x - 0.011, eje.y + 0.008, -0.1385),
    // Nudillo del taco plegable y su pasador
    cajaRedonda(0.0165, 0.018, 0.017, 0.003).translate(punta.x, punta.y, -0.1535),
    vastago(punta.clone().add(V(0, -0.0105, -0.1545)), punta.clone().add(V(0, 0.0108, -0.1545)), 0.0048, 14),
  ]);
  fundir(g, 'pedal_cambio_eje', mat.partida, [vastago(eje.clone().setZ(-0.1), eje.clone().setZ(-0.151), 0.0078, 18)]);
  const estrias: V2[] = [[0, 0.16], [0.0084, 0.16]];
  for (let i = 0; i < 6; i++) estrias.push([0.0104, 0.1628 + i * 0.0058], [0.0104, 0.166 + i * 0.0058], [0.0086, 0.1668 + i * 0.0058], [0.0086, 0.168 + i * 0.0058]);
  estrias.push([0.0106, 0.1985], [0.0106, 0.2025], [0.0094, 0.204], [0, 0.204]);
  pieza(g, 'pedal_cambio_taco', giro(estrias, punta, V(0, 0, -1), 20), mat.goma);
  tor.poner(g, [{ pos: V(eje.x - 0.0125, eje.y + 0.0195, -0.1385), normal: V(0, 1, 0) }], mat.zinc, 0.0045);
}
