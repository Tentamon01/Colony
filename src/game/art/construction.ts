/**
 * A building going up: the finished model cut off at the height built so far, inside a scaffold with a hazard-striped
 * work deck that climbs with it. The scene swaps these stages in as the building time runs.
 */
import { box, hex, merge, translate } from '@engine/index';
import type { MeshData } from '@engine/index';
import { skin } from './surface';

/** The part of a mesh below height h: triangles crossing it are cut, not dropped, so the top edge is clean. */
export function clipBelow(mesh: MeshData, h: number): MeshData {
  const streams = [
    { from: mesh.positions, size: 3, out: [] as number[] },
    ...(mesh.normals ? [{ from: mesh.normals, size: 3, out: [] as number[] }] : []),
    ...(mesh.colors ? [{ from: mesh.colors, size: 3, out: [] as number[] }] : []),
    ...(mesh.uvs ? [{ from: mesh.uvs, size: 2, out: [] as number[] }] : []),
  ];
  const count = mesh.indices ? mesh.indices.length : mesh.positions.length / 3;
  const vertex = (i: number) => (mesh.indices ? mesh.indices[i]! : i);
  const y = (v: number) => mesh.positions[v * 3 + 1]!;
  for (let t = 0; t + 2 < count; t += 3) {
    const tri = [vertex(t), vertex(t + 1), vertex(t + 2)];
    // The kept corners in order, with a new one wherever an edge crosses the cut: [from, to, how far along].
    const kept: [number, number, number][] = [];
    for (let k = 0; k < 3; k++) {
      const a = tri[k]!, b = tri[(k + 1) % 3]!;
      const inA = y(a) <= h, inB = y(b) <= h;
      if (inA) kept.push([a, a, 0]);
      if (inA !== inB) kept.push([a, b, (h - y(a)) / (y(b) - y(a))]);
    }
    for (let k = 1; k + 1 < kept.length; k++) {
      for (const [a, b, f] of [kept[0]!, kept[k]!, kept[k + 1]!]) {
        for (const s of streams) for (let j = 0; j < s.size; j++) s.out.push(s.from[a * s.size + j]! * (1 - f) + s.from[b * s.size + j]! * f);
      }
    }
  }
  const out: MeshData = { positions: new Float32Array(streams[0]!.out) };
  let n = 1;
  if (mesh.normals) out.normals = new Float32Array(streams[n++]!.out);
  if (mesh.colors) out.colors = new Float32Array(streams[n++]!.out);
  if (mesh.uvs) out.uvs = new Float32Array(streams[n]!.out);
  return out;
}

/** The highest point of a mesh. */
export function heightOf(mesh: MeshData): number {
  let top = 0;
  for (let i = 1; i < mesh.positions.length; i += 3) top = Math.max(top, mesh.positions[i]!);
  return top;
}

const STEEL = hex(0x6d6a66), DARK = hex(0x3a3835), HAZARD = hex(0xd9a21b);

/**
 * Four posts round a footprint of radius r, rails at each floor reached, and a work deck edge at height h in
 * yellow and black. The pad under it is there from the start.
 */
export function scaffold(r: number, h: number, top: number): MeshData {
  const a = r * 0.92, parts: MeshData[] = [];
  const bar = (color: typeof STEEL, w: number, tall: number, d: number, x: number, y: number, z: number) => parts.push(translate(box(w, tall, d, color), x, y, z));
  bar(DARK, a * 2.15, 0.06, a * 2.15, 0, 0.03, 0);  // The foundation pad.
  const reach = Math.min(top + 0.35, h + 0.55);
  for (const x of [-a, a]) for (const z of [-a, a]) {
    bar(STEEL, 0.07, reach, 0.07, x, reach / 2, z);
    bar(HAZARD, 0.14, 0.08, 0.14, x, reach, z);
  }
  for (let y = 0.7; y < h; y += 0.7) {
    for (const side of [-a, a]) { bar(STEEL, a * 2, 0.04, 0.04, 0, y, side); bar(STEEL, 0.04, 0.04, a * 2, side, y, 0); }
  }
  // The deck edge, in alternating blocks.
  const blocks = Math.max(6, Math.round(a * 6)), step = (a * 2) / blocks;
  for (let i = 0; i < blocks; i++) {
    const at = -a + step * (i + 0.5), color = i % 2 ? DARK : HAZARD;
    for (const side of [-a, a]) { bar(color, step, 0.09, 0.09, at, h + 0.05, side); bar(color, 0.09, 0.09, step, side, h + 0.05, at); }
  }
  return skin(merge(parts));
}
