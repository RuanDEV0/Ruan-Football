// Experimento da Etapa 7: trecho de corrida, contato e bola no ângulo com o boneco do campo, para comparar
// com a gravação. Só o servidor de desenvolvimento importa este arquivo; nada daqui entra no bundle.
import {
  AnimationMixer,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { createCharacter } from '@/experience/character/actor';
import { buildClip, restPose, type Pose, type PoseKey } from '@/experience/character/clips';
import { createKit } from '@/experience/world/kit';
import { buildGoalFrame } from '@/experience/world/landmarks';
import { BALL_RADIUS_M, GOAL_HEIGHT_M, GOAL_WIDTH_M } from '@/experience/world/layout';

export const TAKE_DURATION_S = 2;
const CONTACT_S = 1.12;
const RUN_DISTANCE_M = 3.2;
const GOAL_DISTANCE_M = 6;
const FLIGHT_S = 0.55;

const stride = (leading: 'r' | 'l'): Pose => {
  const front = { thigh: [-48, 0, 0], shin: [42, 0, 0], arm: [38, 0, 0] } as const;
  const back = { thigh: [28, 0, 0], shin: [62, 0, 0], arm: [-42, 0, 0] } as const;
  const [right, left] = leading === 'r' ? [front, back] : [back, front];
  return {
    lift: 0.02,
    spine: [12, 0, 0],
    head: [-6, 0, 0],
    thigh_r: right.thigh,
    shin_r: right.shin,
    thigh_l: left.thigh,
    shin_l: left.shin,
    upper_arm_r: right.arm,
    upper_arm_l: left.arm,
    forearm_r: [-75, 0, 0],
    forearm_l: [-75, 0, 0],
  };
};

const keys: readonly PoseKey[] = [
  { atS: 0, pose: stride('l') },
  { atS: 0.27, pose: stride('r') },
  { atS: 0.54, pose: stride('l') },
  { atS: 0.76, pose: stride('r') },
  {
    atS: 0.98,
    pose: {
      lift: -0.03,
      spine: [-6, 14, 6],
      head: [16, 0, 0],
      thigh_l: [-20, 0, 0],
      shin_l: [22, 0, 0],
      thigh_r: [42, 0, -8],
      shin_r: [86, 0, 0],
      upper_arm_l: [-30, 0, 72],
      upper_arm_r: [40, 0, -20],
      forearm_l: [-20, 0, 0],
      forearm_r: [-30, 0, 0],
    },
  },
  {
    atS: CONTACT_S,
    pose: {
      lift: -0.02,
      spine: [8, -6, 4],
      head: [14, 0, 0],
      thigh_l: [-4, 0, 0],
      shin_l: [10, 0, 0],
      thigh_r: [-24, 0, -4],
      shin_r: [12, 0, 0],
      upper_arm_l: [10, 0, 60],
      upper_arm_r: [20, 0, -34],
      forearm_l: [-20, 0, 0],
      forearm_r: [-20, 0, 0],
    },
  },
  {
    atS: 1.32,
    pose: {
      lift: 0.03,
      spine: [-4, -18, 0],
      head: [0, 0, 0],
      thigh_l: [6, 0, 0],
      shin_l: [8, 0, 0],
      thigh_r: [-84, 0, 6],
      shin_r: [14, 0, 0],
      upper_arm_l: [-40, 0, 40],
      upper_arm_r: [45, 0, -30],
      forearm_l: [-30, 0, 0],
      forearm_r: [-20, 0, 0],
    },
  },
  { atS: 1.75, pose: restPose },
  { atS: TAKE_DURATION_S, pose: restPose },
];

export interface PenaltyTake {
  renderAt(timeS: number): void;
  dispose(): void;
}

export function createPenaltyTake(canvas: HTMLCanvasElement): PenaltyTake {
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.shadowMap.enabled = true;
  const scene = new Scene();
  scene.background = new Color(0x0a121a);
  const light = new DirectionalLight(0xfff1dc, 2.8);
  light.position.set(5, 9, 6);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  Object.assign(light.shadow.camera, { left: -6, right: 6, top: 8, bottom: -8 });
  scene.add(light, new HemisphereLight(0xc8d8ff, 0x2a4a34, 1.4));
  const kit = createKit();
  const turf = new Mesh(new PlaneGeometry(60, 60), new MeshStandardMaterial({ color: 0x174b2a }));
  turf.rotation.x = -Math.PI / 2;
  turf.receiveShadow = true;
  const goal = buildGoalFrame(kit, 'goal');
  goal.position.z = -GOAL_DISTANCE_M;
  const markings = new Group();
  kit.addBox(markings, kit.materials.line, [18, 0.01, 0.1], [0, 0.005, -GOAL_DISTANCE_M]);
  const ball = new Mesh(kit.geometries.ball, kit.materials.ball);
  ball.castShadow = true;
  const character = createCharacter();
  character.group.rotation.y = Math.PI;
  scene.add(turf, goal, markings, ball, character.group);
  const mixer = new AnimationMixer(character.group);
  mixer.clipAction(buildClip('take', keys)).play();
  const camera = new PerspectiveCamera(38, canvas.width / canvas.height, 0.1, 80);
  camera.position.set(2.6, 1.9, 6.4);
  camera.lookAt(0, 1.05, -1.4);
  // Ângulo superior direito visto de quem chuta, como Ruan informou.
  const target = new Vector3(GOAL_WIDTH_M / 2 - 0.35, GOAL_HEIGHT_M - 0.35, -GOAL_DISTANCE_M - 0.7);
  return {
    renderAt(timeS) {
      const run = Math.min(timeS / 0.98, 1);
      character.group.position.set(-0.12 - (1 - run) * 0.3, 0, 0.32 + (1 - run) * RUN_DISTANCE_M);
      const flight = Math.min(Math.max((timeS - CONTACT_S) / FLIGHT_S, 0), 1);
      const drop = Math.min(Math.max((timeS - CONTACT_S - FLIGHT_S) / 0.4, 0), 1);
      ball.position.set(
        target.x * flight,
        Math.max(
          BALL_RADIUS_M + (target.y - BALL_RADIUS_M) * flight + 0.5 * flight * (1 - flight),
          BALL_RADIUS_M,
        ) *
          (1 - drop * drop) +
          BALL_RADIUS_M * drop * drop,
        target.z * flight,
      );
      ball.rotation.x = -flight * 14;
      mixer.setTime(Math.min(timeS, TAKE_DURATION_S - 0.001));
      renderer.render(scene, camera);
    },
    dispose() {
      character.dispose();
      kit.dispose();
      renderer.dispose();
    },
  };
}
