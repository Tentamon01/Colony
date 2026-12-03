/** Every other building: a shell in the faction's own shape, with equipment on it that says what it is for. */
import { cylinder, hex, makeRandom, merge, rotateY, translate } from '@engine/index';
import type { MeshData } from '@engine/index';
import { KINDS } from '../base';
import type { Kind } from '../base';
import { ball, block, drum, pipe } from './shapes';
import { wearSkin } from './factionHq';
import { from, newParts } from './moving';
import { dishBase, radioDish } from './dish';
import type { Moving, Parts } from './moving';

const HULL = 0xa9a392, PANEL = 0x827e70, DARK = 0x2a2d33, STEEL = 0x5d6572, RUST = 0x7a4526, SOOT = 0x15120f, SAND = 0x9c8a62, CRATE = 0x6b6a3c, GOLD = 0xd9ac3a;
const VEIL = 0x6a6960, VEIL_DARK = 0x3c3e42;
const WARM = 0xffc766, COOL = 0x7fe6e0, HOT = 0xff4a32, MIND = 0xe58cc4;

const sided = (color: number, sides: number, bottom: number, top: number, h: number, x: number, y: number, z: number, yaw = Math.PI / sides) =>
  translate(rotateY(cylinder(bottom, top, h, sides, hex(color)), yaw), x, y, z);

/** The faction's walls, filling a circle of radius r. Returns the height of the roof, where equipment stands. */
function shell({ p, g }: Parts, faction: string, accent: number, r: number): number {
  const h = 0.35 + r * 0.22;
  p.push(sided(DARK, faction === 'teal' ? 4 : 8, r, r * 0.96, 0.12, 0, 0, 0, faction === 'teal' ? Math.PI / 4 : Math.PI / 8));
  if (faction === 'teal') {
    // Cortex: a low hall under a ribbed vault.
    const w = r * 1.15, d = r * 1.25, vault = r * 0.4;
    p.push(block(HULL, w, h * 0.7, d, 0, 0.12 + h * 0.35, 0), block(accent, w + 0.03, 0.07, d + 0.03, 0, 0.12 + h * 0.62, 0), block(DARK, w + 0.08, 0.08, d + 0.08, 0, 0.12 + h * 0.72, 0));
    p.push(pipe(PANEL, vault, d * 0.94, 'z', 0, 0.12 + h * 0.72, 0, 12));
    for (const k of [-0.45, 0, 0.45]) p.push(pipe(STEEL, vault + 0.04, 0.07, 'z', 0, 0.12 + h * 0.72, k * d, 12));
    for (const side of [-1, 1]) {
      for (const k of [-0.28, 0.2]) g.push(block(MIND, 0.03, 0.09, r * 0.24, side * (w / 2 + 0.01), 0.12 + h * 0.4, k * d));
      p.push(block(PANEL, 0.12, h * 0.6, 0.14, side * w * 0.54, 0.12 + h * 0.3, d * 0.46), block(PANEL, 0.12, h * 0.6, 0.14, side * w * 0.54, 0.12 + h * 0.3, -d * 0.46));
    }
    p.push(block(SOOT, r * 0.34, h * 0.5, 0.05, 0, 0.12 + h * 0.25, d / 2 + 0.01), block(STEEL, r * 0.42, 0.07, 0.09, 0, 0.12 + h * 0.53, d / 2 + 0.03));
    g.push(block(WARM, r * 0.3, 0.04, 0.03, 0, 0.12 + h * 0.46, d / 2 + 0.05));
    return 0.12 + h * 0.72 + vault;
  }
  if (faction === 'violet') {
    // Veil: sloped, dark, with thin slits.
    const half = r * 0.66, top = r * 0.5, side4 = (c: number, b: number, t: number, y: number, tall: number) => sided(c, 4, b * Math.SQRT2, t * Math.SQRT2, tall, 0, y, 0);
    p.push(side4(VEIL, half, top, 0.12, h * 0.85), side4(VEIL_DARK, top * 1.05, top * 1.05, 0.12 + h * 0.85, 0.1), side4(VEIL_DARK, top * 0.8, top * 0.66, 0.22 + h * 0.85, h * 0.22));
    for (const side of [-1, 1]) {
      p.push(block(accent, 0.03, 0.05, top * 2, side * (top * 1.07), 0.16 + h * 0.85, 0), block(accent, top * 2, 0.05, 0.03, 0, 0.16 + h * 0.85, side * (top * 1.07)));
      for (const k of [-0.5, 0.5]) p.push(block(PANEL, 0.2, h * 0.55, 0.12, side * half * 0.95, 0.12 + h * 0.27, k * half), block(PANEL, 0.12, h * 0.55, 0.2, k * half, 0.12 + h * 0.27, side * half * 0.95));
      g.push(block(HOT, 0.04, 0.05, top * 0.8, side * top * 0.82, 0.28 + h * 0.85, 0));
    }
    p.push(block(SOOT, r * 0.36, h * 0.55, 0.2, 0, 0.12 + h * 0.28, half * 0.92), block(VEIL_DARK, r * 0.5, 0.09, 0.28, 0, 0.12 + h * 0.6, half * 0.92));
    g.push(block(HOT, 0.05, h * 0.4, 0.03, -r * 0.14, 0.12 + h * 0.25, half * 0.92 + 0.11), block(HOT, 0.05, h * 0.4, 0.03, r * 0.14, 0.12 + h * 0.25, half * 0.92 + 0.11));
    return 0.22 + h * 1.07;
  }
  // Bastion: an eight-sided bunker with armour slabs and a rail.
  p.push(sided(HULL, 8, r * 0.76, r * 0.7, h, 0, 0.12, 0), sided(accent, 8, r * 0.73, r * 0.72, 0.07, 0, 0.12 + h * 0.8, 0), sided(DARK, 8, r * 0.76, r * 0.76, 0.09, 0, 0.12 + h, 0), sided(PANEL, 8, r * 0.64, r * 0.64, 0.05, 0, 0.21 + h, 0));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), corner = a + Math.PI / 8;
    p.push(block(STEEL, 0.13, h + 0.04, 0.13, Math.cos(corner) * r * 0.76, 0.12 + h / 2, Math.sin(corner) * r * 0.76, -corner));
    p.push(block(DARK, 0.03, 0.2, 0.03, Math.cos(corner) * r * 0.66, 0.34 + h, Math.sin(corner) * r * 0.66));
    if (i === 2) continue;
    p.push(block(PANEL, 0.09, h * 0.5, r * 0.36, c * r * 0.69, 0.12 + h * 0.28, s * r * 0.69, -a));
    g.push(block(i % 3 ? WARM : COOL, 0.03, 0.08, r * 0.22, c * r * 0.68, 0.12 + h * 0.66, s * r * 0.68, -a));
  }
  p.push(block(HULL, r * 0.55, h * 0.85, 0.3, 0, 0.12 + h * 0.42, r * 0.66), block(SOOT, r * 0.32, h * 0.6, 0.04, 0, 0.12 + h * 0.3, r * 0.66 + 0.16), block(DARK, r * 0.62, 0.09, 0.38, 0, 0.12 + h * 0.88, r * 0.66));
  g.push(block(WARM, r * 0.26, 0.04, 0.03, 0, 0.12 + h * 0.67, r * 0.66 + 0.19));
  return 0.23 + h;
}

/** Barrels, crates and rubble at the foot, so that nothing looks new. */
function clutter({ p }: Parts, r: number): void {
  for (const [a, c] of [[0.55, RUST], [0.8, CRATE]] as const) p.push(drum(c, 0.1, 0.1, 0.26, Math.cos(a) * r * 0.88, 0.1, Math.sin(a) * r * 0.88, 8), drum(DARK, 0.11, 0.11, 0.025, Math.cos(a) * r * 0.88, 0.27, Math.sin(a) * r * 0.88, 8));
  p.push(block(CRATE, 0.24, 0.2, 0.22, -r * 0.62, 0.22, r * 0.64, 0.5));
  for (let i = 0; i < 6; i++) p.push(block(i % 2 ? RUST : PANEL, 0.07 + (i % 3) * 0.04, 0.05, 0.11, r * 0.8 + Math.cos(i * 2.4) * 0.14, 0.14, -r * 0.3 + Math.sin(i * 2.4) * 0.22, i));
}

/** What stands on the roof (at height y), by the building's kind. */
function equipment(parts: Parts, kind: Kind, accent: number, y: number): void {
  const { p, g, smoke } = parts;
  /** A plinth for a hall's sign. */
  const stand = () => p.push(drum(DARK, 0.3, 0.26, 0.12, 0, y - 0.04, 0, 8));
  const top = y + 0.08;
  const sign = from(parts);
  switch (kind) {
    case 'power':
      for (const x of [-0.45, 0.45]) {
        p.push(drum(PANEL, 0.36, 0.24, 0.6, x, y - 0.15, -0.15, 12), drum(HULL, 0.24, 0.3, 0.35, x, y + 0.45, -0.15, 12), drum(accent, 0.27, 0.27, 0.06, x, y + 0.42, -0.15, 12), drum(SOOT, 0.24, 0.24, 0.03, x, y + 0.8, -0.15, 12));
        g.push(drum(COOL, 0.16, 0.16, 0.02, x, y + 0.82, -0.15, 10));
      }
      smoke.push([-0.45, y + 0.85, -0.15], [0.45, y + 0.85, -0.15]);
      p.push(pipe(RUST, 0.07, 0.9, 'x', 0, y + 0.12, 0.3, 8));
      g.push(block(COOL, 0.2, 0.2, 0.2, 0, y + 0.1, 0.3));
      break;
    case 'refinery':
      for (const x of [-0.7, 0.05]) p.push(drum(PANEL, 0.34, 0.34, 0.8, x, y - 0.1, -0.5, 12), ball(PANEL, 0.34, x, y + 0.7, -0.5, 12, 6), drum(accent, 0.36, 0.36, 0.07, x, y + 0.4, -0.5, 12));
      p.push(drum(STEEL, 0.13, 0.11, 1.5, 0.75, y - 0.1, -0.3, 8), drum(DARK, 0.16, 0.16, 0.1, 0.75, y + 1.4, -0.3, 8), block(DARK, 0.45, 0.12, 1.2, 0.7, y + 0.1, 0.55), pipe(RUST, 0.06, 1, 'x', -0.2, y + 0.3, -0.1, 8));
      for (let i = 0; i < 5; i++) p.push(block(GOLD, 0.13, 0.1, 0.13, 0.7, y + 0.2, 0.1 + i * 0.22, i));
      g.push(ball(HOT, 0.08, 0.75, y + 1.58, -0.3, 6, 4));
      smoke.push([0.75, y + 1.6, -0.3]);
      break;
    case 'barracks':
      p.push(block(PANEL, 0.7, 0.35, 0.55, -0.25, y + 0.14, -0.25), block(DARK, 0.78, 0.08, 0.63, -0.25, y + 0.36, -0.25), drum(STEEL, 0.035, 0.03, 1.2, 0.5, y, -0.2, 6), block(accent, 0.55, 0.34, 0.04, 0.8, y + 0.98, -0.2));
      { const lamp = from(parts); p.push(block(DARK, 0.2, 0.14, 0.2, -0.25, y + 0.47, -0.25)); g.push(block(WARM, 0.04, 0.08, 0.14, -0.14, y + 0.47, -0.25)); lamp('spin', [-0.25, y + 0.47, -0.25], 1.4); }
      for (const x of [-0.45, -0.25, -0.05]) g.push(block(WARM, 0.12, 0.1, 0.03, x, y + 0.17, 0.04));
      for (let i = 0; i < 6; i++) p.push(block(SAND, 0.26, 0.12, 0.18, -0.65 + i * 0.26, y + 0.02, 0.4, (i % 3) * 0.1));
      break;
    case 'damageHall':
      stand();
      p.push(block(RUST, 0.36, 0.22, 0.36, 0, top + 0.1, 0), pipe(DARK, 0.09, 0.85, 'x', 0.15, top + 0.32, 0, 8), pipe(HOT, 0.11, 0.1, 'x', 0.6, top + 0.32, 0, 8));
      break;
    case 'healthHall':
      stand();
      p.push(block(HULL, 0.66, 0.66, 0.12, 0, top + 0.35, 0));
      g.push(block(0x5fe070, 0.14, 0.46, 0.15, 0, top + 0.35, 0), block(0x5fe070, 0.46, 0.14, 0.15, 0, top + 0.35, 0));
      break;
    case 'armourHall':
      stand();
      for (const [i, w] of [0.7, 0.62, 0.46, 0.24].entries()) p.push(block(i % 2 ? STEEL : PANEL, w, 0.17, 0.16, 0, top + 0.62 - i * 0.17, 0));
      p.push(block(accent, 0.1, 0.55, 0.19, 0, top + 0.4, 0));
      break;
    case 'repairHall':
      stand();
      p.push(drum(GOLD, 0.09, 0.07, 0.8, -0.25, top, 0, 6), block(GOLD, 0.8, 0.09, 0.09, 0.08, top + 0.8, 0), block(DARK, 0.03, 0.4, 0.03, 0.4, top + 0.58, 0), block(STEEL, 0.18, 0.14, 0.18, 0.4, top + 0.34, 0));
      break;
    case 'creditsHall':
      stand();
      for (const [x, level] of [[-0.24, 0], [0, 0], [0.24, 0], [-0.12, 1], [0.12, 1], [0, 2]] as const) p.push(block(GOLD, 0.2, 0.14, 0.38, x, top + 0.08 + level * 0.15, 0));
      g.push(ball(WARM, 0.07, 0, top + 0.55, 0, 6, 4));
      break;
    case 'experienceHall':
      stand();
      p.push(drum(STEEL, 0.09, 0.07, 0.2, 0, top, 0, 8), dishBase([0, top + 0.72, 0], 0.62));
      { const dish = from(parts); p.push(radioDish([0, top + 0.72, 0], 0.62)); dish('spin', [0, top, 0], 1.1, 'dish'); }
      break;
    case 'pickupHall':
      stand();
      p.push(block(DARK, 0.62, 0.18, 0.2, 0, top + 0.1, 0));
      for (const x of [-0.22, 0.22]) p.push(block(HOT, 0.18, 0.5, 0.2, x, top + 0.44, 0), block(HULL, 0.19, 0.14, 0.21, x, top + 0.75, 0));
      g.push(block(MIND, 0.16, 0.04, 0.12, 0, top + 0.84, 0));
      break;
    case 'cooldownHall':
      stand();
      p.push(drum(STEEL, 0.48, 0.48, 0.2, 0, top, 0, 14), drum(SOOT, 0.4, 0.4, 0.02, 0, top + 0.2, 0, 14));
      g.push(drum(COOL, 0.08, 0.08, 0.05, 0, top + 0.25, 0, 8));
      break;
    case 'blastHall':
      stand();
      for (const x of [-0.24, 0, 0.24]) p.push(drum(CRATE, 0.1, 0.1, 0.45, x, top, 0, 8), drum(HOT, 0.1, 0, 0.22, x, top + 0.45, 0, 8), drum(GOLD, 0.11, 0.11, 0.05, x, top + 0.08, 0, 8));
      break;
    case 'speedHall':
      stand();
      p.push(drum(STEEL, 0.05, 0.05, 0.4, 0, top, 0, 6));
      for (const x of [-0.22, 0.14]) for (const [dy, dx] of [[0.7, 0], [0.57, 0.12], [0.44, 0]] as const) p.push(block(HULL, 0.22, 0.13, 0.1, x + dx, top + dy, 0));
      g.push(block(WARM, 0.7, 0.04, 0.04, 0, top + 0.3, 0));
      break;
    case 'luckHall':
      stand();
      p.push(drum(STEEL, 0.05, 0.05, 0.35, 0, top, 0, 6));
      for (const [x, dy] of [[-0.17, 0.4], [0.17, 0.4], [-0.17, 0.74], [0.17, 0.74]] as const) g.push(block(0x4fd890, 0.28, 0.28, 0.08, x, top + dy, 0));
      p.push(block(DARK, 0.1, 0.1, 0.12, 0, top + 0.57, 0));
      break;
    case 'projectileHall':
      stand();
      p.push(block(STEEL, 0.8, 0.2, 0.45, 0, top + 0.1, 0));
      for (const x of [-0.26, 0, 0.26]) p.push(drum(HULL, 0.08, 0.08, 0.7, x, top + 0.2, 0, 8), drum(accent, 0.09, 0, 0.24, x, top + 0.9, 0, 8));
      break;
    case 'revivalHall':
      stand();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.push(block(0xfff2b0, 0.1, 0.11, 0.1, Math.cos(a) * 0.38, top + 0.55 + Math.sin(a) * 0.38, 0)); }
      p.push(drum(STEEL, 0.07, 0.07, 0.2, 0, top, 0, 8), block(HULL, 0.12, 0.4, 0.1, 0, top + 0.55, 0));
      break;
    case 'curseHall':
      stand();
      p.push(drum(SOOT, 0.3, 0.45, 0.35, 0, top, 0, 8));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.push(drum(DARK, 0.07, 0, 0.55, Math.cos(a) * 0.42, top + 0.2, Math.sin(a) * 0.42, 4)); }
      g.push(drum(HOT, 0.26, 0.02, 0.5, 0, top + 0.33, 0, 6));
      break;
    default:
      break;
  }
  // The signs of the halls move, each in its own way.
  const moves: Partial<Record<Kind, [Moving['motion'], number]>> = {
    damageHall: ['sweep', 0.8], healthHall: ['spin', 0.7], armourHall: ['spin', 0.5], creditsHall: ['bob', 1.6], 
    pickupHall: ['bob', 2.4], blastHall: ['bob', 1.2], speedHall: ['spin', 2.6], luckHall: ['spin', 1.5], projectileHall: ['sweep', 0.6], revivalHall: ['spin', 1], curseHall: ['flicker', 3],
  };
  const move = moves[kind];
  if (move) sign(move[0], [0, top, 0], move[1]);
  if (kind === 'repairHall') sign('sweep', [-0.25, top, 0], 0.7);
  if (kind === 'cooldownHall') {
    // Only the blades turn.
    const blades = from(parts);
    for (const a of [0.5, 1.55, 2.6]) p.push(block(HULL, 0.76, 0.035, 0.12, 0, top + 0.245, 0, a));
    blades('spin', [0, top, 0], 7);
  }
}

/** The fittings that make a wall look lived in and fought over, round a building of radius r with its roof at y. */
function fittings({ p, g }: Parts, faction: string, accent: number, r: number, y: number, seed: number): void {
  const random = makeRandom(seed);
  const lamp = faction === 'teal' ? MIND : faction === 'violet' ? HOT : WARM;
  const wall = r * (faction === 'teal' ? 0.575 : 0.66), h = y * 0.5;
  // Ladder up the left wall, pipes and a junction box on the right.
  for (const z of [-0.13, 0.13]) p.push(block(STEEL, 0.03, h + 0.3, 0.03, -wall - 0.08, 0.12 + (h + 0.3) / 2, z));
  for (let k = 0.22; k < h + 0.4; k += 0.11) p.push(block(STEEL, 0.03, 0.022, 0.26, -wall - 0.08, k, 0));
  p.push(pipe(RUST, 0.045, r * 0.8, 'z', wall + 0.07, 0.24, -r * 0.08, 6), pipe(STEEL, 0.032, r * 0.7, 'z', wall + 0.07, 0.36, -r * 0.05, 6));
  for (const z of [-r * 0.35, r * 0.18]) p.push(block(DARK, 0.1, 0.34, 0.08, wall + 0.07, 0.29, z));
  p.push(block(PANEL, 0.12, 0.2, 0.22, wall + 0.05, 0.5, r * 0.3));
  g.push(block(lamp, 0.03, 0.04, 0.05, wall + 0.12, 0.54, r * 0.3));
  // Roof vents and hatches round the equipment.
  for (const [x, z] of [[-0.42, -0.34], [0.42, 0.36]] as const) {
    p.push(drum(STEEL, r * 0.09, r * 0.09, 0.09, x * r, y - 0.05, z * r, 10), drum(SOOT, r * 0.065, r * 0.065, 0.015, x * r, y + 0.04, z * r, 10));
  }
  p.push(block(PANEL, r * 0.2, 0.07, r * 0.16, r * 0.4, y - 0.01, -r * 0.34), block(accent, r * 0.2, 0.012, r * 0.03, r * 0.4, y + 0.032, -r * 0.34));
  // An aerial with its warning light.
  p.push(drum(DARK, 0.018, 0.008, 0.75, -r * 0.46, y - 0.05, r * 0.2, 5), block(DARK, 0.2, 0.016, 0.016, -r * 0.46, y + 0.45, r * 0.2));
  g.push(ball(HOT, 0.04, -r * 0.46, y + 0.73, r * 0.2, 6, 4));
  // Sandbags beside the door.
  for (const side of [-1, 1]) for (let row = 0; row < 2; row++) for (let i = 0; i < 2; i++) {
    p.push(block(row ? SAND : 0x877650, 0.19, 0.1, 0.14, side * (r * 0.34 + i * 0.19) + row * 0.05, 0.17 + row * 0.1, r * 0.8, (random() - 0.5) * 0.35));
  }
  // Hazard marks over the door and a floodlight at the corner.
  for (let i = 0; i < 5; i++) p.push(block(i % 2 ? SOOT : 0xe0a526, 0.07, 0.05, 0.03, -0.14 + i * 0.07, 0.12 + h * 1.05, r * 0.7 + 0.19));
  p.push(drum(DARK, 0.028, 0.028, 0.85, r * 0.7, 0.12, r * 0.55, 6), block(DARK, 0.15, 0.09, 0.12, r * 0.7, 0.99, r * 0.55));
  g.push(block(lamp, 0.11, 0.045, 0.13, r * 0.7, 0.955, r * 0.55));
  // A shelled patch with bare ribs, a welded plate and torn armour on the ground.
  p.push(block(SOOT, 0.07, h * 0.75, r * 0.3, wall * 0.98, 0.12 + h * 0.55, -r * 0.34));
  for (const z of [-0.08, 0.07]) p.push(block(RUST, 0.05, h * 0.8, 0.035, wall + 0.03, 0.12 + h * 0.55, -r * (0.34 + z)));
  p.push(block(RUST, 0.04, 0.2, 0.26, -wall - 0.01, 0.4, -r * 0.34));
  for (const dz of [-0.09, 0.09]) for (const dy of [-0.06, 0.06]) p.push(block(DARK, 0.03, 0.03, 0.03, -wall - 0.04, 0.4 + dy, -r * 0.34 + dz));
  for (let i = 0; i < 12; i++) {
    const size = 0.04 + random() * 0.1;
    p.push(block(i % 3 ? PANEL : DARK, size, size * 0.6, size * 1.4, wall + 0.12 + random() * 0.25, 0.13 + random() * 0.05, -r * 0.34 + (random() - 0.5) * 0.5, random() * 6));
  }
}

/** A defence: the faction's footing with its weapon on top, facing +x. */
function defence(parts: Parts, faction: string, kind: Kind, accent: number): void {
  const { p, g } = parts;
  const square = faction === 'violet', body = square ? VEIL : HULL, sides = square ? 4 : faction === 'teal' ? 12 : 8;
  p.push(sided(DARK, sides, 1, 0.94, 0.14, 0, 0, 0), sided(square ? VEIL_DARK : STEEL, sides, 0.72, 0.52, 0.5, 0, 0.14, 0), sided(accent, sides, 0.55, 0.55, 0.07, 0, 0.62, 0));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, x = Math.cos(a) * 0.68, z = Math.sin(a) * 0.68;
    if (faction === 'teal') p.push(drum(PANEL, 0.13, 0.13, 0.35, x, 0.14, z, 8), ball(PANEL, 0.13, x, 0.49, z, 8, 5));
    else if (square) p.push(sided(VEIL_DARK, 4, 0.17, 0.05, 0.6, x, 0.14, z, 0));
    else p.push(block(SAND, 0.32, 0.16, 0.22, x, 0.22, z, -a), block(SAND, 0.26, 0.14, 0.2, x, 0.37, z, -a + 0.15));
  }
  const lamp = faction === 'teal' ? MIND : square ? HOT : WARM;
  g.push(block(lamp, 0.04, 0.09, 0.3, 0.64, 0.36, 0));
  // Ammunition boxes, a cable run, bolts round the footing and a ladder.
  p.push(block(CRATE, 0.26, 0.18, 0.18, -0.72, 0.23, 0.34, 0.5), block(CRATE, 0.2, 0.14, 0.16, -0.7, 0.39, 0.33, 0.2), block(GOLD, 0.22, 0.025, 0.03, -0.72, 0.31, 0.43, 0.5), pipe(SOOT, 0.035, 0.7, 'z', 0.62, 0.18, -0.3, 6));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.push(drum(PANEL, 0.035, 0.035, 0.05, Math.cos(a) * 0.86, 0.14, Math.sin(a) * 0.86, 6)); }
  for (let k = 0.2; k < 0.62; k += 0.1) p.push(block(PANEL, 0.2, 0.022, 0.03, 0, k, 0.66));
  p.push(block(SOOT, 0.04, 0.22, 0.24, -0.6, 0.38, -0.1), block(RUST, 0.05, 0.26, 0.03, -0.62, 0.38, -0.1), drum(DARK, 0.014, 0.008, 0.6, -0.5, 0.62, -0.35, 5));
  g.push(ball(HOT, 0.032, -0.5, 1.23, -0.35, 6, 4));
  const head = from(parts);
  /** The turret house of the gun kinds. */
  const turret = (y: number) => {
    if (faction === 'teal') p.push(pipe(body, 0.32, 0.72, 'x', -0.05, y + 0.12, 0, 10), pipe(DARK, 0.34, 0.08, 'x', -0.3, y + 0.12, 0, 10));
    else if (square) p.push(sided(body, 4, 0.62, 0.42, 0.36, -0.05, y - 0.08, 0), block(VEIL_DARK, 0.4, 0.08, 0.4, -0.1, y + 0.32, 0));
    else p.push(block(body, 0.7, 0.38, 0.66, -0.08, y + 0.11, 0), block(DARK, 0.74, 0.07, 0.7, -0.08, y + 0.33, 0));
    g.push(block(lamp, 0.03, 0.06, 0.24, 0.32, y + 0.2, 0));
    // Hatch, sight, rivets and a patch on the turret.
    p.push(drum(DARK, 0.13, 0.13, 0.06, -0.18, y + 0.36, 0, 8), block(STEEL, 0.16, 0.1, 0.1, 0.08, y + 0.4, 0.2), block(RUST, 0.2, 0.14, 0.02, -0.15, y + 0.1, 0.34));
    for (const x of [-0.32, -0.08, 0.16]) for (const z of [-0.34, 0.34]) p.push(block(PANEL, 0.035, 0.035, 0.035, x, y + 0.26, z));
    g.push(block(COOL, 0.03, 0.05, 0.06, 0.17, y + 0.4, 0.2));
  };
  switch (kind) {
    case 'gunPost':
      turret(0.78);
      for (const z of [-0.18, 0.18]) p.push(pipe(DARK, 0.065, 0.8, 'x', 0.65, 0.86, z, 8), pipe(STEEL, 0.085, 0.14, 'x', 1.02, 0.86, z, 8), pipe(STEEL, 0.09, 0.2, 'x', 0.36, 0.86, z, 8));
      break;
    case 'gatling':
      turret(0.78);
      for (let i = 0; i < 6; i++) p.push(pipe(DARK, 0.038, 0.85, 'x', 0.68, 0.9 + Math.sin(i * 1.047) * 0.13, Math.cos(i * 1.047) * 0.13, 6));
      p.push(pipe(STEEL, 0.19, 0.08, 'x', 0.9, 0.9, 0, 10), block(CRATE, 0.34, 0.3, 0.24, -0.1, 0.86, 0.45), block(GOLD, 0.2, 0.05, 0.2, 0.05, 1.02, 0.38));
      break;
    case 'missileBattery':
      turret(0.78);
      for (const z of [-0.34, 0.34]) {
        p.push(block(CRATE, 0.66, 0.34, 0.34, 0, 1.32, z), block(DARK, 0.06, 0.38, 0.38, -0.34, 1.32, z), block(STEEL, 0.05, 0.37, 0.37, 0.05, 1.32, z));
        for (const dy of [-0.08, 0.08]) for (const dz of [-0.08, 0.08]) { p.push(pipe(SOOT, 0.07, 0.05, 'x', 0.34, 1.32 + dy, z + dz, 8)); g.push(pipe(HOT, 0.035, 0.03, 'x', 0.37, 1.32 + dy, z + dz, 6)); }
      }
      p.push(block(STEEL, 0.14, 0.3, 0.4, 0, 1.18, 0));
      break;
    case 'beamTower': {
      p.push(sided(body, sides, 0.36, 0.2, 1.6, 0, 0.68, 0), block(DARK, 0.55, 0.14, 0.55, 0, 2.3, 0));
      for (const y of [0.95, 1.4, 1.85]) p.push(sided(DARK, sides, 0.48 - y * 0.11, 0.48 - y * 0.11, 0.08, 0, y, 0));
      for (const z of [-0.2, 0.2]) p.push(block(STEEL, 0.5, 0.08, 0.08, 0.2, 2.48, z));
      for (const x of [-0.28, 0.28]) p.push(pipe(RUST, 0.03, 0.5, 'z', x, 0.75, 0, 6), drum(DARK, 0.025, 0.025, 1.4, x, 0.7, -0.1, 5));
      const crystal = from(parts);
      g.push(sided(lamp === WARM ? COOL : lamp, 4, 0.04, 0.2, 0.2, 0.1, 2.4, 0, 0), sided(lamp === WARM ? COOL : lamp, 4, 0.2, 0.04, 0.24, 0.1, 2.6, 0, 0));
      crystal('bob', [0.1, 2.5, 0], 2);
      break;
    }
    default: {
      p.push(drum(STEEL, 0.16, 0.1, 1.7, 0, 0.68, 0, 8));
      for (const [i, y] of [1.0, 1.35, 1.7, 2.0].entries()) p.push(sided(i % 2 ? RUST : DARK, sides, 0.46 - i * 0.07, 0.46 - i * 0.07, 0.09, 0, y, 0));
      for (const a of [0.8, 2.9, 5]) p.push(drum(DARK, 0.04, 0.04, 0.9, Math.cos(a) * 0.4, 0.62, Math.sin(a) * 0.4, 5), block(HULL, 0.09, 0.07, 0.09, Math.cos(a) * 0.4, 1.52, Math.sin(a) * 0.4));
      const orb = from(parts);
      g.push(ball(lamp === WARM ? 0xbfe8ff : lamp, 0.2, 0, 2.5, 0, 10, 8));
      orb('bob', [0, 2.5, 0], 3);
      break;
    }
  }
  // The turreted guns look about them.
  if (kind === 'gunPost' || kind === 'gatling' || kind === 'missileBattery') {
    head('sweep', [0, 0.7, 0], 0.55);
    parts.m[parts.m.length - 1]!.aims = true;
  }
}

export function factionBuilding(faction: string, accent: number, kind: Kind, skin = 0) {
  const parts = newParts();
  const { radius, dps } = KINDS[kind];
  if (dps) defence(parts, faction, kind, accent);
  else {
    const roof = shell(parts, faction, accent, radius);
    fittings(parts, faction, accent, radius, roof, 100 + Object.keys(KINDS).indexOf(kind));
    equipment(parts, kind, accent, roof);
  }
  clutter(parts, radius);
  return wearSkin({ body: merge(parts.p), glow: merge(parts.g), moves: parts.m, smoke: parts.smoke }, accent, skin, radius);
}

/** A model with its moving parts held still in place: for pictures and for copies drawn many at once. */
export function still(model: { body: MeshData; glow: MeshData; moves: Moving[] }): MeshData {
  return merge([model.body, model.glow, ...model.moves.flatMap((m) => [m.mesh, m.glow].flatMap((x) => (x ? [translate(x, ...m.at)] : [])))]);
}
