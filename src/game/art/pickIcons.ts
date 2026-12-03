/** Detailed little models for the level-up cards, pictured with `cameo` like the build panel's buildings. */
import { merge } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';
import { swing } from './clips';
import { weather } from './weather';
import { wornCameo } from '../cameo';
import type { PassiveId, WeaponId } from '../survivor/sim';

const HULL = 0xb4ae9c, PANEL = 0x827e70, DARK = 0x343942, STEEL = 0x707b8a, SOOT = 0x17130f, BRASS = 0xd9ac3a, WOOD = 0x7a4a26, CRATE = 0x6b6a3c;
const RED = 0xc8402c, FIRE = 0xffa02a, HOT = 0xfff2b0, ARC = 0x8fd8ff, CYAN = 0x63e6dc, GREEN = 0x6fd47a;

/** A chain of short blocks from one point to the next, in the upright plane: bolts and wires. */
const stroke = (c: number, pts: [number, number][], t: number, z = 0): MeshData[] => pts.slice(1).map(([x, y], i) => {
  const [ax, ay] = pts[i]!, length = Math.hypot(x - ax, y - ay);
  return swing(block(c, length + t * 0.6, t, t, (ax + x) / 2, (ay + y) / 2, z), (ax + x) / 2, (ay + y) / 2, Math.atan2(y - ay, x - ax));
});
/** A ring of beads lying flat. */
const ring = (c: number, r: number, y: number, size: number, n = 28): MeshData[] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return block(c, size, size * 0.7, size, Math.cos(a) * r, y, Math.sin(a) * r, -a); });

function missile(x: number, y: number, z: number): MeshData[] {
  return [pipe(HULL, 0.1, 0.8, 'x', x, y, z), pipe(RED, 0.104, 0.12, 'x', x + 0.22, y, z), pipe(RED, 0.07, 0.14, 'x', x + 0.46, y, z), pipe(RED, 0.035, 0.1, 'x', x + 0.57, y, z), pipe(DARK, 0.08, 0.08, 'x', x - 0.43, y, z),
    block(STEEL, 0.2, 0.34, 0.025, x - 0.3, y, z), block(STEEL, 0.2, 0.025, 0.34, x - 0.3, y, z), ball(FIRE, 0.09, x - 0.54, y, z), ball(HOT, 0.05, x - 0.65, y, z)];
}

const WEAPON: Record<WeaponId, () => MeshData[]> = {
  gun: () => {
    const p = [block(DARK, 0.7, 0.26, 0.2, 0, 0.5, 0), block(STEEL, 0.5, 0.07, 0.14, -0.02, 0.67, 0), block(SOOT, 0.12, 0.1, 0.06, -0.18, 0.75, 0), block(RED, 0.04, 0.06, 0.04, 0.2, 0.74, 0),
      swing(block(WOOD, 0.16, 0.38, 0.17, -0.24, 0.22, 0), -0.24, 0.4, -0.25), swing(block(CRATE, 0.16, 0.4, 0.13, 0.12, 0.2, 0), 0.12, 0.4, 0.15), block(STEEL, 0.2, 0.2, 0.22, -0.44, 0.5, 0), block(BRASS, 0.12, 0.06, 0.215, 0.08, 0.52, 0)];
    for (const [y, z] of [[0.56, -0.05], [0.56, 0.05], [0.46, 0]] as const) p.push(pipe(STEEL, 0.045, 0.55, 'x', 0.6, y, z), pipe(SOOT, 0.03, 0.04, 'x', 0.89, y, z));
    p.push(pipe(DARK, 0.12, 0.06, 'x', 0.75, 0.52, 0), ball(HOT, 0.07, 1.0, 0.52, 0), block(FIRE, 0.2, 0.04, 0.04, 1.06, 0.52, 0));
    for (let i = 0; i < 4; i++) p.push(pipe(BRASS, 0.035, 0.14, 'x', -0.35 + i * 0.12, 0.06, 0.3 + (i % 2) * 0.08));
    return p;
  },
  cannon: () => {
    const p = [block(CRATE, 0.7, 0.2, 0.6, -0.1, 0.3, 0), block(HULL, 0.42, 0.34, 0.4, -0.16, 0.56, 0), pipe(STEEL, 0.15, 0.4, 'x', 0.2, 0.6, 0), pipe(DARK, 0.1, 0.8, 'x', 0.6, 0.6, 0), pipe(STEEL, 0.14, 0.16, 'x', 1.02, 0.6, 0), pipe(SOOT, 0.08, 0.03, 'x', 1.11, 0.6, 0), block(RED, 0.1, 0.05, 0.41, -0.16, 0.75, 0)];
    for (const z of [-0.36, 0.36]) p.push(pipe(SOOT, 0.24, 0.1, 'z', -0.1, 0.24, z), pipe(STEEL, 0.14, 0.12, 'z', -0.1, 0.24, z), pipe(BRASS, 0.05, 0.14, 'z', -0.1, 0.24, z));
    for (const x of [-0.55, -0.36]) p.push(drum(BRASS, 0.07, 0.07, 0.24, x, 0, 0.55), drum(RED, 0.07, 0.01, 0.12, x, 0.24, 0.55));
    return p;
  },
  lightning: () => {
    const p = [drum(DARK, 0.34, 0.28, 0.14, 0, 0, 0), drum(STEEL, 0.14, 0.1, 0.5, 0, 0.14, 0)];
    for (let i = 0; i < 4; i++) p.push(drum(0xb0622c, 0.24 - i * 0.025, 0.24 - i * 0.025, 0.06, 0, 0.22 + i * 0.11, 0));
    p.push(ball(ARC, 0.17, 0, 0.8, 0), ...stroke(HOT, [[0.1, 0.9], [0.3, 1.12], [0.34, 0.94], [0.62, 1.1]], 0.05), ...stroke(ARC, [[-0.1, 0.9], [-0.38, 1.0], [-0.32, 0.78], [-0.6, 0.68]], 0.05), ...stroke(ARC, [[0.14, 0.76], [0.4, 0.62], [0.36, 0.46], [0.56, 0.3]], 0.04, 0.1), ball(HOT, 0.06, 0.64, 1.11, 0), ball(HOT, 0.05, -0.61, 0.68, 0));
    return p;
  },
  missiles: () => [...missile(0.05, 0.72, -0.28), ...missile(0.2, 0.46, 0.02), ...missile(-0.05, 0.2, 0.32)],
  beam: () => {
    const p = [block(DARK, 0.5, 0.36, 0.34, -0.42, 0.42, 0), block(HULL, 0.36, 0.12, 0.3, -0.44, 0.66, 0), block(STEEL, 0.14, 0.24, 0.12, -0.45, 0.12, 0), pipe(STEEL, 0.1, 0.4, 'x', 0.02, 0.44, 0)];
    for (const x of [-0.08, 0.06, 0.2]) p.push(pipe(CYAN, 0.15, 0.04, 'x', x, 0.44, 0));
    p.push(ball(HOT, 0.12, 0.28, 0.44, 0), pipe(CYAN, 0.06, 0.8, 'x', 0.72, 0.44, 0), pipe(HOT, 0.03, 0.9, 'x', 0.78, 0.5, 0), ball(CYAN, 0.1, 1.14, 0.44, 0));
    return p;
  },
  aura: () => [drum(DARK, 0.3, 0.24, 0.16, 0, 0, 0), drum(HULL, 0.16, 0.12, 0.18, 0, 0.16, 0), ball(HOT, 0.17, 0, 0.46, 0), ball(FIRE, 0.1, 0, 0.66, 0), ...ring(FIRE, 0.45, 0.3, 0.07), ...ring(BRASS, 0.68, 0.14, 0.06, 36), ...ring(RED, 0.9, 0.02, 0.05, 44)],
  drones: () => {
    const p: MeshData[] = [block(HULL, 0.5, 0.2, 0.36, 0, 0.5, 0), block(RED, 0.24, 0.05, 0.37, -0.06, 0.62, 0), ball(SOOT, 0.12, 0.2, 0.4, 0), ball(CYAN, 0.05, 0.31, 0.4, 0), pipe(SOOT, 0.03, 0.4, 'x', 0.3, 0.34, 0.1)];
    for (const x of [-1, 1]) for (const z of [-1, 1]) p.push(block(STEEL, 0.48, 0.05, 0.06, x * 0.25, 0.54, z * 0.25, -x * z * 0.785), drum(DARK, 0.07, 0.07, 0.14, x * 0.42, 0.5, z * 0.42), block(PANEL, 0.46, 0.016, 0.05, x * 0.42, 0.67, z * 0.42, x), block(PANEL, 0.05, 0.016, 0.46, x * 0.42, 0.67, z * 0.42, x), ball(BRASS, 0.03, x * 0.42, 0.69, z * 0.42));
    return p;
  },
  bombs: () => [ball(DARK, 0.4, 0, 0.4, 0, 18, 12), drum(RED, 0.405, 0.405, 0.08, 0, 0.36, 0), drum(STEEL, 0.15, 0.13, 0.16, 0, 0.74, 0), ...stroke(WOOD, [[0, 0.9], [0.1, 1.02], [0.28, 1.04], [0.34, 1.14]], 0.04), ball(FIRE, 0.09, 0.36, 1.18, 0), ball(HOT, 0.05, 0.38, 1.22, 0.06),
    ...[-0.25, 0, 0.25].map((z) => block(BRASS, 0.07, 0.09, 0.09, 0.39, 0.38, z))],
  rockets: () => {
    const p: MeshData[] = [drum(HULL, 0.2, 0.2, 0.62, 0, 0.5, 0), drum(RED, 0.2, 0.01, 0.36, 0, 1.12, 0), drum(RED, 0.205, 0.205, 0.1, 0, 0.88, 0), drum(DARK, 0.12, 0.17, 0.1, 0, 0.4, 0), ball(CYAN, 0.06, 0.15, 0.76, 0.13),
      drum(FIRE, 0.02, 0.15, 0.26, 0, 0.14, 0), drum(HOT, 0.01, 0.08, 0.2, 0, 0.2, 0)];
    for (const s of [-1, 1]) p.push(block(STEEL, 0.2, 0.3, 0.04, s * 0.24, 0.56, 0), block(STEEL, 0.04, 0.3, 0.2, 0, 0.56, s * 0.24));
    for (const [x, z] of [[0.3, 0.2], [-0.2, 0.3], [0.2, -0.3], [-0.32, -0.1], [0.05, 0.36]] as const) p.push(ball(PANEL, 0.14, x, 0.08, z));
    return p;
  },
};

const PASSIVE: Record<PassiveId, () => MeshData[]> = {
  // Plating: layered armour with a red cross.
  health: () => [block(DARK, 0.16, 0.92, 0.86, 0, 0.5, 0), block(HULL, 0.08, 0.78, 0.72, 0.11, 0.5, 0), block(RED, 0.05, 0.5, 0.17, 0.17, 0.5, 0), block(RED, 0.05, 0.17, 0.5, 0.175, 0.5, 0),
    ...[-0.3, 0.3].flatMap((z) => [0.19, 0.81].map((y) => ball(BRASS, 0.045, 0.16, y, z)))],
  // Drive: a wheel at speed.
  speed: () => {
    const p = [pipe(SOOT, 0.44, 0.26, 'z', 0.1, 0.46, 0, 20), pipe(HULL, 0.26, 0.28, 'z', 0.1, 0.46, 0, 16), pipe(DARK, 0.18, 0.3, 'z', 0.1, 0.46, 0), pipe(BRASS, 0.07, 0.34, 'z', 0.1, 0.46, 0)];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.push(swing(block(DARK, 0.12, 0.09, 0.28, 0.1 + Math.cos(a) * 0.46, 0.46 + Math.sin(a) * 0.46, 0), 0.1 + Math.cos(a) * 0.46, 0.46 + Math.sin(a) * 0.46, a)); }
    for (const [y, l] of [[0.7, 0.4], [0.48, 0.55], [0.26, 0.35]] as const) p.push(block(CYAN, l, 0.05, 0.05, -0.45 - l / 2, y, 0.12));
    return p;
  },
  // Learning: a field manual and a star.
  experience: () => [block(RED, 0.8, 0.08, 0.6, 0, 0.04, 0), block(HOT, 0.74, 0.12, 0.54, 0.02, 0.14, 0), block(RED, 0.8, 0.08, 0.6, 0, 0.24, 0), block(BRASS, 0.2, 0.02, 0.2, 0.05, 0.29, 0, 0.785),
    ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 + Math.PI / 2; return stroke(BRASS, [[0, 0.7], [Math.cos(a) * 0.32, 0.7 + Math.sin(a) * 0.32]], 0.1); }).flat(), ball(HOT, 0.12, 0, 0.7, 0.03)],
  // Magnet: a horseshoe drawing ore in.
  pickup: () => {
    const p: MeshData[] = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; p.push(ball(RED, 0.13, Math.cos(a) * 0.32, 0.5 + Math.sin(a) * 0.32, 0)); }
    for (const x of [-0.32, 0.32]) p.push(block(RED, 0.25, 0.3, 0.25, x, 0.62, 0), block(HULL, 0.26, 0.18, 0.26, x, 0.84, 0));
    for (const [x, y, s] of [[0, 1.12, 0.14], [-0.28, 1.2, 0.1], [0.3, 1.16, 0.09]] as const) p.push(swing(block(CYAN, s, s, s, x, y, 0), x, y, 0.785));
    return p;
  },
  // Loader: a rack of shells under a dial.
  cooldown: () => {
    const p: MeshData[] = [pipe(BRASS, 0.34, 0.12, 'z', 0, 0.78, -0.1, 24), pipe(HOT, 0.27, 0.14, 'z', 0, 0.78, -0.1, 24), ...stroke(SOOT, [[0, 0.78], [0, 0.99]], 0.04, 0), ...stroke(RED, [[0, 0.78], [0.17, 0.7]], 0.04, 0.01), ball(SOOT, 0.045, 0, 0.78, 0.01), block(STEEL, 0.1, 0.1, 0.08, 0, 1.15, -0.1)];
    for (let i = 0; i < 4; i++) p.push(drum(BRASS, 0.08, 0.08, 0.26, -0.3 + i * 0.2, 0.08, 0.14), drum(PANEL, 0.08, 0.02, 0.14, -0.3 + i * 0.2, 0.34, 0.14));
    p.push(block(DARK, 0.86, 0.1, 0.26, 0, 0.05, 0.14));
    return p;
  },
  // Charge: a bound bundle of explosive.
  blast: () => {
    const p: MeshData[] = [];
    for (const [z, y] of [[-0.19, 0.18], [0, 0.18], [0.19, 0.18], [-0.095, 0.35], [0.095, 0.35]] as const) p.push(pipe(RED, 0.095, 0.85, 'x', 0, y, z), pipe(BRASS, 0.099, 0.06, 'x', 0.34, y, z), pipe(HOT, 0.04, 0.04, 'x', 0.44, y, z));
    for (const x of [-0.22, 0.14]) p.push(block(DARK, 0.09, 0.4, 0.6, x, 0.27, 0));
    p.push(block(STEEL, 0.28, 0.14, 0.3, -0.04, 0.53, 0), block(GREEN, 0.14, 0.03, 0.12, -0.06, 0.61, 0), ...stroke(SOOT, [[0.1, 0.55], [0.34, 0.68], [0.5, 0.5], [0.46, 0.36]], 0.035), ball(FIRE, 0.06, -0.14, 0.64, 0.08));
    return p;
  },
  // Repair kit: a case with a green cross.
  regen: () => [block(HULL, 0.5, 0.52, 0.8, 0, 0.3, 0), block(DARK, 0.52, 0.07, 0.82, 0, 0.45, 0), block(GREEN, 0.04, 0.3, 0.1, 0.27, 0.24, 0), block(GREEN, 0.045, 0.1, 0.3, 0.27, 0.24, 0),
    ...[-0.18, 0.18].map((z) => block(DARK, 0.08, 0.18, 0.07, 0, 0.64, z)), block(DARK, 0.09, 0.07, 0.43, 0, 0.74, 0), ...[-0.28, 0.28].map((z) => block(BRASS, 0.05, 0.12, 0.09, 0.27, 0.46, z))],
};

/** Repair: a spanner across a bolted plate. */
const heal = (): MeshData[] => [drum(DARK, 0.5, 0.5, 0.08, 0, 0, 0, 8), drum(GREEN, 0.4, 0.4, 0.03, 0, 0.08, 0, 8), block(HULL, 0.8, 0.1, 0.15, -0.05, 0.18, 0, 0.6),
  ...[[0.34, -0.27], [-0.43, 0.26]].flatMap(([x, z]) => [drum(HULL, 0.17, 0.17, 0.11, x!, 0.13, z!, 12), drum(SOOT, 0.07, 0.07, 0.115, x!, 0.131, z!, 6)]),
  ...[[0.28, 0.28], [-0.2, -0.32]].map(([x, z]) => drum(BRASS, 0.08, 0.08, 0.1, x!, 0.11, z!, 6))];

export function pickModel(id: WeaponId | PassiveId | 'heal'): MeshData {
  const parts = id === 'heal' ? heal() : id in WEAPON ? WEAPON[id as WeaponId]() : PASSIVE[id as PassiveId]();
  // Battle-worn like the field's models; the cutting also lets it paint in the right order.
  return weather(merge(parts), 5, 0.4);
}

/** The picture for a level-up card. */
export const pickPicture = (id: WeaponId | PassiveId | 'heal'): HTMLCanvasElement => wornCameo(pickModel(id), id, 64);
