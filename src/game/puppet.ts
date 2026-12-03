import { MeshRenderer } from '@engine/index';
import type { Entity, Handle, MeshData, Renderer, World } from '@engine/index';
import { frameAt, frames } from './art/clips';
import type { Clip, Frames, Pose } from './art/clips';

/** All the poses of one model, ready to be worn by any number of entities. */
export type Puppet = Frames<Handle>;

export const puppet = (r: Renderer, build: (pose: Pose) => MeshData): Puppet => frames((pose) => r.createGeometry(build(pose)));

export function wear(world: World, entity: Entity, p: Puppet, clip: Clip, time: number): void {
  const m = world.get(entity, MeshRenderer);
  if (m) m.geometry = p[clip][frameAt(clip, time)]!;
}
