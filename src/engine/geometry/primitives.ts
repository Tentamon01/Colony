import type { MeshData } from '../render/renderer';
import type { Color } from '../math/math';

/** Meshes made in code: the basic shapes, a height field, and the little tools to move, colour and join them. */

class Builder {
  positions: number[] = [];
  normals: number[] = [];
  uvs: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: Color): number {
    const i = this.positions.length / 3;
    this.positions.push(x, y, z); this.normals.push(nx, ny, nz); this.uvs.push(u, v); this.colors.push(c[0], c[1], c[2]);
    return i;
  }
  tri(a: number, b: number, c: number): void { this.indices.push(a, b, c); }
  quad(a: number, b: number, c: number, d: number): void { this.indices.push(a, b, c, a, c, d); }
  build(): MeshData {
    return {
      positions: new Float32Array(this.positions), normals: new Float32Array(this.normals), uvs: new Float32Array(this.uvs), colors: new Float32Array(this.colors),
      indices: this.positions.length / 3 > 65535 ? new Uint32Array(this.indices) : new Uint16Array(this.indices),
    };
  }
}

const WHITE: Color = [1, 1, 1];

export function box(w = 1, h = 1, d = 1, color: Color = WHITE): MeshData {
  const b = new Builder(); const x = w / 2, y = h / 2, z = d / 2;
  const face = (nx: number, ny: number, nz: number, corners: [number, number, number][]) => {
    const i = corners.map((c, k) => b.vertex(c[0], c[1], c[2], nx, ny, nz, k === 1 || k === 2 ? 1 : 0, k >= 2 ? 1 : 0, color));
    b.quad(i[0]!, i[1]!, i[2]!, i[3]!);
  };
  face(0, 0, 1, [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]);
  face(0, 0, -1, [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]]);
  face(1, 0, 0, [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]]);
  face(-1, 0, 0, [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]]);
  face(0, 1, 0, [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]]);
  face(0, -1, 0, [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]);
  return b.build();
}

/** A cylinder, or a cone (radiusTop 0), standing on y = 0. */
export function cylinder(radiusBottom = 0.5, radiusTop = 0.5, height = 1, segments = 12, color: Color = WHITE): MeshData {
  const b = new Builder();
  const slope = (radiusBottom - radiusTop) / height; const nl = Math.hypot(1, slope);
  const ring: number[][] = [[], []];
  for (let s = 0; s <= segments; s++) {
    const a = (s / segments) * Math.PI * 2; const cx = Math.cos(a), sz = Math.sin(a);
    ring[0]!.push(b.vertex(cx * radiusBottom, 0, sz * radiusBottom, cx / nl, slope / nl, sz / nl, s / segments, 0, color));
    ring[1]!.push(b.vertex(cx * radiusTop, height, sz * radiusTop, cx / nl, slope / nl, sz / nl, s / segments, 1, color));
  }
  for (let s = 0; s < segments; s++) b.quad(ring[0]![s]!, ring[1]![s]!, ring[1]![s + 1]!, ring[0]![s + 1]!);
  const cap = (y: number, r: number, ny: number) => {
    if (r <= 0) return;
    const c = b.vertex(0, y, 0, 0, ny, 0, 0.5, 0.5, color); const rim: number[] = [];
    for (let s = 0; s <= segments; s++) { const a = (s / segments) * Math.PI * 2; rim.push(b.vertex(Math.cos(a) * r, y, Math.sin(a) * r, 0, ny, 0, 0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5, color)); }
    for (let s = 0; s < segments; s++) { if (ny > 0) b.tri(c, rim[s + 1]!, rim[s]!); else b.tri(c, rim[s]!, rim[s + 1]!); }
  };
  cap(height, radiusTop, 1); cap(0, radiusBottom, -1);
  return b.build();
}

export const cone = (radius = 0.5, height = 1, segments = 10, color: Color = WHITE): MeshData => cylinder(radius, 0, height, segments, color);

export function sphere(radius = 0.5, widthSegments = 14, heightSegments = 10, color: Color = WHITE): MeshData {
  const b = new Builder(); const grid: number[][] = [];
  for (let y = 0; y <= heightSegments; y++) {
    const v = y / heightSegments; const row: number[] = []; const phi = v * Math.PI;
    for (let x = 0; x <= widthSegments; x++) {
      const u = x / widthSegments; const th = u * Math.PI * 2;
      const nx = Math.cos(th) * Math.sin(phi), ny = Math.cos(phi), nz = Math.sin(th) * Math.sin(phi);
      row.push(b.vertex(nx * radius, ny * radius, nz * radius, nx, ny, nz, u, 1 - v, color));
    }
    grid.push(row);
  }
  for (let y = 0; y < heightSegments; y++) for (let x = 0; x < widthSegments; x++) {
    const a = grid[y]![x + 1]!, c = grid[y]![x]!, d = grid[y + 1]![x]!, e = grid[y + 1]![x + 1]!;
    if (y !== 0) b.tri(a, e, c);
    if (y !== heightSegments - 1) b.tri(c, e, d);
  }
  return b.build();
}

/**
 * A grid of (width + 1) x (depth + 1) points, `cell` apart, whose height and colour come from functions. Smooth normals from the neighbours.
 * The mesh starts at x = 0, z = 0.
 */
export function heightfield(width: number, depth: number, cell: number, height: (x: number, z: number) => number, colorAt: (x: number, z: number, h: number, slope: number) => Color): MeshData {
  const b = new Builder(); const W1 = width + 1;
  const hs = new Float32Array(W1 * (depth + 1));
  for (let j = 0; j <= depth; j++) for (let i = 0; i <= width; i++) hs[j * W1 + i] = height(i * cell, j * cell);
  const H = (i: number, j: number) => hs[Math.min(depth, Math.max(0, j)) * W1 + Math.min(width, Math.max(0, i))]!;
  for (let j = 0; j <= depth; j++) for (let i = 0; i <= width; i++) {
    const dx = (H(i + 1, j) - H(i - 1, j)) / (2 * cell), dz = (H(i, j + 1) - H(i, j - 1)) / (2 * cell);
    const l = Math.hypot(dx, 1, dz); const h = H(i, j);
    b.vertex(i * cell, h, j * cell, -dx / l, 1 / l, -dz / l, i / width, j / depth, colorAt(i * cell, j * cell, h, 1 - 1 / l));
  }
  for (let j = 0; j < depth; j++) for (let i = 0; i < width; i++) { const a = j * W1 + i; b.tri(a, a + W1, a + 1); b.tri(a + 1, a + W1, a + W1 + 1); }
  return b.build();
}

// ── tools ──
export function translate(m: MeshData, x: number, y: number, z: number): MeshData {
  const p = new Float32Array(m.positions); for (let i = 0; i < p.length; i += 3) { p[i]! += x; p[i + 1]! += y; p[i + 2]! += z; }
  return { ...m, positions: p };
}
export function scaleMesh(m: MeshData, x: number, y = x, z = x): MeshData {
  const p = new Float32Array(m.positions); for (let i = 0; i < p.length; i += 3) { p[i]! *= x; p[i + 1]! *= y; p[i + 2]! *= z; }
  return { ...m, positions: p };
}
export function rotateY(m: MeshData, angle: number): MeshData {
  const c = Math.cos(angle), s = Math.sin(angle); const p = new Float32Array(m.positions); const n = m.normals ? new Float32Array(m.normals) : undefined;
  for (let i = 0; i < p.length; i += 3) { const x = p[i]!, z = p[i + 2]!; p[i] = x * c + z * s; p[i + 2] = -x * s + z * c; if (n) { const nx = n[i]!, nz = n[i + 2]!; n[i] = nx * c + nz * s; n[i + 2] = -nx * s + nz * c; } }
  return { ...m, positions: p, ...(n ? { normals: n } : {}) };
}
export function tint(m: MeshData, color: Color): MeshData {
  const c = new Float32Array(m.positions.length); for (let i = 0; i < c.length; i += 3) { c[i] = color[0]; c[i + 1] = color[1]; c[i + 2] = color[2]; }
  return { ...m, colors: c };
}
/** Joins meshes into one (one draw call): a tree from a trunk and a crown. */
export function merge(parts: readonly MeshData[]): MeshData {
  let vertices = 0, indices = 0;
  for (const p of parts) { vertices += p.positions.length / 3; indices += p.indices ? p.indices.length : p.positions.length / 3; }
  const positions = new Float32Array(vertices * 3), normals = new Float32Array(vertices * 3), uvs = new Float32Array(vertices * 2), colors = new Float32Array(vertices * 3);
  const idx = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  let v = 0, ii = 0;
  for (const p of parts) {
    const n = p.positions.length / 3;
    positions.set(p.positions, v * 3);
    if (p.normals) normals.set(p.normals, v * 3);
    if (p.uvs) uvs.set(p.uvs, v * 2);
    if (p.colors) colors.set(p.colors, v * 3); else colors.fill(1, v * 3, (v + n) * 3);
    if (p.indices) for (let k = 0; k < p.indices.length; k++) idx[ii++] = p.indices[k]! + v; else for (let k = 0; k < n; k++) idx[ii++] = k + v;
    v += n;
  }
  return { positions, normals, uvs, colors, indices: idx };
}
