/** Walls for matches: a body that runs from tile to tile, with a tower wherever the wall ends, turns or branches, and gates between two towers. First look; to be redrawn smooth in Blender once the style is approved. */
import { merge, rotateY, translate } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum } from './shapes';

/** The eight ways a wall piece can join the next one, as steps on the tile grid. */
export const WALL_DIRS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** Whether a piece with these joins needs a tower: at an end, a turn, or a branch; not along a straight run. */
export function needsTower(mask: number): boolean {
  const dirs = WALL_DIRS.filter((_, i) => mask & (1 << i));
  if (dirs.length !== 2) return true;
  const [a, b] = dirs as [readonly [number, number], readonly [number, number]];
  const dot = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]));
  return dot > -0.7;
}

const STEEL = 0x5d6572, BRASS = 0xc9a14a, DARK = 0x2a2d33, STONE = 0x8d8a82, SLAG = 0x24201e, EMBER = 0xff6a2a, GLASS = 0xb9a6f0, NIGHT = 0x2c2540, WOOD = 0x6b4a2b, CHAR = 0x2a2220, BONE = 0xcfc8e8;

type Style = 'amber' | 'teal' | 'violet';
const styleOf = (faction: string): Style => (faction === 'teal' ? 'teal' : faction === 'violet' ? 'violet' : 'amber');
const rowOf = (n: number, f: (i: number) => MeshData): MeshData[] => Array.from({ length: n }, (_, i) => f(i));

/** A stretch of wall `len` long along local x, from x = 0. */
function run(style: Style, stone: boolean, len: number): MeshData[] {
  const h = stone ? 1.5 : 0.95, w = stone ? 0.52 : 0.3, p: MeshData[] = [];
  if (!stone) {
    const colour = style === 'teal' ? CHAR : style === 'violet' ? BONE : WOOD, tip = style === 'teal' ? EMBER : style === 'violet' ? GLASS : colour;
    const n = Math.max(3, Math.round(len / 0.16));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * len, up = (i % 3) * 0.08, z = i % 2 ? 0.06 : -0.06;
      p.push(drum(colour, 0.09, 0.07, h - 0.15 + up, x, 0, z, 6), drum(tip, 0.075, 0, 0.3, x, h - 0.15 + up, z, 6));
    }
    p.push(block(colour, len, 0.07, 0.07, len / 2, 0.35, 0), block(colour, len, 0.07, 0.07, len / 2, 0.7, 0));
    return p;
  }
  const merlons = (n: number, f: (x: number) => MeshData) => rowOf(n, (i) => f(((i + 0.5) / n) * len));
  if (style === 'amber') {
    p.push(block(STONE, len, h, w, len / 2, h / 2, 0), block(BRASS, len, 0.07, w + 0.06, len / 2, h * 0.55, 0), block(DARK, len, 0.1, w + 0.1, len / 2, 0.05, 0));
    p.push(...merlons(Math.max(2, Math.round(len / 0.34)), (x) => block(STONE, 0.17, 0.2, w, x, h + 0.1, 0)));
  } else if (style === 'teal') {
    p.push(block(SLAG, len, h, w, len / 2, h / 2, 0), block(EMBER, len, 0.06, w + 0.04, len / 2, h * 0.6, 0), block(DARK, len, 0.12, w + 0.1, len / 2, 0.06, 0));
    p.push(...merlons(Math.max(2, Math.round(len / 0.3)), (x) => drum(STEEL, 0.07, 0, 0.32, x, h, 0, 4)));
  } else {
    p.push(block(NIGHT, len, h, w, len / 2, h / 2, 0), block(GLASS, len, 0.05, w + 0.04, len / 2, h * 0.6, 0), block(DARK, len, 0.1, w + 0.1, len / 2, 0.05, 0));
    p.push(...merlons(Math.max(2, Math.round(len / 0.36)), (x) => drum(GLASS, 0.08, 0, 0.3 + (Math.round(x * 10) % 2) * 0.18, x, h, 0, 5)));
  }
  return p;
}

/** A tower standing at local (0, 0). */
function tower(style: Style, accent: number, stone: boolean): MeshData[] {
  const p: MeshData[] = [];
  if (!stone) {
    const colour = style === 'teal' ? CHAR : style === 'violet' ? BONE : WOOD, tip = style === 'teal' ? EMBER : style === 'violet' ? GLASS : colour;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.push(drum(colour, 0.11, 0.09, 1.45, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 6), drum(tip, 0.09, 0, 0.34, Math.cos(a) * 0.3, 1.45, Math.sin(a) * 0.3, 6)); }
    p.push(drum(colour, 0.3, 0.3, 0.1, 0, 1.0, 0, 8));
    return p;
  }
  if (style === 'amber') {
    p.push(block(STONE, 0.95, 2.1, 0.95, 0, 1.05, 0), block(BRASS, 1.02, 0.09, 1.02, 0, 1.4, 0), block(DARK, 1.04, 0.14, 1.04, 0, 0.07, 0), block(DARK, 1.0, 0.12, 1.0, 0, 2.12, 0));
    for (const [x, z] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]] as const) p.push(block(STONE, 0.24, 0.3, 0.24, x, 2.3, z));
    p.push(block(accent, 0.1, 0.5, 0.05, 0, 2.5, 0), block(0x1a1a1f, 0.18, 0.35, 0.04, 0, 1.15, 0.48));
  } else if (style === 'teal') {
    p.push(drum(SLAG, 0.56, 0.48, 2.1, 0, 0, 0, 8), drum(EMBER, 0.565, 0.565, 0.08, 0, 1.3, 0, 8), drum(DARK, 0.6, 0.6, 0.12, 0, 2.1, 0, 8));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.push(drum(STEEL, 0.09, 0, 0.5, Math.cos(a) * 0.4, 2.2, Math.sin(a) * 0.4, 5)); }
    p.push(drum(EMBER, 0.18, 0.02, 0.3, 0, 2.2, 0, 6));
  } else {
    p.push(drum(NIGHT, 0.55, 0.45, 0.8, 0, 0, 0, 7));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.push(drum(GLASS, 0.14, 0, 1.6 + (i % 2) * 0.5, Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3, 5)); }
    p.push(drum(accent, 0.2, 0, 2.5, 0, 0.7, 0, 5), ball(accent, 0.12, 0, 0.95, 0.32));
  }
  return p;
}

/** One wall piece at the middle of its tile: a stretch of wall towards each neighbour it joins, and a tower if it needs one. */
export function wallLink(faction: string, accent: number, stone: boolean, mask: number): MeshData {
  const style = styleOf(faction), parts: MeshData[] = [];
  WALL_DIRS.forEach(([dx, dz], i) => {
    if (!(mask & (1 << i))) return;
    parts.push(rotateY(merge(run(style, stone, Math.hypot(dx, dz) / 2 + 0.04)), Math.atan2(-dz, dx)));
  });
  if (needsTower(mask)) parts.push(...tower(style, accent, stone));
  return merge(parts);
}

/** A gate spans three tiles along local x: a tower on each outer tile, a lintel across the top, the way between open, and a short run of wall at each end to meet the wall beyond. */
export function gateSpan(faction: string, accent: number, stone: boolean): MeshData {
  const style = styleOf(faction), h = stone ? 2.1 : 1.4, parts: MeshData[] = [];
  for (const s of [-1, 1]) {
    parts.push(...tower(style, accent, stone).map((m) => translate(m, s, 0, 0)));
    parts.push(translate(rotateY(merge(run(style, stone, 0.54)), s > 0 ? 0 : Math.PI), s, 0, 0));
  }
  parts.push(block(accent, 2.0, 0.18, 0.34, 0, h + 0.15, 0), block(style === 'violet' ? GLASS : STEEL, 1.8, 0.1, 0.24, 0, h - 0.05, 0));
  // Raised bars hanging in the doorway, so it reads as a gate that is open.
  for (let i = -3; i <= 3; i++) parts.push(block(STEEL, 0.04, 0.4, 0.04, i * 0.22, h - 0.3, 0));
  return merge(parts);
}
