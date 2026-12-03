import { hashString } from '../math/math';

/** Smooth value noise (0..1), seeded, in two dimensions; and fractal sums of it. The same seed gives the same land everywhere. */
export type Noise2D = (x: number, z: number, octaves?: number) => number;

export function makeNoise(seed: number | string): Noise2D {
  const s = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
  const lattice = (ix: number, iz: number): number => {
    let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(s, 2246822519)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const single = (x: number, z: number): number => {
    const ix = Math.floor(x), iz = Math.floor(z); const fx = smooth(x - ix), fz = smooth(z - iz);
    const a = lattice(ix, iz), b = lattice(ix + 1, iz), c = lattice(ix, iz + 1), d = lattice(ix + 1, iz + 1);
    return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
  };
  return (x, z, octaves = 3) => {
    let sum = 0, amp = 1, freq = 1, total = 0;
    for (let o = 0; o < octaves; o++) { sum += single(x * freq, z * freq) * amp; total += amp; amp *= 0.5; freq *= 2; }
    return sum / total;
  };
}
