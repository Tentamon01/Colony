/** Each faction's own headquarters, and the three skins that any of them can wear. All fit a circle of radius 2.6. */
import { cylinder, hex, makeRandom, merge, rotateY, scaleMesh, translate } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';
import { HQ_LAMPS, headquartersModel } from './headquarters';
import { from, newParts } from './moving';
import { dishBase, radioDish } from './dish';
import type { Moving } from './moving';

export interface HqModel { body: MeshData; glow: MeshData; lamps: Vec3[]; moves: Moving[]; smoke: Vec3[] }

export const HQ_SKINS = [
  { name: 'Field', tone: [1, 1, 1], wear: 0.45, plates: 3 },
  { name: 'Siege', tone: [0.66, 0.7, 0.52], wear: 0.7, plates: 11 },
  { name: 'Parade', tone: [1.22, 1.2, 1.16], wear: 0.12, plates: 29 },
] as const;

const DARK = 0x2a2d33, STEEL = 0x5d6572, RUST = 0x7a4526, SOOT = 0x15120f, CRATE = 0x6b6a3c;

const sided = (color: number, sides: number, bottom: number, top: number, h: number, x: number, y: number, z: number, yaw = Math.PI / sides) =>
  translate(rotateY(cylinder(bottom, top, h, sides, hex(color)), yaw), x, y, z);

/** Broken plates and stones lying about the point (x, z). */
function rubble(p: MeshData[], seed: number, x: number, z: number, color: number): void {
  const random = makeRandom(seed);
  for (let i = 0; i < 24; i++) {
    const s = 0.06 + random() * 0.16;
    p.push(block(i % 3 ? color : i % 2 ? DARK : RUST, s, s * 0.55, s * 1.3, x + (random() - 0.5) * 0.9, 0.19 + random() * 0.08, z + (random() - 0.5) * 0.9, random() * 6));
  }
}

/** Cortex (id teal): a vault-roofed bunker between two armoured coil towers. Same army materials, its own outline. */
function works(accent: number): HqModel {
  const HULL = 0xa9a392, PANEL = 0x827e70, SAND = 0x9c8a62, WARM = 0xffc766, MIND = 0xe58cc4;
  const parts = newParts(), { p, g } = parts;
  const random = makeRandom(91);
  p.push(block(DARK, 4.7, 0.14, 3.2, 0, 0.07, 0.15), block(STEEL, 3.1, 0.14, 2.7, 0, 0.21, 0.05), block(HULL, 2.7, 0.8, 2.3, 0, 0.68, 0), block(accent, 2.74, 0.08, 2.34, 0, 1.0, 0), block(DARK, 2.8, 0.12, 2.4, 0, 1.14, 0));
  // The vault, running front to back, with ribs over it.
  p.push(pipe(PANEL, 0.82, 2.1, 'z', 0, 1.15, 0, 14));
  for (const z of [-1.02, -0.51, 0, 0.51, 1.02]) p.push(pipe(z === 0.51 ? accent : STEEL, 0.88, 0.1, 'z', 0, 1.15, z, 14));
  p.push(block(DARK, 0.36, 0.14, 1.5, 0, 2.02, -0.1));
  for (const z of [-0.6, -0.2, 0.2]) g.push(block(MIND, 0.22, 0.04, 0.24, 0, 2.1, z));
  // Armour slabs and window slits.
  for (const side of [-1, 1]) {
    for (const z of [-0.75, 0, 0.75]) {
      p.push(block(z ? HULL : PANEL, 0.14, 0.52, 0.6, side * 1.41, 0.55, z), block(DARK, 0.08, 0.2, 0.55, side * 1.36, 0.9, z));
      g.push(block(WARM, 0.03, 0.09, 0.36, side * 1.41, 0.9, z));
    }
    for (const x of [0.85, 1.2]) { p.push(block(DARK, 0.28, 0.2, 0.05, side * x, 0.82, 1.17)); g.push(block(WARM, 0.18, 0.09, 0.03, side * x, 0.82, 1.2)); }
    // The towers: stacked armour, coil rings and a lamp on top.
    const x = side * 1.82, z = -0.55, broken = side > 0;
    p.push(sided(DARK, 8, 0.68, 0.62, 0.3, x, 0.14, z), sided(HULL, 8, 0.56, 0.48, 1.1, x, 0.44, z), sided(accent, 8, 0.53, 0.52, 0.08, x, 1.2, z), sided(DARK, 8, 0.58, 0.58, 0.14, x, 1.54, z), sided(PANEL, 8, 0.4, 0.34, 0.6, x, 1.68, z));
    for (let k = 0; k < (broken ? 2 : 4); k++) p.push(drum(DARK, 0.46 - k * 0.05, 0.46 - k * 0.05, 0.07, x, 2.32 + k * 0.22, z, 12), drum(RUST, 0.22, 0.22, 0.15, x, 2.39 + k * 0.22, z, 8));
    if (!broken) { const orb = from(parts); g.push(ball(MIND, 0.19, x, 3.34, z, 8, 6)); orb('bob', [x, 3.34, z], 2); }
    for (const dz of [-0.25, 0, 0.25]) g.push(block(MIND, 0.03, 0.34, 0.08, x + side * 0.5, 0.95, z + dz));
    g.push(block(MIND, 0.08, 0.34, 0.03, x, 0.95, z + 0.5));
    p.push(pipe(DARK, 0.1, 0.8, 'x', side * 1.5, 1.3, z, 8), pipe(RUST, 0.06, 0.8, 'x', side * 1.5, 0.55, z + 0.25, 8));
  }
  // The doorway.
  p.push(block(HULL, 1.2, 1.02, 0.45, 0, 0.78, 1.3), block(DARK, 1.34, 0.14, 0.6, 0, 1.35, 1.32), block(accent, 1.22, 0.1, 0.47, 0, 1.2, 1.3), block(SOOT, 0.72, 0.74, 0.04, 0, 0.68, 1.54), block(STEEL, 0.33, 0.7, 0.05, -0.18, 0.66, 1.555), block(STEEL, 0.33, 0.7, 0.05, 0.18, 0.66, 1.555), block(STEEL, 0.85, 0.08, 0.45, 0, 0.2, 1.82));
  g.push(block(WARM, 0.5, 0.06, 0.05, 0, 1.12, 1.56), block(MIND, 0.04, 0.5, 0.05, 0, 0.66, 1.59));
  for (const side of [-0.85, 0.85]) for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - (row > 1 ? 1 : 0); i++) {
    p.push(block(row % 2 ? SAND : 0x877650, 0.27, 0.13, 0.2, side - 0.28 + i * 0.28 + (row % 2) * 0.12, 0.2 + row * 0.13, 1.72, (random() - 0.5) * 0.3));
  }
  // Stores, a shelled wall and a welded patch.
  for (const [x, z, c] of [[1.75, 0.65, RUST], [2.05, 0.8, CRATE], [1.8, 1.0, RUST], [-2.05, 0.75, CRATE]] as const) p.push(drum(c, 0.15, 0.15, 0.36, x, 0.14, z, 10), drum(DARK, 0.16, 0.16, 0.03, x, 0.37, z, 10));
  p.push(block(CRATE, 0.42, 0.32, 0.34, -1.7, 0.3, 1.2, 0.5), block(CRATE, 0.3, 0.24, 0.26, -2.0, 0.26, 1.35, -0.3));
  p.push(block(SOOT, 0.1, 0.55, 0.75, 1.47, 0.55, 0.35), block(RUST, 0.07, 0.6, 0.05, 1.54, 0.55, 0.2), block(RUST, 0.07, 0.6, 0.05, 1.54, 0.55, 0.52), block(RUST, 0.07, 0.05, 0.8, 1.54, 0.65, 0.35), block(RUST, 0.05, 0.34, 0.42, -1.49, 0.55, 0.4));
  rubble(p, 63, 1.95, 0.35, HULL);
  return { body: merge(p), glow: merge(g), moves: parts.m, smoke: [[1.82, 2.8, -0.55]], lamps: [[0, 1.5, 2.1], [2.2, 1.3, 0.6], [-2.2, 1.3, 0.9]] };
}

/** Violet: a covert war bunker. Low, black, sharply sloped, with a blast door, silos and a sensor tower. */
function citadel(accent: number): HqModel {
  const ARMOUR = 0x6a6960, PLATE = 0x3c3e42, EDGE = 0x827e70, LIGHT = accent, HOT = 0xff4a32;
  const parts = newParts(), { p, g } = parts;
  const square = (color: number, bottom: number, top: number, y: number, h: number, x = 0, z = 0) => sided(color, 4, bottom * Math.SQRT2, top * Math.SQRT2, h, x, y, z);
  p.push(sided(DARK, 8, 2.6, 2.52, 0.14, 0, 0, 0), square(ARMOUR, 1.78, 1.38, 0.14, 0.72), square(PLATE, 1.42, 1.42, 0.86, 0.1), square(ARMOUR, 1.12, 0.86, 0.96, 0.36), square(PLATE, 0.9, 0.9, 1.32, 0.07));
  // Thin lines of colour and light along the slopes.
  for (const side of [-1, 1]) {
    p.push(block(accent, 0.04, 0.05, 2.5, side * 1.43, 0.9, 0), block(accent, 2.5, 0.05, 0.04, 0, 0.9, side * 1.43));
    for (const along of [-0.75, -0.25, 0.25, 0.75]) g.push(block(LIGHT, 0.04, 0.05, 0.28, side * 1.14, 1.08, along), block(LIGHT, 0.28, 0.05, 0.04, along, 1.08, side * 1.14));
    // Armour ribs down the front and sides.
    for (const along of [-1.05, 1.05]) p.push(block(EDGE, 0.34, 0.46, 0.16, side * 1.7, 0.37, along), block(EDGE, 0.16, 0.46, 0.34, along, 0.37, side * 1.7));
  }
  // Sensor tower, set back: a slab with a slit, a dish and aerials.
  p.push(block(ARMOUR, 0.72, 0.95, 0.6, -0.5, 1.86, -0.5), block(PLATE, 0.98, 0.26, 0.82, -0.5, 2.46, -0.5), block(EDGE, 0.8, 0.08, 0.66, -0.5, 2.63, -0.5), block(accent, 0.74, 0.05, 0.62, -0.5, 1.5, -0.5));
  g.push(block(HOT, 0.72, 0.07, 0.03, -0.5, 2.48, -0.08), block(HOT, 0.03, 0.07, 0.56, 0, 2.48, -0.5));
  p.push(drum(DARK, 0.02, 0.01, 1.1, -0.9, 2.65, -0.82, 5), drum(DARK, 0.02, 0.01, 0.75, -0.1, 2.65, -0.84, 5), drum(DARK, 0.05, 0.05, 0.2, -0.5, 2.65, -0.5, 6)); { p.push(dishBase([-0.5, 3.14, -0.5], 0.46)); const dish = from(parts); p.push(radioDish([-0.5, 3.14, -0.5], 0.46)); dish('spin', [-0.5, 2.9, -0.5], 1.3, 'dish'); }
  g.push(ball(HOT, 0.05, -0.9, 3.78, -0.82, 6, 4));
  // Silo hatches on the roof, one blown open.
  for (const [i, [x, z]] of ([[0.45, -0.45], [0.45, 0.4], [-0.4, 0.45]] as const).entries()) {
    p.push(sided(EDGE, 8, 0.3, 0.27, 0.09, x, 1.39, z), sided(i === 0 ? SOOT : PLATE, 8, 0.21, 0.21, 0.04, x, 1.48, z));
    if (i === 0) p.push(block(PLATE, 0.06, 0.4, 0.4, x + 0.34, 1.62, z, 0.4));
    else p.push(block(accent, 0.34, 0.02, 0.05, x, 1.525, z, 0.8));
  }
  // The blast door in its sunken entry, with a ramp.
  p.push(block(PLATE, 0.3, 0.74, 0.8, -0.62, 0.5, 1.72), block(PLATE, 0.3, 0.74, 0.8, 0.98, 0.5, 1.72), block(EDGE, 1.9, 0.16, 0.86, 0.18, 0.95, 1.72), block(SOOT, 1.3, 0.7, 0.05, 0.18, 0.5, 1.9), block(EDGE, 1.3, 0.05, 0.5, 0.18, 0.17, 2.28));
  for (let i = 0; i < 4; i++) p.push(block(ARMOUR, 1.24, 0.13, 0.04, 0.18, 0.25 + i * 0.16, 1.94));
  for (let i = 0; i < 9; i++) p.push(block(i % 2 ? SOOT : 0xc8372c, 0.14, 0.07, 0.04, -0.38 + i * 0.14, 0.95, 2.16));
  g.push(block(HOT, 0.07, 0.4, 0.04, -0.52, 0.5, 2.14), block(HOT, 0.07, 0.4, 0.04, 0.88, 0.5, 2.14));
  // Fuel drums and a gun nest on the flank.
  p.push(sided(ARMOUR, 8, 0.42, 0.32, 0.4, 2.05, 0.14, -1.05), block(PLATE, 0.34, 0.2, 0.3, 2.05, 0.66, -1.05), pipe(DARK, 0.04, 0.6, 'x', 2.4, 0.68, -1.13, 6), pipe(DARK, 0.04, 0.6, 'x', 2.4, 0.68, -0.97, 6));
  for (const [x, z] of [[-2.1, 0.6], [-2.15, 0.95], [-1.9, 1.2]] as const) p.push(drum(RUST, 0.15, 0.15, 0.36, x, 0.14, z, 10), drum(DARK, 0.16, 0.16, 0.03, x, 0.36, z, 10));
  // Shelled corner and welded plate.
  p.push(block(SOOT, 0.1, 0.44, 0.62, 1.58, 0.46, 0.35), block(RUST, 0.07, 0.48, 0.05, 1.65, 0.46, 0.2), block(RUST, 0.07, 0.05, 0.66, 1.65, 0.55, 0.35), block(RUST, 0.05, 0.32, 0.4, 1.58, 0.45, -0.5));
  rubble(p, 57, 2.1, 0.4, ARMOUR);
  return { body: merge(p), glow: merge(g), moves: parts.m, smoke: [[0.45, 1.6, -0.45]], lamps: [[0.2, 1.3, 2.5], [2.4, 1.2, 0.6], [-2.1, 1.3, 1]] };
}

/** What a skin adds round the walls: tank traps and wire for Siege, banners for Parade. */
function dressing(skin: number, accent: number): MeshData[] {
  const p: MeshData[] = [];
  if (skin === 1) {
    for (const a of [0.35, 1.0, 2.15, 2.85, 5.9]) {
      const x = Math.cos(a) * 2.5, z = Math.sin(a) * 2.5;
      p.push(block(RUST, 0.55, 0.08, 0.08, x, 0.26, z, a), block(RUST, 0.08, 0.08, 0.55, x, 0.3, z, a), block(RUST, 0.08, 0.5, 0.08, x, 0.36, z, a));
    }
    for (let i = 0; i < 30; i++) { const a = 0.45 + (i / 30) * 1.0; p.push(block(DARK, 0.03, 0.14 + (i % 2) * 0.06, 0.1, Math.cos(a) * 2.58, 0.22, Math.sin(a) * 2.58, -a)); }
  }
  if (skin === 2) {
    for (const [x, z] of [[-0.85, 2.4], [1.25, 2.4], [2.45, -0.9], [-2.4, 1]] as const) {
      p.push(drum(0xd9c27a, 0.035, 0.03, 1.9, x, 0.1, z, 6), block(accent, 0.5, 0.34, 0.04, x + 0.28, 1.78, z), block(0xf2ecd8, 0.5, 0.07, 0.05, x + 0.28, 1.78, z), ball(0xd9c27a, 0.07, x, 2.04, z, 6, 4));
    }
  }
  return p;
}

export function factionHq(faction: string, accent: number, skin = 0): HqModel {
  const base: HqModel = faction === 'teal' ? works(accent) : faction === 'violet' ? citadel(accent) : { ...headquartersModel(accent), lamps: HQ_LAMPS };
  return wearSkin(base, accent, skin, 2.6);
}

/** Repaints a model in a skin and adds that skin's dressing, sized to the model's radius. */
export function wearSkin<T extends { body: MeshData; moves: Moving[] }>(base: T, accent: number, skin: number, radius: number): T {
  const [r, g, b] = HQ_SKINS[skin]!.tone;
  // The skin repaints the walls; the faction's colour stays as it is.
  const own = hex(accent);
  const repaint = (mesh: MeshData): MeshData => {
    const colors = new Float32Array(mesh.colors!);
    for (let i = 0; i < colors.length; i += 3) {
      if (own.every((v, n) => Math.abs(colors[i + n]! - v) < 0.01)) continue;
      colors[i] = Math.min(1, colors[i]! * r); colors[i + 1] = Math.min(1, colors[i + 1]! * g); colors[i + 2] = Math.min(1, colors[i + 2]! * b);
    }
    return { ...mesh, colors };
  };
  const body = repaint(base.body);
  const moves = base.moves.map((m) => (m.mesh ? { ...m, mesh: repaint(m.mesh) } : m));
  const k = radius / 2.6;
  const extra = dressing(skin, accent).map((m) => scaleMesh(m, k, Math.max(0.65, k), k));
  return { ...base, moves, body: extra.length ? merge([body, ...extra]) : body };
}
