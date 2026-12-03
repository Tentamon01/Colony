/** The skin of built things: riveted armour plates, drawn in code, and the uvs that lay it on any model. */
import { makeRandom } from '@engine/index';
import type { MeshData } from '@engine/index';

/** World units covered by one repeat of the picture. */
const TILE = 1.6;

/** Light grey, so that it shades the model's own colours: seams, rivets, patches, chips and streaks. */
export function plating(seed = 3): HTMLCanvasElement {
  const size = 256, random = makeRandom(seed);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const fill = (v: number, x: number, y: number, w: number, h: number, a = 1) => {
    g.fillStyle = `rgba(${v},${v},${v},${a})`;
    g.fillRect(x, y, w, h);
  };
  fill(225, 0, 0, size, size);
  const row = size / 4;
  for (let j = 0; j < 4; j++) {
    let x = -Math.floor(random() * 60);
    const first = x + size;
    while (x < first) {
      const w = Math.min(first - x, 60 + Math.floor(random() * 70)), y = j * row;
      const tone = 200 + Math.floor(random() * 55);
      for (const o of [0, size]) {
        fill(tone, x + o, y, w, row);
        fill(70, x + o, y, w, 5);
        fill(70, x + o, y, 5, row);
        fill(255, x + o + 5, y + 5, w - 5, 3);
        fill(150, x + o + 5, y + row - 4, w - 5, 4);
        for (const rx of [11, w - 10]) for (const ry of [11, row - 11]) {
          fill(110, x + o + rx, y + ry, 6, 6);
          fill(255, x + o + rx, y + ry, 3, 3);
        }
      }
      x += w;
    }
  }
  // Streaks running down from the seams, then chips out of the paint.
  for (let i = 0; i < 45; i++) fill(60, random() * size, Math.floor(random() * 4) * row + 5, 3 + random() * 5, 10 + random() * 40, 0.16);
  for (let i = 0; i < 130; i++) fill(random() < 0.7 ? 90 : 255, random() * size, random() * size, 2 + random() * 6, 2 + random() * 4, 0.6);
  return canvas;
}

/** Lays the picture flat on every face, from whichever side the face mostly looks. Returns a mesh with one normal a face. */
export function skin(mesh: MeshData): MeshData {
  const count = mesh.indices ? mesh.indices.length : mesh.positions.length / 3;
  const positions = new Float32Array(count * 3), colors = new Float32Array(count * 3), uvs = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const v = mesh.indices ? mesh.indices[i]! : i;
    positions.set(mesh.positions.subarray(v * 3, v * 3 + 3), i * 3);
    if (mesh.colors) colors.set(mesh.colors.subarray(v * 3, v * 3 + 3), i * 3); else colors.fill(1, i * 3, i * 3 + 3);
  }
  for (let t = 0; t + 2 < count; t += 3) {
    const p = positions.subarray(t * 3, t * 3 + 9);
    const ax = p[3]! - p[0]!, ay = p[4]! - p[1]!, az = p[5]! - p[2]!;
    const bx = p[6]! - p[0]!, by = p[7]! - p[1]!, bz = p[8]! - p[2]!;
    const nx = Math.abs(ay * bz - az * by), ny = Math.abs(az * bx - ax * bz), nz = Math.abs(ax * by - ay * bx);
    for (let k = 0; k < 3; k++) {
      const x = p[k * 3]!, y = p[k * 3 + 1]!, z = p[k * 3 + 2]!;
      const [u, v] = ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y];
      uvs[(t + k) * 2] = u / TILE;
      uvs[(t + k) * 2 + 1] = v / TILE;
    }
  }
  return { positions, colors, uvs };
}

/** The skin of a dish: a fine wire mesh between a few heavier ribs, with none of the wall plates. */
export function mesh(): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#f2f2f2';
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < size; i += 16) {
    g.fillStyle = i % 64 ? '#a4a4a4' : '#6a6a6a';
    const w = i % 64 ? 4 : 7;
    g.fillRect(i, 0, w, size);
    g.fillRect(0, i, size, w);
  }
  return canvas;
}
