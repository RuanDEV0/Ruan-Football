import {
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  type BoxGeometry,
  type MeshStandardMaterial,
  type Object3D,
} from 'three';

function isGroup(object: Object3D): object is Group {
  return object instanceof Group;
}

/**
 * Desenha de uma vez os blocos de vários grupos nomeados. Os originais ficam invisíveis no lugar:
 * o nome e os limites de cada grupo continuam consultáveis.
 */
export function instanceAcross(root: Group, geometry: BoxGeometry): InstancedMesh[] {
  root.updateMatrixWorld(true);
  const toRoot = new Matrix4().copy(root.matrixWorld).invert();
  const batches = new Map<MeshStandardMaterial, Mesh[]>();
  root.traverse((object) => {
    if (!(object instanceof Mesh) || object instanceof InstancedMesh) return;
    // Mesmo contrato de instanceBlocks: caixas com MeshStandardMaterial.
    const block = object as Mesh<BoxGeometry, MeshStandardMaterial>;
    if (block.geometry !== geometry || !block.visible) return;
    batches.set(block.material, [...(batches.get(block.material) ?? []), block]);
  });
  return [...batches].map(([material, blocks]) => {
    const mesh = new InstancedMesh(geometry, material, blocks.length);
    const matrix = new Matrix4();
    blocks.forEach((block, index) => {
      mesh.setMatrixAt(index, matrix.multiplyMatrices(toRoot, block.matrixWorld));
      block.visible = false;
    });
    root.add(mesh);
    return mesh;
  });
}

export function instanceBlocks(root: Group, geometry: BoxGeometry): InstancedMesh[] {
  const instances: InstancedMesh[] = [];
  const groups: Group[] = [];
  root.traverse((object) => {
    if (isGroup(object)) groups.push(object);
  });
  for (const group of groups) {
    const batches = new Map<MeshStandardMaterial, Mesh<BoxGeometry, MeshStandardMaterial>[]>();
    for (const child of group.children) {
      if (
        !(child instanceof Mesh) ||
        child instanceof InstancedMesh ||
        child.name ||
        !child.visible ||
        child.geometry !== geometry
      )
        continue;
      // Os blocos deste construtor usam exclusivamente BoxGeometry e MeshStandardMaterial.
      const block = child as Mesh<BoxGeometry, MeshStandardMaterial>;
      const batch = batches.get(block.material) ?? [];
      batch.push(block);
      batches.set(block.material, batch);
    }
    for (const [material, blocks] of batches) {
      const mesh = new InstancedMesh(geometry, material, blocks.length);
      blocks.forEach((block, index) => {
        block.updateMatrix();
        mesh.setMatrixAt(index, block.matrix);
        group.remove(block);
      });
      group.add(mesh);
      instances.push(mesh);
    }
  }
  return instances;
}
