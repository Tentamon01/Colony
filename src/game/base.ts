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
export const KINDS = {
  power: { name: 'Power plant', cost: 600, power: 0, radius: 1.5 },
  refinery: { name: 'Refinery', cost: 1400, power: 30, radius: 2 },
  gunPost: { name: 'Gun post', cost: 500, power: 0, radius: 1 },
  beamTower: { name: 'Beam tower', cost: 1500, power: 75, radius: 1 },
} as const;
export type Kind = keyof typeof KINDS;

export interface Building { id: number; kind: Kind; x: number; z: number; rank: number; spent: number; area: Circle }

export const harvesterCount = (rank: number): number => (rank >= 5 ? 3 : rank >= 3 ? 2 : 1);
export const loadValue = (rank: number): number => Math.round(LOAD * (1 + 0.15 * (rank - 1)));

export class Base {
  credits = START_CREDITS;
  readonly buildings: Building[] = [];
  private nextId = 1;

  constructor(readonly ground: Ground, readonly hq: { x: number; z: number }) {}

  /** Puts a saved building back, without paying for it again. */
  restore(saved: { kind: Kind; x: number; z: number; rank: number; spent: number }): Building {
    const area = { x: saved.x, z: saved.z, r: KINDS[saved.kind].radius };
    const building = { ...saved, id: this.nextId++, area };
    this.ground.obstacles.push(area);
    this.buildings.push(building);
    return building;
  }

  get supply(): number {
    return this.buildings.reduce((sum, b) => sum + (b.kind === 'power' ? 100 + 75 * b.rank : 0), HQ_POWER);
  }
  get demand(): number { return this.buildings.reduce((sum, b) => sum + KINDS[b.kind].power, 0); }

  /** Why it can't go here, or null when it can. */
  refusal(kind: Kind, x: number, z: number): string | null {
    if (this.credits < KINDS[kind].cost) return 'Not enough credits.';
    if (![this.hq, ...this.buildings].some((b) => Math.hypot(x - b.x, z - b.z) <= BUILD_RADIUS)) return 'Too far from your buildings.';
    return this.ground.isFree(x, z, KINDS[kind].radius) ? null : 'Something is in the way.';
  }

  build(kind: Kind, x: number, z: number): Building | null {
    if (this.refusal(kind, x, z)) return null;
    const { cost, radius } = KINDS[kind];
    const area = { x, z, r: radius };
    const building = { id: this.nextId++, kind, x, z, rank: 1, spent: cost, area };
    this.credits -= cost;
    this.ground.obstacles.push(area);
    this.buildings.push(building);
    return building;
  }

  upgradePrice(b: Building): number { return Math.round(KINDS[b.kind].cost * 0.5 * b.rank); }

  upgrade(b: Building): boolean {
    const price = this.upgradePrice(b);
    if (b.rank >= MAX_RANK || this.credits < price) return false;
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
