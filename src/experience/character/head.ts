// Cabeça raspada com barba cheia em degradê, orelhas grandes e sobrancelhas grossas (traços de
// docs/conteudo/personagem.md). A barba é a própria malha da cabeça, deslocada e recolorida por
// vértice: assim o degradê das costeletas existe sem textura.
import { BoxGeometry, Color, SphereGeometry, type BufferGeometry, type Vector3 } from 'three';
import { characterColors } from './palette';
import { part, superellipse } from './parts';

/** Centro da cabeça acima da articulação do pescoço. */
const CENTER_Y_M = 0.3;
const HALF = { x: 0.205, y: 0.26, z: 0.215 } as const;
// Expoente da superelipse: 2 seria um ovo; acima disso, a mandíbula fica mais quadrada.
const SQUARENESS = 2.4;
const BEARD_THICKNESS_M = 0.009;

const smooth = (from: number, to: number, value: number): number => {
  const t = Math.min(Math.max((value - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

/** Profundidade do rosto em um ponto da frente, para apoiar olhos, boca e sobrancelhas. */
function faceDepth(x: number, y: number): number {
  const rest =
    1 - Math.abs(x / HALF.x) ** SQUARENESS - Math.abs((y - CENTER_Y_M) / HALF.y) ** SQUARENESS;
  return HALF.z * Math.max(rest, 0) ** (1 / SQUARENESS);
}

/** Densidade da barba, de 0 a 1, em coordenadas normalizadas da cabeça (frente em +w). */
export function beardDensity(u: number, v: number, w: number): number {
  const isBeside = 1 - smooth(0.35, 0.6, w);
  const behindEar = smooth(-0.3, -0.05, w);
  // A linha da barba sobe do canto da boca até a costeleta.
  const cheekLine = -0.34 + 0.36 * smooth(0.3, 0.95, Math.abs(u));
  const cheek = 1 - smooth(cheekLine - 0.16, cheekLine + 0.12, v);
  const sideburn = 1 - smooth(-0.2, 0.4, v);
  const besideNose = 1 - smooth(-0.4, -0.3, v);
  const front = smooth(0.75, 0.95, w) * (1 - smooth(0.4, 0.62, Math.abs(u)));
  const cheeks = cheek * (1 - isBeside) + sideburn * isBeside;
  return behindEar * (cheeks * (1 - front) + besideNose * front);
}

function buildSkull(): BufferGeometry {
  const geometry = new SphereGeometry(1, 60, 48);
  const skin = new Color(characterColors.skin);
  const shade = new Color(characterColors.skinShade);
  const beard = new Color(characterColors.beard);
  const colorAt = (point: Vector3): Color => {
    const { x: u, y: v, z: w } = superellipse(point.clone(), SQUARENESS);
    // Couro cabeludo raspado: um tom mais escuro no topo.
    const scalp = smooth(0.45, 1, v) * 0.45;
    return skin
      .clone()
      .lerp(shade, scalp)
      .lerp(beard, beardDensity(u, v, w));
  };
  return part(geometry, colorAt, (point) => {
    const { x: u, y: v, z: w } = superellipse(point, SQUARENESS);
    const thickness = beardDensity(u, v, w) * BEARD_THICKNESS_M;
    // A nuca termina mais alta do que o queixo.
    const nape = v < 0 ? smooth(0.2, 0.9, -w) * 0.26 : 0;
    point.set(
      u * (HALF.x + thickness),
      CENTER_Y_M + v * (HALF.y + thickness) * (1 - nape),
      w * (HALF.z + thickness),
    );
  });
}

function buildBrow(side: 1 | -1): BufferGeometry {
  const width = 0.09;
  return part(new BoxGeometry(width, 0.022, 0.012, 10, 2, 1), characterColors.beard, (point) => {
    const along = (point.x * side) / (width / 2);
    // Mais grossa junto ao nariz, arqueada e afinando para fora.
    const taper = 1 - smooth(0.1, 1, along) * 0.55;
    const x = side * 0.082 + point.x;
    const y = 0.392 + point.y * taper - (along - 0.1) ** 2 * 0.012 - along * 0.002;
    point.set(x, y, faceDepth(x, y) + point.z + 0.002);
  });
}

function buildEye(side: 1 | -1): BufferGeometry[] {
  const x = side * 0.078;
  const y = 0.322;
  const depth = faceDepth(x, y);
  return [
    part(new SphereGeometry(1, 16, 12), characterColors.eye, (point) => {
      point.set(x + point.x * 0.022, y + point.y * 0.028, depth + point.z * 0.01);
    }),
    part(new SphereGeometry(1, 8, 6), characterColors.highlight, (point) => {
      point.set(
        x + 0.007 + point.x * 0.006,
        y + 0.01 + point.y * 0.006,
        depth + 0.009 + point.z * 0.004,
      );
    }),
  ];
}

function buildEar(side: 1 | -1): BufferGeometry[] {
  const place = (
    size: readonly [number, number, number],
    x: number,
    color: number,
  ): BufferGeometry =>
    part(new SphereGeometry(1, 16, 12), color, (point) => {
      point.set(side * (x + point.x * size[0]), 0.3 + point.y * size[1], -0.02 + point.z * size[2]);
    });
  return [
    place([0.024, 0.066, 0.04], 0.208, characterColors.skin),
    place([0.012, 0.042, 0.022], 0.226, characterColors.skinShade),
  ];
}

export function buildHead(): BufferGeometry[] {
  const mouthY = 0.158;
  const nose = part(new SphereGeometry(1, 16, 14), characterColors.skin, (point) => {
    // Dorso estreito em cima e ponta larga embaixo.
    const width = 0.024 + smooth(0.6, -0.7, point.y) * 0.014;
    const reach = 0.014 + smooth(0.9, -0.5, point.y) * 0.026;
    point.set(
      point.x * width,
      0.246 + point.y * 0.044,
      faceDepth(0, 0.248) - 0.004 + point.z * reach,
    );
  });
  const lips = part(new SphereGeometry(1, 20, 10), characterColors.lips, (point) => {
    const x = point.x * 0.04;
    const y = mouthY + point.y * 0.013 + point.x * point.x * 0.007;
    point.set(x, y, faceDepth(x, y) + BEARD_THICKNESS_M - 0.002 + point.z * 0.008);
  });
  const neck = part(new SphereGeometry(1, 20, 14), characterColors.skin, (point) => {
    superellipse(point, 4);
    point.set(point.x * 0.08, 0.035 + point.y * 0.1, -0.012 + point.z * 0.084);
  });
  return [
    buildSkull(),
    neck,
    nose,
    lips,
    buildBrow(1),
    buildBrow(-1),
    ...buildEye(1),
    ...buildEye(-1),
    ...buildEar(1),
    ...buildEar(-1),
  ];
}
