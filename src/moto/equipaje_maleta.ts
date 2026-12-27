/**
 * Maletas laterales rigidas de la MRC300. Se modela la derecha y la izquierda sale por espejo.
 * La tapa se define por dos contornos (borde y cara), el perfil del canto y la altura de la cara `zCara`.
 */
import * as THREE from 'three';
import { ESCALA, PX_CENTRO, PY_SUELO, ambosLados, cajaRedonda, loft, pieza, pt, uvCaja } from './base';
import type { Px } from './base';
import type { Materiales } from './materiales';
import { azar, lienzo } from './texturas';
import { chapa, desplazar, espejo, mezclar, muestrear, normales2D, piel, redondear, suave, unir } from './equipaje_util';
import type { Altura, Esquina } from './equipaje_util';

// ── Trazado (pixeles de la foto lateral)
const BORDE: Esquina[] = [[74.5, 186, 7], [77, 197.5, 6], [108, 209, 40], [176, 231, 20], [196, 226, 24], [209, 205, 24], [208, 170, 32], [195, 148, 32], [167, 131.5, 36], [138, 131, 44], [104, 141, 22], [91, 151, 9]];
const CARA: Esquina[] = [[80.5, 185.5, 5], [83, 194, 4], [111, 203.5, 36], [176, 223, 14], [191, 218.5, 18], [201.5, 203, 14], [198.5, 166, 26], [187, 149, 22], [160, 138, 30], [138, 136, 28], [110, 144.5, 18], [98.5, 153.5, 6]];
/** Placa plateada sin sus biseles: banda superior, frente y hoja que vuelve en punta hacia atras. */
const PLACA: Esquina[] = [[128.3, 140.5, 0.4], [137, 138.7, 14], [181.8, 151.2, 12], [190.8, 164, 32], [196.6, 199.8, 1], [184, 206.9, 5], [101.6, 173.6, 0.5], [108, 172, 0.5], [171.4, 184.2, 3], [170.8, 172, 0.5], [164.5, 165, 0.5], [157.2, 156.2, 0.5]];
/** Biseles que bajan de la placa al campo negro: [orilla del campo, orilla de la placa], con su esquina. */
const BISEL_SUP: [Px, Px][] = [[[128.3, 141], [128.5, 140.45]], [[160.4, 162.7], [162.3, 158.8]]];
const BISEL_INF: [Px, Px][] = [[[168.3, 171], [170.95, 171]], [[168.7, 181.4], [171.55, 184.35]], [[106.6, 169.9], [107.9, 172.15]], [[101.9, 173.2], [102, 173.6]]];
const INSIGNIA: Px = [163.8, 165];
const R_INSIGNIA = 9.1 * ESCALA;

// ── Profundidad (metros desde el plano de simetria)
const Z_FONDO = 0.234;
const Z_TAPA = 0.35;
const Z_CARA = 0.455;

const pliegue = (d: number, ancho: number) => ancho * Math.log1p(Math.exp(d / ancho));
/** Distancia con signo a la recta a-b (positiva hacia abajo si a esta a la izquierda). */
const bajoRecta = ([ax, ay]: Px, [bx, by]: Px) => {
  const l = Math.hypot(bx - ax, by - ay);
  return (px: number, py: number) => ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / l;
};
// Arista quebrada donde la cara se recoge hacia abajo: pie del reflector, hoja de la placa y punta delantera
const bajoArista = [bajoRecta([75, 186], [101.6, 172.6]), bajoRecta([101.6, 171.4], [171.4, 184.2]), bajoRecta([171.4, 184.2], [196.6, 199.8])];
const bajoHoja = bajoRecta([109, 172.2], [171.4, 184.2]);
const bajoBanda = bajoRecta([128.3, 140.5], [157.2, 156.2]);
const traPuntas = bajoRecta([102, 173.4], [128.3, 140.5]);

/** Cara de la tapa: plano central con quiebres marcados hacia los bordes. */
const zCara: Altura = (px, py) =>
  Z_CARA - ESCALA * (0.3 * pliegue(Math.min(...bajoArista.map((f) => f(px, py))), 1.5) + 0.15 * pliegue(px - 172, 2) + 0.16 * pliegue(110 - px, 3) + 0.16 * pliegue(148 - py, 3));

/** Campo negro hundido entre los dos brazos de la placa; muere en las puntas. */
const hundido: Altura = (px, py) =>
  0.0065 * suave(-bajoHoja(px, py), -1.4, -0.2) * suave(bajoBanda(px, py), -1.4, -0.2) * suave(traPuntas(px, py), -2, 11) * (1 - suave(px, 171.5, 172.7));
const zCampo: Altura = (px, py) => zCara(px, py) - hundido(px, py);

/** Perfil del canto, [avance hacia la cara, altura]: pared casi recta, hombro y chaflan ancho. */
const CANTO = new THREE.CatmullRomCurve3(
  [[0.02, 0], [0.05, 0.16], [0.09, 0.34], [0.15, 0.48], [0.28, 0.61], [0.48, 0.76], [0.7, 0.9], [0.86, 0.972], [1, 1]].map(([a, h]) => new THREE.Vector3(a, h, 0)),
);

// ── Materiales propios
function materialesMaleta(mat: Materiales) {
  const vetas = lienzo(256, 256, (ctx, w, h) => {
    const r = azar(71);
    ctx.fillStyle = '#a0a0a0';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const g = r() > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${g},${g},${g},${0.03 + r() * 0.07})`;
      ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  }, false);
  if (vetas) vetas.wrapS = vetas.wrapT = THREE.RepeatWrapping;

  const insignia = lienzo(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    // Logo partido: mitad de arriba roja y mitad de abajo azul, con filete claro
    const tinta = ctx.createLinearGradient(0, -48, 0, 48);
    for (const [p, color] of [[0, '#e3303a'], [0.5, '#d2202c'], [0.5, '#2447b8'], [1, '#2c55d0']] as const) tinta.addColorStop(p, color);
    ctx.save();
    ctx.scale(1.42, 1);
    ctx.font = 'italic 900 138px Arial, sans-serif';
    ctx.strokeStyle = '#b9c2e6';
    ctx.lineWidth = 7;
    ctx.strokeText('MRC', 0, 6);
    ctx.fillStyle = tinta;
    ctx.fillText('MRC', 0, 6);
    ctx.restore();
    ctx.font = '900 42px Arial, sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#12141d';
    ctx.strokeText('MOTORRAD RACING', 0, 2, 440);
    ctx.fillStyle = '#f4f6fa';
    ctx.fillText('MOTORRAD RACING', 0, 2, 440);
  });

  // Nervios horizontales de la lente: una repeticion por nervio
  const nervio = lienzo(16, 64, (ctx, w, h) => {
    const t = ctx.createLinearGradient(0, 0, 0, h);
    for (const [p, c] of [[0, '#5a5a5a'], [0.2, '#b0b0b0'], [0.45, '#ffffff'], [0.75, '#c0c0c0'], [1, '#5a5a5a']] as const) t.addColorStop(p, c);
    ctx.fillStyle = t;
    ctx.fillRect(0, 0, w, h);
  });
  if (nervio) nervio.wrapS = nervio.wrapT = THREE.RepeatWrapping;
  const lente = mat.luzRoja.clone();
  lente.color.set(nervio ? 0xe01a24 : 0xc90f16);
  lente.map = lente.emissiveMap = nervio;
  lente.emissive.set(0x5a040a);
  lente.roughness = 0.16;
  return {
    plata: new THREE.MeshStandardMaterial({ color: 0xdcdee1, roughness: 0.27, metalness: 0.55, roughnessMap: vetas }),
    aro: new THREE.MeshStandardMaterial({ color: 0xe4e6ea, roughness: 0.2, metalness: 0.88 }),
    lente,
    insignia: new THREE.MeshPhysicalMaterial({ color: insignia ? 0xffffff : 0x08090b, map: insignia, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }),
  };
}

// ── Carcasa
/** Hueco para los dedos bajo la manilla: baja el lomo de todas las capas (pixeles). */
const bajarLomo = (px: number, py: number, z: number) => {
  const alto = z < 0.313 ? 6 * suave(z, 0.264, 0.274) : 6 + 4 * suave(z, 0.352, 0.36) - 10 * suave(z, 0.416, 0.429);
  return alto * suave(px, 130, 136.5) * (1 - suave(px, 175, 182)) * (1 - suave(py, 143, 152));
};

function crearTapa(hueco: Px[]) {
  const [borde, cara] = muestrear([BORDE, CARA], 3, 4);
  const FILAS = 16;
  const canto = piel(Array.from({ length: FILAS + 1 }, (_, i) => {
    // La ultima fila son los puntos exactos de la cara, para que no quede ni una rendija
    if (i === FILAS) return cara.map(([x, y]) => pt(x, y, zCampo(x, y)));
    const { x: avance, y: sube } = CANTO.getPoint(i / FILAS);
    return mezclar(borde, cara, avance).map(([x, y]) => {
      const z = Z_TAPA + (zCara(x, y) - Z_TAPA) * sube;
      return pt(x, y + bajarLomo(x, y, z), z);
    });
  }));
  // La ultima fila toma la normal exacta de la cara: el canto y la cara se ven como una sola pieza
  const normal = canto.getAttribute('normal');
  cara.forEach(([x, y], j) => {
    const e = 0.4;
    const n = new THREE.Vector3(-(zCara(x + e, y) - zCara(x - e, y)), zCara(x, y + e) - zCara(x, y - e), 2 * e * ESCALA).normalize();
    normal.setXYZ(FILAS * cara.length + j, n.x, n.y, n.z);
  });
  const frente = chapa(cara, { altura: zCampo, borde: 0, grosor: 0.012, agujeros: [hueco], malla: 7 });
  return unir(uvCaja(canto, 0.1), uvPlano(frente, 0.1));
}

/** Capas del costado, de adentro hacia afuera: [z, avance]. Avance negativo = sobresale del borde. */
function crearCarcasa(hueco: Px[]) {
  const [borde, cara] = muestrear([BORDE, CARA], 6, 4);
  const capa = (filas: Px[]) => uvCaja(loft(filas.map(([z, k]) =>
    mezclar(borde, cara, k).map(([x, y]) => pt(x, y + bajarLomo(x, y, z), z))), 0.7), 0.1);
  return {
    cuerpo: capa([
      [Z_FONDO, 1.1], [Z_FONDO + 0.002, 0.8], [Z_FONDO + 0.007, 0.5], [Z_FONDO + 0.016, 0.28], [0.268, 0.14],
      [0.29, 0.05], [0.2945, 0.06], [0.297, 0.13], [0.299, 0.36], [0.316, 0.36],
    ]),
    // Banda gruesa del cierre: es la misma pieza que arriba se vuelve manilla
    labio: capa([
      [0.309, 0.4], [0.309, 0.12], [0.3105, 0.03], [0.3135, -0.03], [0.336, -0.075], [0.3405, -0.085], [0.3425, -0.14], [0.346, -0.14], [0.3475, -0.1], [0.3478, 0.4],
    ]),
    junta: capa([[0.34, 0.3], [0.34, 0.1], [0.352, 0.1], [0.352, 0.3]]),
    tapa: crearTapa(hueco),
  };
}

/** Superficie abierta entre dos orillas, con la cara visible hacia +Z. */
function franja(a: THREE.Vector3[], b: THREE.Vector3[]) {
  const n = a.length;
  const geo = new THREE.BufferGeometry().setFromPoints([...a, ...b]);
  const indices: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    for (const [p, q, r] of [[i, i + 1, n + i + 1], [i, n + i + 1, n + i]]) {
      const [P, Q, R] = [p, q, r].map((k) => (k < n ? a[k] : b[k - n]));
      const alDerecho = Q.clone().sub(P).cross(R.clone().sub(P)).z >= 0;
      indices.push(...(alDerecho ? [p, q, r] : [p, r, q]));
    }
  }
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Bisel de la placa: cada vertice es [orilla del campo, orilla de la placa]; las esquinas van redondeadas. */
function bisel(tramo: [Px, Px][], alto: number) {
  const orilla = (k: 0 | 1, r: number) => {
    const p = tramo.map((v) => new THREE.Vector2(...v[k]));
    const puntos: THREE.Vector2[] = [];
    p.forEach((v, i) => {
      if (i === 0 || i === p.length - 1) { puntos.push(v); return; }
      const [ini, fin] = [p[i - 1], p[i + 1]].map((q) => v.clone().add(q.clone().sub(v).setLength(Math.min(r, q.distanceTo(v) * 0.45))));
      puntos.push(...new THREE.QuadraticBezierCurve(ini, v, fin).getPoints(5));
    });
    return puntos.flatMap((v, i) => (i ? [1, 2, 3, 4].map((t) => puntos[i - 1].clone().lerp(v, t / 4)) : [v]));
  };
  return franja(
    orilla(0, 1.4).map(({ x, y }) => pt(x, y, zCampo(x, y) - 0.001)),
    orilla(1, 3.4).map(({ x, y }) => pt(x, y, zCara(x, y) + alto)),
  );
}

// ── Reflector: parche sobre la pared trasera que dobla hacia el chaflan
function crearReflector(margen: number, alto: number, canto: number) {
  const mezcla = ([a, b]: Px, [c, d]: Px, t: number): Px => [a + (c - a) * t, b + (d - b) * t];
  const punto = (s: number, t: number) => {
    const { x: avance, y: sube } = CANTO.getPoint(t);
    const lado = (c: Esquina[]) => mezcla([c[11][0], c[11][1]], [c[0][0], c[0][1]], s);
    const [x, y] = mezcla(lado(BORDE), lado(CARA), avance);
    return pt(x, y, Z_TAPA + (zCara(x, y) - Z_TAPA) * sube);
  };
  const [s0, s1, t0, t1] = [0.11 - margen, 0.93 + margen, 0.2 - margen * 0.8, 0.9 + margen * 0.6];
  const [NS, NT] = [14, 12];
  const e = 0.004;
  /** Reparto con una fila pegada a cada orilla, que forma el canto redondeado. */
  const reparto = (i: number, n: number, a: number, b: number, c: number) =>
    i === 0 ? a : i === n ? b : i === 1 ? a + c : i === n - 1 ? b - c : a + c + ((b - a - 2 * c) * (i - 1)) / (n - 2);
  const pos: THREE.Vector3[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NT; j++) {
    const [s, t] = [reparto(i, NS, s0, s1, canto), reparto(j, NT, t0, t1, canto * 1.6)];
    const n = punto(s + e, t).sub(punto(s - e, t)).cross(punto(s, t + e).sub(punto(s, t - e))).normalize();
    if (n.x > 0) n.negate();
    const orilla = i === 0 || j === 0 || i === NS || j === NT;
    const p = punto(s, t).addScaledVector(n, orilla ? -0.0025 : alto);
    pos.push(p);
    uv.push(p.z / 0.02, p.y / 0.0036);
  }
  const indices: number[] = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) {
    const [a, b, c, d] = [i, i, i + 1, i + 1].map((f, k) => f * (NT + 1) + j + (k === 1 || k === 2 ? 1 : 0));
    indices.push(a, c, b, a, d, c);
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pos);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  if (geo.getAttribute('normal').getX((NS / 2) * (NT + 1) + 3) > 0) {
    for (let i = 0; i < indices.length; i += 3) [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
    geo.setIndex(indices);
    geo.computeVertexNormals();
  }
  return geo;
}

// ── Herrajes del borde
/** Marco local en el borde: X tangente, Y hacia afuera, Z lateral; origen a la altura `z`. */
function marcoBorde(px: number, py: number, z: number) {
  const [borde] = muestrear([BORDE], 1.5, 8);
  const n = normales2D(borde);
  let i = 0;
  borde.forEach(([x, y], j) => { if (Math.hypot(x - px, y - py) < Math.hypot(borde[i][0] - px, borde[i][1] - py)) i = j; });
  const afuera = new THREE.Vector3(n[i][0], -n[i][1], 0).normalize();
  const eje = new THREE.Vector3(0, 0, 1);
  return new THREE.Matrix4().makeBasis(afuera.clone().cross(eje), afuera, eje).setPosition(pt(borde[i][0], borde[i][1], z));
}

const cilindroX = (r: number, largo: number, caras = 10) => new THREE.CylinderGeometry(r, r, largo, caras).rotateZ(Math.PI / 2);

/** Broche delantero: bloque negro que muerde la tapa y brazo que baja hasta la carcasa interior. */
function crearBroche() {
  const m = marcoBorde(208.5, 187, 0.338);
  return unir(
    cajaRedonda(0.042, 0.017, 0.028, 0.004, 2).translate(0, 0.005, 0.008),
    cajaRedonda(0.027, 0.012, 0.052, 0.004, 2).rotateX(-0.1).rotateY(0.3).translate(-0.005, 0.0045, -0.025),
    cajaRedonda(0.034, 0.008, 0.012, 0.003, 2).translate(-0.012, 0.002, -0.05),
  ).applyMatrix4(m);
}

function bisagra(px: number, py: number) {
  const nudillos = [-2, -1, 0, 1, 2].map((i) => cilindroX(i % 2 ? 0.0062 : 0.0068, 0.0092, 8).translate(i * 0.0095, 0.0085, 0));
  return unir(cajaRedonda(0.046, 0.006, 0.05, 0.0025, 1).translate(0, 0.003, 0), ...nudillos).applyMatrix4(marcoBorde(px, py, 0.333));
}

/** Manilla: cinta ancha que nace de la banda del cierre, pasa sobre el lomo y termina atras en una pestana. */
function crearManilla() {
  const [borde] = muestrear([BORDE], 2.4, 8);
  const n = normales2D(borde);
  const lomo = borde.map((p, i) => ({ p, n: n[i] })).filter(({ p: [x, y] }) => y < 156 && x > 95 && x < 201).sort((a, b) => a.p[0] - b.p[0]);
  const anillos = lomo.map(({ p: [x, y], n: [nx, ny] }, i) => {
    const atras = 1 - suave(x, 110, 114);
    const delante = suave(x, 184, 199);
    // Ancho en Z: pestana atras, cinta al medio y se funde con la banda del cierre adelante
    const z0 = 0.306 - 0.018 * atras + 0.007 * delante;
    const z1 = 0.361 + 0.012 * atras - 0.0155 * delante;
    const fin = i === 0 || i === lomo.length - 1 ? 0.55 : 1;
    const arco = 0.005 * suave(x, 122, 140) * (1 - suave(x, 164, 188));
    const alto = (0.0076 + 0.0025 * atras - 0.0039 * delante) * fin + arco;
    const bajo = -0.003 - 0.004 * delante + arco;
    const r = 0.0036 * fin;
    const seccion: Px[] = [[z0, bajo], [z0, alto - r], [z0 + r * 0.3, alto - r * 0.3], [z0 + r, alto], [(z0 + z1) / 2, alto + 0.0012 * fin], [z1 - r, alto], [z1 - r * 0.3, alto - r * 0.3], [z1, alto - r], [z1, bajo], [(z0 + z1) / 2, bajo]];
    return seccion.map(([z, d]) => pt(x + (nx * d) / ESCALA, y + (ny * d) / ESCALA, z));
  });
  return uvCaja(loft(anillos, 0.7), 0.1);
}

function crearInsignia() {
  const [px, py] = INSIGNIA;
  const r = R_INSIGNIA;
  const perfil = [[r * 0.76, -0.014], [r, -0.014], [r, 0.0025], [r * 0.985, 0.0045], [r * 0.95, 0.0058], [r * 0.89, 0.0062], [r * 0.83, 0.0055], [r * 0.79, 0.0036], [r * 0.76, 0.0018]];
  const aro = new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 40).rotateX(Math.PI / 2);
  const disco = new THREE.SphereGeometry(1, 36, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(r * 0.775, 0.0014, r * 0.775).rotateX(Math.PI / 2).translate(0, 0, 0.0034);
  // El logo sigue la hoja de la placa: baja hacia adelante. Se gira en la UV para que el espejo lo invierta bien
  const [c, s] = [Math.cos(0.22), Math.sin(0.22)];
  const pos = disco.getAttribute('position');
  const uv = disco.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    const [x, y] = [pos.getX(i) / (1.56 * r), pos.getY(i) / (1.56 * r)];
    uv.setXY(i, 0.5 + x * c - y * s, 0.5 + x * s + y * c);
  }
  const lugar = pt(px, py, zCara(px, py) + 0.0005);
  return [aro, disco].map((g) => g.translate(lugar.x, lugar.y, lugar.z));
}

/** UV en metros sobre la vista lateral. */
function uvPlano(geo: THREE.BufferGeometry, metros: number) {
  const pos = geo.getAttribute('position');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) uv.set([(pos.getX(i) + PX_CENTRO * ESCALA) / metros, (pos.getY(i) - PY_SUELO * ESCALA) / metros], i * 2);
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * La maleta se traza sobre la foto de catalogo, donde se ve agrandada por estar 45 cm mas cerca de la camara que el
 * eje de la moto. Al calzarla con las fotos del dueno mide un 85 % y queda mas adelante.
 */
const K = 0.85;
const CALCE = new THREE.Matrix4().makeScale(K, K, K).setPosition(0.022, 0.667 * (1 - K) + 0.022, Z_FONDO * (1 - K) + 0.002);

export function crearMaletas(g: THREE.Group, mat: Materiales, plastico: THREE.Material) {
  const propios = materialesMaleta(mat);
  const placa = redondear(PLACA, 9, 6);
  const [relieve, borde] = [0.0026, 0.0012];
  const carcasa = crearCarcasa(desplazar(placa, 0.3));
  const [aro, disco] = crearInsignia();
  const plateado = unir(
    chapa(placa, { altura: zCara, relieve, grosor: 0.01, borde, malla: 4.6 }),
    bisel(BISEL_SUP, relieve - borde),
    bisel(BISEL_INF, relieve - borde),
  );

  const partes: [nombre: string, geo: THREE.BufferGeometry, m: THREE.Material, texto?: boolean][] = [
    ['maleta_cuerpo', unir(carcasa.cuerpo, carcasa.labio, carcasa.tapa, crearManilla()), plastico],
    ['maleta_junta', carcasa.junta, mat.goma],
    ['maleta_fondo_inserto', chapa(desplazar(placa, 1), { altura: zCara, relieve: -0.0085, grosor: 0.002, borde: 0, malla: 40 }), mat.cable],
    ['maleta_inserto', uvPlano(plateado, 0.08), propios.plata],
    ['maleta_insignia_aro', aro, propios.aro],
    ['maleta_insignia', disco, propios.insignia, true],
    ['maleta_reflector_marco', crearReflector(0.02, 0.0006, 0.012), mat.negroBrillo],
    ['maleta_reflector', crearReflector(0, 0.002, 0.012), propios.lente],
    ['maleta_herrajes', unir(crearBroche(), bisagra(126, 215), bisagra(166, 228)), mat.negroMate],
  ];
  for (const [, geo] of partes) geo.applyMatrix4(CALCE);
  ambosLados((s) => {
    for (const [nombre, geo, m, texto] of partes) pieza(g, nombre, s > 0 ? geo : espejo(geo, texto), m);
  });
}

/** Puntos de anclaje de la maleta en el aro lateral (pixeles). */
export const ANCLAJES: Px[] = [[137, 180.5], [181, 162], [164, 197]];
