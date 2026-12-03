/** The small maths the engine owns (so that the game does not depend on the maths of any renderer). */

export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];
export type Color = [number, number, number];

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Moves `a` towards `b` exponentially: the same feel at any frame rate. `rate` is per second. */
export const damp = (a: number, b: number, rate: number, dt: number): number => lerp(a, b, 1 - Math.exp(-rate * dt));
export const wrapAngle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export const vec3 = (x = 0, y = 0, z = 0): Vec3 => [x, y, z];
export const vadd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vsub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vscale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const vlen = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const vdist = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const vnorm = (a: Vec3): Vec3 => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const vlerp = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const vdot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const quat = (): Quat => [0, 0, 0, 1];
/** A rotation of `angle` radians round the vertical axis. */
export const quatYaw = (angle: number): Quat => [0, Math.sin(angle / 2), 0, Math.cos(angle / 2)];
export const quatFromEuler = (x: number, y: number, z: number): Quat => {
  const cx = Math.cos(x / 2), sx = Math.sin(x / 2), cy = Math.cos(y / 2), sy = Math.sin(y / 2), cz = Math.cos(z / 2), sz = Math.sin(z / 2);
  return [sx * cy * cz + cx * sy * sz, cx * sy * cz - sx * cy * sz, cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz];
};
/** Like `vlerp`, but writes into `out` (no new array: for the code that runs every frame for every entity). */
export const vlerpInto = (out: Vec3, a: Vec3, b: Vec3, t: number): Vec3 => { out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t; return out; };
/** Spherical blend of two rotations, written into `out`. */
export const quatSlerpInto = (out: Quat, a: Quat, b: Quat, t: number): Quat => {
  let bx = b[0], by = b[1], bz = b[2], bw = b[3];
  let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (dot < 0) { dot = -dot; bx = -bx; by = -by; bz = -bz; bw = -bw; }
  let wa: number, wb: number;
  if (dot > 0.9995) { wa = 1 - t; wb = t; }                                        // (nearly the same: a straight blend is as good and does not divide by ~0)
  else { const theta = Math.acos(dot), sin = Math.sin(theta); wa = Math.sin((1 - t) * theta) / sin; wb = Math.sin(t * theta) / sin; }
  const x = a[0] * wa + bx * wb, y = a[1] * wa + by * wb, z = a[2] * wa + bz * wb, w = a[3] * wa + bw * wb;
  const l = Math.hypot(x, y, z, w) || 1;
  out[0] = x / l; out[1] = y / l; out[2] = z / l; out[3] = w / l;
  return out;
};
export const quatSlerp = (a: Quat, b: Quat, t: number): Quat => quatSlerpInto([0, 0, 0, 1], a, b, t);

/** Writes the 4x4 matrix (column-major, 16 numbers) of a position, a rotation and a scale into `out` at `offset`. */
export function composeMatrix(out: Float32Array, offset: number, p: Vec3, q: Quat, s: Vec3): void {
  const [x, y, z, w] = q; const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
  out[offset] = (1 - (yy + zz)) * s[0]; out[offset + 1] = (xy + wz) * s[0]; out[offset + 2] = (xz - wy) * s[0]; out[offset + 3] = 0;
  out[offset + 4] = (xy - wz) * s[1]; out[offset + 5] = (1 - (xx + zz)) * s[1]; out[offset + 6] = (yz + wx) * s[1]; out[offset + 7] = 0;
  out[offset + 8] = (xz + wy) * s[2]; out[offset + 9] = (yz - wx) * s[2]; out[offset + 10] = (1 - (xx + yy)) * s[2]; out[offset + 11] = 0;
  out[offset + 12] = p[0]; out[offset + 13] = p[1]; out[offset + 14] = p[2]; out[offset + 15] = 1;
}

/** A colour from a hex number (0xRRGGBB), as linear-light values would be for a lit surface: kept as sRGB here, the renderer converts. */
export const hex = (n: number): Color => [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
export const mixColor = (a: Color, b: Color, t: number): Color => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** A small seeded random generator (mulberry32): the same seed always gives the same world, on every machine. */
export function makeRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A string to a number, for seeds. */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
