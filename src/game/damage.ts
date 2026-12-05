/** What hurt buildings show: smoke once below two thirds of their health, fire too below one third. */
import { Transform } from '@engine/index';
import type { Entity, Scene } from '@engine/index';
import { KINDS } from './base';
import type { Building } from './base';

export interface DamageArt { smoke: (x: number, z: number) => Entity; flame: (x: number, z: number) => Entity }

interface Hurt { stage: 1 | 2; smoke: Entity[]; flames: Entity[] }

export class Damage {
  private readonly shown = new Map<Building, Hurt>();

  constructor(private readonly art: DamageArt) {}

  update(scene: Scene, buildings: readonly Building[], seconds: number): void {
    for (const [b, hurt] of this.shown) if (!buildings.includes(b)) { this.clear(scene, hurt); this.shown.delete(b); }
    for (const b of buildings) {
      const left = b.health / KINDS[b.kind].hp;
      const stage = left < 1 / 3 ? 2 : left < 2 / 3 ? 1 : 0;
      let hurt = this.shown.get(b);
      if (hurt && hurt.stage !== stage) { this.clear(scene, hurt); this.shown.delete(b); hurt = undefined; }
      if (!stage) continue;
      if (!hurt) {
        const make = (count: number, one: DamageArt['smoke']) => Array.from({ length: count }, () => one(b.x, b.z));
        this.shown.set(b, hurt = { stage, smoke: make(stage * 3, this.art.smoke), flames: make(stage === 2 ? 5 : 0, this.art.flame) });
      }
      const reach = b.area.r;
      const move = (e: Entity, x: number, y: number, z: number, size: number, tall = 1) => {
        const t = scene.world.get(e, Transform);
        if (!t) return;
        t.position = [x, y, z]; t.scale = [size, size * tall, size]; t.teleported = true;
      };
      // Smoke climbs from two places and swells as it goes.
      hurt.smoke.forEach((e, i) => {
        const age = (seconds * 0.35 + i / hurt.smoke.length) % 1, side = i % 2 ? 1 : -1;
        move(e, b.x + side * reach * 0.3 + age * 0.8, 1.6 + age * 3, b.z - side * reach * 0.25, 0.8 + age * 1.5);
      });
      // Flames lick at the walls, each at its own pace.
      hurt.flames.forEach((e, i) => {
        const a = i * 2.4 + b.id, flick = 0.7 + 0.3 * Math.sin(seconds * (9 + i) + i * 1.7);
        // Spread over the roof and the sides turned towards the camera, where they can be seen.
        const out = reach * (0.35 + 0.4 * ((i * 0.37) % 1));
        move(e, b.x + Math.abs(Math.cos(a)) * out, 1.1 + 0.45 * ((i * 0.53) % 1) + 0.2 * flick, b.z + Math.abs(Math.sin(a)) * out, 0.85 * flick, 2.4);
      });
    }
  }

  private clear(scene: Scene, hurt: Hurt): void {
    for (const e of [...hurt.smoke, ...hurt.flames]) scene.world.destroy(e);
  }
}
