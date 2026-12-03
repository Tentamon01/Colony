/** A small picture of a model for a button: its triangles painted back to front from the game's viewing angle. */
import { makeRandom } from '@engine/index';
import type { MeshData } from '@engine/index';

export function cameo(mesh: MeshData, size = 96): HTMLCanvasElement {
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size, className: 'cameo' });
  const g = canvas.getContext('2d')!;
  const p = mesh.positions;
  const index = mesh.indices ?? Array.from({ length: p.length / 3 }, (_, i) => i);
  // Screen right, screen up and towards the viewer, for a camera at (1, 1.13, 1).
  const project = (i: number) => {
    const x = p[i * 3]!, y = p[i * 3 + 1]!, z = p[i * 3 + 2]!;
    return { u: (x - z) * 0.707, v: y * 0.78 - (x + z) * 0.44, depth: x + z + y * 1.13 };
  };
  const faces = [];
  let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i]!, index[i + 1]!, index[i + 2]!];
    const pts = [project(a), project(b), project(c)];
    for (const q of pts) { left = Math.min(left, q.u); right = Math.max(right, q.u); low = Math.min(low, q.v); high = Math.max(high, q.v); }
    const e = (j: number, k: number) => p[j * 3 + k]!;
    const ux = e(b, 0) - e(a, 0), uy = e(b, 1) - e(a, 1), uz = e(b, 2) - e(a, 2), vx = e(c, 0) - e(a, 0), vy = e(c, 1) - e(a, 1), vz = e(c, 2) - e(a, 2);
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const light = 0.55 + 0.65 * Math.max(0, (nx * 0.75 + ny * 0.8 + nz * 0.25) / (Math.hypot(nx, ny, nz) * 1.12 || 1));
    const colour = [0, 1, 2].map((k) => Math.round(Math.min(1, (mesh.colors ? mesh.colors[a * 3 + k]! : 0.8) * light) * 255));
    faces.push({ pts, depth: (pts[0]!.depth + pts[1]!.depth + pts[2]!.depth) / 3, style: `rgb(${colour.join(',')})` });
  }
  const scale = (size * 0.92) / Math.max(right - left, high - low);
  const X = (u: number) => size / 2 + (u - (left + right) / 2) * scale, Y = (v: number) => size / 2 - (v - (low + high) / 2) * scale;
  for (const f of faces.sort((a, b) => a.depth - b.depth)) {
    g.fillStyle = g.strokeStyle = f.style;
    g.beginPath();
    f.pts.forEach((q, i) => (i ? g.lineTo(X(q.u), Y(q.v)) : g.moveTo(X(q.u), Y(q.v))));
    g.closePath(); g.fill(); g.stroke();
  }
  return canvas;
}

/**
 * A picture for the HUD in the game's own look: drawn small and shown at twice the size, so the pixels are as chunky
 * as the field's, then worn pixel by pixel (plate seams, grain, chips, rust, scratches) and given a dark edge.
 */
export function wornCameo(mesh: MeshData, name: string, size: number): HTMLCanvasElement {
  const canvas = cameo(mesh, size);
  const g = canvas.getContext('2d')!;
  const image = g.getImageData(0, 0, size, size), d = image.data;
  const random = makeRandom([...name].reduce((n, c) => n * 31 + c.charCodeAt(0), 7));
  const solid = Array.from({ length: size * size }, (_, i) => d[i * 4 + 3]! > 110);
  const tint = (i: number, r: number, gr: number, b: number, k: number) => {
    d[i * 4] = d[i * 4]! + (r - d[i * 4]!) * k; d[i * 4 + 1] = d[i * 4 + 1]! + (gr - d[i * 4 + 1]!) * k; d[i * 4 + 2] = d[i * 4 + 2]! + (b - d[i * 4 + 2]!) * k;
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    if (!solid[i]) continue;
    // Glowing parts stay clean.
    const lamp = d[i * 4 + 1]! > 215 || (d[i * 4]! > 235 && d[i * 4 + 1]! > 130);
    if (!lamp) {
      const grain = 0.94 + random() * 0.12;
      for (let k = 0; k < 3; k++) d[i * 4 + k] = d[i * 4 + k]! * grain;
      // Riveted plate seams, grime toward the bottom, chips and rust.
      if ((x + y * 2) % 17 === 0 || (y * 2 - x + size * 2) % 23 === 0) tint(i, 20, 16, 12, 0.28);
      tint(i, 72, 52, 36, Math.max(0, y / size - 0.45) * 0.35);
      const r = random();
      if (r < 0.012) tint(i, 128, 62, 28, 0.75);
      else if (r < 0.02) tint(i, 22, 18, 15, 0.7);
      else if (r < 0.028) tint(i, 214, 206, 188, 0.55);
    }
  }
  // Scratches: short bright cuts with a shadow under them.
  for (let n = 0; n < 7; n++) {
    let x = Math.floor(random() * size), y = Math.floor(random() * size);
    for (let step = 0; step < 6; step++, x++, y += step % 2) {
      if (!solid[y * size + x] || !solid[(y + 1) * size + x] || x >= size) continue;
      tint(y * size + x, 222, 212, 190, 0.5); tint((y + 1) * size + x, 18, 14, 10, 0.45);
    }
  }
  // Hard pixel edges, with a dark line round the shape.
  for (let i = 0; i < size * size; i++) {
    if (solid[i]) { d[i * 4 + 3] = 255; continue; }
    const x = i % size, edge = (x > 0 && solid[i - 1]) || (x < size - 1 && solid[i + 1]) || solid[i - size] || solid[i + size];
    d[i * 4] = 14; d[i * 4 + 1] = 11; d[i * 4 + 2] = 9; d[i * 4 + 3] = edge ? 255 : 0;
  }
  g.putImageData(image, 0, 0);
  return canvas;
}
