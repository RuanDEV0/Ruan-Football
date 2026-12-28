// Estúdio local do personagem: renderiza poses para o ciclo visual e as imagens do site. Só é importado
// por tests/visual, pelo servidor de desenvolvimento; nunca entra no bundle.
import {
  AmbientLight,
  AnimationMixer,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from 'three';
import { createCharacter } from '@/experience/character/actor';
import { buildClip, clipKeys, type PoseKey } from '@/experience/character/clips';

export interface StudioShot {
  readonly clip?: string;
  readonly keys?: readonly PoseKey[];
  readonly atS?: number;
  readonly turnDeg?: number;
  readonly camera: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly fovDeg?: number;
  /** Sem fundo, a imagem sai com transparência. */
  readonly background?: number;
}

export function renderShot(canvas: HTMLCanvasElement, shot: StudioShot): void {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  if (shot.background !== undefined) scene.background = new Color(shot.background);
  scene.add(new HemisphereLight(0xdfe9ff, 0x3a5a44, 1.5), new AmbientLight(0xffffff, 0.35));
  const key = new DirectionalLight(0xfff1dc, 2.6);
  key.position.set(-2, 4, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.01;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1 });
  const rim = new DirectionalLight(0xffb347, 1.4);
  rim.position.set(3, 3, -3);
  scene.add(key, rim);
  const floor = new Mesh(
    new PlaneGeometry(30, 30),
    new MeshStandardMaterial({ color: 0x174b2a, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  if (shot.background !== undefined) scene.add(floor);
  const character = createCharacter();
  character.group.rotation.y = ((shot.turnDeg ?? 0) * Math.PI) / 180;
  scene.add(character.group);
  const keys = shot.keys ?? clipKeys[(shot.clip ?? 'idle') as keyof typeof clipKeys];
  const mixer = new AnimationMixer(character.group);
  mixer.clipAction(buildClip('studio', keys)).play();
  mixer.setTime(shot.atS ?? 0);
  const camera = new PerspectiveCamera(shot.fovDeg ?? 26, canvas.width / canvas.height, 0.1, 50);
  camera.position.set(...shot.camera);
  camera.lookAt(...shot.target);
  renderer.render(scene, camera);
  character.dispose();
  renderer.dispose();
}
