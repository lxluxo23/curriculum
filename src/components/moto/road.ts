// The road at dusk: the same sky, mountains and lilac asphalt as the window in "Fuera de horario".
// Everything is generated; nothing is downloaded.
import * as THREE from 'three';
import { azar } from '../../moto/texturas';

/** Metres after which the scrolling ground repeats. A multiple of the dash and post spacing. */
const LOOP = 1200;
const POST_GAP = 12;
const REACH = 48;

const FAR = 70;
const HAZE = 0x565585;
/** Where the sun went down, seen from above: behind the bike from the opening camera. */
export const SUNSET = new THREE.Vector3(-0.62, 0, -0.78).normalize();

const srgb = (hex: number) => ({ value: new THREE.Color(hex) });

function createSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: srgb(0x3d4a8c),
      mid: srgb(0x8b77a8),
      low: srgb(0xeaa27e),
      sun: srgb(0xf7cf97),
      sunset: { value: SUNSET },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 top, mid, low, sun, sunset;
      void main() {
        vec3 d = normalize(vDir);
        float side = 0.5 + 0.5 * dot(normalize(d.xz), sunset.xz);
        float h = max(d.y, 0.0) / mix(0.62, 1.0, side);
        vec3 c = mix(low, mid, smoothstep(0.04, 0.2, h));
        c = mix(c, top, smoothstep(0.16, 0.5, h));
        c = mix(c, sun, (1.0 - smoothstep(0.0, 0.13, h)) * smoothstep(0.55, 1.0, side));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(FAR + 20, 48, 24), mat);
  sky.renderOrder = -3;

  const rand = azar(7);
  const at = new Float32Array(260 * 3);
  for (let i = 0; i < at.length; i += 3) {
    const a = rand() * Math.PI * 2;
    const y = 0.17 + rand() * 0.8;
    const r = Math.sqrt(1 - y * y);
    at.set([Math.cos(a) * r * FAR, y * FAR, Math.sin(a) * r * FAR], i);
  }
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)),
    new THREE.PointsMaterial({ color: 0xfff6dc, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false, depthWrite: false, toneMapped: false }),
  );
  stars.renderOrder = -2;
  return [sky, stars];
}

/** Extra points between two corners of a ridge, for the ragged edge of the snow. */
const FINE = 2;

/** A closed ring of paper-cut mountains; with `snow`, the high parts wear a white cap. */
function createRange(seed: number, radius: number, base: number, height: number, peaks: number, color: number, snow?: number) {
  const rand = azar(seed);
  const knots = Array.from({ length: peaks * 2 }, (_, i) => base + (i % 2 ? 0.45 + rand() * 0.55 : rand() * 0.35) * height);
  const rough = Array.from({ length: peaks * 8 }, () => (rand() - 0.5) * height * 0.09);
  const cut = Array.from({ length: peaks * 8 * FINE }, () => (rand() ** 2 * 0.3 - 0.06) * height);
  const steps = peaks * 8 * FINE;
  const around = (list: number[], i: number) => list[((i % list.length) + list.length) % list.length];
  const along = (list: number[], x: number) => {
    const k = Math.floor(x);
    return THREE.MathUtils.lerp(around(list, k), around(list, k + 1), x - k);
  };
  const top = (i: number) => along(knots, i / FINE / 4) + along(rough, i / FINE);
  const strip = (hi: (i: number) => number, lo: (i: number) => number, r: number, hex: number) => {
    const pos: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const [x, z, k] = [Math.cos(a) * r, Math.sin(a) * r, i % steps];
      pos.push(x, hi(k), z, x, Math.min(lo(k), hi(k)), z);
      if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setIndex(index);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, fog: false, toneMapped: false }));
  };
  const range = [strip(top, () => -4, radius, color)];
  if (snow) range.push(strip(top, (i) => base + height * 0.56 - around(cut, i), radius - 0.3, snow));
  return range;
}

/** Asphalt, painted lines, gravel, the pool of the headlight and the bike's own shadow, in one shader. */
function createGround() {
  const uniforms = {
    travel: { value: 0 },
    lamp: { value: 0 },
    asphalt: srgb(0x4b4a68),
    gravel: srgb(0x6b6078),
    paint: srgb(0xe9e0cf),
    yellow: srgb(0xe3b34f),
    haze: srgb(HAZE),
    beam: srgb(0xfff2b8),
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec3 vPos; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec3 vPos;
      uniform float travel, lamp;
      uniform vec3 asphalt, gravel, paint, yellow, haze, beam;
      float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
      // Value noise that repeats with the ground
      float noise(vec2 p, float scale) {
        p *= scale;
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float w = ${LOOP.toFixed(1)} * scale;
        float x0 = mod(i.x, w), x1 = mod(i.x + 1.0, w);
        return mix(mix(hash(vec2(x0, i.y)), hash(vec2(x1, i.y)), f.x), mix(hash(vec2(x0, i.y + 1.0)), hash(vec2(x1, i.y + 1.0)), f.x), f.y);
      }
      float band(float v, float centre, float half_) { float e = fwidth(v) + 0.004; return 1.0 - smoothstep(half_ - e, half_ + e, abs(v - centre)); }
      float blob(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return exp(-dot(q, q)); }
      void main() {
        vec2 g = vec2(vPos.x + travel, vPos.z);
        float away = distance(vPos, cameraPosition);
        float fine = 1.0 - smoothstep(3.0, 16.0, away);
        float grain = (noise(g, 70.0) - 0.5) * fine + (noise(g, 9.0) - 0.5) * 0.5;
        float patches = noise(g, 1.0) - 0.5;
        float edge = vPos.z + (noise(g, 3.0) - 0.5) * 0.22;
        float road = band(edge, -1.6, 3.5);
        vec3 c = mix(gravel * (1.0 + grain * 0.75 + patches * 0.3), asphalt * (1.0 + grain * 0.4 + patches * 0.16), road);
        float worn = 0.72 + 0.28 * smoothstep(0.25, 0.6, noise(g, 24.0));
        float dash = band(mod(g.x, 6.0), 1.2, 1.2);
        c = mix(c, yellow * 0.8, band(vPos.z, -1.6, 0.06) * dash * worn);
        c = mix(c, paint * 0.72, (band(vPos.z, 1.45, 0.05) + band(vPos.z, -4.65, 0.05)) * worn);
        // Shadow: the whole bike, soft, and the two tyres
        vec2 p = vPos.xz;
        c *= 1.0 - 0.62 * blob(p, vec2(-0.05, 0.02), vec2(1.0, 0.4));
        c *= 1.0 - 0.75 * blob(p, vec2(0.7, 0.0), vec2(0.15, 0.06));
        c *= 1.0 - 0.75 * blob(p, vec2(-0.7, 0.0), vec2(0.15, 0.07));
        // Headlight
        float ahead = vPos.x - 0.9;
        float across = vPos.z / (0.3 + 0.24 * max(ahead, 0.0));
        float pool = smoothstep(0.2, 2.2, ahead) * exp(-max(ahead - 2.2, 0.0) / 6.0) * exp(-across * across);
        c += beam * pool * lamp * (0.42 + grain * 0.35);
        c = mix(c, haze, smoothstep(9.0, 56.0, away));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(FAR, 64).rotateX(-Math.PI / 2), mat);
  ground.position.y = -0.002;
  return { ground, uniforms };
}

/** Roadside things that pass by: marker posts, tufts of dry grass and stones. */
function createRoadside() {
  const rand = azar(41);
  const lit = (color: number) => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const glow = (color: number) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  type Spot = { x: number; z: number; size: number; turn: number };

  const posts = Array.from({ length: ((REACH * 2) / POST_GAP) * 2 }, (_, i): Spot => ({
    x: Math.floor(i / 2) * POST_GAP,
    z: i % 2 ? 2.9 : -6.1,
    size: 1,
    turn: 0,
  }));
  const scatter = (count: number, near: number, min: number, max: number) =>
    Array.from({ length: count }, (): Spot => {
      const left = rand() < 0.5;
      const out = near + rand() ** 1.6 * 26;
      return { x: rand() * REACH * 2, z: left ? -5.2 - out : 2 + out, size: min + rand() * (max - min), turn: rand() * 6.3 };
    });

  const tuft = new THREE.BufferGeometry();
  const blades: number[] = [];
  for (let i = 0; i < 16; i++) {
    const [a, r, h] = [rand() * 6.3, rand() * 0.12, 0.2 + rand() * 0.22];
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    const [ox, oz] = [Math.cos(a) * (0.06 + rand() * 0.14), Math.sin(a) * (0.06 + rand() * 0.14)];
    const [sx, sz] = [-Math.sin(a) * 0.012, Math.cos(a) * 0.012];
    blades.push(x - sx, 0, z - sz, x + sx, 0, z + sz, x + ox, h, z + oz);
  }
  tuft.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3));
  const grass = new THREE.MeshBasicMaterial({ color: 0x9a8078, side: THREE.DoubleSide, toneMapped: false });

  const kinds: [THREE.BufferGeometry, THREE.Material, Spot[]][] = [
    [new THREE.BoxGeometry(0.03, 0.95, 0.11).translate(0, 0.475, 0), lit(0xe9e0cf), posts],
    [new THREE.BoxGeometry(0.034, 0.13, 0.08).translate(0, 0.8, 0), glow(0xf08a2c), posts],
    [tuft, grass, scatter(190, 0.9, 0.7, 1.7)],
    [new THREE.IcosahedronGeometry(0.16, 0).scale(1.3, 0.7, 1), lit(0x7d7088), scatter(90, 0.5, 0.25, 1.7)],
  ];
  const things = kinds.map(([geo, mat, spots]) => {
    const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
    mesh.frustumCulled = false;
    return { mesh, spots };
  });

  const o = new THREE.Object3D();
  const move = (travel: number, camera: THREE.Vector3) => {
    for (const { mesh, spots } of things) {
      spots.forEach((s, i) => {
        const x = THREE.MathUtils.euclideanModulo(s.x - travel, REACH * 2) - REACH;
        // They sprout at the far ends, and step aside before sweeping across the lens.
        const ends = THREE.MathUtils.smoothstep(REACH - Math.abs(x), 0, 8);
        const lens = THREE.MathUtils.smoothstep(Math.hypot(x - camera.x, s.z - camera.z), 1.2, 2.2);
        o.position.set(x, 0, s.z);
        o.rotation.y = s.turn;
        o.scale.setScalar(Math.max(1e-4, s.size * ends * lens));
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  return { meshes: things.map((t) => t.mesh), move };
}

export function createRoad(scene: THREE.Scene) {
  const { ground, uniforms } = createGround();
  const roadside = createRoadside();
  const world = new THREE.Group();
  world.add(
    ...createSky(),
    ...createRange(3, FAR - 2, 0, 12.5, 17, 0x6a6496, 0xf6ddd0),
    ...createRange(12, FAR - 8, -1, 5.4, 11, 0x5d5a8c),
    ground,
    ...roadside.meshes,
  );
  scene.add(world);
  scene.fog = new THREE.Fog(HAZE, 9, 56);

  let travel = 0;
  return {
    /** Move the world backwards by `metres`; `lamp` is how lit the headlight is, 0 to 1. */
    advance(metres: number, lamp: number, camera: THREE.Vector3) {
      travel = (travel + metres) % LOOP;
      uniforms.travel.value = travel;
      uniforms.lamp.value = lamp;
      roadside.move(travel, camera);
    },
    dispose() {
      world.traverse((o) => {
        if (o instanceof THREE.InstancedMesh) o.dispose();
        if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
    },
  };
}
