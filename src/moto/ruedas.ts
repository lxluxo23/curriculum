import * as THREE from 'three';
import { EJE_DEL, EJE_TRA, Z_BARRA, barra, enHorquilla, pernos, pieza } from './base';
import type { Materiales } from './materiales';
import { crearDisco, crearPinza, crearSoporte } from './ruedas_freno';
import type { MedidasPinza } from './ruedas_freno';
import { crearLlanta, crearMazaDelantera, crearMazaTrasera, crearRayos } from './ruedas_llanta';
import type { MedidasLlanta } from './ruedas_llanta';
import { crearPinzaTrasera } from './ruedas_pinza';
import { crearNeumatico } from './ruedas_neumatico';
import type { MedidasNeumatico } from './ruedas_neumatico';

// ──────────────────────────────── 2. Ruedas de rayos, discos y pinzas rojas ──
// Neumatico -> ruedas_neumatico · llanta, rayos y mazas -> ruedas_llanta · discos y pinza delantera -> ruedas_freno · pinza trasera -> ruedas_pinza

/** `radioDisco` y `zDisco`: el signo de Z indica el lado del disco. */
type MedidasRueda = MedidasNeumatico & MedidasLlanta & { radioDisco: number; zDisco: number };

const DELANTERA: MedidasRueda = {
  radio: 0.325, radioLlanta: 0.2435, medioAncho: 0.047, medioAnchoLlanta: 0.0285, pares: 32,
  medida: '90/90-19 M/C', servicio: '52P  M+S', valvula: 95, radioDisco: 0.125, zDisco: -0.068,
};
const TRASERA: MedidasRueda = {
  radio: 0.315, radioLlanta: 0.232, medioAncho: 0.06, medioAnchoLlanta: 0.036, pares: 28,
  medida: '110/90-17 M/C', servicio: '60P  M+S', valvula: 215, radioDisco: 0.116, zDisco: 0.07,
};

/** Rueda centrada en el origen, eje en Z. */
function crearRueda(nombre: string, d: MedidasRueda, maza: (g: THREE.Group, mat: Materiales) => void, mat: Materiales) {
  const g = new THREE.Group();
  g.name = nombre;
  crearNeumatico(g, d, mat);
  crearLlanta(g, d, mat);
  crearRayos(g, d);
  maza(g, mat);
  crearDisco(g, d.radioDisco, d.zDisco, mat, d === TRASERA);
  return g;
}

/** Pinza delantera, detras de la botella izquierda, con soporte de aluminio a la horquilla. */
function crearPinzaDelantera(mat: Materiales) {
  const d: MedidasPinza = {
    eje: EJE_DEL, radioDisco: DELANTERA.radioDisco, zDisco: DELANTERA.zDisco,
    angulo: Math.PI, salida: -1,
    entrada: [new THREE.Vector3(0.588, 0.355, -0.08), new THREE.Vector3(0.5888, 0.371, -0.081)],
  };
  const g = crearPinza('pinza_delantera', d, mat);
  g.updateMatrixWorld(true);
  // Dos fijaciones sobre la botella, a distinta altura
  const orejas = [0.034, 0.098].map((t) => enHorquilla(t, 0.006, -Z_BARRA));
  const locales = orejas.map((p) => g.worldToLocal(p.clone()));
  const medio = locales[0].clone().lerp(locales[1], 0.5).lerp(new THREE.Vector3(0, d.radioDisco - 0.046, 0), 0.42);
  crearSoporte(g, d.radioDisco, locales.map((q) => [q.x, q.y, 0.0105]), [[medio.x, medio.y, 0.0085]], mat.aluminio);
  const suelta = new THREE.Group();
  suelta.name = 'pinza_delantera_fijacion';
  pieza(suelta, 'pinza_tetones', barra(orejas[0].clone().setZ(-0.0765), orejas[0].clone().setZ(-0.1), 0.0085, undefined, 14), mat.negroBrillo);
  pieza(suelta, 'pinza_tetones', barra(orejas[1].clone().setZ(-0.0765), orejas[1].clone().setZ(-0.1), 0.0085, undefined, 14), mat.negroBrillo);
  pernos(suelta, 'pinza_pernos_soporte', orejas.map((p) => ({ pos: p.clone().setZ(-0.0768), normal: new THREE.Vector3(0, 0, 1) })), mat.acero, 0.0058);
  g.attach(suelta);
  return g;
}

export function crearRuedas(mat: Materiales) {
  const delantera = crearRueda('rueda_delantera', DELANTERA, crearMazaDelantera, mat);
  delantera.position.copy(EJE_DEL);
  const trasera = crearRueda('rueda_trasera', TRASERA, crearMazaTrasera, mat);
  trasera.position.copy(EJE_TRA);
  return { delantera, trasera, pinzaDelantera: crearPinzaDelantera(mat), pinzaTrasera: crearPinzaTrasera(TRASERA.radioDisco, mat) };
}
