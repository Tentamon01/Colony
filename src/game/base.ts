/** The rules of the base: credits, power, building, upgrading, selling. No drawing here. */
import type { Ground, Circle } from './ground';

export const MAX_RANK = 5;
export const BUILD_RADIUS = 7;
export const HQ_POWER = 50;
export const LOAD = 150;

// Defence costs and power, and the supply numbers, come from docs/design.md.
// A new player starts with the command vehicle and no credits. The plant and refinery costs, the refinery's power use, upgrade prices and the
// sale share are placeholders: the design gives none.
export const START_CREDITS = 0;
export const SALE_SHARE = 0.5;
/** `hp`, `range` and `dps` of defences come from the design; hit points of the other buildings are placeholders. */
interface Spec { name: string; cost: number; power: number; radius: number; hp: number; range?: number; dps?: number; perk?: Perk; ranks?: number }
export type Perk = 'damage' | 'health' | 'armour' | 'repair' | 'credits' | 'experience' | 'pickup' | 'cooldown' | 'blast' | 'speed' | 'luck' | 'projectile' | 'revival' | 'curse';

/** A permanent run bonus: one building of each, its price rising with the rank. */
const upgradeHall = (name: string, cost: number, ranks: number, perk: Perk): Spec => ({ name, cost, power: 0, radius: 1.2, hp: 600, perk, ranks });

export const KINDS = {
  power: { name: 'Power plant', cost: 600, power: 0, radius: 1.5, hp: 600 } as Spec,
  refinery: { name: 'Refinery', cost: 1400, power: 30, radius: 2, hp: 900 } as Spec,
  gunPost: { name: 'Gun post', cost: 500, power: 0, radius: 1, hp: 500, range: 5, dps: 14 } as Spec,
  beamTower: { name: 'Beam tower', cost: 1500, power: 75, radius: 1, hp: 700, range: 7, dps: 40 } as Spec,
  missileBattery: { name: 'Missile battery', cost: 1000, power: 50, radius: 1, hp: 800, range: 8, dps: 22 } as Spec,
  lightningTower: { name: 'Lightning tower', cost: 1500, power: 75, radius: 1, hp: 700, range: 6.5, dps: 45 } as Spec,
  gatling: { name: 'Gatling', cost: 700, power: 25, radius: 1, hp: 800, range: 6, dps: 22 } as Spec,
  barracks: { name: 'Barracks', cost: 800, power: 10, radius: 1.5, hp: 800 } as Spec,
  damageHall: upgradeHall('Damage +5%', 200, 5, 'damage'),
  healthHall: upgradeHall('Health +10%', 200, 3, 'health'),
  armourHall: upgradeHall('Armour +1', 600, 3, 'armour'),
  repairHall: upgradeHall('Repair +0.1/s', 200, 5, 'repair'),
  creditsHall: upgradeHall('Credits +10%', 200, 5, 'credits'),
  experienceHall: upgradeHall('Experience +3%', 900, 5, 'experience'),
  pickupHall: upgradeHall('Pickup +25%', 300, 2, 'pickup'),
  cooldownHall: upgradeHall('Cooldown -2.5%', 900, 2, 'cooldown'),
  blastHall: upgradeHall('Blast +5%', 300, 2, 'blast'),
  speedHall: upgradeHall('Speed +5%', 600, 2, 'speed'),
  luckHall: upgradeHall('Luck +10%', 600, 3, 'luck'),
  projectileHall: upgradeHall('Extra projectile', 5000, 1, 'projectile'),
  revivalHall: upgradeHall('Revival', 10000, 1, 'revival'),
  curseHall: upgradeHall('Tougher enemies, more reward', 1666, 5, 'curse'),
};
export type Kind = keyof typeof KINDS;

/** `left` is the seconds of building still to do; a building has none once it is up. Until then it does nothing. */
export interface Building { id: number; kind: Kind; x: number; z: number; rank: number; spent: number; area: Circle; health: number; skin?: number; left?: number }

/** Seconds a building takes to go up: short, a little longer for dearer ones. */
export const buildTime = (kind: Kind): number => Math.min(10, 3 + KINDS[kind].cost / 500);
/** Seconds a building takes in the build bar before it can be placed. */
export const produceTime = (kind: Kind): number => Math.min(24, 4 + KINDS[kind].cost / 250);
export const ready = (b: { left?: number }): boolean => !b.left;

/** The rank of each run bonus a saved base gives. */
export function perks(buildings: readonly { kind: Kind; rank: number; left?: number }[]): Partial<Record<Perk, number>> {
  const out: Partial<Record<Perk, number>> = {};
  for (const b of buildings.filter(ready)) { const perk = KINDS[b.kind].perk; if (perk) out[perk] = b.rank; }
  return out;
}

export const harvesterCount = (rank: number): number => (rank >= 5 ? 3 : rank >= 3 ? 2 : 1);
export const loadValue = (rank: number): number => Math.round(LOAD * (1 + 0.15 * (rank - 1)));

export class Base {
  credits = START_CREDITS;
  readonly buildings: Building[] = [];
  private nextId = 1;

  constructor(readonly ground: Ground, readonly hq: { x: number; z: number }) {}

  /** Puts a saved building back, without paying for it again. */
  restore(saved: { kind: Kind; x: number; z: number; rank: number; spent: number; health?: number; skin?: number; left?: number }): Building {
    const area = { x: saved.x, z: saved.z, r: KINDS[saved.kind].radius };
    const building = { health: KINDS[saved.kind].hp, ...saved, id: this.nextId++, area };
    this.ground.obstacles.push(area);
    this.buildings.push(building);
    return building;
  }

  get supply(): number {
    return this.buildings.reduce((sum, b) => sum + (b.kind === 'power' && ready(b) ? 100 + 75 * b.rank : 0), HQ_POWER);
  }
  get demand(): number { return this.buildings.reduce((sum, b) => sum + (ready(b) ? KINDS[b.kind].power : 0), 0); }

  /** Why it can't go here, or null when it can. */
  refusal(kind: Kind, x: number, z: number, paid = false): string | null {
    if (KINDS[kind].perk && this.buildings.some((b) => b.kind === kind)) return 'You already have it.';
    if (!paid && this.credits < KINDS[kind].cost) return 'Not enough credits.';
    if (![this.hq, ...this.buildings].some((b) => Math.hypot(x - b.x, z - b.z) <= BUILD_RADIUS)) return 'Too far from your buildings.';
    return this.ground.isFree(x, z, KINDS[kind].radius) ? null : 'Something is in the way.';
  }

  /** `paid`: the building was made in the build bar, where its price was taken and its time spent, so it stands at once. */
  build(kind: Kind, x: number, z: number, paid = false): Building | null {
    if (this.refusal(kind, x, z, paid)) return null;
    const { cost, radius } = KINDS[kind];
    const area = { x, z, r: radius };
    const building: Building = { id: this.nextId++, kind, x, z, rank: 1, spent: cost, area, health: KINDS[kind].hp, ...(paid ? {} : { left: buildTime(kind) }) };
    if (!paid) this.credits -= cost;
    this.ground.obstacles.push(area);
    this.buildings.push(building);
    return building;
  }

  /** Moves building work on by dt seconds, and returns what has just been finished. */
  step(dt: number): Building[] {
    const done: Building[] = [];
    for (const b of this.buildings) {
      if (!b.left) continue;
      b.left = Math.max(0, b.left - dt);
      if (!b.left) { delete b.left; done.push(b); }
    }
    return done;
  }

  upgradePrice(b: Building): number {
    const { cost, perk } = KINDS[b.kind];
    return Math.round(perk ? cost * (b.rank + 1) : cost * 0.5 * b.rank);
  }
  maxRank(b: Building): number { return KINDS[b.kind].ranks ?? MAX_RANK; }

  /** 1 credit per 4 hit points. */
  repairPrice(b: Building): number { return Math.ceil((KINDS[b.kind].hp - b.health) / 4); }
  repair(b: Building): boolean {
    const price = this.repairPrice(b);
    if (!price || this.credits < price) return false;
    this.credits -= price; b.health = KINDS[b.kind].hp;
    return true;
  }

  /** Lost to raiders: nothing back, and its ranks go with it. */
  destroy(b: Building): void {
    const i = this.buildings.indexOf(b);
    if (i < 0) return;
    this.buildings.splice(i, 1);
    this.ground.obstacles.splice(this.ground.obstacles.indexOf(b.area), 1);
  }

  upgrade(b: Building): boolean {
    const price = this.upgradePrice(b);
    if (!ready(b) || b.rank >= this.maxRank(b) || this.credits < price) return false;
    this.credits -= price; b.spent += price; b.rank++;
    return true;
  }

  saleValue(b: Building): number { return Math.round(b.spent * SALE_SHARE); }

  sell(b: Building): void {
    const i = this.buildings.indexOf(b);
    if (i < 0) return;
    this.credits += this.saleValue(b);
    this.buildings.splice(i, 1);
    this.ground.obstacles.splice(this.ground.obstacles.indexOf(b.area), 1);
  }
}
