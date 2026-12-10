import { MeshRenderer, Transform, quatYaw } from '@engine/index';
import type { Entity, MeshData, Scene, System, Vec3 } from '@engine/index';
import type { BaseSystem } from './baseSystem';
import type { Fog } from './fog';
import type { Ground, Point } from './ground';
import { icon } from './icons';
import { sfx } from './sound';
import { wear } from './puppet';
import type { Puppet } from './puppet';
import { announce } from './announce';
import type { IconName } from './icons';
import { Troops, TROOPS } from './troops';
import { desk } from './training';
import type { Save } from './progression';
import { writeSave } from './storage';
import type { Order, Troop, TroopKind } from './troops';
import { MuzzleFlashes } from './muzzle';
import { holdEffect, shotEffect } from './effects';
import { unitAura } from './auras';
import type { HeldEffect } from './effects';

export interface TroopArt {
  place: (mesh: MeshData, position: Vec3) => Entity; models: Record<TroopKind, MeshData>; ring: MeshData; puppets: Record<TroopKind, Puppet>;
  /** Which faction's unit, in which slot and colour, each kind is drawn as: it says which muzzle flash its shots make
   * and whether it carries an aura. */
  gunners: Record<TroopKind, { faction: string; slot: number; accent: number }>;
}

/** Selecting troops (click or drag a box), right-click to move, and the order buttons. */
export class TroopSystem implements System {
  readonly name = 'troops';
  private scene!: Scene;
  readonly troops: Troops;
  private readonly selected = new Set<number>();
  private readonly shown = new Map<number, { body: Entity; ring: Entity; troop: Troop; aura?: HeldEffect }>();
  private readonly fallen: { body: Entity; kind: TroopKind; since: number }[] = [];
  private readonly flashes = new MuzzleFlashes();
  /** Rounds in flight from a troop to what it shoots, and when each troop last fired one. */
  private readonly rounds: { fx: HeldEffect; from: Point; to: Point; t: number }[] = [];
  private readonly lastRound = new Map<number, number>();
  private patrolling = false;
  private from: { x: number; y: number } | null = null;
  private rightDrag = 0;
  private readonly bar = document.querySelector<HTMLElement>('#orders')!;
  private readonly boxEl = document.querySelector<HTMLElement>('#dragBox')!;

  private mustered = false;
  private saved = '';

  constructor(ground: Ground, fog: Fog, private readonly baseSystem: BaseSystem, private readonly art: TroopArt, private readonly save: Save) {
    this.troops = new Troops(ground, fog);
  }

  init(scene: Scene): void {
    this.scene = scene;
    this.bar.replaceChildren(...(['stay', 'scout', 'patrol', 'auto'] as Order[]).map((order) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: order[0]!.toUpperCase() + order.slice(1) });
      b.prepend(icon(order as IconName));
      b.addEventListener('click', () => {
        this.patrolling = order === 'patrol';
        this.troops.order(this.selected, order);
        b.blur();
      });
      return b;
    }));
    this.bar.hidden = true;
    const count = (kind: TroopKind, list: { kind: TroopKind }[]) => list.filter((t) => t.kind === kind).length;
    desk.current = {
      status: () => {
        const base = this.baseSystem.current;
        if (!base || !base.buildings.some((b) => b.kind === 'barracks' && !b.left)) return null;
        const t = this.troops;
        return { have: { guard: count('guard', t.list), scout: count('scout', t.list) }, queued: { guard: count('guard', t.queue), scout: count('scout', t.queue) }, room: t.room(base), next: t.queue[0]?.left ?? 0 };
      },
      picture: (kind) => this.art.models[kind],
      train: (kind) => {
        const base = this.baseSystem.current;
        if (!base || this.troops.room(base) <= 0 || base.credits < TROOPS[kind].price) return false;
        base.credits -= TROOPS[kind].price;
        this.troops.queue.push({ kind, left: TROOPS[kind].time });
        this.remember();
        return true;
      },
    };
  }

  /** The troops, standing and coming, go into the save. */
  private remember(): void {
    const all = [...this.troops.list, ...this.troops.queue];
    this.save.troops = { guard: all.filter((t) => t.kind === 'guard').length, scout: all.filter((t) => t.kind === 'scout').length };
    const key = JSON.stringify(this.save.troops);
    if (key !== this.saved) { this.saved = key; writeSave(this.save); }
  }

  dispose(): void { desk.current = null; this.bar.replaceChildren(); this.bar.hidden = true; this.boxEl.hidden = true; }

  fixedUpdate(dt: number): void {
    const base = this.baseSystem.current;
    if (!base) return;
    if (!this.mustered && base.buildings.some((b) => b.kind === 'barracks' && !b.left)) { this.mustered = true; this.troops.muster(base, this.save.troops ?? {}); this.saved = JSON.stringify(this.save.troops ?? {}); }
    this.troops.step(dt, base, this.baseSystem.raiders);
    if (this.mustered) this.remember();
  }

  update(): void {
    const { input, renderer } = this.scene.engine;
    const p = input.pointer;
    if (this.baseSystem.isPlacing) { this.from = null; this.boxEl.hidden = true; }
    else {
      if (input.wasPressed('Mouse0')) this.from = { x: p.x, y: p.y };
      if (this.from) {
        const left = Math.min(this.from.x, p.x), top = Math.min(this.from.y, p.y), w = Math.abs(p.x - this.from.x), h = Math.abs(p.y - this.from.y);
        const dragged = w + h > 8;
        const offset = document.querySelector('#game')!.getBoundingClientRect();
        this.boxEl.hidden = !dragged;
        Object.assign(this.boxEl.style, { left: `${left + offset.left}px`, top: `${top + offset.top}px`, width: `${w}px`, height: `${h}px` });
        if (input.wasReleased('Mouse0')) {
          this.selected.clear();
          for (const t of this.troops.list) {
            const at = renderer.project([t.x, 0.6, t.z]);
            const hit = dragged ? at.x >= left && at.x <= left + w && at.y >= top && at.y <= top + h : Math.hypot(at.x - p.x, at.y - p.y) < 18;
            if (hit) this.selected.add(t.id);
          }
          this.patrolling = false; this.from = null; this.boxEl.hidden = true;
        }
      }
    }
    if (input.wasPressed('Mouse2')) this.rightDrag = 0;
    if (input.isDown('Mouse2')) this.rightDrag += Math.hypot(input.mouse.dx, input.mouse.dy);
    if (input.wasReleased('Mouse2') && this.rightDrag < 6 && this.selected.size) {
      const { origin, direction } = renderer.screenRay(p.x, p.y);
      const k = -origin[1] / direction[1];
      const to: Point = { x: origin[0] + direction[0] * k, z: origin[2] + direction[2] * k };
      this.troops.order(this.selected, this.patrolling ? 'patrol' : 'move', to);
    }
    if (input.wasPressed('Escape')) this.selected.clear();
    this.draw();
  }

  private draw(): void {
    const world = this.scene.world;
    const alive = new Map<number, Troop>(this.troops.list.map((t) => [t.id, t]));
    const now = performance.now() / 1000;
    if (this.troops.list.some((t) => t.firing)) sfx('shot');
    // Each troop sends a round of its own unit's kind to what it shoots, every half second.
    for (const t of this.troops.list) {
      if (!t.aim || now - (this.lastRound.get(t.id) ?? 0) < 0.5) continue;
      this.lastRound.set(t.id, now);
      const gun = this.art.gunners[t.kind];
      this.rounds.push({ fx: holdEffect(shotEffect(gun.faction, gun.slot, 'gun'), 0xffffff, 1.6), from: { x: t.x, z: t.z }, to: t.aim, t: 0 });
    }
    for (let i = this.rounds.length - 1; i >= 0; i--) {
      const r = this.rounds[i]!;
      r.t += 1 / 60 / 0.25;
      if (r.t >= 1) { r.fx.end(); this.rounds.splice(i, 1); continue; }
      const dx = r.to.x - r.from.x, dz = r.to.z - r.from.z;
      r.fx.move([r.from.x + dx * r.t, 0.9, r.from.z + dz * r.t], Math.atan2(-dz, dx));
    }
    for (const [id, e] of this.shown) if (!alive.has(id)) {
      void announce('unit-lost');
      // Killed troops fall where they stood; those dismissed with their barracks just go.
      if (e.troop.health <= 0) this.fallen.push({ body: e.body, kind: e.troop.kind, since: now }); else world.destroy(e.body);
      world.destroy(e.ring); this.shown.delete(id); this.selected.delete(id); this.flashes.forget(id); e.aura?.end();
    }
    for (let i = this.fallen.length - 1; i >= 0; i--) {
      const f = this.fallen[i]!;
      if (now - f.since > 2) { world.destroy(f.body); this.fallen.splice(i, 1); }
      else wear(world, f.body, this.art.puppets[f.kind], 'death', now - f.since);
    }
    for (const t of alive.values()) {
      let e = this.shown.get(t.id);
      if (!e) {
        const g = this.art.gunners[t.kind], aura = unitAura(g.faction, g.slot, g.accent);
        e = { body: this.art.place(this.art.models[t.kind], [t.x, 0, t.z]), ring: this.art.place(this.art.ring, [t.x, 0.1, t.z]), troop: t, ...(aura ? { aura } : {}) };
        this.shown.set(t.id, e);
      }
      const body = world.get(e.body, Transform)!, ring = world.get(e.ring, Transform)!;
      const moved = Math.hypot(t.x - body.position[0], t.z - body.position[2]) > 0.001;
      const clip = moved ? (t.firing ? 'walkAttack' : 'walk') : t.firing ? 'attack' : 'idle';
      wear(world, e.body, this.art.puppets[t.kind], clip, now + t.id * 0.37);
      const gunner = this.art.gunners[t.kind];
      this.flashes.update(t.id, gunner.faction, gunner.slot, clip, now + t.id * 0.37, [t.x, 0, t.z], t.facing);
      body.position = [t.x, 0, t.z]; body.rotation = quatYaw(t.facing); body.teleported = true;
      e.aura?.move([t.x, 0, t.z], t.facing);
      ring.position = [t.x, 0.1, t.z]; ring.teleported = true;
      world.get(e.ring, MeshRenderer)!.visible = this.selected.has(t.id);
    }
    this.bar.hidden = !this.selected.size;
  }
}
