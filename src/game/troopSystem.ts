import { MeshRenderer, Transform, quatYaw } from '@engine/index';
import type { Entity, MeshData, Scene, System, Vec3 } from '@engine/index';
import type { BaseSystem } from './baseSystem';
import type { Fog } from './fog';
import type { Ground, Point } from './ground';
import { icon } from './icons';
import { announce } from './announce';
import type { IconName } from './icons';
import { Troops } from './troops';
import type { Order, Troop, TroopKind } from './troops';

export interface TroopArt { place: (mesh: MeshData, position: Vec3) => Entity; models: Record<TroopKind, MeshData>; ring: MeshData }

/** Selecting troops (click or drag a box), right-click to move, and the order buttons. */
export class TroopSystem implements System {
  readonly name = 'troops';
  private scene!: Scene;
  readonly troops: Troops;
  private readonly selected = new Set<number>();
  private readonly shown = new Map<number, { body: Entity; ring: Entity }>();
  private patrolling = false;
  private from: { x: number; y: number } | null = null;
  private rightDrag = 0;
  private readonly bar = document.querySelector<HTMLElement>('#orders')!;
  private readonly boxEl = document.querySelector<HTMLElement>('#dragBox')!;

  constructor(ground: Ground, fog: Fog, private readonly baseSystem: BaseSystem, private readonly art: TroopArt) {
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
  }

  dispose(): void { this.bar.replaceChildren(); this.bar.hidden = true; this.boxEl.hidden = true; }

  fixedUpdate(dt: number): void {
    const base = this.baseSystem.current;
    if (base) this.troops.step(dt, base, this.baseSystem.raiders);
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
    for (const [id, e] of this.shown) if (!alive.has(id)) { void announce('unit-lost'); world.destroy(e.body); world.destroy(e.ring); this.shown.delete(id); this.selected.delete(id); }
    for (const t of alive.values()) {
      let e = this.shown.get(t.id);
      if (!e) { e = { body: this.art.place(this.art.models[t.kind], [t.x, 0, t.z]), ring: this.art.place(this.art.ring, [t.x, 0.1, t.z]) }; this.shown.set(t.id, e); }
      const body = world.get(e.body, Transform)!, ring = world.get(e.ring, Transform)!;
      body.position = [t.x, 0, t.z]; body.rotation = quatYaw(t.facing); body.teleported = true;
      ring.position = [t.x, 0.1, t.z]; ring.teleported = true;
      world.get(e.ring, MeshRenderer)!.visible = this.selected.has(t.id);
    }
    this.bar.hidden = !this.selected.size;
  }
}
