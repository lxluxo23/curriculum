import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useLang } from '../../i18n/useLang';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const SIZE = 320;
const CAT_FBX = '/assets/uiacat/source/OiiaioooooiaiFin.fbx';
const CAT_TEX = '/assets/uiacat/textures/Muchkin2_BaseColor.webp';
const ROACH_STL = '/assets/cockroach.stl';

/** Fit an object to ~70 units and sit it on the floor's centre. */
function fit(obj: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const s = 70 / Math.max(size.x, size.y, size.z);
  obj.scale.setScalar(s);
  const center = box.getCenter(new THREE.Vector3()).multiplyScalar(s);
  obj.position.sub(center);
}

/** The spinning OIIA cat or the dancing cockroach, on a small lit floor. */
export default function Model({ kind }: { kind: 'cat' | 'roach' }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { t } = useLang();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let disposed = false;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x28231e);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    camera.position.set(0, 55, 105);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(SIZE, SIZE);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 2;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !reduced;
    controls.target.set(0, 20, 0);
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 1.3;

    const spot = new THREE.SpotLight(0xffffff, 3, 250, 0.6, 0.5, 1);
    spot.position.set(0, 120, 0);
    spot.castShadow = true;
    spot.shadow.bias = -0.001;
    spot.shadow.mapSize.set(1024, 1024);
    const dir = new THREE.DirectionalLight(0xffffff, 1);
    dir.position.set(100, 150, 50);
    scene.add(spot, dir, new THREE.AmbientLight(0x606060, 1.2), new THREE.HemisphereLight(0xffffff, 0x444444, 1));

    const floorGeo = new THREE.CircleGeometry(70, 48);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x6b6158, roughness: 0.4, metalness: 0.4 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const draw = () => {
      if (!disposed) renderer.render(scene, camera);
    };
    const fail = () => {
      if (!disposed) setStatus('error');
    };

    let model: THREE.Object3D | null = null;
    let baseY = 0;
    const toDispose: { dispose: () => void }[] = [floorGeo, floorMat];

    const place = (obj: THREE.Object3D, y: number) => {
      if (disposed) return;
      fit(obj);
      baseY = y;
      obj.position.y = y;
      model = obj;
      spot.target = obj;
      scene.add(obj);
      setStatus('ready');
      draw();
    };

    if (kind === 'cat') {
      const tex = new THREE.TextureLoader().load(CAT_TEX, draw);
      toDispose.push(tex);
      // The FBX asks for its original .png; serve it the .webp instead.
      const manager = new THREE.LoadingManager();
      manager.setURLModifier((url) => (url.endsWith('.png') ? CAT_TEX : url));
      new FBXLoader(manager).load(CAT_FBX, (obj) => {
        obj.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return;
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhongMaterial) {
              m.map = tex;
              m.needsUpdate = true;
            }
          });
          child.castShadow = true;
          child.receiveShadow = true;
        });
        place(obj, 10);
      }, undefined, fail);
    } else {
      new STLLoader().load(ROACH_STL, (geo) => {
        geo.center();
        const mat = new THREE.MeshPhysicalMaterial({
          color: 0x8a3b12,
          metalness: 0.6,
          roughness: 0.47,
          clearcoat: 0.8,
          clearcoatRoughness: 0.2,
          sheen: 0.5,
        });
        toDispose.push(geo, mat);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        place(mesh, 20);
      }, undefined, fail);
    }

    let frame = 0;
    let time = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      time += 0.03;
      if (model) {
        const jump = Math.abs(Math.sin(time * 2)) * 8;
        model.position.y = baseY + jump;
        if (kind === 'cat') {
          model.rotation.y = time * 2;
        } else {
          model.rotation.y = time * 0.8;
          model.position.x = Math.sin(time) * 8;
          model.rotation.z = -Math.sin(time * 2) * 0.4;
          model.rotation.x = Math.cos(time * 2) * 0.2;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };
    if (reduced) {
      // Still scene; it only redraws when someone drags it.
      controls.addEventListener('change', draw);
      controls.update();
      draw();
    } else {
      animate();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      controls.dispose();
      toDispose.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      host.replaceChildren();
    };
  }, [kind, reduced]);

  return (
    <div className="secret-model">
      <div ref={ref} className="secret-canvas" />
      {status !== 'ready' && (
        <p className="secret-loading" role="status">
          {status === 'error' ? t.secret.error : t.secret.loading}
        </p>
      )}
    </div>
  );
}
