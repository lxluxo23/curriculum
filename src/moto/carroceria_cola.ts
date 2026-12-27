/** Cola: colín, luz roja hexagonal, guardabarros con lengua portapatente, reflectantes e intermitentes. */
import * as THREE from 'three';
import { ESCALA, ambosLados, barra, cajaRedonda, loft, loftSuave, pernos, pieza, pt, tubo, uvCaja } from './base';
import type { Perno, Px } from './base';
import { paraLado, rejilla, tabla } from './carroceria_piel';
import { unir } from './chasis_util';
import type { Materiales } from './materiales';
import { lienzo, materialRombos } from './texturas';

/** Superelipse unitaria: rectángulo de esquinas muy redondas. */
const superelipse = (a: number, n: number): Px => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [Math.sign(c) * Math.abs(c) ** (2 / n), Math.sign(s) * Math.abs(s) ** (2 / n)];
};

/** Colín esculpido; termina en un plano inclinado donde calza la luz. */
function crearColin(g: THREE.Object3D, mat: Materiales) {
  // [px arriba, py arriba, px abajo, py abajo, semiancho]
  const est = tabla([[152, 121, 154, 138, 0.104], [143, 118.6, 146, 137.4, 0.111], [130, 116.6, 134, 136, 0.111], [119, 115, 126, 134.4, 0.107], [111, 115, 119.6, 134.8, 0.101], [106.6, 115.8, 116.4, 135.2, 0.0985]]);
  // Media sección: [z relativo, altura relativa]; el quiebre a 0.42 marca la línea lateral
  const perfil: Px[] = [[0, -0.02], [0.3, 0], [0.55, 0.03], [0.76, 0.1], [0.9, 0.2], [0.98, 0.34], [1, 0.42], [0.965, 0.5], [0.9, 0.68], [0.8, 0.86], [0.66, 0.97], [0.45, 1], [0.2, 1], [0, 1]];
  const m = perfil.length - 1;
  const nu = 26;
  // Marco de la luz: el extremo se cierra hacia el lente [escala, cuánto sale en px]
  const marco: Px[] = [[0.985, 0.4], [0.955, 0.8], [0.9, 1], [0.7, 1], [0.45, 1]];
  const cuerpo = rejilla(nu + marco.length, m * 2, (i, j) => {
    const u = Math.min(1, i / nu);
    const [xa, ya, xb, yb, w] = est(u);
    const [f, sale] = i > nu ? marco[i - nu - 1] : [1, 0];
    const s = j <= m ? 1 : -1;
    const [z, y] = perfil[j <= m ? j : 2 * m - j];
    const [kz, ky] = [z * f, 0.5 + (y - 0.5) * f];
    // El extremo se curva hacia adelante en los costados, como el lente
    const curva = u ** 3 * 3.6 * kz * kz;
    // El borde alto cae hacia los lados siguiendo el techo del lente
    const techo = u ** 8 * 3.4 * kz * (1 - ky);
    return pt(xa + (xb - xa) * ky + curva - sale, ya + (yb - ya) * ky + sale * 0.5 + techo, s * w * kz);
  });
  pieza(g, 'cola', cuerpo, mat.negroMate);
}

// ───────────────────────────────────────────────────────────── Luz trasera ──

const [ANCHO_LUZ, ALTO_LUZ] = [0.132, 0.07];

/** Lente rojo profundo: arriba liso y oscuro, abajo una fila de celdas LED apagadas. */
function materialLuz() {
  const mapa = lienzo(1024, 544, (c, w, h) => {
    const fondo = c.createLinearGradient(0, 0, 0, h);
    [[0, '#a3121a'], [0.22, '#7c070d'], [0.5, '#5e0409'], [0.54, '#8e0a10'], [1, '#a80c13']].forEach(([p, q]) => fondo.addColorStop(p as number, q as string));
    c.fillStyle = fondo;
    c.fillRect(0, 0, w, h);
    // Fila de celdas: estrías finas y una columna encendida por LED
    const [y0, y1] = [h * 0.56, h * 0.93];
    for (let i = 0; i < 7; i++) {
      const x = w * (0.07 + i * 0.1245);
      c.fillStyle = '#7d060c';
      c.fillRect(x, y0, w * 0.113, y1 - y0);
      const d = c.createLinearGradient(x, 0, x + w * 0.113, 0);
      d.addColorStop(0.2, 'rgba(255,60,45,0)');
      d.addColorStop(0.5, 'rgba(255,75,58,.85)');
      d.addColorStop(0.8, 'rgba(255,60,45,0)');
      c.fillStyle = d;
      c.fillRect(x, y0, w * 0.113, y1 - y0);
    }
    c.fillStyle = 'rgba(70,0,4,.5)';
    for (let y = y0; y < y1; y += 15) c.fillRect(0, y, w, 5);
    c.fillStyle = 'rgba(255,95,80,.6)';
    c.fillRect(0, h * 0.53, w, 5);
  });
  return new THREE.MeshPhysicalMaterial({
    color: mapa ? 0xffffff : 0xb00a12, map: mapa, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: mapa ? 0.16 : 0, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03,
  });
}

function crearLuz(g: THREE.Object3D, mat: Materiales) {
  // Marco local: +Y sube por el plano inclinado del colín, +X mira hacia atrás
  const [arriba, abajo] = [pt(106.6, 116), pt(116.4, 135.2)];
  const luz = new THREE.Group();
  luz.name = 'luz_trasera_led';
  luz.position.copy(arriba).lerp(abajo, 0.41);
  const y = arriba.clone().sub(abajo).normalize();
  const x = new THREE.Vector3(-y.y, y.x, 0);
  luz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)));
  luz.position.addScaledVector(x, 0.007);
  g.add(luz);
  // Hexágono: vértice alto centrado, lados que caen abriéndose y base casi recta [z, y] en mm
  const media: Px[] = [[0, 34], [9, 32.5], [44, 21.5], [51, 18], [54.5, 12], [62, -18], [62.5, -24], [57, -28.5], [30, -31.5], [0, -32]];
  const vuelta = [...media, ...media.slice(1, -1).reverse().map(([z, v]): Px => [-z, v])].map(([z, v]) => new THREE.Vector3(z / 1000, v / 1000, 0));
  const N = 72;
  const borde = new THREE.CatmullRomCurve3(vuelta, true, 'catmullrom', 0.35).getPoints(N).slice(0, N);
  const cuerpo = (nombre: string, anillos: [k: number, sale: number][], m: THREE.Material) => {
    // k > 0 encoge en proporción; k < 0 crece esa cantidad de mm hacia afuera
    const punto = (j: number, k: number) => {
      const q = borde[j % N];
      const f = k > 0 ? new THREE.Vector2(k, k) : new THREE.Vector2(1 - k / 62, 1 - k / 33);
      return { z: q.x * f.x, v: q.y * f.y };
    };
    return pieza(luz, nombre, rejilla(anillos.length - 1, N, (i, j) => {
      const { z, v } = punto(j, anillos[i][0]);
      return new THREE.Vector3(anillos[i][1] / 1000 - 2.05 * z * z, v, z);
    }, undefined, (i, j) => { const { z, v } = punto(j, anillos[i][0]); return [0.5 + z / ANCHO_LUZ, 0.5 + v / ALTO_LUZ]; }), m);
  };
  cuerpo('luz_bisel', [[0.97, -20], [-2.4, -16], [-2.6, 1], [-1.6, 3.4], [-0.2, 3.2], [0.985, 0]], mat.negroBrillo);
  cuerpo('luz_trasera', [[0.95, -4], [0.985, 1.6], [0.975, 4.6], [0.93, 7.6], [0.8, 11], [0.55, 13.6], [0.28, 14.6], [0.04, 14.8]], materialLuz());
}

// ───────────────────────────────────────── Guardabarros y portapatente ──

/** Eje del portapatente en la foto: cara exterior [px, py], fondo hacia la rueda y semiancho en metros. */
const LENGUA: [px: number, py: number, fondo: number, ancho: number][] = [
  [117.5, 126, 0.06, 0.084], [112, 133.5, 0.068, 0.083], [104.6, 142.6, 0.064, 0.077], [97.4, 152.4, 0.05, 0.067], [92, 162, 0.036, 0.06], [87.6, 171.5, 0.028, 0.0575], [83.4, 181, 0.022, 0.056], [79.4, 191, 0.017, 0.049], [76.9, 197.6, 0.012, 0.0435], [75.7, 201, 0.009, 0.0335], [74.7, 204.2, 0.006, 0.0195], [74.1, 206.2, 0.005, 0.0085],
];

/** Quiebre de la cara de la lengua por estación: [posición relativa al semiancho, alto del hombro en metros]. */
const QUIEBRE: Px[] = [[0.68, 0.002], [0.67, 0.005], [0.65, 0.007], [0.52, 0.007], [0.42, 0.005], [0.4, 0.003], [0.4, 0.0025], [0.4, 0.0025], [0.4, 0.0022], [0.4, 0.002], [0.4, 0.001], [0.4, 0]];

const ladoLengua = (i: number) => {
  const [a, b] = [LENGUA[Math.max(0, i - 1)], LENGUA[Math.min(LENGUA.length - 1, i + 1)]];
  const t = pt(b[0], b[1]).sub(pt(a[0], a[1])).normalize();
  return { t, n: new THREE.Vector3(t.y, -t.x, 0) }; // n: hacia atrás y arriba
};

/** Guardabarros interior sobre la rueda y lengua larga con costados reforzados que baja detrás. */
function crearGuardabarros(g: THREE.Object3D, mat: Materiales) {
  const est = tabla([[224, 174, 0.066], [208, 164.4, 0.072], [186, 153.4, 0.075], [162, 145.4, 0.075], [142, 141.6, 0.075], [126, 140.6, 0.074], [114, 143.6, 0.072], [106, 149, 0.068]]);
  const [nu, n] = [30, 25];
  const geo = rejilla(nu, n * 2, (i, j) => {
    const u = i / nu;
    const [px, py, w] = est(u);
    const [ax, ay] = est(Math.max(0, u - 0.01));
    const [bx, by] = est(Math.min(1, u + 0.01));
    const l = Math.hypot(bx - ax, by - ay);
    const [nx, ny] = [-(by - ay) / l, (bx - ax) / l];
    const fuera = j < n;
    const t = fuera ? (j / (n - 1)) * 2 - 1 : 1 - ((j - n) / (n - 1)) * 2;
    const borde = Math.abs(t) ** 5 * 0.02;
    const nervios = fuera ? 0.0022 * (THREE.MathUtils.smoothstep(Math.abs(t), 0.5, 0.56) - THREE.MathUtils.smoothstep(Math.abs(t), 0.66, 0.72)) : 0;
    const h = (0.006 * (1 - t * t) - borde + nervios - (fuera ? 0 : 0.0034)) / ESCALA;
    return pt(px + nx * h, py + ny * h, w * t * (fuera ? 1 : 0.95));
  });
  pieza(g, 'guardabarros_trasero', uvCaja(geo), mat.negroMate);
  pieza(g, 'guardabarros_soporte', barra(pt(200, 161), pt(200, 146), 0.009), mat.negroMate);
  pieza(g, 'guardabarros_soporte', barra(pt(150, 144), pt(150, 131), 0.009), mat.negroMate);

  // Lengua: canal abierto hacia la rueda, cara central hundida que se angosta en diagonal entre dos hombros facetados
  const anillos = LENGUA.map(([px, py, fondo, w], i) => {
    const { n: afuera } = ladoLengua(i);
    const c = pt(px, py);
    const e = Math.min(0.0045, fondo * 0.4);
    const [q, alza] = QUIEBRE[i];
    const media: Px[] = [[0, 0], [w * q, 0], [w * (q + 0.09), alza], [w * 0.87, alza * 0.6 - 0.0005], [w, -Math.min(0.011, fondo * 0.45)], [w + 0.002, -fondo], [w - 0.0035, -fondo], [w - 0.006, -Math.min(0.0125, fondo * 0.6) - e], [0, -e]];
    return [...media, ...media.slice(1, -1).reverse().map(([z, h]): Px => [-z, h])].map(([z, h]) => c.clone().addScaledVector(afuera, h).setZ(z));
  });
  const partes: THREE.BufferGeometry[] = [loftSuave(anillos, 3, 1, 0.42)];
  // Costillas en V de los costados, tapa del hueco de la lampara y base del reflectante
  const enLado = (i: number, h: number, s: number, alza = 0.001) => {
    const k = Math.floor(i);
    const [a, b] = [k, Math.min(k + 1, LENGUA.length - 1)].map((q) => pt(LENGUA[q][0], LENGUA[q][1], s * (LENGUA[q][3] + alza)).addScaledVector(ladoLengua(q).n, -h * LENGUA[q][2]));
    return a.lerp(b, i - k);
  };
  ambosLados((s) => {
    for (const [i0, h0, i1, h1] of [[1.1, 0.24, 4.6, 0.62], [2.2, 0.45, 3.9, 0.96], [1.2, 0.97, 6.6, 0.96]]) {
      const linea = [0, 0.25, 0.5, 0.75, 1].map((t) => enLado(i0 + (i1 - i0) * t, h0 + (h1 - h0) * t, s));
      partes.push(tubo(linea, 0.0036, 6, 3));
    }
  });
  pieza(g, 'portapatente_lengua', unir(partes), mat.negroMate);
}

/** Bloque orientado sobre la cara de la lengua: `i` = estación, `y` = a lo largo hacia arriba, `x` = hacia afuera. */
function enCara(i: number) {
  const k = Math.floor(i);
  const [a, b] = [LENGUA[k], LENGUA[k + 1]];
  const abajo = pt(b[0], b[1]).sub(pt(a[0], a[1]));
  const y = abajo.clone().normalize().negate();
  const x = new THREE.Vector3(-y.y, y.x, 0);
  return new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(pt(a[0], a[1]).addScaledVector(abajo, i - k));
}

function crearReflectante(g: THREE.Object3D, mat: Materiales) {
  const m = enCara(1.85);
  const en = (geo: THREE.BufferGeometry, x: number) => geo.translate(x, 0, 0).applyMatrix4(m);
  pieza(g, 'reflectante_marco', en(cajaRedonda(0.013, 0.037, 0.096, 0.004, 2), 0.003), mat.negroMate);
  const prisma = lienzo(256, 80, (c, w, h) => {
    c.fillStyle = '#a10a11';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,70,60,.28)';
    for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < w; x += 8) c.fillRect(x, y, 4, 7);
  });
  const lente = cajaRedonda(0.005, 0.027, 0.085, 0.0016, 2);
  const [pos, uv] = [lente.getAttribute('position'), lente.getAttribute('uv')];
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + pos.getZ(i) / 0.085, 0.5 + pos.getY(i) / 0.027);
  pieza(g, 'reflectante', en(lente, 0.0082), new THREE.MeshPhysicalMaterial({ color: prisma ? 0xffffff : 0xa10a11, map: prisma, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }));
}

/** Medidas de la patente chilena de moto, casi cuadrada. */
const [ANCHO_PATENTE, ALTO_PATENTE] = [0.15, 0.134];

/** Punto del aro portamaletas (equipaje.ts) donde se aperna la varilla: [px, py, z]. */
const AMARRE_ARO = [130.3, 181.5, 0.219] as const;

/** Patente en blanco (solo dice CHILE) sobre una pletina horizontal con un reflectante redondo por lado. */
function crearPortapatente(g: THREE.Object3D, mat: Materiales) {
  const p = new THREE.Group();
  p.name = 'portapatente';
  p.applyMatrix4(enCara(5.05)); // +X local mira hacia atrás, +Y sube
  g.add(p);
  const [W, H] = [ANCHO_PATENTE, ALTO_PATENTE];
  const X = 0.0125; // plano de la patente
  const cara = lienzo(600, 536, (c, w, h) => {
    c.fillStyle = '#eef0ee';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#17181a';
    c.lineWidth = 9;
    c.beginPath();
    c.roundRect(11, 11, w - 22, h - 22, 40);
    c.stroke();
    c.fillStyle = '#17181a';
    c.font = '700 50px "Arial Narrow", Arial, sans-serif';
    c.textAlign = 'center';
    [...'CHILE'].forEach((q, i) => c.fillText(q, w / 2 + (i - 2) * 50, 104));
  });
  const forma = new THREE.Shape();
  const r = 0.0125;
  forma.moveTo(-W / 2 + r, -H / 2).lineTo(W / 2 - r, -H / 2).absarc(W / 2 - r, -H / 2 + r, r, -Math.PI / 2, 0, false);
  forma.lineTo(W / 2, H / 2 - r).absarc(W / 2 - r, H / 2 - r, r, 0, Math.PI / 2, false);
  forma.lineTo(-W / 2 + r, H / 2).absarc(-W / 2 + r, H / 2 - r, r, Math.PI / 2, Math.PI, false);
  forma.lineTo(-W / 2, -H / 2 + r).absarc(-W / 2 + r, -H / 2 + r, r, Math.PI, Math.PI * 1.5, false);
  // Visto desde atrás el lado derecho de la moto (+Z) queda a la derecha: x de la forma -> +Z
  const placa = new THREE.ExtrudeGeometry(forma, { depth: 0.0012, bevelEnabled: true, bevelSize: 0.0005, bevelThickness: 0.0005, bevelOffset: -0.0005, bevelSegments: 1, curveSegments: 8 });
  const [pos, uv] = [placa.getAttribute('position'), placa.getAttribute('uv')];
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / W, 0.5 + pos.getY(i) / H);
  placa.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)));
  placa.rotateY(Math.PI).translate(X, 0, 0);
  pieza(p, 'patente', placa, new THREE.MeshStandardMaterial({ color: 0xffffff, map: cara, roughness: 0.42, metalness: 0.1 }));

  // Pletina horizontal detrás de la patente, con las puntas dobladas donde van los reflectantes
  const yB = H * 0.2;
  const partes: THREE.BufferGeometry[] = [
    cajaRedonda(0.0035, 0.03, 0.232, 0.0012, 1).translate(X - 0.0032, yB, 0),
    cajaRedonda(X - 0.002, 0.024, 0.06, 0.002, 1).translate((X - 0.004) / 2, yB, 0),
    cajaRedonda(X - 0.002, 0.024, 0.06, 0.002, 1).translate((X - 0.004) / 2, -yB, 0),
  ];
  const rojos: THREE.BufferGeometry[] = [];
  const tuercas: Perno[] = [];
  const atras = new THREE.Vector3(1, 0, 0);
  ambosLados((s) => {
    partes.push(cajaRedonda(0.03, 0.03, 0.0035, 0.0012, 1).translate(X - 0.0165, yB, s * 0.1155));
    // Reflectante redondo mirando hacia el costado
    const dir = new THREE.Vector3(0.06, 0, s).normalize();
    const giro = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const tornear = (perfil: Px[]) => new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 36).applyQuaternion(giro).translate(X - 0.019, yB, s * 0.1175);
    partes.push(tornear([[0, -0.001], [0.025, 0.001], [0.0285, 0.003], [0.0285, 0.0075], [0.027, 0.0085], [0, 0.0085]]));
    rojos.push(tornear([[0, 0.006], [0.0262, 0.006], [0.0262, 0.0088], [0.0245, 0.0102], [0.012, 0.0112], [0, 0.0114]]));
    tuercas.push({ pos: new THREE.Vector3(X + 0.0032, yB, s * 0.092), normal: atras });
  });
  // Varillas que afirman la pletina a los aros portamaletas, con ojo aplastado y perno
  const aInverso = p.matrix.clone().invert();
  ambosLados((s) => {
    const enMarco = (q: THREE.Vector3) => q.applyMatrix4(aInverso);
    const ojo = pt(AMARRE_ARO[0], AMARRE_ARO[1], s * AMARRE_ARO[2]);
    const fuera = enMarco(ojo.clone().add(new THREE.Vector3(-0.0165, 0, 0)));
    const dentro = enMarco(ojo.clone().add(new THREE.Vector3(-0.0085, 0, 0)));
    partes.push(barra(dentro, fuera, 0.0115, undefined, 20));
    partes.push(tubo([new THREE.Vector3(X - 0.024, yB, s * 0.108), enMarco(pt(97, 171, s * 0.142)), enMarco(pt(111, 174.5, s * 0.188)), enMarco(ojo.clone().add(new THREE.Vector3(-0.0135, 0.001, -s * 0.008)))], 0.0062, 10, 6));
    tuercas.push({ pos: enMarco(ojo.clone().add(new THREE.Vector3(-0.0195, 0, 0))), normal: fuera.clone().sub(dentro) });
  });
  // Cajita trapezoidal de la luz de patente, montada sobre el borde alto
  const cajita: Px[] = [[-21, 19], [21, 19], [27, 13], [24, -13], [13, -20], [-13, -20], [-24, -13], [-27, 13]];
  partes.push(loft(([[-0.013, 1], [0.008, 1], [0.0125, 0.95], [0.0145, 0.84]] as Px[]).map(([x, k]) => cajita.map(([z, y]) => new THREE.Vector3(X + x, H / 2 + 0.0155 + (y * k) / 1000, (z * k) / 1000))), 0.4));
  pieza(p, 'patente_soporte', unir(partes), mat.negroMate);
  pieza(p, 'reflectante_redondo', unir(rojos), new THREE.MeshPhysicalMaterial({ color: 0xb50d15, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 }));
  pernos(p, 'patente_pernos_soporte', tuercas, mat.acero, 0.0072);
  pernos(p, 'patente_pernos', [1, -1].map((s) => ({ pos: new THREE.Vector3(X + 0.002, H * 0.36, s * W * 0.41), normal: atras })), mat.acero, 0.0034, 'allen');
  pieza(p, 'patente_luz_lente', cajaRedonda(0.01, 0.003, 0.022, 0.0012, 1).translate(X + 0.007, H / 2 - 0.0055, 0), mat.faro);
}

/** Intermitentes en forma de hoja: carcasa negra, lente transparente facetado y brazo sobre un taco cuadrado. */
function crearIntermitentes(g: THREE.Object3D, mat: Materiales) {
  const centro = pt(109.4, 139.4);
  // [z, semialto, x delantero, x trasero]
  const est = tabla([[0.12, 0.0095, 0.009, -0.009], [0.126, 0.0165, 0.014, -0.0135], [0.138, 0.0178, 0.014, -0.0155], [0.156, 0.0145, 0.009, -0.0165], [0.174, 0.0088, 0.001, -0.0165], [0.188, 0.0036, -0.0065, -0.015], [0.193, 0.0012, -0.0105, -0.0135]]);
  const [nu, nv] = [16, 22];
  const cuerpo = (x0: number, x1: number, k: number, u0: number, u1: number) => rejilla(nu, nv, (i, j) => {
    const [z, h, xd, xt] = est(u0 + ((u1 - u0) * i) / nu);
    const [a, b] = superelipse((j / nv) * Math.PI * 2, 2.7);
    const [del, tra] = [THREE.MathUtils.lerp(xt, xd, x1), THREE.MathUtils.lerp(xt, xd, x0) - (x0 < 0 ? 0.0014 : 0)];
    return new THREE.Vector3((del + tra) / 2 + (a * (del - tra)) / 2, b * h * k - (z - 0.13) * 0.05, z);
  });
  const carcasa = cuerpo(0.1, 1, 1, 0, 1);
  const lente = cuerpo(-0.03, 0.45, 0.8, 0.15, 0.94);
  // Rombos facetados del lente, proyectados desde atrás
  const [pos, uv] = [lente.getAttribute('position'), lente.getAttribute('uv')];
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getZ(i) - 0.12) / 0.075, 0.5 + pos.getY(i) / 0.036);
  const cristal = materialRombos();
  ambosLados((s) => {
    pieza(g, 'intermitente_tra_base', unir([
      cajaRedonda(0.034, 0.036, 0.026, 0.0055, 2).rotateZ(0.12).translate(centro.x, centro.y, s * 0.0855),
      cajaRedonda(0.026, 0.027, 0.01, 0.004, 2).rotateZ(0.12).translate(centro.x, centro.y, s * 0.1),
    ]), mat.negroMate);
    pieza(g, 'intermitente_tra_brazo', barra(new THREE.Vector3(centro.x, centro.y, s * 0.1), new THREE.Vector3(centro.x, centro.y, s * 0.124), 0.0092, 0.0084, 18), mat.goma);
    pieza(g, 'intermitente_tra', paraLado(carcasa, s), mat.negroBrillo, centro);
    pieza(g, 'intermitente_tra_lente', paraLado(lente, s), cristal, centro);
  });
}

export function crearCola(mat: Materiales) {
  const g = new THREE.Group();
  g.name = '5_cola';
  crearColin(g, mat);
  crearLuz(g, mat);
  crearGuardabarros(g, mat);
  crearReflectante(g, mat);
  crearPortapatente(g, mat);
  crearIntermitentes(g, mat);
  return g;
}
