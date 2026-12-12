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

/** Where a thing moves, and so what can reach it: land, sea (deep water) or air. */
export type Domain = 'land' | 'sea' | 'air';

export interface BuildingSpec {
  name: string; cost: number; hp: number; radius: number; power: number; time: number; sight: number; range?: number; dps?: number;
  /** What its weapon can hit; land only when left out. */
  hits?: readonly Domain[];
  /** A wall piece: blocks the way, is never picked as a target on its own, and is drawn line by line. */
  wall?: boolean;
  /** Your own side and its allies walk through a gate; everyone else is stopped, and a locked gate stops all. A gate is built on a finished wall piece of the kind it names in `replaces`, and takes its place. */
  gate?: boolean;
  /** Ordinary weapons do this share of their damage to it; siege does the whole. */
  armour?: number;
  /** Built over a finished piece of this kind, which it replaces (a gate takes the place of three wall pieces). */
  replaces?: string;
  /** A finished building of this kind must stand first. */
  needs?: string;
}
export const BUILDINGS = {
  hq: { name: 'Headquarters', cost: 0, hp: 2000, radius: 2.6, power: 50, time: 0, sight: 13 },
  power: { name: 'Power plant', cost: 600, hp: 600, radius: 1.5, power: 100, time: 8, sight: 7 },
  refinery: { name: 'Refinery', cost: 1400, hp: 900, radius: 2, power: -30, time: 12, sight: 7 },
  barracks: { name: 'Barracks', cost: 800, hp: 800, radius: 1.5, power: -10, time: 10, sight: 7 },
  turret: { name: 'Gun post', cost: 500, hp: 500, radius: 1, power: -15, time: 6, sight: 9, range: 6, dps: 16 },
  tower: { name: 'Guard tower', cost: 400, hp: 450, radius: 0.8, power: -20, time: 9, sight: 15, range: 11, dps: 26, needs: 'barracks' },
  flak: { name: 'Flak tower', cost: 450, hp: 450, radius: 0.9, power: -25, time: 9, sight: 11, range: 9, dps: 30, hits: ['air'], needs: 'barracks' },
  wall: { name: 'Wall', cost: 30, hp: 700, radius: 0.71, power: 0, time: 2.5, sight: 3, wall: true, armour: 0.25 },
  motorWorks: { name: 'Motor works', cost: 1000, hp: 900, radius: 2, power: -30, time: 12, sight: 7, needs: 'refinery' },
  airfield: { name: 'Airfield', cost: 1200, hp: 1000, radius: 2.8, power: -40, time: 14, sight: 8, needs: 'motorWorks' },
  gate: { name: 'Gate', cost: 100, hp: 900, radius: 0.71, power: 0, time: 4, sight: 3, wall: true, gate: true, armour: 0.25, replaces: 'wall' },
} as const satisfies Record<string, BuildingSpec>;
export type BuildingKind = keyof typeof BUILDINGS;

export interface UnitSpec { name: string; cost: number; hp: number; radius: number; speed: number; time: number; sight: number; range?: number; dps?: number; from?: BuildingKind; move?: Domain; hits?: readonly Domain[]; /** Siege weapons do full damage to walls. */ siege?: boolean; /** Soldiers on foot: can ride in a transport. */ foot?: boolean; /** How many soldiers on foot it carries. */ cargo?: number; /** Seconds of firing it carries; when they run out it flies home to an airfield to rearm. */ ammo?: number; /** Its shells also hurt things this near the target, for half. */ splash?: number }
export const UNITS = {
  vehicle: { name: 'Command vehicle', cost: 0, hp: 600, radius: 1.2, speed: 4.5, time: 0, sight: 9 },
  harvester: { name: 'Hauler', cost: 900, hp: 320, radius: 0.9, speed: 2.8, time: 12, sight: 6, from: 'refinery' },
  trooper: { name: 'Trooper', cost: 150, hp: 100, radius: 0.4, speed: 3, time: 5, sight: 8, range: 4, dps: 10, from: 'barracks', foot: true },
  heavy: { name: 'Heavy', cost: 450, hp: 320, radius: 0.6, speed: 2.2, time: 11, sight: 8, range: 5, dps: 22, from: 'barracks', foot: true },
  tank: { name: 'Tank', cost: 700, hp: 700, radius: 0.9, speed: 3.2, time: 14, sight: 9, range: 6.5, dps: 34, from: 'motorWorks' },
  mortar: { name: 'Mortar', cost: 650, hp: 260, radius: 0.8, speed: 1.9, time: 13, sight: 8, range: 13, dps: 20, from: 'motorWorks', siege: true, splash: 2 },
  flakWagon: { name: 'Flak wagon', cost: 600, hp: 380, radius: 0.9, speed: 3, time: 12, sight: 10, range: 9, dps: 30, from: 'motorWorks', hits: ['air'] },
  mule: { name: 'Mule', cost: 500, hp: 450, radius: 1, speed: 3.4, time: 10, sight: 7, from: 'motorWorks', cargo: 6 },
  gunship: { name: 'Gunship', cost: 900, hp: 300, radius: 0.7, speed: 6.5, time: 14, sight: 11, range: 6, dps: 28, from: 'airfield', move: 'air', hits: ['land', 'air'], ammo: 10 },
  bomber: { name: 'Bomber', cost: 1100, hp: 260, radius: 0.8, speed: 5.5, time: 16, sight: 10, range: 1.5, dps: 150, from: 'airfield', move: 'air', hits: ['land'], ammo: 3, siege: true, splash: 2.5 },
  skyhook: { name: 'Skyhook', cost: 800, hp: 350, radius: 0.9, speed: 5, time: 12, sight: 8, from: 'airfield', move: 'air', cargo: 4 },
} as const satisfies Record<string, UnitSpec>;
export type UnitKind = keyof typeof UNITS;
/** An aircraft, and the seconds of firing it carries. */
export const flies = (k: UnitKind): boolean => (UNITS[k] as UnitSpec).move === 'air';
export const ammoOf = (k: UnitKind): number => (UNITS[k] as UnitSpec).ammo ?? 0;

/** Each faction plays differently: Bastion is tough and slow, Cinder hits hard, the Null Choir is quick and brittle. */
export const FACTION: Record<FactionId, { health: number; speed: number; damage: number }> = {
  amber: { health: 1.25, speed: 0.9, damage: 1 },
  teal: { health: 1, speed: 1, damage: 1.2 },
  violet: { health: 0.85, speed: 1.2, damage: 1.05 },
};

export const unitMaxHealth = (kind: UnitKind, faction: FactionId): number => UNITS[kind].hp * FACTION[faction].health;

export const isWall = (kind: BuildingKind): boolean => !!(BUILDINGS[kind] as BuildingSpec).wall;
export const isGate = (kind: BuildingKind): boolean => !!(BUILDINGS[kind] as BuildingSpec).gate;
