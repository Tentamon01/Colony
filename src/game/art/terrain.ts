import { heightfield, hex, makeNoise, makeRandom, merge, mixColor, smoothstep, sphere, translate, scaleMesh, cylinder, rotateY } from '@engine/index';
import type { Color, MeshData } from '@engine/index';

export interface Shades { seed: number; low: number; high: number }

/** A colour made darker (below 1) or lighter. */
const shade = (c: number, k: number): Color => hex(c).map((v) => Math.min(1, v * k)) as Color;

const CELL = 0.4;

/** Ground a faction has worked round its base: Cinder ash, Choir glass. Blends out to the map at its ragged edge. */
export interface Stain { x: number; z: number; r: number; kind: 'ash' | 'glass' }
const STAIN = {
  ash: { main: 0x37302d, dark: 0x1d1817, vein: 0x6a3420, light: 0x6d6560 },
  glass: { main: 0x4a4560, dark: 0x25213a, vein: 0x9a8fc4, light: 0x7d7896 },
} as const;
const BORDER = 20;

/** The ground: dust of several shades, craters, and ridges beyond the edge of the map. The playable part stays nearly flat. */
export function terrain(half: number, shades: Shades, cell = CELL, stains: Stain[] = []): MeshData {
  const noise = makeNoise(shades.seed);
  const random = makeRandom(shades.seed + 1);
  const craters = Array.from({ length: Math.round(26 * Math.max(1, (half / 40) ** 2)) }, () => ({ x: (random() - 0.5) * half * 2, z: (random() - 0.5) * half * 2, r: 0.8 + random() * 2.4 }));
  const size = (half + BORDER) * 2;
  const cells = Math.round(size / cell);
  const at = (v: number) => v - half - BORDER;
  /** -1 in the bowl of a crater, +1 on its rim. */
  const crater = (x: number, z: number) => {
    let v = 0;
    for (const c of craters) {
      const d = (Math.hypot(x - c.x, z - c.z) / c.r) * (1 + noise(x * 1.1, z * 1.1) * 0.22);
      if (d < 1.4) v += d < 0.85 ? -(1 - (d / 0.85) ** 2) : Math.max(0, 1 - Math.abs(d - 1.1) / 0.3);
    }
    return v;
  };
  const height = (gx: number, gz: number) => {
    const x = at(gx), z = at(gz);
    const outside = Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - half);
    const ridge = smoothstep(0, 5, outside) * (1.5 + Math.abs(noise(x * 0.14, z * 0.14)) * 6);
    return noise(x * 0.35, z * 0.35) * 0.07 + crater(x, z) * 0.12 - 0.08 + ridge;
  };
  const color = (gx: number, gz: number, h: number, slope: number): Color => {
    const x = at(gx), z = at(gz);
    let c = mixColor(hex(shades.low), hex(shades.high), smoothstep(-0.5, 0.6, noise(x * 0.11, z * 0.11)));
    c = mixColor(c, shade(shades.low, 0.77), smoothstep(0.1, 0.7, noise(x * 0.27 + 40, z * 0.27)));
    const k = crater(x, z);
    c = mixColor(c, k < 0 ? shade(shades.low, 0.56) : shade(shades.high, 1.13), Math.min(1, Math.abs(k)) * 0.65);
    c = mixColor(c, shade(shades.low, 0.62), Math.max(smoothstep(0.04, 0.3, slope), smoothstep(1.5, 5, h) * 0.5));
    for (const st of stains) {
      const t = STAIN[st.kind], d = Math.hypot(x - st.x, z - st.z) / st.r + noise(x * 0.6 + 9, z * 0.6) * 0.25 + noise(x * 2.1, z * 2.1) * 0.08;
      if (d > 1.1) continue;
      let k = mixColor(hex(t.main), hex(t.dark), smoothstep(-0.3, 0.5, noise(x * 0.9 + 3, z * 0.9 - 5)));
      k = mixColor(k, hex(t.light), smoothstep(0.35, 0.8, noise(x * 1.7 - 11, z * 1.7 + 4)) * 0.6);
      // Thin veins: where a ridged noise is close to zero.
      k = mixColor(k, hex(t.vein), (1 - smoothstep(0, 0.06, Math.abs(noise(x * 0.75 + 21, z * 0.75 - 13)))) * 0.85 * (1 - smoothstep(0.6, 1, d)));
      c = mixColor(c, k, 1 - smoothstep(0.7, 1.1, d));
    }
    const grain = 1 + noise(x * 2.3, z * 2.3) * 0.09 + (random() - 0.5) * 0.18;
    return [c[0] * grain, c[1] * grain, c[2] * grain];
  };
  return translate(heightfield(cells, cells, size / cells, (x, z) => height(x, z), color), -half - BORDER, 0, -half - BORDER);
}

/** A lumpy stone about `r` across, standing on the ground. Every seed gives another shape. */
export function rock(r: number, seed: number, shades: Shades): MeshData {
  const noise = makeNoise(seed);
  const random = makeRandom(seed);
  /** -1 to 1, the same for the same point. */
  const jag = (x: number, y: number, z: number) => {
    const v = Math.sin(Math.round(x * 50) * 12.9898 + Math.round(y * 50) * 78.233 + Math.round(z * 50) * 37.719 + seed) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  };
  const lump = (m: MeshData, radius: number, color: number): MeshData => {
    const p = new Float32Array(m.positions), colors = new Float32Array(p.length);
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i]!, y = p[i + 1]!, z = p[i + 2]!;
      // From the position, so that points shared along a seam move together.
      const k = 1 + noise((x + y * 0.7) * (2.2 / radius), (z - y * 0.4) * (2.2 / radius)) * 0.5 + jag(x / radius, y / radius, z / radius) * 0.24;
      p[i] = x * k; p[i + 1] = y * k * 0.8; p[i + 2] = z * k;
      const c = mixColor(shade(shades.low, color), hex(shades.high), smoothstep(0.1, 0.9, y / radius) * 0.55);
      colors.set(c, i);
    }
    // No normals: they are worked out again from the new shape.
    return { positions: p, colors, indices: m.indices! };
  };
  const flat = (m: MeshData): MeshData => ({ ...m, normals: new Float32Array(m.positions.length).map((_, i) => (i % 3 === 1 ? 1 : 0)) });
  const parts = [flat(translate(lump(sphere(r * 0.7, 10, 7), r * 0.7, 0.66), 0, r * 0.3, 0))];
  for (let i = 0; i < 5; i++) {
    const a = random() * Math.PI * 2, s = r * (0.14 + random() * 0.22);
    parts.push(flat(translate(lump(sphere(s, 7, 5), s, 0.77), Math.cos(a) * r * 0.75, s * 0.4, Math.sin(a) * r * 0.75)));
  }
  return merge(parts);
}

/** Small stones scattered over the whole map, as one mesh. They do not block the way. */
export function pebbles(half: number, shades: Shades, count = 900): MeshData {
  const random = makeRandom(31);
  const stone = sphere(1, 5, 3, shade(shades.low, 0.82));
  return merge(Array.from({ length: count }, () => {
    const s = 0.04 + random() ** 3 * 0.16;
    return translate(rotateY(scaleMesh(stone, s, s * 0.6, s), random() * 6), (random() - 0.5) * half * 2, 0, (random() - 0.5) * half * 2);
  }));
}

/** A cluster of crystals. */
export function crystals(seed: number): MeshData {
  const random = makeRandom(seed);
  return merge(Array.from({ length: 7 }, (_, i) => {
    const h = 0.25 + random() * (i ? 0.5 : 1), r = 0.06 + random() * 0.1, a = random() * Math.PI * 2, d = i ? 0.15 + random() * 0.4 : 0;
    const color = hex(i % 2 ? 0x56d6c9 : 0x9af0e0);
    const shard = merge([cylinder(r * 0.7, r, h * 0.7, 5, color), translate(cylinder(r, 0, h * 0.3, 5, color), 0, h * 0.7, 0)]);
    return translate(shard, Math.cos(a) * d, 0, Math.sin(a) * d);
  }));
}

/** Cooling slag on Cinder ground: jagged glowing cracks lying flat, as `glow`, with dark crust either side as `body`. */
export function slagCracks(x: number, z: number, r: number, seed: number): { body: MeshData; glow: MeshData } {
  const random = makeRandom(seed);
  const body: MeshData[] = [], glow: MeshData[] = [];
  const line = (ax: number, az: number, a: number, length: number, w: number, depth: number) => {
    let px = ax, pz = az;
    for (let i = 0; i < length; i++) {
      a += (random() - 0.5) * 1.1;
      const step = 0.25 + random() * 0.2, nx = px + Math.cos(a) * step, nz = pz + Math.sin(a) * step;
      const mx = (px + nx) / 2, mz = (pz + nz) / 2, yaw = -Math.atan2(nz - pz, nx - px);
      body.push(translate(rotateY(scaleMesh(cylinder(0.5, 0.5, 1, 4, hex(0x15100e)), step * 1.15, 0.02, w * 2.6), yaw), mx, 0.01, mz));
      glow.push(translate(rotateY(scaleMesh(cylinder(0.5, 0.5, 1, 4, hex(i % 3 ? 0xff6a1a : 0xffb040)), step * 1.1, 0.02, w), yaw), mx, 0.025, mz));
      if (depth < 2 && random() < 0.25) line(nx, nz, a + (random() < 0.5 ? 1 : -1), Math.floor(length / 2), w * 0.6, depth + 1);
      px = nx; pz = nz;
    }
  };
  for (let i = 0; i < 7; i++) {
    const a = random() * Math.PI * 2, d = r * (0.55 + random() * 0.35);
    line(x + Math.cos(a) * d, z + Math.sin(a) * d, a + (random() - 0.5), 5 + Math.floor(random() * 5), 0.06 + random() * 0.04, 0);
  }
  return { body: merge(body), glow: merge(glow) };
}
