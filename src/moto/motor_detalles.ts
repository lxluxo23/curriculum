/** Lo que llena el hueco entre motor y estanque: grifo y filtro de bencina, respiradero, valvula de aire y ramal electrico. */
import * as THREE from 'three';
import { cajaRedonda, pt } from './base';
import { delCilindro } from './motor_cilindro';
import { EJE_X, EJE_Z, V, aro, fundir, giro, manguera, vastago } from './motor_util';
import type { MaterialesMotor, Tornilleria } from './motor_util';

/** Grifo atornillado al piso del estanque y manguera hasta el carburador (lado derecho). */
function crearBencina(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const grifo = pt(295, 160.5, 0.066);
  fundir(g, 'grifo_bencina', mat.aluminio, [
    vastago(grifo.clone().add(V(0, -0.012, 0)), grifo.clone().add(V(0, 0.034, 0)), 0.0085, 20),
    cajaRedonda(0.036, 0.006, 0.02, 0.002).translate(grifo.x, grifo.y + 0.022, grifo.z),
    vastago(grifo.clone().add(V(0, 0, 0.004)), grifo.clone().add(V(0, 0, 0.017)), 0.0105, 24),
    vastago(grifo.clone().add(V(0.003, -0.008, 0)), grifo.clone().add(V(0.004, -0.022, 0)), 0.0036, 12),
  ]);
  fundir(g, 'grifo_palanca', mat.negroMate, [
    giro([[0, 0.0165], [0.009, 0.0165], [0.009, 0.022], [0.0078, 0.0235], [0, 0.0235]], grifo, EJE_Z, 22),
    cajaRedonda(0.007, 0.026, 0.005, 0.002).rotateZ(0.5).translate(grifo.x + 0.006, grifo.y - 0.011, grifo.z + 0.021),
  ]);
  tor.poner(g, [-1, 1].map((s) => ({ pos: grifo.clone().add(V(s * 0.0135, 0.0185, 0)), normal: V(0, -1, 0) })), mat.acero, 0.003);

  // Manguera gruesa directa al carburador
  fundir(g, 'mangueras_bencina', mat.cable, [
    manguera([grifo.clone().add(V(0.0035, -0.013, 0)), grifo.clone().add(V(0.004, -0.021, 0)), pt(299.4, 170, 0.066), pt(301.4, 176, 0.058), pt(300.4, 181.4, 0.044), pt(297.4, 184.4, 0.031)], 0.0058, 12),
  ]);
  fundir(g, 'abrazaderas_bencina', mat.zinc, [aro(grifo.clone().add(V(0.0038, -0.018, 0)), V(0, 1, 0), 0.0059, 0.0009, 18, 5)]);
}

/** Respiradero de la tapa de valvulas a la caja de filtro y valvula de aire secundario (lado izquierdo). */
function crearRespiraderos(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const boquilla = delCilindro(-0.052, 0.208, 0.034);
  const codo = delCilindro(-0.078, 0.212, 0.036);
  fundir(g, 'respiradero_culata', mat.goma, [
    manguera([boquilla, codo, pt(301, 176, 0.045), pt(294, 175, 0.05), pt(285, 180, 0.044), pt(279, 183, 0.034)], 0.0066, 12),
  ]);
  fundir(g, 'respiradero_culata_abrazaderas', mat.acero, [aro(codo, EJE_X, 0.0067, 0.0011, 20, 5)]);

  const valvula = pt(349, 170.5, -0.036);
  fundir(g, 'valvula_aire', mat.negroMate, [
    giro([[0, -0.016], [0.0165, -0.016], [0.0185, -0.013], [0.0185, -0.002], [0.0215, -0.001], [0.0215, 0.0035], [0.0185, 0.0045], [0.017, 0.013], [0.011, 0.016], [0, 0.0165]], valvula, EJE_Z, 30),
    vastago(valvula.clone().add(V(0, 0.012, 0.004)), valvula.clone().add(V(-0.001, 0.034, 0.004)), 0.0062, 14),
    vastago(valvula.clone().add(V(-0.012, 0, 0.004)), valvula.clone().add(V(-0.033, 0.006, 0.004)), 0.0055, 14),
    // Brazo hasta la pletina de la bobina
    cajaRedonda(0.052, 0.012, 0.004, 0.0015).translate(valvula.x - 0.02, valvula.y, valvula.z + 0.016),
    vastago(valvula.clone().add(V(-0.038, 0, 0.014)), valvula.clone().add(V(-0.038, 0, 0.066)), 0.005, 12),
  ]);
  tor.poner(g, [0.6, 2.7, 4.8].map((a) => ({ pos: valvula.clone().add(V(Math.cos(a) * 0.0185, Math.sin(a) * 0.0185, -0.0015)), normal: V(0, 0, -1) })), mat.acero, 0.0026);
  fundir(g, 'mangueras_aire', mat.goma, [
    manguera([valvula.clone().add(V(-0.024, 0.0045, 0.004)), valvula.clone().add(V(-0.045, 0.008, 0.0)), pt(330, 164.5, -0.04), pt(314, 164.5, -0.05), pt(298, 171, -0.056), pt(282, 180, -0.05)], 0.0062, 12),
    manguera([valvula.clone().add(V(0, 0.028, 0.004)), valvula.clone().add(V(0.004, 0.045, 0.003)), pt(356, 162, -0.028), pt(356.5, 174, -0.03), pt(350, 184, -0.034), delCilindro(0.062, 0.128, -0.036)], 0.0046, 10),
  ]);
}

/** Ramal electrico encintado que corre por el tubo superior y baja al costado de la caja de filtro. */
function crearRamal(g: THREE.Group, mat: MaterialesMotor) {
  const puntos = [pt(362, 146, -0.022), pt(345, 151, -0.031), pt(325, 154.5, -0.033), pt(306, 159, -0.034), pt(292, 167, -0.05), pt(284, 172, -0.07), pt(276, 178, -0.078), pt(270, 192, -0.08), pt(267, 208, -0.084)];
  const curva = new THREE.CatmullRomCurve3(puntos, false, 'centripetal');
  fundir(g, 'ramal_electrico', mat.cable, [
    manguera(puntos, 0.0066, 10),
    manguera([curva.getPointAt(0.42), pt(306, 166, -0.05), pt(311, 176, -0.075), delCilindro(-0.05, 0.02, -0.078)], 0.0032),
  ]);
  fundir(g, 'ramal_cintas', mat.negroBrillo, [0.12, 0.27, 0.45, 0.62, 0.78, 0.92].map((t) => aro(curva.getPointAt(t), curva.getTangentAt(t), 0.0068, 0.0013, 18, 5)));
}

export function crearDetalles(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  crearBencina(g, mat, tor);
  crearRespiraderos(g, mat, tor);
  crearRamal(g, mat);
}
