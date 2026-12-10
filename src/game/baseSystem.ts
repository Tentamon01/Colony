import { sfx } from './sound';
import { Damage } from './damage';
import type { DamageArt } from './damage';
import { wear } from './puppet';
import type { Puppet } from './puppet';
import type { Raider } from './raid';
import { MeshRenderer, Transform, quatYaw } from '@engine/index';
import type { Entity, MeshData, Scene, System, Vec3 } from '@engine/index';
import { wornCameo } from './cameo';
import { weather } from './art/weather';
import { announce } from './announce';
import type { Line } from './announce';
import { Base, KINDS, buildTime, harvesterCount, loadValue, produceTime, ready } from './base';
import type { Fog } from './fog';
import { Raids } from './raid';
import type { Building, Kind } from './base';
import { buildingName, canBuild } from './progression';
import type { FactionId, Save } from './progression';
import { writeSave } from './storage';
import { HQ_SKINS } from './art/factionHq';
import type { Ground, Point } from './ground';

/** Which recording goes with which news. */
const LINES: [string, Line][] = [['Raiders sighted', 'raid-sighted'], ['Raid!', 'raid-started'], ['A building', 'building-lost'], ['Headquarters plundered', 'plundered'], ['The raid is over', 'raid-over']];
const SPEED = 2.5;
const MINING_SECONDS = 4;
const HARVESTER_RADIUS = 0.5;

export interface BaseArt {
  place: (mesh: MeshData, position: Vec3) => Entity;
  /** Puts a building up in a skin: its walls and its lights. */
  building: (kind: Kind, skin: number, position: Vec3) => Entity[];
  /** A building site for one going up: update() with how far along it is (0 to 1), remove() when it is up or gone. */
  site: (kind: Kind, skin: number, position: Vec3) => Site;
  /** Turns a turret towards what it fires at. */
  aim: (x: number, z: number, tx: number, tz: number) => void;
  /** The model for a build button. */
  picture: (kind: Kind) => MeshData;
  raider: MeshData;
  puppets: { raider: Puppet; harvester: Puppet };
  placeUnit: (mesh: MeshData, position: Vec3) => Entity;
  harvester: MeshData;
  /** Shown under the pointer while placing, and under the selected building. */
  cursor: Entity;
  damage: DamageArt;
}

export interface Site { update(progress: number): void; remove(): void }

interface Truck { entity: Entity; home: Building; state: 'toOre' | 'mining' | 'toHome'; path: Point[]; wait: number }

/** The base on screen: the build bar, placing and selecting buildings, and the harvesters. */
export class BaseSystem implements System {
  readonly name = 'base';
  private scene!: Scene;
  private base: Base | null = null;
  private placing: Kind | null = null;
  private selected: Building | null = null;
  private rightDrag = 0;
  /** Starts true, so that loading a base short of power says nothing. */
  private wasLow = true;
  private message = '';
  private shown = '';
  private readonly entities = new Map<number, Entity[]>();
  private readonly sites = new Map<number, Site>();
  private trucks: Truck[] = [];
  /** What each tab of the build bar is making: paid for, then ready to place once its time is up. One at a time per tab. */
  private readonly making = new Map<string, { kind: Kind; left: number }>();
  private readonly el = (id: string) => document.querySelector<HTMLElement>(id)!;
  private readonly info = document.createElement('span');
  private readonly buildButtons = new Map<Kind, HTMLButtonElement>();
  private readonly cardTab = new Map<Kind, string>();
  private readonly upgradeButton = document.createElement('button');
  private readonly sellButton = document.createElement('button');
  private readonly repairButton = document.createElement('button');
  private readonly raids = new Raids();
  private readonly skinButton = document.createElement('button');
  private readonly raiderEntities = new Map<Raider, Entity>();
  private readonly wrecks: { entity: Entity; since: number }[] = [];
  private news = { text: '', left: 0 };
  private readonly damage: Damage;

  constructor(private readonly ground: Ground, private readonly ore: Point[], private readonly art: BaseArt, private readonly save: Save, private readonly faction: FactionId, private readonly fog: Fog) { this.damage = new Damage(art.damage); }

  init(scene: Scene): void {
    this.scene = scene;
    this.raids.wait = this.save.raidWait ?? this.raids.wait;
    const button = (b: HTMLButtonElement, onClick: () => void) => { b.type = 'button'; b.addEventListener('click', onClick); return b; };
    for (const kind of Object.keys(KINDS) as Kind[]) {
      const tab = KINDS[kind].dps ? '#tab-defences' : KINDS[kind].perk ? '#tab-upgrades' : '#tab-structures';
      const b = button(document.createElement('button'), () => { this.pick(kind, tab); b.blur(); });
      b.addEventListener('contextmenu', (e) => { e.preventDefault(); this.cancel(tab, kind); });
      b.className = 'card';
      b.append(Object.assign(document.createElement('i'), { className: 'fill' }));
      const price = document.createElement('small');
      price.textContent = String(KINDS[kind].cost);
      const label = Object.assign(document.createElement('span'), { textContent: buildingName(this.faction, kind) });
      b.append(wornCameo(weather(this.art.picture(kind), 5, 0.4), kind, 50), label, price);
      b.hidden = !canBuild(this.save, kind);
      b.disabled = true;
      this.buildButtons.set(kind, b);
      this.cardTab.set(kind, tab);
      this.el(tab).append(b);
    }
    this.el('#selection').append(this.info, button(this.upgradeButton, () => this.upgrade()), button(this.sellButton, () => this.sell()), button(this.skinButton, () => this.nextSkin()), button(this.repairButton, () => { if (this.selected && this.base!.repair(this.selected)) this.store(); }));
    this.upgradeButton.hidden = this.sellButton.hidden = this.repairButton.hidden = this.skinButton.hidden = true;
    window.addEventListener('pagehide', this.store);
  }

  dispose(): void { window.removeEventListener('pagehide', this.store); for (const b of this.buildButtons.values()) b.remove(); this.el('#selection').replaceChildren(); }

  /** Writes the base into the save. Credits live in the save, so they need no copying. */
  private readonly store = (): void => {
    const base = this.base;
    if (!base) return;
    this.save.base = { ...base.hq, buildings: base.buildings.map(({ kind, x, z, rank, spent, health, skin, left }) => ({ kind, x, z, rank, spent, health, skin, ...(left ? { left } : {}) })) };
    this.save.seen = this.fog.encode();
    this.save.raidWait = this.raids.wait;
    // Whatever is still in the build bar is given back, so that leaving never costs credits.
    const held = [...this.making.values()].reduce((sum, m) => sum + KINDS[m.kind].cost, 0);
    this.save.credits += held;
    writeSave(this.save);
    this.save.credits -= held;
  };

  get current(): Base | null { return this.base; }
  get raiders() { return this.raids.raiders; }
  get isPlacing(): boolean { return !!this.placing; }

  /** Called when the headquarters is deployed: the base starts here. */
  start(x: number, z: number): void {
    const save = this.save;
    const base = new Base(this.ground, { x, z });
    // One purse: harvest income and recruiting use the same number.
    Object.defineProperty(base, 'credits', { get: () => save.credits, set: (v: number) => { save.credits = v; } });
    this.base = base;
    for (const saved of save.base?.buildings ?? []) {
      const building = base.restore({ ...saved, skin: Math.min(saved.skin ?? 0, HQ_SKINS.length - 1) });
      this.show(building);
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
    this.damage.update(this.scene, base.buildings, performance.now() / 1000);
    for (const b of base.buildings) if (b.left) this.sites.get(b.id)?.update(1 - b.left / buildTime(b.kind));
    this.showCursor(point);
    this.showPanel();
  }

  fixedUpdate(dt: number): void {
    for (const truck of this.trucks) this.drive(truck, dt);
    if (!this.base) return;
    for (const m of this.making.values()) m.left = Math.max(0, m.left - dt);
    for (const b of this.base.step(dt)) this.finish(b);
    if (!this.save.peaceful || this.raids.active) this.raid(dt);
    this.fog.reveal(this.base.hq.x, this.base.hq.z, 12);
    for (const b of this.base.buildings) this.fog.reveal(b.x, b.z, 9);
  }

  private raid(dt: number): void {
    this.news.left -= dt;
    const { message, lost } = this.raids.step(dt, this.base!, Math.min(this.ground.half, 36));
    if (message.startsWith('Raid')) sfx('siren');
    if (lost.length) sfx('blast');
    // Defences firing.
    if (this.raids.bolts.length) sfx('shot');
    if (message) { this.news = { text: message, left: 6 }; this.el('#alert').textContent = message; const line = LINES.find(([start]) => message.startsWith(start)); if (line) void announce(line[1]); }
    else if (this.news.left <= 0 && this.news.text) { this.news.text = ''; this.el('#alert').textContent = ''; }
    for (const bolt of this.raids.bolts) this.art.aim(bolt.x, bolt.z, bolt.tx, bolt.tz);
    for (const b of lost) this.remove(b);
    if (lost.length || message) this.store();

    const world = this.scene.world, raiders = this.raids.raiders;
    const now = performance.now() / 1000, puppet = this.art.puppets.raider;
    for (const [r, entity] of this.raiderEntities) {
      if (raiders.includes(r)) continue;
      // Shot down: it collapses. One that has plundered simply leaves.
      if (r.health <= 0) this.wrecks.push({ entity, since: now }); else world.destroy(entity);
      this.raiderEntities.delete(r);
    }
    for (let i = this.wrecks.length - 1; i >= 0; i--) {
      const w = this.wrecks[i]!;
      if (now - w.since > 2) { world.destroy(w.entity); this.wrecks.splice(i, 1); }
      else wear(world, w.entity, puppet, 'death', now - w.since);
    }
    raiders.forEach((r, i) => {
      let entity = this.raiderEntities.get(r);
      if (entity === undefined) this.raiderEntities.set(r, entity = this.art.placeUnit(this.art.raider, [r.x, 0, r.z]));
      const t = world.get(entity, Transform);
      if (!t) return;
      const moved = Math.hypot(r.x - t.position[0], r.z - t.position[2]) > 0.001;
      if (moved) t.rotation = quatYaw(Math.atan2(-(r.z - t.position[2]), r.x - t.position[0]));
      wear(world, entity, puppet, r.attacking ? 'attack' : moved ? 'walk' : 'idle', now + i * 0.23);
      // A defence firing on it shows as a hop.
      const hit = this.raids.bolts.some((b) => Math.hypot(b.tx - r.x, b.tz - r.z) < 0.6);
      t.position = [r.x, hit ? 0.25 : 0, r.z]; t.teleported = true;
    });
  }

  /** A click on a card: start making it, or, once it is made, pick it up to place. */
  private pick(kind: Kind, tab: string): void {
    const base = this.base;
    if (!base) return;
    const made = this.making.get(tab);
    if (made) {
      if (made.kind !== kind) return;
      if (made.left > 0) { this.message = `Building ${buildingName(this.faction, kind)}: ${Math.ceil(made.left)}s.`; return; }
      this.placing = kind; this.selected = null; this.message = 'Click to place. Right-click or Esc cancels.';
      return;
    }
    if (base.credits < KINDS[kind].cost) { sfx('deny'); this.message = 'Not enough credits.'; void announce('no-credits'); return; }
    base.credits -= KINDS[kind].cost;
    this.making.set(tab, { kind, left: produceTime(kind) });
    this.message = `Building ${buildingName(this.faction, kind)}. Right-click its card to cancel.`;
    this.shown = '';
  }

  /** Stops what a tab is making and gives the credits back. */
  private cancel(tab: string, kind: Kind): void {
    const made = this.making.get(tab);
    if (!made || made.kind !== kind || !this.base) return;
    this.base.credits += KINDS[kind].cost;
    this.making.delete(tab);
    if (this.placing === kind) this.placing = null;
    this.message = ''; this.shown = '';
  }

  private pointerOnGround(): Point {
    const { input, renderer } = this.scene.engine;
    const { origin, direction } = renderer.screenRay(input.pointer.x, input.pointer.y);
    const k = -origin[1] / direction[1];
    return { x: origin[0] + direction[0] * k, z: origin[2] + direction[2] * k };
  }

  private put(kind: Kind, at: Point): void {
    const base = this.base!;
    const refusal = base.refusal(kind, at.x, at.z, true);
    if (refusal) { sfx('deny'); this.message = refusal; void announce(refusal.includes('credits') ? 'no-credits' : 'cannot-build'); return; }
    const building = base.build(kind, at.x, at.z, true)!;
    this.making.delete(this.cardTab.get(kind)!);
    this.shown = '';
    this.show(building);
    this.placing = null; this.message = '';
    sfx('build');
    this.reroute();
    this.store();
  }

  /** The building as it stands: finished, or its site while it is going up. */
  private show(b: Building): void {
    if (ready(b)) { this.entities.set(b.id, this.art.building(b.kind, b.skin ?? 0, [b.x, 0, b.z])); return; }
    const site = this.art.site(b.kind, b.skin ?? 0, [b.x, 0, b.z]);
    site.update(1 - b.left! / buildTime(b.kind));
    this.sites.set(b.id, site);
  }

  private finish(b: Building): void {
    this.hide(b);
    this.show(b);
    sfx('build'); void announce('construction-complete');
    this.crew(b);
    this.shown = '';
    this.store();
  }

  private hide(b: Building): void {
    this.sites.get(b.id)?.remove();
    this.sites.delete(b.id);
    for (const e of this.entities.get(b.id) ?? []) this.scene.world.destroy(e);
    this.entities.delete(b.id);
  }

  /** Only the look changes: what the building does stays. */
  private nextSkin(): void {
    const b = this.selected;
    if (!b) return;
    b.skin = ((b.skin ?? 0) + 1) % HQ_SKINS.length;
    this.hide(b);
    this.show(b);
    this.shown = '';
    this.store();
  }

  private upgrade(): void {
    if (!this.selected || !this.base!.upgrade(this.selected)) return;
    sfx('build');
    this.crew(this.selected);
    this.store();
  }

  private sell(): void {
    const b = this.selected;
    if (!b) return;
    this.base!.sell(b);
    sfx('sell');
    this.remove(b);
  }

  /** Takes a building that is gone off the screen. */
  private remove(b: Building): void {
    this.hide(b);
    for (const t of this.trucks) if (t.home === b) this.scene.world.destroy(t.entity);
    this.trucks = this.trucks.filter((t) => t.home !== b);
    if (this.selected === b) this.selected = null;
    this.reroute();
    this.store();
  }

  /** Gives a refinery as many harvesters as its rank allows. */
  private crew(home: Building): void {
    if (home.kind !== 'refinery' || !ready(home)) return;
    for (let have = this.trucks.filter((t) => t.home === home).length; have < harvesterCount(home.rank); have++) {
      const start = this.beside(home, home.area.r, have);
      const entity = this.art.placeUnit(this.art.harvester, [start.x, 0, start.z]);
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
    wear(this.scene.world, truck.entity, this.art.puppets.harvester, truck.state !== 'mining' && truck.path.length ? 'walk' : 'idle', performance.now() / 1000);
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
      // Only discovered deposits are mined.
      const nearest = this.ore.filter((o) => this.fog.isSeen(o.x, o.z)).sort((a, b) => Math.hypot(a.x - truck.home.x, a.z - truck.home.z) - Math.hypot(b.x - truck.home.x, b.z - truck.home.z));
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
    this.el('#credits').textContent = this.save.credits.toLocaleString('en-US');
    this.el('#powerText').textContent = `Power ${demand} / ${supply}`;
    this.el('#power').classList.toggle('short', this.lowPower);
    this.el('#powerFill').style.width = `${supply ? Math.min(100, (demand / supply) * 100) : 0}%`;
  }

  /** The build bar: a card fills while its building is made and says READY when it can be placed. */
  private showMaking(): void {
    for (const [kind, b] of this.buildButtons) {
      const made = this.making.get(this.cardTab.get(kind)!);
      const mine = made?.kind === kind;
      const total = produceTime(kind);
      const fill = b.querySelector<HTMLElement>('.fill')!;
      fill.style.height = mine ? `${(made.left / total) * 100}%` : '0';
      b.classList.toggle('making', !!mine && made.left > 0);
      b.classList.toggle('done', !!mine && made.left <= 0);
      const small = b.querySelector('small')!;
      small.textContent = mine ? (made.left > 0 ? `${Math.ceil(made.left)}s` : 'READY') : String(KINDS[kind].cost);
    }
  }

  private showPanel(): void {
    const base = this.base!, s = this.selected;
    this.showMoney();
    if (this.lowPower && !this.wasLow) void announce('low-power');
    this.wasLow = this.lowPower;
    const picked = s ? `${buildingName(this.faction, s.kind)}, ${s.left ? `building ${Math.floor((1 - s.left / buildTime(s.kind)) * 100)}%` : `rank ${s.rank}`}, ${Math.ceil(s.health)}/${KINDS[s.kind].hp} HP` : '';
    const text = this.message || picked;
    this.showMaking();
    const key = `${text}|${s?.id}|${s?.rank}|${base.credits}|${base.buildings.length}|${[...this.making.values()].map((m) => m.kind + (m.left > 0)).join()}`;
    if (key === this.shown) return;
    this.shown = key;
    this.info.textContent = text;
    for (const [kind, b] of this.buildButtons) {
      const made = this.making.get(this.cardTab.get(kind)!);
      b.disabled = made ? made.kind !== kind : base.credits < KINDS[kind].cost || (!!KINDS[kind].perk && base.buildings.some((x) => x.kind === kind));
    }
    this.upgradeButton.hidden = this.sellButton.hidden = this.skinButton.hidden = !s;
    if (s?.left) this.upgradeButton.hidden = true;
    if (s) this.skinButton.textContent = `Skin: ${HQ_SKINS[s.skin ?? 0]!.name}`;
    this.repairButton.hidden = !s || !base.repairPrice(s);
    if (!s) return;
    this.repairButton.textContent = `Repair ${base.repairPrice(s)}`;
    this.upgradeButton.textContent = s.rank >= base.maxRank(s) ? 'Top rank' : `Upgrade ${base.upgradePrice(s)}`;
    this.upgradeButton.disabled = s.rank >= base.maxRank(s) || base.credits < base.upgradePrice(s);
    this.sellButton.textContent = `Sell +${base.saleValue(s)}`;
  }
}
