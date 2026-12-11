/** Skirmish ground for 2 to 8 players: starts spread evenly round a ring, so no start is favoured. */
import type { Circle, Point } from '../ground.ts';
import { rng } from './rng.ts';
import { ORE_PER_FIELD } from './data.ts';

export interface OreField extends Point { amount: number }
export interface SkirmishMap { half: number; rocks: Circle[]; ore: OreField[]; starts: Point[] }

const round = (n: number): number => Math.round(n * 100) / 100;

export function skirmishMap(seed: number, players: number): SkirmishMap {
  const random = rng(seed * 7919 + players);
  const half = players <= 2 ? 80 : players <= 4 ? 110 : 140;
  const ring = half - 28;
  const starts: Point[] = [];
  const ore: OreField[] = [];
  for (let i = 0; i < players; i++) {
    const a = (i / players) * Math.PI * 2 + Math.PI / 4;
    const c = Math.cos(a), s = Math.sin(a);
    starts.push({ x: round(c * ring), z: round(s * ring) });
    // Two safe fields beside every start, turned the same way for everyone.
    for (const side of [-1, 1]) {
      const along = ring - 13, across = side * 7;
      ore.push({ x: round(c * along - s * across), z: round(s * along + c * across), amount: ORE_PER_FIELD });
    }
  }
  // Richer fields in the middle are worth fighting over.
  const contested = Math.max(4, players);
  for (let i = 0; i < contested; i++) {
    const a = (i / contested) * Math.PI * 2;
    ore.push({ x: round(Math.cos(a) * half * 0.3), z: round(Math.sin(a) * half * 0.3), amount: ORE_PER_FIELD * 2 });
  }
  const keep = [...starts.map((p) => ({ ...p, r: 14 })), ...ore.map((o) => ({ x: o.x, z: o.z, r: 5 }))];
  const rocks: Circle[] = [];
  const count = Math.round(half * 1.3);
  for (let tries = 0; rocks.length < count && tries < count * 8; tries++) {
    const r = 1 + random() * 1.6;
    const x = round((random() * 2 - 1) * (half - 3)), z = round((random() * 2 - 1) * (half - 3));
    if (keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + r)) continue;
    rocks.push({ x, z, r: round(r) });
  }
  return { half, rocks, ore, starts };
}
