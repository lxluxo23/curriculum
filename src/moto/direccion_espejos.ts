/** Espejos angulares: carcasa con quilla diagonal, vidrio hundido, varilla recta con dos articulaciones. */
import * as THREE from 'three';
import { ambosLados, loftSuave, pieza } from './base';
import type { Lado, Px } from './base';
import type { Materiales } from './materiales';
import { V, barrido, enBar, fundir, materialSatinado, redondear, revolucion } from './direccion_comun';
import { ORIGEN_ESPEJO } from './direccion_mandos';
import { lienzo } from './texturas';

/** Contorno visto de frente: [hacia afuera, arriba]. La punta alta queda afuera y la varilla entra por D. */
const CONTORNO: Px[] = [[0.066, 0.061], [0.044, 0.0635], [-0.064, 0.026], [-0.067, -0.024], [-0.036, -0.0615], [-0.006, -0.0625], [0.061, -0.03]];
/** Quilla: diagonal desde la punta alta hasta la esquina de la varilla. */
const QUILLA = { a: [0.05, 0.05] as Px, b: [-0.05, -0.033] as Px };

/** El reflejo del estudio sale plano en un vidrio tan chico: se pinta un horizonte desenfocado y encima brilla el entorno real. */
function materialVidrio(mat: Materiales) {
  const reflejo = lienzo(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w * 0.12, h);
    ([[0, '#aeb9c4'], [0.3, '#dbe2e8'], [0.47, '#eef1f3'], [0.53, '#b4bcc3'], [0.6, '#838d95'], [0.8, '#66707a'], [1, '#4a535b']] as const).forEach(([t, k]) => g.addColorStop(t, k));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const v = c.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.68);
    v.addColorStop(0, 'rgba(10,14,18,0)');
    v.addColorStop(1, 'rgba(10,14,18,.6)');
    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
  });
  if (!reflejo) return mat.espejo;
  return new THREE.MeshPhysicalMaterial({ color: 0x6b7278, map: reflejo, emissive: 0xffffff, emissiveMap: reflejo, emissiveIntensity: 0.42, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.02 });
}

function haciaQuilla([o, y]: Px, k: number): Px {
  const { a, b } = QUILLA;
  const d: Px = [b[0] - a[0], b[1] - a[1]];
  const u = THREE.MathUtils.clamp(((o - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1);
  return [THREE.MathUtils.lerp(o, a[0] + d[0] * u, k), THREE.MathUtils.lerp(y, a[1] + d[1] * u, k)];
}

export function crearEspejos(g: THREE.Group, mat: Materiales) {
  const satinado = materialSatinado();
  const vidrio = materialVidrio(mat);
  ambosLados((s) => {
    const centro = enBar(-0.098, 0.275, s * 0.338);
    const giro = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, s * 0.16, 0.05, 'YZX')).setPosition(centro);
    const p3 = (x: number, o: number, y: number) => V(x, y, s * o).applyMatrix4(giro);
    const base = redondear(CONTORNO, 0.011, 2);
    const anillo = (x: number, k: number, quilla = 0) => base.map((p) => {
      const [o, y] = haciaQuilla([p[0] * k, p[1] * k], quilla);
      return p3(x, o, y);
    });
    // De la quilla (frente) al borde, vuelve hacia adentro y baja al fondo donde calza el vidrio
    const cascara = loftSuave([
      anillo(0.0305, 0.72, 0.97), anillo(0.0285, 0.8, 0.86), anillo(0.017, 0.93, 0.4), anillo(0.006, 0.985, 0.08), anillo(-0.004, 1), anillo(-0.0125, 1), anillo(-0.0145, 0.985),
      anillo(-0.0145, 0.955), anillo(-0.0115, 0.945), anillo(-0.011, 0.94),
    ], 2, 1, 0.5);
    pieza(g, 'espejo_carcasa', cascara, satinado);
    const cristal = loftSuave([anillo(-0.0105, 0.943), anillo(-0.0127, 0.943), anillo(-0.0134, 0.93)], 1, 1, 0.3);
    const pos = cristal.getAttribute('position');
    const uv = Array.from({ length: pos.count }, (_, i) => [0.5 - (pos.getZ(i) - centro.z) / 0.14, 0.5 + (pos.getY(i) - centro.y) / 0.14]).flat();
    cristal.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    pieza(g, 'espejo_vidrio', cristal, vidrio);
    crearVarilla(g, s, mat, p3);
  });
}

function crearVarilla(g: THREE.Group, s: Lado, mat: Materiales, p3: (x: number, o: number, y: number) => THREE.Vector3) {
  const base = ORIGEN_ESPEJO(s);
  const rotula = p3(0.013, -0.053, -0.037);
  // Tres tramos rectos: sube desde la rotula baja, quiebra y va derecho al espejo
  const codo = base.clone().add(V(0.001, 0.078, 0.003 * s));
  const cerca = rotula.clone().lerp(codo, 0.14);
  const quiebre = [codo.clone().lerp(base, 0.12), codo.clone().lerp(rotula, 0.012).add(V(0, -0.0015, 0)), codo.clone().lerp(rotula, 0.075)];
  const camino = [base, base.clone().lerp(codo, 0.5), ...quiebre, codo.clone().lerp(rotula, 0.5), cerca, rotula];
  const r: Px = [0.0052, 0.0052];
  pieza(g, 'espejo_brazo', barrido(camino, camino.map(() => r), 10, 4, V(1, 0, 0)), mat.negroMate);
  // Rotula baja: cuello, nudo con aletas y salida de la varilla
  pieza(g, 'espejo_nudo', revolucion([[0, 0.026], [0.0072, 0.026], [0.0082, 0.03], [0.0112, 0.032], [0.0125, 0.036], [0.0125, 0.044], [0.0108, 0.049], [0.0078, 0.051], [0.0066, 0.057], [0, 0.057]], 8, 0.3).translate(base.x, base.y, base.z), mat.negroMate);
  // Contratuerca, hilo a la vista y fuelle en la base
  pieza(g, 'espejo_tuerca', fundir([
    revolucion([[0, 0], [0.0095, 0], [0.0095, 0.0075], [0.0085, 0.0085], [0, 0.0085]], 6),
    revolucion([[0, 0.008], ...[0, 1, 2, 3].flatMap((i): Px[] => [[0.0058, 0.0085 + i * 0.0014], [0.0066, 0.0092 + i * 0.0014]]), [0, 0.0142]], 16),
  ]).translate(base.x, base.y + 0.001, base.z), mat.negroMate);
  pieza(g, 'espejo_guardapolvo', revolucion([[0, 0.0135], [0.0088, 0.0135], [0.0092, 0.0165], [0.0078, 0.019], [0.0086, 0.022], [0.0072, 0.0245], [0.0078, 0.0275], [0.0062, 0.034], [0, 0.034]], 20).translate(base.x, base.y, base.z), mat.goma);
  // Manguito largo que une la varilla con la carcasa
  const dir = rotula.clone().sub(cerca).normalize();
  const giro = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
  const inicio = rotula.clone().addScaledVector(dir, -0.034);
  pieza(g, 'espejo_rotula', revolucion([[0, 0], [0.0066, 0], [0.0078, 0.0015], [0.0088, 0.022], [0.0112, 0.025], [0.012, 0.034], [0.009, 0.042], [0, 0.042]], 18)
    .applyQuaternion(giro).translate(inicio.x, inicio.y, inicio.z), mat.negroMate);
}
