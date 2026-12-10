/**
 * The large maps: 30 for Survivor (five to a stage) and 12 for Faction War. Each is built from a style by a seed, so it is the same every time,
 * follows the rules of the base maps (open start, ore near and far, more than one way through) and costs nothing to store. No drawing.
 */
import type { Spot } from './layouts';

export const STYLES = ['passes', 'craters', 'mesas', 'divides', 'outcrops'] as const;
export type Style = (typeof STYLES)[number];
export interface BigMap { id: string; name: string; style: Style; seed: number; half: number; rocks: Spot[]; ore: { x: number; z: number }[]; starts: { x: number; z: number }[] }

export const SURVIVOR_HALF = 300;
export const WAR_HALF = 220;
const OPEN = 14;

function chance(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/** A line of boulders from a to b with openings in it, so that it never shuts anything off. */
function wall(out: Spot[], random: () => number, ax: number, az: number, bx: number, bz: number): void {
  const length = Math.hypot(bx - ax, bz - az);
  // An opening 10 wide in every 26, the first never at the very end.
  const offset = 6 + random() * 10;
  for (let d = 0; d <= length; d += 2.3) {
    if ((d + offset) % 26 < 10) continue;
    out.push({ x: ax + ((bx - ax) * d) / length + random() - 0.5, z: az + ((bz - az) * d) / length + random() - 0.5, r: 1.3 + random() * 0.7 });
  }
}

function heap(out: Spot[], random: () => number, x: number, z: number, r: number): void {
  out.push({ x, z, r });
  for (let i = 0; i < 4; i++) { const a = random() * 6.28; out.push({ x: x + Math.cos(a) * r * 1.2, z: z + Math.sin(a) * r * 1.2, r: r * (0.35 + random() * 0.3) }); }
}

/** Features of one style spread over a square of half-width `half`. */
function features(style: Style, random: () => number, half: number): Spot[] {
  const rocks: Spot[] = [];
  const anywhere = () => (random() - 0.5) * (half * 2 - 12);
  /** Points on a grid that is shaken, so that features are spread but not in rows. */
  const spread = (step: number, each: (x: number, z: number) => void) => {
    for (let x = -half + step / 2; x < half; x += step) for (let z = -half + step / 2; z < half; z += step) each(x + (random() - 0.5) * step * 0.4, z + (random() - 0.5) * step * 0.4);
  };
  if (style === 'passes') {
    const tilt = random() * 0.5 - 0.25;
    for (let z = -half + 18; z < half - 10; z += 28 + random() * 10) wall(rocks, random, -half, z - tilt * half, half, z + tilt * half);
  } else if (style === 'craters') {
    spread(60, (x, z) => {
      const radius = 12 + random() * 12, turn = random() * 6.28;
      // Three arcs with three ways in.
      for (let k = 0; k < 3; k++) for (let a = 0; a < 1.45; a += 2.4 / radius) {
        const at = turn + (k * 6.283) / 3 + a;
        rocks.push({ x: x + Math.cos(at) * radius, z: z + Math.sin(at) * radius, r: 1.2 + random() * 0.6 });
      }
    });
  } else if (style === 'mesas') {
    spread(44, (x, z) => {
      const w = 3 + random() * 6, d = 3 + random() * 6;
      for (let i = -w; i <= w; i += 2.8) for (let j = -d; j <= d; j += 2.8) rocks.push({ x: x + i, z: z + j, r: 2 + random() * 0.6 });
    });
  } else if (style === 'divides') {
    for (let i = 0; i < Math.round(half / 14); i++) {
      const x = anywhere(), z = anywhere(), a = random() * 3.14, l = 25 + random() * 35;
      wall(rocks, random, x - Math.cos(a) * l, z - Math.sin(a) * l, x + Math.cos(a) * l, z + Math.sin(a) * l);
    }
  } else spread(22, (x, z) => heap(rocks, random, x, z, 1.4 + random() * 1.6));
  // A few lone heaps, so that open ground is never empty.
  for (let i = 0; i < half / 4; i++) heap(rocks, random, anywhere(), anywhere(), 0.9 + random());
  return rocks;
}

/** Keeps rock inside the map and off the places that must stay open. */
function clear(rocks: Spot[], half: number, open: { x: number; z: number; r: number }[]): Spot[] {
  return rocks.filter((s) => Math.abs(s.x) < half - s.r && Math.abs(s.z) < half - s.r && open.every((o) => Math.hypot(s.x - o.x, s.z - o.z) >= o.r + s.r));
}

/** Ore in rings: one field close to a start, more of it further out. */
function oreRound(random: () => number, x: number, z: number, rings: [count: number, distance: number][]): { x: number; z: number }[] {
  return rings.flatMap(([count, distance]) => {
    const turn = random() * 6.28;
    return Array.from({ length: count }, (_, i) => ({ x: x + Math.cos(turn + (i * 6.283) / count) * distance, z: z + Math.sin(turn + (i * 6.283) / count) * distance }));
  });
}

function survivorMap(id: string, name: string, style: Style, seed: number): BigMap {
  const random = chance(seed), half = SURVIVOR_HALF;
  const ore = oreRound(random, 0, 0, [[1, 18], [4, 48], [6, 88], [8, 150], [10, 230]]);
  const rocks = clear(features(style, random, half), half, [{ x: 0, z: 0, r: OPEN }, ...ore.map((o) => ({ ...o, r: 5 }))]);
  return { id, name, style, seed, half, rocks, ore, starts: [{ x: 0, z: 0 }] };
}

/** War ground is the same turned half round, so that neither side is favoured. */
function warMap(id: string, name: string, style: Style, seed: number): BigMap {
  const random = chance(seed), half = WAR_HALF;
  const corner = half - 28;
  const starts = [{ x: -corner, z: corner }, { x: corner, z: -corner }];
  const mine = [...oreRound(random, starts[0]!.x, starts[0]!.z, [[2, 20]]), ...oreRound(random, -40 - random() * 20, -40 - random() * 20, [[1, 0]]), { x: -14, z: -8 }];
  const turn = <T extends { x: number; z: number }>(p: T): T => ({ ...p, x: -p.x, z: -p.z });
  const ore = [...mine, ...mine.map(turn)];
  const open = [...starts.map((s) => ({ ...s, r: 24 })), ...ore.map((o) => ({ ...o, r: 5 }))];
  const one = features(style, random, half).filter((s) => s.x + s.z < -2);
  const rocks = clear([...one, ...one.map(turn)], half, open);
  return { id, name, style, seed, half, rocks, ore, starts };
}

const SURVIVOR_NAMES = [
  ['Drop Furrow', 'Pinhole Basin', 'Red Tables', 'Split Mile', 'Rubble Walk'],
  ['Ash Corridors', 'Cold Furnace', 'Slag Terraces', 'The Long Fault', 'Clinker Field'],
  ['Sulphur Gates', 'Bowl of Echoes', 'Gold Shelves', 'Survey Line', 'Stake Country'],
  ['Glacier Lanes', 'Frozen Wells', 'Hull Tables', 'The Crevasse', 'Drift Stones'],
  ['Root Channels', 'Spore Hollows', 'Moss Altars', 'The Green Seam', 'Seed Garden'],
  ['Antenna Rows', 'Dead Orbits', 'Plinth City', 'The Last Cable', 'Static Field'],
];
const WAR_NAMES = ['Charter Gap', 'Twin Furnaces', 'Salt Bastions', 'Border Cut', 'Broken Truce', 'Iron Steps', 'Mirror Basin', 'Long Siege', 'Crossfire Flats', 'Signal Ridge', 'Two Anchors', 'Final Claim'];

let survivor: BigMap[][] | null = null;
/** The five maps of a stage (1 to 6). */
export function stageMaps(stage: number): BigMap[] {
  survivor ??= SURVIVOR_NAMES.map((names, s) => names.map((name, i) => survivorMap(`s${s + 1}-${i + 1}`, name, STYLES[i]!, 101 + s * 17 + i)));
  return survivor[stage - 1]!;
}

export const warMaps = (): BigMap[] => WAR_NAMES.map((name, i) => warMap(`w${i + 1}`, name, STYLES[i % STYLES.length]!, 900 + i * 13));
