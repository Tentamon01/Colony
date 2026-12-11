/**
 * The rules numbers of a PvP match, in one place so they can be balanced without touching the simulation.
 * Everything here is a placeholder to be tuned.
 */
export type FactionId = 'amber' | 'teal' | 'violet';

/** One simulation tick is 1/20 s. */
export const TICK = 0.05;
export const TICKS_PER_SECOND = 20;

export const BUILD_RADIUS = 8;
export const SALE_SHARE = 0.5;
export const START_CREDITS = 3000;
export const ORE_LOAD = 150;
export const ORE_PER_FIELD = 3000;
export const LOAD_TIME = 3;
export const UNLOAD_TIME = 1.5;

export interface BuildingSpec { name: string; cost: number; hp: number; radius: number; power: number; time: number; sight: number; range?: number; dps?: number }
export const BUILDINGS = {
  hq: { name: 'Headquarters', cost: 0, hp: 2000, radius: 2.6, power: 50, time: 0, sight: 13 },
  power: { name: 'Power plant', cost: 600, hp: 600, radius: 1.5, power: 100, time: 8, sight: 7 },
  refinery: { name: 'Refinery', cost: 1400, hp: 900, radius: 2, power: -30, time: 12, sight: 7 },
  barracks: { name: 'Barracks', cost: 800, hp: 800, radius: 1.5, power: -10, time: 10, sight: 7 },
  turret: { name: 'Gun post', cost: 500, hp: 500, radius: 1, power: -15, time: 6, sight: 9, range: 6, dps: 16 },
} as const satisfies Record<string, BuildingSpec>;
export type BuildingKind = keyof typeof BUILDINGS;

export interface UnitSpec { name: string; cost: number; hp: number; radius: number; speed: number; time: number; sight: number; range?: number; dps?: number; from?: BuildingKind }
export const UNITS = {
  vehicle: { name: 'Command vehicle', cost: 0, hp: 600, radius: 1.2, speed: 4.5, time: 0, sight: 9 },
  harvester: { name: 'Hauler', cost: 900, hp: 320, radius: 0.9, speed: 2.8, time: 12, sight: 6, from: 'refinery' },
  trooper: { name: 'Trooper', cost: 150, hp: 100, radius: 0.4, speed: 3, time: 5, sight: 8, range: 4, dps: 10, from: 'barracks' },
  heavy: { name: 'Heavy', cost: 450, hp: 320, radius: 0.6, speed: 2.2, time: 11, sight: 8, range: 5, dps: 22, from: 'barracks' },
} as const satisfies Record<string, UnitSpec>;
export type UnitKind = keyof typeof UNITS;

/** Each faction plays differently: Bastion is tough and slow, Cinder hits hard, the Null Choir is quick and brittle. */
export const FACTION: Record<FactionId, { health: number; speed: number; damage: number }> = {
  amber: { health: 1.25, speed: 0.9, damage: 1 },
  teal: { health: 1, speed: 1, damage: 1.2 },
  violet: { health: 0.85, speed: 1.2, damage: 1.05 },
};

export const unitMaxHealth = (kind: UnitKind, faction: FactionId): number => UNITS[kind].hp * FACTION[faction].health;
