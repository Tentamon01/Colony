/** A radio dish: a deep bowl tipped to the sky, a feed on three struts, a lattice behind and a forked mount. */
import { hex, merge } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { block, drum } from './shapes';

const WHITE = 0xd9d7cd, BACK = 0x8e8d86, STEEL = 0x5d6572, DARK = 0x2a2d33;

function triangles(color: number, points: Vec3[]): MeshData {
  const c = hex(color);
  return { positions: new Float32Array(points.flat()), colors: new Float32Array(points.flatMap(() => [...c])) };
}

/** A square rod from a to b. */
export function rod(color: number, a: Vec3, b: Vec3, thick: number): MeshData {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const cross = (u: Vec3, v: Vec3): Vec3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const unit = (v: Vec3): Vec3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const s = unit(cross(d, Math.abs(d[1]) > 0.9 * Math.hypot(...d) ? [1, 0, 0] : [0, 1, 0])), t = unit(cross(d, s));
  const corner = (p: Vec3, i: number): Vec3 => {
    const [x, y] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i % 4]!;
    return [0, 1, 2].map((k) => p[k]! + (s[k]! * x! + t[k]! * y!) * thick / 2) as Vec3;
  };
  const out: Vec3[] = [];
  for (let i = 0; i < 4; i++) {
    const q = [corner(a, i), corner(a, i + 1), corner(b, i + 1), corner(b, i)] as const;
    // Both ways round, so that no side is ever missing.
    out.push(q[0], q[1], q[2], q[0], q[2], q[3], q[0], q[2], q[1], q[0], q[3], q[2]);
  }
  return triangles(color, out);
}

/** The round base a dish turns on. It stays still, so it is not part of the dish. */
export const dishBase = (at: Vec3, r: number): MeshData => drum(DARK, r * 0.5, r * 0.46, r * 0.14, at[0], at[1] - r * 1.07, at[2], 16);

/** A dish of radius r whose middle is at `at`, looking along +x and `tip` radians up from level. */
export function radioDish(at: Vec3, r: number, tip = 0.85): MeshData {
  const forward: Vec3 = [Math.cos(tip), Math.sin(tip), 0], up: Vec3 = [-Math.sin(tip), Math.cos(tip), 0];
  /** A point of the dish: `out` from its axis at angle a, `depth` along the way it looks. */
  const point = (out: number, a: number, depth: number): Vec3 => [
    at[0] + forward[0] * depth + up[0] * out * Math.sin(a), at[1] + forward[1] * depth + up[1] * out * Math.sin(a), at[2] + out * Math.cos(a)];
  const deep = (out: number) => 0.34 * r * (out / r) ** 2 - 0.12 * r;
  const front: Vec3[] = [], back: Vec3[] = [], parts: MeshData[] = [];
  const AROUND = 20, OUT = 4, thin = r * 0.035;
  for (let i = 0; i < AROUND; i++) {
    const a = (i / AROUND) * Math.PI * 2, b = ((i + 1) / AROUND) * Math.PI * 2;
    for (let j = 0; j < OUT; j++) {
      const m = (j / OUT) * r, n = ((j + 1) / OUT) * r;
      const q = (back_: number) => [point(m, a, deep(m) - back_), point(n, a, deep(n) - back_), point(n, b, deep(n) - back_), point(m, b, deep(m) - back_)] as const;
      const f = q(0), h = q(thin);
      front.push(f[0], f[2], f[1], f[0], f[3], f[2]);
      back.push(h[0], h[1], h[2], h[0], h[2], h[3]);
    }
    // The rim, and ribs behind running to the hub.
    parts.push(rod(STEEL, point(r, a, deep(r)), point(r, b, deep(r)), r * 0.055));
    if (i % 4 === 0) parts.push(rod(DARK, point(0, 0, -0.42 * r), point(r * 0.92, a, deep(r * 0.92) - r * 0.07), r * 0.05));
    parts.push(rod(DARK, point(r * 0.6, a, deep(r * 0.6) - r * 0.12), point(r * 0.6, b, deep(r * 0.6) - r * 0.12), r * 0.03));
  }
  // The feed, held at the focus.
  const focus = point(0, 0, 0.72 * r);
  for (const a of [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6]) parts.push(rod(STEEL, point(r * 0.9, a, deep(r * 0.9)), focus, r * 0.045));
  parts.push(rod(DARK, point(0, 0, 0.62 * r), point(0, 0, 0.86 * r), r * 0.17), rod(STEEL, point(0, 0, deep(0)), point(0, 0, 0.2 * r), r * 0.1));
  // The fork it swings in, the weight behind, and the turntable.
  const hub = point(0, 0, -0.42 * r), foot = at[1] - r * 0.95;
  for (const side of [-1, 1]) parts.push(rod(STEEL, [at[0] - r * 0.2, foot, at[2] + side * r * 0.34], [hub[0], hub[1], at[2] + side * r * 0.22], r * 0.12));
  parts.push(rod(DARK, [hub[0], hub[1], at[2] - r * 0.34], [hub[0], hub[1], at[2] + r * 0.34], r * 0.1));
  parts.push(rod(DARK, hub, point(0, 0, -0.72 * r), r * 0.26), block(BACK, r * 0.3, r * 0.22, r * 0.5, at[0] - r * 0.3, foot + r * 0.1, at[2]));
  return merge([triangles(WHITE, front), triangles(BACK, back), ...parts]);
}
