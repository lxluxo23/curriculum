/**
 * 5 · Carrocería fija: estanque, carenados laterales, asiento y tapas. La cola va en `carroceria_cola.ts`,
 * las gráficas en `carroceria_graficas.ts` y el mallado de paneles en `carroceria_piel.ts`.
 */
import * as THREE from 'three';
import { ESCALA, PX_CENTRO, ambosLados, barra, interpolar, pernos, pieza, pt, tubo } from './base';
import type { Lado, Perno, Px } from './base';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { crearCola } from './carroceria_cola';
import { PLIEGUE_ALETA, materialGraficas, uvGraficas } from './carroceria_graficas';
import { canal, enSuperficie, paraLado, piel, quiebre, rejilla, sumar, tabla, zona } from './carroceria_piel';
import type { OpcionesPiel, Rasgo, Superficie } from './carroceria_piel';
import type { Materiales } from './materiales';
import { azar, lienzo } from './texturas';

// ─────────────────────────────────────────── Superficies base (semianchos) ──

/** Semiancho del carenado delantero en cada punto de la vista lateral. */
const anchoCarenado: Superficie = (px, py) => {
  const base = interpolar(px, 258, 395, 0.118, 0.2);
  const arriba = Math.max(0, (150 - py) / 40);
  const abajo = Math.max(0, (py - 152) / 46);
  return base - 0.062 * arriba * arriba - 0.032 * abajo * abajo;
};
/** Semiancho de las tapas laterales y la cola. */
const anchoCola: Superficie = (px, py) => interpolar(px, 130, 250, 0.112, 0.124) + Math.max(0, (py - 175) / 45) * 0.008;

/** Plano alto de la tapa lateral. */
const anchoTapa: Superficie = (px) => interpolar(px, 130, 250, 0.112, 0.124);

interface Panel extends OpcionesPiel {
  nombre: string;
  material?: keyof Materiales;
  /** Fijaciones visibles: [px, py]. */
  fijaciones?: Px[];
  /** Pernos de cabeza grande y acero a la vista, en vez de negros. */
  pernoAcero?: boolean;
}

/** Define un panel sumando rasgos y relieve sobre una superficie base. */
function definir(nombre: string, base: Superficie, relieve: number, rasgos: Rasgo[], resto: Omit<Panel, 'nombre' | 'superficie' | 'rasgos'>): Panel {
  return { nombre, superficie: sumar(base, rasgos, relieve), rasgos, ...resto };
}

// ─────────────────────────────────────────────────────── Paneles laterales ──

/** Aleta superior: panel de color con el nombre de la marca. */
const ALETA = definir('aleta_estanque', anchoCarenado, 0.0102, [
  quiebre([...PLIEGUE_ALETA].reverse() as Px[], -0.8, 0.9),
  quiebre([[300, 132.6], [340, 139.4], [381, 149.6], [412, 141.4]].map(([x, y]): Px => [x, y - 6.5]), 0.16, 3),
], {
  contorno: [[300.4, 127], [307, 119.4], [317, 111.6], [330, 109.8], [345, 111.2], [358, 116], [385, 127.4], [400.6, 132.4], [408.6, 143.4], [381, 149.4], [340, 138.8], [318, 132.4]],
  esquina: [0.8, 5, 6, 5, 6, 8, 6, 2.4, 1.6, 2.6, 5, 5],
  fondo: (x, y) => anchoCarenado(x, y) - 0.002 - 0.0034 * Math.max(0, 118 - y),
  canto: 0.8,
});

/** Flanco del estanque: capa base sobre la que se montan las demás. */
const FLANCO = definir('flanco_estanque', anchoCarenado, 0, [], {
  contorno: [[256.4, 157.4], [280, 142], [300, 127], [312, 123], [345, 124], [385, 133], [404, 139], [404, 146], [384, 153], [364, 158.5], [330, 161], [300, 163.6], [266, 163.4]],
  esquina: 2.5,
  grosor: 0.004,
  paso: 4,
  material: 'negroBrillo',
});

/** Placa triangular entre el asiento y la aleta. */
const CUNA = definir('flanco_cuna', anchoCarenado, 0.0036, [
  quiebre([[258, 155.4], [300, 146.6], [334, 138]], -0.1, 1),
], {
  contorno: [[254.6, 156.2], [277, 141.8], [299.4, 127.2], [303, 126], [335, 134.4], [331.8, 140.8], [300, 149], [264, 156.8]],
  esquina: [0.6, 6, 1.4, 2, 1.2, 1.6, 6, 2],
  fondo: (x, y) => anchoCarenado(x, y) - 0.002,
});

const HUECO_TOMA: Px[] = [[329.4, 152.2], [336.4, 148.8], [350, 149.4], [370.4, 152.2], [346, 157.4]];
/** Costado bajo la aleta: tira clara y toma de aire hundida con visera. */
const FLECHA = definir('toma_aire', anchoCarenado, 0.0078, [
  zona(HUECO_TOMA, -0.0066, 1.2),
  canal([[319.6, 149.8], [327, 148.6], [333.6, 146.5], [345, 146.8], [369, 151]], -0.0028, 1),
], {
  contorno: [[257.6, 157.4], [300, 149.8], [331, 141.9], [342, 141.2], [374, 147.8], [377, 150.8], [371, 153.8], [346, 159.8], [325, 157.8], [300, 155], [275, 157.2]],
  esquina: [0.8, 6, 5, 3, 3, 1.5, 3, 6, 5, 8, 6],
  fondo: (x, y) => anchoCarenado(x, y) - 0.003,
});

/** Franja baja que remata en la tapa lateral; su canto inferior se recoge hacia el motor. */
const FRANJA = definir('franja_baja', anchoCarenado, 0.0055, [
  quiebre([[270, 172.8], [282, 168.8], [300, 164.6], [331, 161], [374, 153]], -1, 0.8),
], {
  contorno: [[257.6, 158.4], [275, 156.4], [300, 154.2], [325, 157.2], [346, 159], [373, 152.6], [376, 155.4], [350, 161.4], [331, 163.8], [300, 167.6], [284, 171.4], [278, 174], [264, 163.4]],
  esquina: [0.8, 6, 6, 6, 6, 1.4, 1.4, 6, 6, 6, 4, 1.4, 5],
  fondo: (x, y) => anchoCarenado(x, y) - 0.006,
});

/** Deflector del radiador: polígono con punta hacia atrás; la cara delantera dobla hacia adentro desde el nervio. */
const LINEA_NERVIO: Px[] = [[368, 141], [374.5, 150], [386, 162.4], [401.5, 181.4]];
const DEFLECTOR = definir('deflector_radiador', anchoCarenado, 0.001, [
  quiebre([...LINEA_NERVIO].reverse() as Px[], -0.5, 1.4),
  quiebre([[352, 189], [363, 190.4], [381.4, 193.4], [402, 179]], -0.7, 1.2),
], {
  contorno: [[340.6, 163.8], [356, 158], [368, 154.6], [377, 151.2], [386, 150.4], [409.6, 146.6], [409.4, 150], [402.4, 159.6], [401.4, 169], [403, 181], [382.6, 198.8], [365.4, 195.6], [360.6, 184.6], [356.4, 174], [350, 170.4]],
  esquina: [1, 4, 4, 4, 4, 1, 2, 4, 5, 1.6, 2.4, 2.4, 4, 4, 3],
  grosor: 0.005,
  fijaciones: [[395.4, 178.2]],
});

/** Nervio negro en relieve que cruza el deflector en diagonal. */
const NERVIO = definir('nervio_deflector', DEFLECTOR.superficie, 0.0065, [
], {
  contorno: [[370.6, 149.6], [374.6, 147.6], [388.6, 162.4], [402.8, 180], [399.8, 182.6], [384.4, 164.8]],
  esquina: [1.6, 1.6, 6, 1.4, 1.4, 6],
  fondo: (x, y) => DEFLECTOR.superficie(x, y) - 0.002,
  canto: 1,
  paso: 2,
  material: 'negroBrillo',
});

/**
 * Cara de la tapa lateral: plano alto con el modelo, faja que mira al cielo entre dos aristas vivas y
 * faceta grande que se abre apenas hacia abajo, para que el escape pase por dentro.
 */
const ARISTAS_TAPA = [
  quiebre([[190, 139.4], [207, 146.4], [240, 160], [282, 173.6]], 0.95, 0.7),
  quiebre([[190, 139.8], [208, 148.2], [240, 166.4], [282, 181.6]], -0.83, 0.7),
];
const caraTapa = sumar(anchoTapa, ARISTAS_TAPA, 0.008);

/** Tapa lateral, negra brillante, desde el asiento hasta el posapié. */
const TAPA = definir('tapa_lateral', anchoTapa, 0.008, [
  ...ARISTAS_TAPA,
  quiebre([[281.4, 224], [276.8, 199], [276.2, 180], [276.8, 160]], -0.9, 0.7),
], {
  contorno: [[195.6, 141.4], [213, 146.6], [230, 150.5], [246, 153.8], [255.4, 154.8], [262.4, 159.8], [278.6, 171.8], [277.8, 180], [278.4, 199], [282.2, 213.4], [278.6, 211.6], [243.4, 181.4], [226, 167], [204, 150.4]],
  esquina: [1, 6, 6, 5, 3, 5, 1.2, 4, 6, 1, 1.6, 5, 8, 6],
  grosor: 0.0045,
});

/** Cubierta larga tipo tirante que sigue la cara de la tapa hasta el posapié, con un perno en cada punta. */
const TIRANTE = definir('tapa_lateral_tirante', caraTapa, 0.002, [
  quiebre([[214, 183.2], [242.4, 183.4], [281, 215.6]].reverse() as Px[], -1, 1),
  quiebre([[224, 189], [246, 204], [266, 218.6]], -0.5, 1.8),
], {
  contorno: [[221.4, 181], [243, 179.4], [262, 194.4], [281.8, 211], [280.4, 228], [270, 226.8], [260, 219], [245, 210], [228, 193]],
  esquina: [1.6, 3, 9, 2, 1.6, 1.6, 4, 7, 6],
  fondo: (x, y) => caraTapa(x, y) - 0.014,
  canto: 1,
  material: 'negroBrillo',
  fijaciones: [[233.4, 186], [269, 214.4]],
  pernoAcero: true,
});

/** La hoja se abre hacia adelante para llegar pareja al canto de la tapa. */
const anchoHoja: Superficie = (px, py) => anchoCola(px, py) + 0.026 * THREE.MathUtils.smoothstep(px - (py - 165) * 0.3, 196, 234);

/** Panel de color de la cola: hoja alta angosta y hoja baja, con canal entre ambas. */
const HOJA = definir('cola_color', anchoHoja, 0.0035, [
  canal([[136, 133.2], [160, 139], [196, 148.8], [211, 156]], 0.0024, 0.5),
  quiebre([[150, 144], [186, 152.6], [204, 164], [226, 182]], -0.35, 1.2),
], {
  contorno: [[128, 124.4], [160, 131.2], [196, 141.4], [209.6, 151], [218, 159], [241.6, 180.2], [211, 180.2], [200, 168.4], [188, 157], [150, 140.6], [134, 132]],
  esquina: [1.6, 8, 8, 6, 6, 1.2, 2, 5, 8, 8, 5],
  fondo: (x, y) => anchoHoja(x, y) - 0.0045,
});

const PANELES = [FLANCO, ALETA, CUNA, FLECHA, FRANJA, DEFLECTOR, NERVIO, TAPA, TIRANTE, HOJA];

const ARRIBA = new THREE.Vector3(0, 1, 0);
const orientar = (geo: THREE.BufferGeometry, { pos, normal }: Perno) =>
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(ARRIBA, normal)).translate(pos.x, pos.y, pos.z);
const revolucion = (perfil: Px[], caras = 28) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r / 1000, y / 1000)), caras);

function crearPaneles(g: THREE.Object3D, mat: Materiales, grafica: THREE.Material) {
  const tornillos: Record<'chasis' | 'acero', Perno[]> = { chasis: [], acero: [] };
  for (const { nombre, material, fijaciones = [], pernoAcero, ...opciones } of PANELES) {
    const geo = piel(opciones);
    // Los dos lados van en una sola malla
    pieza(g, nombre, mergeGeometries(([1, -1] as Lado[]).map((lado) => uvGraficas(paraLado(geo, lado), lado))), material ? mat[material] : grafica);
    ambosLados((lado) => {
      for (const [x, y] of fijaciones) tornillos[pernoAcero ? 'acero' : 'chasis'].push(enSuperficie(opciones.superficie, x, y, lado, 0.0005));
    });
  }
  // Golilla de goma + tornillo Allen en cada fijación
  for (const [metal, r] of [['chasis', 0.0046], ['acero', 0.0068]] as const) {
    const lista = tornillos[metal];
    pieza(g, 'golilla_carenado', mergeGeometries(lista.map((p) => orientar(new THREE.CylinderGeometry(r * 1.4, r * 1.65, 0.004, 18), p))), mat.goma);
    pernos(g, 'perno_carenado', lista.map(({ pos, normal }) => ({ normal, pos: pos.clone().addScaledVector(normal, 0.0014) })), mat[metal], r, 'allen');
  }
  // Perno central de la aleta, al fondo de una copa negra
  const centro = ([1, -1] as Lado[]).map((lado) => enSuperficie(ALETA.superficie, 320.4, 123.4, lado));
  pieza(g, 'aleta_copa', mergeGeometries(centro.map((p) => orientar(revolucion([[0, -3], [14, -3], [14.2, 1], [13.4, 2.6], [12, 3], [10.6, 2.6], [9, 0.7], [0, 0.6]]), p))), mat.negroBrillo);
  pernos(g, 'aleta_perno', centro.map(({ pos, normal }) => ({ normal, pos: pos.clone().addScaledVector(normal, 0.0016) })), mat.acero, 0.0068, 'allen');
}

/** Cápsula inclinada que lleva cada aleta sobre el pliegue: aro negro, bisel cromado y difusor claro. */
function crearOptica(g: THREE.Object3D, mat: Materiales, grafica: THREE.Material) {
  const [a, b]: [Px, Px] = [[349.6, 119.8], [389.4, 130.8]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const capsula = (medio: number, recorte: number): Px[] =>
    ([[recorte, 0], [recorte + medio * 1.3, -medio], [l - recorte - medio * 1.3, -medio], [l - recorte, 0], [l - recorte - medio * 1.6, medio], [recorte + medio * 1.6, medio]] as Px[])
      .map(([s, t]) => [a[0] + ux * s - uy * t, a[1] + uy * s + ux * t]);
  // Cara propia, casi vertical y levemente abombada: no sigue el pliegue de la aleta
  const cara: Superficie = (px, py) => {
    const s = (px - a[0]) * ux + (py - a[1]) * uy;
    const t = (py - a[1]) * ux - (px - a[0]) * uy;
    return ALETA.superficie(a[0] + ux * s, a[1] + uy * s) + 0.0009 * t - 0.00035 * t * t;
  };
  const fondo: Superficie = (x, y) => Math.min(ALETA.superficie(x, y), cara(x, y)) - 0.004;
  const capa = (medio: number, recorte: number, alza: number, canto: number) =>
    piel({ contorno: capsula(medio, recorte), superficie: sumar(cara, [], alza), fondo, esquina: medio * 0.8, canto, paso: 2 });
  const [aro, marco, lente] = [capa(3, 0, 0.0022, 0.6), capa(2.3, 1.2, 0.0042, 0.75), capa(1.35, 3.4, 0.0054, 0.5)];
  const juntar = (geo: THREE.BufferGeometry) => mergeGeometries(([1, -1] as Lado[]).map((lado) => uvGraficas(paraLado(geo, lado), lado)));
  pieza(g, 'optica_aro', juntar(aro), mat.negroBrillo);
  pieza(g, 'optica_marco', juntar(marco), mat.cromo);
  pieza(g, 'optica_lente', juntar(lente), grafica);
}

// ──────────────────────────────────────────────────────────────── Estanque ──

/** Centro de la boca de carga en la foto. */
const CENTRO_TAPA: Px = [331, 104.4];

function crearEstanque(g: THREE.Object3D, mat: Materiales, pintura: THREE.Material) {
  // [px, techo, hombro (donde nace la bóveda), piso, factor de ancho]
  const estaciones = tabla([
    [263, 154, 156.4, 160.6, 1], [276, 144.8, 148.4, 159, 1], [285, 135.6, 141, 157, 1], [293, 125.4, 133, 155, 1], [301, 117, 126.5, 154, 1], [311, 109.4, 119, 156, 1], [322, 105.2, 113.6, 157, 1], [332, 104.6, 112.6, 157, 1],
    [342, 106.2, 113.6, 157, 0.98], [350, 109.6, 116, 155, 0.88], [357, 113.8, 118.6, 152, 0.7], [363, 118.6, 122, 150, 0.5], [365.5, 123.4, 126, 147, 0.34],
  ]);
  // Filas de la bóveda: planas en el lomo, cuatro apretadas en el escalón del costado y el resto en ángulo
  const [NU, LOMO, HOMBRO, PARED] = [43, 8, 9, 5];
  const MEDIA = LOMO + 4 + HOMBRO + PARED;
  const NV = MEDIA * 2;
  /** Punto del estanque en la fila j de medio lado (0 = lomo, MEDIA = piso). */
  const punto = (u: number, j: number, s: number) => {
    const [px, techo, hombro, piso, k] = estaciones(u);
    const ancho = (py: number) => Math.min(anchoCarenado(px, py) - 0.004, ALETA.superficie(px, py) - 0.007) * k;
    const boveda = LOMO + 4 + HOMBRO;
    if (j > boveda) {
      const py = THREE.MathUtils.lerp(hombro, piso, (j - boveda) / PARED);
      return pt(px, py, s * ancho(py) * (j === MEDIA ? 0.9 : 1));
    }
    const zHombro = ancho(hombro);
    const borde = Math.min(zHombro * 0.76, interpolar(px, 285, 345, 0.074, 0.094)); // canto del costado sobrepuesto
    const z = j <= LOMO ? (borde - 0.0045) * (j / LOMO)
      : j <= LOMO + 4 ? borde + [-0.0018, -0.0002, 0.0014, 0.0045][j - LOMO - 1]
      : zHombro * Math.sin(THREE.MathUtils.lerp(Math.asin(Math.min(1, (borde + 0.0045) / zHombro)), Math.PI / 2, (j - LOMO - 4) / HOMBRO));
    const ca = Math.cos(Math.asin(Math.min(1, z / zHombro)) * 1) ** 0.8;
    const escalon = 0.62 * THREE.MathUtils.smoothstep(z, borde - 0.0021, borde + 0.0012) * THREE.MathUtils.smoothstep(k, 0.4, 0.9);
    const y = hombro - (hombro - techo) * ca - escalon * ca ** 0.4;
    // Asiento plano para la tapa de combustible
    const lejos = Math.hypot((px - CENTRO_TAPA[0]) * ESCALA, z);
    return pt(px, THREE.MathUtils.lerp(CENTRO_TAPA[1], y, THREE.MathUtils.smoothstep(lejos, 0.042, 0.072)), s * z);
  };
  const geo = rejilla(NU, NV, (i, j) => (j <= MEDIA ? punto(i / NU, j, 1) : punto(i / NU, NV - j, -1)));
  pieza(g, 'estanque', geo, pintura);

  // Aletas interiores: cierran el espacio entre estanque y carenado delante de la bóveda
  const repisa = rejilla(16, 12, (i, j) => {
    const px = 343 + (i / 16) * 24;
    const borde = px < 358 ? THREE.MathUtils.mapLinear(px, 345, 358, 111.4, 116) : THREE.MathUtils.mapLinear(px, 358, 385, 116, 127.6);
    const zFuera = ALETA.superficie(px, borde + 2) - 0.005;
    const zDentro = Math.max(interpolar(px, 343, 366, 0.075, 0.165), 0);
    const [s, caido] = j < 6 ? [j / 5, 0] : [(11 - j) / 5, 0.8];
    return pt(px, borde + 1.9 + caido + (1 - s) * 1.4, THREE.MathUtils.lerp(Math.min(zDentro, zFuera - 0.004), zFuera, s));
  });
  ambosLados((lado) => pieza(g, 'repisa_carenado', paraLado(repisa, lado), mat.negroMate));

  // Calcomanía de instrucciones frente al asiento, centrada en el lomo
  const [n, m] = [8, 6];
  const adhesivo = rejilla(n, m * 2 + 1, (i, j) => {
    const cara = j <= m;
    const lateral = THREE.MathUtils.lerp(-0.034, 0.034, (cara ? j : m * 2 + 1 - j) / m);
    const u = THREE.MathUtils.lerp(0.385, 0.435, i / n);
    const z = Math.abs(lateral);
    const fila = Math.min(LOMO, (z / punto(u, LOMO, 1).z) * LOMO);
    const [f, t] = [Math.min(LOMO - 1, Math.floor(fila)), fila - Math.min(LOMO - 1, Math.floor(fila))];
    const p = punto(u, f, Math.sign(lateral) || 1).lerp(punto(u, f + 1, Math.sign(lateral) || 1), t);
    return p.add(new THREE.Vector3(-0.0007, 0.0007, 0).multiplyScalar(cara ? 1 : -1));
  }, undefined, (i, j) => [Math.min(j, m) / m, i / n]);
  pieza(g, 'estanque_adhesivo', adhesivo, materialAdhesivo());
  crearTapaCombustible(g, mat);
}

/** Etiqueta negra con filete blanco, pestaña de título y las cuatro recomendaciones de fábrica. */
function materialAdhesivo() {
  const mapa = lienzo(768, 464, (c, w, h) => {
    c.fillStyle = '#0c0d0f';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = '#e6e9ec';
    c.lineWidth = 7;
    c.beginPath();
    c.roundRect(12, 12, w - 24, h - 24, 22);
    c.stroke();
    // Pestaña clara con el título calado en negro
    c.beginPath();
    c.moveTo(12, 100);
    c.lineTo(12, 34);
    c.quadraticCurveTo(12, 12, 34, 12);
    c.lineTo(392, 12);
    c.lineTo(338, 100);
    c.fill();
    const fuente = '"Arial Narrow", Arial, "Liberation Sans", sans-serif';
    c.textBaseline = 'middle';
    c.fillStyle = '#0c0d0f';
    c.font = `900 60px ${fuente}`;
    c.fillText('Atención', 44, 60, 280);
    c.fillStyle = '#e6e9ec';
    c.font = `700 45px ${fuente}`;
    ['Preserve la naturaleza', 'Siempre use casco', 'Conduzca con precaución', 'Lea cuidadosamente el manual del', 'usuario antes de conducir'].forEach((t, i) => {
      const y = 145 + i * 64;
      if (i < 4) c.fillRect(42, y - 11, 22, 22);
      c.fillText(t, 88, y, w - 130);
    });
  });
  return new THREE.MeshPhysicalMaterial({ color: mapa ? 0xffffff : 0x0c0d0f, map: mapa, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.15 });
}

/** Cara de la tapa de combustible: aluminio con los rótulos grabados. Arriba del lienzo = adelante de la moto. */
function grabadoTapa() {
  return lienzo(512, 512, (c, w) => {
    const m = w / 2;
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, w);
    c.fillStyle = c.strokeStyle = '#33373c';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '700 27px Arial, "Liberation Sans", sans-serif';
    const arco = (t: string, centro: number, paso: number, radio: number) => [...t].forEach((letra, i) => {
      const a = centro + (i - (t.length - 1) / 2) * paso;
      c.save();
      c.translate(m + Math.sin(a) * radio, m - Math.cos(a) * radio);
      c.rotate(paso > 0 ? a : a + Math.PI);
      c.fillText(letra, 0, 0);
      c.restore();
    });
    arco('FRONT', 0, 0.125, 190);
    arco('PUSH LOCK', Math.PI, -0.125, 190);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(m, 24);
    c.lineTo(m + 11, 46);
    c.lineTo(m - 11, 46);
    c.closePath();
    c.stroke();
    // Surcos a los costados, entre un rótulo y el otro
    c.lineWidth = 7;
    for (const a of [0, Math.PI]) {
      c.beginPath();
      c.arc(m, m, 190, a - 0.85, a + 0.85);
      c.stroke();
    }
  });
}

/** Tapa de aluminio al ras: disco liso con rótulos y una lengüeta en T que se levanta para abrir. */
function crearTapaCombustible(g: THREE.Object3D, mat: Materiales) {
  const tapa = new THREE.Group();
  tapa.name = 'tapa_combustible';
  tapa.position.copy(pt(...CENTRO_TAPA));
  g.add(tapa);
  const revolver = (nombre: string, perfil: Px[], m: THREE.Material) =>
    pieza(tapa, nombre, new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r / 1000, y / 1000)), 64), m);
  revolver('tapa_aro_goma', [[0, -8], [47, -8], [47.5, 0.4], [46.5, 1.4], [0, 1.4]], mat.goma);
  revolver('tapa_disco', [[0, -6], [45, -6], [45, 2.6], [44.4, 3.7], [43, 4.2], [0, 4.2]], mat.aluminio);
  const cara = new THREE.CircleGeometry(0.043, 64).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
  const mapa = grabadoTapa();
  pieza(tapa, 'tapa_grabado', cara, new THREE.MeshStandardMaterial({ color: 0xb2b6bb, map: mapa, roughness: 0.36, metalness: 0.88 }), new THREE.Vector3(0, 0.0043, 0));
  // Contorno de la lengüeta en milímetros: [hacia un costado, hacia adelante]
  const contorno = (d: number) => {
    const t = new THREE.Shape();
    ([[-13 - d, -17 - d], [13 + d, -17 - d], [13 + d, 1 - d], [21 + d, 1 - d], [21 + d, 7], [16, 14 + d], [-16, 14 + d], [-21 - d, 7], [-21 - d, 1 - d], [-13 - d, 1 - d]] as Px[])
      .forEach(([x, y], i) => (i ? t.lineTo(x / 1000, y / 1000) : t.moveTo(x / 1000, y / 1000)));
    return t;
  };
  const acostar = (geo: THREE.BufferGeometry) => geo.rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
  pieza(tapa, 'tapa_ranura', acostar(new THREE.ShapeGeometry(contorno(1.1))), mat.cable, new THREE.Vector3(0, 0.0045, 0));
  pieza(tapa, 'tapa_lengueta', acostar(new THREE.ExtrudeGeometry(contorno(-0.4), { depth: 0.0006, bevelThickness: 0.0005, bevelSize: 0.0005, bevelSegments: 2 })), mat.aluminio, new THREE.Vector3(0, 0.0046, 0));
  // Hueco para el dedo, en el borde de adelante
  pieza(tapa, 'tapa_hueco', new THREE.CircleGeometry(0.0095, 28).scale(1.35, 0.42, 1).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), mat.gris, new THREE.Vector3(0.0085, 0.0058, 0));
}

// ───────────────────────────────────────────────────────────────── Asiento ──

/** Lado de una celda de la trama antideslizante y celdas por repetición de la textura. */
const [CELDA, CELDAS] = [0.0026, 16];

/** Vinilo antideslizante: trama fina de cuadritos en relieve. */
function tapizTrama() {
  const pintar = (color: boolean) => {
    const t = lienzo(512, 512, (c, w, h) => {
      const r = azar(5);
      const l = w / CELDAS;
      c.fillStyle = color ? '#6e6f71' : '#303030';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < CELDAS; i++) for (let j = 0; j < CELDAS; j++) {
        const v = color ? 226 + r() * 29 : 205 + r() * 40;
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.beginPath();
        c.roundRect((i + 0.14) * l, (j + 0.14) * l, l * 0.72, l * 0.72, l * 0.22);
        c.fill();
      }
    }, color);
    if (t) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  return new THREE.MeshStandardMaterial({ color: 0x35373a, roughness: 0.74, map: pintar(true), bumpMap: pintar(false), bumpScale: 0.9 });
}

/** Asiento de una sola pieza: punta alta y redonda contra el estanque, hueco del piloto y plaza trasera. */
function crearAsiento(g: THREE.Object3D, mat: Materiales) {
  // [px, techo, piso, semiancho, caída del tapiz en el canto (px)]
  const estaciones = tabla([
    [300, 119.4, 121.6, 0.034, 0.9], [299.2, 116.8, 124, 0.056, 2], [296.4, 115.3, 127, 0.069, 3.2], [291, 116.4, 131.4, 0.078, 4], [283, 121.4, 138.4, 0.086, 4.6], [273, 127.6, 146.6, 0.096, 5],
    [261, 131.6, 154, 0.109, 5], [246, 132.8, 154.4, 0.122, 4.8], [230, 131, 151, 0.132, 4.6], [212, 127.2, 147, 0.139, 4.4], [196, 122.8, 143, 0.14, 4.2],
    [178, 118.7, 139, 0.138, 4.2], [162, 115.8, 135, 0.127, 4], [151, 115, 132, 0.108, 3.6], [145.4, 116.4, 129.6, 0.086, 2.8], [143.4, 119.6, 126.6, 0.06, 1.6],
  ]);
  const [ARRIBA, LADO, BAJO, NU] = [10, 10, 3, 66];
  const MEDIA = ARRIBA + LADO + BAJO;
  // Flanco: canto blando, costado casi recto y borde liso que se mete bajo la espuma
  const flanco = tabla([[0.9, 0], [0.958, 0.07], [0.988, 0.18], [1.002, 0.34], [1.004, 0.52], [0.998, 0.7], [0.984, 0.85], [0.972, 0.872], [0.965, 0.93], [0.93, 0.985], [0.86, 1]]);
  const punto = (u: number, j: number, s: number) => {
    const [px, techo, piso, w, caida] = estaciones(u);
    if (j <= ARRIBA) {
      const k = j / ARRIBA;
      return pt(px, techo + caida * (0.16 * k * k + 0.54 * k ** 5), s * w * 0.9 * k);
    }
    if (j <= ARRIBA + LADO) {
      const [kz, ky] = flanco((j - ARRIBA) / LADO);
      return pt(px, THREE.MathUtils.lerp(techo + caida * 0.7, piso, ky), s * w * kz);
    }
    const k = (j - ARRIBA - LADO) / BAJO;
    return pt(px, piso + Math.sin(k * Math.PI * 0.5) * 0.3, s * w * 0.86 * (1 - k));
  };
  const NV = MEDIA * 2;
  const TRAMA = ARRIBA + 7; // última fila con trama; de ahí hacia abajo va el borde liso
  const cuerpo = rejilla(NU, NV, (i, j) => (j <= MEDIA ? punto(i / NU, j, 1) : punto(i / NU, NV - j, -1)), (j) => (j < TRAMA || j >= NV - TRAMA ? 1 : 0));
  // UV por longitud de arco, para que los cuadritos no se estiren en la punta ni en los costados
  const largo = [0];
  for (let i = 1; i <= NU; i++) largo.push(largo[i - 1] + punto(i / NU, 0, 1).distanceTo(punto((i - 1) / NU, 0, 1)));
  const uv = cuerpo.getAttribute('uv');
  const paso = CELDA * CELDAS;
  for (let i = 0; i <= NU; i++) {
    let arco = 0;
    for (let j = 0; j <= MEDIA; j++) {
      if (j) arco += punto(i / NU, j, 1).distanceTo(punto(i / NU, j - 1, 1));
      uv.setXY(i * (NV + 1) + j, arco / paso, largo[i] / paso);
      uv.setXY(i * (NV + 1) + NV - j, -arco / paso, largo[i] / paso);
    }
  }
  const malla = pieza(g, 'asiento', cuerpo, mat.asiento);
  (malla as THREE.Mesh).material = [mat.asiento, tapizTrama()];
}

// ────────────────────────────────────────────────────────────────── Armado ──

/** Soportes que llevan los paneles al chasis (los tapan los paneles, se ven desde abajo y adelante). */
function crearSoportes(g: THREE.Object3D, mat: Materiales) {
  ambosLados((s) => {
    pieza(g, 'soporte_carenado', tubo([pt(371, 178, 0), pt(371, 178, s * 0.11), pt(368, 181, s * (DEFLECTOR.superficie(368, 181) - 0.004))], 0.0075, 8, 4), mat.chasis);
    pieza(g, 'soporte_tapa', barra(pt(267, 213.4, s * 0.095), pt(267, 213.4, s * (TIRANTE.superficie(267, 213.4) - 0.003)), 0.008), mat.chasis);
    pieza(g, 'soporte_tapa', barra(pt(206, 147.6, s * 0.095), pt(206, 146.6, s * (TAPA.superficie(206, 146) - 0.003)), 0.008), mat.chasis);
  });
}

/** Carrocería fija al chasis. */
/**
 * La foto de catalogo agranda lo que esta mas cerca de la camara: el carenado delantero, trazado sobre ella, queda
 * largo segun cuanto se aparta del plano medio. Se encoge hacia el centro de la foto igual que lo hace la perspectiva.
 */
function corregirParalaje(g: THREE.Group) {
  const FOCO = pt(PX_CENTRO, 180);
  const mover = (p: THREE.Vector3) => {
    const k = 1 - 0.33 * Math.abs(p.z) * THREE.MathUtils.smoothstep(p.x, -0.2, 0.15);
    return p.set(FOCO.x + (p.x - FOCO.x) * k, FOCO.y + (p.y - FOCO.y) * k, p.z);
  };
  const [p, n, m] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4()];
  const E = 1e-4;
  const ejes = [new THREE.Vector3(E, 0, 0), new THREE.Vector3(0, E, 0), new THREE.Vector3(0, 0, E)];
  for (const o of g.children) {
    if (o instanceof THREE.InstancedMesh) {
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        o.setMatrixAt(i, m.setPosition(mover(p.setFromMatrixPosition(m))));
      }
      continue;
    }
    if (!(o instanceof THREE.Mesh)) {
      mover(o.position);
      continue;
    }
    const [pos, nor] = [o.geometry.getAttribute('position'), o.geometry.getAttribute('normal')];
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      // Cofactores del jacobiano: las normales siguen a la superficie deformada
      const [a, b, c] = ejes.map((e) => mover(p.clone().add(e)).sub(mover(p.clone().sub(e))));
      n.fromBufferAttribute(nor, i);
      const q = b.clone().cross(c).multiplyScalar(n.x).addScaledVector(c.clone().cross(a), n.y).addScaledVector(a.clone().cross(b), n.z).normalize();
      nor.setXYZ(i, q.x, q.y, q.z);
      mover(p);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
  }
}

export function crearCarroceria(mat: Materiales) {
  const fija = new THREE.Group();
  fija.name = '5_carroceria';
  const grafica = materialGraficas(mat.carenado.color);
  const pintura = new THREE.MeshPhysicalMaterial({ color: 0x08090b, roughness: 0.34, specularIntensity: 0.45, clearcoat: 1, clearcoatRoughness: 0.05 });
  crearEstanque(fija, mat, pintura);
  crearPaneles(fija, mat, grafica);
  crearOptica(fija, mat, grafica);
  crearSoportes(fija, mat);
  crearAsiento(fija, mat);
  corregirParalaje(fija);
  fija.add(crearCola(mat));
  return fija;
}
