/** Medidas y secciones del top case, compartidas por el cajon, la tapa y los herrajes. */
import * as THREE from 'three';

/** Rectangulo redondeado en planta: atras, adelante, semiancho y radio. */
export type Planta = [x0: number, x1: number, w: number, r: number];

/** Planta a la altura de la costura: 54 cm de ancho por 39,5 de largo. */
export const COSTURA: Planta = [-0.212, 0.183, 0.27, 0.034];
/** Cara inferior de la base, que descansa en la placa de la parrilla. */
export const Y_BASE = 0.009;
export const Y_FONDO = 0.052;
export const Y_ESCALON = 0.236;
export const Y_COSTURA = 0.322;
export const ALTO_TAPA = 0.069;
export const R_FONDO = 0.036;

const MARGEN = 0.004;
/**
 * Anillo horizontal con cantidad fija de puntos. Cada lado lleva un punto de apoyo junto a la esquina para que
 * el degradado de las normales no invada la pared: asi las caras se ven planas.
 */
export function anillo([x0, x1, w, r]: Planta, y: number, porEsquina = 6) {
  const centros = [[x1 - r, w - r], [x0 + r, w - r], [x0 + r, -w + r], [x1 - r, -w + r]];
  return centros.flatMap(([cx, cz], i) => {
    const giro = (i * Math.PI) / 2;
    const punto = (a: number, dx = 0, dz = 0) => new THREE.Vector3(cx + Math.cos(a) * r + dx, y, cz + Math.sin(a) * r + dz);
    const [c, s] = [Math.cos(giro) * MARGEN, Math.sin(giro) * MARGEN];
    return [
      punto(giro, s, -c),
      ...Array.from({ length: porEsquina + 1 }, (_, k) => punto(giro + (k / porEsquina) * (Math.PI / 2))),
      punto(giro + Math.PI / 2, -c, -s),
    ];
  });
}

export const crecer = ([x0, x1, w, r]: Planta, d: number): Planta => [x0 - d, x1 + d, w + d, Math.max(0.003, r + d)];

/** Cuanto se mete la pared del cuerpo a la altura `y`: leve salida de molde mas el canto redondo del fondo. */
export function entrada(y: number) {
  const k = Math.max(0, 1 - (y - Y_FONDO) / R_FONDO);
  return { salida: 0.012 * ((Y_COSTURA - y) / (Y_COSTURA - Y_FONDO)), canto: R_FONDO * (1 - Math.sqrt(1 - Math.min(1, k) ** 2)) };
}

export const plantaCuerpo = (y: number, sobre = 0): Planta => {
  const { salida, canto } = entrada(y);
  const [x0, x1, w, r] = COSTURA;
  const d = salida + canto - sobre;
  return [x0 + d, x1 - d, w - d, Math.max(0.003, r - canto)];
};
