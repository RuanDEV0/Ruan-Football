import { Box3, Mesh, Vector3, type Object3D } from 'three';
import { expect, it, vi } from 'vitest';
import { createCharacter, type CharacterClip } from '@/experience/character/actor';
import { CHARACTER_HEIGHT_M } from '@/experience/character/palette';

const STEP_S = 1 / 30;
// WCAG 2.2.2: movimento que começa sozinho e passa de 5 s exigiria um controle de pausa.
const MAX_AUTOMATIC_MOTION_S = 5;

function isMesh(object: Object3D): object is Mesh {
  return object instanceof Mesh;
}

function meshes(root: Object3D): Mesh[] {
  const found: Mesh[] = [];
  root.traverse((object) => {
    if (isMesh(object)) found.push(object);
  });
  return found;
}

function bone(root: Object3D, name: string): Object3D {
  const found = root.getObjectByName(name);
  if (!found) throw new Error(`Osso ausente: ${name}`);
  return found;
}

const heightOf = (object: Object3D): number => object.getWorldPosition(new Vector3()).y;

function playThrough(clip: CharacterClip, onStep: (root: Object3D) => void): number {
  const character = createCharacter();
  character.play(clip);
  let elapsedS = 0;
  while (character.isPlaying && elapsedS < 20) {
    character.update(STEP_S);
    elapsedS += STEP_S;
    character.group.updateMatrixWorld(true);
    onStep(character.group);
  }
  character.dispose();
  return elapsedS;
}

it('stands on the ground at its planned height, with one mesh per joint', () => {
  const character = createCharacter();
  character.group.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(character.group, true);
  expect(bounds.min.y).toBeCloseTo(0, 1);
  expect(bounds.max.y).toBeGreaterThan(CHARACTER_HEIGHT_M - 0.03);
  expect(bounds.max.y).toBeLessThan(CHARACTER_HEIGHT_M + 0.03);
  const parts = meshes(character.group);
  expect(parts.length).toBeLessThanOrEqual(12);
  const triangles = parts.reduce(
    (total, { geometry }) =>
      total + (geometry.index?.count ?? geometry.getAttribute('position').count) / 3,
    0,
  );
  expect(triangles).toBeLessThan(25_000);
  character.dispose();
});

it('moves each forearm with its upper arm, because the parts are rigid', () => {
  const character = createCharacter();
  const hand = bone(character.group, 'hand_r');
  character.group.updateMatrixWorld(true);
  const before = heightOf(hand);
  bone(character.group, 'upper_arm_r').rotation.set(0, 0, -Math.PI);
  character.group.updateMatrixWorld(true);
  expect(heightOf(hand)).toBeGreaterThan(before + 0.5);
  character.dispose();
});

it('waves with the right hand above the shoulder and comes to rest', () => {
  let highest = 0;
  const duration = playThrough('greet', (root) => {
    highest = Math.max(highest, heightOf(bone(root, 'hand_r')) - heightOf(bone(root, 'head')));
  });
  expect(highest).toBeGreaterThan(0);
  expect(duration).toBeLessThanOrEqual(MAX_AUTOMATIC_MOTION_S);
});

it('leaves the ground when celebrating and never sinks into it', () => {
  let highest = 0;
  let lowest = Infinity;
  const duration = playThrough('celebrate', (root) => {
    const { min } = new Box3().setFromObject(root, true);
    highest = Math.max(highest, min.y);
    lowest = Math.min(lowest, min.y);
  });
  expect(highest).toBeGreaterThan(0.15);
  expect(lowest).toBeGreaterThan(-0.05);
  expect(duration).toBeLessThanOrEqual(MAX_AUTOMATIC_MOTION_S);
});

it('releases its resources once', () => {
  const character = createCharacter();
  const spies = meshes(character.group).map(({ geometry }) => vi.spyOn(geometry, 'dispose'));
  character.dispose();
  character.dispose();
  for (const spy of spies) expect(spy).toHaveBeenCalledTimes(1);
});
