// Peças rígidas com um osso por articulação (plano, seção 5): cada malha gira só na própria junta.
import { CapsuleGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { buildHead } from './head';
import { characterColors as colors } from './palette';
import { block, part } from './parts';

export type BoneName =
  | 'hips'
  | 'spine'
  | 'head'
  | 'upper_arm_r'
  | 'upper_arm_l'
  | 'forearm_r'
  | 'forearm_l'
  | 'thigh_r'
  | 'thigh_l'
  | 'shin_r'
  | 'shin_l';

export interface BoneSpec {
  readonly parent: BoneName | null;
  /** Posição da articulação em relação ao osso pai, em metros. */
  readonly offset: readonly [number, number, number];
  readonly build: () => BufferGeometry[];
}

export const HAND_OFFSET_M = [0, -0.225, 0.008] as const;
export const HIPS_HEIGHT_M = 0.67;

function limb(
  radius: number,
  fromY: number,
  toY: number,
  color: number,
  radiusEnd = radius,
): BufferGeometry {
  const length = Math.max(fromY - toY - radius * 2, 0.001);
  return part(new CapsuleGeometry(radius, length, 4, 14, 3), color, (point) => {
    const along = point.y / (length / 2 + radius);
    const scale = 1 + (radiusEnd / radius - 1) * ((1 - along) / 2);
    point.set(point.x * scale, point.y + (fromY + toY) / 2, point.z * scale);
  });
}

function buildHips(): BufferGeometry[] {
  return [block([0.172, 0.08, 0.112], [0, 0.0, 0], colors.shorts)];
}

function buildSpine(): BufferGeometry[] {
  const chain = part(new TorusGeometry(0.093, 0.007, 6, 32), colors.chain, (point) => {
    // O aro deita sobre os ombros e desce no peito.
    const { x, y, z } = point;
    point.set(x, 0.463 + z - (y < 0 ? 0.034 * (-y / 0.1) ** 2 : 0), -y * 1.12 - 0.012);
  });
  const panel = (side: 1 | -1): BufferGeometry =>
    block([0.158, 0.222, 0.03], [0, 0.205, side * 0.108], colors.vest, {
      exponent: 7,
      taper: 0.86,
    });
  const strap = (side: 1 | -1): BufferGeometry =>
    block([0.036, 0.05, 0.122], [side * 0.1, 0.412, 0], colors.vest, { exponent: 3.4 });
  return [
    block([0.178, 0.24, 0.125], [0, 0.21, 0], colors.shirt, { taper: 0.92 }),
    block([0.2, 0.06, 0.075], [0, 0.375, 0], colors.shirt, { exponent: 3 }),
    panel(1),
    panel(-1),
    strap(1),
    strap(-1),
    chain,
  ];
}

const buildUpperArm = (): BufferGeometry[] => [
  limb(0.049, -0.03, -0.21, colors.skin, 0.043),
  limb(0.068, 0.062, -0.105, colors.shirt, 0.064),
];

function buildForearm(side: 1 | -1): BufferGeometry[] {
  const [, handY, handZ] = HAND_OFFSET_M;
  return [
    block([0.043, 0.043, 0.043], [0, 0, 0], colors.skinShade, { exponent: 2 }),
    limb(0.047, -0.01, -0.2, colors.skin, 0.038),
    block([0.045, 0.055, 0.05], [0, handY, handZ], colors.skin, { exponent: 2.6 }),
    // Polegar para a frente do corpo, sem encaixe em C (regra 10 do AGENTS.md).
    block([0.017, 0.03, 0.018], [side * -0.03, handY + 0.012, handZ + 0.042], colors.skin, {
      exponent: 2.4,
    }),
  ];
}

const buildThigh = (): BufferGeometry[] => [
  limb(0.062, 0.02, -0.36, colors.skin, 0.054),
  part(new CylinderGeometry(0.088, 0.1, 0.2, 24, 2), colors.shorts, (point) => {
    point.set(point.x, point.y - 0.095, point.z * 1.12);
  }),
];

const buildShin = (): BufferGeometry[] => [
  block([0.05, 0.05, 0.052], [0, 0, 0], colors.skinShade, { exponent: 2 }),
  limb(0.052, 0.0, -0.27, colors.skin, 0.045),
  part(new CylinderGeometry(0.06, 0.054, 0.19, 24, 1), colors.sock, (point) => {
    point.y -= 0.15;
  }),
  part(new CylinderGeometry(0.0615, 0.061, 0.022, 24, 1), colors.sockStripe, (point) => {
    point.y -= 0.082;
  }),
  block([0.066, 0.05, 0.12], [0, -0.27, 0.045], colors.boot, { exponent: 3.4 }),
];

const SHOULDER_X_M = 0.212;
const LEG_X_M = 0.088;

export const skeleton = {
  hips: { parent: null, offset: [0, HIPS_HEIGHT_M, 0], build: buildHips },
  spine: { parent: 'hips', offset: [0, 0.055, 0], build: buildSpine },
  head: { parent: 'spine', offset: [0, 0.465, 0], build: buildHead },
  upper_arm_r: { parent: 'spine', offset: [-SHOULDER_X_M, 0.375, 0], build: buildUpperArm },
  upper_arm_l: { parent: 'spine', offset: [SHOULDER_X_M, 0.375, 0], build: buildUpperArm },
  forearm_r: { parent: 'upper_arm_r', offset: [0, -0.205, 0], build: () => buildForearm(-1) },
  forearm_l: { parent: 'upper_arm_l', offset: [0, -0.205, 0], build: () => buildForearm(1) },
  thigh_r: { parent: 'hips', offset: [-LEG_X_M, -0.01, 0], build: buildThigh },
  thigh_l: { parent: 'hips', offset: [LEG_X_M, -0.01, 0], build: buildThigh },
  shin_r: { parent: 'thigh_r', offset: [0, -0.34, 0], build: buildShin },
  shin_l: { parent: 'thigh_l', offset: [0, -0.34, 0], build: buildShin },
} as const satisfies Record<BoneName, BoneSpec>;
