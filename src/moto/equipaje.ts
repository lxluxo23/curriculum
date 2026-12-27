/** Equipaje: parrilla tubular, aros portamaletas, maletas laterales rigidas y top case. */
import * as THREE from 'three';
import { ESCALA, ambosLados, barra, pernos, pieza, pt, tubo } from './base';
import type { Lado, Perno, Px, Px3 } from './base';
import type { Materiales } from './materiales';
import { ANCLAJES, crearMaletas } from './equipaje_maleta';
import { crearTopCase } from './equipaje_topcase';
import { unir } from './equipaje_util';

/** Inclinacion de la parrilla y del top case (sube apenas hacia atras). */
const INCL_PARRILLA = -0.09;
const Z_ARO = 0.2243;
const R_TUBO = 0.0095;

/** Extruye un contorno en metros y lo deja horizontal (contorno en X-Z, espesor en Y). */
function placaHorizontal(forma: THREE.Shape, y: number, espesor: number) {
  const b = 0.0008;
  return new THREE.ExtrudeGeometry(forma, { depth: espesor - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 3 })
    .rotateX(Math.PI / 2).translate(0, y + espesor - b, 0);
}

function rectangulo<T extends THREE.Path>(f: T, x0: number, y0: number, x1: number, y1: number, r: number): T {
  f.moveTo(x0 + r, y0).lineTo(x1 - r, y0).absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  f.lineTo(x1, y1 - r).absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  f.lineTo(x0 + r, y1).absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  f.lineTo(x0, y0 + r).absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return f;
}

/** Pletina vertical (plano XY) entre dos puntos, de extremos redondos. */
function pletina(a: THREE.Vector3, b: THREE.Vector3, ancho: number, espesor: number, ojo = 0) {
  const largo = a.distanceTo(b);
  const r = ancho / 2;
  const f = rectangulo(new THREE.Shape(), -r, -r, largo + r, r, r * 0.98);
  if (ojo) for (const u of [0, largo]) f.holes.push(new THREE.Path().absarc(u, 0, ojo, 0, Math.PI * 2, true));
  const x = b.clone().sub(a).normalize();
  const z = new THREE.Vector3(0, 0, 1).addScaledVector(x, -x.z).normalize();
  const c = 0.0007;
  return new THREE.ExtrudeGeometry(f, { depth: espesor - 2 * c, bevelThickness: c, bevelSize: c, bevelOffset: -c, bevelSegments: 1, curveSegments: 3 })
    .translate(0, 0, -espesor / 2 + c)
    .applyMatrix4(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(a));
}

/** Cordon de soldadura: anillo grueso alrededor de un tubo que nace en `p` con direccion `dir`. */
const cordon = (p: THREE.Vector3, dir: THREE.Vector3, r: number) =>
  new THREE.TorusGeometry(r, 0.0022, 5, 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize())).translate(p.x, p.y, p.z);

// ── Parrilla
function crearParrilla(g: THREE.Group, inclinado: THREE.Group, mat: Materiales) {
  // Un solo tubo en U: nace libre junto al asiento, corre bajo la placa y da la vuelta por atras
  const mitad = (s: Lado) => [pt(177, 134, s * 0.149), pt(167, 127.6, s * 0.147), pt(158, 122, s * 0.142), pt(151, 117.8, s * 0.135), pt(143, 114, s * 0.126), pt(130, 112.6, s * 0.119), pt(118, 111.7, s * 0.112), pt(104, 110.5, s * 0.105), pt(93, 109.6, s * 0.097), pt(88.5, 109.2, s * 0.08), pt(87.5, 109.1, s * 0.055)];
  pieza(g, 'parrilla_riel', tubo([...mitad(1), pt(87.5, 109.1, 0), ...mitad(-1).reverse()], R_TUBO, 10, 3), mat.negroBrillo);

  const travesanos: Px3[] = [[139, 113.4, 0.1235], [118, 111.7, 0.112], [98, 110, 0.1005]];
  const barras: THREE.BufferGeometry[] = travesanos.map(([x, y, z]) => barra(pt(x, y, -z), pt(x, y, z), 0.0082, 0.0082, 14));
  const soldaduras: THREE.BufferGeometry[] = [];
  const pletinas: THREE.BufferGeometry[] = [];
  const golillas: Perno[] = [];
  ambosLados((s) => {
    for (const [x, y, z] of travesanos) soldaduras.push(cordon(pt(x, y, s * (z - R_TUBO)), new THREE.Vector3(0, 0, 1), 0.0084));
    // Apoyo al final del subchasis, con cartela
    barras.push(barra(pt(122, 124, s * 0.078), pt(119, 112.7, s * 0.108), 0.0078, 0.0078, 14));
    soldaduras.push(cordon(pt(119.4, 114.2, s * 0.104), pt(119, 112.7, s * 0.108).sub(pt(122, 124, s * 0.078)), 0.0082));
    // Soporte con perno visible en la foto, junto a la cola
    pletinas.push(pletina(pt(151, 132.5, s * 0.126), pt(155, 120.6, s * 0.1295), 0.03, 0.005));
    pletinas.push(pletina(pt(151.5, 128, s * 0.121), pt(151.5, 134, s * 0.104), 0.022, 0.005));
    golillas.push({ pos: pt(152, 128.3, s * 0.1305), normal: new THREE.Vector3(0, 0, s) });
    // Ganchos para amarras bajo el riel
    for (const [x, y, z] of [[106, 110.8, 0.106], [126, 112.4, 0.117]] as Px3[]) {
      barras.push(tubo([pt(x, y, s * z), pt(x + 0.4, y + 3, s * (z + 0.001)), pt(x + 1.6, y + 5.2, s * (z + 0.002)), pt(x + 4.2, y + 5.8, s * (z + 0.003)), pt(x + 6.4, y + 4.6, s * (z + 0.004))], 0.003, 6, 3));
    }
  });
  pieza(g, 'parrilla_travesanos', unir(...barras), mat.negroBrillo);
  pieza(g, 'parrilla_soldaduras', unir(...soldaduras), mat.negroBrillo);
  pieza(g, 'parrilla_pletinas', unir(...pletinas), mat.negroBrillo);
  pernos(g, 'parrilla_pernos', golillas, mat.acero, 0.0078);

  // Placa de acero ranurada donde va la base del top case
  const forma = rectangulo(new THREE.Shape(), -0.142, -0.092, 0.112, 0.092, 0.02);
  for (const x of [-0.108, -0.042, 0.016, 0.07]) for (const z of [-1, 1]) {
    forma.holes.push(rectangulo(new THREE.Path(), x - 0.011, z > 0 ? 0.018 : -0.072, x + 0.011, z > 0 ? 0.072 : -0.018, 0.0108));
  }
  pieza(inclinado, 'parrilla_placa', placaHorizontal(forma, 0, 0.0036), mat.chasis);
  const sujeciones: Perno[] = [[-0.07, 0.08], [-0.012, 0.08], [0.098, 0.06], [-0.07, -0.08], [-0.012, -0.08], [0.098, -0.06]]
    .map(([x, z]) => ({ pos: new THREE.Vector3(x, 0.0036, z), normal: new THREE.Vector3(0, 1, 0) }));
  pernos(inclinado, 'parrilla_sujeciones', sujeciones, mat.acero, 0.0052, 'allen');
}

// ── Aros portamaletas
const PERFIL_TACO = ([[0, -0.0065], [0.013, -0.0065], [0.0165, -0.004], [0.0165, 0.0085], [0.014, 0.0105], [0, 0.0105]] as Px[]).map(([a, b]) => new THREE.Vector2(a, b));

/** Pletina que cruza el tubo, de punta a punta, con un ojo perforado en cada extremo. */
const orejaAro = (a: THREE.Vector3, b: THREE.Vector3) => pletina(a, b, 0.026, 0.005, 0.0055);

function crearAros(g: THREE.Group, mat: Materiales, conMaletas: boolean) {
  const tubos: THREE.BufferGeometry[] = [];
  const pletinas: THREE.BufferGeometry[] = [];
  const soldaduras: THREE.BufferGeometry[] = [];
  const tacos: THREE.BufferGeometry[] = [];
  ambosLados((s) => {
    const z = s * Z_ARO;
    // Un solo tubo: baja desde el soporte de la parrilla, corre por debajo, dobla adelante y vuelve al montante
    tubos.push(tubo([
      pt(151.6, 131, s * 0.1345), pt(150.5, 135, s * 0.143), pt(147.5, 139, s * 0.175), pt(144.5, 143.5, s * 0.209), pt(141.5, 149.5, z), pt(136.5, 161, z), pt(131, 174, z),
      pt(130, 183, z), pt(132.5, 188.6, z), pt(139, 191.8, z), pt(157, 197.2, z), pt(185, 206.8, z), pt(194.5, 208.4, z), pt(200.5, 205.4, z), pt(203, 198, z), pt(201.5, 189, z), pt(194, 182, z), pt(173, 173.4, z), pt(137, 159.8, z),
    ], R_TUBO, 10, 4));
    soldaduras.push(cordon(pt(139, 160.6, z), pt(173, 173.4).sub(pt(137, 159.8)), 0.0094));
    // Pletina alta con ojo en cada punta: la unica que se ve en la foto sin maletas
    pletinas.push(orejaAro(pt(182, 161, z), pt(177, 180, z)));
    if (!conMaletas) return;
    // Con maleta, tacos de goma que la reciben; los dos de abajo llevan pletina propia
    const apoyos: (Px | null)[] = [[130.4, 180], null, [163.4, 199.4]];
    ANCLAJES.forEach(([x, y], i) => {
      const centro = pt(x, y, z);
      const apoyo = apoyos[i];
      if (apoyo) pletinas.push(pletina(pt(...apoyo, z), centro, 0.03, 0.006));
      tacos.push(new THREE.LatheGeometry(PERFIL_TACO, 14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, s))).translate(centro.x, centro.y, centro.z));
    });
  });
  pieza(g, 'aro_portamaleta', unir(...tubos), mat.negroBrillo);
  pieza(g, 'aro_pletinas', unir(...pletinas), mat.negroBrillo);
  pieza(g, 'aro_soldaduras', unir(...soldaduras), mat.negroBrillo);
  if (tacos.length) pieza(g, 'aro_tacos', unir(...tacos), mat.goma);
}

export function crearEquipaje(mat: Materiales, conMaletas = true) {
  const g = new THREE.Group();
  g.name = '6_equipaje';
  const inclinado = new THREE.Group();
  inclinado.name = 'top_case';
  inclinado.position.copy(pt(118, 111.7)).add(new THREE.Vector3(0, 1.7 * ESCALA, 0));
  inclinado.rotation.z = INCL_PARRILLA;
  g.add(inclinado);

  crearParrilla(g, inclinado, mat);
  crearAros(g, mat, conMaletas);
  if (conMaletas) {
    // Plastico inyectado: mas claro y con grano mas fino que el negro mate de la moto
    const plastico = mat.negroMate.clone();
    plastico.color.set(0x17181b);
    plastico.roughness = 0.6;
    plastico.bumpScale = 0.4;
    crearMaletas(g, mat, plastico);
    crearTopCase(inclinado, mat, plastico);
  }
  return g;
}
