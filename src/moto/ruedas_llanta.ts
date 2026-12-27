/** Llanta de aluminio, 36 rayos cruzados x3, valvula y mazas con sus sellos y separadores. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ambosLados, barra, cilindroZ, loft, pieza, torno } from './base';
import type { Px } from './base';
import type { Materiales } from './materiales';

export interface MedidasLlanta {
  radioLlanta: number;
  medioAnchoLlanta: number;
  /** Angulo de la valvula, en grados. */
  valvula: number;
}

/** Cuanto baja el canal central respecto del borde. */
const HONDO = 0.027;
/** Centro de las alas de la maza y radio de sus agujeros para rayos. */
const Z_ALA = 0.036;
const R_ALA = 0.0485;

export function crearLlanta(g: THREE.Group, d: MedidasLlanta, mat: Materiales) {
  const { radioLlanta: L, medioAnchoLlanta: W } = d;
  const F = L - HONDO;
  // Media seccion exterior (lado del neumatico) e interior (lado visible)
  const fuera: Px[] = [[F + 0.003, W * 0.32], [L - 0.0135, W * 0.55], [L - 0.012, W - 0.0045], [L - 0.001, W - 0.0035], [L + 0.0012, W - 0.0032], [L + 0.0022, W - 0.0015], [L + 0.0012, W]];
  const dentro: Px[] = [[L - 0.001, W + 0.0004], [L - 0.0095, W], [L - 0.0125, W - 0.0016], [L - 0.0155, W - 0.0055], [L - 0.0172, W * 0.66], [L - 0.0192, W * 0.54], [F + 0.0035, W * 0.42], [F + 0.0008, W * 0.33], [F, W * 0.22]];
  const espejo = (p: Px[]) => p.map(([r, z]): Px => [r, -z]);
  pieza(g, 'llanta', torno([...espejo([...fuera].reverse()), ...fuera, ...dentro, ...espejo([...dentro].reverse())], 80),
    new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.5, specularIntensity: 0.6, clearcoat: 0.35, clearcoatRoughness: 0.2 }));
  // Filete de color pegado a la cara del borde
  const filete = (s: number) => {
    const p: Px[] = [[L - 0.0094, s * (W - 0.0015)], [L - 0.0089, s * (W + 0.001)], [L - 0.0026, s * (W + 0.0014)], [L - 0.002, s * (W - 0.0015)]];
    return torno(s > 0 ? p.reverse() : p, 80);
  };
  pieza(g, 'filete_llanta', mergeGeometries([filete(1), filete(-1)]), mat.carenado);

  const a = THREE.MathUtils.degToRad(d.valvula);
  const v = (r: number) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
  pieza(g, 'valvula', mergeGeometries([barra(v(F + 0.002), v(F - 0.0035), 0.0062, undefined, 6), barra(v(F), v(F - 0.026), 0.0031, undefined, 10)]), mat.zinc);
  pieza(g, 'valvula_tapa', mergeGeometries([barra(v(F - 0.021), v(F - 0.031), 0.0046, undefined, 10), barra(v(F - 0.031), v(F - 0.033), 0.0046, 0.0028, 10)]), mat.cable);
}

/** Alambre: anillos de seccion circular a lo largo de una polilinea. */
function alambre(puntos: THREE.Vector3[], radios: number[], caras = 6) {
  const anillos = puntos.map((p, i) => {
    const t = puntos[Math.min(i + 1, puntos.length - 1)].clone().sub(puntos[Math.max(i - 1, 0)]).normalize();
    const u = new THREE.Vector3(-p.y, p.x, 0).normalize();
    u.addScaledVector(t, -u.dot(t)).normalize();
    const w = new THREE.Vector3().crossVectors(t, u);
    return Array.from({ length: caras }, (_, k) => {
      const b = (k / caras) * Math.PI * 2;
      return p.clone().addScaledVector(u, Math.cos(b) * radios[i]).addScaledVector(w, Math.sin(b) * radios[i]);
    });
  });
  return loft(anillos, 1.15);
}

/**
 * Rayos en cruce x3: cada agujero del ala esta a 60 grados de su niple. El patron se repite
 * cada 40 grados (cuatro rayos: tiro y arrastre por lado), asi que bastan nueve instancias.
 */
export function crearRayos(g: THREE.Group, d: MedidasLlanta) {
  const F = d.radioLlanta - HONDO;
  const rayos: THREE.BufferGeometry[] = [];
  const niples: THREE.BufferGeometry[] = [];
  const polar = (r: number, grados: number, z: number) => {
    const a = THREE.MathUtils.degToRad(grados);
    return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z);
  };
  ambosLados((s) => {
    for (const cruce of [1, -1]) {
      const maza = (cruce > 0 ? 0 : 20) + (s > 0 ? 0 : 10);
      const niple = polar(F, maza + cruce * 60, s * 0.0045);
      const e = cruce * 0.0046; // uno sale por fuera del ala y el otro por dentro
      const codo = polar(R_ALA, maza, s * (Z_ALA + e));
      const dir = niple.clone().sub(codo).normalize();
      const punta = codo.clone().lerp(niple, 0.93);
      rayos.push(alambre([
        polar(R_ALA, maza, s * (Z_ALA - e * 1.12)), polar(R_ALA, maza, s * (Z_ALA - e * 0.8)), polar(R_ALA, maza, s * (Z_ALA - e * 0.7)),
        polar(R_ALA, maza, s * (Z_ALA + e * 0.55)), codo.clone().addScaledVector(dir, 0.0016), codo.clone().addScaledVector(dir, 0.005), punta,
      ], [0.0028, 0.0036, 0.0019, 0.0019, 0.0019, 0.0018, 0.0018]));
      const en = (t: number) => niple.clone().addScaledVector(dir, t);
      niples.push(alambre([en(-0.016), en(-0.015), en(-0.006), en(-0.0055), en(0.003)], [0.0024, 0.0029, 0.0031, 0.0042, 0.0046]));
    }
  });
  const m = new THREE.Matrix4();
  const instanciar = (nombre: string, partes: THREE.BufferGeometry[], material: THREE.Material) => {
    const inst = new THREE.InstancedMesh(mergeGeometries(partes), material, 9);
    inst.name = nombre;
    inst.castShadow = inst.receiveShadow = true;
    for (let i = 0; i < 9; i++) inst.setMatrixAt(i, m.makeRotationZ((i * 40 * Math.PI) / 180));
    g.add(inst);
  };
  // Inoxidable pulido: claro aun donde el entorno es oscuro, como en las fotos
  instanciar('rayos', rayos, new THREE.MeshStandardMaterial({ color: 0xf0f1f2, roughness: 0.22, metalness: 0.75 }));
  instanciar('niples', niples, new THREE.MeshStandardMaterial({ color: 0xd6cba6, roughness: 0.34, metalness: 0.8 })); // laton niquelado
}

/** Ala mecanizada de la maza, como tramo del perfil: `s` = lado, recorrida de -z a +z. */
const ala = (z: number): Px[] => [
  [0.036, z - 0.0044], [0.0405, z - 0.003], [0.053, z - 0.003], [0.0545, z - 0.0018], [0.0545, z + 0.0018], [0.053, z + 0.003], [0.0405, z + 0.003], [0.036, z + 0.0044],
];
const barril: Px[] = [[0.0315, -0.0275], [0.0285, -0.021], [0.0268, -0.012], [0.0262, -0.009], [0.0278, -0.0085], [0.0278, 0.0085], [0.0262, 0.009], [0.0268, 0.012], [0.0285, 0.021], [0.0315, 0.0275]];

const sello = (z: number, s: number) => {
  const p: Px[] = [[0.017, -0.002], [0.0235, -0.002], [0.0235, 0.0022], [0.0215, 0.0034], [0.0205, 0.0022], [0.0185, 0.0022], [0.017, 0.0034]];
  return torno(p, 32).rotateY(s < 0 ? Math.PI : 0).translate(0, 0, z);
};
const separador = (z0: number, z1: number) => {
  const [a, b] = [Math.min(z0, z1), Math.max(z0, z1)];
  return torno([[0.009, a], [0.0155, a], [0.0165, a + 0.001], [0.0165, b - 0.001], [0.0155, b], [0.009, b]], 28);
};

/** Maza delantera: asiento del disco a la izquierda. */
export function crearMazaDelantera(g: THREE.Group, mat: Materiales) {
  pieza(g, 'maza', torno([
    [0.009, -0.0622], [0.0445, -0.0622], [0.046, -0.0608], [0.046, -0.0565], [0.043, -0.0545], [0.0365, -0.051], [0.034, -0.0455],
    ...ala(-Z_ALA), ...barril, ...ala(Z_ALA),
    [0.0335, 0.0445], [0.0305, 0.049], [0.0298, 0.0585], [0.0282, 0.0605], [0.009, 0.0605],
  ], 48), mat.aluminio);
  pieza(g, 'reten_maza', mergeGeometries([sello(0.0602, 1), sello(-0.0655, -1)]), mat.cable);
  pieza(g, 'separador_eje', mergeGeometries([separador(0.058, 0.0855), separador(-0.06, -0.0855)]), mat.negroMate);
}

/** Maza trasera: disco a la derecha y, a la izquierda, tambor de gomas con el portacorona. */
export function crearMazaTrasera(g: THREE.Group, mat: Materiales) {
  pieza(g, 'maza', torno([
    [0.009, -0.0655], [0.054, -0.0655], [0.0565, -0.064], [0.0565, -0.047], [0.054, -0.0445], [0.046, -0.0425],
    ...ala(-Z_ALA), ...barril, ...ala(Z_ALA),
    [0.034, 0.0455], [0.0365, 0.052], [0.043, 0.0565], [0.046, 0.0585], [0.046, 0.063], [0.0445, 0.0642], [0.009, 0.0642],
  ], 48), mat.aluminio);
  // Nervios del tambor antitirones
  const nervio = new THREE.InstancedMesh(barra(new THREE.Vector3(0.0555, 0, -0.063), new THREE.Vector3(0.0545, 0, -0.045), 0.0034, undefined, 8), mat.aluminio, 12);
  nervio.name = 'nervios_maza';
  nervio.castShadow = true;
  const m = new THREE.Matrix4();
  for (let i = 0; i < 12; i++) nervio.setMatrixAt(i, m.makeRotationZ((i / 12) * Math.PI * 2));
  g.add(nervio);
  // Portacorona de seis lobulos, separado del tambor por la junta de goma
  pieza(g, 'junta_portacorona', cilindroZ(0.0525, 0.003, 40).translate(0, 0, -0.0665), mat.goma);
  const forma = new THREE.Shape(Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2;
    const r = 0.049 + 0.0085 * THREE.MathUtils.smoothstep(Math.cos(a * 6), -0.2, 0.8);
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  }));
  const placaCorona = new THREE.ExtrudeGeometry(forma, { depth: 0.0092, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelOffset: -0.0012, bevelSegments: 2 });
  pieza(g, 'portacorona', mergeGeometries([placaCorona.translate(0, 0, -0.0787), torno([[0.009, -0.0905], [0.0255, -0.0905], [0.027, -0.089], [0.027, -0.075], [0.009, -0.075]], 40)]), mat.aluminio);
  pieza(g, 'reten_maza', mergeGeometries([sello(0.064, 1), sello(-0.0895, -1)]), mat.cable);
  pieza(g, 'separador_eje', mergeGeometries([separador(0.062, 0.0995), separador(-0.087, -0.0995)]), mat.acero);
}
