import { defineComponent } from '../ecs/world';
import { composeMatrix } from '../math/math';
import type { Quat, Vec3 } from '../math/math';
import type { CameraState, Environment, Handle, LightDesc } from './renderer';

/** Where an entity is. `prev*` is where it was at the last fixed step: the renderer draws between the two, so movement is smooth at any frame rate. */
export const Transform = defineComponent('Transform', () => ({
  position: [0, 0, 0] as Vec3,
  rotation: [0, 0, 0, 1] as Quat,
  scale: [1, 1, 1] as Vec3,
  prevPosition: [0, 0, 0] as Vec3,
  prevRotation: [0, 0, 0, 1] as Quat,
  /** Set after a jump (a teleport, a new map): the next frame is not blended with the old place. */
  teleported: true,
}));

/** Something to draw: a geometry and a material made by the renderer (`createGeometry`, `createMaterial`). */
export const MeshRenderer = defineComponent('MeshRenderer', () => ({
  geometry: 0 as Handle,
  material: 0 as Handle,
  castShadow: true,
  receiveShadow: true,
  visible: true,
  /** The object of the renderer (made by the render system). */
  handle: 0 as Handle,
}));

/**
 * Many copies of one mesh drawn in a single call (a forest, a field of grass, a wall of bricks). The copies are matrices in `transforms`
 * (16 numbers each): fill them with `setInstance` and they are sent to the renderer when `dirty`. It has no Transform of its own: the copies are in world space.
 */
export const InstancedMeshRenderer = defineComponent('InstancedMesh', () => ({
  geometry: 0 as Handle,
  material: 0 as Handle,
  transforms: new Float32Array(16 * 16),
  count: 0,
  castShadow: true,
  receiveShadow: true,
  visible: true,
  /** Set to true after changing `transforms` or `count` (`setInstance` does it). */
  dirty: true,
  handle: 0 as Handle,
  /** How many copies the renderer's object was made for (the object is made again when `transforms` grows). */
  capacity: 0,
}));
export type InstancedMeshData = ReturnType<typeof InstancedMeshRenderer.create>;

/** Puts copy number `index` at a place (making room when it is past the end). */
export function setInstance(m: InstancedMeshData, index: number, position: Vec3, rotation: Quat = [0, 0, 0, 1], scale: Vec3 = [1, 1, 1]): void {
  if ((index + 1) * 16 > m.transforms.length) {
    const grown = new Float32Array(Math.max(m.transforms.length * 2, (index + 1) * 16)); grown.set(m.transforms); m.transforms = grown;
  }
  composeMatrix(m.transforms, index * 16, position, rotation, scale);
  if (index >= m.count) m.count = index + 1;
  m.dirty = true;
}

export const LightSource = defineComponent('LightSource', () => ({
  desc: { kind: 'point', color: [1, 0.7, 0.4], intensity: 1, distance: 10 } as LightDesc,
  /** Set to true after changing `desc`. */
  dirty: false,
  handle: 0 as Handle,
}));

/** The camera of the scene (the first one is used). */
export const CameraComponent = defineComponent('Camera', () => ({
  state: { kind: 'orthographic', position: [20, 20, 20], target: [0, 0, 0], size: 20, near: 0.1, far: 400 } as CameraState,
}));

/** The sky, the fog and the exposure of the scene (the first one is used). */
export const EnvironmentComponent = defineComponent('Environment', () => ({
  env: { background: [0.05, 0.06, 0.09], fogColor: [0.05, 0.06, 0.09], fogDensity: 0.01, exposure: 1 } as Environment,
}));
