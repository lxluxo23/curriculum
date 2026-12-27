/** Discos ondulados flotantes, portadiscos y pinzas rojas de dos pistones con su soporte. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ambosLados, barra, cajaRedonda, normalesVivas, pernos, pieza, torno } from './base';
import type { Perno, Px } from './base';
import { azar, lienzo } from './texturas';
import type { Materiales } from './materiales';

const TAU = Math.PI * 2;
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** Une piezas indexadas o no en una sola geometria. */
export const unir = (partes: THREE.BufferGeometry[]) => mergeGeometries(partes.map((q) => (q.index ? q.toNonIndexed() : q)));

/** Contorno extruido entre z0 y z1 con las aristas biseladas hacia adentro. */
export function extruir(forma: THREE.Shape, z0: number, z1: number, bisel = 0.0012, segmentos = 2) {
  return new THREE.ExtrudeGeometry(forma, {
    depth: z1 - z0 - 2 * bisel, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: segmentos,
  }).translate(0, 0, z0 + bisel);
}

/** Contorno cerrado y suave por los puntos dados. */
export const suave = (puntos: Px[], por = 4) =>
  new THREE.Shape(new THREE.SplineCurve([...puntos, puntos[0]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(puntos.length * por).slice(0, -1));

const agujero = (x: number, y: number, r: number, n = 9) =>
  new THREE.Path(Array.from({ length: n }, (_, i) => new THREE.Vector2(x + Math.cos((-i / n) * TAU) * r, y + Math.sin((-i / n) * TAU) * r)));

/** Eslabon: envolvente convexa de varios circulos [x, y, radio]. */
function eslabon(circulos: [number, number, number][]) {
  const p = circulos.flatMap(([x, y, r]) => Array.from({ length: 28 }, (_, i) => new THREE.Vector2(x + Math.cos((i / 28) * TAU) * r, y + Math.sin((i / 28) * TAU) * r)));
  p.sort((a, b) => a.x - b.x || a.y - b.y);
  const media = (lista: THREE.Vector2[]) => {
    const h: THREE.Vector2[] = [];
    for (const q of lista) {
      while (h.length > 1 && h[h.length - 1].clone().sub(h[h.length - 2]).cross(q.clone().sub(h[h.length - 2])) <= 1e-9) h.pop();
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return new THREE.Shape([...media(p), ...media([...p].reverse())]);
}

// ────────────────────────────────────────────────────── Disco y portadisco ──

/**
 * Pista de acero rectificada: surcos concentricos en color y relieve, y brillo anisotropico (el reflejo
 * se estira en abanico, como en un disco real). `s` = cara exterior, para que el marcado se lea al derecho.
 * `tinte` = acabado propio del disco sobre el acero.
 */
function materialPista(R: number, s: number, tinte: number) {
  const n = 1024;
  const surcos = (pintar: (r: () => number, q: number) => [string, number]) => (ctx: CanvasRenderingContext2D) => {
    const r = azar(71);
    for (let q = n * 0.3; q < n / 2; q += 1.4) {
      const [color, grosor] = pintar(r, q);
      const a = r() * TAU;
      ctx.strokeStyle = color;
      ctx.lineWidth = grosor;
      ctx.beginPath();
      ctx.arc(0, 0, q, a, a + 2.4 + r() * 4);
      ctx.stroke();
    }
  };
  const mapa = lienzo(n, n, (ctx) => {
    ctx.fillStyle = '#b9b3aa';
    ctx.fillRect(0, 0, n, n);
    ctx.translate(n / 2, n / 2);
    // Huella de la pastilla: mas pulida que los bordes
    for (const [q, g, k] of [[0.485, 0.03, '#8f887f'], [0.352, 0.014, '#8f887f'], [0.42, 0.07, '#cbc6bf']] as const) {
      ctx.strokeStyle = k;
      ctx.lineWidth = n * g;
      ctx.beginPath();
      ctx.arc(0, 0, n * q, 0, 7);
      ctx.stroke();
    }
    surcos((r) => { const v = r(); return [v > 0.5 ? `rgba(255,253,250,${v * 0.42})` : `rgba(58,50,42,${(0.5 - v) * 0.62})`, 0.8 + r() * 2]; })(ctx);
    ctx.fillStyle = 'rgba(40,38,36,.8)';
    ctx.font = `700 ${n * 0.017}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.rotate(0.5);
    ctx.fillText('MIN.TH 3.5mm', 0, -n * 0.352);
  });
  const relieve = lienzo(n, n, (ctx) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, n, n);
    ctx.translate(n / 2, n / 2);
    surcos((r) => { const v = Math.round(90 + r() * 80); return [`rgb(${v},${v},${v})`, 1 + r() * 1.5]; })(ctx);
  }, false);
  // Direccion tangencial codificada en RG
  const direccion = lienzo(128, 128, (ctx) => {
    const img = ctx.createImageData(128, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
      const a = Math.atan2(63.5 - j, i - 63.5);
      img.data.set([127.5 - 127.5 * Math.sin(a), 127.5 + 127.5 * Math.cos(a), 255, 255], (j * 128 + i) * 4);
    }
    ctx.putImageData(img, 0, 0);
  }, false);
  const material = new THREE.MeshPhysicalMaterial({
    color: tinte, roughness: 0.36, metalness: 1, map: mapa, bumpMap: relieve, bumpScale: 0.35, anisotropy: 0.75, anisotropyMap: direccion,
  });
  return { material, uv: (geo: THREE.BufferGeometry) => {
    const pos = geo.getAttribute('position');
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + (s * pos.getX(i)) / (2 * R), 0.5 + pos.getY(i) / (2 * R));
    return geo;
  } };
}

const contorno = (n: number, radio: (a: number) => number) =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return new THREE.Vector2(Math.cos(a) * radio(a), Math.sin(a) * radio(a)); });

/** Ranura de extremos redondos: centro polar, medio largo, radio e inclinacion respecto del radio. */
function ovalo(a: number, q: number, largo: number, r: number, inclina: number) {
  const [cx, cy, t] = [Math.cos(a) * q, Math.sin(a) * q, a + inclina];
  return new THREE.Path([1, -1].flatMap((k) => Array.from({ length: 5 }, (_, i) => {
    const b = t + (k > 0 ? 0 : Math.PI) + Math.PI / 2 - (i / 4) * Math.PI;
    return new THREE.Vector2(cx + k * Math.cos(t) * largo + Math.cos(b) * r, cy + k * Math.sin(t) * largo + Math.sin(b) * r);
  })));
}

/**
 * Disco en `z`. `s` = lado exterior; el portadisco va pegado por la cara interior. El delantero es
 * flotante, de acero oscuro con centro negro; el trasero, un aro zincado amarillo con borde de sierra sobre un plato negro.
 */
export function crearDisco(g: THREE.Group, R: number, z: number, mat: Materiales, trasero = false) {
  const s = Math.sign(z);
  const zi = z - s * 0.0042;
  const pista = materialPista(R, s, trasero ? 0xf0cf68 : 0x98999c);
  const forma = trasero ? formaTrasera(R) : formaDelantera(R);
  pieza(g, 'disco_freno', pista.uv(extruir(forma, z - 0.0021, z + 0.0021, 0.0005, 1)), pista.material);
  const [n, rPerno] = trasero ? [3, 0.0465] : [6, 0.0385];
  if (trasero) {
    const plato = new THREE.Shape(contorno(96, () => R * 0.725));
    plato.holes.push(new THREE.Path(contorno(40, () => 0.0175).reverse()));
    for (let i = 0; i < 3; i++) {
      // Ventanas arrinonadas entre los pernos
      const a = (i / 3) * TAU;
      const arco = (q: number, d: number) => Array.from({ length: 9 }, (_, k) => { const b = a + d * (1 - k / 4); return new THREE.Vector2(Math.cos(b) * q, Math.sin(b) * q); });
      plato.holes.push(new THREE.Path([...arco(0.0665, 0.36), ...arco(0.05, -0.36)]));
    }
    // Detras de las ventanas, una arandela negra tapa la maza
    const fondo = new THREE.Shape(contorno(48, () => 0.071));
    fondo.holes.push(new THREE.Path(contorno(40, () => 0.0175).reverse()));
    const zf = zi - s * 0.0028;
    pieza(g, 'portadisco', unir([extruir(plato, zi - 0.0023, zi + 0.0023, 0.0007, 1), extruir(fondo, zf - 0.0009, zf + 0.0009, 0.0002, 1)]), mat.chasis);
  } else crearPortadiscoFlotante(g, R, z, zi, s, mat);
  pernos(g, 'pernos_disco', Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + Math.PI / n;
    return { pos: V(Math.cos(a) * rPerno, Math.sin(a) * rPerno, zi + s * 0.0022), normal: V(0, 0, s) };
  }), trasero ? mat.zinc : mat.acero, trasero ? 0.0072 : 0.0052, 'allen');
}

const LOBULOS = 24;
const BRAZOS = 6;

function formaDelantera(R: number) {
  const rBoton = R * 0.635;
  const orejas = (a: number) => THREE.MathUtils.smoothstep(Math.cos(a * BRAZOS), 0.72, 0.97);
  const forma = new THREE.Shape(contorno(192, (a) => R - 0.0045 * (1 - Math.abs(Math.sin((a * LOBULOS) / 2))) ** 1.6));
  forma.holes.push(new THREE.Path(contorno(120, (a) => R * 0.705 - (R * 0.705 - rBoton + 0.007) * orejas(a)).reverse()));
  for (let i = 0; i < LOBULOS; i++) {
    const a0 = (i / LOBULOS) * TAU;
    // Un taladro en cada lóbulo y, más adentro, otro cada dos
    const taladros = i % 2 ? [[0.915, 0.13]] : [[0.915, 0.13], [0.79, 0.2]];
    taladros.forEach(([k, da]) => forma.holes.push(agujero(Math.cos(a0 + da) * R * k, Math.sin(a0 + da) * R * k, R * 0.027)));
  }
  return forma;
}

/** Aro angosto: dientes de subida larga y caida corta, con dos filas de agujeros ovalados casi tangentes. */
function formaTrasera(R: number) {
  const DIENTES = 16;
  const forma = new THREE.Shape(contorno(DIENTES * 14, (a) => {
    const p = (((-a / TAU) * DIENTES) % 1 + 1) % 1;
    return R - 0.0072 * (1 - THREE.MathUtils.smoothstep(p, 0, 0.62) * (1 - THREE.MathUtils.smoothstep(p, 0.84, 1)));
  }));
  forma.holes.push(new THREE.Path(contorno(96, () => R * 0.7).reverse()));
  for (let i = 0; i < DIENTES; i++) {
    const a = (i / DIENTES) * TAU;
    forma.holes.push(ovalo(a, R * 0.8, 0.003, 0.0034, 1.2), ovalo(a + 0.18, R * 0.865, 0.003, 0.0034, 1.2));
  }
  return forma;
}

/** Aro central, seis brazos aligerados y botones que dejan flotar el disco. */
function crearPortadiscoFlotante(g: THREE.Group, R: number, z: number, zi: number, s: number, mat: Materiales) {
  const rBoton = R * 0.635;
  const giros = Array.from({ length: BRAZOS }, (_, i) => (i / BRAZOS) * TAU);
  const portada = new THREE.Shape(contorno(144, (a) => 0.057 + (rBoton + 0.0055 - 0.057) * THREE.MathUtils.smoothstep(Math.cos(a * BRAZOS), 0.05, 0.75)));
  portada.holes.push(new THREE.Path(contorno(40, () => 0.0275).reverse()), ...giros.map((a) => agujero(Math.cos(a) * 0.0545, Math.sin(a) * 0.0545, 0.0042, 12)));
  pieza(g, 'portadisco', extruir(portada, zi - 0.0023, zi + 0.0023, 0.0007, 1), mat.chasis);
  const boton = torno([[0, -0.0054], [0.0062, -0.0054], [0.0062, 0.0028], [0.005, 0.0036], [0.0035, 0.0036], [0.0028, 0.0022], [0, 0.0022]], 18).rotateY(s < 0 ? Math.PI : 0);
  const botones = new THREE.InstancedMesh(boton, mat.gris, BRAZOS);
  botones.name = 'botones_disco';
  botones.castShadow = true;
  giros.forEach((a, i) => botones.setMatrixAt(i, new THREE.Matrix4().makeTranslation(Math.cos(a) * rBoton, Math.sin(a) * rBoton, z)));
  g.add(botones);
}

// ────────────────────────────────────────────────────────────────── Pinza ──

export interface MedidasPinza {
  eje: THREE.Vector3;
  radioDisco: number;
  zDisco: number;
  /** Posicion alrededor del eje, en radianes. */
  angulo: number;
  /** Lado tangencial (eje X local) por el que entra la manguera; el purgador va al opuesto. */
  salida: 1 | -1;
  /** Casquillo de entrada de la manguera, en coordenadas globales (la manguera es de otra pieza). */
  entrada: [desde: THREE.Vector3, hacia: THREE.Vector3];
}

/**
 * Pinza flotante de dos pistones a caballo del disco. En el grupo local el origen es el centro
 * del disco, +Y apunta radialmente a la pinza, X es la tangente y +Z el lado exterior.
 */
export function crearPinza(nombre: string, d: MedidasPinza, mat: Materiales) {
  const g = new THREE.Group();
  g.name = nombre;
  g.position.copy(d.eje).setZ(d.zDisco);
  g.rotation.z = d.angulo - Math.PI / 2;
  if (d.zDisco < 0) g.rotateY(Math.PI);
  const R = d.radioDisco;
  const Y = R - 0.0185; // altura de los pistones
  const rojo = new THREE.MeshPhysicalMaterial({ color: 0xc2101a, roughness: 0.42, metalness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.2, bumpMap: mat.motor.bumpMap, bumpScale: 0.15 });

  // Cuerpo exterior: dos cilindros fundidos en uno, con cintura entre ambos
  const silueta = (k: number, base: number): Px[] => [
    [-0.02 * k, Y - 0.018 + base], [-0.0085, Y - 0.0155 + base], [0, Y - 0.0125 + base], [0.0085, Y - 0.0155 + base], [0.02 * k, Y - 0.018 + base], [0.034 * k, Y - 0.013 + base],
    [0.0405 * k, Y], [0.0395 * k, Y + 0.014], [0.034 * k, R + 0.007], [0.022, R + 0.0125], [0, R + 0.0135], [-0.022, R + 0.0125], [-0.034 * k, R + 0.007], [-0.0395 * k, Y + 0.014], [-0.0405 * k, Y],
  ];
  const cuerpo: THREE.BufferGeometry[] = [
    extruir(suave(silueta(1, 0), 3), 0.0088, 0.0285, 0.0035, 3),
    extruir(suave(silueta(0.95, 0.003), 3), -0.0235, -0.0086, 0.004, 3),
  ];
  // Puentes sobre el disco, dejando la ventana de las pastillas
  ambosLados((s) => {
    cuerpo.push(cajaRedonda(0.0245, 0.0125, 0.047, 0.0045, 2).rotateZ(-s * 0.12).translate(s * 0.0235, R + 0.0098, 0.0025));
    // Orejas de los pasadores deslizantes
    cuerpo.push(barra(V(s * 0.049, Y - 0.0145, 0.0175), V(s * 0.049, Y - 0.0145, 0.0275), 0.0082, 0.0075, 16));
    cuerpo.push(cajaRedonda(0.02, 0.0135, 0.0092, 0.003, 1).rotateZ(-s * 0.35).translate(s * 0.0395, Y - 0.0105, 0.0224));
  });
  // Alojamientos de los pistones
  for (const x of [-0.0185, 0.0185]) {
    cuerpo.push(torno([[0, 0.02], [0.0152, 0.02], [0.0152, 0.0305], [0.0138, 0.0326], [0.0112, 0.0326], [0.0104, 0.0314], [0, 0.0314]], 28).translate(x, Y, 0));
  }
  pieza(g, 'pinza', normalesVivas(unir(cuerpo), 0.62), rojo);

  // Aletas de refrigeracion sobre el puente
  const aletas = new THREE.InstancedMesh(cajaRedonda(0.0024, 0.0085, 0.04, 0.0011, 1), rojo, 8);
  aletas.name = 'pinza_aletas';
  aletas.castShadow = true;
  const m = new THREE.Matrix4();
  [0.0145, 0.0205, 0.0265, 0.0325].flatMap((x) => [x, -x]).forEach((x, i) =>
    aletas.setMatrixAt(i, m.makeRotationZ(-x * 6).setPosition(x, R + 0.0172 - Math.abs(x) * 0.12, 0.002)));
  g.add(aletas);

  // Pistones y tapones con hexagono interior
  pieza(g, 'pinza_piston', unir([-0.0185, 0.0185].map((x) => torno([[0, 0.0072], [0.0118, 0.0072], [0.0118, 0.0095], [0, 0.0095]], 24).translate(x, Y, 0))), mat.acero);
  pernos(g, 'pinza_tapones', [-0.0185, 0.0185].map((x) => ({ pos: V(x, Y, 0.0314), normal: V(0, 0, 1) })), mat.negroMate, 0.0082, 'allen');

  // Pastillas: ferodo y respaldo de acero a cada lado del disco
  const formaPastilla = (k: number) => suave([[-0.027 * k, Y - 0.011 * k], [0, Y - 0.0085 * k], [0.027 * k, Y - 0.011 * k], [0.03 * k, Y + 0.004], [0.026 * k, R - 0.0015 * k], [0.008, R + 0.0002], [0.006, R + 0.0118 * k], [-0.006, R + 0.0118 * k], [-0.008, R + 0.0002], [-0.026 * k, R - 0.0015 * k], [-0.03 * k, Y + 0.004]], 3);
  const ferodo = suave([[-0.024, Y - 0.009], [0, Y - 0.007], [0.024, Y - 0.009], [0.026, Y + 0.004], [0.022, R - 0.004], [0, R - 0.002], [-0.022, R - 0.004], [-0.026, Y + 0.004]], 3);
  pieza(g, 'pinza_ferodo', unir([extruir(ferodo, 0.0026, 0.0058, 0.0004, 1), extruir(ferodo, -0.0058, -0.0026, 0.0004, 1)]), mat.goma);
  pieza(g, 'pinza_pastilla', unir([extruir(formaPastilla(1), 0.0055, 0.0091, 0.0005, 1), extruir(formaPastilla(1), -0.0091, -0.0055, 0.0005, 1)]), mat.zinc);

  // Pasador de pastillas con chaveta, y muelle laminar en la ventana
  pieza(g, 'pinza_pasador', unir([
    barra(V(0, R + 0.0072, -0.0215), V(0, R + 0.0072, 0.031), 0.0024, undefined, 10),
    barra(V(0, R + 0.0072, 0.0282), V(0, R + 0.0072, 0.0318), 0.0046, undefined, 6),
    cajaRedonda(0.0165, 0.0016, 0.0125, 0.0007, 1).translate(0, R + 0.0102, 0),
  ]), mat.acero);

  // Pasadores deslizantes con fuelle
  const fuelle: Px[] = [[0.0035, 0.0155], [0.0066, 0.0155], [0.0072, 0.0163], [0.0056, 0.0169], [0.0068, 0.0176], [0.0056, 0.0182], [0.0068, 0.0189], [0.0035, 0.0195]];
  pieza(g, 'pinza_fuelles', unir([-1, 1].map((s) => torno(fuelle, 16).translate(s * 0.049, Y - 0.0145, 0))), mat.goma);
  const cabezas: Perno[] = [-1, 1].map((s) => ({ pos: V(s * 0.049, Y - 0.0145, 0.028), normal: V(0, 0, 1) }));
  pernos(g, 'pinza_pernos', cabezas, mat.acero, 0.0052);

  // Purgador con capuchon y racor banjo del latiguillo
  const px = -d.salida * 0.0265;
  const [p0, dirP] = [V(px, R + 0.004, 0.024), V(-d.salida * 0.35, 0.75, 0.55).normalize()];
  const en = (t: number) => p0.clone().addScaledVector(dirP, t);
  pieza(g, 'pinza_purgador', unir([barra(en(0), en(0.0095), 0.0042, undefined, 6), barra(en(0.009), en(0.0145), 0.0024, undefined, 10)]), mat.zinc);
  pieza(g, 'pinza_capuchon', unir([barra(en(0.012), en(0.021), 0.0036, 0.003, 10), barra(en(0.0205), en(0.0225), 0.003, 0.0015, 10)]), mat.goma);
  g.updateMatrixWorld(true);
  const [e0, e1] = d.entrada.map((p) => g.worldToLocal(p.clone()));
  pieza(g, 'pinza_racor', unir([barra(e0, e0.clone().lerp(e1, 0.55), 0.0076, undefined, 6), barra(e0, e1, 0.0058, undefined, 14)]), mat.zinc);
  return g;
}

/** Eslabones [x, y, radio] de un soporte, en coordenadas locales de la pinza, a ambos lados de la banda central. */
export function crearSoporte(pinza: THREE.Group, R: number, uniones: [number, number, number][], aligerado: [number, number, number][], material: THREE.Material) {
  const y = R - 0.033; // altura de las orejas
  const [z0, z1] = [0.0092, 0.0158];
  const partes = [
    eslabon([[-0.049, y, 0.0082], [-0.0445, R - 0.045, 0.006]]),
    eslabon([[0.049, y, 0.0082], [0.0445, R - 0.045, 0.006]]),
    eslabon([[-0.0445, R - 0.045, 0.006], [0.0445, R - 0.045, 0.006], [0, R - 0.05, 0.006]]),
  ].map((f, i) => extruir(f, z0 + i * 0.0002, z1 - i * 0.0002, 0.0012, 2));
  const alma = eslabon([[-0.03, R - 0.046, 0.0055], [0.03, R - 0.046, 0.0055], ...uniones]);
  alma.holes.push(...aligerado.map(([x, h, r]) => agujero(x, h, r, 24)));
  partes.push(extruir(alma, z0 + 0.0005, z1 - 0.0005, 0.0012, 2));
  return pieza(pinza, 'pinza_soporte', unir(partes), material);
}
