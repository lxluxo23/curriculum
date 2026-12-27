/**
 * Ensamblaje de la moto por código. La página usa el modelo ya exportado (`archivo.ts`); esto queda como
 * su origen y se vuelve a activar con `DESDE_CODIGO` en `src/components/moto/load.ts`. Cada parte vive en su propio archivo y comparte las medidas de `base.ts`.
 */
import * as THREE from 'three';
import { AVANCE_TIJAS, enHorquilla } from './base';
import type { OpcionesMoto } from './base';
import { crearCarroceria } from './carroceria';
import { crearChasis } from './chasis';
import { crearDireccion } from './direccion';
import { crearEquipaje } from './equipaje';
import { crearFrontal } from './frontal';
import { crearMateriales } from './materiales';
import { conectarMoto } from './moto';
import type { Moto } from './moto';
import { crearMotor } from './motor';
import { crearRuedas } from './ruedas';

export { GIRO_MAX } from './base';
export type { OpcionesMoto, Variante } from './base';

// ─────────────────────────────────────────────────────────────── Ensamblaje ──

export function crearMoto(opciones: OpcionesMoto = {}): Moto {
  const pasos = pasosMoto(opciones);
  for (;;) {
    const paso = pasos.next();
    if (paso.done) return paso.value;
  }
}

/** Lo mismo que `crearMoto`, con una pausa entre partes: armarla de una vez congela la página un par de segundos. */
export function* pasosMoto({ variante = 'roja', giro = 0, maletas = true }: OpcionesMoto = {}): Generator<void, Moto> {
  const mat = crearMateriales(variante);
  const grupo = new THREE.Group();
  grupo.name = 'moto_trail';

  yield;
  const ruedas = crearRuedas(mat);
  yield;
  grupo.add(crearChasis(mat), ruedas.trasera, ruedas.pinzaTrasera);
  yield;
  grupo.add(crearMotor(mat));
  yield;
  grupo.add(crearCarroceria(mat));
  yield;
  grupo.add(crearEquipaje(mat, maletas));
  yield;

  // El pivote está sobre el eje de dirección; las piezas conservan sus coordenadas globales.
  const direccion = new THREE.Group();
  direccion.name = 'pivote_direccion';
  const origen = enHorquilla(0.68, AVANCE_TIJAS);
  direccion.position.copy(origen);
  const tren = new THREE.Group();
  tren.name = 'tren_delantero';
  tren.position.copy(origen).negate();
  tren.add(crearDireccion(mat), ruedas.delantera, ruedas.pinzaDelantera);
  yield;
  tren.add(crearFrontal(mat));
  direccion.add(tren);
  grupo.add(direccion);

  const moto = conectarMoto(grupo, Object.values(mat));
  moto.girar(giro);
  return moto;
}
