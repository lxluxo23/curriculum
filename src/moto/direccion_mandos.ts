/** Manubrio y mandos: punos, pinas de luces, bomba de freno, soporte de embrague, manillas y soporte de celular. */
import * as THREE from 'three';
import { ambosLados, cajaRedonda, pernos, pieza, tubo } from './base';
import type { Lado, Perno, Px } from './base';
import type { Materiales } from './materiales';
import { lienzo } from './texturas';
import { TRAZO_BAR, V, barrido, dPuno, enBar, enPuno, fundir, materialSatinado, pPuno, revolucion } from './direccion_comun';

/** Revolucion en torno al manubrio: perfil [radio, z hacia afuera] entre z0 y z1 del lado derecho. */
const anillo = (s: Lado, z: number, perfil: Px[], caras = 18) => {
  const p = s > 0 ? perfil : [...perfil].reverse().map(([r, y]): Px => [r, -y]);
  return enPuno(revolucion(p, caras).rotateX(Math.PI / 2), s, z);
};

/** Puno de goma: pestana ancha, anillos agrupados y zona central con surcos en flecha. */
function perfilPuno() {
  const p: Px[] = [[0, -0.064], [0.0235, -0.064], [0.0245, -0.0625], [0.0245, -0.0605], [0.023, -0.059], [0.0172, -0.057]];
  const costillas = (desde: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const z = desde + i * 0.0048;
      p.push([0.0166, z], [0.0182, z + 0.0008], [0.0182, z + 0.003], [0.0166, z + 0.0038]);
    }
  };
  costillas(-0.0505, 2);
  p.push([0.0168, -0.04], [0.0178, -0.037], [0.0184, 0], [0.0178, 0.037], [0.0168, 0.04]);
  costillas(0.0425, 1);
  p.push([0.0172, 0.0535], [0.0192, 0.0555], [0.0192, 0.06], [0.0178, 0.062], [0, 0.062]);
  return p;
}

function materialSurcos(mat: Materiales) {
  const m = mat.goma.clone();
  const t = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#000';
    c.lineWidth = 9;
    c.lineJoin = 'round';
    for (const y of [40, 78, 116, 154, 192]) {
      c.beginPath(); c.moveTo(w * 0.12, y + 46); c.lineTo(w / 2, y - 24); c.lineTo(w * 0.88, y + 46); c.stroke();
    }
  }, false);
  if (t) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  m.bumpMap = t;
  m.bumpScale = 4;
  m.roughness = 0.8;
  return m;
}

/** Etiqueta del mando izquierdo con los simbolos de sus botones. */
function materialSimbolos() {
  const map = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#17181a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = '#e9ebee';
    c.lineWidth = 7;
    c.font = 'bold 40px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText('HI', 50, 52); c.fillText('LO', 206, 52);
    for (const d of [-1, 1]) { // flechas de intermitentes
      c.beginPath(); c.moveTo(128 + d * 116, 146); c.lineTo(128 + d * 84, 124); c.lineTo(128 + d * 84, 168); c.fill();
    }
    c.fillText('HORN', 128, 240);
  });
  return new THREE.MeshStandardMaterial({ color: map ? 0xffffff : 0x17181a, map, roughness: 0.7 });
}

/** Pina de mandos: dos medias carcasas con junta, tornillos y botones hacia el piloto. */
function crearPina(g: THREE.Group, s: Lado, mat: Materiales, tornillos: Perno[]) {
  const Z = 0.264;
  const der = s > 0;
  pieza(g, 'mando', fundir([
    enPuno(cajaRedonda(0.03, 0.05, 0.037, 0.011, 2).translate(0.0145, 0.001, 0), s, Z),
    enPuno(cajaRedonda(0.031, 0.05, 0.037, 0.008, 2).translate(-0.0155, 0.001, 0), s, Z),
    enPuno(cajaRedonda(0.05, 0.044, 0.034, 0.009, 2).translate(0, 0.001, 0), s, Z),
    anillo(s, Z, [[0, -0.024], [0.0165, -0.024], [0.0175, -0.0225], [0.0175, 0.02], [0, 0.02]]),
  ]), mat.negroMate);
  const cara = -0.0312;
  const etiqueta = new THREE.BoxGeometry(0.027, 0.036, 0.0016).rotateY(-Math.PI / 2).translate(cara - 0.0014, 0.001, 0);
  const base = cajaRedonda(0.004, 0.038, 0.029, 0.0018, 1).translate(cara + 0.0005, 0.001, 0);
  pieza(g, 'mando_placa', enPuno(fundir([base]), s, Z), mat.negroMate);
  if (!der) pieza(g, 'mando_simbolos', enPuno(etiqueta, s, Z), materialSimbolos());
  const boton = (x: number, y: number, z: number, a: number, b: number, c: number) => enPuno(cajaRedonda(a, b, c, 0.0018, 2).translate(x, y, z), s, Z);
  const redondo = (y: number, z: number, r: number, alto: number) =>
    enPuno(revolucion([[0, 0], [r, 0], [r, alto - 0.001], [r - 0.001, alto], [0, alto]], 20).rotateZ(Math.PI / 2).translate(cara - 0.001, y, z), s, Z);
  if (der) {
    // Corte: balancin rojo sobre el canto de arriba; partida: tecla roja cuadrada abajo
    const rojo = mat.rojo.clone();
    rojo.color.set(0xe01c22);
    const inclinado = (geo: THREE.BufferGeometry, giro: number, x: number, y: number) => enPuno(geo.rotateZ(giro).translate(x, y, 0), s, Z);
    pieza(g, 'boton_corte', fundir([
      inclinado(cajaRedonda(0.019, 0.009, 0.0205, 0.003, 2), 0.62, -0.0215, 0.0245), inclinado(cajaRedonda(0.01, 0.0095, 0.0185, 0.003, 2), 0.2, -0.0135, 0.0285),
    ]), rojo);
    pieza(g, 'boton_partida', boton(cara - 0.0025, -0.0145, 0.002, 0.009, 0.0105, 0.0125), rojo);
  } else {
    pieza(g, 'boton_luces', boton(cara - 0.003, 0.0098, 0, 0.007, 0.0055, 0.011), mat.negroBrillo);
    pieza(g, 'boton_intermitentes', boton(cara - 0.004, 0.0012, 0, 0.009, 0.0048, 0.009), mat.gris);
    pieza(g, 'boton_bocina', redondo(-0.0066, 0, 0.0036, 0.004), mat.negroBrillo);
  }
  for (const z of [-0.011, 0.011]) tornillos.push({ pos: pPuno(s, Z + z, 0.012, -0.0242), normal: dPuno(s, 0, -1) });
}

/** Manilla forjada: muneca ancha en el pivote, hoja curva y bola en la punta. */
function crearManilla(g: THREE.Group, s: Lado, mat: Materiales, satinado: THREE.Material) {
  const m = (z: number, x: number) => pPuno(s, z, x, 0.004 - x * 0.28);
  const hoja = barrido(
    [m(0.207, 0.031), m(0.225, 0.037), m(0.25, 0.05), m(0.29, 0.0535), m(0.335, 0.049), m(0.375, 0.0505), m(0.392, 0.056)],
    [[0.0075, 0.0045], [0.0085, 0.005], [0.0065, 0.0052], [0.0058, 0.0058], [0.0052, 0.006], [0.0045, 0.0052], [0.004, 0.0042]], 9, 3,
  );
  const punta = m(0.396, 0.0575);
  pieza(g, 'manilla', fundir([hoja, new THREE.SphereGeometry(0.0078, 16, 12).translate(punta.x, punta.y, punta.z)]), satinado);
  const pivote = pPuno(s, 0.214, 0.033);
  pieza(g, 'manilla_pivote', enPuno(revolucion([[0, -0.0135], [0.0058, -0.0135], [0.0058, -0.0095], [0.0042, -0.009], [0.0042, 0.0095], [0.0068, 0.0098], [0.0068, 0.0132], [0.006, 0.014], [0, 0.014]], 16).rotateZ(-0.27).translate(0.033, -0.005, 0), s, 0.214), mat.acero);
  return pivote;
}

/** Abrazadera comun de ambos lados: aprieta el manubrio, sostiene manilla y espejo. */
function crearSoporteManilla(g: THREE.Group, s: Lado, mat: Materiales, tornillos: Perno[]) {
  const Z = 0.218;
  const horquillita = (y: number) => cajaRedonda(0.028, 0.005, 0.026, 0.002, 1).rotateZ(-0.27).translate(0.029, y, -0.004 * s);
  pieza(g, 'soporte_manilla', fundir([
    anillo(s, Z, [[0.0122, -0.0125], [0.0175, -0.0125], [0.0185, -0.0115], [0.0185, 0.0115], [0.0175, 0.0125], [0.0122, 0.0125]]),
    enPuno(cajaRedonda(0.012, 0.043, 0.024, 0.0035, 1).translate(-0.0125, 0, 0), s, Z),
    enPuno(cajaRedonda(0.022, 0.026, 0.024, 0.005, 1).translate(0.0145, 0.0015, 0), s, Z),
    enPuno(horquillita(0.0055), s, Z), enPuno(horquillita(-0.0125), s, Z),
    // Boton roscado del espejo
    enPuno(revolucion([[0, 0.004], [0.0095, 0.004], [0.0095, 0.0245], [0.0085, 0.026], [0, 0.026]], 20).translate(0.019, 0, 0), s, Z),
  ]), mat.negroMate);
  for (const y of [-0.0165, 0.0165]) tornillos.push({ pos: pPuno(s, Z, -0.0185, y), normal: dPuno(s, -1, 0) });
}

/** Bomba de freno con deposito, tapa atornillada y mirilla. */
function crearBomba(g: THREE.Group, mat: Materiales, tornillos: Perno[]) {
  const s: Lado = 1;
  const cuerpo = revolucion([[0, -0.042], [0.0075, -0.042], [0.0085, -0.04], [0.0085, -0.034], [0.0112, -0.033], [0.0112, 0.03], [0.0095, 0.032], [0, 0.032]], 22).rotateX(Math.PI / 2).translate(0.0275, 0.0035, 0);
  pieza(g, 'bomba_freno', fundir([
    enPuno(cuerpo, s, 0.196),
    enPuno(cajaRedonda(0.024, 0.02, 0.03, 0.004, 2).translate(0.0275, 0.017, 0), s, 0.178),
    enPuno(cajaRedonda(0.043, 0.027, 0.05, 0.0065, 2).translate(0.0245, 0.0335, 0), s, 0.176),
  ]), mat.negroMate);
  pieza(g, 'bomba_tapa', enPuno(fundir([
    cajaRedonda(0.0465, 0.004, 0.0535, 0.0018, 2).translate(0.0245, 0.0482, 0),
    cajaRedonda(0.042, 0.0055, 0.049, 0.0025, 2).translate(0.0245, 0.0512, 0),
  ]), s, 0.176), mat.negroBrillo);
  const texto = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#101113';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9ccd0';
    c.textAlign = 'center';
    c.font = 'bold 30px Arial, sans-serif';
    c.fillText('BRAKE FLUID', w / 2, 74);
    c.font = 'bold 58px Arial, sans-serif';
    c.fillText('DOT 4', w / 2, 142);
    c.font = '20px Arial, sans-serif';
    c.fillText('USE ONLY FROM A', w / 2, 186);
    c.fillText('SEALED CONTAINER', w / 2, 212);
  });
  pieza(g, 'bomba_etiqueta', enPuno(new THREE.BoxGeometry(0.031, 0.026, 0.0016).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2).translate(0.0245, 0.054, 0), s, 0.176), new THREE.MeshStandardMaterial({ color: texto ? 0xffffff : 0x101113, map: texto, roughness: 0.5 }));
  for (const x of [-0.0165, 0.0165]) for (const z of [-0.019, 0.019]) tornillos.push({ pos: pPuno(s, 0.176 + z, 0.0245 + x, 0.0548), normal: dPuno(s, 0, 1) });
  const mirilla = (perfil: Px[]) => enPuno(revolucion(perfil, 22).rotateZ(Math.PI / 2).translate(0.003, 0.034, 0), s, 0.176);
  pieza(g, 'bomba_mirilla_aro', mirilla([[0, -0.002], [0.0082, -0.002], [0.0082, 0.0014], [0.0062, 0.0014], [0.0062, 0.0006], [0, 0.0006]]), mat.acero);
  pieza(g, 'bomba_mirilla', mirilla([[0, 0], [0.0061, 0], [0.0061, 0.001], [0, 0.0018]]), mat.grafito);
}

/** Regulador surcos del cable de embrague, con fuelle de goma. */
function crearReguladorEmbrague(g: THREE.Group, mat: Materiales) {
  const perfil: Px[] = [[0, 0], [0.0052, 0], [0.0052, 0.008]];
  for (let i = 0; i < 4; i++) perfil.push([0.0092, 0.008 + i * 0.0028], [0.0092, 0.0098 + i * 0.0028], [0.0082, 0.0104 + i * 0.0028]);
  perfil.push([0.0055, 0.0195], [0.0055, 0.026], [0, 0.026]);
  pieza(g, 'embrague_regulador', enPuno(revolucion(perfil, 18).rotateX(Math.PI / 2).translate(0.029, 0.0015, 0), -1, 0.209), mat.goma);
}

/** Soporte de celular: placa con dos mordazas y perilla, tomado del manubrio con abrazadera y brazo. */
function crearSoporteCelular(g: THREE.Group, mat: Materiales, tornillos: Perno[]) {
  // Marco paralelo a la cara del tablero: x derecha, y arriba, z hacia el piloto
  const [B, N] = [V(Math.sin(0.95), Math.cos(0.95), 0), V(-Math.cos(0.95), Math.sin(0.95), 0)];
  const marco = new THREE.Matrix4().makeBasis(V(0, 0, 1), B, N).setPosition(0.337, 1.166, 0.124);
  const caja = (x: number, y: number, z: number, px: number, py: number, pz: number, r = 0.002) => cajaRedonda(x, y, z, r, 1).translate(px, py, pz).applyMatrix4(marco);
  pieza(g, 'celular_placa', caja(0.047, 0.066, 0.007, 0, 0, 0, 0.0034), mat.negroMate);
  pieza(g, 'celular_mordazas', fundir([-1, 1].flatMap((s) => [
    // Pared con labio que abraza el teléfono, pestaña al pie y corredera tras la placa
    caja(0.0045, 0.086, 0.021, s * 0.0375, 0.001, 0.0045),
    caja(0.0075, 0.07, 0.004, s * 0.0345, -0.007, 0.0135, 0.0018),
    caja(0.0125, 0.006, 0.0175, s * 0.0325, -0.039, 0.0045),
    caja(0.034, 0.011, 0.0045, s * 0.0225, s * 0.013, -0.0052, 0.0015),
  ])), mat.negroMate);
  const perilla: Px[] = [[0, 0], [0.0045, 0], [0.0045, 0.005], [0.0095, 0.006], [0.0105, 0.007], [0.0105, 0.0145], [0.0095, 0.0158], [0, 0.0158]];
  pieza(g, 'celular_perilla', revolucion(perilla, 10, 0.4).rotateZ(-Math.PI / 2).translate(0.039, 0.013, 0.001).applyMatrix4(marco), mat.goma);

  const eje = TRAZO_BAR[1].clone().sub(TRAZO_BAR[0]).normalize();
  const c = TRAZO_BAR[0].clone().lerp(TRAZO_BAR[1], 0.72);
  const enAro = (geo: THREE.BufferGeometry) => {
    const frente = V(eje.z, 0, -eje.x).normalize();
    return geo.applyMatrix4(new THREE.Matrix4().makeBasis(frente, eje.clone().cross(frente), eje).setPosition(enBar(c.x, c.y, c.z)));
  };
  const nudo = V(-0.012, -0.021, -0.012).applyMatrix4(marco);
  const base = enBar(c.x + 0.001, c.y + 0.0135, c.z); // hundida en el aro
  pieza(g, 'celular_brazo', fundir([
    enAro(revolucion([[0.0118, -0.008], [0.0172, -0.008], [0.018, -0.007], [0.018, 0.007], [0.0172, 0.008], [0.0118, 0.008]], 22).rotateX(Math.PI / 2)),
    enAro(cajaRedonda(0.014, 0.014, 0.016, 0.0025, 1).translate(-0.0205, -0.002, 0)),
    barrido([base, base.clone().lerp(nudo, 0.45).add(V(-0.006, 0.006, 0)), nudo], [[0.0085, 0.0065], [0.0075, 0.0055], [0.0095, 0.006]], 10, 4),
    revolucion([[0, -0.006], [0.012, -0.006], [0.014, -0.004], [0.014, 0.009], [0, 0.009]], 20).rotateX(Math.PI / 2).translate(-0.012, -0.021, -0.011).applyMatrix4(marco),
  ]), mat.negroMate);
  const perno = new THREE.BufferGeometry().setFromPoints([V(-0.0215, 0.0052, 0)]);
  tornillos.push({ pos: new THREE.Vector3().fromBufferAttribute(enAro(perno).getAttribute('position'), 0), normal: V(0, 1, 0) });
}

export function crearMandos(g: THREE.Group, mat: Materiales) {
  const lado = (s: Lado) => TRAZO_BAR.map((p) => enBar(p.x, p.y, p.z * s));
  pieza(g, 'manubrio', tubo([...lado(-1).reverse(), enBar(0, 0, 0), ...lado(1)], 0.0125, 14, 5), mat.negroBrillo);
  const surcos = materialSurcos(mat);
  const satinado = materialSatinado();
  const tornillos: Perno[] = [];
  ambosLados((s) => {
    const geo = anillo(s, 0.347, perfilPuno(), 16);
    const uv = geo.getAttribute('uv');
    const largo = geo.getAttribute('position');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, (Math.abs(largo.getZ(i)) - 0.305) / 0.084);
    pieza(g, 'empunadura', geo, surcos);
    pieza(g, 'contrapeso', anillo(s, 0.424, [[0, -0.018], [0.0145, -0.018], [0.0162, -0.0165], [0.0168, 0.014], [0.0155, 0.018], [0.0125, 0.0195], [0.0078, 0.0195], [0.0074, 0.0165], [0, 0.0165]], 24), mat.negroMate);
    pieza(g, 'tapa_punta', anillo(s, 0.424, [[0, 0.012], [0.007, 0.012], [0.007, 0.0205], [0.0062, 0.0212], [0.0036, 0.0212], [0.0036, 0.0175], [0, 0.0175]], 20), mat.acero);
    crearPina(g, s, mat, tornillos);
    crearSoporteManilla(g, s, mat, tornillos);
    crearManilla(g, s, mat, satinado);
  });
  crearBomba(g, mat, tornillos);
  crearReguladorEmbrague(g, mat);
  crearSoporteCelular(g, mat, tornillos);
  pernos(g, 'tornillos_mandos', tornillos, mat.acero, 0.0028, 'allen');
}
export const ORIGEN_ESPEJO = (s: Lado) => pPuno(s, 0.218, 0.019, 0.024);
