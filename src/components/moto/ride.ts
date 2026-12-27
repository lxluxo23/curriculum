// The MRC 300 riding at dusk. The bike itself is generated in src/moto; this file lights it,
// takes it apart, puts it back together and rides it.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { pasosMoto, type Moto } from '../../moto';
import { pt } from '../../moto/base';
import { createRoad, SUNSET } from './road';

const TARGET = new THREE.Vector3(0, 0.7, 0);
const CAMERA = new THREE.Vector3(3.98, 1, -1.35);
/** Cruising speed, in metres per second. */
const CRUISE = 8;
/** The bars rest turned to the left on the side stand. */
export const PARKED_STEER = 0.24;

/** Where each part goes when the bike comes apart, in metres from its place. */
const APART: Record<string, [number, number, number]> = {
  rueda_trasera: [-0.5, 0, 0],
  pinza_trasera: [-0.3, 0.02, 0.34],
  '4_motor': [0.08, -0.02, 0.62],
  '5_carroceria': [0, 0.4, 0],
  '6_equipaje': [-0.42, 0.3, 0],
  pivote_direccion: [0.3, 0.06, 0],
  rueda_delantera: [0.34, 0, 0],
  pinza_delantera: [0.12, 0, -0.32],
  '5_frontal': [0.26, 0.2, 0],
};

export interface RideState {
  riding: boolean;
  apart: boolean;
}

export interface Ride {
  set: (state: RideState) => void;
  /** Turn around the bike, in radians. */
  turn: (angle: number) => void;
  resize: () => void;
  dispose: () => void;
}

/** What the paint and the chrome reflect: long soft lamps, warm on the side of the sunset. */
export function createReflections(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mats: THREE.Material[] = [];
  const panel = (hex: number, power: number, pos: [number, number, number], size: [number, number, number], side: THREE.Side = THREE.FrontSide) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), side });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...size);
    room.add(mesh);
    mats.push(mat);
  };
  panel(0x9a93c4, 0.3, [0, 5, 0], [24, 14, 24], THREE.BackSide);
  panel(0x8b86a8, 0.4, [0, -1.6, 0], [24, 0.2, 24]);
  panel(0xe6e4ff, 11, [0.5, 8, 1.6], [8, 0.1, 1.7]);
  panel(0xffd2ae, 7, [0, 7.5, -3.6], [8, 0.1, 1]);
  panel(0xf2efff, 8, [2.5, 4.6, 10], [8, 1.5, 0.1]);
  panel(0xffb98a, 9, [-1, 3, -10], [13, 2.2, 0.1]);
  panel(0xf2efff, 8, [10.5, 3.6, -1.5], [0.1, 3, 1.5]);
  panel(0xe6e4ff, 3.4, [10.5, 2.6, 3.4], [0.1, 3.4, 1.6]);
  panel(0xffb182, 8, [-10.5, 2.8, -1], [0.1, 2.6, 5]);
  panel(0x15162a, 1, [0, 1.2, 11.2], [24, 0.9, 0.1]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.01);
  pmrem.dispose();
  geo.dispose();
  mats.forEach((m) => m.dispose());
  return target;
}

/** The lens glare and the shaft of light, turning with the bars. */
function createBeam() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,250,228,1)');
    g.addColorStop(0.16, 'rgba(255,240,190,.6)');
    g.addColorStop(0.5, 'rgba(255,214,140,.13)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false };
  const glare = new THREE.Sprite(new THREE.SpriteMaterial({ map, ...additive }));
  glare.scale.setScalar(0.62);
  const LENGTH = 5;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.95, LENGTH, 40, 1, true).translate(0, -LENGTH / 2, 0).rotateZ(Math.PI / 2 - 0.09),
    new THREE.ShaderMaterial({
      ...additive,
      side: THREE.DoubleSide,
      uniforms: { power: { value: 0 }, tint: { value: new THREE.Color(0xfff2b8) } },
      vertexShader: `varying float vFade; varying vec3 vN, vV;
        void main() { vFade = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying float vFade; varying vec3 vN, vV; uniform float power; uniform vec3 tint;
        void main() { float rim = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); gl_FragColor = vec4(tint, power * rim * vFade * vFade * 0.2); }`,
    }),
  );
  const lamp = new THREE.Group();
  lamp.add(glare, shaft);
  return {
    lamp,
    /** The glare is strong from the front and gone from behind. */
    light(power: number, camera: THREE.Vector3) {
      const eye = lamp.getWorldPosition(new THREE.Vector3());
      const facing = THREE.MathUtils.smoothstep(camera.clone().sub(eye).normalize().x, -0.05, 0.9);
      glare.material.opacity = power * facing;
      shaft.material.uniforms.power.value = power;
    },
    dispose() {
      map.dispose();
      glare.material.dispose();
      shaft.geometry.dispose();
      shaft.material.dispose();
    },
  };
}

/** The headlight: its bulb, what it lights up inside and the beam. */
export function createHeadlight(moto: Moto) {
  const find = (name: string) => moto.grupo.getObjectByName(name);
  const lamps = createBeam();
  const bulb = find('ampolleta');
  if (bulb?.parent) {
    bulb.parent.add(lamps.lamp);
    lamps.lamp.position.copy(bulb.position).x += 0.05;
  }
  const lit = Object.entries({ ampolleta: 9, foco_parabola: 2.6, foco_facetas: 1.7 }).flatMap(([name, power]) => {
    const mesh = find(name);
    if (!(mesh instanceof THREE.Mesh)) return [];
    const mat = mesh.material as THREE.MeshStandardMaterial;
    return [{ mat, power, off: mat.emissive.clone(), on: new THREE.Color(0xffe2a0) }];
  });
  return {
    /** `power` goes from 0 to 1. Needs the scene's matrices up to date. */
    set(power: number, camera: THREE.Vector3) {
      lit.forEach(({ mat, power: full, off, on }) => {
        mat.emissive.copy(off).lerp(on, power);
        mat.emissiveIntensity = 1 + (full - 1) * power;
      });
      lamps.light(power, camera);
    },
    dispose: lamps.dispose,
  };
}

/** Gather loose pieces under a pivot, leaving them where they are. */
function hinge(moto: Moto, at: THREE.Vector3, names: string[]) {
  const pivot = new THREE.Group();
  pivot.position.copy(at);
  moto.grupo.add(pivot);
  moto.grupo.updateMatrixWorld(true);
  names.forEach((name) => {
    const piece = moto.grupo.getObjectByName(name);
    if (piece) pivot.attach(piece);
  });
  return pivot;
}

/** Grey discs that stand in for the spokes once they turn too fast to be seen. */
function createSpin(radius: number) {
  const geo = new THREE.RingGeometry(0.06, radius, 48, 1);
  const mat = new THREE.MeshBasicMaterial({ color: 0xb9b4cc, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const disc = new THREE.Mesh(geo, mat);
  return { disc, mat, dispose: () => [geo, mat].forEach((x) => x.dispose()) };
}

const pause = () => new Promise((resolve) => setTimeout(resolve));

/** Build the bike bit by bit, letting the page breathe in between. */
export async function build(cancelled: () => boolean): Promise<Moto | null> {
  const steps = pasosMoto();
  for (;;) {
    await pause();
    if (cancelled()) return null;
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/**
 * Builds the bike and starts the scene on `canvas`. With `still` nothing moves by itself:
 * it only redraws when something changes. Returns null if `cancelled` before it was ready.
 */
export async function createRide(canvas: HTMLCanvasElement, still: boolean, cancelled: () => boolean): Promise<Ride | null> {
  const moto = await build(cancelled);
  if (!moto) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // only when a part has moved
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  const reflections = createReflections(renderer);
  scene.environment = reflections.texture;
  const road = createRoad(scene);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 120);
  camera.position.copy(CAMERA);
  // The opening shot swings round to the exhaust side; without motion, start there.
  if (still) camera.position.set(3.3, 1, 2.6);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TARGET);
  controls.enablePan = false;
  controls.enableDamping = !still;
  controls.minDistance = 1.5;
  controls.maxDistance = 11;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;

  const key = new THREE.DirectionalLight(0xf4f0ff, 2);
  key.position.set(2.2, 4.4, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0002;
  key.shadow.normalBias = 0.006;
  Object.assign(key.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.6, near: 1, far: 9 });
  const sun = new THREE.DirectionalLight(0xffa066, 3.2);
  sun.position.copy(SUNSET).multiplyScalar(6).setY(1.7);
  scene.add(key, sun);

  // ---- the bike and its moving parts
  const rig = new THREE.Group();
  rig.add(moto.grupo);
  scene.add(rig);
  const { ruedaDelantera, ruedaTrasera } = moto;
  const find = (name: string) => moto.grupo.getObjectByName(name);

  moto.girar(0);
  moto.grupo.updateMatrixWorld(true);
  // The sprocket belongs to the chain in the model, but it turns with the wheel.
  ['corona', 'perno_corona'].forEach((name) => {
    const piece = find(name);
    if (piece) ruedaTrasera.attach(piece);
  });
  const standTop = pt(264.5, 250, -0.1235);
  const standFoot = pt(252.5, 318.3, -0.285);
  const stand = hinge(moto, standTop, ['pata_lateral', 'pata_base', 'perno_orejeta', 'pata_resorte']);
  const leg = standFoot.clone().sub(standTop).normalize();
  const standAxis = leg.clone().cross(new THREE.Vector3(1, 0, 0)).normalize();

  const headlight = createHeadlight(moto);
  const spins = [
    { wheel: ruedaDelantera, radius: 0.325, blur: createSpin(0.236) },
    { wheel: ruedaTrasera, radius: 0.315, blur: createSpin(0.224) },
  ];
  spins.forEach(({ wheel, blur }) => wheel.add(blur.disc));

  const parts = Object.entries(APART).flatMap(([name, by]) => {
    const part = find(name);
    return part ? [{ part, home: part.position.clone(), by: new THREE.Vector3(...by) }] : [];
  });

  // ---- pose
  // `apart` 0 = assembled; `park` 1 = on its stand; `speed` 0 to 1.
  const now = { apart: still ? 0 : 1, park: 1, speed: 0, lamp: still ? 1 : 0 };
  let want: RideState = { riding: !still, apart: false };
  let clock = 0;
  /** Someone chose where to look from: leave the camera there until it rides again. */
  let held = false;
  controls.addEventListener('start', () => {
    held = true;
  });
  const shadowHome = new THREE.Matrix4();
  let shadowDirty = true;

  const poseParts = () => {
    const k = now.apart * now.apart * (3 - 2 * now.apart);
    parts.forEach(({ part, home, by }) => part.position.copy(home).addScaledVector(by, k));
    const p = now.park * now.park * (3 - 2 * now.park);
    moto.girar(PARKED_STEER * p * (1 - k));
    stand.quaternion.setFromAxisAngle(standAxis, (1 - p) * 1.62);
    shadowDirty = true;
  };

  const frame = (dt: number) => {
    clock += dt;
    const before = `${now.apart} ${now.park}`;
    const step = (from: number, to: number, seconds: number) =>
      still ? to : from + THREE.MathUtils.clamp(to - from, -dt / seconds, dt / seconds);
    // In order: stop, put the stand down, come apart. And back.
    const goApart = want.apart && now.park === 1;
    now.apart = !still && clock < 0.5 ? now.apart : step(now.apart, goApart ? 1 : 0, 1.5);
    const goRide = want.riding && !want.apart && now.apart === 0;
    now.lamp = step(now.lamp, now.apart < 0.02 ? 1 : 0, 0.35);
    now.park = step(now.park, goRide || now.speed > 0.02 ? 0 : 1, 0.6);
    now.speed = step(now.speed, goRide && now.park === 0 ? 1 : 0, goRide ? 2.6 : 1.5);
    if (`${now.apart} ${now.park}` !== before) poseParts();

    const v = CRUISE * now.speed * (2 - now.speed);
    spins.forEach(({ wheel, radius, blur }) => {
      wheel.rotation.z -= (v / radius) * dt;
      blur.mat.opacity = 0.2 * THREE.MathUtils.smoothstep(now.speed, 0.15, 0.8);
      blur.disc.visible = now.speed > 0.15;
    });
    // The engine shakes it, the road rocks it.
    const r = now.speed;
    rig.position.y = r * (Math.sin(clock * 11) * 0.0016 + Math.sin(clock * 3.1) * 0.0024);
    rig.rotation.set(r * Math.sin(clock * 0.9) * 0.016, 0, r * Math.sin(clock * 2.3) * 0.0022);

    controls.autoRotate = !held && (clock < 4 || (want.riding && !want.apart));
    controls.autoRotateSpeed = 0.55 + 7 * Math.exp(-clock / 1.3);
    if (!still) controls.update(dt);
    road.advance(v * dt, now.lamp, camera.position);
    scene.updateMatrixWorld();
    headlight.set(now.lamp, camera.position);

    // The shadow is baked on the bike, so carry it along when the bike rocks instead of redrawing it.
    if (shadowDirty) {
      rig.position.set(0, 0, 0);
      rig.rotation.set(0, 0, 0);
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      shadowHome.copy(key.shadow.matrix);
      shadowDirty = false;
      return;
    }
    key.shadow.matrix.copy(shadowHome).multiply(rig.matrixWorld.clone().invert());
    renderer.render(scene, camera);
  };

  // ---- size and quality
  let density = Math.min(window.devicePixelRatio, 2);
  let fit = 1;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(density);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Step back on narrow screens so the whole bike fits.
    const next = Math.max(1, 1.32 / camera.aspect);
    camera.position.sub(TARGET).multiplyScalar(next / fit).add(TARGET);
    controls.maxDistance = 6.5 * next;
    fit = next;
    if (still) {
      controls.update();
      frame(0);
    }
  };

  let request = 0;
  let last = 0;
  let slow = 0;
  const loop = (time: number) => {
    request = requestAnimationFrame(loop);
    const dt = Math.min((time - last) / 1000, 0.05);
    // Lower the resolution on machines that can't keep up. Phones saving battery run at a steady 30 fps: that's fine.
    slow = last && time - last > 40 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 30 && density > 0.75) {
      density = Math.max(0.75, density * 0.75);
      slow = 0;
      resize();
    }
    last = time;
    frame(dt);
  };
  const redraw = () => frame(0);

  poseParts();
  resize();
  const dispose = () => {
    cancelAnimationFrame(request);
    controls.removeEventListener('change', redraw);
    controls.dispose();
    spins.forEach(({ blur }) => blur.dispose());
    headlight.dispose();
    moto.liberar();
    road.dispose();
    key.dispose();
    sun.dispose();
    reflections.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
  await renderer.compileAsync(scene, camera);
  if (cancelled()) {
    dispose();
    return null;
  }
  if (still) {
    frame(0);
    controls.addEventListener('change', redraw);
  } else {
    request = requestAnimationFrame((time) => {
      last = time;
      loop(time);
    });
  }

  return {
    set(state) {
      const rides = (s: RideState) => s.riding && !s.apart;
      if (rides(state) && !rides(want)) held = false;
      want = state;
      if (still) frame(0);
    },
    turn(angle) {
      held = true;
      camera.position.sub(TARGET).applyAxisAngle(camera.up, angle).add(TARGET);
      if (still) controls.update(); // tells `redraw`
    },
    resize() {
      resize();
      // Resizing clears the canvas, so don't leave it empty until the next frame.
      if (!still) frame(0);
    },
    dispose,
  };
}
