import type { World } from '../ecs/world';
import type { Quat, Vec3 } from '../math/math';
import { InstancedMeshRenderer, setInstance } from './components';
import type { InstancedMeshData } from './components';
import type { Handle } from './renderer';

/**
 * Copies of one mesh (all the pines of a map) put into square chunks of the world, one instanced mesh for each chunk. One draw call per chunk
 * that is on screen, and none for the chunks that are not: a forest of ten thousand trees costs what the trees in view cost.
 */
export class InstanceGrid {
  private readonly chunks = new Map<number, InstancedMeshData>();

  constructor(
    private readonly world: World,
    private readonly geometry: Handle,
    private readonly material: Handle,
    /** The side of a chunk in world units: small enough to be culled, large enough to keep the draw calls few (16 to 32 is a good range). */
    readonly chunkSize = 24,
    private readonly shadows: { cast?: boolean; receive?: boolean } = {},
  ) {}

  add(position: Vec3, rotation?: Quat, scale?: Vec3): void {
    const cx = Math.floor(position[0] / this.chunkSize), cz = Math.floor(position[2] / this.chunkSize);
    const key = (cx + 32768) * 65536 + (cz + 32768);
    let chunk = this.chunks.get(key);
    if (!chunk) {
      chunk = this.world.need(this.world.spawn(InstancedMeshRenderer), InstancedMeshRenderer);
      chunk.geometry = this.geometry; chunk.material = this.material; chunk.castShadow = this.shadows.cast ?? true; chunk.receiveShadow = this.shadows.receive ?? false;
      this.chunks.set(key, chunk);
    }
    setInstance(chunk, chunk.count, position, rotation, scale);
  }

  /** How many copies there are in all the chunks. */
  get count(): number { let n = 0; for (const c of this.chunks.values()) n += c.count; return n; }
  get chunkCount(): number { return this.chunks.size; }
}
