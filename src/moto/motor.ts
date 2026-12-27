/**
 * Motor monocilindrico, admision, escape y mandos. Cada conjunto vive en su archivo:
 *   motor_bloque (carter y tapas izquierdas) · motor_tapa (derecha) · motor_cilindro · motor_admision · motor_escape + motor_silenciador · motor_mandos
 *   motor_detalles (bencina, respiraderos y ramal electrico)
 */
import * as THREE from 'three';
import type { Materiales } from './materiales';
import { crearAdmision } from './motor_admision';
import { crearBloque } from './motor_bloque';
import { crearCilindro } from './motor_cilindro';
import { crearDetalles } from './motor_detalles';
import { crearEscape } from './motor_escape';
import { crearMandos } from './motor_mandos';
import { crearMaterialesMotor, crearTornilleria } from './motor_util';

export function crearMotor(mat: Materiales) {
  const g = new THREE.Group();
  g.name = '4_motor';
  const m = crearMaterialesMotor(mat);
  const tor = crearTornilleria();
  crearBloque(g, m, tor);
  crearCilindro(g, m, tor);
  crearAdmision(g, m, tor);
  crearEscape(g, m, tor);
  crearDetalles(g, m, tor);
  crearMandos(g, m, tor);
  tor.montar(g);
  return g;
}
