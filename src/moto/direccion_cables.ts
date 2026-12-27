/** Cables y mangueras. Todo gira con el manubrio, asi que terminan tras la mascara o en la pinza. */
import * as THREE from 'three';
import { Z_BARRA, enHorquilla, pernos, pieza, tubo } from './base';
import type { Perno, Px } from './base';
import type { Materiales } from './materiales';
import { DIR_FRENTE, RETRASO, V, enBar, enMarco, enPata, fundir, pPuno, revolucion } from './direccion_comun';

/** Manguera de sobra suave a esta escala, con menos caras que la de base. */
const manguera = (p: THREE.Vector3[], r: number) => tubo(p, r, 6, 5);

/** Casquillo o terminal orientado segun `dir`. */
const casquillo = (p: THREE.Vector3, dir: THREE.Vector3, perfil: Px[], caras = 16) =>
  revolucion(perfil, caras).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize())).translate(p.x, p.y, p.z);

export function crearCables(g: THREE.Group, mat: Materiales) {
  const FERULA: Px[] = [[0, -0.004], [0.0055, -0.004], [0.0055, 0.006], [0.0044, 0.008], [0.0044, 0.018], [0.0034, 0.022], [0, 0.022]];

  // Acelerador: ida y vuelta, salen bajo el mando derecho y pasan por delante de la tija
  const finales = [V(0.416, 0.935, 0.078), V(0.418, 0.93, 0.068)];
  const ferulas: THREE.BufferGeometry[] = [];
  finales.forEach((fin, i) => {
    const a = pPuno(1, 0.258 + i * 0.012, 0.022, -0.02);
    const dir = V(0.45, -0.75, -0.6);
    pieza(g, 'cable_acelerador', manguera([a, a.clone().addScaledVector(dir, 0.026), enBar(0.012 + i * 0.008, 0.034, 0.2 - i * 0.004), enBar(0.05 + i * 0.006, -0.004, 0.142 - i * 0.007), V(0.384 + i * 0.007, 1.045, 0.103 - i * 0.002), V(0.405 + i * 0.004, 0.985, 0.089 - i * 0.005), fin], 0.0031), mat.cable);
    ferulas.push(casquillo(a, dir, FERULA));
  });

  // Embrague, desde el regulador izquierdo
  const e = pPuno(-1, 0.186, 0.029, 0.0015);
  const dirE = V(0.25, -0.12, 1);
  pieza(g, 'cable_embrague', manguera([e, e.clone().addScaledVector(dirE, 0.028), enBar(0.024, 0.064, -0.142), enBar(0.055, -0.002, -0.128), V(0.386, 1.045, -0.102), V(0.406, 0.985, -0.088), V(0.416, 0.935, -0.075)], 0.0033), mat.cable);
  ferulas.push(casquillo(e, dirE, FERULA));
  pieza(g, 'terminales_cables', fundir(ferulas), mat.goma);

  // Ramales electricos de cada mando, encintados al manubrio
  for (const s of [1, -1] as const) {
    pieza(g, 'ramal_electrico', manguera([pPuno(s, 0.256, -0.006, -0.02), pPuno(s, 0.236, -0.004, -0.024), enBar(-0.043, 0.096, s * 0.195), enBar(-0.036, 0.074, s * 0.152), enBar(-0.017, 0.012, s * 0.115), enHorquilla(0.8, 0.004, s * 0.072), enHorquilla(0.79, -0.018, s * 0.05), enHorquilla(0.755, -0.034, s * 0.048), enHorquilla(0.69, -0.032, s * 0.03)], 0.0042), mat.cable);
  }
  crearManguerafreno(g, mat);

  // Velocimetro: baja por detras de la pata derecha, cruza la barra de acero y llega a la maza
  const z = Z_BARRA;
  pieza(g, 'cable_velocimetro', manguera([
    V(0.408, 0.99, 0.06), enPata(0.65, -0.03, 0.078), enPata(0.55, 0.02, 0.084), enPata(0.45, 0.037, 0.105), enPata(0.34, 0.043, z + 0.004), enPata(0.24, 0.042, z + 0.01),
    enPata(0.17, 0.027, z + 0.017), enPata(0.135, 0.002, z + 0.0225), enPata(0.115, -0.022, z + 0.013), enPata(0.09, -0.031, z - 0.008), enHorquilla(0.045, -0.018, 0.078), enHorquilla(0.02, -0.004, 0.07),
  ], 0.0032), mat.cable);
}

/** Manguera de freno: bomba (derecha) -> tras la mascara -> pata izquierda -> pinza. */
function crearManguerafreno(g: THREE.Group, mat: Materiales) {
  const Z = -Z_BARRA;
  const sale = pPuno(1, 0.151, 0.0275, 0.0035);
  const pinza = V(0.5888, 0.367, -0.081); // boca del racor de la pinza
  const camino = [
    sale, enBar(-0.006, 0.094, 0.128), enBar(0.022, 0.036, 0.122), V(0.352, 1.062, 0.112), V(0.392, 1.0, 0.082), enHorquilla(0.705, -0.028, 0.02), enHorquilla(0.68, -0.03, -0.045), enHorquilla(0.64, -0.036, -0.088),
    enHorquilla(0.585, -0.036, -0.1), enPata(0.5, -0.034, -0.104), enPata(0.43, -0.048, -0.108), enHorquilla(0.385, -0.058, Z), enHorquilla(0.351, -0.0605, Z), enHorquilla(0.31, -0.052, -0.108),
    enHorquilla(0.24, -0.03, -0.094), enHorquilla(0.18, 0.006, -0.086), enHorquilla(0.14, 0.046, -0.086), pinza.clone().add(V(0.008, 0.022, -0.004)), pinza,
  ];
  pieza(g, 'manguera_freno', manguera(camino, 0.0036), mat.cable);
  // Racor banjo en la salida de la bomba (el de la pinza viene con ella)
  const banjo = (p: THREE.Vector3, dir: THREE.Vector3) => casquillo(p, dir, [[0, -0.003], [0.0052, -0.003], [0.0052, 0.013], [0.0044, 0.0145], [0.0044, 0.024], [0, 0.024]], 14);
  pieza(g, 'banjos_freno', fundir([
    banjo(sale, V(-0.35, -0.2, -1)),
    casquillo(sale, V(0, 0, 1), [[0, -0.007], [0.0095, -0.007], [0.0095, 0.006], [0, 0.006]], 18),
  ]), mat.zinc);
  // Abrazadera de la manguera en la barra dorada
  const clip = (t: number, atras: number, z: number) => enMarco(revolucion([[0.0034, -0.005], [0.0058, -0.005], [0.0058, 0.005], [0.0034, 0.005]], 14), t, atras, z);
  const banda = (t: number, r: number) => enMarco(revolucion([[r - 0.003, -0.0045], [r + 0.0016, -0.0045], [r + 0.0016, 0.0045], [r - 0.003, 0.0045]], 26), t, RETRASO, Z);
  pieza(g, 'clips_manguera', fundir([banda(0.5, 0.0245), clip(0.5, RETRASO - 0.034, -0.104)]), mat.negroMate);
  const guias: Perno[] = [{ pos: enPata(0.5, -0.0262, Z - 0.006), normal: DIR_FRENTE }];
  pernos(g, 'pernos_clips', guias, mat.acero, 0.0034, 'allen');
}
