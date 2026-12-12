/** Vehicles and the motor works for matches, built from simple parts in each faction's colours. First look; to be redrawn smooth in Blender once the style is approved. Models face along +x. */
import { merge } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';

type Style = 'amber' | 'teal' | 'violet';
export const styleOf = (faction: string): Style => (faction === 'teal' ? 'teal' : faction === 'violet' ? 'violet' : 'amber');

export interface Palette { hull: number; plate: number; dark: number; glow: number }
export const PALETTE: Record<Style, Palette> = {
  amber: { hull: 0x7d8490, plate: 0xc9a14a, dark: 0x2a2d33, glow: 0xffc766 },
  teal: { hull: 0x2f2926, plate: 0x4a3f3a, dark: 0x15120f, glow: 0xff6a2a },
  violet: { hull: 0x30284a, plate: 0x5a4c86, dark: 0x16121f, glow: 0xb9a6f0 },
};

/** Two tracks with wheels, and a hull between them. */
function chassis(p: Palette, length: number, width: number, height: number): MeshData[] {
  const out: MeshData[] = [];
  for (const s of [-1, 1]) {
    out.push(block(p.dark, length, 0.32, 0.3, 0, 0.22, s * (width / 2)));
    for (let i = 0; i < 4; i++) out.push(drum(p.plate, 0.17, 0.17, 0.34, -length * 0.38 + (i * length * 0.76) / 3, 0.2, s * (width / 2), 10));
  }
  out.push(block(p.hull, length * 0.92, height, width * 0.82, 0, 0.35 + height / 2, 0), block(p.plate, length * 0.7, 0.06, width * 0.86, 0, 0.35 + height * 0.55, 0));
  return out;
}

export function tank(faction: string, accent: number): MeshData {
  const p = PALETTE[styleOf(faction)], parts = chassis(p, 1.7, 1.0, 0.34);
  parts.push(drum(p.hull, 0.36, 0.3, 0.26, 0.05, 0.69, 0, 10), pipe(p.dark, 0.06, 1.1, 'x', 0.75, 0.84, 0, 8), block(accent, 0.3, 0.05, 0.3, -0.05, 0.96, 0));
  return merge(parts);
}

export function mortar(faction: string, accent: number): MeshData {
  const p = PALETTE[styleOf(faction)], parts = chassis(p, 1.5, 0.95, 0.3);
  parts.push(block(p.plate, 0.6, 0.1, 0.6, -0.2, 0.7, 0), block(accent, 0.18, 0.04, 0.18, -0.4, 0.78, 0.2));
  // A short fat tube raised on a stand, pointing up and forward.
  parts.push(pipe(p.dark, 0.16, 0.9, 'x', 0.25, 0.95, 0, 10), block(p.dark, 0.2, 0.3, 0.12, -0.1, 0.8, 0.22), block(p.dark, 0.2, 0.3, 0.12, -0.1, 0.8, -0.22));
  return merge(parts);
}

export function flakWagon(faction: string, accent: number): MeshData {
  const p = PALETTE[styleOf(faction)], parts = chassis(p, 1.6, 1.0, 0.3);
  parts.push(block(p.plate, 0.7, 0.14, 0.7, 0, 0.74, 0), drum(p.hull, 0.3, 0.25, 0.25, 0, 0.8, 0, 8), block(accent, 0.12, 0.3, 0.12, -0.3, 0.9, 0));
  for (const s of [-1, 1]) parts.push(pipe(p.dark, 0.045, 0.9, 'x', 0.4, 1.0, s * 0.16, 6));
  return merge(parts);
}

export function mule(faction: string, accent: number): MeshData {
  const p = PALETTE[styleOf(faction)], parts = chassis(p, 2.0, 1.1, 0.4);
  parts.push(block(p.plate, 1.1, 0.5, 0.9, -0.3, 0.9, 0), block(p.dark, 0.5, 0.35, 0.8, 0.6, 0.8, 0), block(p.glow, 0.04, 0.12, 0.6, 0.86, 0.9, 0), block(accent, 0.5, 0.06, 0.2, -0.3, 1.18, 0));
  return merge(parts);
}

/** A broad hangar with a roller door, a gantry and a stack. Radius about 2. */
export function motorWorks(faction: string, accent: number): MeshData {
  const style = styleOf(faction), p = PALETTE[style], parts: MeshData[] = [];
  parts.push(block(p.dark, 3.8, 0.2, 3.4, 0, 0.1, 0), block(p.hull, 3.4, 1.5, 3.0, 0, 0.95, 0), block(p.plate, 3.5, 0.14, 3.1, 0, 1.75, 0));
  parts.push(block(p.dark, 2.0, 1.1, 0.12, 1.5, 0.75, 0), block(p.glow, 1.9, 0.05, 0.14, 1.5, 1.38, 0));
  if (style === 'amber') for (let i = -1; i <= 1; i++) parts.push(block(p.plate, 0.1, 1.5, 0.1, 1.55, 0.95, i * 0.6 + 0.3));
  parts.push(drum(p.dark, 0.3, 0.24, 1.8, -1.0, 1.8, -0.9, 8), drum(p.glow, 0.25, 0.25, 0.06, -1.0, 3.55, -0.9, 8), block(accent, 0.7, 0.12, 0.5, -0.5, 1.88, 0.8));
  if (style === 'violet') parts.push(drum(p.glow, 0.22, 0, 1.2, 0.4, 1.8, -0.8, 5), ball(accent, 0.18, 0.4, 3.1, -0.8));
  return merge(parts);
}
