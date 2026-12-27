/** Admision: tubo de goma, carburador, caja de filtro y mangueras. */
import * as THREE from 'three';
import { cajaRedonda, pt } from './base';
import { manguera, EJE_Y, V, aro, fundir, giro, relievePx, vastago } from './motor_util';
import type { Tornilleria, MaterialesMotor, V2 } from './motor_util';
import { delCilindro } from './motor_cilindro';

export function crearAdmision(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const puerto = delCilindro(-0.0785, 0.145, 0);
  const boca = pt(301.5, 184.6);
  const cola = pt(291.5, 187);
  const filtro = pt(284, 188.5);
  const eje = boca.clone().sub(cola).normalize();
  const enCarb = (x: number, y: number, z: number) => cola.clone().lerp(boca, 0.5).add(V(x, y, z));

  // Collar de goma a la culata y fuelle hacia el filtro
  const dirCollar = boca.clone().sub(puerto);
  const lc = dirCollar.length();
  const df = filtro.clone().sub(cola);
  const lf = df.length() + 0.008;
  const fuelle: V2[] = [[0, -0.004], [0.0235, -0.004], [0.0235, 0.006]];
  for (let i = 0; i < 4; i++) fuelle.push([0.0262, 0.008 + i * 0.0072], [0.0262, 0.0105 + i * 0.0072], [0.022, 0.0125 + i * 0.0072], [0.022, 0.0142 + i * 0.0072]);
  fuelle.push([0.026, lf], [0, lf]);
  fundir(g, 'admision', mat.goma, [
    giro([[0, -0.006], [0.0255, -0.006], [0.0265, 0.002], [0.022, 0.006], [0.0215, lc - 0.006], [0.0235, lc - 0.003], [0.0235, lc + 0.008], [0, lc + 0.008]], puerto, dirCollar, 32),
    giro(fuelle, cola, df, 32),
  ]);
  const enCola = (t: number) => cola.clone().addScaledVector(df.clone().normalize(), t);
  fundir(g, 'abrazaderas_admision', mat.acero, [
    ...[boca.clone().addScaledVector(eje, -0.0035), enCola(0.001)].flatMap((p) => [
      giro([[0.021, -0.003], [0.0246, -0.003], [0.0246, 0.003], [0.021, 0.003], [0.021, -0.003]], p, eje, 32),
      vastago(p.clone().add(V(0, 0.02, 0.0165)), p.clone().add(V(0, 0.006, 0.0265)), 0.0032, 10),
    ]),
  ]);

  // Carburador: cuerpo, tubo de la corredera, cuba y mandos
  fundir(g, 'carburador', mat.aluminio, [
    giro([[0, 0], [0.0205, 0], [0.0205, 0.008], [0.0175, 0.01], [0.0175, cola.distanceTo(boca) - 0.01], [0.0205, cola.distanceTo(boca) - 0.008], [0.0205, cola.distanceTo(boca)], [0, cola.distanceTo(boca)]], cola, eje, 32),
    cajaRedonda(0.034, 0.04, 0.046, 0.007, 3).translate(...enCarb(0, 0, 0).toArray()),
    giro([[0, 0], [0.0165, 0], [0.0165, 0.034], [0.0185, 0.036], [0.0185, 0.042], [0, 0.042]], enCarb(0.001, 0.01, 0), EJE_Y, 28),
    cajaRedonda(0.045, 0.0055, 0.054, 0.0022).translate(...enCarb(0, -0.0215, 0).toArray()),
    vastago(enCarb(0.004, 0.006, 0.018), enCarb(0.004, 0.006, 0.0335), 0.0095, 20),
    vastago(enCarb(-0.012, 0.012, 0.015), enCarb(-0.012, 0.012, 0.031), 0.0062, 16),
    vastago(enCarb(0.002, 0.004, -0.018), enCarb(0.002, 0.004, -0.032), 0.0125, 22),
  ]);
  fundir(g, 'carburador_cuba', mat.gris, [
    cajaRedonda(0.04, 0.028, 0.047, 0.0085, 3).translate(...enCarb(0, -0.0365, 0).toArray()),
    vastago(enCarb(0, -0.047, 0), enCarb(0, -0.0565, 0), 0.0095, 20),
  ]);
  fundir(g, 'carburador_laton', mat.zinc, [
    vastago(enCarb(0.004, 0.006, 0.033), enCarb(0.004, 0.006, 0.0385), 0.0042, 6),
    vastago(enCarb(-0.012, 0.012, 0.03), enCarb(-0.012, 0.012, 0.0405), 0.0034, 12),
    vastago(enCarb(0, -0.0555, 0), enCarb(0, -0.0615, 0), 0.0058, 6),
    vastago(enCarb(-0.006, -0.0445, 0.022), enCarb(-0.006, -0.0445, 0.0315), 0.0036, 10),
    vastago(enCarb(-0.004, 0.009, -0.018), enCarb(-0.022, 0.0145, -0.026), 0.0042, 12),
    // Palanca del cebador
    vastago(enCarb(-0.014, 0.004, 0.02), enCarb(-0.014, 0.004, 0.0305), 0.0042, 12),
    cajaRedonda(0.0075, 0.03, 0.0026, 0.001, 1).rotateZ(0.45).translate(...enCarb(-0.0195, 0.0155, 0.0298).toArray()),
  ]);
  tor.poner(g, [-1, 1].flatMap((x) => [-1, 1].map((z) => ({ pos: enCarb(x * 0.0175, -0.0249, z * 0.0225), normal: V(0, -1, 0) }))), mat.acero, 0.0032, 'allen');
  const tapa = enCarb(0.001, 0.05, 0);
  fundir(g, 'carburador_tapa', mat.negroMate, [
    giro([[0, 0], [0.0195, 0], [0.0195, 0.0075], [0.0175, 0.011], [0.008, 0.013], [0.0065, 0.022], [0.005, 0.03], [0, 0.03]], tapa, EJE_Y, 28),
    ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return cajaRedonda(0.0016, 0.0065, 0.003, 0.0006, 1).rotateY(-a).translate(tapa.x + Math.cos(a) * 0.0196, tapa.y + 0.0042, tapa.z + Math.sin(a) * 0.0196); }),
  ]);
  const punta = tapa.clone().add(V(0, 0.027, 0));
  fundir(g, 'mangueras_carburador', mat.cable, [
    // Cable del acelerador hacia el tubo superior
    manguera([punta, punta.clone().add(V(0.003, 0.022, 0.004)), pt(303.5, 162, 0.017), pt(312, 154.5, 0.027), pt(326, 149, 0.026)], 0.003),
    // Bencina desde el estanque
    manguera([enCarb(-0.021, 0.0142, -0.0256), pt(289, 178, -0.036), pt(292, 167, -0.044), pt(299, 158, -0.05), pt(303, 152, -0.05)], 0.0042),
    // Rebalse de la cuba, baja por detras del carter
    manguera([enCarb(-0.006, -0.0445, 0.029), pt(291, 200, 0.044), pt(288, 208, 0.05), pt(279.5, 215, 0.05), pt(272.5, 223, 0.052), pt(270.8, 229, 0.052)], 0.003),
    // Respiradero del carter a la caja de filtro
    manguera([pt(289, 214, -0.012), pt(288.5, 208.5, -0.012), pt(285, 204, -0.014), pt(280, 202, -0.02)], 0.0068, 12),
  ]);
  fundir(g, 'respiradero', mat.zinc, [vastago(pt(289, 216, -0.012), pt(289, 211.4, -0.012), 0.0085, 14), aro(pt(288.6, 209.2, -0.012), V(0.05, 1, 0), 0.0068, 0.0013, 18, 5)]);

  // Caja de filtro con tapa atornillada y nervios
  const filtroPx: [number, number][] = [[267, 172], [285, 174], [286, 203], [273, 211], [266, 206]];
  const tapaPx: [number, number][] = [[270, 176], [282, 177.5], [283, 200], [273.5, 206], [269.5, 202]];
  fundir(g, 'caja_filtro', mat.negroMate, [
    relievePx(filtroPx, 3, -0.064, 0.064, { bisel: 0.012, segmentos: 4 }),
    relievePx(filtroPx, 3, -0.0025, 0.0025, { bisel: 0.001, expandir: 0.0035 }),
    ...[-1, 1].flatMap((s) => [
      relievePx(tapaPx, 2, s * 0.058, s * 0.0685, { bisel: 0.0035 }),
      ...[183, 187.5, 192, 196.5].map((y) => vastago(pt(272.5, y, s * 0.0682), pt(281, y + 0.8, s * 0.0682), 0.0018, 8)),
    ]),
    vastago(filtro.clone().add(V(-0.006, 0, 0)), filtro.clone().add(V(0.008, 0, 0)), 0.029, 28),
  ]);
  tor.poner(g, [-1, 1].flatMap((s) => ([[271.8, 178.6], [280.6, 179.4], [281.4, 199.2], [271.6, 201.6]] as const).map(([x, y]) => ({ pos: pt(x, y, s * 0.069), normal: V(0, 0, s) }))), mat.acero, 0.0036, 'allen');
}
