// Animações com função na primeira versão (plano, Etapa 4): parado, saudação e comemoração. As poses
// são dados em graus; entre elas o movimento acelera e desacelera, e tudo termina na pose de repouso.
import {
  AnimationClip,
  Euler,
  MathUtils,
  Quaternion,
  QuaternionKeyframeTrack,
  VectorKeyframeTrack,
} from 'three';
import { HIPS_HEIGHT_M, type BoneName } from './skeleton';

type Angles = readonly [number, number, number];
export type Pose = Readonly<Partial<Record<BoneName, Angles>>> & {
  /** Deslocamento do quadril em metros: agachar, saltar. */
  readonly lift?: number;
};
export interface PoseKey {
  readonly atS: number;
  readonly pose: Pose;
}

export const restPose = {
  upper_arm_r: [4, 0, -9],
  upper_arm_l: [4, 0, 9],
  forearm_r: [-16, 0, 3],
  forearm_l: [-16, 0, -3],
} as const satisfies Pose;

const wave = (tiltDeg: number): Pose => ({
  ...restPose,
  spine: [0, 0, 3],
  head: [-3, 0, 7],
  upper_arm_r: [0, 0, -138],
  forearm_r: [0, 0, tiltDeg],
});
const crouch: Pose = {
  lift: -0.03,
  spine: [14, 0, 0],
  head: [-8, 0, 0],
  upper_arm_r: [36, 0, -14],
  upper_arm_l: [36, 0, 14],
  forearm_r: [-30, 0, 0],
  forearm_l: [-30, 0, 0],
  thigh_r: [-22, 0, 0],
  thigh_l: [-22, 0, 0],
  shin_r: [30, 0, 0],
  shin_l: [30, 0, 0],
};
const jump: Pose = {
  lift: 0.34,
  spine: [-6, 0, 0],
  head: [-12, 0, 0],
  upper_arm_r: [0, 0, -152],
  upper_arm_l: [0, 0, 152],
  forearm_r: [0, 0, 18],
  forearm_l: [0, 0, -18],
  thigh_r: [-8, 0, -6],
  thigh_l: [-30, 0, 6],
  shin_r: [34, 0, 0],
  shin_l: [58, 0, 0],
};
const armsUp: Pose = {
  ...jump,
  lift: 0,
  thigh_r: [0, 0, -5],
  thigh_l: [0, 0, 5],
  shin_r: [0, 0, 0],
  shin_l: [0, 0, 0],
};

export const clipKeys = {
  idle: [
    { atS: 0, pose: restPose },
    {
      atS: 0.8,
      pose: {
        ...restPose,
        spine: [1.5, 0, 0],
        head: [1, 9, 0],
        upper_arm_r: [5, 0, -11],
        upper_arm_l: [5, 0, 11],
      },
    },
    { atS: 1.8, pose: restPose },
  ],
  greet: [
    { atS: 0, pose: restPose },
    { atS: 0.45, pose: wave(-28) },
    { atS: 0.8, pose: wave(14) },
    { atS: 1.15, pose: wave(-28) },
    { atS: 1.5, pose: wave(14) },
    { atS: 1.85, pose: wave(-28) },
    { atS: 2.4, pose: restPose },
  ],
  celebrate: [
    { atS: 0, pose: restPose },
    { atS: 0.25, pose: crouch },
    { atS: 0.55, pose: jump },
    { atS: 0.85, pose: crouch },
    { atS: 1.15, pose: jump },
    { atS: 1.45, pose: armsUp },
    { atS: 2.1, pose: armsUp },
    { atS: 2.7, pose: restPose },
  ],
} as const satisfies Record<string, readonly PoseKey[]>;

const SAMPLES_PER_S = 30;
const NEUTRAL: Angles = [0, 0, 0];

function toQuaternion(angles: Angles): Quaternion {
  const [x, y, z] = angles.map((value) => MathUtils.degToRad(value)) as [number, number, number];
  return new Quaternion().setFromEuler(new Euler(x, y, z));
}

/** Amostra as poses com aceleração suave: as trilhas do Three.js interpolam rotações só em linha reta. */
export function buildClip(name: string, keys: readonly PoseKey[]): AnimationClip {
  const duration = keys.at(-1)?.atS ?? 0;
  const count = Math.max(Math.round(duration * SAMPLES_PER_S), 1) + 1;
  const times = Array.from({ length: count }, (_, index) => (index / (count - 1)) * duration);
  const segments = times.map((time) => {
    const next = Math.max(
      keys.findIndex(({ atS }) => atS >= time),
      1,
    );
    const from = keys[next - 1];
    const to = keys[next];
    if (!from || !to) throw new Error(`Animação sem poses suficientes: ${name}`);
    return { from: from.pose, to: to.pose, t: MathUtils.smoothstep(time, from.atS, to.atS) };
  });
  const bones = new Set<BoneName>();
  for (const { pose } of keys)
    // `lift` é o único campo da pose que não é osso.
    for (const key of Object.keys(pose)) if (key !== 'lift') bones.add(key as BoneName);
  const tracks = [...bones].map((bone) => {
    const values = segments.flatMap(({ from, to, t }) =>
      toQuaternion(from[bone] ?? NEUTRAL)
        .slerp(toQuaternion(to[bone] ?? NEUTRAL), t)
        .toArray(),
    );
    return new QuaternionKeyframeTrack(`${bone}.quaternion`, times, values);
  });
  const lift = segments.flatMap(({ from, to, t }) => [
    0,
    HIPS_HEIGHT_M + MathUtils.lerp(from.lift ?? 0, to.lift ?? 0, t),
    0,
  ]);
  return new AnimationClip(name, duration, [
    ...tracks,
    new VectorKeyframeTrack('hips.position', times, lift),
  ]);
}

export function applyPose(
  bones: ReadonlyMap<BoneName, { quaternion: Quaternion }>,
  pose: Pose,
): void {
  for (const [name, bone] of bones) bone.quaternion.copy(toQuaternion(pose[name] ?? NEUTRAL));
}
