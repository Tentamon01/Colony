/**
 * What is saved and how it is earned: units, goals, records. Units and buildings belong to one faction.
 * All names, prices and goal numbers are placeholders.
 */
import { KINDS } from './base.ts';
import type { Kind, Perk } from './base';

export type FactionId = 'amber' | 'teal' | 'violet';

export interface Unit { id: string; faction: FactionId; name: string; slot: number; price: number; secret: boolean }

/** Slot 0 is the one unit a new account has. The last slot is secret and free once found. */
const PRICES = [0, 1000, 2500, 5000, 10000, 0];
const roster = (faction: FactionId, names: string[]): Unit[] =>
  names.map((name, slot) => ({ id: `${faction}-${slot}`, faction, name, slot, price: PRICES[slot]!, secret: slot === 5 }));

export const UNITS: Unit[] = [
  ...roster('amber', ['Surveyor', 'Rivet Gunner', 'Dust Buggy', 'Breacher', 'Hauler Tank', 'Old Foreman']),
  ...roster('teal', ['Warden', 'Arc Technician', 'Skimmer', 'Bulwark', 'Lancer Walker', 'First Delegate']),
  ...roster('violet', ['Acolyte', 'Hush Lancer', 'Wisp Runner', 'Bell Breaker', 'Dirge Engine', 'The Cantor']),
];

/** Each faction's own buildings. The rules of a job are the same for all; no faction can build another's. */
type Core = Exclude<Kind, `${Perk}Hall`>;
const CORE_NAMES: Record<FactionId, Record<Core, string>> = {
  amber: { power: 'Boiler House', refinery: 'Smelter', gunPost: 'Rivet Post', beamTower: 'Cutting Tower', missileBattery: 'Slag Mortar', lightningTower: 'Arc Furnace', gatling: 'Nail Drum', barracks: 'Bunkhouse' },
  teal: { power: 'Tide Cell', refinery: 'Separator', gunPost: 'Watch Post', beamTower: 'Prism Mast', missileBattery: 'Dart Cradle', lightningTower: 'Storm Mast', gatling: 'Repeater', barracks: 'Muster Hall' },
  violet: { power: 'Resonance Core', refinery: 'Hollow Maw', gunPost: 'Watcher Node', beamTower: 'Glare Obelisk', missileBattery: 'Wail Pit', lightningTower: 'Arc Reliquary', gatling: 'Chatter Idol', barracks: 'Cloister' },
};

export interface Records { bestTime: number; maxLevel: number; kills: number; wins: number; hardWins: number; supplyDrops: number; midBosses: number; refineries: number }
export interface Run { seconds: number; level: number; kills: number; won: boolean; hard: boolean; supplyDrops: number; midBosses: number; refineries: number; credits: number }

export interface SavedBuilding { kind: Kind; x: number; z: number; rank: number; spent: number; health?: number; skin?: number; left?: number }
export interface Save {
  credits: number;
  base: { x: number; z: number; buildings: SavedBuilding[] } | null;
  recruited: string[];
  /** Discovered ground of the base map. */
  seen?: string;
  /** Seconds to the next raid, so that leaving the base does not put it off. */
  raidWait?: number;
  /** Troops trained at the barracks, standing or coming. */
  troops?: { guard?: number; scout?: number };
  /** Which headquarters skin is worn. */
  hqSkin?: number;
  /** No raids. */
  peaceful?: boolean;
  goals: string[];
  records: Records;
}

export const newSave = (): Save => ({
  credits: 0, base: null, recruited: [], goals: [],
  records: { bestTime: 0, maxLevel: 0, kills: 0, wins: 0, hardWins: 0, supplyDrops: 0, midBosses: 0, refineries: 0 },
});

/** `unlocks` entries are "unit:<slot>" (the player's own faction), "building:<kind>", "weapon:<id>", "passive:<id>" or "stage:<n>". */
export interface Goal { id: string; hint: string; stat: keyof Records; need: number; credits: number; unlocks: string[]; secret?: boolean }

const series = (stat: keyof Records, text: (n: number) => string, steps: [need: number, credits: number, ...unlocks: string[]][]): Goal[] =>
  steps.map(([need, credits, ...unlocks]) => ({ id: `${stat}-${need}`, hint: text(need), stat, need, credits, unlocks }));

export const GOALS: Goal[] = [
  ...series('bestTime', (n) => `Survive ${n / 60} minutes.`, [[180, 100, 'passive:experience'], [300, 200, 'weapon:cannon'], [360, 300, 'unit:1'], [480, 400, 'stage:2'], [540, 500, 'weapon:beam'], [600, 1000]]),
  ...series('maxLevel', (n) => `Reach level ${n}.`, [[10, 100, 'passive:speed'], [20, 300, 'weapon:lightning'], [30, 500, 'unit:2'], [40, 1000, 'stage:3'], [50, 1500, 'passive:blast'], [60, 2000]]),
  ...series('kills', (n) => `Destroy ${n.toLocaleString('en-US')} enemies in total.`, [[500, 200, 'passive:pickup'], [2000, 300, 'weapon:aura'], [5000, 500, 'building:beamTower', 'building:gatling'], [20000, 1000, 'unit:3'], [50000, 2000, 'stage:4'], [100000, 5000], [250000, 10000, 'building:projectileHall']]),
  ...series('wins', (n) => (n === 1 ? "Win a run." : `Win ${n} runs.`), [[1, 1000, 'weapon:rockets', 'building:revivalHall'], [3, 2000, 'unit:4'], [5, 3000, 'stage:5'], [10, 5000, 'stage:6', 'building:curseHall'], [25, 10000]]),
  ...series('hardWins', (n) => (n === 1 ? "Win a run on hard." : `Win ${n} runs on hard.`), [[1, 3000, 'passive:cooldown'], [3, 8000]]),
  ...series('supplyDrops', (n) => (n === 1 ? "Open a supply drop." : `Open ${n} supply drops in total.`), [[1, 100, 'weapon:missiles'], [15, 500, 'passive:regen'], [40, 1500], [100, 4000]]),
  ...series('midBosses', (n) => (n === 1 ? "Destroy a mid-boss." : `Destroy ${n} mid-bosses in total.`), [[1, 300, 'weapon:drones'], [3, 1000, 'weapon:bombs', 'building:missileBattery'], [10, 3000, 'building:lightningTower'], [25, 6000]]),
  ...series('refineries', (n) => (n === 1 ? "Build a refinery during a run." : `Build ${n} refineries during runs.`), [[1, 100], [10, 800], [50, 3000]]),
  { id: 'secret-unit', hint: 'Someone is still waiting out there.', stat: 'kills', need: 150000, credits: 0, unlocks: ['unit:5'], secret: true },
];

export const buildingName = (faction: FactionId, kind: Kind): string => (CORE_NAMES[faction] as Partial<Record<Kind, string>>)[kind] ?? KINDS[kind].name;

const START_BUILDINGS: Kind[] = ['power', 'refinery', 'gunPost', 'barracks'];

export const isUnlocked = (save: Save, unlock: string): boolean => GOALS.some((g) => save.goals.includes(g.id) && g.unlocks.includes(unlock));
const LOCKED_HALLS: Kind[] = ['projectileHall', 'revivalHall', 'curseHall'];
export const canBuild = (save: Save, kind: Kind): boolean =>
  START_BUILDINGS.includes(kind) || (!!KINDS[kind].perk && !LOCKED_HALLS.includes(kind)) || isUnlocked(save, `building:${kind}`);
export const unitsOf = (faction: FactionId): Unit[] => UNITS.filter((u) => u.faction === faction);

export type UnitState = 'owned' | 'forSale' | 'locked';
export function unitState(save: Save, faction: FactionId, unit: Unit): UnitState {
  if (unit.faction !== faction) return 'locked';
  if (unit.slot === 0 || save.recruited.includes(unit.id)) return 'owned';
  if (!isUnlocked(save, `unit:${unit.slot}`)) return 'locked';
  return unit.secret ? 'owned' : 'forSale';
}

export function recruit(save: Save, faction: FactionId, unit: Unit): boolean {
  if (unitState(save, faction, unit) !== 'forSale' || save.credits < unit.price) return false;
  save.credits -= unit.price;
  save.recruited.push(unit.id);
  return true;
}

/** Adds a finished run to the records and pays it and any goals it completes. Returns those goals. */
export function recordRun(save: Save, run: Run): Goal[] {
  const r = save.records;
  r.bestTime = Math.max(r.bestTime, run.seconds);
  r.maxLevel = Math.max(r.maxLevel, run.level);
  r.kills += run.kills;
  r.wins += run.won ? 1 : 0;
  r.hardWins += run.won && run.hard ? 1 : 0;
  r.supplyDrops += run.supplyDrops;
  r.midBosses += run.midBosses;
  r.refineries += run.refineries;
  const done = GOALS.filter((g) => !save.goals.includes(g.id) && r[g.stat] >= g.need);
  for (const g of done) save.goals.push(g.id);
  save.credits += run.credits + done.reduce((sum, g) => sum + g.credits, 0);
  return done;
}
