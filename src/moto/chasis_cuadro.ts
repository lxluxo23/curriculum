/** Cuadro tubular soldado: pipa, viga, cunas, subchasis, refuerzos y cordones de soldadura. */
import * as THREE from 'three';
import { AVANCE_TIJAS, ambosLados, barra, enHorquilla, pernos, pieza, pt, tubo } from './base';
import type { Lado, Px } from './base';
import { V, base3, buje, chapa, cordon, instanciar, juntar, orientar, repartir, revolucion, sdTubo, soldar } from './chasis_util';
import type { MaterialesChasis } from './chasis';

const R = 0.0135;
export const PIVOTE: Px = [265, 238];

/** Tubo lateral de una pieza: baja de la viga, pasa por el pivote y abraza el motor por debajo. */
const rutaLateral = (s: Lado) => [
  pt(262, 161), pt(263, 167, s * 0.045), pt(263.5, 177, s * 0.078), pt(266, 205, s * 0.096), pt(267.5, 226, s * 0.106),
  pt(268.5, 242, s * 0.108), pt(275, 254, s * 0.105), pt(287, 261, s * 0.098), pt(305, 262.5, s * 0.094),
  pt(334, 257.5, s * 0.088), pt(346, 245, s * 0.064), pt(351, 229, 0),
];
const rutaRiel = (s: Lado) => [pt(264, 163), pt(248, 159, s * 0.085), pt(200, 146, s * 0.1), pt(150, 131, s * 0.1), pt(118, 122, s * 0.075)];

const viga = [enHorquilla(0.7, AVANCE_TIJAS + 0.022), pt(342, 141), pt(302, 154), pt(262, 161)];
const delantero = [enHorquilla(0.672, AVANCE_TIJAS + 0.036), enHorquilla(0.62, 0.105), pt(369, 184), pt(355, 216), pt(350, 232)];
const densa = (p: THREE.Vector3[]) => new THREE.CatmullRomCurve3(p, false, 'centripetal').getPoints(40);

export function crearCuadro(g: THREE.Group, mat: MaterialesChasis) {
  // Pipa de direccion con asientos de rodamiento ensanchados
  const [pie, tope] = [enHorquilla(0.612, AVANCE_TIJAS), enHorquilla(0.748, AVANCE_TIJAS)];
  const l = pie.distanceTo(tope);
  pieza(g, 'pipa_direccion', orientar(revolucion([
    [0, 0], [0.0295, 0], [0.031, 0.0015], [0.031, 0.018], [0.029, 0.023], [0.029, l - 0.023], [0.031, l - 0.018], [0.031, l - 0.0015], [0.0295, l], [0, l],
  ], 26), pie, tope.clone().sub(pie)), mat.chasis);

  const tubos = [tubo(viga, 0.021, 14, 6), tubo(delantero, 0.018, 14, 5), ...refuerzosPipa()];
  const soldaduras = [
    soldar(viga[0].clone().lerp(viga[1], 0.3), viga[0].clone().lerp(viga[1], -0.2), 0.021, sdTubo([pie, tope], 0.029), 0.0058),
    soldar(enHorquilla(0.64, 0.103), enHorquilla(0.66, 0.05), 0.018, sdTubo([pie, tope], 0.029), 0.0054),
  ];
  const [sdViga, sdDelantero] = [sdTubo(densa(viga), 0.021), sdTubo(densa(delantero), 0.018)];

  const golillas: THREE.BufferGeometry[] = [];
  ambosLados((s) => {
    const [lateral, riel] = [rutaLateral(s), rutaRiel(s)];
    const tirante = [pt(266, 205, s * 0.0955), pt(178, 139, s * 0.1)];
    const [sdLateral, sdRiel] = [sdTubo(densa(lateral), R), sdTubo(densa(riel), R)];
    tubos.push(tubo(lateral, R, 12, 4), tubo(riel, R, 10, 6), barra(tirante[0], tirante[1], 0.0115, undefined, 14));
    soldaduras.push(
      soldar(lateral[1], lateral[0], R, sdViga),
      soldar(lateral[10], lateral[11], R, sdDelantero),
      soldar(riel[0].clone().lerp(riel[1], 0.6), riel[0], R, sdViga),
      soldar(tirante[0].clone().lerp(tirante[1], 0.15), tirante[0], 0.0115, sdLateral),
      soldar(tirante[0].clone().lerp(tirante[1], 0.9), tirante[1], 0.0115, sdRiel),
    );
    for (const [x, y, z, r] of [[200, 146, 0.1, 0.01], [150, 131, 0.1, 0.01]]) soldaduras.push(soldar(pt(x, y, s * 0.06), pt(x, y, s * z), r, sdRiel));
    for (const [x, y, z, r] of [[299, 262.4, 0.094, 0.01], [272, 252.5, 0.106, 0.011], [262.8, 173, 0.07, 0.013]]) {
      soldaduras.push(soldar(pt(x, y, s * 0.03), pt(x, y, s * z), r, sdLateral));
    }
    golillas.push(placaPivote(s, tubos, soldaduras));
  });

  // Travesanos: [px, py, medio largo, radio]
  for (const [x, y, z, r] of [[200, 146, 0.1, 0.01], [150, 131, 0.1, 0.01], [118, 122, 0.077, 0.0105], [299, 262.4, 0.094, 0.01], [272, 252.5, 0.106, 0.011], [262.8, 173, 0.074, 0.013]]) {
    tubos.push(barra(pt(x, y, -z), pt(x, y, z), r, undefined, 14));
  }
  // Orejas del anclaje delantero del motor
  ambosLados((s) => tubos.push(chapa([[343, 224], [354, 218], [357, 224], [355, 233], [345, 238]], s * 0.022, s * 0.028)));

  juntar(g, 'cuadro_tubular', tubos, mat.chasis);
  juntar(g, 'golilla_pivote', golillas, mat.acero);
  juntar(g, 'cordones_soldadura', soldaduras, mat.soldadura);
  pernos(g, 'perno_motor_delantero', ([1, -1] as Lado[]).map((s) => ({ pos: pt(348, 229.5, s * 0.029), normal: V(0, 0, s) })), mat.acero, 0.0075);
  arnes(g, mat);
}

/** Cartelas entre la pipa, la viga y el tubo delantero, con agujeros de alivianado. */
function refuerzosPipa() {
  return ([1, -1] as Lado[]).map((s) => chapa(
    [[372, 128], [346, 138.5], [349, 146], [360, 153], [368, 166], [374, 160], [373.5, 142]], s * 0.0135, s * 0.0185,
    { agujeros: [[362, 143, 0.011], [368.5, 153, 0.006]], radio: 0.01 },
  ));
}

/** Placa que cierra la zona del pivote: alma soldada, buje pasante; devuelve la golilla de la tuerca. */
function placaPivote(s: Lado, tubos: THREE.BufferGeometry[], soldaduras: THREE.BufferGeometry[]) {
  const contorno: Px[] = [[258, 215], [267, 214], [271, 238], [277, 250], [274, 258.5], [262, 259.5], [255, 251], [253.5, 236]];
  tubos.push(chapa(contorno, s * 0.1035, s * 0.1115, { agujeros: [[261, 224.5, 0.009]], radio: 0.012 }));
  // Bujes del eje del basculante y del soporte de la bomba de freno
  tubos.push(buje(pt(...PIVOTE, s * 0.09), pt(...PIVOTE, s * 0.1235), 0.0205));
  if (s > 0) for (const p of FIJACIONES_BOMBA) tubos.push(buje(pt(...p, s * 0.105), pt(...p, s * 0.1245), 0.0095, 0.001, 12));
  soldaduras.push(soldar(pt(...PIVOTE, s * 0.123), pt(...PIVOTE, s * 0.1), 0.0205, (p) => Math.abs(p.z) - 0.1118, 0.0042));
  // Cordon de la placa contra el tubo, por la cara visible
  const linea = repartir([pt(261.4, 217, s * 0.1115), pt(262, 231.5, s * 0.1115)], 0.0026);
  soldaduras.push(cordon(linea, 0.0026, false, () => V(0, 0, s)));
  return orientar(revolucion([[0, -0.002], [0.0165, -0.002], [0.0165, 0.0015], [0.0148, 0.0025], [0.0095, 0.0025], [0, 0.0025]], 26), pt(...PIVOTE, s * 0.125), V(0, 0, s));
}

/** Pernos del soporte de la bomba de freno (lado derecho), comunes con chasis_apoyos. */
export const FIJACIONES_BOMBA: Px[] = [[259, 245.2], [262.5, 252.6]];

/** Arnes electrico que baja por el tubo izquierdo hasta la tapa del pinon, con amarras plasticas. */
function arnes(g: THREE.Group, mat: MaterialesChasis) {
  const ruta = [pt(258, 164, -0.05), pt(258.5, 178, -0.085), pt(261.3, 205, -0.103), pt(262.5, 221, -0.1145), pt(269, 229, -0.1245), pt(277, 231, -0.117), pt(284, 233, -0.1)];
  pieza(g, 'arnes_electrico', tubo(ruta, 0.0052, 7, 5), mat.cable);
  const curva = new THREE.CatmullRomCurve3(ruta, false, 'centripetal');
  const amarras: THREE.Matrix4[] = [];
  const collar = new THREE.TorusGeometry(0.0118, 0.0011, 4, 16).scale(1.18, 0.62, 2.2);
  for (const t of [0.28, 0.42, 0.55]) {
    const p = curva.getPoint(t);
    const tan = curva.getTangent(t);
    const haciaTubo = V(1, 0, 0).addScaledVector(tan, -tan.x).normalize();
    amarras.push(base3(p.addScaledVector(haciaTubo, 0.0075), haciaTubo, tan.clone().cross(haciaTubo)));
  }
  instanciar(g, 'amarra_plastica', collar, mat.goma, amarras);
}
