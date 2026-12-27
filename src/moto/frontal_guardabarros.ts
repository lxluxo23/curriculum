/** Guardabarros alto tipo pico: alas graficadas, lomo negro acanalado, cuna superior, forro y soporte. */
import * as THREE from 'three';
import { barra, cajaRedonda, enHorquilla, pernos, pieza, pt } from './base';
import type { Lado, Px3 } from './base';
import { ESCALA, PX_CENTRO } from './base';
import { cascaron, curvaViva, densificar, simetrica, unir, vivosSimetricos } from './frontal_formas';
import { ALA, conMapa, texturaAla } from './frontal_graficas';
import type { Materiales } from './materiales';

/** Estaciones de atras hacia la punta: px, py del lomo; px, py del borde; medio ancho en metros. */
const ESTACIONES: [xl: number, yl: number, xb: number, yb: number, w: number][] = [
  [398, 134.6, 397, 146, 0.074],
  [409, 134.4, 409, 148.5, 0.081],
  [422, 135.8, 423, 150.2, 0.093],
  [434, 138, 436, 152.6, 0.108],
  [446, 140.6, 448, 159, 0.114],
  [458, 144.2, 460, 163.4, 0.104],
  [470, 149.6, 471, 165.4, 0.088],
  [480, 155.8, 480, 166.4, 0.072],
  [487, 160.6, 486.4, 166.4, 0.06],
  [491, 163.4, 490, 166.2, 0.05],
  [492.6, 164.8, 491.6, 166, 0.038],
];

/** Seccion del ala, del centro al borde: fraccion de ancho y de caida. */
const SECCION: [ancho: number, caida: number][] = [[0, 0], [0.38, 0.05], [0.62, 0.24], [0.86, 0.6], [1, 0.94], [0.985, 1.06]];

const filasAla = (baja = 0, k = 1): Px3[][] =>
  ESTACIONES.map(([xl, yl, xb, yb, w]) => SECCION.map(([a, c]) => [xl + (xb - xl) * c, yl + (yb - yl) * c + baja, w * a * k]));

export function crearGuardabarros(g: THREE.Group, mat: Materiales) {
  const interior = pt(435, 200);
  const columnas = SECCION.length;

  // Alas: una sola lamina con la grafica de ambos lados en la misma textura
  const uvAla = (p: THREE.Vector3, _i: number, j: number): [number, number] => {
    const u = (p.x / ESCALA + PX_CENTRO - ALA.x0) / (ALA.x1 - ALA.x0);
    const k = Math.abs(j - 0.5) * 2; // 0 en el lomo, 1 en el borde
    return [u, 1 - (j >= 0.5 ? k * 0.5 : 0.5 + k * 0.5)];
  };
  pieza(g, 'guardabarros_ala', cascaron(densificar(simetrica(filasAla()), 4, 3, [], vivosSimetricos(columnas, [4])), {
    interior, grosor: 0.003, pliegue: 0.55, uv: uvAla,
  }), conMapa(mat.carenado, texturaAla(mat.carenado.color.getHex())));
  // Forro negro por debajo
  pieza(g, 'guardabarros_forro', cascaron(densificar(simetrica(filasAla(0.75, 0.965).slice(0, -1)), 2, 1, [], []), {
    interior, grosor: 0.002,
  }), mat.negroMate);

  // Lomo delantero: banda negra con nervio central y dos canales
  const lomo: [number, number, number][] = [[438, 137.4, 0.05], [452, 140.8, 0.047], [464, 145.2, 0.043], [474, 150.6, 0.04], [483, 156.6, 0.037], [489.4, 161.2, 0.034], [492.6, 163.8, 0.031], [493.6, 165.6, 0.026]];
  const filasLomo: Px3[][] = lomo.map(([x, y, w], i) => {
    const k = [1, 1, 1, 0.95, 0.85, 0.7, 0.4, 0.12][i];
    return [[x, y - 0.3 * k, 0], [x, y + 0.1 * k, w * 0.34], [x, y + 0.9 * k, w * 0.42], [x, y + 0.9 * k, w * 0.8], [x, y + 0.4 * k, w * 0.88], [x, y + 1.1 * k, w], [x - 0.2, y + 4.4 * k, w * 1.06]];
  });
  pieza(g, 'guardabarros_lomo', cascaron(densificar(simetrica(filasLomo), 4, 2, [], vivosSimetricos(7, [1, 2, 3, 4, 5])), { interior, grosor: 0.003, pliegue: 0.3 }), mat.negroBrillo);

  // Sobrepico: cuna ancha que nace bajo el foco, con lomo suave, arista lateral y punta roma
  const sobre: [number, number, number, number][] = [[402, 128.6, 0.086, 1], [412, 128.8, 0.083, 1], [421, 129.6, 0.077, 0.92], [430, 130.8, 0.069, 0.82], [440, 132.6, 0.06, 0.7], [448.5, 135.6, 0.047, 0.55], [454, 138.4, 0.033, 0.35], [456.6, 140.8, 0.018, 0.15]];
  const filasSobre: Px3[][] = sobre.map(([x, y, w, k]) => [[x, y, 0], [x, y + 0.5 * k, w * 0.4], [x - 0.3, y + 2.2 * k, w * 0.72], [x - 0.8, y + 4.6 * k, w * 0.9], [x - 1.2, y + 8 * k, w * 0.98], [x - 1.6, y + 12 * k, w * 1.06]]);
  pieza(g, 'guardabarros_sobrepico', cascaron(densificar(simetrica(filasSobre), 4, 3, [], vivosSimetricos(6, [3])), { interior, grosor: 0.0035, pliegue: 0.3 }), mat.negroBrillo);

  crearSoporte(g, mat);
}

/** Nervios inferiores, pletina a la tija inferior y pernos. */
function crearSoporte(g: THREE.Group, mat: Materiales) {
  const nervios: THREE.BufferGeometry[] = [];
  for (const z of [-0.045, -0.015, 0.015, 0.045]) {
    const eje = curvaViva([[404, 135.6], [422, 137.4], [446, 142.2], [462, 147.6], [472, 153]].map(([x, y]) => pt(x, y + Math.abs(z) * 22, z)), 3);
    nervios.push(cascaron(eje.map((p, i) => {
      const h = 0.011 * Math.sin((Math.PI * (i + 3)) / (eje.length + 5));
      return [p, p.clone().add(new THREE.Vector3(0, -h - 0.003, 0))];
    }), { interior: pt(430, 145, 1), grosor: 0.0024 }));
  }
  pieza(g, 'guardabarros_nervios', unir(nervios), mat.negroMate);
  const base = enHorquilla(0.605, -0.045);
  pieza(g, 'guardabarros_soporte', cajaRedonda(0.115, 0.016, 0.09, 0.005, 3), mat.chasis, base, -0.05);
  const pos = ([1, -1] as Lado[]).flatMap((s) => [-0.012, 0.042].map((dx) => base.clone().add(new THREE.Vector3(dx, -0.05 * dx, s * 0.034))));
  pieza(g, 'guardabarros_casquillos', unir(pos.map((p) => barra(p, p.clone().setY(pt(0, 135.4).y), 0.0085, undefined, 16))), mat.negroMate);
  pernos(g, 'guardabarros_pernos', pos.map((p) => ({ pos: p.clone().add(new THREE.Vector3(0, -0.0085, 0)), normal: new THREE.Vector3(0, -1, 0) })), mat.acero, 0.0055);
}
