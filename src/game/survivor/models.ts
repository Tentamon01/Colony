import { hex, merge, sphere, box, translate } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum, pipe } from '../art/shapes';

/** A person on foot, front towards +x. */
function walker(body: number, trim: number): MeshData {
  return merge([
    block(0x30343c, 0.22, 0.5, 0.18, 0, 0.25, -0.15), block(0x30343c, 0.22, 0.5, 0.18, 0, 0.25, 0.15),
    block(body, 0.42, 0.55, 0.55, 0, 0.78, 0), block(trim, 0.2, 0.4, 0.4, -0.3, 0.82, 0),
    ball(0xd9d3c3, 0.22, 0, 1.28, 0), block(0x3f8fa3, 0.08, 0.1, 0.28, 0.2, 1.3, 0),
    pipe(0x30343c, 0.07, 0.7, 'x', 0.35, 0.8, 0.28, 8),
  ]);
}

function buggy(body: number, trim: number): MeshData {
  const p = [block(body, 1.2, 0.35, 0.7, 0, 0.55, 0), block(trim, 0.5, 0.3, 0.6, -0.2, 0.85, 0), drum(0x6f7885, 0.2, 0.18, 0.2, 0.2, 0.72, 0, 10), pipe(0x30343c, 0.07, 0.8, 'x', 0.65, 0.85, 0, 8)];
  for (const x of [-0.42, 0.42]) for (const z of [-0.45, 0.45]) p.push(pipe(0x30343c, 0.27, 0.22, 'z', x, 0.27, z, 12));
  return merge(p);
}

export const playerModel = (vehicle: boolean, accent: number): MeshData => (vehicle ? buggy(0xd9d3c3, accent) : walker(accent, 0xd9d3c3));

/** Enemies are one creature-like machine per tier, sized to a radius of 1 and scaled when drawn. */
export function enemyModel(tier: number, army: number): MeshData {
  // The army's colour, darker for the heavier tiers.
  const [r, g, b] = hex(army).map((v) => v * (1 - tier * 0.07)) as [number, number, number];
  const legs = 4 + (tier % 3) * 2;
  const parts = [translate(sphere(0.75, 8, 6, [r, g, b]), 0, 0.9, 0), translate(box(0.3, 0.25, 0.7, hex(0xffd24a)), 0.65, 1.05, 0)];
  for (let i = 0; i < legs; i++) {
    const a = ((i + 0.5) / legs) * Math.PI * 2;
    parts.push(block(0x24202a, 0.18, 0.8, 0.18, Math.cos(a) * 0.8, 0.4, Math.sin(a) * 0.8));
  }
  for (let i = 0; i < Math.floor(tier / 2); i++) parts.push(drum(0xd8cdb8, 0.16, 0, 0.6, -0.3 + i * 0.25, 1.5, 0, 6));
  return merge(parts);
}
