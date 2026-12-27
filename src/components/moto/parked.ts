// The MRC 300 parked outside the window of the room, on a transparent background.
// It only draws when something changes, so standing still costs nothing.
import * as THREE from 'three';
import { loadMoto } from './load';
import { createHeadlight, createReflections, PARKED_STEER } from './ride';

/** The canvas covers this much of the drawn window, in its own units, and the bike stands here on it. */
const VIEW = { width: 376, height: 238, x: 164, ground: 210 };
/** Drawing units per metre: the same size as the drawn bike. */
const SCALE = 131;
const FOV = 20;
const DISTANCE = VIEW.height / SCALE / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** Three quarters from the front, on the exhaust side. */
const ANGLE = 0.9;
const TURN_SECONDS = 2.4;

export interface Parked {
  light: (on: boolean) => void;
  /** Go once around the bike. */
  turn: () => void;
  resize: () => void;
  dispose: () => void;
}

export async function createParked(canvas: HTMLCanvasElement, cancelled: () => boolean): Promise<Parked | null> {
  // Ask for WebGL first: without it there is no point in downloading the bike.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const moto = await loadMoto(cancelled).catch((error: unknown) => {
    renderer.dispose();
    throw error;
  });
  if (!moto) {
    renderer.dispose();
    renderer.forceContextLoss();
    return null;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.35;

  const scene = new THREE.Scene();
  const reflections = createReflections(renderer);
  scene.environment = reflections.texture;
  moto.girar(PARKED_STEER);
  scene.add(moto.grupo);
  const headlight = createHeadlight(moto);

  const key = new THREE.DirectionalLight(0xf4f0ff, 2.4);
  key.position.set(2.2, 4.4, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0002;
  key.shadow.normalBias = 0.006;
  Object.assign(key.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.6, near: 1, far: 9 });
  const sun = new THREE.DirectionalLight(0xffa066, 3);
  sun.position.set(2, 1.7, -5);
  // Only the bike's shadow shows on the drawn street.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ color: 0x25243c, opacity: 0.6 }),
  );
  ground.receiveShadow = true;
  scene.add(key, sun, ground);

  const camera = new THREE.PerspectiveCamera(FOV, VIEW.width / VIEW.height, 0.5, 20);
  const middle = (VIEW.ground - VIEW.height / 2) / SCALE;
  let power = 0;
  let want = 0;
  /** Seconds into the turn; at the end it is standing still. */
  let turning = TURN_SECONDS;

  const draw = () => {
    const t = turning / TURN_SECONDS;
    const angle = ANGLE + Math.PI * 2 * t * t * (3 - 2 * t);
    camera.position.set(Math.sin(angle) * DISTANCE, middle + 0.25, Math.cos(angle) * DISTANCE);
    camera.lookAt(0, middle, 0);
    scene.updateMatrixWorld();
    headlight.set(power, camera.position);
    renderer.render(scene, camera);
  };

  let request = 0;
  let last = 0;
  const step = (time: number) => {
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    turning = Math.min(TURN_SECONDS, turning + dt);
    power += THREE.MathUtils.clamp(want - power, -dt / 0.35, dt / 0.35);
    draw();
    request = turning < TURN_SECONDS || power !== want ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (request) return;
    last = performance.now();
    request = requestAnimationFrame(step);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    // The bike stands left of the middle, clear of the cat on the sill.
    camera.setViewOffset(w, h, ((VIEW.width / 2 - VIEW.x) / VIEW.width) * w, 0, w, h);
    draw();
  };

  const dispose = () => {
    cancelAnimationFrame(request);
    headlight.dispose();
    moto.liberar();
    ground.geometry.dispose();
    ground.material.dispose();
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
  resize();

  return {
    light(on) {
      want = on ? 1 : 0;
      if (power !== want) wake();
    },
    turn() {
      if (turning < TURN_SECONDS) return;
      turning = 0;
      wake();
    },
    resize,
    dispose,
  };
}
