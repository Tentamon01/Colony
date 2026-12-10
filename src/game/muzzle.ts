/**
 * Muzzle flashes as effects: each frame a firing body is shown, call update() with the clip and time it is shown at.
 * The gun kicks on the first frame of each half of an attack clip; a flash plays there, at the muzzle as the rig has
 * posed it, turned the way the body faces.
 */
import type { Vec3 } from '@engine/index';
import { CLIPS, firing, frameAt } from './art/clips';
import type { Clip } from './art/clips';
import { muzzleAt, muzzleEffect } from './art/smoothUnits';
import { playEffect } from './effects';

export class MuzzleFlashes {
  private readonly shown = new Map<unknown, number>();

  /** `who` is anything that stays the same for one body (its id); `scale` if the body is drawn scaled. */
  update(who: unknown, faction: string, slot: number, clip: Clip, time: number, at: Vec3, yaw: number, scale = 1): void {
    if (!firing({ clip, t: 0 })) { this.shown.delete(who); return; }
    const n = CLIPS[clip].frames, i = frameAt(clip, time);
    const before = this.shown.get(who);
    this.shown.set(who, i);
    if (i === before || i % (n / 2) !== 0) return;
    const effect = muzzleEffect(faction, slot), m = muzzleAt(faction, slot, { clip, t: i / n });
    if (!effect || !m) return;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const [name, size = 1] = effect;
    playEffect(name, [at[0] + (m[0] * c + m[2] * s) * scale, at[1] + m[1] * scale, at[2] + (-m[0] * s + m[2] * c) * scale], yaw, scale * size);
  }

  /** Where the muzzle is in the world, for a body at `at` facing `yaw`, as the attack pose holds it. */
  where(faction: string, slot: number, at: Vec3, yaw: number, scale = 1): Vec3 | undefined {
    const m = muzzleAt(faction, slot, { clip: 'attack', t: 0 });
    if (!m) return undefined;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    return [at[0] + (m[0] * c + m[2] * s) * scale, at[1] + m[1] * scale, at[2] + (-m[0] * s + m[2] * c) * scale];
  }

  /** One flash for one real shot, at the muzzle. */
  once(faction: string, slot: number, at: Vec3, yaw: number, scale = 1): void {
    const effect = muzzleEffect(faction, slot), where = this.where(faction, slot, at, yaw, scale);
    if (!effect || !where) return;
    const [name, size = 1] = effect;
    playEffect(name, where, yaw, scale * size);
  }

  forget(who: unknown): void { this.shown.delete(who); }
}
