/**
 * The shape of a skirmish map: heights, water, fords and cliffs, on a grid of 1-unit cells. Every kind of map is drawn
 * the same way for each of its N starts (turned and mirrored round the middle), so no start is favoured whatever the
 * number of players. No engine code here: the match runs without a screen.
 */
import type { Point } from '../ground.ts';
import { rng } from './rng.ts';

export type MapKind = 'open' | 'moat' | 'lakes' | 'plateaus' | 'spokes' | 'hills' | 'islands' | 'canyons';
export const MAP_KINDS: { id: MapKind; name: string; about: string }[] = [
  { id: 'open', name: 'Open Ground', about: 'Flat and rocky: fight where you like.' },
  { id: 'moat', name: 'Ringwater', about: 'A river rings the middle, crossed only at fords between the starts.' },
  { id: 'lakes', name: 'Heartlake', about: 'A great lake in the middle and a pond between each pair of starts.' },
  { id: 'plateaus', name: 'Highsteps', about: 'Every start on a plateau with one ramp down. Cliffs everywhere else.' },
  { id: 'spokes', name: 'Forked Waters', about: 'Rivers run from a central lake between the starts, with fords on the way.' },
  { id: 'hills', name: 'Rolling Rise', about: 'Open land of hills and hollows.' },
  { id: 'islands', name: 'Far Shores', about: 'Each start on its own island, joined to the centre by a shallow causeway.' },
  { id: 'canyons', name: 'Canyon Web', about: 'Sheer mesas leave only narrow canyons: lanes to every start, joined by a ring road.' },
];

export const WATER_LEVEL = -0.3;

export class Terrain {
  readonly n: number;
  /** Height at each cell corner, (n + 1) squared. */
  readonly height: Float32Array;
  /** 1 where nothing can walk or build: deep water, cliffs. */
  readonly solid: Uint8Array;
  /** 0 dry land, 1 deep water, 2 ford (shallow water, walkable). */
  readonly wet: Uint8Array;

  constructor(readonly half: number) {
    this.n = half * 2;
    this.height = new Float32Array((this.n + 1) * (this.n + 1));
    this.solid = new Uint8Array(this.n * this.n);
    this.wet = new Uint8Array(this.n * this.n);
  }

  private cell(v: number): number { return Math.max(0, Math.min(this.n - 1, Math.floor(v + this.half))); }
  isSolid(x: number, z: number): boolean { return this.solid[this.cell(z) * this.n + this.cell(x)] === 1; }
  wetAt(x: number, z: number): number { return this.wet[this.cell(z) * this.n + this.cell(x)]!; }

  /** The ground height here, smooth between corners. */
  heightAt(x: number, z: number): number {
    const fx = Math.max(0, Math.min(this.n - 0.001, x + this.half)), fz = Math.max(0, Math.min(this.n - 0.001, z + this.half));
    const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, W = this.n + 1;
    const h = (a: number, b: number) => this.height[b * W + a]!;
    return (h(i, j) * (1 - tx) + h(i + 1, j) * tx) * (1 - tz) + (h(i, j + 1) * (1 - tx) + h(i + 1, j + 1) * tx) * tz;
  }
  /** Where a unit stands: the ground, but not under the water. */
  standAt(x: number, z: number): number { return Math.max(this.heightAt(x, z), WATER_LEVEL + 0.05); }
}

const smoothstep = (a: number, b: number, v: number): number => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Value noise from a seed, smooth, in -1 to 1. */
function noise(seed: number): (x: number, z: number) => number {
  const lattice = (i: number, j: number) => { const r = rng((i * 73856093) ^ (j * 19349663) ^ seed)(); return r * 2 - 1; };
  const fade = (t: number) => t * t * (3 - 2 * t);
  return (x, z) => {
    const i = Math.floor(x), j = Math.floor(z), tx = fade(x - i), tz = fade(z - j);
    const a = lattice(i, j), b = lattice(i + 1, j), c = lattice(i, j + 1), d = lattice(i + 1, j + 1);
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  };
}

/** The angle of the first start; the others follow round the middle. */
export const START_ANGLE = Math.PI / 4;
const TAU = Math.PI * 2;

/** `players` starts round a ring: where each one stands, from the middle. */
export const startRing = (half: number): number => half - 28;

export function buildTerrain(kind: MapKind, seed: number, half: number, players: number): Terrain {
  const t = new Terrain(half);
  const n = t.n, W = n + 1, s = TAU / players;
  const noiseA = noise(seed * 31 + 7), noiseB = noise(seed * 17 + 3);
  const level = new Uint8Array(n * n), ramp = new Uint8Array(n * n);
  const target = new Float32Array(W * W);

  /** Position relative to the nearest start axis: `r` from the middle, `gap` the distance along the ground to the line between two starts, `axis` to the line through a start. */
  const fold = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    let rel = (Math.atan2(z, x) - START_ANGLE) % s; if (rel < 0) rel += s;
    const phi = Math.min(rel, s - rel);
    return { r, axis: r * phi, gap: r * (s / 2 - phi) };
  };

  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i - half + 0.5, z = j - half + 0.5, c = j * n + i;
    const { r, axis, gap } = fold(x, z);
    let wet = 0, lvl = 0, ramped = 0;
    if (kind === 'moat') {
      const R1 = 0.42 * half;
      if (Math.abs(r - R1 + noiseB(x * 0.06, z * 0.06) * 3) < 3.5) wet = gap < 4.5 ? 2 : 1;
    } else if (kind === 'lakes') {
      const rough = noiseA(x * 0.12, z * 0.12) * 2.2;
      if (r < 0.19 * half + rough) wet = 1;
      else if (Math.hypot(r - 0.58 * half, gap) < 5.5 + rough * 0.5) wet = 1;
    } else if (kind === 'plateaus') {
      if (r > 0.5 * half && axis < 0.62 * (r * s / 2) + 4) lvl = 1;
      if (lvl && r < 0.64 * half && axis < 4.5) { ramped = 1; }
    } else if (kind === 'islands') {
      const phi = r > 0 ? axis / r : 0, along = r * Math.cos(phi), across = r * Math.sin(phi);
      const rough = noiseA(x * 0.1, z * 0.1) * 3, ring = startRing(half);
      const land = Math.hypot(along - ring, across) < 0.26 * half + rough || r < 0.24 * half + rough;
      wet = land ? 0 : axis < 3.2 && r > 0.2 * half && r < ring ? 2 : 1;
    } else if (kind === 'canyons') {
      const phi = r > 0 ? axis / r : 0, along = r * Math.cos(phi), across = r * Math.sin(phi);
      const open = axis < 4.5 || r < 0.2 * half || Math.abs(r - 0.52 * half) < 3.5 || Math.hypot(along - startRing(half), across) < 0.2 * half;
      lvl = open ? 0 : 1;
    } else if (kind === 'spokes') {
      const bend = noiseA(x * 0.09, z * 0.09) * 1.6;
      if (r < 0.13 * half + bend) wet = 1;
      else if (gap + noiseB(x * 0.07 + 9, z * 0.07) * 3.2 < 2.6 + Math.abs(bend) * 0.4) {
        // A ford every so often down each river.
        const ford = [0.42, 0.74].some((f) => Math.abs(r - f * half) < 3.2);
        wet = ford ? 2 : 1;
      }
    }
    t.wet[c] = wet; level[c] = lvl; ramp[c] = ramped;
  }

  // Cliffs: where the plateau meets low ground, except on its ramp.
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i;
    if (t.wet[c] === 1) t.solid[c] = 1;
    if (kind === 'canyons' && level[c]) t.solid[c] = 1;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const a = i + dx, b = j + dz;
      if (a < 0 || b < 0 || a >= n || b >= n) continue;
      const d = b * n + a;
      if (level[c] !== level[d] && !ramp[c] && !ramp[d]) { t.solid[c] = 1; t.solid[d] = 1; }
    }
  }
  // Keep every ramp open.
  for (let c = 0; c < n * n; c++) if (ramp[c]) t.solid[c] = 0;

  // Heights at cell corners.
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = i - half, z = j - half;
    const cellAt = (di: number, dj: number) => { const a = Math.min(n - 1, Math.max(0, i + di)), b = Math.min(n - 1, Math.max(0, j + dj)); return b * n + a; };
    let wet = 0, lvl = 0;
    for (const [di, dj] of [[-1, -1], [0, -1], [-1, 0], [0, 0]] as const) { const c = cellAt(di, dj); wet = Math.max(wet, t.wet[c]!); lvl = Math.max(lvl, level[c]!); }
    const { r, axis, gap } = fold(x, z);
    let h = noiseB(x * 0.2, z * 0.2) * 0.1 + noiseA(x * 0.05, z * 0.05) * 0.15;
    if (lvl) {
      // On the ramp the plateau rises gently; elsewhere it stands at full height.
      const w = 1 - smoothstep(4, 7, axis);
      const up = smoothstep(0.5 * half, 0.64 * half, r);
      h += 3.0 * (kind === 'plateaus' ? w * up + (1 - w) : 1);
    }
    if (wet === 1) h = -1.1; else if (wet === 2) h = -0.45;
    if (kind === 'moat') h += 1.1 * Math.exp(-((r / (0.2 * half)) ** 2)) * (wet ? 0 : 1);
    if (kind === 'hills') {
      h += 2.0 * Math.exp(-(((r - 0.5 * half) / (0.1 * half)) ** 2 + (gap / (0.14 * half)) ** 2));
      h += 1.6 * Math.exp(-(((r - 0.8 * half) / (0.08 * half)) ** 2 + (gap / (0.1 * half)) ** 2));
      h += 0.9 * Math.exp(-((r / (0.16 * half)) ** 2));
      h += noiseA(x * 0.07, z * 0.07) * 0.5;
    }
    target[j * W + i] = h;
  }
  // Soften it, so shores and ramps slope instead of stepping; cliffs stay steep because they are blocked anyway.
  let from = target;
  for (let pass = 0; pass < 2; pass++) {
    const to = new Float32Array(from.length);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      let sum = 0, count = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a > n || b > n) continue;
        sum += from[b * W + a]!; count++;
      }
      to[j * W + i] = sum / count;
    }
    from = to;
  }
  t.height.set(from);
  return t;
}

/** Whether a start can stand here: dry, flat enough, away from the edge. */
export const dry = (t: Terrain, p: Point, r: number): boolean =>
  !t.isSolid(p.x, p.z) && !t.isSolid(p.x + r, p.z) && !t.isSolid(p.x - r, p.z) && !t.isSolid(p.x, p.z + r) && !t.isSolid(p.x, p.z - r);
