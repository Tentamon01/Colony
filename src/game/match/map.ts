/** Skirmish ground for 2 to 8 players: starts spread evenly round a ring, so no start is favoured. */
import type { Circle, Point } from '../ground.ts';
import { rng } from './rng.ts';
import { ORE_PER_FIELD } from './data.ts';
import { START_ANGLE, buildTerrain, noise } from './terrain.ts';
import type { MapKind, Terrain } from './terrain.ts';

export interface OreField extends Point { amount: number }
/** Low growth that is only looked at: bushes, tussocks, flowers. Nothing collides with it. */
export interface Scrub extends Point { s: number }
export interface SkirmishMap {
  half: number; kind: MapKind; terrain: Terrain; rocks: Circle[]; ore: OreField[]; starts: Point[];
  /** Trunks: they stop vehicles and big troops, and let small troops pick through when they stand well apart. */
  trees: Circle[]; scrub: Scrub[];
}

/** How wooded each kind of map is: the noise level above which a patch is forest (lower is more woods), and the chance of a lone tree elsewhere. */
const WOODS: Record<MapKind, { patch: number; lone: number }> = {
  open: { patch: 0.32, lone: 0.025 }, moat: { patch: 0.22, lone: 0.03 }, lakes: { patch: 0.22, lone: 0.03 }, plateaus: { patch: 0.2, lone: 0.03 },
  spokes: { patch: 0.2, lone: 0.03 }, hills: { patch: 0.1, lone: 0.04 }, islands: { patch: 0.25, lone: 0.03 }, canyons: { patch: 0.3, lone: 0.02 }, ridges: { patch: 0.0, lone: 0.05 },
};

const round = (n: number): number => Math.round(n * 100) / 100;

/** The nearest spot to `p` with dry ground all round it, searched in widening rings. */
function nearestDry(t: Terrain, p: Point, clear: number, reach?: Uint8Array): Point {
  const ok = (x: number, z: number) => (!reach || reach[Math.floor(z + t.half) * t.n + Math.floor(x + t.half)] === 1) && [[0, 0], [clear, 0], [-clear, 0], [0, clear], [0, -clear], [clear, clear], [-clear, -clear], [clear, -clear], [-clear, clear]].every(([dx, dz]) => !t.isSolid(x + dx!, z + dz!) && t.wetAt(x + dx!, z + dz!) === 0);
  if (ok(p.x, p.z)) return p;
  for (let d = 1; d < 40; d++) for (let a = 0; a < 16 + d * 4; a++) {
    const ang = (a / (16 + d * 4)) * Math.PI * 2, x = round(p.x + Math.cos(ang) * d), z = round(p.z + Math.sin(ang) * d);
    if (Math.abs(x) < t.half - 3 && Math.abs(z) < t.half - 3 && ok(x, z)) return { x, z };
  }
  return p;
}

export type MapSize = 'compact' | 'standard' | 'large' | 'vast';
export const MAP_SIZES: { id: MapSize; name: string; half: number }[] = [
  { id: 'compact', name: 'Compact', half: 70 }, { id: 'standard', name: 'Standard', half: 100 },
  { id: 'large', name: 'Large', half: 140 }, { id: 'vast', name: 'Vast', half: 190 },
];
/** Half the width: the size asked for, but never so small that the starts crowd. */
export const halfFor = (players: number, size?: MapSize): number =>
  size ? Math.max(MAP_SIZES.find((s) => s.id === size)!.half, 52 + players * 11) : players <= 2 ? 80 : players <= 4 ? 110 : 140;

export function skirmishMap(seed: number, players: number, kind: MapKind = 'open', size?: MapSize): SkirmishMap {
  const random = rng(seed * 7919 + players);
  const half = halfFor(players, size);
  const ring = half - 28;
  const terrain = buildTerrain(kind, seed, half, players);
  const starts: Point[] = [];
  const ore: OreField[] = [];
  /** Cells reachable on foot from the first start, so no start or ore field is put on a cut-off plateau or island. */
  let reach: Uint8Array | undefined;
  const floodFrom = (p: Point) => {
    const n = terrain.n, seen = new Uint8Array(n * n), stack = [Math.floor(p.z + terrain.half) * n + Math.floor(p.x + terrain.half)];
    seen[stack[0]!] = 1;
    while (stack.length) {
      const c = stack.pop()!, i = c % n, j = (c - i) / n;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= n || b >= n || seen[b * n + a] || terrain.solid[b * n + a]) continue;
        seen[b * n + a] = 1; stack.push(b * n + a);
      }
    }
    return seen;
  };
  for (let i = 0; i < players; i++) {
    const a = (i / players) * Math.PI * 2 + START_ANGLE;
    const c = Math.cos(a), s = Math.sin(a);
    starts.push(nearestDry(terrain, { x: round(c * ring), z: round(s * ring) }, 4, reach));
    if (i === 0) reach = floodFrom(starts[0]!);
    // Two safe fields beside every start, turned the same way for everyone.
    for (const side of [-1, 1]) {
      const along = ring - 13, across = side * 7;
      ore.push({ ...nearestDry(terrain, { x: round(c * along - s * across), z: round(s * along + c * across) }, 2.5, reach), amount: ORE_PER_FIELD });
    }
  }
  // Richer fields in the middle are worth fighting over.
  const contested = Math.max(4, players);
  for (let i = 0; i < contested; i++) {
    const a = (i / contested) * Math.PI * 2 + START_ANGLE;
    ore.push({ ...nearestDry(terrain, { x: round(Math.cos(a) * half * 0.3), z: round(Math.sin(a) * half * 0.3) }, 2.5, reach), amount: ORE_PER_FIELD * 2 });
  }
  const keep = [...starts.map((p) => ({ ...p, r: 14 })), ...ore.map((o) => ({ x: o.x, z: o.z, r: 5 }))];
  const rocks: Circle[] = [];
  let land = 0; for (let c = 0; c < terrain.n * terrain.n; c++) if (!terrain.wet[c] && !terrain.solid[c]) land++;
  const count = Math.round(half * 1.3 * Math.max(0.3, land / (terrain.n * terrain.n)));
  for (let tries = 0; rocks.length < count && tries < count * 8; tries++) {
    const r = 1 + random() * 1.6;
    const x = round((random() * 2 - 1) * (half - 3)), z = round((random() * 2 - 1) * (half - 3));
    // Rocks only where there is room all round, so they never choke a causeway, ford or canyon.
    const room = r + 3.2;
    if ([[0, 0], [room, 0], [-room, 0], [0, room], [0, -room], [room, room], [-room, -room], [room, -room], [-room, room]].some(([dx, dz]) => terrain.isSolid(x + dx!, z + dz!) || terrain.wetAt(x + dx!, z + dz!) !== 0)) continue;
    if (keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + r)) continue;
    rocks.push({ x, z, r: round(r) });
  }
  // Woods: patches of trees on open, level ground, never on the roads, round the starts and ore, or across the middle.
  const trees: Circle[] = [], scrub: Scrub[] = [];
  const forest = noise(seed * 23 + 9), woods = WOODS[kind];
  const step = 1.9, solidNear = (x: number, z: number, d: number) => [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]].some(([dx, dz]) => terrain.isSolid(x + dx!, z + dz!) || terrain.wetAt(x + dx!, z + dz!) !== 0);
  for (let gz = -half + 2; gz < half - 2; gz += step) for (let gx = -half + 2; gx < half - 2; gx += step) {
    const x = round(gx + (random() - 0.5) * 1.1), z = round(gz + (random() - 0.5) * 1.1);
    const f = forest(x * 0.05 + 11, z * 0.05);
    if (f > woods.patch ? random() > 0.93 : random() > woods.lone) continue;
    if (terrain.openAt(x, z) > 0.45 || solidNear(x, z, 1.8) || terrain.slopeAt(x, z) > 0.7) continue;
    const r = 0.45 + random() * 0.2;
    if (keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + r) || rocks.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + r + 0.6)) continue;
    trees.push({ x, z, r: round(r) });
  }
  const treeCells = new Set(trees.map((t) => `${Math.floor(t.x)}:${Math.floor(t.z)}`));
  for (let tries = 0; scrub.length < Math.min(7000, half * half * 0.1) && tries < half * half; tries++) {
    const x = round((random() * 2 - 1) * (half - 2)), z = round((random() * 2 - 1) * (half - 2));
    if (terrain.wetAt(x, z) !== 0 || terrain.isSolid(x, z) || terrain.slopeAt(x, z) > 0.9) continue;
    if (treeCells.has(`${Math.floor(x)}:${Math.floor(z)}`)) continue;
    scrub.push({ x, z, s: round(0.6 + random() * 0.7) });
  }
  return { half, kind, terrain, rocks, ore, starts, trees, scrub };
}
