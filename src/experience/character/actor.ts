// Boneco articulado próprio (ADR 0010): geometria e animações em código, tocadas por AnimationMixer.
import {
  AnimationMixer,
  Bone,
  Group,
  LoopOnce,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  type AnimationAction,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { applyPose, buildClip, clipKeys, restPose, type PoseKey } from './clips';
import { HAND_OFFSET_M, skeleton, type BoneName, type BoneSpec } from './skeleton';

export type CharacterClip = keyof typeof clipKeys;

export interface Character {
  readonly group: Group;
  /** Verdadeiro só enquanto há animação: a cena parada não pede quadros. */
  readonly isPlaying: boolean;
  /** Toca uma vez e termina na pose de repouso; a saudação emenda um ciclo de “parado”. */
  play(clip: CharacterClip): void;
  update(deltaS: number): void;
  dispose(): void;
}

const FADE_S = 0.15;
// Depois de uma pausa ou de um quadro lento, a animação continua de onde estava em vez de saltar.
const MAX_DELTA_S = 0.1;

export function createCharacter(
  keys: Readonly<Record<string, readonly PoseKey[]>> = clipKeys,
): Character {
  const group = new Group();
  group.name = 'character';
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
  const geometries: BufferGeometry[] = [];
  const bones = new Map<BoneName, Bone>();
  for (const [name, spec] of Object.entries(skeleton) as [BoneName, BoneSpec][]) {
    const bone = new Bone();
    bone.name = name;
    bone.position.set(...spec.offset);
    const parts = spec.build();
    const geometry = mergeGeometries(parts);
    for (const piece of parts) piece.dispose();
    geometries.push(geometry);
    const mesh = new Mesh(geometry, material);
    mesh.name = `${name}-mesh`;
    mesh.castShadow = true;
    bone.add(mesh);
    (spec.parent ? bones.get(spec.parent) : group)?.add(bone);
    bones.set(name, bone);
  }
  for (const side of ['r', 'l'] as const) {
    const hand = new Object3D();
    hand.name = `hand_${side}`;
    hand.position.set(...HAND_OFFSET_M);
    bones.get(`forearm_${side}`)?.add(hand);
  }
  applyPose(bones, restPose);

  const mixer = new AnimationMixer(group);
  const actions = new Map<string, AnimationAction>();
  for (const [name, poseKeys] of Object.entries(keys)) {
    const action = mixer.clipAction(buildClip(name, poseKeys));
    action.setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    actions.set(name, action);
  }
  let current: AnimationAction | null = null;
  let isPlaying = false;
  let isDisposed = false;
  const start = (name: string): void => {
    const next = actions.get(name);
    if (!next) return;
    const previous = current;
    next.reset().play();
    if (previous && previous !== next) next.crossFadeFrom(previous, FADE_S, false);
    current = next;
    isPlaying = true;
  };
  mixer.addEventListener('finished', ({ action }) => {
    if (action !== current) return;
    // A comemoração já soma com a chegada automática, que precisa terminar em 5 s (WCAG 2.2.2).
    if (action === actions.get('greet')) start('idle');
    else isPlaying = false;
  });

  return {
    group,
    get isPlaying() {
      return isPlaying;
    },
    play(clip) {
      if (!isDisposed) start(clip);
    },
    update(deltaS) {
      if (isPlaying) mixer.update(Math.min(Math.max(deltaS, 0), MAX_DELTA_S));
    },
    dispose() {
      if (isDisposed) return;
      isDisposed = true;
      isPlaying = false;
      mixer.stopAllAction();
      mixer.uncacheRoot(group);
      for (const geometry of geometries) geometry.dispose();
      material.dispose();
    },
  };
}
