import * as THREE from 'three';
import { crearCara } from './frontal_foco';
import { crearGuardabarros } from './frontal_guardabarros';
import { crearTablero } from './frontal_tablero';
import type { Materiales } from './materiales';

/** Frontal que gira con el manubrio: foco, mascara, cupula, tablero y guardabarros alto. */
export function crearFrontal(mat: Materiales) {
  const frontal = new THREE.Group();
  frontal.name = '5_frontal';
  crearCara(frontal, mat);
  crearTablero(frontal, mat);
  crearGuardabarros(frontal, mat);
  return frontal;
}
