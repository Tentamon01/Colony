/** Raids on the base: when they come, what raiders and defences do. No drawing. Raider numbers are placeholders. */
import { KINDS } from './base.ts';
import type { Base, Building } from './base';

const RAIDER = { health: 40, speed: 2, damage: 3 };
const PLUNDER = 0.1;

export interface Raider { x: number; z: number; health: number; attacking?: boolean }
export interface Bolt { x: number; z: number; tx: number; tz: number }

export class Raids {
  readonly raiders: Raider[] = [];
  bolts: Bolt[] = [];
  /** Seconds to the next raid: the first after 5 to 8 minutes, then every 8 to 15. */
  wait: number;
  private boltWait = 0;

  constructor(private readonly random: () => number = Math.random) { this.wait = 300 + random() * 180; }

  get active(): boolean { return this.raiders.length > 0; }

  start(base: Base, half: number): void {
    const angle = this.random() * Math.PI * 2;
    const count = Math.min(30, 3 + base.buildings.length);
    for (let i = 0; i < count; i++) {
      const a = angle + (this.random() - 0.5) * 0.6, d = half - 1 - this.random() * 3;
      this.raiders.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, health: RAIDER.health });
    }
  }

  /** Returns what happened worth telling, and the buildings lost. */
  step(dt: number, base: Base, half: number): { message: string; lost: Building[] } {
    let message = '';
    const lost: Building[] = [];
    if (!this.active) {
      // A base with nothing but its headquarters is left alone.
      if (!base.buildings.length) return { message, lost };
      const before = this.wait;
      this.wait -= dt;
      if (before > 20 && this.wait <= 20) message = 'Raiders sighted: 20 seconds.';
      if (this.wait <= 0) { this.start(base, half); this.wait = 480 + this.random() * 420; message = 'Raid!'; }
      return { message, lost };
    }

    const short = base.demand > base.supply;
    this.boltWait -= dt;
    const show = this.boltWait <= 0;
    if (show) { this.boltWait = 0.25; this.bolts = []; }
    for (const b of base.buildings) {
      const spec = KINDS[b.kind];
      if (!spec.dps || b.left || (short && spec.power)) continue;
      let target: Raider | null = null, best = spec.range!;
      for (const r of this.raiders) { const d = Math.hypot(r.x - b.x, r.z - b.z); if (d <= best && r.health > 0) { target = r; best = d; } }
      if (!target) continue;
      // Short of power, the unpowered defences fire at half speed.
      target.health -= spec.dps * (1 + 0.2 * (b.rank - 1)) * (short ? 0.5 : 1) * dt;
      if (show) this.bolts.push({ x: b.x, z: b.z, tx: target.x, tz: target.z });
    }

    for (let i = this.raiders.length - 1; i >= 0; i--) {
      const r = this.raiders[i]!;
      if (r.health <= 0) { this.raiders.splice(i, 1); continue; }
      // The nearest building, or the headquarters.
      let target: Building | null = null, best = Math.hypot(base.hq.x - r.x, base.hq.z - r.z) - 2.6;
      for (const b of base.buildings) { const d = Math.hypot(b.x - r.x, b.z - r.z) - b.area.r; if (d < best) { target = b; best = d; } }
      const goal = target ?? base.hq;
      r.attacking = best <= 0.4;
      if (best > 0.4) {
        const d = Math.hypot(goal.x - r.x, goal.z - r.z) || 1;
        r.x += ((goal.x - r.x) / d) * RAIDER.speed * dt; r.z += ((goal.z - r.z) / d) * RAIDER.speed * dt;
      } else if (target) {
        target.health -= RAIDER.damage * dt;
        if (target.health <= 0 && !lost.includes(target)) { lost.push(target); base.destroy(target); message = 'A building was destroyed.'; }
      } else {
        // The headquarters is plundered, never destroyed; each raider takes its share once and leaves.
        const taken = Math.ceil((base.credits * PLUNDER) / 4);
        base.credits -= taken;
        this.raiders.splice(i, 1);
        message = `Headquarters plundered: ${taken} credits.`;
      }
    }
    if (!this.active) { this.bolts = []; message ||= 'The raid is over.'; }
    return { message, lost };
  }
}

/** A raid that struck while the player was away, fought out at once. */
export function fightRaid(base: Base, half: number, random: () => number = Math.random): { lost: Building[]; plundered: number } {
  const raids = new Raids(random);
  raids.start(base, half);
  const before = base.credits, lost: Building[] = [];
  for (let i = 0; i < 60 * 180 && raids.active; i++) lost.push(...raids.step(1 / 60, base, half).lost);
  return { lost, plundered: before - base.credits };
}
