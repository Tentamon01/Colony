/** Skirmish ground for 2 to 8 players: starts spread evenly round a ring, so no start is favoured. */
import type { Circle, Point } from '../ground.ts';
import { rng } from './rng.ts';
import { ORE_PER_FIELD } from './data.ts';
import { START_ANGLE, buildTerrain } from './terrain.ts';
import type { MapKind, Terrain } from './terrain.ts';

export interface OreField extends Point { amount: number }
export interface SkirmishMap { half: number; kind: MapKind; terrain: Terrain; rocks: Circle[]; ore: OreField[]; starts: Point[] }

const round = (n: number): number => Math.round(n * 100) / 100;

/** The nearest spot to `p` with dry ground all round it, searched in widening rings. */
function nearestDry(t: Terrain, p: Point, clear: number): Point {
  const ok = (x: number, z: number) => [[0, 0], [clear, 0], [-clear, 0], [0, clear], [0, -clear], [clear, clear], [-clear, -clear], [clear, -clear], [-clear, clear]].every(([dx, dz]) => !t.isSolid(x + dx!, z + dz!) && t.wetAt(x + dx!, z + dz!) === 0);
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
  for (let i = 0; i < players; i++) {
    const a = (i / players) * Math.PI * 2 + START_ANGLE;
    const c = Math.cos(a), s = Math.sin(a);
    starts.push(nearestDry(terrain, { x: round(c * ring), z: round(s * ring) }, 4));
    // Two safe fields beside every start, turned the same way for everyone.
    for (const side of [-1, 1]) {
      const along = ring - 13, across = side * 7;
      ore.push({ ...nearestDry(terrain, { x: round(c * along - s * across), z: round(s * along + c * across) }, 2.5), amount: ORE_PER_FIELD });
    }
  }
  // Richer fields in the middle are worth fighting over.
  const contested = Math.max(4, players);
  for (let i = 0; i < contested; i++) {
    const a = (i / contested) * Math.PI * 2 + START_ANGLE;
    ore.push({ ...nearestDry(terrain, { x: round(Math.cos(a) * half * 0.3), z: round(Math.sin(a) * half * 0.3) }, 2.5), amount: ORE_PER_FIELD * 2 });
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
  return { half, kind, terrain, rocks, ore, starts };
}
