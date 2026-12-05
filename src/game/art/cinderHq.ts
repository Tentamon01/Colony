/**
 * The Cinder Tribunal's headquarters: a foundry hall and its judgement chamber, still pouring. Fits a circle of radius 2.6.
 * Built like the Bastion bunker: mid-tone iron that the plating and wear can show on, and many small parts.
 */
import { makeRandom, merge } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';
import { rod } from './dish';
import { tipped } from './headquarters';
import { from, newParts } from './moving';
import type { Moving } from './moving';

const HULL = 0x7f7168, PANEL = 0x655851, DARK = 0x2b2422, STEEL = 0x5b5654, RUST = 0x8a3b1c, SOOT = 0x15100e, BRASS = 0xb08436, COAL = 0x231d1c, HAZARD = 0xd49a1e;
const EMBER = 0xff6a1a, HOT = 0xffc24a, WARM = 0xffa646;

export function cinderHqModel(accent: number): { body: MeshData; glow: MeshData; moves: Moving[]; smoke: Vec3[]; lamps: Vec3[] } {
  const parts = newParts(), { p, g } = parts;
  const random = makeRandom(41);

  // Footing: two steps of iron.
  p.push(block(DARK, 4.0, 0.14, 3.2, 0, 0.07, 0), block(STEEL, 3.7, 0.12, 2.9, 0, 0.2, 0));
  for (const x of [-1.85, 1.85]) for (const z of [-1.45, 1.45]) p.push(ball(BRASS, 0.05, x, 0.27, z, 6, 4));

  // The foundry hall: a dark core faced with iron slabs, leaning buttresses between them.
  p.push(block(DARK, 2.5, 1.0, 2.0, -0.3, 0.76, -0.2));
  /** One wall slab with its window slits, vent and rivets. `side` is 'z' for the front, 'x' for the right. */
  const slab = (side: 'x' | 'z', along: number, tone: number) => {
    const at = (out: number, y: number, a = 0): [number, number, number] => (side === 'z' ? [along + a, y, out] : [out, y, along + a]);
    const put = (c: number, w: number, h: number, d: number, out: number, y: number, a = 0) => {
      const [x, yy, z] = at(out, y, a);
      return side === 'z' ? block(c, w, h, d, x, yy, z) : block(c, d, h, w, x, yy, z);
    };
    const face = side === 'z' ? 0.9 : 1.0;
    p.push(put(tone, 0.46, 0.92, 0.12, face, 0.74));
    p.push(put(SOOT, 0.34, 0.1, 0.03, face + 0.07, 0.42), put(DARK, 0.4, 0.05, 0.03, face + 0.07, 1.14));
    g.push(put(EMBER, 0.3, 0.05, 0.02, face + 0.075, 0.42));
    for (const a of [-0.11, 0.11]) {
      g.push(put(WARM, 0.13, 0.09, 0.02, face + 0.07, 1.0, a));
      p.push(put(SOOT, 0.025, 0.11, 0.03, face + 0.08, 1.0, a));
      for (const y of [0.34, 0.92]) p.push(put(BRASS, 0.04, 0.04, 0.03, face + 0.07, y, a * 1.8));
    }
  };
  for (const x of [-1.35, -0.85, 0.25, 0.72]) slab('z', x, x < 0 ? HULL : PANEL);
  for (const z of [-1.0, -0.5, 0.5]) slab('x', z, z < 0 ? PANEL : HULL);
  for (const x of [-1.6, -1.1, 0.0, 0.48, 0.98]) p.push(rod(STEEL, [x, 0.26, 1.14], [x, 1.22, 0.93], 0.1), block(DARK, 0.14, 0.08, 0.14, x, 0.3, 1.13));
  for (const z of [-1.25, -0.75, -0.25, 0.25, 0.75]) p.push(rod(STEEL, [1.3, 0.26, z], [1.06, 1.22, z], 0.1), block(DARK, 0.14, 0.08, 0.14, 1.29, 0.3, z));

  // A crack in the right wall where the heat shows through, with torn plates and spill below.
  p.push(block(SOOT, 0.06, 0.8, 0.44, 1.04, 0.72, 0.0));
  const crack: Vec3[] = [[1.08, 1.08, -0.06], [1.08, 0.88, 0.08], [1.08, 0.7, -0.07], [1.08, 0.52, 0.06], [1.08, 0.34, -0.02]];
  for (let i = 0; i + 1 < crack.length; i++) g.push(rod(i % 2 ? HOT : EMBER, crack[i]!, crack[i + 1]!, 0.05));
  for (const [z, y] of [[-0.2, 0.95], [0.22, 0.5], [0.18, 1.02]] as const) p.push(tipped(HULL, 0.2, 0.26, 0.04, 1.12, y, z, random() - 0.5, Math.PI / 2 + random() - 0.5));
  for (let i = 0; i < 12; i++) {
    const s = 0.05 + random() * 0.12;
    p.push(tipped(i % 3 ? HULL : RUST, s, s * 0.6, s * 1.3, 1.35 + random() * 0.45, 0.28, (random() - 0.5) * 0.7, random() * 2, random() * 6));
  }

  // Roof: the faction's band, plates, a railing along the two near edges.
  p.push(block(accent, 2.84, 0.06, 2.34, -0.3, 1.27, -0.2), block(PANEL, 2.76, 0.1, 2.26, -0.3, 1.35, -0.2));
  for (let i = 0; i < 7; i++) p.push(block(DARK, 0.03, 0.02, 2.2, -1.55 + i * 0.42, 1.41, -0.2));
  for (let i = 0; i <= 7; i++) p.push(block(DARK, 0.035, 0.26, 0.035, -1.62 + i * 0.37, 1.53, 0.86), block(DARK, 0.035, 0.26, 0.035, 1.0, 1.53, -1.25 + i * 0.3));
  p.push(block(STEEL, 2.66, 0.035, 0.035, -0.3, 1.66, 0.86), block(STEEL, 0.035, 0.035, 2.14, 1.0, 1.66, -0.2));
  // Roof fans in their housings.
  const fans = from(parts);
  p.push(block(STEEL, 0.3, 0.03, 0.05, -1.3, 1.58, 0.35), block(STEEL, 0.05, 0.03, 0.3, -1.3, 1.58, 0.35));
  fans('spin', [-1.3, 1.58, 0.35], 4);
  p.push(drum(DARK, 0.2, 0.2, 0.15, -1.3, 1.4, 0.35, 10), drum(SOOT, 0.16, 0.16, 0.02, -1.3, 1.55, 0.35, 10));

  // The judgement chamber: gabled, with a burning round window and the faction's banners.
  p.push(block(HULL, 1.5, 0.62, 1.2, -0.65, 1.71, -0.55), block(DARK, 1.56, 0.06, 1.26, -0.65, 2.02, -0.55));
  for (const [z, tip] of [[-0.26, 0.6], [-0.84, -0.6]] as const) p.push(tipped(RUST, 1.66, 0.06, 0.74, -0.65, 2.2, z, tip, 0));
  p.push(block(accent, 1.7, 0.06, 0.08, -0.65, 2.42, -0.55));
  for (const x of [-1.4, -0.65, 0.1]) p.push(drum(DARK, 0.04, 0, 0.3, x, 2.42, -0.55, 4));
  p.push(pipe(DARK, 0.3, 0.05, 'z', -0.65, 1.72, 0.06, 16));
  g.push(pipe(EMBER, 0.24, 0.04, 'z', -0.65, 1.72, 0.08, 16), pipe(HOT, 0.1, 0.045, 'z', -0.65, 1.72, 0.09, 10));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.push(rod(SOOT, [-0.65, 1.72, 0.11], [-0.65 + Math.cos(a) * 0.25, 1.72 + Math.sin(a) * 0.25, 0.11], 0.035)); }
  for (const x of [-1.18, -0.12]) {
    p.push(block(accent, 0.22, 0.52, 0.02, x, 1.68, 0.07), block(SOOT, 0.06, 0.52, 0.025, x, 1.68, 0.075), drum(DARK, 0.015, 0.015, 0.3, x - 0.13, 1.94, 0.07, 4));
    p.push(block(DARK, 0.3, 0.03, 0.03, x, 1.95, 0.07), ball(BRASS, 0.045, x, 1.78, 0.09, 6, 4));
    for (const dx of [-0.07, 0, 0.07]) p.push(drum(accent, 0.035, 0, 0.08, x + dx, 1.42, 0.07, 3));
  }
  for (const z of [-0.95, -0.55, -0.15]) g.push(block(WARM, 0.02, 0.1, 0.14, 0.11, 1.78, z));

  // The crucible tower: a banded drum, the pot on top full of melt, a spout pouring onto a mould on the roof.
  p.push(drum(STEEL, 0.38, 0.34, 1.0, 0.45, 1.4, -0.8, 10));
  for (const y of [1.62, 2.05]) p.push(drum(RUST, 0.4, 0.38, 0.07, 0.45, y, -0.8, 10));
  p.push(drum(DARK, 0.52, 0.52, 0.08, 0.45, 2.4, -0.8, 10), drum(PANEL, 0.3, 0.5, 0.38, 0.45, 2.48, -0.8, 12), drum(RUST, 0.53, 0.53, 0.05, 0.45, 2.84, -0.8, 12));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.push(block(DARK, 0.035, 0.22, 0.035, 0.45 + Math.cos(a) * 0.5, 2.6, -0.8 + Math.sin(a) * 0.5)); }
  g.push(drum(EMBER, 0.46, 0.46, 0.03, 0.45, 2.86, -0.8, 12), drum(HOT, 0.22, 0.22, 0.02, 0.45, 2.88, -0.8, 10));
  p.push(rod(RUST, [0.78, 2.84, -0.66], [0.97, 2.68, -0.52], 0.12), block(DARK, 0.52, 0.08, 0.42, 0.9, 1.44, -0.45));
  g.push(rod(HOT, [0.98, 2.66, -0.5], [0.95, 1.5, -0.47], 0.05), block(EMBER, 0.42, 0.03, 0.32, 0.9, 1.49, -0.45));
  for (const x of [0.33, 0.57]) p.push(block(DARK, 0.03, 1.0, 0.03, x, 1.9, -0.44));
  for (let i = 0; i < 7; i++) p.push(block(DARK, 0.26, 0.025, 0.03, 0.45, 1.48 + i * 0.13, -0.44));

  // Chimneys: banded, capped with spikes, glowing at the mouth.
  const smoke: Vec3[] = [];
  const chimney = (x: number, z: number, y: number, h: number, r: number) => {
    p.push(drum(DARK, r * 1.18, r, h, x, y, z, 10));
    for (const k of [0.3, 0.62]) p.push(drum(RUST, r * 1.25 - k * 0.04, r * 1.25 - k * 0.04, 0.07, x, y + h * k, z, 10));
    p.push(drum(STEEL, r * 1.35, r * 1.35, 0.12, x, y + h, z, 10));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.push(drum(DARK, 0.03, 0, 0.2, x + Math.cos(a) * r * 1.25, y + h + 0.12, z + Math.sin(a) * r * 1.25, 4)); }
    g.push(drum(EMBER, r * 0.9, r * 0.9, 0.03, x, y + h + 0.12, z, 10));
    smoke.push([x, y + h + 0.4, z]);
  };
  chimney(-1.3, -0.95, 1.4, 2.3, 0.2);
  chimney(-0.82, -1.05, 1.4, 1.85, 0.17);
  chimney(-1.38, -0.3, 1.4, 1.2, 0.13);
  p.push(rod(STEEL, [-1.3, 3.0, -0.95], [-0.82, 2.7, -1.05], 0.05));

  // The gate: riveted iron leaves, heat leaking between them, a striped lintel and a step.
  p.push(block(DARK, 0.86, 0.9, 0.16, -0.3, 0.71, 0.92));
  for (const x of [-0.46, -0.14]) {
    p.push(block(STEEL, 0.3, 0.74, 0.05, x, 0.63, 1.01));
    for (const y of [0.36, 0.63, 0.9]) for (const dx of [-0.1, 0.1]) p.push(ball(BRASS, 0.03, x + dx, y, 1.04, 5, 3));
    p.push(block(RUST, 0.3, 0.04, 0.06, x, 0.5, 1.02), block(RUST, 0.3, 0.04, 0.06, x, 0.78, 1.02));
  }
  g.push(block(HOT, 0.03, 0.72, 0.02, -0.3, 0.63, 1.04), block(EMBER, 0.62, 0.025, 0.02, -0.3, 0.27, 1.04));
  for (let i = 0; i < 8; i++) p.push(block(i % 2 ? SOOT : HAZARD, 0.11, 0.09, 0.05, -0.685 + i * 0.11, 1.1, 1.01));
  p.push(block(STEEL, 0.9, 0.06, 0.4, -0.3, 0.29, 1.18), block(DARK, 0.9, 0.04, 0.05, -0.3, 0.3, 1.38));

  // A ladder up the front left, and pipes with valve wheels along the right.
  for (const x of [-1.46, -1.26]) p.push(block(DARK, 0.03, 1.4, 0.03, x, 0.98, 0.99));
  for (let i = 0; i < 9; i++) p.push(block(DARK, 0.2, 0.025, 0.03, -1.36, 0.4 + i * 0.14, 0.99));
  p.push(pipe(RUST, 0.06, 2.1, 'z', 1.2, 0.56, -0.2, 8), pipe(STEEL, 0.045, 2.1, 'z', 1.2, 0.72, -0.2, 8), drum(RUST, 0.06, 0.06, 1.0, 1.2, 0.56, 0.86, 8));
  for (const z of [-0.95, -0.4, 0.45]) p.push(pipe(BRASS, 0.09, 0.025, 'x', 1.29, 0.56, z, 10), block(DARK, 0.04, 0.12, 0.12, 1.22, 0.56, z));

  // The gantry crane on the right: two legs, a beam, a trolley and the ladle on its chains.
  for (const z of [-1.0, 0.75]) {
    p.push(block(STEEL, 0.1, 1.95, 0.1, 1.78, 1.24, z), block(DARK, 0.2, 0.08, 0.2, 1.78, 0.3, z));
    p.push(rod(DARK, [1.78, 0.3, z], [1.78, 1.6, z + (z < 0 ? 0.45 : -0.45)], 0.04));
  }
  p.push(block(DARK, 0.16, 0.14, 2.0, 1.78, 2.25, -0.12), block(HAZARD, 0.17, 0.04, 2.0, 1.78, 2.17, -0.12), block(RUST, 0.26, 0.12, 0.26, 1.78, 2.12, 0.05));
  const ladle = from(parts);
  for (const dx of [-0.13, 0.13]) p.push(rod(STEEL, [1.78, 2.05, 0.05], [1.78 + dx, 1.2, 0.05], 0.025), rod(STEEL, [1.78, 2.05, 0.05], [1.78, 1.2, 0.05 + dx], 0.025));
  p.push(drum(DARK, 0.15, 0.22, 0.26, 1.78, 0.92, 0.05, 10), drum(RUST, 0.24, 0.24, 0.04, 1.78, 1.16, 0.05, 10));
  g.push(drum(EMBER, 0.19, 0.19, 0.03, 1.78, 1.18, 0.05, 10));
  ladle('bob', [1.78, 1.0, 0.05], 0.8);
  p.push(drum(SOOT, 0.42, 0.38, 0.02, 1.72, 0.26, 0.1, 9));
  g.push(drum(EMBER, 0.18, 0.15, 0.015, 1.78, 0.28, 0.18, 8), drum(HOT, 0.07, 0.07, 0.016, 1.66, 0.28, 0.0, 6));

  // Round the foot: a coal heap, stacked ingots, a cart on rails, barrels, crates, a spiked fence and caged lamps.
  for (let i = 0; i < 22; i++) {
    const a = random() * Math.PI * 2, d = Math.sqrt(random()) * 0.42, s = 0.1 + random() * 0.1;
    p.push(tipped(i % 5 ? COAL : DARK, s, s * 0.8, s, -1.62 + Math.cos(a) * d, 0.27 + (0.42 - d) * 0.55, 1.2 + Math.sin(a) * d * 0.8, random() * 3, random() * 6));
  }
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 3; i++) {
    const c = (i + layer) % 2 ? BRASS : RUST, o = (i - 1) * 0.12, y = 0.3 + layer * 0.08;
    p.push(layer % 2 ? block(c, 0.09, 0.07, 0.34, -0.95 + o, y, 1.3) : block(c, 0.34, 0.07, 0.09, -0.95, y, 1.3 + o));
  }
  for (const z of [1.3, 1.5]) p.push(block(STEEL, 1.5, 0.025, 0.03, 0.9, 0.28, z));
  for (let i = 0; i < 8; i++) p.push(block(SOOT, 0.06, 0.02, 0.34, 0.25 + i * 0.19, 0.265, 1.4));
  p.push(block(PANEL, 0.44, 0.2, 0.32, 0.6, 0.44, 1.4), block(RUST, 0.46, 0.04, 0.34, 0.6, 0.55, 1.4));
  for (const x of [0.45, 0.75]) p.push(pipe(DARK, 0.06, 0.36, 'z', x, 0.33, 1.4, 8));
  for (let i = 0; i < 6; i++) p.push(tipped(COAL, 0.1, 0.08, 0.1, 0.48 + (i % 3) * 0.12, 0.58, 1.33 + Math.floor(i / 3) * 0.14, random(), random() * 6));
  for (const [x, z, c] of [[-1.75, -1.3, RUST], [-1.5, -1.38, DARK], [-1.68, -1.05, RUST], [1.35, -1.38, DARK]] as const) {
    p.push(drum(c, 0.12, 0.12, 0.32, x, 0.26, z, 10), drum(SOOT, 0.13, 0.13, 0.03, x, 0.4, z, 10), drum(STEEL, 0.125, 0.125, 0.02, x, 0.56, z, 10));
  }
  for (const [x, z, s] of [[1.12, -1.32, 0.3], [1.2, -1.32, 0.2]] as const) p.push(block(PANEL, s, s, s, x - 0.1, 0.26 + s / 2 + (s < 0.3 ? 0.3 : 0), z, 0.3), block(RUST, s + 0.01, 0.04, s + 0.01, x - 0.1, 0.26 + s / 2 + (s < 0.3 ? 0.3 : 0), z, 0.3));
  for (let i = 0; i < 5; i++) {
    const z = -1.2 + i * 0.32;
    p.push(block(DARK, 0.04, 0.5, 0.04, -1.92, 0.5, z), drum(DARK, 0.03, 0, 0.14, -1.92, 0.75, z, 4));
  }
  p.push(block(STEEL, 0.03, 0.03, 1.32, -1.92, 0.42, -0.56), block(STEEL, 0.03, 0.03, 1.32, -1.92, 0.64, -0.56));
  for (const [x, z] of [[-1.92, 0.6], [1.95, 1.3]] as const) {
    p.push(drum(DARK, 0.035, 0.035, 1.05, x, 0.26, z, 6), block(DARK, 0.18, 0.04, 0.18, x, 1.32, z), block(DARK, 0.18, 0.04, 0.18, x, 1.5, z));
    for (const [dx, dz] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]] as const) p.push(block(DARK, 0.02, 0.18, 0.02, x + dx, 1.41, z + dz));
    g.push(block(WARM, 0.11, 0.13, 0.11, x, 1.41, z));
  }

  return { body: merge(p), glow: merge(g), moves: parts.m, smoke, lamps: [[-0.3, 0.9, 1.6], [1.75, 1.2, 0.3], [-1.75, 1.2, 0.9]] };
}
