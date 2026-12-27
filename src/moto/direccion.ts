import * as THREE from 'three';
import type { Materiales } from './materiales';
import { unirRepetidas } from './direccion_comun';
import { crearCables } from './direccion_cables';
import { crearCubremanos } from './direccion_cubremanos';
import { crearEspejos } from './direccion_espejos';
import { crearHorquilla } from './direccion_horquilla';
import { crearMandos } from './direccion_mandos';

// ──────────────── 3. Horquilla invertida, manubrio, espejos y cubrepuños ──

export function crearDireccion(mat: Materiales) {
  const g = new THREE.Group();
  g.name = '3_direccion';
  crearHorquilla(g, mat);
  crearMandos(g, mat);
  crearCubremanos(g, mat);
  crearEspejos(g, mat);
  crearCables(g, mat);
  unirRepetidas(g);
  return g;
}
