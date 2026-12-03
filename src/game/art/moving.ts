/** Parts of a model that move: cut out of the still mesh and given a point to move about. */
import { merge, translate } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';

export type Motion = 'spin' | 'sweep' | 'bob' | 'flicker';
/** `mesh` and `glow` are drawn round `at`, a point of the building. `speed` is in radians a second. */
export interface Moving { mesh?: MeshData; glow?: MeshData; at: Vec3; motion: Motion; speed: number; finish?: 'dish'; aims?: boolean }
export interface Parts { p: MeshData[]; g: MeshData[]; m: Moving[]; smoke: Vec3[] }

export const newParts = (): Parts => ({ p: [], g: [], m: [], smoke: [] });

/** Remembers where the lists are now; calling the result makes everything added since move. */
export function from(parts: Parts): (motion: Motion, at: Vec3, speed: number, finish?: 'dish') => void {
  const p = parts.p.length, g = parts.g.length;
  return (motion, at, speed, finish) => {
    const cut = (list: MeshData[], start: number) => {
      const taken = list.splice(start);
      return taken.length ? translate(merge(taken), -at[0], -at[1], -at[2]) : undefined;
    };
    const mesh = cut(parts.p, p), glow = cut(parts.g, g);
    parts.m.push({ ...(mesh ? { mesh } : {}), ...(glow ? { glow } : {}), at, motion, speed, ...(finish ? { finish } : {}) });
  };
}
