/** Pinza trasera roja de piston grande, su plato negro anclado al basculante y la entrada de la manguera. */
import * as THREE from 'three';
import { EJE_TRA, barra, cajaRedonda, normalesVivas, pernos, pieza, torno } from './base';
import type { Px } from './base';
import { Z_BRAZO, brazoPx, enBrazo } from './chasis_brazo';
import { chapa } from './chasis_util';
import type { Materiales } from './materiales';
import { extruir, suave, unir } from './ruedas_freno';

const ANGULO = THREE.MathUtils.degToRad(106);
const GIRO = ANGULO - Math.PI / 2;
const Z_DISCO = 0.07;
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
/** Del marco de la pinza (+Y radial, +Z afuera, origen en el centro del disco) a coordenadas globales. */
const enMoto = (x: number, y: number, z: number) =>
  V(EJE_TRA.x + x * Math.cos(GIRO) - y * Math.sin(GIRO), EJE_TRA.y + x * Math.sin(GIRO) + y * Math.cos(GIRO), Z_DISCO + z);

/** Donde termina la manguera (la dibuja chasis_basculante): dentro del fuelle y justo al salir de el. */
export const MANGUERA_PINZA = { desde: enMoto(-0.0165, 0.143, 0.035), hacia: enMoto(-0.018, 0.166, 0.037) };

export function crearPinzaTrasera(R: number, mat: Materiales) {
  const raiz = new THREE.Group();
  raiz.name = 'pinza_trasera';
  crearPlato(raiz, mat);
  const g = new THREE.Group();
  g.name = 'pinza_trasera_cuerpo';
  g.position.set(EJE_TRA.x, EJE_TRA.y, Z_DISCO);
  g.rotation.z = GIRO;
  raiz.add(g);
  const rojo = new THREE.MeshPhysicalMaterial({ color: 0xcf0f1b, roughness: 0.45, clearcoat: 0.75, clearcoatRoughness: 0.22 });
  const [PX, PY] = [0.002, 0.0945]; // centro del piston

  // Cuerpo fundido con la ventana cuadrada que separa el piston del puente
  const silueta = suave([[-0.0235, 0.093], [-0.034, 0.1], [-0.033, 0.114], [-0.0285, 0.128], [-0.012, 0.1325], [0.006, 0.131], [0.026, 0.1325], [0.0445, 0.1345], [0.0525, 0.126], [0.0455, 0.1155], [0.0315, 0.11], [0.0265, 0.094], [0.014, 0.079], [-0.008, 0.079]], 4);
  silueta.holes.push(new THREE.Path([[-0.0035, 0.1165], [-0.0025, 0.1285], [0.0115, 0.1275], [0.0105, 0.1155]].map(([x, y]) => new THREE.Vector2(x, y))));
  const interior = suave([[-0.031, 0.1], [-0.026, 0.087], [0, 0.082], [0.026, 0.087], [0.033, 0.1], [0.032, 0.122], [0.02, 0.1305], [-0.02, 0.1305], [-0.03, 0.122]], 4);
  const redondo = (r: number, z0: number, z1: number, x: number, y: number, canto = 0.0022) =>
    torno([[0, z0], [r, z0], [r, z1 - canto], [r - canto * 0.3, z1 - canto * 0.3], [r - canto, z1], [0, z1 + 0.0006]], 32).translate(x, y, 0);
  const puente = (x: number, ancho: number) => cajaRedonda(ancho, 0.013, 0.043, 0.004, 2).translate(x, R + 0.0105, -0.0005);
  pieza(g, 'pinza', normalesVivas(unir([
    extruir(silueta, 0.0082, 0.0225, 0.0028, 3),
    extruir(interior, -0.0225, -0.0082, 0.0035, 3),
    puente(-0.0215, 0.018), puente(0.028, 0.02),
    redondo(0.0205, 0.0085, 0.0385, PX, PY, 0.0026),
    redondo(0.0098, 0.0085, 0.0345, 0.0425, 0.1245, 0.0026), // guia superior
    redondo(0.0125, 0.0055, 0.0315, -0.0385, 0.1035, 0.0016), // guia inferior, con tapon de goma
    cajaRedonda(0.02, 0.022, 0.02, 0.0035, 2).rotateZ(0.3).translate(-0.0215, 0.122, 0.021),
    cajaRedonda(0.015, 0.018, 0.018, 0.003, 2).translate(0.0215, 0.1205, 0.021), cajaRedonda(0.02, 0.012, 0.014, 0.003, 2).rotateZ(-0.25).translate(-0.019, 0.1, 0.02),
  ]), 0.62), rojo);

  // Goma: tapon de la guia, fuelle interior y capuchon del purgador
  const purga = (y: number) => V(0.0215, 0.127 + y, 0.0255 + y * 0.35);
  pieza(g, 'pinza_gomas', unir([
    torno([[0, 0.03], [0.0128, 0.03], [0.0128, 0.0385], [0.0108, 0.04], [0.0102, 0.0435], [0.0085, 0.0445], [0, 0.0445]], 26).translate(-0.0385, 0.1035, 0),
    barra(purga(0.0135), purga(0.0245), 0.0056, 0.005, 14), barra(purga(0.0243), purga(0.0262), 0.005, 0.0028, 14),
    // Fuelle donde entra la manguera
    barra(V(-0.0158, 0.14, 0.0348), V(-0.0172, 0.158, 0.0364), 0.0078, undefined, 18), barra(V(-0.0171, 0.157, 0.0363), V(-0.0174, 0.161, 0.0366), 0.0092, undefined, 18),
    barra(V(-0.0157, 0.1385, 0.0347), V(-0.016, 0.1415, 0.035), 0.0092, undefined, 18),
  ]), mat.goma);
  // Racor banjo doble, cano metalico, purgador y piston contra la pastilla
  pieza(g, 'pinza_racor', unir([
    torno([[0, 0.02], [0.0082, 0.02], [0.0082, 0.0245], [0.0072, 0.025], [0.0072, 0.0262], [0.0085, 0.0267], [0.0085, 0.0318], [0.0074, 0.0325], [0, 0.0325]], 20).translate(-0.0175, 0.1195, 0.006),
    barra(V(-0.0175, 0.1195, 0.038), V(-0.0175, 0.1195, 0.0445), 0.0066, undefined, 6),
    barra(V(-0.0172, 0.121, 0.0352), V(-0.0158, 0.1415, 0.0345), 0.0036, undefined, 12),
    barra(purga(-0.004), purga(0.009), 0.0048, undefined, 6), barra(purga(0.008), purga(0.015), 0.0028, undefined, 10),
  ]), mat.zinc);

  // Pastillas a ambos lados del disco; asoman bajo el piston
  const pastilla = suave([[-0.024, 0.079], [0.002, 0.073], [0.027, 0.077], [0.03, 0.095], [0.025, 0.1145], [-0.025, 0.1145], [-0.029, 0.095]], 3);
  // Por dentro terminan antes, para no tocar el plato que gira con el disco
  const corta = suave([[-0.025, 0.0905], [0, 0.0875], [0.025, 0.0905], [0.028, 0.1], [0.0235, 0.1145], [-0.0235, 0.1145], [-0.028, 0.1]], 3);
  pieza(g, 'pinza_pastilla', unir([extruir(pastilla, 0.0048, 0.0088, 0.0006, 1), extruir(corta, -0.0088, -0.0048, 0.0006, 1)]), mat.zinc);
  pieza(g, 'pinza_ferodo', unir([extruir(corta, 0.0024, 0.005, 0.0004, 1), extruir(corta, -0.005, -0.0024, 0.0004, 1)]), mat.goma);
  return raiz;
}

/** Plato estampado: abraza el eje, sube por detras de la pinza y se une a la viga con una oreja doblada. */
function crearPlato(g: THREE.Group, mat: Materiales) {
  const contorno: Px[] = [
    [0.132, 0.018], [0.118, 0.034], [0.066, 0.089], [0.05, 0.118], [0.018, 0.1385], [-0.024, 0.146], [-0.058, 0.142], [-0.082, 0.127], [-0.076, 0.112],
    [-0.056, 0.096], [-0.05, 0.079], [-0.036, 0.072], [-0.014, 0.0735], [0.006, 0.066], [0.0095, 0.05], [-0.0235, 0.016], [-0.0235, -0.012], [-0.012, -0.0235], [0.014, -0.0235], [0.034, -0.006], [0.09, -0.006], [0.128, 0.002],
  ];
  // Ventana de las pastillas (en el marco de la pinza) y agujero del eje
  const delta = GIRO - Math.atan2(enBrazo(1, 0).y - enBrazo(0, 0).y, enBrazo(1, 0).x - enBrazo(0, 0).x);
  const ventana = [[-0.033, 0.0725], [0.033, 0.0725], [0.034, 0.12], [-0.034, 0.12]].map(([x, y]): Px => brazoPx(x * Math.cos(delta) - y * Math.sin(delta), x * Math.sin(delta) + y * Math.cos(delta)));
  const a = (u: number, v: number, r: number): [number, number, number] => [...brazoPx(u, v), r];
  const [z0, z1] = [Z_DISCO + 0.0038, Z_DISCO + 0.0078];
  pieza(g, 'pinza_plato', unir([
    chapa(contorno.map(([u, v]) => brazoPx(u, v)), z0, z1, { radio: 0.011, bisel: 0.0008, agujeros: [a(0, 0, 0.0152)], ranuras: [ventana] }),
    // Nervio que sigue el borde alto y oreja hacia la viga
    cajaRedonda(0.05, 0.012, Z_BRAZO - 0.026 - z0, 0.002, 1).rotateZ(Math.atan2(brazoPx(0, 0)[1] - brazoPx(1, 0)[1], brazoPx(1, 0)[0] - brazoPx(0, 0)[0])).translate(...enBrazo(0.098, 0.0165, (Z_BRAZO - 0.026 + z0) / 2).toArray()),
  ]), mat.chasis);
  const afuera = V(0, 0, 1);
  pernos(g, 'pinza_plato_pernos', [[0.047, 0.074], [0.038, 0.043]].map(([u, v]) => ({ pos: enBrazo(u, v, z1 + 0.0042), normal: afuera })), mat.acero, 0.0062);
  pieza(g, 'pinza_plato_casquillos', unir([[0.047, 0.074], [0.038, 0.043]].map(([u, v]) => barra(enBrazo(u, v, z0 + 0.001), enBrazo(u, v, z1 + 0.0005), 0.0095, undefined, 20))), mat.zinc);
}
