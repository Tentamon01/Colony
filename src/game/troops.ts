/** Guards and scouts: they come with the barracks, follow orders, fight raiders and respawn. Numbers are placeholders. */
import type { Base } from './base';
import type { Fog } from './fog';
import type { Ground, Point } from './ground';
import type { Raider } from './raid';

export const TROOPS = {
  guard: { health: 100, speed: 3, dps: 10, range: 4, sight: 7 },
  scout: { health: 60, speed: 4.5, dps: 4, range: 3, sight: 11 },
} as const;
export type TroopKind = keyof typeof TROOPS;
export type Order = 'stay' | 'scout' | 'patrol' | 'auto' | 'move';
const RESPAWN = 20;
const RADIUS = 0.4;

export interface Troop extends Point {
  id: number; kind: TroopKind; home: number; health: number; order: Order;
  path: Point[]; checkpoints: Point[]; next: number; wait: number; facing: number; firing?: boolean;
}

export class Troops {
  readonly list: Troop[] = [];
  private nextId = 1;
  private readonly respawns = new Map<string, number>();

  constructor(private readonly ground: Ground, private readonly fog: Fog, private readonly random: () => number = Math.random) {}

  private beside(at: Point, radius: number): Point {
    for (let i = 0; i < 16; i++) {
      const a = this.random() * Math.PI * 2, d = radius + 0.8 + i * 0.15;
      const p = { x: at.x + Math.cos(a) * d, z: at.z + Math.sin(a) * d };
      if (this.ground.isFree(p.x, p.z, RADIUS)) return p;
    }
    return { x: at.x, z: at.z + radius + 1 };
  }

  go(t: Troop, to: Point): boolean {
    const path = this.ground.findPath(t, to, RADIUS);
    if (path.length) t.path = path;
    return path.length > 0;
  }

  /** Gives troops an order. `to` is where to move, or the next patrol checkpoint. */
  order(ids: Set<number>, order: Order, to?: Point): void {
    let i = 0;
    for (const t of this.list) {
      if (!ids.has(t.id)) continue;
      // Spread out round the target.
      const at = to && { x: to.x + (i % 3) * 0.9 - 0.9, z: to.z + Math.floor(i / 3) * 0.9 };
      i++;
      if (order === 'patrol') {
        if (t.order !== 'patrol') { t.checkpoints = [{ x: t.x, z: t.z }]; t.next = 0; t.path = []; }
        if (at) t.checkpoints.push(at);
      } else t.path = [];
      t.order = order; t.wait = 0;
      if (order === 'move' && at && !this.go(t, at) && to) this.go(t, to);
    }
  }

  step(dt: number, base: Base, raiders: Raider[]): void {
    // Each barracks keeps its squad: 2 guards, one more for every second rank, and a scout.
    const barracks = base.buildings.filter((b) => b.kind === 'barracks' && !b.left);
    for (let i = this.list.length - 1; i >= 0; i--) if (!barracks.some((b) => b.id === this.list[i]!.home)) this.list.splice(i, 1);
    for (const b of barracks) {
      for (const [kind, want] of [['guard', 2 + Math.floor((b.rank - 1) / 2)], ['scout', 1]] as const) {
        const have = this.list.filter((t) => t.home === b.id && t.kind === kind).length;
        const key = `${b.id}:${kind}`;
        if (have >= want) { this.respawns.delete(key); continue; }
        // The first squad is there at once; the fallen take a while.
        const left = (this.respawns.get(key) ?? 0) - dt;
        if (left > 0) { this.respawns.set(key, left); continue; }
        const at = this.beside(b, b.area.r);
        this.list.push({ ...at, id: this.nextId++, kind, home: b.id, health: TROOPS[kind].health, order: 'auto', path: [], checkpoints: [], next: 0, wait: 0, facing: 0 });
        if (have + 1 < want) this.respawns.set(key, 0);
      }
    }

    for (let i = this.list.length - 1; i >= 0; i--) {
      const t = this.list[i]!, spec = TROOPS[t.kind];
      this.fog.reveal(t.x, t.z, spec.sight);
      let target: Raider | null = null, best = t.order === 'auto' && t.kind === 'guard' ? 12 : spec.range;
      for (const r of raiders) {
        const d = Math.hypot(r.x - t.x, r.z - t.z);
        if (d < 1.2) t.health -= 4 * dt;
        if (d <= best && r.health > 0) { target = r; best = d; }
      }
      t.firing = !!target && best <= spec.range;
      if (t.health <= 0) { this.list.splice(i, 1); this.respawns.set(`${t.home}:${t.kind}`, RESPAWN); continue; }
      if (target && best <= spec.range) {
        target.health -= spec.dps * dt;
        t.facing = Math.atan2(-(target.z - t.z), target.x - t.x);
        if (t.order !== 'move') continue;
      }
      if (!t.path.length) this.plan(t, dt, base, target);
      const goal = t.path[0];
      if (!goal) continue;
      const d = Math.hypot(goal.x - t.x, goal.z - t.z), step = Math.min(d, spec.speed * dt);
      if (d > 0.001) { t.x += ((goal.x - t.x) / d) * step; t.z += ((goal.z - t.z) / d) * step; t.facing = Math.atan2(-(goal.z - t.z), goal.x - t.x); }
      if (d - step < 0.05) { t.path.shift(); if (!t.path.length && t.order === 'move') t.order = 'stay'; }
    }
  }

  private plan(t: Troop, dt: number, base: Base, enemy: Raider | null): void {
    t.wait -= dt;
    if (t.wait > 0 || t.order === 'stay' || t.order === 'move') return;
    t.wait = 1.5;
    if (t.order === 'patrol') {
      if (!t.checkpoints.length) return;
      t.next = (t.next + 1) % t.checkpoints.length;
      this.go(t, t.checkpoints[t.next]!);
    } else if (t.order === 'scout' || (t.order === 'auto' && t.kind === 'scout')) {
      // Head for ground nobody has seen.
      const edge = this.ground.half - 1;
      for (let i = 0; i < 12; i++) {
        const p = { x: (this.random() * 2 - 1) * edge, z: (this.random() * 2 - 1) * edge };
        if ((i < 10 && this.fog.isSeen(p.x, p.z)) || !this.ground.isFree(p.x, p.z, RADIUS)) continue;
        if (this.go(t, p)) return;
      }
    } else if (enemy) this.go(t, enemy);
    else {
      const home = base.buildings.find((b) => b.id === t.home)!;
      if (Math.hypot(home.x - t.x, home.z - t.z) > 6) this.go(t, this.beside(home, home.area.r));
    }
  }
}
