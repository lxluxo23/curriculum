import * as THREE from 'three';
import type { Materiales } from './materiales';
import { crearApoyos } from './chasis_apoyos';
import { crearBasculante } from './chasis_basculante';
import { crearCuadro } from './chasis_cuadro';
import { crearSuspension } from './chasis_suspension';
import { crearTransmision } from './chasis_transmision';

// ───────────── 1. Chasis tubular, basculante, transmision, suspension y apoyos ──

/** Acabados propios del chasis, sumados a los materiales comunes. */
function materialesChasis(mat: Materiales) {
  const m = (color: number, roughness: number, metalness: number) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    ...mat,
    soldadura: m(0x2a2c30, 0.45, 0.55),
    basculante: m(0x141517, 0.36, 0.4),
    cadena: m(0x55585c, 0.36, 0.9),
    cadenaExterior: m(0x8d8c86, 0.32, 0.92),
    corona: m(0x9b9ea3, 0.36, 0.9),
    patin: m(0x0e0f10, 0.6, 0),
    plastico: m(0x111214, 0.52, 0),
    anodizado: m(0x2a2d33, 0.28, 0.8),
    fundido: m(0x74787e, 0.45, 0.75),
    estribo: m(0x9a9ea4, 0.38, 0.85),
    pletina: m(0xd8d3ae, 0.42, 0.7), // zincado amarillo pálido
    oxido: m(0x37302a, 0.68, 0.4),
    bicromato: m(0xd2bd7c, 0.36, 0.8),
    deposito: new THREE.MeshPhysicalMaterial({ color: 0xd4d2c2, roughness: 0.28, clearcoat: 0.6 }),
  };
}
export type MaterialesChasis = ReturnType<typeof materialesChasis>;

export function crearChasis(mat: Materiales) {
  const g = new THREE.Group();
  g.name = '1_chasis';
  const propios = materialesChasis(mat);
  crearCuadro(g, propios);
  crearBasculante(g, propios);
  crearSuspension(g, propios);
  crearTransmision(g, propios);
  crearApoyos(g, propios);
  return g;
}
