// Árvores estilizadas em volta do alambrado: dão profundidade ao diorama sem esconder o campo na vista
// geral (teste em tests/unit/field.test.ts). Posições inventadas; não representam um lugar real.
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import type { Kit } from './kit';

interface Tree {
  readonly x: number;
  readonly z: number;
  readonly heightM: number;
}

const trees = [
  { x: -13.2, z: -18, heightM: 4.6 },
  { x: -14.4, z: -12.5, heightM: 3.8 },
  { x: -13, z: -6, heightM: 5 },
  { x: -14.2, z: 0.5, heightM: 4.2 },
  { x: -13.2, z: 7, heightM: 4.8 },
  { x: -14.3, z: 13.5, heightM: 3.9 },
  { x: -13.1, z: 20, heightM: 4.5 },
  { x: 13.8, z: -18.5, heightM: 4.4 },
  { x: 14.4, z: -12, heightM: 3.6 },
  { x: 13.4, z: -6, heightM: 3.4 },
] as const satisfies readonly Tree[];

// Três volumes por copa, em fração da altura da árvore: centro e raio.
const crown = [
  { offset: [0, 0.66, 0], radius: 0.3 },
  { offset: [0.16, 0.52, 0.1], radius: 0.22 },
  { offset: [-0.15, 0.5, -0.09], radius: 0.23 },
] as const;

export function createTrees(kit: Kit): { group: Group; dispose: () => void } {
  const group = new Group();
  group.name = 'trees';
  const leaves = new InstancedMesh(
    kit.geometries.crown,
    kit.materials.leaves,
    trees.length * crown.length,
  );
  leaves.name = 'tree-crowns';
  const matrix = new Matrix4();
  const turn = new Quaternion();
  const up = new Vector3(0, 1, 0);
  trees.forEach(({ x, z, heightM }, index) => {
    const trunkHeight = heightM * 0.5;
    kit.addBox(
      group,
      kit.materials.trunk,
      [0.22, trunkHeight, 0.22],
      [x, trunkHeight / 2 - 0.15, z],
    );
    crown.forEach(({ offset, radius }, part) => {
      const size = radius * heightM;
      matrix.compose(
        new Vector3(x + offset[0] * heightM, offset[1] * heightM, z + offset[2] * heightM),
        turn.setFromAxisAngle(up, index * 1.7 + part),
        new Vector3(size, size * 0.92, size),
      );
      leaves.setMatrixAt(index * crown.length + part, matrix);
    });
  });
  group.add(leaves);
  return {
    group,
    dispose: () => {
      leaves.dispose();
    },
  };
}
