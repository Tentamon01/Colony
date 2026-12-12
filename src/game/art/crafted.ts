/**
 * The match's vehicles, aircraft and larger buildings made in Blender (tools/blender/<faction>_<kind>.py), one design
 * for each faction. Loaded before play, worn once, then posed: wheels and sprockets roll while a unit moves, rotors
 * and fans always turn. A kind with no file yet falls back to the code-built model.
 */
import { hex, merge } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { loadParts } from './glb';
import type { Parts } from './glb';
import { dying, shift, swing, walking } from './clips';
import type { Pose } from './clips';
import { wearSmooth } from './weather';

const FILE: Record<string, string> = { amber: 'bastion', teal: 'cinder', violet: 'choir' };
export const CRAFTED = ['tank', 'mortar', 'flakWagon', 'mule', 'gunship', 'bomber', 'skyhook', 'airfield', 'motorWorks'] as const;
const loaded = new Map<string, Parts>();
const name = (faction: string, kind: string) => `${FILE[faction] ?? faction}_${kind}`;

export async function preloadCrafted(): Promise<void> {
  await Promise.all(Object.keys(FILE).flatMap((f) => CRAFTED.map(async (kind) => {
    try { loaded.set(name(f, kind), await loadParts(name(f, kind))); } catch { /* not made yet */ }
  })));
}

export const hasCrafted = (faction: string, kind: string) => loaded.has(name(faction, kind));

interface Worn { parts: Record<string, { body: MeshData; pivot: Vec3 }> }
const worn = new Map<string, Worn>();

function prepare(faction: string, kind: string, accent: number): Worn | undefined {
  const id = `${name(faction, kind)}:${accent}`;
  const done = worn.get(id);
  if (done) return done;
  const model = loaded.get(name(faction, kind));
  if (!model) return undefined;
  const own = hex(accent);
  const paint = (m: MeshData): MeshData => ({ ...m, colors: new Float32Array(m.positions.length).map((_, i) => own[i % 3]!) });
  const parts: Worn['parts'] = {};
  Object.entries(model.parts).forEach(([part, p], i) => {
    // Glowing pieces ride along in the same mesh, bright.
    const lit = p.pieces.map((x) => (x.material === 'accent' ? paint(x.mesh) : x.mesh));
    const glow = lit.filter((_, j) => p.pieces[j]!.material.startsWith('glow_')), plain = lit.filter((_, j) => !p.pieces[j]!.material.startsWith('glow_'));
    const body = plain.length ? wearSmooth(merge(plain), 21 + i * 5 + kind.length, 0.6, 0.12) : undefined;
    parts[part] = { body: merge([...(body ? [body] : []), ...glow]), pivot: p.pivot };
  });
  const out = { parts };
  worn.set(id, out);
  return out;
}

/** Turns a mesh about the upright axis through (px, pz): rotors and fans. */
function spinY(m: MeshData, px: number, pz: number, a: number): MeshData {
  const c = Math.cos(a), s = Math.sin(a);
  const turn = (v: Float32Array, ox: number, oz: number) => {
    const out = new Float32Array(v);
    for (let i = 0; i < v.length; i += 3) { const x = v[i]! - ox, z = v[i + 2]! - oz; out[i] = ox + x * c + z * s; out[i + 2] = oz - x * s + z * c; }
    return out;
  };
  return { ...m, positions: turn(m.positions, px, pz), ...(m.normals ? { normals: turn(m.normals, 0, 0) } : {}) };
}

/** Turns a mesh about the forward axis through (py, pz): propellers. */
function spinX(m: MeshData, py: number, pz: number, a: number): MeshData {
  const c = Math.cos(a), s = Math.sin(a);
  const turn = (v: Float32Array, oy: number, oz: number) => {
    const out = new Float32Array(v);
    for (let i = 0; i < v.length; i += 3) { const y = v[i + 1]! - oy, z = v[i + 2]! - oz; out[i + 1] = oy + y * c - z * s; out[i + 2] = oz + y * s + z * c; }
    return out;
  };
  return { ...m, positions: turn(m.positions, py, pz), ...(m.normals ? { normals: turn(m.normals, 0, 0) } : {}) };
}

/** A crafted vehicle or aircraft in a pose, or undefined when there is no model. */
export function craftedMesh(faction: string, kind: string, accent: number, pose: Pose, machine = true): MeshData | undefined {
  const unit = prepare(faction, kind, accent);
  if (!unit) return undefined;
  const pieces: MeshData[] = [];
  for (const [part, { body, pivot }] of Object.entries(unit.parts)) {
    if (part === 'rotor' || part === 'tailrotor' || part.startsWith('fan')) pieces.push(spinY(body, pivot[0], pivot[2], pose.t * Math.PI * 2 * (part === 'tailrotor' ? 5 : 3) * (part.startsWith('fan') ? -1 : 1)));
    else if (part.startsWith('prop')) pieces.push(spinX(body, pivot[1], pivot[2], pose.t * Math.PI * 2 * 6));
    else if ((part.startsWith('wheel') || part === 'sprocket') && walking(pose)) pieces.push(swing(body, pivot[0], pivot[1], -pose.t * (Math.PI * 2) / 16));
    else pieces.push(body);
  }
  const lift = walking(pose) && machine ? (Math.floor(pose.t * 4) % 2) * 0.02 : 0;
  return dying(shift(merge(pieces), 0, lift), pose, 'machine');
}

/** A crafted building, painted in the owner's colour and worn. */
export function craftedBuilding(faction: string, kind: string, accent: number): MeshData | undefined {
  const unit = prepare(faction, kind, accent);
  return unit ? merge(Object.values(unit.parts).map((p) => p.body)) : undefined;
}
