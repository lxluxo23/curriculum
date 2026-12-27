/** La moto desde su archivo, `src/assets/moto-mrc300.glb`: el modelo exportado del código y comprimido con Draco. */
import * as THREE from 'three';
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import url from '../assets/moto-mrc300.glb?url';
import { conectarMoto } from './moto';

export async function cargarMoto() {
  const draco = new DRACOLoader().setDecoderPath(DRACO_GLTF_CONFIG);
  try {
    const { scene } = await new GLTFLoader().setDRACOLoader(draco).loadAsync(url);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      // Lo que el formato no guarda viaja anotado en `userData`
      o.castShadow = !(o.userData.sinSombra ?? o.parent?.userData.sinSombra);
      o.receiveShadow = true;
      for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
        m.envMapIntensity = m.userData.envMapIntensity ?? 1;
        if (m.userData.polygonOffset) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        for (const mapa of [m.map, m.normalMap]) if (mapa) mapa.anisotropy = 8;
      }
    });
    return conectarMoto(scene);
  } finally {
    draco.dispose();
  }
}
