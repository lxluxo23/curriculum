/**
 * Ensamblaje de la moto. Cada parte vive en su propio archivo y comparte las medidas de `base.ts`.
 */
import * as THREE from 'three';
import { AVANCE_TIJAS, GIRO_MAX, LANZAMIENTO, enHorquilla } from './base';
import type { OpcionesMoto } from './base';
import { crearCarroceria } from './carroceria';
import { crearChasis } from './chasis';
import { crearDireccion } from './direccion';
import { crearEquipaje } from './equipaje';
import { crearFrontal } from './frontal';
import { crearMateriales, liberarMateriales } from './materiales';
import { crearMotor } from './motor';
import { crearRuedas } from './ruedas';

export { GIRO_MAX } from './base';
export type { OpcionesMoto, Variante } from './base';

// ─────────────────────────────────────────────────────────────── Ensamblaje ──

export interface Moto {
  grupo: THREE.Group;
  /** Pivote de dirección: horquilla, rueda delantera, manubrio, foco y guardabarros. */
  direccion: THREE.Group;
  ruedaDelantera: THREE.Group;
  ruedaTrasera: THREE.Group;
  girar: (radianes: number) => void;
  liberar: () => void;
}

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

  const ejeDireccion = new THREE.Vector3(-Math.sin(LANZAMIENTO), Math.cos(LANZAMIENTO), 0);
  const girar = (rad: number) => {
    direccion.quaternion.setFromAxisAngle(ejeDireccion, THREE.MathUtils.clamp(rad, -GIRO_MAX, GIRO_MAX));
  };
  girar(giro);

  const liberar = () => {
    const usados = new Set<THREE.Material>(Object.values(mat));
    grupo.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        for (const m of [o.material].flat()) usados.add(m);
      }
      if (o instanceof THREE.InstancedMesh) o.dispose();
    });
    liberarMateriales(usados);
  };
  return { grupo, direccion, ruedaDelantera: ruedas.delantera, ruedaTrasera: ruedas.trasera, girar, liberar };
}
