import * as THREE from 'three';
import { COLOR_CARENADO } from './base';
import type { Variante } from './base';
import { grano } from './texturas';

/**
 * Los materiales con `bumpMap` necesitan UV: aplica `uvCaja(geo)` a la geometría que los use
 * (negroMate, asiento, motor y goma se ven bien igual sin UV coherente, solo sin grano).
 */
export function crearMateriales(variante: Variante) {
  const m = (color: number, roughness: number, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const laca = (color: number, roughness: number, metalness = 0) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: 1, clearcoatRoughness: 0.06 });
  const plastico = grano(11, 5200, 1.5);
  const cuero = grano(23, 1500, 4);
  const fundicion = grano(37, 7000, 1.1);
  return {
    // Carrocería
    carenado: laca(COLOR_CARENADO[variante], 0.38, 0.05),
    negroBrillo: Object.assign(laca(0x060708, 0.34), { specularIntensity: 0.4 }),
    negroMate: m(0x101113, 0.66, 0, { bumpMap: plastico, bumpScale: 0.6 }),
    asiento: m(0x131416, 0.72, 0, { bumpMap: cuero, bumpScale: 0.9 }),
    grafito: laca(0x2a2e35, 0.35, 0.3),
    plata: m(0xc3c7cd, 0.34, 0.55),
    gris: m(0x858a92, 0.5, 0.35),
    blanco: m(0xf1f2f4, 0.5),
    // Mecánica
    chasis: m(0x0b0c0d, 0.36, 0.3),
    motor: m(0x141517, 0.5, 0.45, { bumpMap: fundicion, bumpScale: 0.5 }),
    aluminio: m(0xb2b6bb, 0.36, 0.88, { bumpMap: fundicion, bumpScale: 0.14 }),
    acero: m(0xc4c8ce, 0.22, 0.95),
    cromo: m(0xe8eaed, 0.07, 1),
    dorado: m(0xe29a10, 0.24, 0.8),
    zinc: m(0x99958a, 0.34, 0.9),
    goma: m(0x141516, 0.92, 0, { bumpMap: plastico, bumpScale: 0.4 }),
    cable: m(0x0b0c0d, 0.55),
    rojo: laca(0xc4121a, 0.4, 0.2),
    // Luces y vidrios
    luzRoja: new THREE.MeshPhysicalMaterial({ color: 0xc90f16, roughness: 0.18, clearcoat: 1, emissive: 0x4a0306 }),
    ambar: new THREE.MeshPhysicalMaterial({ color: 0xff7a0a, roughness: 0.2, clearcoat: 1, emissive: 0x3a1500 }),
    faro: m(0xcfd8e0, 0.14, 0.4, { emissive: 0x161c22 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: 0xf4f9ff, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false }),
    espejo: m(0xdfe6ec, 0.03, 1),
  };
}
export type Materiales = ReturnType<typeof crearMateriales>;

/** Libera materiales y todas las texturas que usan (mapas propios de cada pieza incluidos). */
export function liberarMateriales(materiales: Iterable<THREE.Material>) {
  for (const m of materiales) {
    for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
    m.dispose();
  }
}
