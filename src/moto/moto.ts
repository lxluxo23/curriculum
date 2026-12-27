/** Lo que la página usa de la moto, venga del archivo o armada por código. */
import * as THREE from 'three';
import { GIRO_MAX, LANZAMIENTO } from './base';
import { liberarMateriales } from './materiales';

export interface Moto {
  grupo: THREE.Object3D;
  /** Pivote de dirección: horquilla, rueda delantera, manubrio, foco y guardabarros. */
  direccion: THREE.Object3D;
  ruedaDelantera: THREE.Object3D;
  ruedaTrasera: THREE.Object3D;
  girar: (radianes: number) => void;
  liberar: () => void;
}

/** Suma los movimientos a una moto ya armada. Encuentra sus partes por nombre. */
export function conectarMoto(grupo: THREE.Object3D, materiales: Iterable<THREE.Material> = []): Moto {
  const parte = (nombre: string) => {
    const o = grupo.getObjectByName(nombre);
    if (!o) throw new Error(`A la moto le falta «${nombre}»`);
    return o;
  };
  const direccion = parte('pivote_direccion');
  const ejeDireccion = new THREE.Vector3(-Math.sin(LANZAMIENTO), Math.cos(LANZAMIENTO), 0);
  const girar = (rad: number) => {
    direccion.quaternion.setFromAxisAngle(ejeDireccion, THREE.MathUtils.clamp(rad, -GIRO_MAX, GIRO_MAX));
  };
  const liberar = () => {
    const usados = new Set(materiales);
    grupo.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        for (const m of [o.material].flat()) usados.add(m);
      }
      if (o instanceof THREE.InstancedMesh) o.dispose();
    });
    liberarMateriales(usados);
  };
  return { grupo, direccion, ruedaDelantera: parte('rueda_delantera'), ruedaTrasera: parte('rueda_trasera'), girar, liberar };
}
