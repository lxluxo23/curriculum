/** Neumatico doble proposito: carcasa redondeada con flanco grabado y dibujo de tacos en zigzag. */
import * as THREE from 'three';
import { pieza } from './base';
import { azar, lienzo } from './texturas';
import type { Materiales } from './materiales';

export interface MedidasNeumatico {
  /** Radio exterior (cresta de los tacos) y radio del borde de la llanta. */
  radio: number;
  radioLlanta: number;
  medioAncho: number;
  medioAnchoLlanta: number;
  /** Pares de filas de tacos en la vuelta completa. */
  pares: number;
  /** Textos grabados en el flanco: medida y marcado de servicio. */
  medida: string;
  servicio: string;
}

const PROFUNDIDAD = 0.0098;

interface Seccion {
  /** Largo del perfil desde la cresta hasta el talon. */
  medioArco: number;
  /** Punto del perfil a `s` metros de la cresta (+ = lado derecho) con su normal exterior. */
  en: (s: number) => { r: number; z: number; nr: number; nz: number };
}

/** Perfil transversal de la carcasa, parametrizado por longitud de arco. */
function crearSeccion(d: MedidasNeumatico): Seccion {
  const cresta = d.radio - PROFUNDIDAD;
  const alto = cresta - d.radioLlanta;
  const [W, WL] = [d.medioAncho, d.medioAnchoLlanta];
  const medio: [number, number][] = [
    [-0.03, WL - 0.004], [0.05, WL + 0.0015], [0.2, W * 0.86], [0.4, W * 0.965], [0.55, W * 0.985],
    [0.71, W * 0.92], [0.845, W * 0.74], [0.95, W * 0.44], [1, 0],
  ];
  const punto = ([h, z]: [number, number], s: number) => new THREE.Vector3(d.radioLlanta + h * alto, s * z, 0);
  const curva = new THREE.CatmullRomCurve3(
    [...medio.map((p) => punto(p, -1)), ...medio.slice(0, -1).reverse().map((p) => punto(p, 1))], false, 'centripetal');
  curva.arcLengthDivisions = 600;
  const medioArco = curva.getLength() / 2;
  return {
    medioArco,
    en: (s) => {
      const u = THREE.MathUtils.clamp(0.5 + s / (2 * medioArco), 0, 1);
      const p = curva.getPointAt(u);
      const t = curva.getTangentAt(u);
      return { r: p.x, z: p.y, nr: t.y, nz: -t.x };
    },
  };
}

/** Limites laterales del dibujo, medidos sobre el arco desde la cresta. */
const limites = (d: MedidasNeumatico) => {
  const k = d.medioAncho / 0.047;
  return { centro: 0.0158 * k, lateral: 0.0355 * k, hombro: 0.0545 * k, vaiven: 0.007 * k };
};

// ──────────────────────────────────────────────────────────────── Carcasa ──

/** Flanco: medida, servicio, aros y estrias. Sirve a la vez de color y de relieve. */
function texturaFlanco(d: MedidasNeumatico, medioArco: number) {
  const [ancho, alto] = [2048, 512];
  const t = lienzo(ancho, alto, (ctx) => {
    const aY = (s: number) => (0.5 - s / (2 * medioArco)) * alto; // v = 1 es el talon derecho
    const { hombro } = limites(d);
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, ancho, alto);
    const r = azar(5);
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)';
      ctx.fillRect(r() * ancho, r() * alto, 1 + r() * 3, 1 + r() * 2);
    }
    // Fondo de las ranuras: goma nueva, mas oscura
    ctx.fillStyle = 'rgba(0,0,0,.62)';
    ctx.fillRect(0, aY(hombro), ancho, aY(-hombro) - aY(hombro));

    const franja = medioArco - hombro;
    const letra = (franja / (2 * medioArco)) * alto;
    for (const lado of [1, -1]) {
      ctx.save();
      // Derecho: el exterior queda hacia abajo en el canvas, por eso va girado 180 grados
      if (lado > 0) { ctx.translate(ancho, alto); ctx.rotate(Math.PI); }
      const y = (s: number) => aY(-s);
      const linea = (s: number, grosor: number, tono: string) => { ctx.fillStyle = tono; ctx.fillRect(0, y(s) - grosor / 2, ancho, grosor); };
      linea(hombro + franja * 0.13, 3, '#b4b4b4');
      linea(hombro + franja * 0.2, 2, '#4a4a4a');
      linea(hombro + franja * 0.72, 3, '#b0b0b0');
      linea(hombro + franja * 0.79, 2, '#4c4c4c');
      linea(hombro + franja * 0.9, 4, '#a4a4a4');
      ctx.textBaseline = 'middle';
      const texto = (txt: string, x: number, px: number, ancho2: number) => {
        ctx.font = `800 ${px}px "Arial Narrow", Arial, sans-serif`;
        ctx.fillStyle = '#bcbcbc';
        ctx.fillText(txt, x, y(hombro + franja * 0.46), ancho2);
      };
      texto('MOTORRAD', 70, letra * 0.4, 330);
      texto(d.medida, 470, letra * 0.33, 260);
      texto(d.servicio, 745, letra * 0.22, 190);
      texto('DUAL SPORT', 1090, letra * 0.36, 330);
      texto('TUBE TYPE  6PR', 1470, letra * 0.2, 170);
      texto('MAX LOAD 200 kg AT 225 kPa (33 PSI) COLD', 1690, letra * 0.12, 220);
      // Cunas estriadas que separan los textos
      for (const x0 of [420, 965, 1430]) {
        for (let i = 0; i < 5; i++) ctx.fillRect(x0 + i * 6, y(hombro + franja * 0.6), 3, franja * 0.28 / (2 * medioArco) * alto);
      }
      // Estrias radiales finas bajo el hombro
      ctx.fillStyle = 'rgba(210,210,210,.5)';
      for (let x = 0; x < ancho; x += 16) ctx.fillRect(x, y(hombro + franja * 0.12), 3, (franja * 0.1 / (2 * medioArco)) * alto);
      ctx.restore();
    }
  });
  if (t) {
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = 2;
  }
  return t;
}

function geometriaCarcasa(d: MedidasNeumatico, sec: Seccion, vueltas = 88) {
  const { hombro } = limites(d);
  const franja = sec.medioArco - hombro;
  // Aros moldeados en relieve sobre el flanco
  const aro = (s: number) => [0.165, 0.755, 0.9].reduce((h, f) => h + 0.0011 * Math.exp(-((((s - hombro) / franja - f) / 0.022) ** 2)), 0);
  const mitad = [...Array.from({ length: 4 }, (_, i) => (i / 4) * hombro),
    ...[0, 0.08, 0.13, 0.165, 0.2, 0.26, 0.38, 0.5, 0.62, 0.7, 0.735, 0.755, 0.775, 0.82, 0.875, 0.9, 0.925, 1].map((f) => hombro + f * franja)];
  const arcos = [...mitad.slice(1).reverse().map((s) => -s), ...mitad];
  const [pos, nor, uv, idx]: number[][] = [[], [], [], []];
  const n = arcos.length;
  for (let i = 0; i <= vueltas; i++) {
    const a = (i / vueltas) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    for (const arco of arcos) {
      const p = sec.en(arco);
      const h = aro(Math.abs(arco));
      const pend = (aro(Math.abs(arco) + 1e-4) - aro(Math.abs(arco) - 1e-4)) / 2e-4 * Math.sign(arco);
      const [r, z] = [p.r + p.nr * h, p.z + p.nz * h];
      // La tangente del perfil es (-nz, nr): se inclina la normal segun la pendiente del aro
      const [nr, nz] = [p.nr + pend * p.nz, p.nz - pend * p.nr];
      const l = Math.hypot(nr, nz);
      pos.push(r * c, r * s, z);
      nor.push((nr / l) * c, (nr / l) * s, nz / l);
      uv.push(i / vueltas, 0.5 + arco / (2 * sec.medioArco));
    }
  }
  for (let i = 0; i < vueltas; i++) {
    for (let j = 0; j < n - 1; j++) {
      const [a, b] = [i * n + j, (i + 1) * n + j];
      idx.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// ────────────────────────────────────────────────────────────────── Tacos ──

type Punto = [u: number, s: number];

/** Desplaza un poligono antihorario hacia adentro (k > 0) o afuera. */
function encoger(p: Punto[], k: number): Punto[] {
  return p.map((q, i) => {
    const [a, b] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]];
    const n1 = new THREE.Vector2(-(q[1] - a[1]), q[0] - a[0]).normalize();
    const n2 = new THREE.Vector2(-(b[1] - q[1]), b[0] - q[0]).normalize();
    const bis = n1.clone().add(n2).normalize();
    const e = k / Math.max(0.6, bis.dot(n1));
    return [q[0] + bis.x * e, q[1] + bis.y * e];
  });
}

/** Mata las esquinas cerradas con un chaflan corto; las suaves quedan igual. */
function chaflan(p: Punto[], c: number): Punto[] {
  return p.flatMap((q, i) => {
    const hacia = (o: Punto): Punto => {
      const l = Math.hypot(o[0] - q[0], o[1] - q[1]);
      const k = Math.min(c / l, 0.3);
      return [q[0] + (o[0] - q[0]) * k, q[1] + (o[1] - q[1]) * k];
    };
    const [a, b] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]];
    const giro = Math.abs(Math.atan2((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0]), (q[0] - a[0]) * (b[0] - q[0]) + (q[1] - a[1]) * (b[1] - q[1])));
    return giro > 0.75 ? [hacia(a), hacia(b)] : [q];
  });
}

/** Dos filas consecutivas de tacos; el conjunto se repite alrededor de la rueda. */
function geometriaTacos(d: MedidasNeumatico, sec: Seccion) {
  const lim = limites(d);
  const paso = (2 * Math.PI * d.radio) / (d.pares * 2);
  const canal = 0.0052;
  const esc = d.medioAncho / 0.047;
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const uv: number[] = [];

  /** Ancho de la ranura transversal: se abre en los hombros para evacuar barro. */
  const ranura = (s: number) => 0.0066 + 0.0045 * THREE.MathUtils.smoothstep(Math.abs(s), lim.lateral * 0.9, lim.hombro);

  /** Ranura transversal: V con el vertice en la cresta que en el hombro vuelve hacia atras. */
  const ondas = (fila: number, s: number) => {
    const corte = lim.lateral * 0.97;
    const v = 0.46 * Math.min(corte, Math.abs(s));
    return fila * paso + v - 0.9 * Math.max(0, Math.abs(s) - corte);
  };
  const alturaEn = (s: number) => {
    const a = Math.abs(s);
    return a < lim.lateral ? PROFUNDIDAD - 0.0009 * (a / lim.lateral) ** 2 : THREE.MathUtils.lerp(PROFUNDIDAD - 0.0009, 0.0036, (a - lim.lateral) / (lim.hombro - lim.lateral));
  };
  const enMundo = ([u, s]: Punto, h: number) => {
    const p = sec.en(s);
    const a = u / d.radio;
    const r = p.r + p.nr * h;
    return { p: new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), p.z + p.nz * h), n: new THREE.Vector3(p.nr * Math.cos(a), p.nr * Math.sin(a), p.nz) };
  };

  const taco = (fila: number, izq0: number, izq1: number, der0: number, der1: number, medios: number[]) => {
    // Contorno antihorario en (u, s): borde trasero de -s a +s... y vuelta por el borde delantero
    const atras = [izq0, ...medios.filter((m) => m > izq0 + 0.003 && m < der0 - 0.003), der0];
    const adelante = [izq1, ...medios.filter((m) => m > izq1 + 0.003 && m < der1 - 0.003), der1];
    const poli: Punto[] = [
      ...adelante.map((s): Punto => [ondas(fila + 1, s) - ranura(s) / 2, s]).reverse(),
      ...atras.map((s): Punto => [ondas(fila, s) + ranura(s) / 2, s]),
    ];
    let area = 0;
    poli.forEach((q, i) => { const b = poli[(i + 1) % poli.length]; area += q[0] * b[1] - q[1] * b[0]; });
    if (area < 0) poli.reverse();
    const borde = chaflan(poli, 0.0022 * esc);
    const anillos: [Punto[], (s: number) => number, number][] = [
      [encoger(borde, -0.0007), () => -0.0015, 0.2],
      [borde, (s) => alturaEn(s) - 0.0013, 0.72],
      [encoger(borde, 0.0004), (s) => alturaEn(s) - 0.0004, 1.0],
      [encoger(borde, 0.0014), alturaEn, 1.0],
    ];
    const n = borde.length;
    const v = anillos.map(([p, h, c]) => p.map((q) => ({ ...enMundo(q, h(q[1])), c, q })));
    const emitir = (...t: { p: THREE.Vector3; n: THREE.Vector3; c: number; q: Punto }[]) => {
      for (const { p, n: m, c, q } of t) {
        pos.push(p.x, p.y, p.z);
        nor.push(m.x, m.y, m.z);
        col.push(c, c, c);
        uv.push(q[0] / 0.05, q[1] / 0.05);
      }
    };
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < n; j++) {
        const [a, b, c, e] = [v[k][j], v[k][(j + 1) % n], v[k + 1][(j + 1) % n], v[k + 1][j]];
        const plana = new THREE.Vector3().crossVectors(b.p.clone().sub(a.p), e.p.clone().sub(a.p)).normalize();
        // Bisel: la normal pasa de la pared a la cara superior
        const mezcla = (x: typeof a, f: number) => ({ ...x, n: plana.clone().lerp(x.n, f).normalize() });
        const [f0, f1] = k === 0 ? [0, 0] : k === 1 ? [0, 0.5] : [0.5, 1];
        const [A, B, C, E] = [mezcla(a, f0), mezcla(b, f0), mezcla(c, f1), mezcla(e, f1)];
        emitir(A, B, C, A, C, E);
      }
    }
    const tapa = v[3];
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(tapa.map((x) => new THREE.Vector2(...x.q)), [])) {
      emitir(tapa[a], tapa[b], tapa[c]);
    }
  };

  const g2 = canal / 2;
  for (const fila of [0, 1]) {
    const k = (fila ? 1 : -1) * lim.vaiven * 0.75;
    const c = lim.centro;
    const v = [0];
    // Bloque central en flecha, corrido a uno y otro lado en filas alternas, dos laterales inclinados y dos hombros
    taco(fila, -c + k + g2, -c + k * 0.2 + g2, c + k - g2, c + k * 0.2 - g2, v);
    const [li, ld] = [-lim.lateral + k * 0.4, lim.lateral + k * 0.4];
    taco(fila, c + k + g2, c + k * 0.2 + g2, ld - g2, ld - g2, []);
    taco(fila, li + g2, li + g2, -c + k - g2, -c + k * 0.2 - g2, []);
    const h = lim.hombro - (fila ? 0.0035 : 0);
    taco(fila, ld + g2, ld + g2, h, h, [(ld + h) / 2]);
    taco(fila, -h, -h, li - g2, li - g2, [(li - h) / 2]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

export function crearNeumatico(padre: THREE.Object3D, d: MedidasNeumatico, mat: Materiales) {
  const sec = crearSeccion(d);
  const flanco = texturaFlanco(d, sec.medioArco);
  const gomaFlanco = new THREE.MeshStandardMaterial({ color: 0x343434, roughness: 0.8, map: flanco, bumpMap: flanco, bumpScale: 1.6 });
  pieza(padre, 'neumatico', geometriaCarcasa(d, sec), gomaFlanco);

  const gomaTacos = new THREE.MeshStandardMaterial({ color: 0x2a2a2b, roughness: 0.82, vertexColors: true, bumpMap: mat.goma.bumpMap, bumpScale: 0.5 });
  const tacos = new THREE.InstancedMesh(geometriaTacos(d, sec), gomaTacos, d.pares);
  tacos.name = 'tacos';
  tacos.castShadow = tacos.receiveShadow = true;
  const m = new THREE.Matrix4();
  for (let i = 0; i < d.pares; i++) tacos.setMatrixAt(i, m.makeRotationZ((i / d.pares) * Math.PI * 2 - Math.PI / 2));
  // Caja exacta: la que calcula three para instancias giradas sobresale varios milimetros del suelo
  tacos.boundingBox = new THREE.Box3(new THREE.Vector3(-d.radio, -d.radio, -d.medioAncho), new THREE.Vector3(d.radio, d.radio, d.medioAncho));
  padre.add(tacos);
}
