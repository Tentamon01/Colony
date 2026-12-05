/** The headquarters: an armoured command bunker that has been shelled and patched. Fits a circle of radius 2.6. */
import { box, cylinder, hex, makeRandom, merge, rotateY, translate } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';
import { from, newParts } from './moving';
import { dishBase, radioDish } from './dish';
import type { Moving } from './moving';

const HULL = 0xa9a392, PANEL = 0x827e70, DARK = 0x2a2d33, STEEL = 0x5d6572, RUST = 0x7a4526, SOOT = 0x15120f, SAND = 0x9c8a62, CRATE = 0x6b6a3c;
const WARM = 0xffc766, COOL = 0x7fe6e0, RED = 0xff4a32;

/** Where the lamps that light the ground are. */
export const HQ_LAMPS: Vec3[] = [[0.2, 1.5, 2.55], [2.35, 1.3, 0.5], [-1.5, 1.4, 1.7]];

/** A box tipped over by `tip` (about x) and then turned by `yaw`. */
export function tipped(color: number, w: number, h: number, d: number, x: number, y: number, z: number, tip: number, yaw: number): MeshData {
  const m = box(w, h, d, hex(color));
  const c = Math.cos(tip), s = Math.sin(tip), p = new Float32Array(m.positions);
  for (let i = 0; i < p.length; i += 3) {
    const py = p[i + 1]!, pz = p[i + 2]!;
    p[i + 1] = py * c - pz * s;
    p[i + 2] = py * s + pz * c;
  }
  return translate(rotateY({ positions: p, ...(m.colors ? { colors: m.colors } : {}), ...(m.indices ? { indices: m.indices } : {}) }, yaw), x, y, z);
}

/** Eight-sided, with flat faces towards the axes. */
const octagon = (color: number, bottom: number, top: number, h: number, y: number) =>
  translate(rotateY(cylinder(bottom, top, h, 8, hex(color)), Math.PI / 8), 0, y, 0);

export function headquartersModel(accent: number): { body: MeshData; glow: MeshData; moves: Moving[]; smoke: Vec3[] } {
  const parts = newParts(), { p, g } = parts;
  const random = makeRandom(77);
  /** Places a part on the wall that faces angle `a`: `out` from the middle, `along` the wall. */
  const wall = (list: MeshData[], color: number, a: number, out: number, along: number, y: number, thick: number, h: number, w: number) =>
    list.push(block(color, thick, h, w, Math.cos(a) * out - Math.sin(a) * along, y, Math.sin(a) * out + Math.cos(a) * along, -a));

  p.push(octagon(DARK, 2.6, 2.5, 0.14, 0), octagon(STEEL, 2.2, 2.1, 0.12, 0.14), octagon(HULL, 1.9, 1.72, 0.95, 0.26), octagon(DARK, 1.86, 1.86, 0.1, 1.21), octagon(PANEL, 1.58, 1.58, 0.08, 1.31));
  // The eight walls: slabs of armour with gaps between, window slits, and posts at the corners.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, corner = a + Math.PI / 8;
    const front = i === 2, holed = i === 1;
    if (!front) {
      if (!holed) for (const along of [-0.36, 0.36]) {
        wall(p, along < 0 || i % 3 ? HULL : PANEL, a, 1.74, along, 0.58, 0.16, 0.6, 0.62);
        wall(p, DARK, a, 1.83, along, 0.34, 0.04, 0.08, 0.5);
      }
      wall(p, DARK, a, 1.65, 0, 1.02, 0.1, 0.2, 1.05);
      for (const along of [-0.3, 0, 0.3]) wall(g, (i + along * 10) % 4 === 0 ? COOL : WARM, a, 1.705, along, 1.02, 0.03, 0.11, 0.2);
      wall(p, accent, a, 1.7, 0, 1.16, 0.08, 0.07, 1.15);
    }
    wall(p, STEEL, corner, 1.88, 0, 0.62, 0.24, 0.95, 0.22);
    wall(p, DARK, corner, 2.02, 0, 0.34, 0.2, 0.42, 0.16);
    g.push(ball(i % 2 ? WARM : RED, 0.045, Math.cos(corner) * 2.36, 0.24, Math.sin(corner) * 2.36, 6, 4));
    // Railing round the roof.
    for (const along of [-0.5, 0, 0.5]) wall(p, DARK, a, 1.52, along, 1.52, 0.04, 0.26, 0.04);
    if (i !== 1) wall(p, STEEL, a, 1.52, 0, 1.64, 0.04, 0.04, 1.2);
  }

  // The shell hole: a black wound, bare ribs, torn plates hanging out and rubble below.
  const hit = Math.PI / 4, hx = Math.cos(hit), hz = Math.sin(hit);
  wall(p, SOOT, hit, 1.75, 0, 0.68, 0.08, 0.72, 0.9);
  for (const along of [-0.28, -0.02, 0.24]) wall(p, RUST, hit, 1.81, along, 0.68, 0.05, 0.74, 0.06);
  wall(p, RUST, hit, 1.8, 0.05, 0.78, 0.05, 0.05, 0.86);
  for (const [along, y] of [[-0.5, 0.95], [0.5, 0.55], [-0.42, 0.34], [0.38, 1.04]] as const) {
    p.push(tipped(PANEL, 0.3, 0.26, 0.06, hx * 1.86 - hz * along, y, hz * 1.86 + hx * along, random() - 0.5, Math.PI / 2 - hit + random() - 0.5));
  }
  for (let i = 0; i < 28; i++) {
    const out = 1.95 + random() * 0.55, along = (random() - 0.5) * 1.1, s = 0.07 + random() * 0.2 * (2.6 - out);
    p.push(tipped(i % 4 ? PANEL : i % 8 ? DARK : RUST, s, s * 0.6, s * 1.3, hx * out - hz * along, 0.2 + random() * 0.1, hz * out + hx * along, random() * 2, random() * 6));
  }
  // Welded patches over older hits.
  for (const [i, along, y] of [[0, -0.3, 0.55], [3, 0.28, 0.6], [6, -0.1, 0.5]] as const) {
    const a = (i / 8) * Math.PI * 2;
    wall(p, RUST, a, 1.835, along, y, 0.04, 0.34, 0.4);
    for (const dx of [-0.16, 0.16]) for (const dy of [-0.13, 0.13]) wall(p, DARK, a, 1.865, along + dx, y + dy, 0.03, 0.05, 0.05);
  }

  // The doorway, towards the camera.
  p.push(
    block(HULL, 1.2, 1.02, 0.62, 0.2, 0.65, 1.88), block(DARK, 1.34, 0.14, 0.76, 0.2, 1.22, 1.9), block(accent, 1.22, 0.1, 0.64, 0.2, 1.08, 1.88),
    block(SOOT, 0.7, 0.72, 0.04, 0.2, 0.56, 2.2), block(STEEL, 0.32, 0.68, 0.05, 0.02, 0.54, 2.215), block(STEEL, 0.32, 0.68, 0.05, 0.38, 0.54, 2.215),
    block(STEEL, 0.8, 0.07, 0.3, 0.2, 0.17, 2.4),
  );
  for (let i = 0; i < 7; i++) p.push(block(i % 2 ? SOOT : 0xe0a526, 0.1, 0.09, 0.04, -0.1 + i * 0.1, 0.95, 2.215));
  g.push(block(WARM, 0.5, 0.06, 0.05, 0.2, 1.01, 2.22), block(WARM, 0.04, 0.5, 0.05, 0.2, 0.54, 2.25));
  // Sandbags either side of it.
  for (const side of [-0.7, 1.1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - (row > 1 ? 1 : 0); i++) {
    p.push(block(row % 2 ? SAND : 0x877650, 0.27, 0.13, 0.2, side - 0.28 + i * 0.28 + (row % 2) * 0.12, 0.2 + row * 0.13, 2.28, (random() - 0.5) * 0.3));
  }

  // The command tower.
  p.push(block(HULL, 1.3, 0.55, 1.1, -0.25, 1.66, -0.25), block(DARK, 1.42, 0.32, 1.22, -0.25, 2.08, -0.25), block(PANEL, 1.52, 0.16, 1.32, -0.25, 2.32, -0.25), block(accent, 1.54, 0.05, 1.34, -0.25, 2.23, -0.25), block(STEEL, 1, 0.12, 0.8, -0.25, 2.46, -0.25));
  for (const x of [-0.7, -0.4, -0.1, 0.2]) g.push(block(COOL, 0.22, 0.18, 0.03, x, 2.08, 0.37));
  for (const z of [-0.65, -0.35, -0.05, 0.2]) g.push(block(COOL, 0.03, 0.18, 0.2, 0.47, 2.08, z));
  // Ladder up its face.
  for (const x of [-0.62, -0.38]) p.push(block(STEEL, 0.04, 1.05, 0.04, x, 1.86, 0.43));
  for (let i = 0; i < 7; i++) p.push(block(STEEL, 0.26, 0.03, 0.04, -0.5, 1.45 + i * 0.14, 0.43));
  // Roof machinery: fans, ducts, hatches, crates.
  for (const z of [-0.75, -0.2]) p.push(drum(STEEL, 0.24, 0.24, 0.16, 0.95, 1.39, z, 10), drum(SOOT, 0.18, 0.18, 0.02, 0.95, 1.55, z, 10), block(STEEL, 0.36, 0.03, 0.05, 0.95, 1.58, z, z * 5));
  p.push(pipe(STEEL, 0.09, 0.9, 'z', 0.55, 1.5, -0.55, 8), pipe(RUST, 0.07, 1.1, 'x', -0.2, 1.47, 0.75, 8), pipe(STEEL, 0.07, 0.7, 'z', -1.05, 1.47, 0.3, 8));
  p.push(drum(DARK, 0.26, 0.26, 0.08, 0.55, 1.39, 0.6, 10), block(CRATE, 0.28, 0.26, 0.3, -1.1, 1.52, -0.35, 0.3), block(CRATE, 0.22, 0.2, 0.22, -1.08, 1.75, -0.38, -0.2), block(DARK, 0.4, 0.2, 0.3, 1.05, 1.49, 0.4));
  // Dish and masts.
  p.push(drum(STEEL, 0.08, 0.08, 0.35, -0.1, 2.52, -0.33, 8));
  p.push(dishBase([-0.1, 3.15, -0.33], 0.62));
  const dish = from(parts);
  p.push(radioDish([-0.1, 3.15, -0.33], 0.62));
  dish('spin', [-0.1, 2.9, -0.33], 1, 'dish');
  p.push(drum(STEEL, 0.045, 0.02, 1.5, -0.8, 2.5, -0.6, 6), block(STEEL, 0.5, 0.03, 0.03, -0.8, 3.35, -0.6), block(STEEL, 0.34, 0.03, 0.03, -0.8, 3.65, -0.6), drum(DARK, 0.02, 0.01, 0.9, -0.72, 2.4, 0.16, 5));
  g.push(ball(RED, 0.07, -0.8, 4.02, -0.6, 6, 4));
  // Fuel tanks, barrels and crates round the foot.
  for (const z of [-0.5, 0.25]) p.push(drum(PANEL, 0.3, 0.3, 0.85, -2.15, 0.14, z, 12), ball(PANEL, 0.3, -2.15, 0.99, z), drum(accent, 0.32, 0.32, 0.09, -2.15, 0.65, z, 12), drum(RUST, 0.31, 0.31, 0.05, -2.15, 0.3, z, 12));
  p.push(pipe(STEEL, 0.07, 0.6, 'x', -1.8, 0.45, -0.12, 8));
  for (const [x, z, c] of [[2.2, 0.35, RUST], [2.25, 0.65, CRATE], [2.05, 0.9, RUST], [-1.45, 1.75, CRATE]] as const) p.push(drum(c, 0.14, 0.14, 0.34, x, 0.14, z, 10), drum(DARK, 0.15, 0.15, 0.03, x, 0.36, z, 10));
  p.push(block(CRATE, 0.42, 0.32, 0.34, -1.75, 0.3, 1.4, 0.5), block(CRATE, 0.3, 0.24, 0.26, 1.6, 0.26, -1.75, -0.4), block(SAND, 0.34, 0.22, 0.34, 1.95, 0.25, -1.35, 0.7));
  // Floodlight posts.
  for (const [x, z] of [[2.35, 0.1], [-1.55, 1.95]] as const) {
    p.push(drum(DARK, 0.04, 0.04, 1.15, x, 0.14, z, 6), block(DARK, 0.2, 0.12, 0.16, x, 1.34, z));
    g.push(block(WARM, 0.14, 0.06, 0.18, x, 1.3, z));
  }
  return { body: merge(p), glow: merge(g), moves: parts.m, smoke: [[0.95, 1.6, -0.2]] };
}
