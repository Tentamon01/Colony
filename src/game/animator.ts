/** Turns, swings and floats the moving parts of buildings, and sends smoke up their chimneys. */
import { Transform, quatYaw } from '@engine/index';
import type { Entity, Scene, System, Vec3 } from '@engine/index';
import { SLIDE } from './art/moving';
import type { Motion } from './art/moving';

interface Item { entity: Entity; at: Vec3; motion: Motion | 'smoke'; speed: number; phase: number; home?: string }

export class Animator implements System {
  readonly name = 'animate';
  private scene!: Scene;
  private items: Item[] = [];
  private time = 0;
  /** Where turrets are firing: the building's place to the way it faces, for a moment. */
  private readonly aims = new Map<string, { yaw: number; until: number }>();

  /** Turns the turret of the building at (x, z) to face (tx, tz). */
  aim(x: number, z: number, tx: number, tz: number): void {
    this.aims.set(`${x},${z}`, { yaw: Math.atan2(-(tz - z), tx - x), until: this.time + 0.5 });
  }

  init(scene: Scene): void { this.scene = scene; }

  /** `at` is where the part is in the world. Parts of a building that is gone are forgotten by themselves. */
  add(entity: Entity, at: Vec3, motion: Item['motion'], speed: number, phase = (at[0] * 1.7 + at[2] * 2.3) % 6.28, home?: string): void {
    this.items.push({ entity, at, motion, speed, phase, ...(home ? { home } : {}) });
  }

  fixedUpdate(dt: number): void {
    this.time += dt;
    this.items = this.items.filter(({ entity, at, motion, speed, phase, home }) => {
      const t = this.scene.world.get(entity, Transform);
      if (!t) return false;
      const a = this.time * speed + phase;
      const aim = home ? this.aims.get(home) : undefined;
      if (aim && aim.until > this.time) {
        // The gun slams back along its line a few times a second as it fires.
        const kick = 0.11 * Math.max(0, 1 - ((this.time * 5) % 1) * 2.5);
        t.rotation = quatYaw(aim.yaw);
        t.position = [at[0] - Math.cos(aim.yaw) * kick, at[1], at[2] + Math.sin(aim.yaw) * kick];
        return true;
      }
      if (home) t.position = [at[0], at[1], at[2]];
      if (motion === 'piston') t.position = [at[0], at[1] + Math.sin(a) * 0.14, at[2]];
      else if (motion === 'wave') t.rotation = quatYaw(Math.sin(a) * 0.3 + Math.sin(a * 2.3) * 0.12);
      else if (motion === 'pulse') { const k = 1 + Math.sin(a) * 0.09; t.scale = [k, k, k]; }
      else if (motion === 'blink') { const k = a % 6.28 < 3.6 ? 1 : 0.35; t.scale = [k, k, k]; }
      else if (motion === 'slide') {
        const z = at[2] + ((a / 6.28) % 1) * SLIDE;
        if (z < t.position[2]) t.teleported = true;
        t.position = [at[0], at[1], z];
      }
      else if (motion === 'spin') t.rotation = quatYaw(a);
      else if (motion === 'sweep') t.rotation = quatYaw(Math.sin(a) * 1.1);
      else if (motion === 'bob') { t.position = [at[0], at[1] + Math.sin(a) * 0.09, at[2]]; t.rotation = quatYaw(a * 0.5); }
      else if (motion === 'flicker') { const k = 1 + Math.sin(a * 3) * 0.12 + Math.sin(a * 7.3) * 0.09; t.scale = [1, k, 1]; }
      else {
        // A puff climbs, swells, thins out and starts again.
        const life = (this.time * speed + phase) % 1;
        const size = (0.4 + life * 1.3) * (1 - life * life);
        t.position = [at[0] + life * 0.5, at[1] + life * 1.4, at[2] - life * 0.2];
        t.scale = [size, size, size];
        t.teleported = true;
      }
      return true;
    });
  }
}
