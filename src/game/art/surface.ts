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

/**
 * The surface for smooth models made in Blender: wear with no seams or rivets, since those are modelled.
 * Soft blotches, fine scratches and small ragged chips; light grey so it shades the model's own colours.
 */
export function grime(seed = 5): HTMLCanvasElement {
  const size = 256, random = makeRandom(seed);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  g.fillStyle = 'rgb(228,228,228)';
  g.fillRect(0, 0, size, size);
  /** Draws at (x, y) and again across each edge, so the picture repeats without a join. */
  const wrap = (x: number, y: number, draw: (x: number, y: number) => void) => {
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) draw(x + dx, y + dy);
  };
  for (let i = 0; i < 40; i++) {
    const x = random() * size, y = random() * size, r = 10 + random() * 40, v = random() < 0.6 ? 150 + random() * 60 : 245;
    wrap(x, y, (px, py) => {
      const fade = g.createRadialGradient(px, py, 0, px, py, r);
      fade.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
      fade.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = fade;
      g.fillRect(px - r, py - r, r * 2, r * 2);
    });
  }
  g.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x = random() * size, y = random() * size, a = random() * Math.PI, l = 4 + random() * 22, light = random() < 0.5;
    g.strokeStyle = light ? 'rgba(255,255,255,0.45)' : 'rgba(70,70,70,0.35)';
    g.lineWidth = 0.6 + random() * 0.8;
    wrap(x, y, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); });
  }
  for (let i = 0; i < 90; i++) {
    const x = random() * size, y = random() * size, r = 1 + random() * 3.5, v = random() < 0.7 ? 95 : 250;
    const corners = Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * Math.PI * 2, d = r * (0.5 + random() * 0.7); return [Math.cos(a) * d, Math.sin(a) * d] as const; });
    g.fillStyle = `rgba(${v},${v},${v},0.55)`;
    wrap(x, y, (px, py) => { g.beginPath(); corners.forEach(([cx, cy], k) => (k ? g.lineTo(px + cx, py + cy) : g.moveTo(px + cx, py + cy))); g.fill(); });
  }
  return canvas;
}
