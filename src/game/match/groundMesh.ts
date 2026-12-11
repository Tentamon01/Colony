/** The picture of a skirmish map's ground: the terrain heights, coloured as grass-less dust, sand shores, dark cliffs and lake beds. */
import { heightfield, hex, makeNoise, makeRandom, mixColor, smoothstep, translate } from '@engine/index';
import type { Color, MeshData } from '@engine/index';
import type { Biome } from './biomes';
import { WATER_LEVEL } from './terrain';
import type { Terrain } from './terrain';

const shade = (c: number, k: number): Color => hex(c).map((v) => Math.min(1, v * k)) as Color;

export function groundMesh(t: Terrain, seed: number, biome: Biome): MeshData {
  const { low, high } = biome;
  const noise = makeNoise(seed), random = makeRandom(seed + 1);
  const n = t.n, W = n + 1;
  const sand = hex(biome.shore), bed = hex(biome.bed), deepBed = hex(biome.deepBed), cliff = shade(low, 0.38), ford = hex(biome.ford);
  const color = (gx: number, gz: number, h: number, slope: number): Color => {
    const x = gx - t.half, z = gz - t.half;
    let c = mixColor(hex(low), hex(high), smoothstep(-0.5, 0.6, noise(x * 0.11, z * 0.11)));
    c = mixColor(c, shade(low, 0.8), smoothstep(0.1, 0.7, noise(x * 0.27 + 40, z * 0.27)));
    // Higher ground is paler; the plateau tops and hills catch the light.
    c = mixColor(c, shade(high, 1.12), smoothstep(0.4, 2.4, h) * 0.5);
    // Sand where the land meets the water.
    c = mixColor(c, sand, 1 - smoothstep(0.05, 0.45, h - WATER_LEVEL));
    if (h < WATER_LEVEL) {
      const wet = t.wetAt(x, z);
      const depth = smoothstep(WATER_LEVEL, -1.1, h);
      c = mixColor(wet === 2 ? ford : bed, deepBed, wet === 2 ? 0 : depth);
    }
    c = mixColor(c, cliff, smoothstep(0.05, 0.16, slope));
    const grain = 1 + noise(x * 2.3, z * 2.3) * 0.07 + (random() - 0.5) * 0.14;
    return [c[0] * grain, c[1] * grain, c[2] * grain];
  };
  const mesh = heightfield(n, n, 1, (gx, gz) => t.height[Math.round(gz) * W + Math.round(gx)]!, color);
  return translate(mesh, -t.half, 0, -t.half);
}

/** Flat water over every wet cell (and a cell of margin, so shores are covered), and nowhere else. */
export function waterSheet(t: Terrain): MeshData {
  const n = t.n, P: number[] = [], I: number[] = [];
  const wet = (i: number, j: number) => i >= 0 && j >= 0 && i < n && j < n && t.wet[j * n + i] !== 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let near = false;
    for (let dj = -1; dj <= 1 && !near; dj++) for (let di = -1; di <= 1; di++) if (wet(i + di, j + dj)) { near = true; break; }
    if (!near) continue;
    const x = i - t.half, z = j - t.half, k = P.length / 3;
    P.push(x, WATER_LEVEL, z, x + 1, WATER_LEVEL, z, x + 1, WATER_LEVEL, z + 1, x, WATER_LEVEL, z + 1);
    I.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }
  const normals = new Float32Array(P.length); for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
  return { positions: new Float32Array(P), normals, indices: new Uint32Array(I) } as MeshData;
}
