/**
 * Gráficas del carenado: un solo lienzo dibujado en coordenadas de la foto lateral.
 * Mitad superior = lado derecho; mitad inferior = lado izquierdo (en espejo, con los textos dados vuelta
 * para que se lean bien). Como en la moto real, varios recortes de letras cambian de un lado al otro.
 */
import * as THREE from 'three';
import { uvLateral } from './base';
import type { Lado, Px } from './base';
import { azar, descascarar, lienzo } from './texturas';

/** Recorte de la foto que cubre el lienzo. */
const Z = { x0: 125, x1: 413, y0: 107, y1: 221 };
const ANCHO = Z.x1 - Z.x0;
const ALTO = Z.y1 - Z.y0;
const RES = 10;

type Ctx = CanvasRenderingContext2D;
const suave = THREE.MathUtils.smoothstep;

const BLANCO = '#f3f4f5';
const PLATA = '#cfd1d2';
const GRIS = '#8f8f8d';
const NEGRO = '#0b0c0e';

type Caja = [x0: number, y0: number, x1: number, y1: number];

/** Pliegue que recorre la aleta: arriba la cara mira al cielo; en la moto lo dibuja un filete negro. */
export const PLIEGUE_ALETA: Px[] = [[299, 128.6], [306, 122.8], [313, 119.2], [320, 117.4], [328, 116.6], [338, 117.2], [350, 119.8], [370, 125], [390, 130.6], [402, 134.6]];

function poligono(c: Ctx, p: Px[], color: string | CanvasGradient) {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

/** Mancha de borde curvo: el contorno se suaviza pasando por los puntos medios. */
function organico(c: Ctx, p: Px[], color: string) {
  const medio = (i: number): Px => {
    const [a, b] = [p[i % p.length], p[(i + 1) % p.length]];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  c.beginPath();
  c.moveTo(...medio(p.length - 1));
  p.forEach((q, i) => c.quadraticCurveTo(...q, ...medio(i)));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

function linea(c: Ctx, p: Px[], color: string, ancho: number) {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = ancho;
  c.lineJoin = 'round';
  c.stroke();
}

function dentroDe(c: Ctx, p: Px[], fn: () => void) {
  c.save();
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.clip();
  fn();
  c.restore();
}

function degradado(c: Ctx, a: Px, b: Px, ...colores: string[]) {
  const g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
  colores.forEach((k, i) => g.addColorStop(i / (colores.length - 1), k));
  return g;
}

/** Rompe un contorno en tramos cortos con desvíos al azar, como un vinilo impreso con borde rasgado. */
function borroso(p: Px[], semilla: number, amplitud: number) {
  const r = azar(semilla);
  return p.flatMap(([x, y], i): Px[] => {
    const [u, v] = p[(i + 1) % p.length];
    const n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / 0.9));
    return Array.from({ length: n }, (_, k): Px => {
      const t = k / n;
      const d = k ? amplitud : 0;
      return [x + (u - x) * t + (r() - 0.5) * 2 * d, y + (v - y) * t + (r() - 0.5) * 2 * d];
    });
  });
}

/** Texto centrado en (x, y); en el lado izquierdo se da vuelta para compensar el espejo de la vista. */
function texto(c: Ctx, lado: Lado, t: string, x: number, y: number, alto: number, largo: number, angulo: number, color: string | null, borde?: string, trazo?: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angulo);
  c.transform(lado, 0, -0.1 * lado, 1, 0, 0);
  c.font = `italic 900 40px "Arial Black", "Helvetica Neue", Arial, "Liberation Sans", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.scale(largo / c.measureText(t).width, alto / 29);
  if (borde) {
    c.strokeStyle = borde;
    c.lineWidth = trazo ? (trazo * 29) / alto : 7;
    c.lineJoin = 'round';
    c.strokeText(t, 0, 0);
  }
  if (color) {
    // Un trazo del mismo color engorda la letra cuando el sistema no trae Arial Black
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = 1.6;
    c.strokeText(t, 0, 0);
    c.fillText(t, 0, 0);
  }
  c.restore();
}

// ─────────────────────────────────────────────────────── Arte por panel ──

/** Colores derivados del tono de la variante. */
interface Tono { base: string; oscuro: string; linea: string }

/** Vinilo claro con filete blanco en los cantos que se pidan. */
function vinilo(c: Ctx, p: Px[], filete: Px[] | null = [...p, p[0]], color: string | CanvasGradient = PLATA) {
  poligono(c, p, color);
  if (filete) linea(c, filete, BLANCO, 0.4);
}

/** Escamas alargadas negras y grises sobre un vinilo claro. */
function escamas(c: Ctx, semilla: number, p: Px[], negro: (x: number, y: number) => number, gris: (x: number, y: number) => number, escama = 1.5) {
  const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
  const caja: Caja = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  dentroDe(c, p, () => {
    descascarar(c, semilla, caja, GRIS, gris, { escama: escama * 1.3, estira: 2.4, angulo: 0.12, res: RES });
    descascarar(c, semilla + 1, caja, NEGRO, negro, { escama, estira: 2.2, angulo: 0.18, res: RES });
  });
}

/** Curvas de nivel: anillos deformados alrededor de varios centros, como un mapa topográfico. */
function curvasDeNivel(c: Ctx, semilla: number, centros: [x: number, y: number, r: number][], color: string) {
  const r = azar(semilla);
  for (const [x, y, radio] of centros) {
    const fases = Array.from({ length: 4 }, () => r() * 7);
    for (let q = 0.7; q < radio; q += 1.7) {
      const anillo = Array.from({ length: 61 }, (_, i): Px => {
        const a = (i / 60) * Math.PI * 2;
        const k = q * (1 + 0.2 * Math.sin(2 * a + fases[0] + q * 0.12) + 0.12 * Math.sin(3 * a + fases[1] - q * 0.2) + 0.06 * Math.sin(5 * a + fases[2] + q * 0.3));
        const [u, v] = [k * 0.62 * Math.cos(a), k * 1.5 * Math.sin(a)];
        return [x + u - v * 0.3, y + v + u * 0.24];
      });
      linea(c, anillo, color, 0.13);
    }
  }
}

const CARA_ALETA: Px[] = [[302.8, 127], [308, 120.6], [317.4, 112.8], [330, 110.9], [344.6, 112.3], [357.6, 117.2], [384.6, 128.6], [399.8, 133.6], [406.8, 142.9], [380.8, 148], [340.4, 137.5], [318.4, 131.2]];

function arteAleta(c: Ctx, lado: Lado, { base, oscuro, linea: trazo }: Tono) {
  poligono(c, CARA_ALETA, base);
  dentroDe(c, CARA_ALETA, () => {
    curvasDeNivel(c, lado === 1 ? 3 : 8, lado === 1 ? [[309, 119, 10], [350, 114, 14], [397, 134, 13]] : [[312, 117, 12], [345, 131, 11], [381, 137, 13], [402, 141, 9]], trazo);
    // Nombre fantasma, enorme y recortado por el panel
    texto(c, lado, 'MOTORRAD', 354, 130.6, 17.5, 112, 0.215, null, trazo, 0.24);
  });
  linea(c, PLIEGUE_ALETA, NEGRO, 1.1);
  // Rebaje negro que rodea la luz de posición
  c.lineCap = 'round';
  linea(c, [[352.4, 120.6], [386.6, 130]], NEGRO, 6.8);
  c.lineCap = 'butt';
  arteLuz(c);
  texto(c, lado, 'MOTORRAD', 339.6, 131, 3.9, 30.6, 0.222, BLANCO, oscuro);
}

/** Óptica de la luz de posición: difusor claro con su guía LED. */
function arteLuz(c: Ctx) {
  c.save();
  c.translate(369.5, 125.3);
  c.rotate(0.268);
  c.fillStyle = degradado(c, [0, -1.8], [0, 1.8], '#8d949c', '#e4e8ec', '#7f868e');
  c.fillRect(-17.4, -1.45, 34.8, 2.9);
  c.fillStyle = '#ffffff';
  c.fillRect(-14.4, -0.42, 28.8, 0.8);
  c.fillStyle = '#9aa1a9';
  for (let x = -14.4; x < 14.4; x += 1.8) c.fillRect(x, -0.42, 0.12, 0.8);
  c.restore();
}

function arteCuna(c: Ctx, { base }: Tono) {
  const letra: Px[] = [[264, 152.4], [281.9, 140.5], [284, 139.4], [296.9, 131.4], [298.8, 131.6], [298.4, 142.2], [314.4, 134.6], [329, 138], [327.4, 139.8], [300, 146.2], [268.4, 153.6]];
  vinilo(c, letra, [[281.9, 140.5], [264, 152.4], [268.4, 153.6]], degradado(c, [268, 152], [320, 136], '#c6c9cb', '#dcdedf', '#cfd2d3'));
  const nube = (x: number, y: number) => Math.exp(-(((x - 286) / 12) ** 2)) * suave(y + (x - 282) * 0.62, 139.5, 145);
  escamas(c, 7, letra, (x, y) => 0.3 * nube(x, y), (x, y) => 0.3 * Math.exp(-(((x - 293) / 8) ** 2)) * suave(y + (x - 282) * 0.5, 141, 146));
  linea(c, [[299, 131.4], [298.5, 142.3], [314.4, 134.6], [329, 138], [327.4, 139.8]], BLANCO, 0.45);
  linea(c, [[281.4, 149.2], [284, 145.6], [284.6, 149.4]], BLANCO, 0.5);
  poligono(c, [[301.4, 131.9], [310.4, 133.8], [301, 138.4]], base);
  poligono(c, [[258, 155.7], [260.6, 153.9], [263, 154.1], [261.6, 155.4]], base);
}

function arteFlecha(c: Ctx, lado: Lado, { base }: Tono) {
  if (lado === 1) {
    // Tira clara que se asoma detrás de la visera, en tres trozos
    vinilo(c, [[322.4, 147.6], [339.6, 143.4], [337.4, 145.8], [326.4, 148]], [[322.4, 147.6], [337.4, 145.9], [339.6, 143.4], [350, 144.2]]);
    vinilo(c, [[346.4, 145.9], [350, 143.8], [368.2, 147.2], [365, 149.2]]);
    vinilo(c, [[367.4, 149.4], [370.8, 147.6], [373.6, 148.2], [373.4, 150.4]]);
    // Letra tapada en el fondo de la toma
    const letra: Px[] = [[334, 152], [338, 149.8], [353.6, 151.2], [352.8, 154.6], [345, 156.4]];
    poligono(c, letra, degradado(c, [334, 150], [350, 156], '#8f9193', '#b3b5b7'));
    escamas(c, 19, letra, () => 0.14, () => 0.24, 1.3);
    linea(c, [[336.6, 150.4], [342, 150.6], [343, 151.2], [353.6, 151.2], [353, 154.2]], BLANCO, 0.35);
    linea(c, [[353.6, 151.2], [364, 152]], BLANCO, 0.35);
    poligono(c, [[358, 154.2], [361.8, 152.4], [362.2, 153.8]], base);
    // Restos de letras entre la placa y la visera
    const a: Px[] = [[306, 152.8], [316.8, 150.4], [319, 150.8], [317.4, 153.9]];
    const b: Px[] = [[320.4, 154.6], [321.2, 152], [325, 152.2], [326.4, 154.2], [325, 155.4]];
    for (const [p, s] of [[a, 21], [b, 23]] as const) {
      vinilo(c, p);
      escamas(c, s, p, () => 0.16, () => 0.2, 1.1);
    }
  } else {
    vinilo(c, [[327.6, 145.6], [342, 142.4], [343.6, 144.8], [334.4, 146.6]]);
    vinilo(c, [[345.8, 142.8], [347.6, 142.8], [359, 146.2], [360, 148.8], [348.6, 145.8]]);
    vinilo(c, [[361.6, 147], [372, 148.6], [371.4, 151], [361.8, 149.4]]);
    const letra: Px[] = [[340, 149.6], [352, 150], [368, 152.4], [346, 156.8], [345, 156], [348.6, 151.4]];
    vinilo(c, letra, [[340, 149.6], [352, 150], [368, 152.4]]);
    escamas(c, 25, letra, () => 0.14, () => 0.1, 1.2);
    poligono(c, [[340.6, 150.4], [342.6, 151.4], [344.6, 156.4], [340.6, 153]], base);
    poligono(c, [[318, 153.6], [325, 152.4], [329, 154.2], [326, 155.2]], base);
    linea(c, [[320, 155.2], [329, 156], [338, 157.4]], '#b9bbbc', 0.8);
  }
}

function arteFranja(c: Ctx, lado: Lado, { base }: Tono) {
  if (lado === -1) {
    // Lado izquierdo: barra corta, astillas y una letra cortada; el resto queda negro
    poligono(c, [[265.6, 161], [283.4, 157.6], [282, 160.8], [271.4, 163]], base);
    poligono(c, [[276, 164], [279.4, 161.6], [282.6, 162], [281, 163.4]], base);
    vinilo(c, [[285, 158.6], [297.6, 156], [291.6, 159.2], [286.4, 160.4]], null);
    const letra: Px[] = [[301.6, 164], [309.6, 156], [328.6, 159.6], [316, 162.2], [302, 165.4]];
    vinilo(c, letra);
    escamas(c, 31, letra, (x) => 0.32 - (x - 301) * 0.009, () => 0.16, 1.4);
    return;
  }
  const barra: Px[] = [[260.6, 160], [271.9, 159.2], [276.4, 160], [277.4, 157.4], [279.2, 157.7], [279.9, 160.4], [290, 162], [291.4, 160.8], [295, 158.4], [296.6, 160.6], [299.4, 163], [304.6, 164.4], [292.6, 166.6], [280, 163.6], [266.4, 161.4]];
  poligono(c, barra, base);
  dentroDe(c, barra, () => descascarar(c, 29, [288, 158, 305, 167], NEGRO, (x, y) => 0.1 * suave(x, 289, 293) * suave(y, 160, 162), { escama: 1.3, estira: 2.4, res: RES }));
  vinilo(c, [[281.9, 158.8], [282.8, 157.4], [294, 156.6], [290.2, 160]]);
  const letra: Px[] = [[297.4, 156.8], [301, 156], [317.5, 158], [326.6, 160], [312, 163.2], [306, 162.4], [300, 160.6], [298, 158.6]];
  vinilo(c, letra, [[301, 156], [297.4, 156.8], [298, 158.6], [300, 160.6], [306, 162.4], [312, 163.2]]);
  escamas(c, 33, letra, () => 0.26, () => 0.2, 1.4);
}

// Contornos de la calcomanía del deflector derecho
const LLAMA: Px[] = [[370, 195.2], [381.9, 197.4], [390.2, 189.6], [387.5, 187.7], [388.1, 186.5], [386.6, 185.6], [385, 187.4], [383.8, 183.7], [384.4, 185.9], [383.4, 186.5], [380.6, 184.3], [381.9, 181.8], [380.3, 181.2], [381.6, 179.9], [380, 179.3], [375, 179.3], [372.5, 178.4], [374.4, 181.2], [375, 183.1], [373.1, 183.7], [373.1, 184.6], [376.9, 186.2], [379.4, 188.7], [380.6, 192.4], [380, 193.7], [376.9, 193.7], [374.4, 191.8], [371.9, 190.9], [372.5, 188.1], [370, 184.9], [370.6, 182.4], [368.1, 181.2], [365.6, 178.7], [368.8, 179], [368.1, 178.1], [365, 177.4], [363.2, 178.4], [365, 181.2], [368.1, 183.7], [365.6, 183.4], [362.5, 182.1], [363.8, 184], [367.5, 184.9], [366.9, 187.4], [368.1, 189.6], [365, 186.5], [361.9, 184.9], [361.1, 185.9], [362.5, 187.1], [365.6, 188.7], [368.1, 191.2], [369.7, 194.3]];
const LLAMITA: Px[] = [[363.4, 190.2], [368.1, 192.7], [369.2, 194.9], [365.6, 193.4]];
const GRIETA: Px[] = [[379.4, 184.9], [380.6, 185.6], [381.2, 188.7], [383.4, 190.9], [384.4, 192.7], [382.5, 190.9], [380.3, 188.7]];
const MANCHA: Px[] = [[360, 163.1], [360.6, 160.6], [363.8, 157.9], [374.7, 155], [380.3, 160.6], [380.6, 161.6], [380, 164.4], [378.1, 164.1], [373.8, 161.6], [369.7, 160.3], [368.1, 159.1], [366.8, 159.2], [368.1, 160.3], [369.7, 161.6], [370.9, 163.4], [371.9, 165.6], [374.4, 166.9], [375, 168.8], [376.2, 170.6], [375.9, 173.1], [375, 175.3], [371.9, 174.7], [368.8, 173.1], [366.2, 173.8], [363.1, 173.1], [361.2, 170.6], [362.5, 168.8], [360, 166.9], [361.9, 165.6]];
const SOMBRA: Px[] = [[371.4, 163.6], [375.9, 164.7], [375, 166.2], [376.9, 169.4], [380.6, 172.5], [380.6, 176.2], [382.5, 178.1], [381.2, 178.8], [379.4, 176.6], [376.2, 176.2], [370.4, 175], [370.2, 177.5], [372.4, 180.6], [370, 180], [366, 175.4], [361.9, 173.1], [360.6, 170], [366, 168]];
const RASTRO: Px[] = [[341.9, 166.1], [345.6, 164], [348.1, 163], [350, 164], [356.2, 165], [361.9, 166.9], [363.1, 169.4], [361.2, 173.8], [358.8, 173.1], [355.6, 171.6], [352.5, 169.7], [345.6, 167.8]];

function deflectorDerecho(c: Ctx, { base }: Tono) {
  const quebrar = (p: Px[], semilla: number, amplitud: number) => borroso(p, semilla, amplitud);
  organico(c, quebrar(SOMBRA, 51, 0.5), '#7c7a77');
  const rastro = quebrar(RASTRO, 52, 0.5);
  organico(c, rastro, '#8f8d8a');
  escamas(c, 53, rastro, () => 0.2, () => 0, 1.3);
  organico(c, quebrar([[356.2, 165], [361.9, 165.9], [361.9, 168.1], [360, 166.9], [356.6, 166.2]], 54, 0.3), PLATA);
  organico(c, quebrar([[351.8, 167.4], [354, 167.2], [356.4, 171.4], [354.6, 171.2]], 55, 0.3), '#bfc0bf');
  const mancha = quebrar(MANCHA, 56, 0.28);
  poligono(c, mancha, PLATA);
  escamas(c, 57, mancha, (x, y) => 0.13 * suave(y, 163, 168) * (1 - suave(x, 374, 378)), () => 0.08, 1.2);
  linea(c, [[360.1, 163], [360.6, 160.6], [363.8, 157.9], [374.7, 155]], BLANCO, 0.4);
  linea(c, [[380.5, 161.8], [379.8, 164.4], [377.6, 163.7]], BLANCO, 0.45);
  linea(c, borroso([[363, 173.4], [366.2, 174.2], [368.8, 173.8]], 58, 0.2), BLANCO, 0.4);
  poligono(c, [[352.2, 162.4], [353.4, 160.9], [358, 159.8], [357.6, 162.8], [355.6, 162.6]], base);
  for (const [p, s] of [[LLAMA, 61], [LLAMITA, 62]] as const) organico(c, quebrar(p, s, 0.34), base);
  organico(c, quebrar(GRIETA, 63, 0.2), NEGRO);
  poligono(c, [[363.1, 176.2], [365, 178.1], [364.2, 179.7], [367.5, 181.9], [365, 180.9], [363.8, 179.4]], '#a9a9a7');
  // Cara delantera: gancho claro y cuña baja
  vinilo(c, [[377, 153.4], [406.6, 148.4], [404, 151.8], [390, 151.4], [385.6, 153], [382.6, 155.6], [385.2, 156], [384.4, 157.8], [381.6, 157.2]]);
  vinilo(c, [[389.8, 165.4], [400, 166.6], [400.6, 176.6]]);
}

function deflectorIzquierdo(c: Ctx, { base }: Tono) {
  // Cara delantera clara con una V negra, salpicada hacia abajo
  const cara: Px[] = [[376.4, 154.6], [383.6, 152.8], [394.4, 158.4], [396.8, 151], [408.4, 148.2], [402, 158.8], [401, 168], [401.8, 178.6], [388.6, 164.6]];
  poligono(c, cara, '#c3c1bd');
  escamas(c, 71, cara, (x, y) => 0.4 * suave(y - (x - 390) * 0.1, 156.5, 161), () => 0.1, 1.5);
  linea(c, [[376.4, 154.6], [383.6, 152.8], [394.4, 158.4], [396.8, 151], [408.4, 148.2]], BLANCO, 0.4);
  const fondo: Px[] = [[343, 164.6], [357, 159.4], [371, 156.6], [385, 167.6], [394.4, 178.2], [389, 179.8], [367, 178], [363.4, 175.6], [362.6, 172.6]];
  poligono(c, fondo, '#7d7a75');
  escamas(c, 73, fondo, (x) => 0.36 + 0.4 * (1 - suave(x, 356, 368)), () => 0.12, 1.5);
  linea(c, [[362.8, 174], [364.2, 177.4], [367, 178.2], [389, 180], [393.6, 178.4]], BLANCO, 0.45);
  linea(c, [[370.6, 164.4], [373, 169], [376.4, 169.6]], BLANCO, 0.45);
  linea(c, [[372.6, 161.6], [375.4, 166.6]], BLANCO, 0.45);
  const roja = borroso([[360.6, 180.8], [365, 179], [372, 181], [383, 182.4], [391, 181.6], [396, 178.6], [402.6, 181.6], [382.4, 197.6], [366, 194.6], [362, 185.4]], 74, 0.2);
  poligono(c, roja, base);
  dentroDe(c, roja, () => descascarar(c, 75, [360, 178, 403, 198], NEGRO, (_, y) => 0.34 * (1 - suave(y, 181, 185)) + 0.02, { escama: 1.7, estira: 2.2, angulo: -0.15, res: RES }));
  poligono(c, borroso([[379, 188.8], [383, 187.6], [383.6, 186], [388.4, 186.2], [387, 188], [382.4, 189.6]], 76, 0.3), NEGRO);
}

/** Letras de trazo único sobre una celda de 1 × 1 (x a la derecha, y hacia abajo). */
const GLIFOS: Record<string, Px[][]> = {
  M: [[[0, 1], [0, 0], [0.16, 0], [0.5, 0.52], [0.84, 0], [1, 0], [1, 1]]],
  R: [[[0, 1], [0, 0], [0.86, 0], [1, 0.14], [1, 0.42], [0.86, 0.56], [0.28, 0.56]], [[0.58, 0.56], [1, 1]]],
  C: [[[1, 0], [0.14, 0], [0, 0.14], [0, 0.86], [0.14, 1], [1, 1]]],
  3: [[[0, 0], [0.86, 0], [1, 0.14], [1, 0.36], [0.86, 0.5], [0.3, 0.5]], [[0.86, 0.5], [1, 0.64], [1, 0.86], [0.86, 1], [0, 1]]],
  0: [[[0.14, 0], [0.86, 0], [1, 0.14], [1, 0.86], [0.86, 1], [0.14, 1], [0, 0.86], [0, 0.14], [0.14, 0]]],
};

/** Nombre del modelo en letra ancha tipo techno, plateada. */
function arteTapa(c: Ctx, lado: Lado) {
  c.save();
  c.translate(243.6, 158);
  c.rotate(0.35);
  c.scale(lado, 1);
  c.transform(1, 0, -0.18, 1, 0, 0);
  c.lineCap = 'butt';
  [...'MRC300'].forEach((letra, i) => GLIFOS[letra].forEach((g) => {
    linea(c, g.map(([x, y]): Px => [-12.2 + i * 4.2 + x * 3.3, (y - 0.5) * 2]), '#dfe3e6', 0.5);
  }));
  c.restore();
}

/** Jirones de la cola izquierda, calcados de la foto: [x0, y0, x1, y1, medio ancho]. */
const JIRONES = [
  [211.9, 157.7, 217.1, 166.8, 2.1], [203.2, 156, 208.7, 168.4, 2], [200.6, 160, 202.5, 164.7, 1.7], [217.5, 170.6, 217.1, 176.3, 1.4], [204.7, 166.8, 210.5, 176.6, 3.4],
  [188.5, 156.9, 196.3, 167.8, 2.7], [179.1, 147, 185, 152, 1.9], [175.4, 147.2, 178.4, 151.1, 1.4], [232.9, 175, 234.5, 176.2, 1.4],
];

/** Cercanía al jirón más próximo: 1 en su eje, 0 fuera de él. */
const jiron = (x: number, y: number) => Math.max(...JIRONES.map(([x0, y0, x1, y1, w]) => {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const t = THREE.MathUtils.clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1);
  return 1 - suave(Math.hypot(x - x0 - dx * t, y - y0 - dy * t), w * 0.5, w * 1.6);
}));

function arteCola(c: Ctx, lado: Lado, { base }: Tono) {
  const alta: Px[] = [[129.4, 125.2], [160, 132.2], [195, 142], [208, 151], [197, 147.6], [160, 137.4], [140, 131.6]];
  poligono(c, alta, NEGRO);
  poligono(c, [[161, 134.4], [180, 138.8], [195, 143.2], [205.4, 149], [194, 146], [180, 141.8]], base);
  poligono(c, [[166, 136.8], [180, 142], [194, 146.4], [202, 149.4], [194, 148.6], [180, 144.4]], '#eceef0');
  const baja: Px[] = [[152, 139.8], [190, 149.6], [203.6, 151.6], [217, 160.6], [239, 179], [211.6, 179], [201, 167.6], [188.6, 156]];
  poligono(c, baja, base);
  dentroDe(c, baja, () => {
    const rafaga = { estira: 3, angulo: 0.95, res: RES };
    if (lado === -1) {
      // Jirones grises y negros sobre el rojo; el negro se come el canto de arriba y la punta de atrás
      const canto = (x: number, y: number) => 0.8 * (1 - suave(y - (x - 152) * 0.258, 139.6, 143.4)) * (1 - suave(x, 194, 206)) + 0.7 * (1 - suave(x, 158, 176));
      descascarar(c, 67, [150, 138, 240, 181], GRIS, (x, y) => 0.05 + 0.45 * jiron(x, y), { escama: 1.6, ...rafaga, estira: 3.4 });
      descascarar(c, 68, [150, 138, 240, 181], NEGRO, (x, y) => Math.max(0.06 + 0.36 * jiron(x, y), canto(x, y)), { escama: 1.4, ...rafaga });
      return;
    }
    // Ráfagas diagonales negras y grises; hacia atrás el negro se come el color
    descascarar(c, 67, [150, 138, 240, 181], '#aeb0ad', (x) => 0.11 * suave(x, 184, 200) * (1 - suave(x, 220, 236)), { escama: 1.4, ...rafaga });
    descascarar(c, 68, [150, 138, 240, 181], NEGRO, (x, y) => 0.84 * (1 - suave(x, 160, 195)) + 0.26 * (1 - suave(x, 206, 224)) + 0.25 * suave(y - (x - 190) * 0.75, 158, 166) * (1 - suave(x, 205, 214)), { escama: 1.3, ...rafaga });
  });
}

function dibujar(c: Ctx, lado: Lado, color: THREE.Color) {
  const css = (k: THREE.Color) => `#${k.getHexString()}`;
  const tono: Tono = { base: css(color), oscuro: css(color.clone().multiplyScalar(0.3)), linea: css(color.clone().multiplyScalar(0.34)) };
  (lado === 1 ? deflectorDerecho : deflectorIzquierdo)(c, tono);
  arteCola(c, lado, tono);
  arteFranja(c, lado, tono);
  arteFlecha(c, lado, tono);
  arteCuna(c, tono);
  arteTapa(c, lado);
  arteAleta(c, lado, tono);
}

/** Laca brillante con las gráficas de ambos lados. */
export function materialGraficas(color: THREE.Color) {
  const mapa = lienzo(ANCHO * RES, ALTO * RES * 2, (c, w, h) => {
    c.fillStyle = NEGRO;
    c.fillRect(0, 0, w, h);
    ([1, -1] as const).forEach((lado, i) => {
      c.save();
      c.beginPath();
      c.rect(0, i * ALTO * RES, w, ALTO * RES);
      c.clip();
      c.scale(RES, RES);
      c.translate(-Z.x0, i * ALTO - Z.y0);
      dibujar(c, lado, color);
      c.restore();
    });
  });
  return new THREE.MeshPhysicalMaterial({
    color: mapa ? 0xffffff : color, map: mapa, roughness: 0.34, metalness: 0, specularIntensity: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.05,
  });
}

/** UV laterales sobre la mitad del lienzo que corresponde al lado; la cara interior queda negra. */
export function uvGraficas(geo: THREE.BufferGeometry, lado: Lado) {
  const y0 = lado === 1 ? Z.y0 : Z.y0 - ALTO;
  uvLateral(geo, { x0: Z.x0, x1: Z.x1, y0, y1: y0 + ALTO * 2 });
  const ext = geo.getAttribute('exterior');
  const uv = geo.getAttribute('uv');
  if (ext) for (let i = 0; i < uv.count; i++) if (!ext.getX(i)) uv.setXY(i, 0.999, 0.501);
  return geo;
}
