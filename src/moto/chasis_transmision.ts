/** Transmision: cadena de rodillos eslabon por eslabon, pinon, corona, guias y cubrecadena. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EJE_TRA, barra, cajaRedonda, loftSuave, pernos, pieza, pt } from './base';
import type { Perno } from './base';
import { V, base3, buje, instanciar, juntar } from './chasis_util';
import type { MaterialesChasis } from './chasis';

const ZC = -0.083;
const PASO = 0.015875; // cadena 520
const DIENTES = { corona: 40, pinon: 14 };
const PINON = pt(281, 236);
const radioPrimitivo = (n: number) => PASO / (2 * Math.sin(Math.PI / n));
const [RC, RP] = [radioPrimitivo(DIENTES.corona), radioPrimitivo(DIENTES.pinon)];

const vector = PINON.clone().sub(EJE_TRA);
const DIR = Math.atan2(vector.y, vector.x);
const ABRAZO = Math.PI / 2 - Math.asin((RC - RP) / Math.hypot(vector.x, vector.y));
const enCirculo = (c: THREE.Vector3, r: number, a: number) => V(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, ZC);

/** Tramo recto entre coronas. t = 0 en la rueda; `sep` = distancia extra hacia afuera de la cadena. */
function tramo(arriba: boolean, t: number, sep = 0) {
  const a = DIR + (arriba ? ABRAZO : -ABRAZO);
  const p = enCirculo(EJE_TRA, RC + sep, a).lerp(enCirculo(PINON, RP + sep, a), t);
  if (!arriba) p.y -= 0.007 * 4 * t * (1 - t); // caida natural del ramal inferior
  return p;
}

export function crearTransmision(g: THREE.Group, mat: MaterialesChasis) {
  cadena(g, mat);
  corona(g, mat);
  const soportes = [guias(g, mat), cubrecadena(g, mat)];
  juntar(g, 'soportes_guardacadena', soportes.flatMap((q) => q.chapas), mat.basculante);
  pernos(g, 'perno_guardacadena', soportes.flatMap((q) => q.tornillos), mat.acero, 0.0044);
}

function cadena(g: THREE.Group, mat: MaterialesChasis) {
  const N = 60;
  const serie = (f: (t: number) => THREE.Vector3) => Array.from({ length: N }, (_, i) => f(i / N));
  const arco = (c: THREE.Vector3, r: number, desde: number, hasta: number) => serie((t) => enCirculo(c, r, desde + (hasta - desde) * t));
  const lazo = new THREE.CurvePath<THREE.Vector3>();
  const puntos = [
    ...arco(EJE_TRA, RC, DIR + ABRAZO, DIR + 2 * Math.PI - ABRAZO),
    ...serie((t) => tramo(false, t)),
    ...arco(PINON, RP, DIR - ABRAZO, DIR + ABRAZO),
    ...serie((t) => tramo(true, 1 - t)),
  ];
  puntos.forEach((p, i) => lazo.add(new THREE.LineCurve3(p, puntos[(i + 1) % puntos.length])));
  const total = 2 * Math.round(lazo.getLength() / PASO / 2);
  const pasadores = lazo.getSpacedPoints(total).slice(0, total);

  // Placa en forma de ocho
  const forma = (r: number, cintura: number) => {
    const m = PASO / 2;
    const punta = (cx: number, desde: number) => [0, 1, 2, 3].map((k) => {
      const a = desde + (k / 3) * Math.PI;
      return new THREE.Vector2(cx + Math.cos(a) * r, Math.sin(a) * r);
    });
    return new THREE.Shape([...punta(m, -Math.PI / 2), new THREE.Vector2(0, cintura), ...punta(-m, Math.PI / 2), new THREE.Vector2(0, -cintura)]);
  };
  const placas = (z: number) => [z, -z].map((c) =>
    new THREE.ExtrudeGeometry(forma(0.0071, 0.0056), { depth: 0.0019, bevelEnabled: false }).translate(0, 0, c - 0.00095));
  const enPasadores = (r: number, largo: number, caras: number) => [-1, 1].map((k) => new THREE.CylinderGeometry(r, r, largo, caras, 1, r > 0.004).rotateX(Math.PI / 2).translate((k * PASO) / 2, 0, 0));
  const interior = mergeGeometries([...placas(0.0046), ...enPasadores(0.0051, 0.0078, 6)].map((q) => q.index ? q.toNonIndexed() : q));
  const exterior = mergeGeometries([...placas(0.0067), ...enPasadores(0.0028, 0.0176, 5)].map((q) => q.index ? q.toNonIndexed() : q));

  const matrices: THREE.Matrix4[][] = [[], []];
  pasadores.forEach((p, i) => {
    const q = pasadores[(i + 1) % total];
    const x = q.clone().sub(p);
    const estira = x.length() / PASO;
    x.normalize();
    matrices[i % 2].push(base3(p.clone().lerp(q, 0.5), x, V(-x.y, x.x, 0)).scale(V(estira, 1, 1)));
  });
  instanciar(g, 'cadena_eslabon_interior', interior, mat.cadena, matrices[0]);
  instanciar(g, 'cadena_eslabon_exterior', exterior, mat.cadenaExterior, matrices[1]);
}

/** Rueda dentada en el plano XY, con los valles centrados en `fase`. */
function dentada(n: number, fase: number, grosor: number, agujeros: THREE.Path[]) {
  const r = radioPrimitivo(n);
  const puntos: THREE.Vector2[] = [];
  for (let i = 0; i < n; i++) {
    const a = fase + (i / n) * Math.PI * 2;
    const [cx, cy, valle] = [Math.cos(a), Math.sin(a), 0.0054];
    for (const q of [-1.6, -0.55, 0.55, 1.6]) {
      const [radial, tang] = [r - Math.cos(q) * valle, Math.sin(q) * valle];
      puntos.push(new THREE.Vector2(cx * radial - cy * tang, cy * radial + cx * tang));
    }
    for (const q of [0.4, 0.6]) {
      const b = a + (q / n) * Math.PI * 2;
      puntos.push(new THREE.Vector2(Math.cos(b) * (r + 0.0042), Math.sin(b) * (r + 0.0042)));
    }
  }
  const forma = new THREE.Shape(puntos);
  forma.holes.push(...agujeros);
  return new THREE.ExtrudeGeometry(forma, { depth: grosor, bevelEnabled: false }).translate(0, 0, -grosor / 2);
}

function corona(g: THREE.Group, mat: MaterialesChasis) {
  const circulo = (x: number, y: number, r: number, n = 14) =>
    new THREE.Path(Array.from({ length: n }, (_, i) => new THREE.Vector2(x + Math.cos((-i / n) * 2 * Math.PI) * r, y + Math.sin((-i / n) * 2 * Math.PI) * r)));
  // Ventanas de alivianado curvas, separadas por seis brazos
  const ventana = (a0: number) => {
    const [r0, r1, m] = [0.066, 0.0865, 0.36];
    const arco = (r: number, d: number, h: number) => Array.from({ length: 8 }, (_, i) => {
      const a = a0 + d + ((h - d) * i) / 7;
      return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    });
    return new THREE.Path([...arco(r1, m, -m), ...arco((r0 + r1) / 2, -m - 0.05, -m - 0.05).slice(0, 1), ...arco(r0, -m, m), ...arco((r0 + r1) / 2, m + 0.05, m + 0.05).slice(0, 1)]);
  };
  const seis = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2);
  const agujeros = [circulo(0, 0, 0.036, 28), ...seis.map((a) => ventana(a + Math.PI / 6)), ...seis.map((a) => circulo(Math.cos(a) * 0.0765, Math.sin(a) * 0.0765, 0.0055, 10))];
  pieza(g, 'corona', dentada(DIENTES.corona, DIR + ABRAZO, 0.0066, agujeros), mat.corona, V(EJE_TRA.x, EJE_TRA.y, ZC));

  // Pernos al portacorona de seis lobulos, que pertenece a la rueda
  const lista: Perno[] = seis.map((a) => ({ pos: V(EJE_TRA.x + Math.cos(a) * 0.049, EJE_TRA.y + Math.sin(a) * 0.049, ZC - 0.0045), normal: V(0, 0, -1) }));
  pernos(g, 'perno_corona', lista, mat.acero, 0.0062);

  pieza(g, 'pinon', dentada(DIENTES.pinon, DIR - ABRAZO, 0.0068, [circulo(0, 0, 0.011, 14)]), mat.corona, V(PINON.x, PINON.y, ZC));
  pieza(g, 'eje_pinon', buje(V(PINON.x, PINON.y, -0.05), V(PINON.x, PINON.y, -0.098), 0.0135), mat.acero);
}

/** Patin de goma alrededor del pivote y guia inferior de la cadena. */
function guias(g: THREE.Group, mat: MaterialesChasis) {
  const tira = (px: number, py: number, nx: number, ny: number) => {
    const c = pt(px, py, ZC);
    const n = V(nx, -ny, 0).normalize();
    return ([[-0.0115, -0.002], [-0.0115, 0.0045], [-0.0085, 0.0058], [0.0085, 0.0058], [0.0115, 0.0045], [0.0115, -0.002]] as const)
      .map(([z, e]) => c.clone().addScaledVector(n, e).setZ(ZC + z));
  };
  const patin = loftSuave([
    tira(229, 237, -0.1, -1), tira(240, 235.2, -0.1, -1), tira(252, 234, -0.05, -1), tira(265, 233.4, 0, -1), tira(269.5, 238, 1, 0),
    tira(265, 242.6, 0, 1), tira(252, 243.9, -0.05, 1), tira(240, 246, -0.12, 1), tira(230, 247.7, -0.12, 1),
  ], 3, 1, 0.5);
  pieza(g, 'patin_cadena', patin, mat.patin);

  // Guia inferior: soporte de chapa al brazo y taco de goma con canal
  const c = tramo(false, 0.31);
  const u = tramo(false, 0.33).sub(tramo(false, 0.29)).normalize();
  const n = V(-u.y, u.x, 0);
  const caja = (x: number, y: number, z: number, dx: number, dy: number, dz: number) =>
    cajaRedonda(x, y, z, 0.002, 1).applyMatrix4(base3(c.clone().addScaledVector(u, dx).addScaledVector(n, dy).add(V(0, 0, dz)), u, n));
  juntar(g, 'guia_cadena', [caja(0.058, 0.03, 0.0055, 0, 0.002, 0.0135), caja(0.058, 0.03, 0.0055, 0, 0.002, -0.0135), caja(0.058, 0.006, 0.032, 0, -0.0125, 0)], mat.patin);
  const ala = c.clone().setZ(ZC - 0.0165);
  const sube = ala.clone().add(V(0.004, 0.062, -0.0115));
  const chapas: THREE.BufferGeometry[] = [
    barra(ala.clone().add(V(-0.018, 0.004, 0)), sube.clone().add(V(-0.008, 0, 0)), 0.0036),
    barra(ala.clone().add(V(0.018, 0.004, 0)), sube.clone().add(V(0.008, 0, 0)), 0.0036),
  ];
  const tornillos: Perno[] = [-0.018, 0.018].map((d) => ({ pos: ala.clone().addScaledVector(u, d).add(V(0, 0.002, -0.002)), normal: V(0, 0, -1) }));
  return { chapas, tornillos };
}

/** Cubrecadena estampado: techo sobre el ramal superior y faldon exterior, con dos soportes. */
function cubrecadena(g: THREE.Group, mat: MaterialesChasis) {
  const E = 0.0022;
  // Seccion en L: [z desde el centro de la cadena, altura]; z negativo = hacia afuera
  const perfil = (faldon: number) => [
    [0.0135, -0.004], [0.0135, E], [-0.011, E], [-0.0148, E - 0.0022], [-0.0166, -0.004], [-0.0166, -faldon], [-0.0166 + E, -faldon], [-0.0166 + E, -0.004], [-0.0122, -0.0005], [0.0113, -0.0005], [0.0113, -0.004],
  ];
  const anillo = (p: THREE.Vector3, n: THREE.Vector3, faldon: number) =>
    perfil(faldon).map(([z, h]) => p.clone().addScaledVector(n, h).setZ(ZC + z));
  const SEP = 0.0155;
  const atras = [0.95, 0.62, 0.3].map((d) => {
    const a = DIR + ABRAZO + d;
    return anillo(enCirculo(EJE_TRA, RC + SEP, a), V(Math.cos(a), Math.sin(a), 0), 0.012 + 0.012 * (1 - d));
  });
  const n = V(Math.cos(DIR + ABRAZO), Math.sin(DIR + ABRAZO), 0);
  const recto = [0.04, 0.2, 0.42, 0.56, 0.62].map((t, i) => anillo(tramo(true, t, SEP), n, [0.026, 0.027, 0.024, 0.017, 0.008][i]));
  pieza(g, 'cubrecadena', loftSuave([...atras, ...recto], 3, 1, 0.45), mat.plastico);

  // Soportes al brazo izquierdo
  const lista: Perno[] = [];
  const soportes = [0.14, 0.44].map((t) => {
    const p = tramo(true, t, SEP).setZ(ZC - 0.0172);
    p.addScaledVector(n, -0.012);
    lista.push({ pos: p.clone().add(V(0, 0, -0.003)), normal: V(0, 0, -1) });
    const px = p.x;
    const yBrazo = THREE.MathUtils.lerp(0.352, 0.372, THREE.MathUtils.smoothstep(px, -0.63, -0.42));
    const largo = p.y - yBrazo + 0.02;
    return cajaRedonda(0.016, largo, 0.003, 0.0014, 1).translate(px, yBrazo + largo / 2 - 0.008, ZC - 0.0184);
  });
  return { chapas: soportes, tornillos: lista };
}
