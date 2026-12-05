/**
 * Jointed units: parts hang from each other (shin from thigh, thigh from hip, arms from torso, torso from hip), each turning
 * round its own pivot, so a stride bends the knee and lifts the boot, the hips dip and the torso swings against them.
 * Game axes: units face +x, y is up, z is the side. Pitch turns about z (positive tips the top back, swings a foot
 * forward), yaw about y, roll about x.
 */
import type { MeshData, Vec3 } from '@engine/index';
import { CLIPS, firing } from './clips';
import type { Pose } from './clips';

export interface Joint { pitch?: number; yaw?: number; roll?: number; move?: Vec3 }
export type Rig = Record<string, Joint>;

/** Which part each part hangs from. Parts not listed hang from the world. */
const PARENT: Record<string, string> = {
  torso: 'hip', arms: 'torso', head: 'torso', thighL: 'hip', thighR: 'hip', shinL: 'thighL', shinR: 'thighR',
  // The Choir hang everything from one floating body.
  armR: 'body', halo: 'body', voice: 'body', tails: 'body', wingL: 'body', wingR: 'body',
  // Vehicles: the gun and flag ride on the hull.
  gun: 'body', flag: 'body',
  cape: 'torso',
};

/** A 3x4 matrix: rows of rotation, then the move in the last column. */
type M = [number, number, number, number, number, number, number, number, number, number, number, number];
const ID: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

function mul(a: M, b: M): M {
  const o = new Array(12).fill(0) as M;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      let v = a[r * 4]! * b[c]! + a[r * 4 + 1]! * b[4 + c]! + a[r * 4 + 2]! * b[8 + c]!;
      if (c === 3) v += a[r * 4 + 3]!;
      o[r * 4 + c] = v;
    }
  }
  return o;
}

/** Turning by yaw, then roll, then pitch, about the point p, then moving. */
function joint(j: Joint, p: Vec3): M {
  const [cy, sy] = [Math.cos(j.yaw ?? 0), Math.sin(j.yaw ?? 0)];
  const [cr, sr] = [Math.cos(j.roll ?? 0), Math.sin(j.roll ?? 0)];
  const [cp, sp] = [Math.cos(j.pitch ?? 0), Math.sin(j.pitch ?? 0)];
  const yaw: M = [cy, 0, sy, 0, 0, 1, 0, 0, -sy, 0, cy, 0];
  const roll: M = [1, 0, 0, 0, 0, cr, -sr, 0, 0, sr, cr, 0];
  const pitch: M = [cp, -sp, 0, 0, sp, cp, 0, 0, 0, 0, 1, 0];
  const m = j.move ?? [0, 0, 0];
  const to: M = [1, 0, 0, p[0] + m[0], 0, 1, 0, p[1] + m[1], 0, 0, 1, p[2] + m[2]];
  const back: M = [1, 0, 0, -p[0], 0, 1, 0, -p[1], 0, 0, 1, -p[2]];
  return mul(to, mul(yaw, mul(roll, mul(pitch, back))));
}

/** Where every part ends up: its own joint, inside its parent's, inside `root` (a fall, a whole-body lean). */
export function place(rig: Rig, pivots: Record<string, Vec3>, root: M = ID): Record<string, M> {
  const out: Record<string, M> = {};
  const of = (name: string): M => {
    if (out[name]) return out[name]!;
    const up = PARENT[name] && pivots[PARENT[name]!] ? of(PARENT[name]!) : root;
    return (out[name] = mul(up, joint(rig[name] ?? {}, pivots[name] ?? [0, 0, 0])));
  };
  Object.keys(pivots).forEach(of);
  return out;
}

export function moved(m: MeshData, t: M): MeshData {
  const positions = new Float32Array(m.positions.length);
  const normals = m.normals && new Float32Array(m.normals.length);
  for (let i = 0; i < positions.length; i += 3) {
    const x = m.positions[i]!, y = m.positions[i + 1]!, z = m.positions[i + 2]!;
    positions[i] = t[0] * x + t[1] * y + t[2] * z + t[3];
    positions[i + 1] = t[4] * x + t[5] * y + t[6] * z + t[7];
    positions[i + 2] = t[8] * x + t[9] * y + t[10] * z + t[11];
    if (normals) {
      const a = m.normals![i]!, b = m.normals![i + 1]!, c = m.normals![i + 2]!;
      normals[i] = t[0] * a + t[1] * b + t[2] * c;
      normals[i + 1] = t[4] * a + t[5] * b + t[6] * c;
      normals[i + 2] = t[8] * a + t[9] * b + t[10] * c;
    }
  }
  return { ...m, positions, ...(normals ? { normals } : {}) };
}

export const at = (t: M, p: Vec3): Vec3 => [
  t[0] * p[0] + t[1] * p[1] + t[2] * p[2] + t[3],
  t[4] * p[0] + t[5] * p[1] + t[6] * p[2] + t[7],
  t[8] * p[0] + t[9] * p[1] + t[10] * p[2] + t[11],
];

/** A pitch about a point on the ground, for the whole body. */
export const tip = (angle: number, x: number, y: number): M => joint({ pitch: angle }, [x, y, 0]);

/** Half of each attack beat the gun is kicking. */
const kicking = (pose: Pose) => firing(pose) && pose.t % 0.5 < 0.25;

/**
 * A soldier on two legs. `heavy` slows and shortens the stride a little for the big suits.
 * Returns the rig and a whole-body matrix (only the death uses it).
 */
export function walker(pose: Pose, heavy = 1): { rig: Rig; root: M } {
  const p = pose.t * Math.PI * 2, kick = kicking(pose) ? 1 : 0;
  const reach = 0.42 / heavy;
  if (pose.clip === 'walk' || pose.clip === 'walkAttack') {
    const s = Math.sin(p), c = Math.cos(p);
    // The knee folds while that leg swings forward, most as it passes under the body, lifting the boot clear.
    const knee = (fwd: number) => -(0.08 + 0.85 * Math.max(0, fwd) ** 1.5);
    const aiming = pose.clip === 'walkAttack';
    return {
      rig: {
        hip: { move: [0, -(0.06 * s * s + 0.01) / heavy, 0.018 * s], yaw: 0.1 * s / heavy },
        thighL: { pitch: reach * s }, thighR: { pitch: -reach * s },
        shinL: { pitch: knee(c) }, shinR: { pitch: knee(-c) },
        torso: { pitch: -0.1 + 0.025 * Math.cos(2 * p) + 0.04 * kick, yaw: aiming ? -0.1 * s / heavy : -0.14 * s / heavy, roll: 0.025 * s },
        arms: { pitch: 0.03 * Math.cos(2 * p) + 0.14 * kick },
        cape: { pitch: -0.36 - 0.1 * Math.cos(2 * p), yaw: 0.08 * s },
      },
      root: ID,
    };
  }
  if (pose.clip === 'attack') {
    // Braced: feet apart, a little crouched, the whole upper body taking the kick.
    return {
      rig: {
        hip: { move: [-0.03 * kick, -0.025, 0] },
        thighL: { pitch: 0.16 }, thighR: { pitch: -0.12 },
        shinL: { pitch: -0.16 }, shinR: { pitch: -0.06 },
        torso: { pitch: -0.06 + 0.05 * kick },
        arms: { pitch: 0.15 * kick },
        cape: { pitch: -0.1 - 0.08 * kick },
      },
      root: ID,
    };
  }
  if (pose.clip === 'death') {
    // The knees give, the gun drops, then the body pitches forward over them onto the ground.
    const k = (pose.t * CLIPS.death.frames + 1) / CLIPS.death.frames;
    const a = Math.min(1, k / 0.5), b = Math.max(0, (k - 0.5) / 0.5);
    const bend = 0.95 * a;
    return {
      rig: {
        hip: { move: [0.04 * a, -0.72 * (1 - Math.cos(bend)) * 0.95, 0], roll: 0.12 * a },
        thighL: { pitch: bend * 1.05 }, thighR: { pitch: bend * 0.85 },
        shinL: { pitch: -bend * 2.1 }, shinR: { pitch: -bend * 1.7 },
        torso: { pitch: -0.4 * a - 0.2 * b, yaw: 0.15 * a },
        arms: { pitch: -0.7 * a - 0.3 * b },
      },
      root: tip(-1.4 * b * b * (3 - 2 * b), 0.38, 0),
    };
  }
  // Idle: breathing, the gun rising and settling with it.
  const s = Math.sin(p);
  return {
    rig: {
      hip: { move: [0, -0.006 * (1 - Math.cos(p)), 0] },
      thighL: { pitch: 0.05 }, thighR: { pitch: -0.05 },
      shinL: { pitch: -0.03 }, shinR: { pitch: -0.03 },
      torso: { pitch: 0.02 * s },
      arms: { pitch: -0.03 * s },
      cape: { pitch: -0.05 - 0.04 * s, yaw: 0.04 * s },
    },
    root: ID,
  };
}

/**
 * The Null Choir: nothing touches the ground. The body rises and sinks, the halo turns, ribbons and wings follow late.
 * `halo` is the turn that brings the ring back onto itself, so each loop joins without a jump.
 */
export function floater(pose: Pose, slot: number): { rig: Rig; root: M } {
  const p = pose.t * Math.PI * 2, kick = kicking(pose) ? 1 : 0;
  const craft = slot === 2 || slot === 4, big = slot === 4;
  const halo = big ? Math.PI / 2 : Math.PI / 6;
  const swell = big ? 0.6 : 1;
  const voice = (s: number): Joint => ({ move: [s, 0, 0] });
  if (pose.clip === 'death') {
    // The light fails: it drops out of the air, tips over, and the ring comes loose.
    const k = (pose.t * CLIPS.death.frames + 1) / CLIPS.death.frames;
    const a = Math.min(1, k * k);
    return {
      rig: {
        body: { move: [0, -(craft ? 0.45 : 0.22) * a, 0], roll: (craft ? 0.35 : 0.1) * a },
        halo: { move: big ? [0.25 * a, -0.5 * a, 0] : [-0.15 * a, -0.35 * a, 0], pitch: (big ? -0.5 : 0.9) * a, roll: 0.6 * a },
        voice: { move: [0.2 * a, -0.45 * a, 0] },
        tails: { pitch: 0.3 * a }, armR: { pitch: -0.8 * a },
        wingL: { roll: -0.3 * a }, wingR: { roll: -0.2 * a },
      },
      root: craft ? tip(-0.25 * a, 0.3, 0) : tip(-1.35 * a, 0.25, 0),
    };
  }
  const moving = pose.clip === 'walk' || pose.clip === 'walkAttack';
  const firingNow = pose.clip === 'attack' || pose.clip === 'walkAttack';
  const bob = Math.sin(p) * (moving ? 0.035 : 0.05) * swell;
  const flap = Math.sin(p - 0.9) * (moving ? 0.2 : 0.09) * swell;
  return {
    rig: {
      body: { move: [-0.04 * kick, bob, 0], pitch: (moving ? -0.12 : 0.015 * Math.sin(p - 0.6)) * swell + 0.05 * kick },
      halo: { roll: pose.t * halo, move: [-0.02 * kick, 0.02 * Math.sin(p - 1.2), 0] },
      voice: voice((firingNow ? 0.1 : 0.025) * Math.max(0, Math.sin(p * (firingNow ? 2 : 1)))),
      tails: { pitch: (moving ? -0.4 : -0.08) + 0.14 * Math.sin(p - 1.6), yaw: 0.16 * Math.sin(p - 0.8) },
      armR: { pitch: (firingNow ? 0.22 + 0.14 * kick : 0.06 * Math.sin(p - 0.8)) },
      wingL: { roll: flap }, wingR: { roll: -flap },
    },
    root: ID,
  };
}

/**
 * A Cinder machine: wheels and treads roll, the hull shudders with its engine, the gun slams back and the flag snaps.
 * Each turn is one lug, bolt or link per cycle, so the loops join without a jump.
 */
export function vehicle(pose: Pose, parts: string[]): { rig: Rig; root: M } {
  const p = pose.t * Math.PI * 2, kick = kicking(pose) ? 1 : 0, moving = pose.clip === 'walk' || pose.clip === 'walkAttack';
  const dead = pose.clip === 'death' ? (pose.t * CLIPS.death.frames + 1) / CLIPS.death.frames : 0;
  const tank = parts.includes('gun');
  const shake = dead ? 0 : (Math.floor(pose.t * 8) % 2) * (moving ? 0.018 : 0.008);
  const rig: Rig = {
    body: {
      move: [-0.05 * kick, shake - 0.18 * dead, 0],
      pitch: (tank ? 0.035 * kick : 0.07 * kick) + (dead || !moving ? 0 : 0.025 * Math.sin(p * 2)) + (tank ? -0.1 : -0.3) * dead,
      roll: 0.18 * dead,
    },
    gun: { move: [-0.16 * kick, 0, 0], pitch: -0.28 * dead },
    flag: { yaw: dead ? 0.5 * dead : (moving ? 0.28 : 0.16) * Math.sin(p * (moving ? 2 : 1)), pitch: 0.5 * dead },
    treads: { move: [moving ? pose.t * 0.074 : 0, 0, 0] },
  };
  for (const name of parts) {
    if (!moving) break;
    if (name === 'sprocket') rig[name] = { pitch: -pose.t * Math.PI / 6 };
    else if (name === 'wheel') rig[name] = { pitch: -pose.t * Math.PI / 8 };
    else if (name.startsWith('wheel')) rig[name] = { pitch: -pose.t * Math.PI / 2 };
  }
  return { rig, root: tank || !dead ? ID : joint({ roll: 0.9 * dead * dead }, [0, 0, 0]) };
}

/** Death darkens the body and nothing sinks into the ground. */
export function fallen(m: MeshData, pose: Pose): MeshData {
  if (pose.clip !== 'death') return m;
  const k = (pose.t * CLIPS.death.frames + 1) / CLIPS.death.frames;
  const positions = m.positions, colors = m.colors && new Float32Array(m.colors);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i + 1] = Math.max(0.02, positions[i + 1]!);
    if (colors) for (let j = 0; j < 3; j++) colors[i + j] = colors[i + j]! * (1 - 0.3 * k);
  }
  return { ...m, ...(colors ? { colors } : {}) };
}
