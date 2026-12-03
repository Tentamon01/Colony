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
