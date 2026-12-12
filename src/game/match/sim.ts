/**
 * The PvP match, with no drawing and no clock of its own: step() advances one tick, and the same setup plus the same
 * orders on each tick always give the same match. Server and tests run this; the screen only reads it.
 */
import { BucketGround } from '../ground.ts';
import type { Circle, Point } from '../ground.ts';
import { BUILDINGS, BUILD_RADIUS, FACTION, LOAD_TIME, ORE_LOAD, SALE_SHARE, START_CREDITS, TICK, TICKS_PER_SECOND, UNITS, UNLOAD_TIME, unitMaxHealth } from './data.ts';
import type { BuildingKind, BuildingSpec, Domain, FactionId, UnitKind, UnitSpec } from './data.ts';
import type { Skill } from './ai.ts';
import { skirmishMap } from './map.ts';
import type { MapSize, OreField, SkirmishMap } from './map.ts';
import type { BiomeId } from './biomes.ts';
import type { MapKind } from './terrain.ts';

export interface PlayerSetup { name: string; team: number; faction: FactionId; ai?: boolean; /** How hard a computer commander plays. */ skill?: Skill; /** Which team colour the player wears (an index into the match's colours); the seat number if unset. */ colour?: number; /** Percent of the starting credits this player gets, 100 if unset. */ handicap?: number }
export interface MatchSetup { seed: number; players: PlayerSetup[]; credits?: number; /** Troopers each player starts with beside the command vehicle. */ startTroopers?: number; map?: MapKind; size?: MapSize; biome?: BiomeId }

export type Order =
  | { t: 'deploy'; unit: number }
  | { t: 'build'; kind: BuildingKind; x: number; z: number }
  | { t: 'train'; kind: UnitKind; at: number }
  | { t: 'move'; units: number[]; x: number; z: number; attack?: boolean }
  | { t: 'attack'; units: number[]; target: number }
  | { t: 'stop'; units: number[] }
  | { t: 'sell'; building: number }
  | { t: 'lock'; building: number; locked?: boolean }
  | { t: 'load'; units: number[]; transport: number }
  | { t: 'unload'; transport: number }
  | { t: 'rearm'; units: number[] }
  | { t: 'concede' };
export interface PlayerOrder { player: number; order: Order }

export interface Player extends PlayerSetup { id: number; credits: number; alive: boolean; start: Point; kills: number; lost: number }
export interface Unit {
  id: number; owner: number; kind: UnitKind; x: number; z: number; hp: number; maxHp: number; facing: number;
  path: Point[]; goal?: Point; needPath: boolean; attackMove: boolean; target?: number; /** Walled out: going to a wall to break it, then on to the real goal. */ breach?: { wall: number; goal: Point }; firing?: boolean; aim?: Point;
  /** A transport: the soldiers inside, which are out of the match's world until they get out. */ cargo?: Unit[];
  /** On the way to a transport to climb aboard. */ boarding?: number;
  /** Aircraft: seconds of firing left, whether it sits on an airfield pad (and so can be hit like a land unit), and whether it is flying home to rearm. */ ammo?: number; landed?: boolean; returning?: boolean; /** The tick it last fired, so it does not turn for home in the middle of a fight. */ engaged?: number; /** Haulers: no path was found, so go straight until this tick before trying again. */ retryAt?: number; /** How many times in a row a search has left it short of its goal. */ repaths?: number;
  // Haulers only.
  load: number; state: 'seek' | 'load' | 'haul' | 'unload'; timer: number; field?: number;
}
export interface Building {
  id: number; owner: number; kind: BuildingKind; x: number; z: number; hp: number; maxHp: number;
  /** Seconds of construction still to do; it does nothing until it is 0. */
  /** A locked gate stops everyone, its own side too. */ locked?: boolean;
  /** A gate is three tiles wide: these are the two pieces beside the middle one. */ wings?: Circle[];
  left: number; queue: { kind: UnitKind; left: number }[]; firing?: boolean; aim?: Point; facing: number;
  /** What blocks the ground (walls and gates included). */
  circle: Circle;
}

const CELL = 6;
/** Pads on an airfield, and seconds to refill an empty aircraft. */
const PADS = 4, REARM_TIME = 6;
const PAD_AT: readonly [number, number][] = [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]];
const LAND: readonly Domain[] = ['land'];

/** Walls sit in the middle of a one-unit tile. */
export const snapWall = (x: number, z: number): [number, number] => [Math.floor(x) + 0.5, Math.floor(z) + 0.5];

/** The tiles of a wall drawn from one point to another, joined corner to corner so nothing slips between them. */
export function wallLine(a: Point, b: Point, max = 60): Point[] {
  const dx = b.x - a.x, dz = b.z - a.z, steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz))));
  const out: Point[] = [];
  for (let i = 0; i <= steps && out.length < max; i++) {
    const [x, z] = snapWall(a.x + (dx * i) / steps, a.z + (dz * i) / steps);
    if (!out.length || out[out.length - 1]!.x !== x || out[out.length - 1]!.z !== z) out.push({ x, z });
  }
  return out;
}

export class Match {
  readonly setup: MatchSetup;
  readonly map: SkirmishMap;
  readonly ground: BucketGround;
  readonly players: Player[];
  readonly units: Unit[] = [];
  readonly buildings: Building[] = [];
  readonly ore: OreField[];
  tick = 0;
  over = false;
  /** Winning team once the match is over, or -1 for a draw. */
  winner = -2;
  private nextId = 1;
  private pending: number[] = [];
  private boarders: [Unit, Unit][] = [];
  private grid = new Map<number, (Unit | Building)[]>();

  constructor(setup: MatchSetup) {
    this.setup = setup;
    this.map = skirmishMap(setup.seed, setup.players.length, setup.map, setup.size);
    this.ore = this.map.ore.map((o) => ({ ...o }));
    this.ground = new BucketGround(this.map.half, [...this.map.rocks, ...this.map.trees], this.map.terrain);
    this.players = setup.players.map((p, id) => ({ ...p, id, credits: Math.round((setup.credits ?? START_CREDITS) * (p.handicap ?? 100) / 100), alive: true, start: this.map.starts[id]!, kills: 0, lost: 0 }));
    for (const p of this.players) {
      this.addUnit(p.id, 'vehicle', p.start.x, p.start.z);
      for (let i = 0; i < (setup.startTroopers ?? 0); i++) {
        const a = (i / Math.max(1, setup.startTroopers ?? 1)) * Math.PI * 2 + 0.6;
        this.addUnit(p.id, 'trooper', p.start.x + Math.cos(a) * 2.8, p.start.z + Math.sin(a) * 2.8);
      }
    }
  }

  get seconds(): number { return this.tick / TICKS_PER_SECOND; }

  unit(id: number): Unit | undefined { return this.units.find((u) => u.id === id); }
  building(id: number): Building | undefined { return this.buildings.find((b) => b.id === id); }
  entity(id: number): Unit | Building | undefined { return this.unit(id) ?? this.building(id); }
  mine(player: number): { units: Unit[]; buildings: Building[] } {
    return { units: this.units.filter((u) => u.owner === player), buildings: this.buildings.filter((b) => b.owner === player) };
  }
  hostile(a: number, b: number): boolean { return this.players[a]!.team !== this.players[b]!.team; }

  /** Power made less power used, over the buildings that are up. */
  power(player: number): { supply: number; demand: number } {
    let supply = 0, demand = 0;
    for (const b of this.buildings) {
      if (b.owner !== player || b.left > 0) continue;
      const p = BUILDINGS[b.kind].power;
      if (p > 0) supply += p; else demand -= p;
    }
    return { supply, demand };
  }
  private lowPower(player: number): boolean { const p = this.power(player); return p.demand > p.supply; }

  private addUnit(owner: number, kind: UnitKind, x: number, z: number): Unit {
    const maxHp = unitMaxHealth(kind, this.players[owner]!.faction);
    const u: Unit = { id: this.nextId++, owner, kind, x, z, hp: maxHp, maxHp, facing: 0, path: [], needPath: false, attackMove: false, load: 0, state: 'seek', timer: 0 };
    const spec = UNITS[kind] as UnitSpec;
    if (spec.move === 'air') u.landed = true;
    if (spec.ammo) u.ammo = spec.ammo;
    this.units.push(u);
    return u;
  }

  private addBuilding(owner: number, kind: BuildingKind, x: number, z: number, built: boolean): Building {
    const spec: BuildingSpec = BUILDINGS[kind];
    const circle: Circle = { x, z, r: spec.radius };
    const b: Building = { id: this.nextId++, owner, kind, x, z, hp: spec.hp, maxHp: spec.hp, left: built ? 0 : spec.time, queue: [], facing: 0, circle };
    this.buildings.push(b);
    this.ground.add(circle);
    return b;
  }

  private removeBuilding(b: Building): void {
    this.buildings.splice(this.buildings.indexOf(b), 1);
    this.ground.remove(b.circle);
    for (const w of b.wings ?? []) this.ground.remove(w);
  }

  /** Opens a gate to its own team's side (and allies), or shuts it to all. */
  private setGate(b: Building, open: boolean): void {
    const team = this.players[b.owner]!.team;
    for (const c of [b.circle, ...(b.wings ?? [])]) { if (open) c.gate = team; else delete c.gate; }
  }

  /** The straight run of three finished pieces of `kind` that a gate can take the place of, centred on (x, z). */
  private gateAxis(player: number, x: number, z: number, kind: string | undefined): { dx: number; dz: number; a: Building; b: Building } | null {
    for (const [dx, dz] of [[1, 0], [0, 1], [1, 1], [1, -1]] as const) {
      const a = this.wallAt(player, x + dx, z + dz), b = this.wallAt(player, x - dx, z - dz);
      if (a && b && a.kind === kind && b.kind === kind) return { dx, dz, a, b };
    }
    return null;
  }

  /** Why a building cannot go here, or null when it can. */
  refusal(player: number, kind: BuildingKind, x: number, z: number): string | null {
    const p = this.players[player]!;
    if (!p.alive) return 'Out of the match.';
    if (p.credits < BUILDINGS[kind].cost) return 'Not enough credits.';
    const spec: BuildingSpec = BUILDINGS[kind];
    if (spec.needs && !this.buildings.some((b) => b.owner === player && b.kind === spec.needs && b.left <= 0)) return `Needs a ${BUILDINGS[spec.needs as BuildingKind].name.toLowerCase()}.`;
    // Walls cannot be strung out from walls: build near a real building.
    const near = this.buildings.some((b) => b.owner === player && !(BUILDINGS[b.kind] as BuildingSpec).wall && Math.hypot(x - b.x, z - b.z) <= BUILD_RADIUS + BUILDINGS[b.kind].radius);
    if (!near) return 'Too far from your buildings.';
    if (spec.wall) {
      // Walls sit on the tile grid. A gate goes on a straight run of three finished wall pieces and takes their place.
      [x, z] = snapWall(x, z);
      const old = this.wallAt(player, x, z);
      if (spec.gate && !(old && old.kind === spec.replaces && this.gateAxis(player, x, z, spec.replaces))) return `A gate goes on a straight run of three ${BUILDINGS[spec.replaces as BuildingKind].name.toLowerCase()} pieces.`;
      if (old && old.kind === kind) return 'Already there.';
      if (old && old.kind !== spec.replaces) return 'Something is in the way.';
      if (old) this.ground.remove(old.circle);
      const free = this.ground.isFree(x, z, 0.15);
      if (old) this.ground.add(old.circle);
      return free || (old && old.kind === spec.replaces) ? null : 'Something is in the way.';
    }
    if (!this.ground.isFree(x, z, spec.radius + 0.2)) return 'Something is in the way.';
    if (this.units.some((u) => !this.airborne(u) && Math.hypot(u.x - x, u.z - z) < spec.radius + UNITS[u.kind].radius)) return 'Units are in the way.';
    return null;
  }

  /** A finished wall piece of this player's on the tile at (x, z). */
  private wallAt(player: number, x: number, z: number): Building | undefined {
    return this.buildings.find((b) => b.owner === player && (BUILDINGS[b.kind] as BuildingSpec).wall && b.left <= 0 && Math.abs(b.x - x) < 0.01 && Math.abs(b.z - z) < 0.01);
  }

  /** Moves units out of a circle that has just become solid, to the nearest open spot. */
  private shove(x: number, z: number, r: number): void {
    for (const u of this.units) {
      const ur = UNITS[u.kind].radius;
      if (this.flies(u) || Math.hypot(u.x - x, u.z - z) >= r + ur) continue;
      search: for (let ring = 1; ring <= 6; ring += 0.5) for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, nx = u.x + Math.cos(a) * ring, nz = u.z + Math.sin(a) * ring;
        if (Math.hypot(nx - x, nz - z) >= r + ur && this.ground.isFree(nx, nz, ur, this.players[u.owner]!.team)) { u.x = nx; u.z = nz; u.path = []; u.needPath = !!u.goal; if (u.goal) this.pending.push(u.id); break search; }
      }
    }
  }

  // ---- orders ----------------------------------------------------------------------------------------------------
  apply({ player, order }: PlayerOrder): boolean {
    const p = this.players[player];
    if (!p || !p.alive || this.over) return false;
    const owned = (ids: number[]) => ids.map((id) => this.unit(id)).filter((u): u is Unit => !!u && u.owner === player);
    switch (order.t) {
      case 'concede':
        this.eliminate(p);
        return true;
      case 'deploy': {
        const u = this.unit(order.unit);
        if (!u || u.owner !== player || u.kind !== 'vehicle') return false;
        const r = BUILDINGS.hq.radius;
        this.units.splice(this.units.indexOf(u), 1);
        if (!this.ground.isFree(u.x, u.z, r)) { this.units.push(u); return false; }
        this.addBuilding(player, 'hq', u.x, u.z, true);
        return true;
      }
      case 'build': {
        if (this.refusal(player, order.kind, order.x, order.z) || order.kind === 'hq') return false;
        p.credits -= BUILDINGS[order.kind].cost;
        const spec: BuildingSpec = BUILDINGS[order.kind];
        if (spec.wall) {
          const [x, z] = snapWall(order.x, order.z), old = this.wallAt(player, x, z);
          const axis = spec.gate ? this.gateAxis(player, x, z, spec.replaces) : null;
          if (old) this.removeBuilding(old);
          if (axis) { this.removeBuilding(axis.a); this.removeBuilding(axis.b); }
          this.shove(x, z, spec.radius);
          const nb = this.addBuilding(player, order.kind, x, z, false);
          if (axis) {
            nb.facing = Math.atan2(-axis.dz, axis.dx);
            nb.wings = [{ x: axis.a.x, z: axis.a.z, r: spec.radius }, { x: axis.b.x, z: axis.b.z, r: spec.radius }];
            for (const w of nb.wings) { this.ground.add(w); this.shove(w.x, w.z, w.r); }
            this.shove(x, z, spec.radius);
          }
        } else this.addBuilding(player, order.kind, order.x, order.z, false);
        return true;
      }
      case 'train': {
        const b = this.building(order.at), spec = UNITS[order.kind];
        if (!b || b.owner !== player || b.left > 0 || !('from' in spec) || spec.from !== b.kind || p.credits < spec.cost || b.queue.length >= 5) return false;
        p.credits -= spec.cost;
        b.queue.push({ kind: order.kind, left: spec.time });
        return true;
      }
      case 'move':
      case 'attack': {
        const target = order.t === 'attack' ? this.entity(order.target) : undefined;
        if (order.t === 'attack' && (!target || target.owner === player || !this.hostile(player, target.owner))) return false;
        // Only weapons that can reach that kind of target are sent after it.
        const list = owned(order.units).filter((u) => (u.kind !== 'vehicle' || order.t === 'move') && (!target || this.canHit(u, target)));
        list.forEach((u, i) => {
          u.target = target?.id; u.attackMove = order.t === 'move' && !!order.attack; u.path = [];
          // Spread out round the spot instead of piling on it.
          const to = order.t === 'move' ? { x: order.x + ((i % 4) - 1.5) * 1.1, z: order.z + Math.floor(i / 4) * 1.1 } : { x: target!.x, z: target!.z };
          u.goal = to; u.repaths = 0;
          if (this.flies(u)) { u.path = [to]; u.needPath = false; if (!u.ammo || u.ammo > 0) { u.landed = false; u.returning = false; } } else { u.needPath = true; this.pending.push(u.id); }
        });
        return list.length > 0;
      }
      case 'rearm': {
        const list = owned(order.units).filter((u) => (UNITS[u.kind] as UnitSpec).ammo);
        for (const u of list) { u.returning = true; u.goal = undefined; u.path = []; u.target = undefined; u.attackMove = false; }
        return list.length > 0;
      }
      case 'stop':
        for (const u of owned(order.units)) { u.goal = undefined; u.path = []; u.target = undefined; u.attackMove = false; }
        return true;
      case 'load': {
        const t = this.unit(order.transport);
        if (!t || t.owner !== player || !(UNITS[t.kind] as UnitSpec).cargo) return false;
        const list = owned(order.units).filter((u) => (UNITS[u.kind] as UnitSpec).foot);
        list.forEach((u) => { u.boarding = t.id; u.target = undefined; u.attackMove = false; u.path = []; u.goal = { x: t.x, z: t.z }; u.needPath = true; this.pending.push(u.id); });
        return list.length > 0;
      }
      case 'unload': {
        const t = this.unit(order.transport);
        if (!t || t.owner !== player || !t.cargo?.length) return false;
        const keep: Unit[] = [], before = t.cargo.length;
        for (const c of t.cargo) {
          const spot = this.spotBeside(t, UNITS[c.kind].radius, this.players[c.owner]!.team);
          if (!spot) { keep.push(c); continue; }
          c.x = spot.x; c.z = spot.z; c.path = []; c.goal = undefined; c.boarding = undefined; c.needPath = false;
          this.units.push(c);
        }
        t.cargo = keep;
        return keep.length < before;
      }
      case 'lock': {
        const b = this.building(order.building);
        if (!b || b.owner !== player || !(BUILDINGS[b.kind] as BuildingSpec).gate) return false;
        b.locked = order.locked ?? !b.locked;
        this.setGate(b, !b.locked);
        if (b.locked) for (const c of [b.circle, ...(b.wings ?? [])]) this.shove(c.x, c.z, c.r);
        return true;
      }
      case 'sell': {
        const b = this.building(order.building);
        if (!b || b.owner !== player || b.kind === 'hq' || b.left > 0) return false;
        p.credits += Math.round(BUILDINGS[b.kind].cost * SALE_SHARE);
        this.removeBuilding(b);
        return true;
      }
    }
  }

  // ---- the tick --------------------------------------------------------------------------------------------------
  step(orders: PlayerOrder[] = []): void {
    if (this.over) return;
    for (const o of orders) this.apply(o);
    this.tick++;
    this.index();
    this.pathing();
    this.construction();
    for (const b of this.buildings) this.defend(b);
    for (const u of this.units) u.kind === 'harvester' ? this.haul(u) : this.fight(u);
    this.board();
    this.separate();
    this.bury();
    this.judge();
  }

  private key(x: number, z: number): number { return Math.floor(x / CELL) * 4096 + Math.floor(z / CELL); }

  private index(): void {
    this.grid.clear();
    for (const e of [...this.units, ...this.buildings]) {
      const k = this.key(e.x, e.z);
      const cell = this.grid.get(k);
      if (cell) cell.push(e); else this.grid.set(k, [e]);
    }
  }

  /** The nearest thing of another team within `radius`, or none. Units are taken before buildings of equal distance. */
  private nearestEnemy(owner: number, x: number, z: number, radius: number, hits: readonly Domain[] = LAND): Unit | Building | undefined {
    let best: Unit | Building | undefined, bestD = radius;
    const reach = Math.ceil(radius / CELL);
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let i = cx - reach; i <= cx + reach; i++) for (let j = cz - reach; j <= cz + reach; j++) {
      for (const e of this.grid.get(i * 4096 + j) ?? []) {
        if (!this.hostile(owner, e.owner)) continue;
        // Walls are left alone unless ordered down; and a weapon only sees what it can hit.
        if ('queue' in e && (BUILDINGS[e.kind] as BuildingSpec).wall) continue;
        if (!hits.includes(this.domainOf(e))) continue;
        const d = Math.hypot(e.x - x, e.z - z) - this.reachOf(e);
        if (d < bestD || (d === bestD && best && e.id < best.id)) { best = e; bestD = d; }
      }
    }
    return best;
  }

  /** Where a thing is, so which weapons can hit it. */
  private domainOf(e: Unit | Building): Domain { return 'queue' in e ? 'land' : this.airborne(e) ? 'air' : this.flies(e) ? 'land' : (UNITS[e.kind] as UnitSpec).move ?? 'land'; }
  /** An aircraft, whether in the air or on a pad. */
  private flies(u: Unit): boolean { return (UNITS[u.kind] as UnitSpec).move === 'air'; }
  /** In the air: only anti-air weapons reach it, and it passes over everything. */
  private airborne(u: Unit): boolean { return this.flies(u) && !u.landed; }
  private hitsOf(e: Unit | Building): readonly Domain[] { return ('queue' in e ? (BUILDINGS[e.kind] as BuildingSpec).hits : (UNITS[e.kind] as UnitSpec).hits) ?? LAND; }
  private canHit(by: Unit | Building, target: Unit | Building): boolean { return this.hitsOf(by).includes(this.domainOf(target)); }

  private reachOf(e: Unit | Building): number { return 'queue' in e ? BUILDINGS[e.kind].radius : UNITS[e.kind].radius; }

  private pathing(): void {
    // A few path searches a tick keeps big orders from stalling the match.
    for (let n = 0; n < 3 && this.pending.length; n++) {
      const u = this.unit(this.pending.shift()!);
      if (!u || !u.goal || !u.needPath) continue;
      u.needPath = false;
      const path = this.ground.findPath(u, u.goal, UNITS[u.kind].radius, this.players[u.owner]!.team);
      if (path.length) { u.path = path; continue; }
      // Walled in: an armed unit breaks the nearest enemy wall, then goes on.
      const wall = !u.breach && 'dps' in UNITS[u.kind] ? this.nearestWall(u.goal, u) : undefined;
      if (wall) {
        const dx = u.x - wall.x, dz = u.z - wall.z, d = Math.hypot(dx, dz) || 1;
        u.breach = { wall: wall.id, goal: u.goal };
        u.goal = { x: wall.x + (dx / d) * 3.2, z: wall.z + (dz / d) * 3.2 };
        u.needPath = true; this.pending.push(u.id);
      } else { u.goal = undefined; u.breach = undefined; u.retryAt = this.tick + 80; }
    }
  }

  /** A free spot round a unit for something of radius `r` to stand on. */
  private spotBeside(t: Unit, r: number, team: number): Point | null {
    for (let ring = UNITS[t.kind].radius + r + 0.2; ring < UNITS[t.kind].radius + r + 3; ring += 0.6) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, x = t.x + Math.cos(a) * ring, z = t.z + Math.sin(a) * ring;
      if (this.ground.isFree(x, z, r, team)) return { x, z };
    }
    return null;
  }

  /** Soldiers that have reached their transport climb aboard, if there is room. */
  private board(): void {
    for (const [u, t] of this.boarders) {
      const room = ((UNITS[t.kind] as UnitSpec).cargo ?? 0) - (t.cargo?.length ?? 0);
      const i = this.units.indexOf(u);
      if (i < 0 || room <= 0 || t.hp <= 0) { u.boarding = undefined; continue; }
      this.units.splice(i, 1);
      (t.cargo ??= []).push(u);
      u.boarding = undefined; u.goal = undefined; u.path = []; u.target = undefined; u.firing = false;
    }
    this.boarders = [];
  }

  /** The wall round an unreachable goal that is nearest the unit, if any stands within 30 of the goal. */
  private nearestWall(at: Point, from: Point): Building | undefined {
    let best: Building | undefined, bd = Infinity;
    for (const b of this.buildings) {
      if (!(BUILDINGS[b.kind] as BuildingSpec).wall || Math.hypot(b.x - at.x, b.z - at.z) > 30) continue;
      // Of the walls round the goal, the one on this side.
      const d = Math.hypot(b.x - from.x, b.z - from.z);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  private construction(): void {
    for (const b of this.buildings) {
      if (b.left > 0) {
        b.left = Math.max(0, b.left - TICK * (this.lowPower(b.owner) ? 0.5 : 1));
        // A gate lets its own side through only once it is finished.
        if (b.left <= 0 && (BUILDINGS[b.kind] as BuildingSpec).gate && !b.locked) this.setGate(b, true);
        continue;
      }
      const next = b.queue[0];
      if (!next) continue;
      next.left -= TICK * (this.lowPower(b.owner) ? 0.5 : 1);
      if (next.left > 0) continue;
      b.queue.shift();
      const air = (UNITS[next.kind] as UnitSpec).move === 'air';
      const spot = air ? this.padFree(b) : this.free(b, UNITS[next.kind].radius);
      if (spot) this.addUnit(b.owner, next.kind, spot.x, spot.z);
      else { next.left = 0; b.queue.unshift(next); }
    }
  }

  /** A free spot beside a building. */
  private free(b: Building, ur = 0.7): Point | null {
    const r = BUILDINGS[b.kind].radius + ur + 0.3;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = b.x + Math.cos(a) * r, z = b.z + Math.sin(a) * r;
      if (this.ground.isFree(x, z, ur)) return { x, z };
    }
    return null;
  }

  private defend(b: Building): void {
    const spec = BUILDINGS[b.kind];
    b.firing = false; b.aim = undefined;
    if (b.left > 0 || !('dps' in spec) || this.lowPower(b.owner)) return;
    const t = this.nearestEnemy(b.owner, b.x, b.z, spec.range, (spec as BuildingSpec).hits ?? LAND);
    if (!t) return;
    b.firing = true; b.aim = { x: t.x, z: t.z }; b.facing = Math.atan2(-(t.z - b.z), t.x - b.x);
    this.hurt(t, spec.dps * FACTION[this.players[b.owner]!.faction].damage * TICK, b.owner);
  }

  private hurt(t: Unit | Building, amount: number, by: number, siege = false): void {
    // Walls turn aside most of what ordinary weapons do.
    if ('queue' in t && !siege) amount *= (BUILDINGS[t.kind] as BuildingSpec).armour ?? 1;
    t.hp -= amount;
    if (t.hp <= 0 && !('dead' in t)) (t as { dead?: number }).dead = by;
  }

  private fight(u: Unit): void {
    const spec = UNITS[u.kind], p = this.players[u.owner]!;
    const speed = spec.speed * FACTION[p.faction].speed;
    u.firing = false; u.aim = undefined;
    let target = u.target !== undefined ? this.entity(u.target) : undefined;
    if (target && !this.hostile(u.owner, target.owner)) target = undefined;
    if (u.target !== undefined && !target) u.target = undefined;
    if (u.breach) {
      const wall = this.building(u.breach.wall);
      if (!wall) { u.goal = u.breach.goal; u.breach = undefined; u.needPath = true; this.pending.push(u.id); }
      else if (u.goal === undefined && u.target === undefined && !u.needPath) target = wall, u.target = wall.id;   // there: break it
    }
    if (u.boarding !== undefined) {
      const t = this.unit(u.boarding);
      if (!t || t.owner !== u.owner || (t.cargo?.length ?? 0) >= ((UNITS[t.kind] as UnitSpec).cargo ?? 0)) u.boarding = undefined;
      else if (Math.hypot(t.x - u.x, t.z - u.z) <= UNITS[t.kind].radius + spec.radius + 0.8) { this.boarders.push([u, t]); return; }
      else if (!u.goal || Math.hypot(u.goal.x - t.x, u.goal.z - t.z) > 1.5) { u.goal = { x: t.x, z: t.z }; u.needPath = true; this.pending.push(u.id); }
    }
    const air = (spec as UnitSpec).move === 'air', ammoMax = (spec as UnitSpec).ammo ?? 0;
    if (air && ammoMax) {
      const idle = !u.goal && u.target === undefined && !u.path.length && this.tick - (u.engaged ?? -999) > 40;
      if (u.ammo! <= 0 || (idle && u.ammo! < ammoMax && !u.landed)) u.returning = true;
      if (u.landed) {
        // On a pad, refilling. A pad whose airfield is gone is no pad: take off.
        if (!this.airfieldAt(u)) u.landed = false;
        else if (u.ammo! < ammoMax) { u.ammo = Math.min(ammoMax, u.ammo! + (ammoMax / REARM_TIME) * TICK); return; }
        else { u.returning = false; if (u.goal || u.target !== undefined) u.landed = false; }
      }
      if (u.returning && !u.landed) { this.flyHome(u, speed); return; }
    }
    const armed = 'dps' in spec;
    // Idle troops, and troops attack-moving, pick a fight with whatever is in sight.
    if (armed && !target && !u.breach && u.boarding === undefined && (!u.goal || u.attackMove)) target = this.nearestEnemy(u.owner, u.x, u.z, spec.sight, (spec as UnitSpec).hits ?? LAND);
    if (armed && target && u.landed && !(air && ammoMax)) target = undefined;
    if (armed && target && u.landed) u.landed = false;
    if (armed && target) {
      const d = Math.hypot(target.x - u.x, target.z - u.z) - this.reachOf(target);
      if (d <= spec.range) {
        if (ammoMax) { u.ammo = Math.max(0, u.ammo! - TICK); u.engaged = this.tick; }
        u.firing = true; u.aim = { x: target.x, z: target.z }; u.facing = Math.atan2(-(target.z - u.z), target.x - u.x);
        const dmg = spec.dps * FACTION[p.faction].damage * TICK, siege = !!(spec as UnitSpec).siege;
        this.hurt(target, dmg, u.owner, siege);
        const splash = (spec as UnitSpec).splash;
        if (splash) for (const e of [...this.units, ...this.buildings]) {
          if (e === target || !this.hostile(u.owner, e.owner) || Math.hypot(e.x - target.x, e.z - target.z) > splash) continue;
          this.hurt(e, dmg * 0.5, u.owner, siege);
        }
        return;
      }
      // Out of range: close in when ordered to or when it is a chase, but not forever.
      if (u.target !== undefined || (!u.goal) || u.attackMove) { this.walk(u, { x: target.x, z: target.z }, speed, spec.range * 0.8 + this.reachOf(target)); return; }
    }
    const goal = u.path[0];
    if (!goal) {
      // A search that gave up part way leaves the unit short of its goal: look again from here.
      if (u.goal && !u.needPath && !this.flies(u) && Math.hypot(u.goal.x - u.x, u.goal.z - u.z) > 3 && u.repaths !== undefined && u.repaths < 12) { u.repaths++; u.needPath = true; this.pending.push(u.id); }
      else if (u.goal && !u.needPath) u.goal = undefined;
      return;
    }
    this.advance(u, goal, speed, true);
  }

  /** Moves straight at a point when the way is clear, and by path otherwise. */
  private walk(u: Unit, to: Point, speed: number, stop: number): void {
    if (Math.hypot(to.x - u.x, to.z - u.z) <= stop) return;
    this.advance(u, to, speed, false);
  }

  private advance(u: Unit, goal: Point, speed: number, waypoint: boolean): void {
    const dx = goal.x - u.x, dz = goal.z - u.z, d = Math.hypot(dx, dz);
    if (this.flies(u)) {
      // Aircraft go straight over anything.
      const step = Math.min(d, speed * TICK), lim = this.map.half - 1;
      if (d > 0.0001) { u.x = Math.max(-lim, Math.min(lim, u.x + (dx / d) * step)); u.z = Math.max(-lim, Math.min(lim, u.z + (dz / d) * step)); u.facing = Math.atan2(-dz, dx); }
      if (waypoint && d - step < 0.05) u.path.shift();
      return;
    }
    // Uphill is slow going and downhill quick: a steep climb takes about half again as long.
    const T = this.map.terrain, ahead = Math.min(d, 0.8) || 0.8;
    const grade = d > 0.0001 ? (T.heightAt(u.x + (dx / d) * ahead, u.z + (dz / d) * ahead) - T.heightAt(u.x, u.z)) / ahead : 0;
    const step = Math.min(d, speed * TICK * Math.max(0.55, Math.min(1.2, 1 - 0.5 * grade)));
    if (d > 0.0001) {
      const nx = u.x + (dx / d) * step, nz = u.z + (dz / d) * step;
      const r = UNITS[u.kind].radius, team = this.players[u.owner]!.team;
      if (this.ground.isFree(nx, nz, r, team)) { u.x = nx; u.z = nz; }
      else if (this.ground.isFree(nx, u.z, r, team)) u.x = nx;
      else if (this.ground.isFree(u.x, nz, r, team)) u.z = nz;
      u.facing = Math.atan2(-dz, dx);
    }
    if (waypoint && d - step < 0.05) u.path.shift();
  }

  /** Travels to a place by path, finding the way round anything in it. Used by haulers. */
  private go(u: Unit, to: Point, speed: number): void {
    // No way round was found a moment ago: head straight for it, and look again later.
    if (u.retryAt !== undefined && this.tick < u.retryAt) { this.advance(u, to, speed, false); return; }
    if (!u.goal || Math.hypot(u.goal.x - to.x, u.goal.z - to.z) > 1.5) {
      u.goal = { x: to.x, z: to.z }; u.path = []; u.needPath = true; this.pending.push(u.id);
      return;
    }
    const next = u.path[0];
    if (next) this.advance(u, next, speed, true);
    else if (!u.needPath) u.goal = undefined;   // no way there: try again next tick
  }

  /** Haulers dig ore, carry it to the nearest refinery or headquarters of their own, and go back. */
  private haul(u: Unit): void {
    const speed = UNITS.harvester.speed * FACTION[this.players[u.owner]!.faction].speed;
    const dock = (): Building | undefined => {
      let best: Building | undefined, bd = Infinity;
      for (const b of this.buildings) {
        if (b.owner !== u.owner || b.left > 0 || (b.kind !== 'refinery' && b.kind !== 'hq')) continue;
        const d = Math.hypot(b.x - u.x, b.z - u.z) - (b.kind === 'hq' ? 0 : 3);
        if (d < bd) { bd = d; best = b; }
      }
      return best;
    };
    if (u.state === 'seek') {
      let best = -1, bd = Infinity;
      this.ore.forEach((o, i) => { const d = Math.hypot(o.x - u.x, o.z - u.z); if (o.amount > 0 && d < bd) { bd = d; best = i; } });
      if (best < 0) return;
      u.field = best;
      const f = this.ore[best]!;
      if (bd <= 2.2) { u.state = 'load'; u.timer = LOAD_TIME; u.goal = undefined; u.path = []; } else this.go(u, f, speed);
    } else if (u.state === 'load') {
      u.timer -= TICK;
      if (u.timer > 0) return;
      const f = this.ore[u.field!]!, take = Math.min(ORE_LOAD, f.amount);
      f.amount -= take; u.load = take; u.state = 'haul';
    } else if (u.state === 'haul') {
      const home = dock();
      if (!home) return;
      if (Math.hypot(home.x - u.x, home.z - u.z) <= BUILDINGS[home.kind].radius + 1.6) { u.state = 'unload'; u.timer = UNLOAD_TIME; u.goal = undefined; u.path = []; }
      else this.go(u, { x: home.x, z: home.z }, speed);
    } else {
      u.timer -= TICK;
      if (u.timer > 0) return;
      this.players[u.owner]!.credits += u.load; u.load = 0; u.state = 'seek';
    }
  }

  /** The finished airfield of this unit's owner that it is standing on, if any. */
  private airfieldAt(u: Unit): Building | undefined {
    return this.buildings.find((b) => b.owner === u.owner && b.kind === 'airfield' && b.left <= 0 && Math.hypot(b.x - u.x, b.z - u.z) <= BUILDINGS.airfield.radius + 0.5);
  }

  /** The first empty pad of an airfield, or none when all four hold an aircraft. */
  private padFree(b: Building): Point | null {
    for (const [px, pz] of PAD_AT) {
      const x = b.x + px, z = b.z + pz;
      if (!this.units.some((o) => o.landed && Math.hypot(o.x - x, o.z - z) < 0.6)) return { x, z };
    }
    return null;
  }

  /** An aircraft out of ammo (or sent back) flies to the nearest of its own airfields and lands on a free pad. */
  private flyHome(u: Unit, speed: number): void {
    let home: Building | undefined, bd = Infinity;
    for (const b of this.buildings) {
      if (b.owner !== u.owner || b.kind !== 'airfield' || b.left > 0) continue;
      const d = Math.hypot(b.x - u.x, b.z - u.z);
      if (d < bd) { bd = d; home = b; }
    }
    u.firing = false; u.aim = undefined;
    if (!home) return;
    const pad = this.padFree(home);
    if (pad && Math.hypot(pad.x - u.x, pad.z - u.z) < 0.3) { u.x = pad.x; u.z = pad.z; u.landed = true; u.goal = undefined; u.path = []; return; }
    // Pads full: wait over the airfield.
    this.advance(u, pad ?? { x: home.x, z: home.z }, speed, false);
  }

  /** Units that overlap push each other apart, so a group spreads out instead of stacking. */
  private separate(): void {
    for (const u of this.units) {
      if (this.flies(u)) continue;
      const r = UNITS[u.kind].radius;
      let px = 0, pz = 0;
      const cx = Math.floor(u.x / CELL), cz = Math.floor(u.z / CELL);
      for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) {
        for (const e of this.grid.get(i * 4096 + j) ?? []) {
          // Haulers slip past the troops: a line of them parked at a refinery must not shut the income off.
          if (e === u || 'queue' in e || this.flies(e) || (u.kind === 'harvester') !== (e.kind === 'harvester')) continue;
          const min = r + UNITS[e.kind].radius, dx = u.x - e.x, dz = u.z - e.z, d = Math.hypot(dx, dz);
          if (d >= min) continue;
          // Exactly on top of each other: split by id, so it is the same every run.
          if (d < 0.0001) { px += u.id < e.id ? -0.05 : 0.05; continue; }
          px += (dx / d) * (min - d) * 0.5; pz += (dz / d) * (min - d) * 0.5;
        }
      }
      if (px || pz) {
        const nx = u.x + px, nz = u.z + pz;
        if (this.ground.isFree(nx, nz, r, this.players[u.owner]!.team)) { u.x = nx; u.z = nz; }
      }
    }
  }

  private bury(): void {
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i]!;
      if (u.hp > 0) continue;
      const by = (u as { dead?: number }).dead, riders = u.cargo?.length ?? 0;
      if (by !== undefined && by !== u.owner) this.players[by]!.kills += 1 + riders;
      this.players[u.owner]!.lost += 1 + riders;
      this.units.splice(i, 1);
    }
    for (let i = this.buildings.length - 1; i >= 0; i--) {
      const b = this.buildings[i]!;
      if (b.hp > 0) continue;
      const by = (b as { dead?: number }).dead;
      if (by !== undefined && by !== b.owner) this.players[by]!.kills++;
      this.players[b.owner]!.lost++;
      this.removeBuilding(b);
    }
  }

  private eliminate(p: Player): void {
    p.alive = false;
    for (let i = this.units.length - 1; i >= 0; i--) if (this.units[i]!.owner === p.id) this.units.splice(i, 1);
    for (const b of this.buildings.filter((x) => x.owner === p.id)) this.removeBuilding(b);
  }

  /** A player is out when nothing is left that could rebuild: no buildings and no command vehicle. */
  private judge(): void {
    for (const p of this.players) {
      if (!p.alive) continue;
      const has = this.buildings.some((b) => b.owner === p.id && !(BUILDINGS[b.kind] as BuildingSpec).wall) || this.units.some((u) => u.owner === p.id && u.kind === 'vehicle');
      if (!has) this.eliminate(p);
    }
    const teams = new Set(this.players.filter((p) => p.alive).map((p) => p.team));
    if (teams.size <= 1) { this.over = true; this.winner = teams.size ? [...teams][0]! : -1; }
  }

  /** A short number that changes whenever anything in the match does: for checking two runs are the same. */
  hash(): string {
    let h = 2166136261;
    const mix = (n: number) => { h = Math.imul(h ^ (Math.round(n * 1000) | 0), 16777619) >>> 0; };
    mix(this.tick);
    for (const p of this.players) { mix(p.credits); mix(p.kills); mix(p.alive ? 1 : 0); }
    for (const u of this.units) { mix(u.id); mix(u.x); mix(u.z); mix(u.hp); if (u.cargo) mix(u.cargo.length); if (u.ammo !== undefined) mix(u.ammo); if (u.landed) mix(1); }
    for (const b of this.buildings) { mix(b.id); mix(b.hp); mix(b.left); }
    for (const o of this.ore) mix(o.amount);
    return h.toString(16);
  }
}
