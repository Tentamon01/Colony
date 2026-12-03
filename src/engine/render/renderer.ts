import type { Color, Vec3, Quat } from '../math/math';

/**
 * The renderer as the engine sees it. The game and the engine's systems only talk to this interface (handles, plain data), never to a graphics
 * library, so the picture can be drawn by three.js today and by a renderer of our own (WebGPU) later without touching the game.
 *
 * Colours are the numbers of the game's palette, 0 to 1, and light intensities are the ones of the first prototype (1 is a white surface facing the
 * light). The renderer uses them as they are, without converting between colour spaces, so that the same numbers give the same picture as before.
 */
export type Handle = number;

export interface MeshData {
  positions: Float32Array;
  normals?: Float32Array;
  uvs?: Float32Array;
  /** One colour for every vertex (sRGB, 3 values each). */
  colors?: Float32Array;
  indices?: Uint16Array | Uint32Array;
}

export interface MaterialDesc {
  color?: Color;
  roughness?: number;
  metalness?: number;
  emissive?: Color;
  emissiveIntensity?: number;
  /** Multiplies the colour of the material by the colours of the vertices. */
  vertexColors?: boolean;
  opacity?: number;
  doubleSided?: boolean;
  /** Not lit at all: flames, glows, the sky. */
  unlit?: boolean;
  flatShading?: boolean;
  /** A picture repeated over the surface by the uvs of the geometry, multiplied with the colour. It also serves as the bump map. */
  map?: HTMLCanvasElement;
  bumpScale?: number;
}

/** How a light's shadows are made (set when the light is made, not changed after: changing them costs). */
export interface ShadowDesc {
  /** Directional: half the width of the square the shadow covers, in world units. */
  size?: number;
  /** Resolution of the shadow map (2048 for the sun and moon, 512 for a torch). */
  mapSize?: number;
  bias?: number;
  normalBias?: number;
  /** Softness of the edge (point lights). */
  radius?: number;
  near?: number;
  far?: number;
}

export type LightDesc =
  | { kind: 'hemisphere'; sky: Color; ground: Color; intensity: number }
  /** Shines along `direction`; its position (setTransform) is the point it lights round, so the shadows follow the player. */
  | { kind: 'directional'; color: Color; intensity: number; direction: Vec3; castShadow?: boolean; shadow?: ShadowDesc }
  /** The light fades to nothing at `distance`, as `(1 - d / distance) ^ decay`. The number of lights of a scene must not change while it is played (see ARCHITECTURE.md). */
  | { kind: 'point'; color: Color; intensity: number; distance: number; decay?: number; castShadow?: boolean; shadow?: ShadowDesc };

export interface CameraState {
  kind: 'orthographic' | 'perspective';
  position: Vec3;
  target: Vec3;
  /** Orthographic: how many world units are seen from top to bottom. */
  size?: number;
  /** Perspective: the vertical field of view, in degrees. */
  fov?: number;
  near: number;
  far: number;
}

export interface Environment {
  background: Color;
  fogColor: Color;
  /** Exponential fog: 0 is none. */
  fogDensity: number;
  exposure: number;
}

/** `programs` is the number of shaders compiled so far: when it goes up during play, a frame paid for a compile (a hitch). */
export interface RenderStats { drawCalls: number; triangles: number; geometries: number; textures: number; programs: number; }

export interface Renderer {
  /** `canvas` is null when the engine has none of its own (the picture is made by something else that the engine only hosts). */
  init(canvas: HTMLCanvasElement | null): void;
  /** The size of the canvas in CSS pixels, and how many device pixels there are to one. */
  resize(width: number, height: number, pixelRatio: number): void;

  createGeometry(data: MeshData): Handle;
  createMaterial(desc: MaterialDesc): Handle;
  updateMaterial(material: Handle, desc: MaterialDesc): void;
  createObject(o: { geometry: Handle; material: Handle; castShadow?: boolean; receiveShadow?: boolean }): Handle;
  /** Gives an object another shape (a pose of an animation). */
  setGeometry(object: Handle, geometry: Handle): void;
  /** Many copies of one geometry drawn in a single call (a forest, a crowd, a wall of bricks). Up to `capacity` copies. */
  createInstanced(o: { geometry: Handle; material: Handle; capacity: number; castShadow?: boolean; receiveShadow?: boolean }): Handle;
  /** Places the copies: 16 numbers each (a column-major matrix, see `composeMatrix`), `count` of them. */
  setInstances(object: Handle, matrices: Float32Array, count: number): void;
  createLight(desc: LightDesc): Handle;
  updateLight(light: Handle, desc: LightDesc): void;

  setTransform(object: Handle, position: Vec3, rotation?: Quat, scale?: Vec3): void;
  setVisible(object: Handle, visible: boolean): void;
  /** Removes an object or a light (geometries and materials are removed with `release`). */
  destroy(object: Handle): void;
  release(resource: Handle): void;

  setCamera(camera: CameraState): void;
  setEnvironment(env: Environment): void;

  /**
   * Gets everything the scene uses ready (compiled shaders, buffers and textures on the graphics card, shadow maps) so that the first frames do
   * not stall. Run it behind a loading screen, after the scene is built and before it is shown.
   */
  prepare(): Promise<void>;

  /** The ray under a point of the canvas (CSS pixels): where the pointer points in the world. */
  screenRay(x: number, y: number): { origin: Vec3; direction: Vec3 };
  /** Where a point of the world is on the canvas (CSS pixels), for name tags and markers. */
  project(point: Vec3): { x: number; y: number; visible: boolean };

  render(): void;
  readonly stats: RenderStats;
  dispose(): void;
}
