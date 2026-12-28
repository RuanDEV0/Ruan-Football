import {
  Color,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Vector3,
  type BufferGeometry,
} from 'three';
import { BALL_RADIUS_M } from './layout';

const PATCH_COLOR = new Color(0x182923);
const PANEL_COLOR = new Color(0xf2f2e9);
// Ângulo do gomo escuro em torno de cada um dos 12 vértices do icosaedro.
const PATCH_COS = Math.cos(0.36);
const DETAIL = 7;

/** Bola clássica de gomos: cor por face, sem textura, para o giro do chute ficar visível. */
export function createBallGeometry(): BufferGeometry {
  const seed = new IcosahedronGeometry(1, 0).getAttribute('position');
  const centers = Array.from({ length: seed.count }, (_, index) =>
    new Vector3().fromBufferAttribute(seed, index),
  );
  const geometry = new IcosahedronGeometry(BALL_RADIUS_M, DETAIL);
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const corner = new Vector3();
  for (let index = 0; index < position.count; index += 3) {
    const middle = new Vector3();
    for (let offset = 0; offset < 3; offset += 1)
      middle.add(corner.fromBufferAttribute(position, index + offset));
    middle.normalize();
    const color = centers.some((center) => center.dot(middle) > PATCH_COS)
      ? PATCH_COLOR
      : PANEL_COLOR;
    for (let offset = 0; offset < 3; offset += 1) color.toArray(colors, (index + offset) * 3);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}
