import { MeshRenderer, Transform, quatYaw } from '@engine/index';
import type { Entity, MeshData, Scene, System, Vec3 } from '@engine/index';
import { Base, KINDS, MAX_RANK, harvesterCount, loadValue } from './base';
import type { Building, Kind } from './base';
import { BUILDING_NAMES, canBuild } from './progression';
import type { FactionId, Save } from './progression';
import { writeSave } from './storage';
import type { Ground, Point } from './ground';

const SPEED = 2.5;
const MINING_SECONDS = 4;
const HARVESTER_RADIUS = 0.5;

export interface BaseArt {
  place: (mesh: MeshData, position: Vec3) => Entity;
  buildings: Record<Kind, MeshData>;
  harvester: MeshData;
  /** Shown under the pointer while placing, and under the selected building. */
  cursor: Entity;
}

interface Truck { entity: Entity; home: Building; state: 'toOre' | 'mining' | 'toHome'; path: Point[]; wait: number }

/** The base on screen: the build bar, placing and selecting buildings, and the harvesters. */
export class BaseSystem implements System {
  readonly name = 'base';
  private scene!: Scene;
  private base: Base | null = null;
  private placing: Kind | null = null;
  private selected: Building | null = null;
  private rightDrag = 0;
  private message = '';
  private shown = '';
  private readonly entities = new Map<number, Entity>();
  private trucks: Truck[] = [];
  private readonly el = (id: string) => document.querySelector<HTMLElement>(id)!;
  private readonly info = document.createElement('span');
  private readonly buildButtons = new Map<Kind, HTMLButtonElement>();
  private readonly upgradeButton = document.createElement('button');
  private readonly sellButton = document.createElement('button');

  constructor(private readonly ground: Ground, private readonly ore: Point[], private readonly art: BaseArt, private readonly save: Save, private readonly faction: FactionId) {}

  init(scene: Scene): void {
    this.scene = scene;
    const button = (b: HTMLButtonElement, onClick: () => void) => { b.type = 'button'; b.addEventListener('click', onClick); return b; };
    for (const kind of Object.keys(KINDS) as Kind[]) {
      const b = button(document.createElement('button'), () => { this.placing = kind; this.selected = null; this.message = 'Click to place. Right-click or Esc cancels.'; b.blur(); });
      b.className = 'card';
      const price = document.createElement('small');
      price.textContent = String(KINDS[kind].cost);
      b.append(BUILDING_NAMES[this.faction][kind], price);
      b.hidden = !canBuild(this.save, kind);
      b.disabled = true;
      this.buildButtons.set(kind, b);
      this.el(kind === 'gunPost' || kind === 'beamTower' ? '#tab-defences' : '#tab-structures').append(b);
    }
    this.el('#selection').append(this.info, button(this.upgradeButton, () => this.upgrade()), button(this.sellButton, () => this.sell()));
    this.upgradeButton.hidden = this.sellButton.hidden = true;
    window.addEventListener('pagehide', this.store);
  }

  dispose(): void { window.removeEventListener('pagehide', this.store); for (const b of this.buildButtons.values()) b.remove(); this.el('#selection').replaceChildren(); }

  /** Writes the base into the save. Credits live in the save, so they need no copying. */
  private readonly store = (): void => {
    const base = this.base;
    if (!base) return;
    this.save.base = { ...base.hq, buildings: base.buildings.map(({ kind, x, z, rank, spent }) => ({ kind, x, z, rank, spent })) };
    writeSave(this.save);
  };

  /** Called when the headquarters is deployed: the base starts here. */
  start(x: number, z: number): void {
    const save = this.save;
    const base = new Base(this.ground, { x, z });
    // One purse: harvest income and recruiting use the same number.
    Object.defineProperty(base, 'credits', { get: () => save.credits, set: (v: number) => { save.credits = v; } });
    this.base = base;
    for (const saved of save.base?.buildings ?? []) {
      const building = base.restore(saved);
      this.entities.set(building.id, this.art.place(this.art.buildings[building.kind], [building.x, 0, building.z]));
    }
    for (const building of base.buildings) this.crew(building);
    this.store();
  }

  update(): void {
    const base = this.base;
    if (!base) { this.showMoney(); return; }
    const input = this.scene.engine.input;
    const point = this.pointerOnGround();
    if (input.wasPressed('Mouse2')) this.rightDrag = 0;
    if (input.isDown('Mouse2')) this.rightDrag += Math.hypot(input.mouse.dx, input.mouse.dy);
    if (input.wasPressed('Escape') || (input.wasReleased('Mouse2') && this.rightDrag < 6)) { this.placing = null; this.selected = null; this.message = ''; }
    if (input.wasPressed('Mouse0')) {
      if (this.placing) this.put(this.placing, point);
      else { this.selected = base.buildings.find((b) => Math.hypot(point.x - b.x, point.z - b.z) <= b.area.r) ?? null; this.message = ''; }
    }
    this.showCursor(point);
    this.showPanel();
  }

  fixedUpdate(dt: number): void {
    for (const truck of this.trucks) this.drive(truck, dt);
  }

  private pointerOnGround(): Point {
    const { input, renderer } = this.scene.engine;
    const { origin, direction } = renderer.screenRay(input.pointer.x, input.pointer.y);
    const k = -origin[1] / direction[1];
    return { x: origin[0] + direction[0] * k, z: origin[2] + direction[2] * k };
  }

  private put(kind: Kind, at: Point): void {
    const base = this.base!;
    const refusal = base.refusal(kind, at.x, at.z);
    if (refusal) { this.message = refusal; return; }
    const building = base.build(kind, at.x, at.z)!;
    this.entities.set(building.id, this.art.place(this.art.buildings[kind], [at.x, 0, at.z]));
    this.placing = null; this.message = '';
    this.crew(building);
    this.reroute();
    this.store();
  }

  private upgrade(): void {
    if (!this.selected || !this.base!.upgrade(this.selected)) return;
    this.crew(this.selected);
    this.store();
  }

  private sell(): void {
    const b = this.selected;
    if (!b) return;
    this.base!.sell(b);
    this.scene.world.destroy(this.entities.get(b.id)!);
    this.entities.delete(b.id);
    for (const t of this.trucks) if (t.home === b) this.scene.world.destroy(t.entity);
    this.trucks = this.trucks.filter((t) => t.home !== b);
    this.selected = null;
    this.reroute();
    this.store();
  }

  /** Gives a refinery as many harvesters as its rank allows. */
  private crew(home: Building): void {
    if (home.kind !== 'refinery') return;
    for (let have = this.trucks.filter((t) => t.home === home).length; have < harvesterCount(home.rank); have++) {
      const start = this.beside(home, home.area.r, have);
      const entity = this.art.place(this.art.harvester, [start.x, 0, start.z]);
      this.trucks.push({ entity, home, state: 'toOre', path: [], wait: 0 });
    }
  }

  /** A free point next to something round; `turn` picks different sides. */
  private beside(at: Point, radius: number, turn = 0): Point {
    const d = radius + HARVESTER_RADIUS + 0.4;
    for (let i = 0; i < 12; i++) {
      const a = Math.PI / 4 + ((i + turn * 2) * Math.PI) / 6;
      const p = { x: at.x + Math.cos(a) * d, z: at.z + Math.sin(a) * d };
      if (this.ground.isFree(p.x, p.z, HARVESTER_RADIUS)) return p;
    }
    return { x: at.x + d, z: at.z };
  }

  private reroute(): void { for (const t of this.trucks) t.path = []; }

  private drive(truck: Truck, dt: number): void {
    const t = this.scene.world.get(truck.entity, Transform)!;
    if (truck.state === 'mining') {
      truck.wait -= dt;
      if (truck.wait <= 0) truck.state = 'toHome';
      return;
    }
    const from = { x: t.position[0], z: t.position[2] };
    if (!truck.path.length) {
      // Look for a way again only now and then: it costs.
      truck.wait -= dt;
      if (truck.wait > 0) return;
      const nearest = [...this.ore].sort((a, b) => Math.hypot(a.x - truck.home.x, a.z - truck.home.z) - Math.hypot(b.x - truck.home.x, b.z - truck.home.z));
      const goals = truck.state === 'toOre' ? nearest.map((o) => this.beside(o, 1.4)) : [this.beside(truck.home, truck.home.area.r)];
      for (const goal of goals) {
        truck.path = this.ground.findPath(from, goal, HARVESTER_RADIUS);
        if (truck.path.length) break;
      }
      if (!truck.path.length) { truck.wait = 2; return; }
    }
    const goal = truck.path[0]!;
    const dx = goal.x - from.x, dz = goal.z - from.z, distance = Math.hypot(dx, dz);
    const step = Math.min(distance, SPEED * dt);
    if (distance > 0.001) {
      t.position[0] += (dx / distance) * step; t.position[2] += (dz / distance) * step;
      t.rotation = quatYaw(Math.atan2(-dz, dx));
    }
    if (distance - step > 0.01) return;
    truck.path.shift();
    if (truck.path.length) return;
    truck.wait = 0;
    if (truck.state === 'toOre') { truck.state = 'mining'; truck.wait = MINING_SECONDS; }
    else { this.base!.credits += loadValue(truck.home.rank); truck.state = 'toOre'; this.store(); }
  }

  private showCursor(point: Point): void {
    const at = this.placing ? point : this.selected;
    const cursor = this.scene.world.get(this.art.cursor, MeshRenderer)!;
    cursor.visible = !!at;
    if (!at) return;
    const radius = this.placing ? KINDS[this.placing].radius : this.selected!.area.r;
    const t = this.scene.world.get(this.art.cursor, Transform)!;
    t.position = [at.x, 0.2, at.z]; t.scale = [radius, 1, radius]; t.teleported = true;
  }

  /** Whether the base uses more power than it makes. */
  get lowPower(): boolean { return !!this.base && this.base.demand > this.base.supply; }

  private showMoney(): void {
    const supply = this.base?.supply ?? 0, demand = this.base?.demand ?? 0;
    this.el('#credits').textContent = `${this.save.credits} cr`;
    this.el('#powerText').textContent = `Power ${demand} / ${supply}`;
    this.el('#power').classList.toggle('short', this.lowPower);
    this.el('#powerFill').style.width = `${supply ? Math.min(100, (demand / supply) * 100) : 0}%`;
  }

  private showPanel(): void {
    const base = this.base!, s = this.selected;
    this.showMoney();
    const picked = s ? `${BUILDING_NAMES[this.faction][s.kind]}, rank ${s.rank}` : '';
    const text = this.message || picked;
    const key = `${text}|${s?.id}|${base.credits}`;
    if (key === this.shown) return;
    this.shown = key;
    this.info.textContent = text;
    for (const [kind, b] of this.buildButtons) b.disabled = base.credits < KINDS[kind].cost;
    this.upgradeButton.hidden = this.sellButton.hidden = !s;
    if (!s) return;
    this.upgradeButton.textContent = s.rank >= MAX_RANK ? 'Top rank' : `Upgrade ${base.upgradePrice(s)}`;
    this.upgradeButton.disabled = s.rank >= MAX_RANK || base.credits < base.upgradePrice(s);
    this.sellButton.textContent = `Sell +${base.saleValue(s)}`;
  }
}
