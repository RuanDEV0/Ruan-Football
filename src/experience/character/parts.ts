import { Color, Float32BufferAttribute, SphereGeometry, Vector3, type BufferGeometry } from 'three';

type ColorSource = number | ((point: Vector3) => Color);

/** Colore por vértice, na forma original, e depois move cada vértice para o lugar final. */
export function part(
  geometry: BufferGeometry,
  color: ColorSource,
  shape: (point: Vector3) => void,
): BufferGeometry {
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const flat = typeof color === 'number' ? new Color(color) : null;
  const point = new Vector3();
  for (let index = 0; index < position.count; index += 1) {
    point.fromBufferAttribute(position, index);
    const value = flat ?? (typeof color === 'function' ? color(point) : null);
    value?.toArray(colors, index * 3);
    shape(point);
    position.setXYZ(index, point.x, point.y, point.z);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** Leva um ponto da esfera unitária à superelipse: expoentes altos aproximam um bloco arredondado. */
export function superellipse(point: Vector3, exponent: number): Vector3 {
  const sum =
    Math.abs(point.x) ** exponent + Math.abs(point.y) ** exponent + Math.abs(point.z) ** exponent;
  return point.multiplyScalar(sum ** (-1 / exponent));
}

type Triple = readonly [number, number, number];

export interface BlockOptions {
  /** 2 é um elipsoide; o padrão é um bloco de cantos suaves. */
  readonly exponent?: number;
  /** Largura do topo em relação à base. */
  readonly taper?: number;
}

export function block(
  half: Triple,
  center: Triple,
  color: number,
  { exponent = 5, taper = 1 }: BlockOptions = {},
): BufferGeometry {
  return part(new SphereGeometry(1, 22, 16), color, (point) => {
    superellipse(point, exponent);
    const width = 1 + (taper - 1) * ((point.y + 1) / 2);
    point.set(
      center[0] + point.x * half[0] * width,
      center[1] + point.y * half[1],
      center[2] + point.z * half[2],
    );
  });
}
