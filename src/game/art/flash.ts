import type { MeshData } from '@engine/index';
import { block } from './shapes';
import { firing } from './clips';
import type { Pose } from './clips';

/** The burst at a muzzle, bigger on the first beat. */
export function flash(x: number, y: number, z: number, pose: Pose, s = 1, hot = 0xfff2b0, edge = 0xffa02a): MeshData[] {
  if (!firing(pose)) return [];
  const k = s * (Math.floor(pose.t * 4) % 2 ? 0.55 : 1);
  return [block(hot, 0.2 * k, 0.1 * k, 0.1 * k, x, y, z), block(edge, 0.08 * k, 0.2 * k, 0.2 * k, x - 0.06, y, z)];
}
