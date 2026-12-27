/** Basculante: viga rectangular recta, pletinas del eje, tensores y manguera del freno trasero. */
import * as THREE from 'three';
import { ambosLados, barra, cajaRedonda, loftSuave, pernos, pieza, pt, tubo } from './base';
import type { Perno, Px } from './base';
import { V, base3, buje, chapa, cordon, juntar, orientar, revolucion } from './chasis_util';
import { EJE, U, W, Z_BRAZO, brazoPx, enBrazo } from './chasis_brazo';
import { PIVOTE } from './chasis_cuadro';
import { MANGUERA_PINZA } from './ruedas_pinza';
import type { MaterialesChasis } from './chasis';

/** Viga rectangular recta: u, alto, z del centro, ancho. Adelante se angosta para entrar entre las placas del cuadro. */
const ESTACIONES = [
  [-0.052, 0.054, 0.1125, 0.027], [0.12, 0.054, 0.1125, 0.027], [0.25, 0.054, 0.1125, 0.028], [0.315, 0.054, 0.108, 0.029],
  [0.385, 0.052, 0.0925, 0.028], [0.44, 0.046, 0.08, 0.024], [0.49, 0.038, 0.0735, 0.022],
] as const;

/** Seccion rectangular de cantos apenas matados, perpendicular a la viga. */
function seccion([u, alto, z, ancho]: readonly number[], s: number) {
  const r = 0.0042;
  return Array.from({ length: 16 }, (_, i) => {
    const q = Math.floor(i / 4);
    const a = (q + (i % 4) / 3) * (Math.PI / 2);
    const [sy, sz] = [q === 0 || q === 3 ? 1 : -1, q < 2 ? 1 : -1];
    return enBrazo(u, sy * (alto / 2 - r) + Math.cos(a) * r, s * z + sz * (ancho / 2 - r) + Math.sin(a) * r);
  });
}

/** Pletina del eje: media luna alrededor de la tuerca, base recta al ras de la viga y una una para marcar el tensado. */
const PLETINA: Px[] = [
  [-0.026, -0.0272], [-0.026, -0.0105], [-0.0195, -0.0085], ...[205, 180, 155, 130, 105, 80, 58].map((g): Px => [Math.cos((g * Math.PI) / 180) * 0.0205, Math.sin((g * Math.PI) / 180) * 0.0205]),
  [0.0265, 0.0215], [0.0315, 0.017], [0.0245, 0.0065], [0.0275, 0.0015], [0.033, -0.0065], [0.033, -0.0272],
];

export function crearBasculante(g: THREE.Group, mat: MaterialesChasis) {
  const brazos: THREE.BufferGeometry[] = [];
  const cordones: THREE.BufferGeometry[] = [];
  const herrajes: THREE.BufferGeometry[] = [];
  const pletinas: THREE.BufferGeometry[] = [];
  const hex: Perno[] = [];

  ambosLados((s) => {
    brazos.push(loftSuave(ESTACIONES.map((e) => seccion(e, s)), 3, 1, 0.5));
    // Sello redondo estampado en la cara exterior
    brazos.push(buje(enBrazo(0.105, 0, s * (Z_BRAZO - 0.002)), enBrazo(0.105, 0, s * (Z_BRAZO + 0.0008)), 0.0098, 0.0008, 28));
    // Escuadra entre el brazo y el puente
    const esc = new THREE.Shape([[245, 0.045], [245, 0.088], [228, 0.098]].map(([x, z]) => new THREE.Vector2(pt(x, 0).x, z)));
    const cartela = new THREE.ExtrudeGeometry(esc, { depth: 0.005, bevelEnabled: true, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 1 });
    brazos.push(cartela.applyMatrix4(base3(pt(0, 241.5, 0).setX(0), V(1, 0, 0), V(0, 0, s))));

    pletinas.push(chapa(PLETINA.map(([u, v]) => brazoPx(u, v)), s * (Z_BRAZO - 0.0004), s * (Z_BRAZO + 0.0034), { radio: 0.0028, bisel: 0.0007 }));
    // Tapa trasera de la viga y tensor largo que sale por ella
    pletinas.push(cajaRedonda(0.0035, 0.0565, 0.0295, 0.0012, 1).applyMatrix4(base3(enBrazo(-0.0535, 0, s * 0.1125), U, W)));
    const rosca: Px[] = [[0, 0], ...Array.from({ length: 22 }, (_, i): Px => [i % 2 ? 0.0042 : 0.0035, 0.001 + i * 0.0015]), [0, 0.0335]];
    herrajes.push(orientar(revolucion(rosca, 10, 1.2), enBrazo(-0.055, 0, s * 0.1125), U.clone().negate()));
    hex.push({ pos: enBrazo(-0.058, 0, s * 0.1125), normal: U.clone().negate() });
    // Golilla gruesa de la tuerca del eje
    herrajes.push(orientar(revolucion([[0, 0], [0.0165, 0], [0.0165, 0.0022], [0.0155, 0.0028], [0, 0.0028]], 28), EJE.clone().setZ(s * (Z_BRAZO + 0.0032)), V(0, 0, s)));
  });

  // Puente y tubo del pivote
  brazos.push(barra(pt(246, 240.3, -0.084), pt(246, 240.3, 0.084), 0.019, undefined, 24));
  brazos.push(buje(pt(...PIVOTE, -0.0865), pt(...PIVOTE, 0.0865), 0.0215, 0.0015, 28));
  ambosLados((s) => {
    const aro = Array.from({ length: 44 }, (_, i) => {
      const a = (i / 44) * Math.PI * 2;
      return pt(246, 240.3, s * 0.0655).add(V(Math.cos(a) * 0.0195, Math.sin(a) * 0.0195, 0));
    });
    cordones.push(cordon(aro, 0.0045, true, (i) => aro[i].clone().sub(pt(246, 240.3, s * 0.0655))));
  });

  juntar(g, 'basculante', brazos, mat.basculante);
  juntar(g, 'cordones_basculante', cordones, mat.soldadura);
  juntar(g, 'pletina_eje', pletinas, mat.pletina);
  juntar(g, 'tensores_cadena', herrajes, mat.acero);
  pernos(g, 'tuerca_tensor', hex, mat.acero, 0.0058);

  // Ejes pasantes
  juntar(g, 'ejes_pasantes', [
    barra(EJE.clone().setZ(-0.146), EJE.clone().setZ(0.143), 0.0085, undefined, 20),
    barra(pt(...PIVOTE, -0.13), pt(...PIVOTE, 0.13), 0.0085, undefined, 18),
  ], mat.acero);
  pernos(g, 'tuerca_eje_trasero', [1, -1].map((s) => ({ pos: EJE.clone().setZ(s * (Z_BRAZO + 0.013)), normal: V(0, 0, s) })), mat.acero, 0.0118);
  pernos(g, 'tuerca_eje_basculante', [1, -1].map((s) => ({ pos: pt(...PIVOTE, s * 0.1275), normal: V(0, 0, s) })), mat.acero, 0.0122);

  mangueraFreno(g, mat);
}

/** Manguera del freno: de la bomba sube al brazo derecho, corre sobre el y hace un lazo hasta la pinza. */
function mangueraFreno(g: THREE.Group, mat: MaterialesChasis) {
  const v = 0.0345;
  const clips = [0.36, 0.2].map((u) => enBrazo(u, v, u > 0.3 ? 0.103 : 0.1135));
  const ruta = [
    pt(251, 234.4, 0.141), pt(248.5, 231.6, 0.139), pt(242, 231.4, 0.121), clips[0], enBrazo(0.28, v, 0.1125), clips[1], enBrazo(0.16, 0.045, 0.1135),
    enBrazo(0.112, 0.1, 0.1125), enBrazo(0.062, 0.158, 0.111), enBrazo(0.01, 0.186, 0.109), enBrazo(-0.03, 0.183, 0.1082), MANGUERA_PINZA.hacia, MANGUERA_PINZA.desde,
  ];
  pieza(g, 'manguera_freno_trasero', tubo(ruta, 0.0042, 8, 6), mat.cable);
  // Abrazaderas de goma sobre una pletina soldada a la viga
  const soportes: THREE.BufferGeometry[] = [];
  const tornillos: Perno[] = [];
  const collares: THREE.BufferGeometry[] = [];
  for (const c of clips) {
    collares.push(orientar(revolucion([[0.0035, -0.008], [0.0066, -0.008], [0.0072, -0.007], [0.0072, 0.007], [0.0066, 0.008], [0.0035, 0.008]], 14), c, U));
    soportes.push(cajaRedonda(0.013, 0.013, 0.0035, 0.0012, 1).applyMatrix4(base3(c.clone().addScaledVector(W, -0.006).add(V(0, 0, 0.0078)), U, W)));
    soportes.push(cajaRedonda(0.013, 0.003, 0.012, 0.0012, 1).applyMatrix4(base3(c.clone().addScaledVector(W, 0.0002).add(V(0, 0, 0.0035)).addScaledVector(W, -0.0085), U, W)));
    tornillos.push({ pos: c.clone().addScaledVector(W, -0.0035).add(V(0, 0, 0.0098)), normal: V(0, 0, 1) });
  }
  juntar(g, 'collar_manguera', collares, mat.goma);
  juntar(g, 'abrazadera_manguera', soportes, mat.basculante);
  pernos(g, 'tornillo_abrazadera', tornillos, mat.acero, 0.0042);
}
