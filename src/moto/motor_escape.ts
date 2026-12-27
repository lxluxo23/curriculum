/** Escape: colector con sonda de oxigeno y protector satinado con ranuras. El silenciador vive en motor_silenciador. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ESCALA, PX_CENTRO, pieza, pt } from './base';
import type { Perno, Px } from './base';
import { EJE_Z, V, aMetros, aro, cano, chapa, forma, fundir, giro, manguera, puntosDe, relieve, relievePx, vastago } from './motor_util';
import type { Tornilleria, MaterialesMotor, V2 } from './motor_util';
import { delCilindro } from './motor_cilindro';
import { crearSilenciador } from './motor_silenciador';

const R_COLECTOR = 0.0185;

export function crearEscape(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  crearColector(g, mat, tor);
  crearProtectorColector(g, mat, tor);
  crearSilenciador(g, mat, tor);
}

function crearColector(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const [p0, p1] = [delCilindro(0.0805, 0.145, 0), delCilindro(0.0965, 0.145, 0)];
  const eje = p1.clone().sub(p0).normalize();
  const curva = new THREE.CatmullRomCurve3([
    p0, p1, pt(349.5, 190.4, 0.015), pt(355, 196, 0.047), pt(357.6, 203.4, 0.086), pt(353.8, 208.4, 0.124), pt(345, 208.8, 0.146), pt(334, 205.6, 0.152),
    pt(318, 201, 0.152), pt(300, 198.6, 0.152), pt(284, 202.4, 0.146), pt(271, 206.6, 0.134), pt(258, 206.8, 0.1335), pt(248, 207.6, 0.144), pt(238, 207.2, 0.1445), pt(229, 206.4, 0.14), pt(221.5, 205.2, 0.138),
  ], false, 'centripetal');
  const cordon = (t: number) => aro(curva.getPointAt(t), curva.getTangentAt(t), R_COLECTOR, 0.0019, 24, 5);
  fundir(g, 'escape_colector', mat.termico, [cano(curva, R_COLECTOR, 76, 18), cordon(0.05), cordon(0.27), cordon(0.44), cordon(0.9)]);

  // Brida ovalada con esparragos y tuercas
  const giroBrida = (geo: THREE.BufferGeometry) => geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EJE_Z, eje));
  const brida = (h: number, z: number, e: number) => giroBrida(relieve(forma([[-0.018, -h], [0.018, -h], [0.03, 0], [0.018, h], [-0.018, h], [-0.03, 0]], 0.012) as THREE.Shape, z, z + e, { bisel: 0.0015 })).translate(p0.x, p0.y, p0.z);
  const alto = V(-eje.y, eje.x, 0);
  const esparragos = [-1, 1].map((s) => p0.clone().addScaledVector(alto, s * 0.0325));
  fundir(g, 'escape_brida', mat.partida, [
    brida(0.041, 0.003, 0.007),
    giro([[0, 0], [0.0238, 0], [0.0238, 0.014], [0.0215, 0.016], [0, 0.016]], p0, eje, 28),
    ...esparragos.map((p) => vastago(p.clone().addScaledVector(eje, -0.03), p.clone().addScaledVector(eje, 0.024), 0.0032, 10)),
  ]);
  tor.poner(g, esparragos.map((p): Perno => ({ pos: p.clone().addScaledVector(eje, 0.0135), normal: eje })), mat.zinc, 0.006);

  // Sonda de oxigeno sobre la curva, con su cable hacia el chasis
  const t = 0.235;
  const pie = curva.getPointAt(t);
  const dir = V(0.12, 1, 0.25).normalize();
  fundir(g, 'sonda_oxigeno_base', mat.termico, [giro([[0, 0.012], [0.0125, 0.012], [0.0115, 0.0235], [0, 0.0235]], pie, dir, 20)]);
  fundir(g, 'sonda_oxigeno', mat.acero, [
    giro([[0, 0.022], [0.0112, 0.022], [0.0112, 0.0305], [0, 0.0305]], pie, dir, 6),
    giro([[0, 0.03], [0.0078, 0.03], [0.0078, 0.047], [0.0068, 0.049], [0.0068, 0.056], [0.0045, 0.058], [0, 0.058]], pie, dir, 20),
  ]);
  const punta = pie.clone().addScaledVector(dir, 0.057);
  pieza(g, 'sonda_oxigeno_cable', manguera([punta, punta.clone().addScaledVector(dir, 0.012), pt(350, 187, 0.052), pt(345, 180, 0.046), pt(341, 173, 0.034)], 0.0027), mat.cable);
}

/** Protector del colector: chapa satinada que baja hacia atras, con dos paneles hundidos y seis ranuras caladas. */
function crearProtectorColector(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const borde: Px[] = [[271.6, 207.6], [273.6, 203.8], [279, 199.8], [285.6, 195.8], [292, 193], [298, 191.3], [305, 191], [313, 192], [322, 194.8], [331, 198.7], [337.5, 202.3], [341.3, 205.8], [341.8, 208.8], [339, 210.4], [333, 210.2], [325, 208], [316, 205.9], [308, 204.9], [302, 205.4], [297, 207.2], [292, 209.4], [286, 211.4], [279.5, 213], [274, 213.6], [272.2, 211.6]];
  const curva = new THREE.CatmullRomCurve3(borde.map(([x, y]) => pt(x, y)), true, 'centripetal');
  const contorno = curva.getSpacedPoints(120).slice(0, -1).map((p): V2 => [p.x, p.y]).reverse();
  const base = (x: number) => 0.1565 - 0.012 * THREE.MathUtils.smoothstep(300 - (x / ESCALA + PX_CENTRO), 2, 26);
  const [ALTO, REDONDEO, ESPESOR] = [0.0215, 0.0135, 0.0014];
  const superficie = (x: number, y: number, extra = 0) => V(x, y, base(x) + ALTO + extra);

  // Canto redondeado: el contorno se encoge de a poco hacia adentro y cada anillo sube por el perfil
  const PASOS = 10;
  const n = contorno.length;
  const planos: V2[][] = [contorno];
  for (let k = 0; k < PASOS; k++) {
    const r = planos[k];
    planos.push(r.map(([x, y], i) => {
      let [nx, ny] = [0, 0];
      for (let d = 1; d <= 4; d++) {
        const [p, q] = [r[(i + n - d) % n], r[(i + d) % n]];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        nx -= (q[1] - p[1]) / l;
        ny += (q[0] - p[0]) / l;
      }
      const m = Math.hypot(nx, ny) * (PASOS / REDONDEO);
      return [x + nx / m, y + ny / m];
    }));
  }
  const perfil = (k: number) => ALTO * (1 - Math.pow(1 - k / PASOS, 2.3));
  // Cara de abajo desde el centro al borde, y de vuelta por arriba
  const orden = [...planos.keys()];
  const anillos = [...orden.slice().reverse().map((k) => ({ k, z: -ESPESOR })), ...orden.map((k) => ({ k, z: 0 }))];
  const [pos, idx]: number[][] = [[], []];
  for (const { k, z } of anillos) for (const [x, y] of planos[k]) pos.push(x, y, base(x) + perfil(k) + z);
  for (let a = 0; a < anillos.length - 1; a++) for (let i = 0; i < n; i++) {
    const [p, q, j] = [a * n, (a + 1) * n, (i + 1) % n];
    idx.push(p + i, p + j, q + j, p + i, q + j, q + i);
  }
  const canto = new THREE.BufferGeometry().setIndex(idx).setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  canto.computeVertexNormals();
  const ranura = ([cx, cy]: Px): V2[] => {
    const c = pt(cx, cy);
    const [w, h, s] = [0.0031, 0.0086, 0.0019];
    return puntosDe(forma([[c.x - w + s, c.y - h], [c.x + w + s, c.y - h], [c.x + w - s, c.y + h], [c.x - w - s, c.y + h]], 0.0029), 4);
  };
  const ranuras = ([[302.8, 198.1], [307.1, 199.1], [311.4, 200.1], [315.6, 201.1], [324, 202.8], [328, 203.7]] as Px[]).map(ranura);
  pieza(g, 'protector_escape', mergeGeometries([canto.toNonIndexed(), chapa({ contorno: planos[PASOS], huecos: ranuras, f: superficie, grosor: ESPESOR, paso: 0.012 })]), mat.acerado);
  // Paneles estampados: un reborde fino que rodea cada grupo de ranuras
  const estampado = (c: Px[], r: number) => {
    const curvaP = new THREE.CatmullRomCurve3(puntosDe(forma(aMetros(c), r * ESCALA), 4).map(([x, y]) => superficie(x, y, -0.0003)), true, 'centripetal');
    return new THREE.TubeGeometry(curvaP, 90, 0.0014, 6, true);
  };
  fundir(g, 'protector_estampado', mat.acerado, [
    estampado([[299.8, 194.4], [318.6, 198.2], [318.2, 204], [312, 203], [299.4, 201.4]], 1.7),
    estampado([[320.4, 198.7], [329, 200.6], [337.6, 204], [337.6, 208], [330, 207], [320, 204.6]], 1.9),
  ]);
  // Forro oscuro: aislante entre el tubo y la tapa, visible por las ranuras
  pieza(g, 'protector_forro', relievePx([[299, 194.5], [313, 195], [334, 201.5], [337, 207], [330, 207.5], [315, 204], [300, 203.5]], 2, 0.1585, 0.1625, { bisel: 0.001, segmentos: 1 }), mat.cable);
  const fijas: V2[] = ([[296.8, 198.6], [333.6, 205.2]] as Px[]).map(([x, y]) => { const p = pt(x, y); return [p.x, p.y]; });
  fundir(g, 'protector_soporte', mat.termico, fijas.map(([x, y]) => { const p = superficie(x, y); return vastago(p.clone().setZ(0.158), p.clone().setZ(p.z - 0.001), 0.006, 12); }));
  fundir(g, 'protector_golillas', mat.acero, fijas.map(([x, y]) => giro([[0, 0], [0.0092, 0], [0.0092, 0.0008], [0.0085, 0.0014], [0, 0.0014]], superficie(x, y, 0.0002), EJE_Z, 24)));
  tor.poner(g, fijas.map(([x, y]) => ({ pos: superficie(x, y, 0.0024), normal: EJE_Z })), mat.acero, 0.0056, 'allen');
}
