/** Battle wear: grime, scorching, chipped paint and patches, painted into a model's vertex colours. */
import { makeNoise } from '@engine/index';
import type { MeshData } from '@engine/index';

type P = [number, number, number];
const MAX_EDGE = 0.2;

export function weather(mesh: MeshData, seed = 1, amount = 1): MeshData {
  const noise = makeNoise(seed), spots = makeNoise(seed + 50);
  const positions: number[] = [], colors: number[] = [];
  const index = mesh.indices ?? Array.from({ length: mesh.positions.length / 3 }, (_, i) => i);
  const at = (i: number): P => [mesh.positions[i * 3]!, mesh.positions[i * 3 + 1]!, mesh.positions[i * 3 + 2]!];
  const length = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

  const paint = (a: P, b: P, c: P, base: P) => {
    const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3, z = (a[2] + b[2] + c[2]) / 3;
    const u = x + y * 0.63, v = z - y * 0.41;
    let [r, g, bl] = base;
    const mix = (to: P, k: number) => { r += (to[0] - r) * k; g += (to[1] - g) * k; bl += (to[2] - bl) * k; };
    // Dust and grime, heaviest near the ground.
    mix([0.36, 0.27, 0.2], Math.min(0.4, Math.max(0, 0.45 - y) * 0.65 + Math.max(0, noise(u * 1.7, v * 1.7) - 0.25) * 0.35) * amount);
    // Rust where the paint has chipped.
    if (spots(u * 4.3, v * 4.3) > 0.7) mix([0.4, 0.2, 0.09], 0.7 * amount);
    // Scorch marks.
    const burn = noise(u * 0.9 + 31, v * 0.9 + 17);
    if (burn > 0.6) mix([0.08, 0.07, 0.06], Math.min(0.7, (burn - 0.6) * 2.5) * amount);
    // Rain streaks down the walls, and uneven paint.
    const grain = 1 + (spots(x * 9 + z * 9, y * 1.2) * 0.1 + noise(u * 7, v * 7) * 0.05) * amount;
    for (const p of [a, b, c]) { positions.push(...p); colors.push(r * grain, g * grain, bl * grain); }
  };
  /** Splits the longest edge until the pieces are small enough to carry detail. */
  const split = (a: P, b: P, c: P, base: P) => {
    const ab = length(a, b), bc = length(b, c), ca = length(c, a), longest = Math.max(ab, bc, ca);
    if (longest <= MAX_EDGE) return paint(a, b, c, base);
    if (longest === ab) { const m = mid(a, b); split(a, m, c, base); split(m, b, c, base); }
    else if (longest === bc) { const m = mid(b, c); split(a, b, m, base); split(a, m, c, base); }
    else { const m = mid(c, a); split(a, b, m, base); split(m, b, c, base); }
  };
  for (let i = 0; i < index.length; i += 3) {
    const first = index[i]!;
    const base: P = mesh.colors ? [mesh.colors[first * 3]!, mesh.colors[first * 3 + 1]!, mesh.colors[first * 3 + 2]!] : [1, 1, 1];
    split(at(first), at(index[i + 1]!), at(index[i + 2]!), base);
  }
  // No normals: the renderer makes a flat one for each face.
  return { positions: new Float32Array(positions), colors: new Float32Array(colors) };
}

/**
 * The same wear for smooth models made in Blender: big faces are split so that the wear has points to sit on,
 * normals are kept (and blended along the splits), and uvs are laid for the plating picture.
 */
export interface Burn {
  /** 0 to 1: how much more scorching there is all over. */
  scorch: number;
  /** Hot places (vents, fireboxes, muzzles): soot round them and a tempered tint just beyond. */
  heat: P[];
}

/** Hot places from a glow mesh: its points, one for each small cube of space. */
export function heatOf(glow: MeshData, cell = 0.12): P[] {
  const seen = new Map<string, P>();
  for (let i = 0; i < glow.positions.length; i += 3) {
    const p: P = [glow.positions[i]!, glow.positions[i + 1]!, glow.positions[i + 2]!];
    seen.set(p.map((v) => Math.round(v / cell)).join(), p);
  }
  return [...seen.values()];
}

export function wearSmooth(mesh: MeshData, seed = 1, amount = 1, edge = 0.09, burn?: Burn): MeshData {
  const noise = makeNoise(seed), spots = makeNoise(seed + 50);
  const out = { p: [] as number[], n: [] as number[], c: [] as number[], uv: [] as number[] };
  const index = mesh.indices ?? Array.from({ length: mesh.positions.length / 3 }, (_, i) => i);
  type V = { p: P; n: P; c: P };
  const get = (i: number): V => ({
    p: [mesh.positions[i * 3]!, mesh.positions[i * 3 + 1]!, mesh.positions[i * 3 + 2]!],
    n: mesh.normals ? [mesh.normals[i * 3]!, mesh.normals[i * 3 + 1]!, mesh.normals[i * 3 + 2]!] : [0, 1, 0],
    c: mesh.colors ? [mesh.colors[i * 3]!, mesh.colors[i * 3 + 1]!, mesh.colors[i * 3 + 2]!] : [1, 1, 1],
  });
  const half = (a: V, b: V): V => {
    const n: P = [a.n[0] + b.n[0], a.n[1] + b.n[1], a.n[2] + b.n[2]], l = Math.hypot(...n) || 1;
    return { p: [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2, (a.p[2] + b.p[2]) / 2], n: [n[0] / l, n[1] / l, n[2] / l], c: a.c };
  };
  const emit = (v: V, base: P) => {
    const [x, y, z] = v.p, u = x + y * 0.63, w = z - y * 0.41;
    let [r, g, b] = base;
    const mix = (to: P, k: number) => { r += (to[0] - r) * k; g += (to[1] - g) * k; b += (to[2] - b) * k; };
    mix([0.36, 0.27, 0.2], Math.min(0.45, Math.max(0, 0.45 - y) * 0.7 + Math.max(0, noise(u * 3.4, w * 3.4) - 0.2) * 0.4) * amount);
    if (spots(u * 9, w * 9) > 0.62) mix([0.4, 0.2, 0.09], 0.75 * amount);
    if (spots(u * 13 + 7, w * 13) > 0.72) mix([0.78, 0.76, 0.72], 0.35 * amount);
    const scorch = noise(u * 1.8 + 31, w * 1.8 + 17), from = 0.5 - (burn?.scorch ?? 0) * 0.25;
    if (scorch > from) mix([0.08, 0.07, 0.06], Math.min(0.8, (scorch - from) * 2.5) * amount);
    if (burn?.heat.length) {
      let near = Infinity;
      for (const h of burn.heat) near = Math.min(near, Math.hypot(x - h[0], y - h[1], z - h[2]));
      // Ragged edges, so the soot does not make perfect circles.
      near *= 1 + noise(u * 6 + 3, w * 6) * 0.35;
      if (near < 0.42) mix([0.31, 0.28, 0.4], (1 - Math.abs(near - 0.3) / 0.12) * 0.35 * Number(near > 0.18));
      if (near < 0.3) mix([0.05, 0.04, 0.035], (1 - near / 0.3) * 0.85);
    }
    const grain = 1 + (spots(x * 18 + z * 18, y * 2.4) * 0.12 + noise(u * 14, w * 14) * 0.06) * amount;
    out.p.push(x, y, z); out.n.push(...v.n); out.c.push(r * grain, g * grain, b * grain);
    const [nx, ny, nz] = v.n.map(Math.abs) as P;
    const [s, t] = ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y];
    out.uv.push(s / 1.6, t / 1.6);
  };
  const dist = (a: V, b: V) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
  const split = (a: V, b: V, c: V, base: P) => {
    const ab = dist(a, b), bc = dist(b, c), ca = dist(c, a), longest = Math.max(ab, bc, ca);
    if (longest <= edge) { emit(a, base); emit(b, base); emit(c, base); return; }
    if (longest === ab) { const m = half(a, b); split(a, m, c, base); split(m, b, c, base); }
    else if (longest === bc) { const m = half(b, c); split(a, b, m, base); split(a, m, c, base); }
    else { const m = half(c, a); split(a, b, m, base); split(m, b, c, base); }
  };
  for (let i = 0; i < index.length; i += 3) {
    const a = get(index[i]!);
    split(a, get(index[i + 1]!), get(index[i + 2]!), a.c);
  }
  return { positions: new Float32Array(out.p), normals: new Float32Array(out.n), colors: new Float32Array(out.c), uvs: new Float32Array(out.uv) };
}
