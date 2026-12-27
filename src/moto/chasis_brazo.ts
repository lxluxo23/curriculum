/** Marco de referencia de la viga del basculante: lo comparten el chasis y el plato de la pinza trasera. */
import * as THREE from 'three';
import { EJE_TRA, ESCALA, PX_CENTRO, PY_SUELO, pt } from './base';
import type { Px } from './base';
import { PIVOTE } from './chasis_cuadro';

export const EJE = new THREE.Vector3(EJE_TRA.x, EJE_TRA.y, 0);
/** `U` va del eje trasero al pivote; `W` sube perpendicular a la viga. */
export const U = pt(...PIVOTE).sub(EJE).normalize();
export const W = new THREE.Vector3(-U.y, U.x, 0);
/** Cara exterior de la viga. */
export const Z_BRAZO = 0.126;

/** Punto a `u` metros del eje y `v` sobre la linea central. */
export const enBrazo = (u: number, v: number, z = 0) => EJE.clone().addScaledVector(U, u).addScaledVector(W, v).setZ(z);
/** Lo mismo en pixeles de la foto, para las placas estampadas. */
export const brazoPx = (u: number, v: number): Px => {
  const p = enBrazo(u, v);
  return [PX_CENTRO + p.x / ESCALA, PY_SUELO - p.y / ESCALA];
};
