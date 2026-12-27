/** Mascara: visera facetada con sus dos paneles "Touring", luz de posicion en V, labio y mejillas negras. */
import * as THREE from 'three';
import { ambosLados, enHorquilla, loftSuave, pernos, pieza, pt, tubo } from './base';
import type { Lado, Px, Px3 } from './base';
import { CONTORNO_LENTE, altoLente, anilloCompleto, enFoco } from './frontal_foco';
import { cascaron, curvaViva, densificar, desplazar, normalesRejilla, rosca, simetrica, unir, vivosSimetricos } from './frontal_formas';
import type { OpcionesCascaron, Rejilla } from './frontal_formas';
import { PANEL, conMapa, texturaPaneles } from './frontal_graficas';
import type { Materiales } from './materiales';

/** Filas de la visera, de atras hacia el foco. Columnas: arista central, medio panel, borde del panel y ala. */
const VISERA: Px3[][] = [
  [[390.5, 76.4, 0], [387.5, 78.2, 0.036], [382, 81, 0.072], [371.5, 85, 0.104]],
  [[396, 76.2, 0], [393.4, 78.4, 0.036], [388.4, 82, 0.072], [373, 87, 0.11]],
  [[400.5, 78.4, 0], [399.6, 82.4, 0.033], [398, 86.6, 0.066], [377, 90.6, 0.114]],
  [[413, 94.5, 0], [408.6, 93.4, 0.032], [403.6, 92.6, 0.064], [383, 95.6, 0.118]],
  [[410.6, 97.4, 0], [406.6, 96.2, 0.032], [401, 95.2, 0.063], [381, 97.6, 0.114]],
];
const LABIO: Px3[][] = [
  [[411.6, 99.4, 0], [407.4, 97.4, 0.036], [399.6, 95.4, 0.074], [385, 96, 0.112], [377, 97.8, 0.117]],
  [[416.2, 100.6, 0], [411.8, 98.4, 0.036], [402.6, 95.8, 0.077], [389, 96.4, 0.1155], [379, 98.6, 0.121]],
  [[416.6, 103, 0], [412.6, 101, 0.042], [404.2, 98.6, 0.083], [391.4, 98.2, 0.1185], [380.4, 100.6, 0.124]],
  [[413, 105, 0], [409, 103.2, 0.042], [400, 101.2, 0.083], [387, 101, 0.114], [378, 102.4, 0.12]],
];

function crearVisera(g: THREE.Group, mat: Materiales) {
  const interior = pt(384, 92);
  const concha = (nombre: string, filas: Px3[][], m: THREE.Material, vivosI: number[], vivosJ: number[], extra: Partial<OpcionesCascaron> = {}) =>
    pieza(g, nombre, cascaron(densificar(simetrica(filas), 4, 4, vivosI, vivosSimetricos(filas[0].length, vivosJ)), { interior, grosor: 0.0035, pliegue: 0.35, ...extra }), m);
  concha('cupula', VISERA, mat.negroBrillo, [1, 2, 3], [0, 2]);
  concha('cupula_labio', LABIO, mat.negroBrillo, [1, 2], [0]);

  // Paneles graficados: laminas pegadas sobre las dos caras planas de la visera
  const densa = densificar(simetrica(VISERA), 4, 4, [1, 2, 3], vivosSimetricos(4, [0, 2]));
  const n = normalesRejilla(densa, false, interior);
  const paneles = [1, -1].map((s) => {
    const columnas = Array.from({ length: 9 }, (_, k) => 12 + s * k);
    const cara = [8, 9, 10, 11, 12].map((i) => columnas.map((j) => {
      // La normal de las orillas mezcla dos caras: se usa la del centro del panel
      return densa[i][j].clone().addScaledVector(n[10][12 + s * 4], 0.0009);
    }));
    const [origen, fin] = [cara[4][0], cara[4][8]];
    const mm = 99 / fin.distanceTo(origen); // la grafica se midio con un borde inferior de 99
    const e1 = fin.clone().sub(origen).normalize();
    const e2 = cara[0][0].clone().sub(origen);
    e2.addScaledVector(e1, -e2.dot(e1)).normalize();
    return cascaron(cara, {
      interior, grosor: 0.0014, pliegue: 0.35,
      uv: (p) => {
        const d = p.clone().sub(origen);
        return [0.5 + s * ((d.dot(e1) * mm + PANEL.margen) / PANEL.ancho) * -0.5, (d.dot(e2) * mm + PANEL.margen) / PANEL.alto];
      },
    });
  });
  const satinado = conMapa(mat.negroBrillo, texturaPaneles());
  satinado.roughness = 0.42;
  satinado.clearcoat = 0.5;
  satinado.clearcoatRoughness = 0.25;
  pieza(g, 'cupula_paneles', unir(paneles), satinado);

  crearPosicion(g, mat, interior);

  // Costillas interiores y soporte de pletina hasta la tija superior
  const costillas: THREE.BufferGeometry[] = [];
  ambosLados((s) => {
    costillas.push(loftSuave([
      [pt(391, 87.4, s * 0.05), pt(396, 86.6, s * 0.05), pt(396, 86.6, s * 0.055), pt(391, 87.4, s * 0.055)],
      [pt(389, 94.4, s * 0.06), pt(396.4, 93.4, s * 0.06), pt(396.4, 93.4, s * 0.066), pt(389, 94.4, s * 0.066)],
      [pt(386, 104, s * 0.08), pt(396, 102, s * 0.08), pt(396, 102, s * 0.086), pt(386, 104, s * 0.086)],
    ], 4, 1));
    pieza(g, 'cupula_soporte', tubo([enHorquilla(0.768, -0.012, s * 0.06), enHorquilla(0.775, -0.045, s * 0.07), pt(389, 100, s * 0.08), pt(395, 101, s * 0.083)], 0.0055, 10), mat.chasis);
  });
  pieza(g, 'cupula_costilla', unir(costillas), mat.negroMate);
  pernos(g, 'cupula_pernos', ([1, -1] as Lado[]).map((s) => ({ pos: pt(378, 92.6, s * 0.1156), normal: new THREE.Vector3(0.3, 0.12, s) })), mat.negroBrillo, 0.004, 'allen');
}

/** Luz de posicion: cinta en V bajo los paneles, con reflector ahumado y tapa transparente. */
function crearPosicion(g: THREE.Group, mat: Materiales, interior: THREE.Vector3) {
  const cinta = (fuera: number, m: number): Px3[][] => {
    const orilla = (p: Px3, centro: Px3): Px3 => [centro[0] + (p[0] - centro[0]) * m + fuera, centro[1] + (p[1] - centro[1]) * m, p[2]];
    const alta: Px3[] = [[412.2, 96.8, 0], [408, 95.5, 0.033], [402.6, 94.6, 0.062], [396.4, 93.8, 0.083]];
    const baja: Px3[] = [[414.6, 100.2, 0], [410.2, 98, 0.034], [403.8, 95.9, 0.065], [396.6, 94.6, 0.084]];
    const medio = alta.map(([x, y, z], i): Px3 => [(x + baja[i][0]) / 2, (y + baja[i][1]) / 2, (z + baja[i][2]) / 2]);
    return [alta.map((p, i) => orilla(p, medio[i])), baja.map((p, i) => orilla(p, medio[i]))];
  };
  const hacer = (filas: Px3[][], grosor: number) =>
    cascaron(densificar(simetrica(filas), 3, 5, [], vivosSimetricos(4, [0])), { interior, grosor, pliegue: 0.5 });
  pieza(g, 'posicion_base', hacer(cinta(-1.1, 1.25), 0.002), mat.negroMate);
  const reflector = mat.plata.clone();
  reflector.color.set(0x24282c);
  reflector.roughness = 0.2;
  pieza(g, 'posicion_reflector', hacer(cinta(-0.45, 0.72), 0.002), reflector);
  // Filetes cromados en las dos orillas de la V
  const [alta, baja] = cinta(-0.2, 0.86).map((f) => simetrica([f])[0]);
  const filete = (t: number) => curvaViva(alta.map((p, i) => p.clone().lerp(baja[i], t)), 3, [3]);
  pieza(g, 'posicion_filetes', unir([0.02, 0.98].flatMap((t) => {
    const eje = filete(t);
    return [eje.slice(0, 10), eje.slice(9)].map((p) => tubo(p, t < 0.5 ? 0.0006 : 0.001, 5, 1));
  })), mat.cromo);
  const ahumado = mat.vidrio.clone();
  ahumado.envMapIntensity = 0.3;
  pieza(g, 'posicion_lente', hacer(cinta(0.15, 0.96), 0.0014), ahumado).castShadow = false;
}

/** Aro negro que abraza el vidrio y se abre hacia atras formando las mejillas. */
function crearAro(g: THREE.Group, mat: Materiales) {
  const enBorde = (d: number, dw: number) => desplazar(CONTORNO_LENTE, d).map(([u, v]) => enFoco(u, v, altoLente(u, v) + dw));
  const anillo = (p: Px[], w: number[]) => anilloCompleto(p.map(([u, v], i) => enFoco(u, v, altoLente(Math.min(u, 0.11), v) + w[i])));
  const frente = anillo(
    [[0, 0.039], [0.056, 0.049], [0.1165, 0.072], [0.107, 0.021], [0.0965, -0.0195], [0.0865, -0.055], [0.0555, -0.0895], [0.043, -0.0975], [0, -0.1025]],
    [-0.01, -0.01, -0.008, -0.005, -0.004, -0.004, -0.004, -0.004, -0.004]);
  const arista = anillo(
    [[0, 0.041], [0.058, 0.051], [0.123, 0.074], [0.117, 0.019], [0.107, -0.023], [0.096, -0.061], [0.062, -0.098], [0.048, -0.106], [0, -0.111]],
    [-0.04, -0.04, -0.03, -0.024, -0.022, -0.022, -0.02, -0.018, -0.016]);
  const atras = anillo(
    [[0, 0.034], [0.054, 0.043], [0.123, 0.067], [0.117, 0.013], [0.107, -0.028], [0.096, -0.064], [0.062, -0.099], [0.048, -0.107], [0, -0.11]],
    [-0.1, -0.095, -0.076, -0.074, -0.078, -0.078, -0.07, -0.066, -0.064]);
  const mezcla = (a: THREE.Vector3[], b: THREE.Vector3[], t: number) => a.map((p, i) => p.clone().lerp(b[i], t));
  const dentro = atras.map((p) => p.clone().lerp(enFoco(0, -0.03, -0.1), 0.05));
  pieza(g, 'mascara', rosca([
    enBorde(0.0025, -0.015), enBorde(0.0035, 0.0002), enBorde(0.006, 0.0012), enBorde(0.0085, 0.0002),
    mezcla(enBorde(0.0085, 0.0002), frente, 0.6), frente, mezcla(frente, arista, 0.1), mezcla(frente, arista, 0.9), arista,
    mezcla(arista, atras, 0.1), atras, dentro, mezcla(dentro, enBorde(0.006, -0.02), 0.6),
  ], 0.42), mat.negroBrillo);
}

/** Mejilla lisa: hombro plano bajo la visera y faldon que baja junto a la horquilla hasta el guardabarros. */
function crearMejilla(g: THREE.Group, mat: Materiales, s: Lado) {
  const f = (u: number, v: number, w: number) => enFoco(s * u, v, w);
  const interior = enFoco(0, 0, -0.06);
  const lamina = (nombre: string, r: Rejilla, vivosI: number[], vivosJ: number[], grosor: number) =>
    pieza(g, nombre, cascaron(densificar(r, 4, 4, vivosI, vivosJ), { interior, grosor, pliegue: 0.4 }), mat.negroBrillo);
  lamina('mascara_aleta', [
    [f(0.119, 0.062, -0.08), f(0.127, 0.062, -0.098), f(0.127, 0.062, -0.132)],
    [f(0.114, 0.02, -0.068), f(0.123, 0.016, -0.084), f(0.121, 0.01, -0.124)],
    [f(0.105, -0.022, -0.05), f(0.114, -0.03, -0.066), f(0.109, -0.036, -0.11)],
    [f(0.0855, -0.068, -0.036), f(0.0985, -0.079, -0.054), f(0.096, -0.086, -0.1)],
    [f(0.059, -0.101, -0.018), f(0.067, -0.113, -0.032), f(0.069, -0.119, -0.076)],
  ], [], [1], 0.004);
  lamina('mascara_hombro', [
    [pt(399, 99, s * 0.1), pt(391.6, 98, s * 0.119), pt(379.6, 99.4, s * 0.1225)],
    [pt(396.6, 102.4, s * 0.1195), pt(390, 102.4, s * 0.127), pt(379, 104, s * 0.1295)],
    [pt(396.4, 106.6, s * 0.1165), pt(390, 106.8, s * 0.1255), pt(379.4, 108.6, s * 0.1275)],
  ], [1], [1], 0.003);
  pernos(g, 'mascara_pernos', [
    { pos: pt(382.6, 105.8, s * 0.1285), normal: new THREE.Vector3(0.12, 0.05, s) },
    { pos: f(0.1065, -0.058, -0.082), normal: new THREE.Vector3(0.3, 0, s) },
  ], mat.acero, 0.0042, 'allen');
}

export function crearMascara(g: THREE.Group, mat: Materiales) {
  crearVisera(g, mat);
  crearAro(g, mat);
  ambosLados((s) => crearMejilla(g, mat, s));
}
