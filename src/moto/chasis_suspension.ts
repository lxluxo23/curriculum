/** Monoamortiguador con resorte negro, deposito de gas y bieletas progresivas. */
import * as THREE from 'three';
import { ambosLados, barra, cajaRedonda, pernos, pieza, pt } from './base';
import type { Perno, Px } from './base';
import { V, base3, buje, chapa, espiral, juntar, orientar, revolucion } from './chasis_util';
import type { MaterialesChasis } from './chasis';

const ABAJO: Px = [238, 238];
const ARRIBA: Px = [260, 172];
const BIELA: Px = [240.5, 254];
const APOYO: Px = [247.5, 248.5];

export function crearSuspension(g: THREE.Group, mat: MaterialesChasis) {
  const [abajo, arriba] = [pt(...ABAJO), pt(...ARRIBA)];
  const eje = arriba.clone().sub(abajo);
  eje.normalize();
  const atras = V(-eje.y, eje.x, 0);
  const en = (d: number, lado = 0) => abajo.clone().addScaledVector(eje, d).addScaledVector(atras, lado);
  const vuelta = (perfil: Px[], segmentos = 32) => orientar(revolucion(perfil, segmentos), abajo, eje);

  // Vastago, tope de goma y cuerpo roscado
  pieza(g, 'amortiguador_vastago', barra(en(0.012), en(0.17), 0.0072, undefined, 20), mat.cromo);
  pieza(g, 'amortiguador_tope_goma', vuelta([[0.0065, 0.118], [0.012, 0.12], [0.0145, 0.126], [0.0125, 0.131], [0.0155, 0.137], [0.0135, 0.143], [0.0165, 0.15], [0.0165, 0.165], [0.0065, 0.165]], 20), mat.goma);
  const rosca: Px[] = [[0.0065, 0.166], [0.0205, 0.166], [0.0215, 0.168], [0.0215, 0.214]];
  for (let y = 0.222; y < 0.28; y += 0.0058) rosca.push([0.021, y], [0.0227, y + 0.0026]);
  rosca.push([0.0215, 0.285], [0.0215, 0.302], [0, 0.302]);
  // Cabeza fundida: une el ojo superior con el deposito
  const cabeza = [
    orientar(revolucion([[0, 0], [0.0225, 0], [0.0245, 0.002], [0.0245, 0.012], [0.017, 0.022], [0, 0.024]], 28), en(0.292), eje),
    buje(arriba.clone().setZ(-0.019), arriba.clone().setZ(0.019), 0.0165),
    cajaRedonda(0.05, 0.017, 0.021, 0.005, 1).applyMatrix4(base3(en(0.299, 0.028), atras, eje.clone().negate())),
    buje(abajo.clone().setZ(-0.017), abajo.clone().setZ(0.017), 0.0145),
    orientar(revolucion([[0, 0], [0.0125, 0], [0.0125, 0.012], [0.0098, 0.018], [0, 0.018]], 20), en(0.01), eje),
  ];
  juntar(g, 'amortiguador_cuerpo', [vuelta(rosca, 22), ...cabeza], mat.aluminio);

  // Platos: el inferior apoya el resorte y el superior son dos tuercas almenadas de precarga
  const almenada = (d: number, h: number) => {
    const borde = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      const r = i % 6 < 2 ? 0.0295 : 0.0335;
      return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    });
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(borde), { depth: h - 0.002, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.001, bevelSegments: 1, bevelOffset: -0.0008 });
    return orientar(geo.rotateX(-Math.PI / 2), en(d + 0.001), eje);
  };
  juntar(g, 'plato_resorte', [
    vuelta([[0, 0.029], [0.016, 0.029], [0.034, 0.036], [0.036, 0.0385], [0.036, 0.0415], [0.034, 0.043], [0.0245, 0.043], [0.0235, 0.051], [0, 0.052]]),
    almenada(0.2435, 0.0095), almenada(0.255, 0.0075),
  ], mat.anodizado);
  pieza(g, 'resorte', espiral(en(0.0475), en(0.2385), 0.0298, 0.0052, 9, { porVuelta: 17, caras: 7, cierre: 0.45 }), mat.basculante);

  // Deposito de gas paralelo al cuerpo, con tapa y valvula
  const deposito = (perfil: Px[]) => orientar(revolucion(perfil, 28), en(0.178, 0.053), eje);
  pieza(g, 'deposito_gas', deposito([[0, 0.004], [0.0175, 0.004], [0.0185, 0.006], [0.0185, 0.026], [0.0178, 0.0275], [0.0178, 0.029], [0.0185, 0.0305], [0.0185, 0.108], [0.0165, 0.118], [0.0165, 0.131], [0.013, 0.135], [0, 0.135]]), mat.anodizado);
  const valvula = deposito([[0, -0.007], [0.0035, -0.007], [0.0045, -0.006], [0.0045, 0.001], [0.0135, 0.001], [0.0135, 0.006], [0, 0.006]]);

  // Balancin, bieletas y sus orejas
  const placas: THREE.BufferGeometry[] = [];
  const bieletas: THREE.BufferGeometry[] = [];
  const lista: Perno[] = [];
  const ANCLA: Px = [272, 252.5];
  ambosLados((s) => {
    placas.push(chapa([[234, 235], [240.5, 233.8], [251.5, 246], [251, 251.5], [241, 258], [236.5, 255]], s * 0.0185, s * 0.0255, { radio: 0.013, agujeros: [[242, 246, 0.0085]] }));
    const [a, b] = [pt(...BIELA, s * 0.031), pt(...ANCLA, s * 0.031)];
    bieletas.push(buje(a.clone().setZ(s * 0.0258), a.clone().setZ(s * 0.0365), 0.0125), buje(b.clone().setZ(s * 0.0258), b.clone().setZ(s * 0.0365), 0.0165));
    const x = b.clone().sub(a);
    bieletas.push(cajaRedonda(x.length() - 0.012, 0.0145, 0.0065, 0.002, 1).applyMatrix4(base3(a.clone().lerp(b, 0.5), x.clone().normalize(), V(-x.y, x.x, 0).normalize())));
    for (const p of [ABAJO, APOYO]) lista.push({ pos: pt(...p, s * 0.027), normal: V(0, 0, s) });
    lista.push({ pos: pt(...BIELA, s * 0.038), normal: V(0, 0, s) });
  });
  juntar(g, 'balancin', placas, mat.fundido);
  juntar(g, 'bieletas', bieletas, mat.basculante);
  juntar(g, 'oreja_balancin', [chapa([[241.5, 238], [250.5, 238], [251, 248], [249, 251.5], [246, 251.5], [244, 248]], -0.0165, 0.0165)], mat.basculante);
  juntar(g, 'ejes_suspension', [valvula, barra(arriba.clone().setZ(-0.032), arriba.clone().setZ(0.032), 0.006)].concat([ABAJO, APOYO].map((p) => barra(pt(...p, -0.028), pt(...p, 0.028), 0.0055)), barra(pt(...BIELA, -0.039), pt(...BIELA, 0.039), 0.0055)), mat.acero);

  // Orejas superiores soldadas al travesano y perno del ojo
  juntar(g, 'oreja_amortiguador', [0.0205, -0.0265].map((z) => chapa([[256.5, 176], [256, 169.5], [264, 166.5], [268, 170], [266, 177]], z, z + 0.006)), mat.chasis);
  ambosLados((s) => lista.push({ pos: arriba.clone().setZ(s * 0.028), normal: V(0, 0, s) }));
  pernos(g, 'perno_suspension', lista, mat.acero, 0.0078);
}
