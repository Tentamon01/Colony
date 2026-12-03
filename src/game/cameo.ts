/** A small picture of a model for a button: its triangles painted back to front from the game's viewing angle. */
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
