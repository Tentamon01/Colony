/** Pose-by-pose animation: every clip is a handful of whole models, swapped in turn, to suit the pixel look. */
import type { MeshData } from '@engine/index';

export const CLIPS = { idle: { frames: 4, rate: 3.2 }, walk: { frames: 8, rate: 10 }, attack: { frames: 4, rate: 20 }, walkAttack: { frames: 8, rate: 10 }, death: { frames: 6, rate: 9 } } as const;
export type Clip = keyof typeof CLIPS;
/** `t` is how far through the clip, from 0 up to (not reaching) 1. */
export interface Pose { clip: Clip; t: number }
export const REST: Pose = { clip: 'idle', t: 0 };
export type Frames<T> = Record<Clip, T[]>;

export const walking = (p: Pose) => p.clip === 'walk' || p.clip === 'walkAttack';
export const firing = (p: Pose) => p.clip === 'attack' || p.clip === 'walkAttack';

export function frames<T>(build: (pose: Pose) => T): Frames<T> {
  return Object.fromEntries((Object.keys(CLIPS) as Clip[]).map((clip) => [clip, Array.from({ length: CLIPS[clip].frames }, (_, i) => build({ clip, t: i / CLIPS[clip].frames }))])) as Frames<T>;
}

/** Which frame shows `time` seconds into a clip. Death plays once and holds. */
export function frameAt(clip: Clip, time: number): number {
  const { frames: n, rate } = CLIPS[clip], i = Math.floor(time * rate);
  return clip === 'death' ? Math.min(n - 1, i) : i % n;
}

/** Turns a part in the side view (about an axis along z) round the point (px, py). Positive tips the top backwards. */
export function swing(m: MeshData, px: number, py: number, angle: number): MeshData {
  const c = Math.cos(angle), s = Math.sin(angle);
  const turn = (a: Float32Array, ox: number, oy: number) => {
    const out = new Float32Array(a);
    for (let i = 0; i < a.length; i += 3) {
      const x = a[i]! - ox, y = a[i + 1]! - oy;
      out[i] = ox + x * c - y * s; out[i + 1] = oy + x * s + y * c;
    }
    return out;
  };
  return { ...m, positions: turn(m.positions, px, py), ...(m.normals ? { normals: turn(m.normals, 0, 0) } : {}) };
}

/** Moves a whole part. */
export function shift(m: MeshData, x: number, y: number): MeshData {
  const positions = new Float32Array(m.positions);
  for (let i = 0; i < positions.length; i += 3) { positions[i] = positions[i]! + x; positions[i + 1] = positions[i + 1]! + y; }
  return { ...m, positions };
}

/** The end: a person topples onto their back; a machine slumps, crushed and burnt. */
export function dying(m: MeshData, pose: Pose, kind: 'person' | 'machine'): MeshData {
  if (pose.clip !== 'death') return m;
  const k = (pose.t * CLIPS.death.frames + 1) / CLIPS.death.frames;
  const out = swing(m, -0.1, 0, kind === 'person' ? k * 1.5 : k * 0.22);
  const p = out.positions, colors = m.colors && new Float32Array(m.colors);
  for (let i = 0; i < p.length; i += 3) {
    p[i + 1] = Math.max(0.02, p[i + 1]! * (kind === 'person' ? 1 : 1 - 0.55 * k));
    if (colors) for (let j = 0; j < 3; j++) colors[i + j] = colors[i + j]! * (1 - (kind === 'person' ? 0.3 : 0.7) * k);
  }
  return { ...out, ...(colors ? { colors } : {}) };
}
