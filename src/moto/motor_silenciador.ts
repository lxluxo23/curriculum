/** Silenciador facetado de la MRC300: cuerpo negro, placa satinada, punta biselada y soporte alto al subchasis. */
import * as THREE from 'three';
import { cajaRedonda, loft, pieza, pt } from './base';
import { EJE_Z, V, chapa, forma, fundir, giro, puntosDe, relieve, resorte, suavizar, vastago } from './motor_util';
import type { Tornilleria, MaterialesMotor, V2 } from './motor_util';

const ANGULO = THREE.MathUtils.degToRad(24);
const FRENTE = pt(213, 202.1, 0.138);
const [ATRAS, ARRIBA] = [V(-Math.cos(ANGULO), Math.sin(ANGULO), 0), V(Math.sin(ANGULO), Math.cos(ANGULO), 0)];
/** Acorta el cuerpo al largo que se ve en las fotos del dueno; la union con el colector queda igual. */
const LARGO = 0.87;
const alLargo = (s: number) => (s > 0 ? s * LARGO : s);
/** s = avance hacia la punta, v = alto, w = hacia afuera. */
const en = (s: number, v: number, w: number) => FRENTE.clone().addScaledVector(ATRAS, alLargo(s)).addScaledVector(ARRIBA, v).addScaledVector(EJE_Z, w);

/** Seccion poligonal unitaria [w, v]; el lado exterior es una sola faceta grande con chaflanes. */
const SECCION: V2[] = [[0.35, 1], [0.94, 0.48], [1, -0.12], [0.8, -0.64], [0.28, -1], [-0.45, -1], [-0.96, -0.5], [-0.96, 0.5], [-0.45, 1]];
const CONTORNO = puntosDe(forma(SECCION, 0.11), 5);
/** Sección de la tapa, con los mismos vértices: costado interior recto y un solo vértice hacia afuera. */
const SECCION_TAPA: V2[] = [[0.12, 1], [0.6, 0.62], [1, 0.16], [0.7, -0.5], [0.3, -1], [-0.42, -1], [-0.92, -0.7], [-0.86, 0.45], [-0.45, 1]];
const CONTORNO_TAPA = puntosDe(forma(SECCION_TAPA, 0.3), 5);
/** Semialto y semiancho a lo largo del cuerpo: [s, alto, ancho]. */
const CUERPO: [number, number, number][] = [[-0.052, 0.022, 0.022], [0, 0.034, 0.034], [0.03, 0.047, 0.044], [0.082, 0.059, 0.05], [0.483, 0.067, 0.053]];

const medida = (s: number) => {
  const i = Math.max(1, Math.min(CUERPO.length - 1, CUERPO.findIndex(([q]) => q >= s)));
  const [a, b] = [CUERPO[i - 1], CUERPO[i]];
  const t = THREE.MathUtils.clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
  return [THREE.MathUtils.lerp(a[1], b[1], t), THREE.MathUtils.lerp(a[2], b[2], t)];
};
/** Semiancho exterior de la seccion a la altura relativa `t`. */
const lateral = (t: number) => {
  for (let i = 0; i < 4; i++) {
    const [[w0, v0], [w1, v1]] = [SECCION[i], SECCION[i + 1]];
    if (t <= v0 && t >= v1) return THREE.MathUtils.lerp(w0, w1, (v0 - t) / (v0 - v1));
  }
  return 0.3;
};
const anillo = (s: number, alto: number, ancho: number, inclina = 0, contorno = CONTORNO) => contorno.map(([w, v]) => en(s + v * alto * inclina, v * alto, w * ancho));
const cuerpo = (anillos: THREE.Vector3[][], pliegue = 0.3) => suavizar(loft(anillos), pliegue);

export function crearSilenciador(g: THREE.Group, mat: MaterialesMotor, tor: Tornilleria) {
  const redondo = (s: number, r: number) => CONTORNO.map(([w, v]) => { const l = Math.hypot(w, v); return en(s, (v / l) * r, (w / l) * r); });
  pieza(g, 'silenciador', cuerpo([redondo(CUERPO[0][0], 0.022), ...CUERPO.slice(1).map(([s, a, b]) => anillo(s, a, b))]), mat.termico);

  // Punta: tapa de aluminio mate casi cerrada, cortada casi vertical y con el centro hundido
  const T = Math.tan(ANGULO);
  const tapa = (s: number, k: number, inclina = T) => anillo(s, 0.071 * k, 0.057 * k, inclina, CONTORNO_TAPA);
  pieza(g, 'silenciador_tapa', cuerpo([
    anillo(0.475, 0.066, 0.052), anillo(0.4755, 0.0705, 0.0565), anillo(0.487, 0.071, 0.057, 0.05), tapa(0.512, 0.985, T * 0.6),
    tapa(0.526, 0.94), tapa(0.5325, 0.885), tapa(0.5345, 0.83), tapa(0.533, 0.785), tapa(0.527, 0.745), tapa(0.516, 0.7, T * 0.9), tapa(0.509, 0.63, T * 0.8), tapa(0.506, 0.5, T * 0.7),
  ], 0.6), new THREE.MeshStandardMaterial({ color: 0x858382, roughness: 0.72, metalness: 0.3 }));
  // Salida redonda chica, algo hacia la rueda y más abajo del centro
  const salida = en(0.494, -0.007, -0.006);
  const dirSalida = V(-1, 0.06, 0);
  fundir(g, 'silenciador_salida', mat.termico, [giro([[0.0135, 0], [0.0168, 0], [0.0168, 0.0225], [0.0161, 0.0235], [0.0142, 0.0235], [0.0135, 0.0225], [0.0135, 0]], salida, dirSalida, 32)]);
  pieza(g, 'silenciador_boca', giro([[0, 0], [0.0145, 0], [0.0145, 0.0135], [0, 0.0135]], salida, dirSalida, 24), new THREE.MeshStandardMaterial({ color: 0x020202, roughness: 1 }));

  // Placa exterior: sigue las facetas del cuerpo, separada 3 mm
  // (se promedia en una ventana de 2 cm: los pliegues de la chapa quedan redondeados)
  const placa = (s: number, v: number, extra = 0) => {
    let w = 0;
    for (const q of [-1, -0.5, 0, 0.5, 1]) {
      const [alto, ancho] = medida(s + q * 0.014);
      for (const k of [-1, -0.6, -0.2, 0.2, 0.6, 1]) w += (lateral(THREE.MathUtils.clamp(v / alto + k * 0.17, -0.99, 0.99)) * ancho) / 30;
    }
    return en(s, v, w + 0.0048 + extra);
  };
  const contorno = puntosDe(forma([[0.006, 0.006], [0.076, 0.045], [0.471, 0.053], [0.428, 0.004], [0.351, -0.022], [0.2275, -0.055], [0.06, -0.051], [0.006, -0.018]], [0.012, 0.014, 0.004, 0.01, 0.012, 0.014, 0.014, 0.012]), 6);
  const ranura = puntosDe(forma([[0.088, -0.0325], [0.1, -0.036], [0.146, -0.0165], [0.13, -0.0135]], 0.004), 4);
  // s avanza hacia atras: se invierte v para que la normal mire hacia afuera. Ademas se estira 3 veces, asi la
  // malla queda fina a traves de los pliegues y larga en el otro sentido
  const estirar = (c: V2[]) => c.map(([s, v]): V2 => [s, -v * 3]);
  pieza(g, 'protector_silenciador', chapa({
    contorno: estirar(contorno), huecos: [estirar(ranura)], f: (s, v) => placa(s, -v / 3), grosor: 0.003, paso: 0.012,
  }), mat.acerado);
  const fijas: V2[] = [[0.026, -0.006], [0.375, 0.034]];
  const normal = (s: number, v: number) => placa(s + 1e-3, v).sub(placa(s, v)).cross(placa(s, v - 1e-3).sub(placa(s, v))).normalize();
  fundir(g, 'protector_silenciador_golillas', mat.acero, fijas.map(([s, v]) => giro([[0, -0.006], [0.0125, -0.006], [0.0125, 0.0008], [0.0118, 0.0016], [0.0088, 0.0016], [0.0084, 0.0045], [0.0062, 0.0066], [0, 0.0072]], placa(s, v), normal(s, v), 26)));
  const remaches = [0.35, 1.6, -1.2, -1.95, 2.8].map((a) => {
    const [w, v] = CONTORNO.reduce((m, q) => (Math.cos(Math.atan2(q[1], q[0]) - a) > Math.cos(Math.atan2(m[1], m[0]) - a) ? q : m));
    return { pos: en(0.4815, v * 0.0708, w * 0.0568), normal: ARRIBA.clone().multiplyScalar(v).addScaledVector(EJE_Z, w) };
  });
  tor.poner(g, remaches, mat.acero, 0.0034, 'allen');

  // Soporte trapezoidal soldado arriba y perno al subchasis
  const W = -0.03;
  const enLado = (geo: THREE.BufferGeometry) => geo.applyMatrix4(new THREE.Matrix4().makeBasis(ATRAS.clone().negate(), ARRIBA, EJE_Z).setPosition(FRENTE.clone().addScaledVector(ATRAS, alLargo(0.268) - 0.268)));
  const perno = en(0.268, 0.112, 0).setZ(0.111);
  const riel = pt(171, 137.4, 0.1);
  fundir(g, 'silenciador_soporte', mat.chasis, [
    enLado(relieve(forma([[-0.218, 0.05], [-0.324, 0.05], [-0.316, 0.07], [-0.29, 0.082], [-0.284, 0.13], [-0.252, 0.13], [-0.244, 0.082], [-0.222, 0.07]], [0.003, 0.003, 0.005, 0.008, 0.016, 0.016, 0.008, 0.005]) as THREE.Shape, W, W + 0.0045, { bisel: 0.001, segmentos: 1 })),
    enLado(cajaRedonda(0.1, 0.004, 0.03, 0.0014, 1).translate(-0.271, 0.0665, W - 0.008)),
    cajaRedonda(0.026, perno.distanceTo(riel) + 0.016, 0.006, 0.0025).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), riel.clone().setZ(0).sub(perno.clone().setZ(0)).normalize()))
      .translate((perno.x + riel.x) / 2, (perno.y + riel.y) / 2, 0.0985),
    vastago(perno.clone().setZ(0.094), perno.clone().setZ(0.112), 0.0085, 18),
  ]);
  fundir(g, 'silenciador_golilla', mat.acero, [giro([[0, 0.0005], [0.0145, 0.0005], [0.0145, 0.0018], [0.0135, 0.0024], [0, 0.0024]], perno, EJE_Z, 28)]);
  tor.poner(g, [{ pos: perno.clone().setZ(0.1145), normal: EJE_Z }], mat.acero, 0.0072);

  // Union con el colector: abrazadera y dos resortes
  const union = en(-0.046, 0, 0);
  fundir(g, 'escape_abrazadera', mat.acero, [
    giro([[0.0185, -0.008], [0.0238, -0.008], [0.0245, -0.006], [0.0245, 0.006], [0.0238, 0.008], [0.0185, 0.008], [0.0185, -0.008]], union, ATRAS, 30),
    vastago(union.clone().add(V(0, -0.0275, -0.011)), union.clone().add(V(0, -0.0275, 0.011)), 0.0036, 10),
    ...[-0.005, 0.005].map((z) => cajaRedonda(0.013, 0.013, 0.004, 0.001, 1).translate(union.x, union.y - 0.0275, union.z + z)),
  ]);
  fundir(g, 'escape_resortes', mat.acero, [0.0243, -0.0243].map((v) => resorte(en(-0.046, v, 0.006), en(0.016, v * 1.62, 0.006), 0.0032, 0.0009, 7)));
}
