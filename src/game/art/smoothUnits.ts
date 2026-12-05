/**
 * Units made in Blender: loaded before play, worn once, then posed for each frame of a clip by moving their named parts.
 * A unit with no file yet falls back to the old model, so the roster can move over one unit at a time.
 */
import { hex, merge } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { loadParts } from './glb';
import type { Parts } from './glb';
import { dying, firing, shift, swing, walking } from './clips';
import type { Pose } from './clips';
import { flash } from './flash';
import { at, fallen, floater, moved, place, vehicle, walker } from './animate';
import type { EffectName } from '../effects';
import { heatOf, wearSmooth, weather } from './weather';
import { skin } from './surface';
import { unitModel } from './units';

const FILE: Record<string, string> = { amber: 'bastion', teal: 'cinder', violet: 'choir' };
/** Slots that are machines rather than people. */
const MACHINES = new Set([2, 4]);
const loaded = new Map<string, Parts>();

const key = (faction: string, slot: number) => `${FILE[faction] ?? faction}_${slot}`;

/** Fetches every unit model there is. Missing ones are left to the old models. */
export async function preloadUnits(): Promise<void> {
  await Promise.all(Object.keys(FILE).flatMap((faction) => [0, 1, 2, 3, 4, 5].map(async (slot) => {
    try { loaded.set(key(faction, slot), await loadParts(key(faction, slot))); } catch { /* not made yet */ }
  })));
}

export const isSmooth = (faction: string, slot: number) => loaded.has(key(faction, slot));

interface Worn { parts: Record<string, { body: MeshData; glow?: MeshData; pivot: Vec3 }>; points: Record<string, Vec3>; machine: boolean }
const worn = new Map<string, Worn>();

/** The parts painted in the owner's colour and given their wear. Done once for each unit and colour. */
function prepare(faction: string, slot: number, accent: number): Worn | undefined {
  const id = `${key(faction, slot)}:${accent}`;
  const done = worn.get(id);
  if (done) return done;
  const model = loaded.get(key(faction, slot));
  if (!model) return undefined;
  const own = hex(accent), machine = MACHINES.has(slot);
  const paint = (m: MeshData): MeshData => ({ ...m, colors: new Float32Array(m.positions.length).map((_, i) => own[i % 3]!) });
  const glowAll = merge(Object.values(model.parts).flatMap((p) => p.pieces.filter((x) => x.material.startsWith('glow_')).map((x) => x.mesh)));
  // Cinder machines run hot: more scorching, and soot round everything that glows.
  const burn = faction === 'teal' && machine ? { scorch: 0.5, heat: heatOf(glowAll) } : undefined;
  const parts: Worn['parts'] = {};
  Object.entries(model.parts).forEach(([name, part], i) => {
    const lit = part.pieces.filter((x) => !x.material.startsWith('glow_')).map((x) => (x.material === 'accent' ? paint(x.mesh) : x.mesh));
    const glow = part.pieces.filter((x) => x.material.startsWith('glow_')).map((x) => x.mesh);
    parts[name] = { body: wearSmooth(merge(lit), 9 + slot * 7 + i, 0.6, 0.12, burn), ...(glow.length ? { glow: merge(glow) } : {}), pivot: part.pivot };
  });
  const out = { parts, points: model.points, machine };
  worn.set(id, out);
  return out;
}

/** The unit in a pose, or undefined if it has no Blender model. Glowing parts come back in the same mesh, bright. */
export function smoothUnit(faction: string, slot: number, accent: number, pose: Pose): MeshData | undefined {
  const unit = prepare(faction, slot, accent);
  if (!unit) return undefined;
  if (isJointed(faction, slot, unit.parts)) return jointed(unit, faction, pose, slot, !muzzleEffect(faction, slot));
  const step = walking(pose) ? Math.sin(pose.t * Math.PI * 2) : 0;
  const pieces: MeshData[] = [];
  for (const [name, part] of Object.entries(unit.parts)) {
    const [px, py] = part.pivot;
    // A wheel rolls a quarter of a tread lug a frame, so it seems to turn without spinning too fast.
    const roll = name.startsWith('wheel') && walking(pose) ? -pose.t * (Math.PI * 2) / 16 : 0;
    const angle = roll || (name === 'legL' ? step * 0.5 : name === 'legR' ? -step * 0.5 : name === 'armR' ? (firing(pose) && pose.t % 0.5 < 0.25 ? 0.15 : 0) - step * 0.2 : 0);
    const turn = (m: MeshData) => (angle ? swing(m, px, py, angle) : m);
    pieces.push(turn(part.body));
    if (part.glow) pieces.push(turn(part.glow));
  }
  const muzzle = unit.points.muzzle;
  if (muzzle) pieces.push(...flash(muzzle[0], muzzle[1], muzzle[2], pose, unit.machine ? 2.2 : 1));
  const lift = walking(pose) ? (unit.machine ? (Math.floor(pose.t * 4) % 2) * 0.025 : Math.abs(Math.cos(pose.t * Math.PI * 2)) * 0.05) : pose.clip === 'idle' && pose.t > 0 ? 0.012 : 0;
  const kick = firing(pose) && pose.t % 0.5 < 0.25 ? -0.05 : 0;
  return dying(shift(merge(pieces), kick, lift), pose, unit.machine ? 'machine' : 'person');
}

/** What each unit's shot looks like, and how big: an effect played by the game as each shot leaves (see muzzle.ts). */
const EFFECTS: Record<string, [EffectName, number?]> = {
  bastion_0: ['muzzle_bastion'], bastion_1: ['muzzle_rotary'], bastion_2: ['muzzle_rotary'], bastion_3: ['muzzle_breach'],
  bastion_4: ['muzzle_cannon'], bastion_5: ['muzzle_rotary', 1.2],
  cinder_0: ['muzzle_cinder'], cinder_1: ['muzzle_arc'], cinder_2: ['muzzle_cinder'], cinder_3: ['muzzle_flame'],
  cinder_4: ['muzzle_slagcannon'], cinder_5: ['muzzle_slagcannon', 0.65],
  choir_0: ['muzzle_pulse'], choir_1: ['muzzle_lance'], choir_2: ['muzzle_pulse', 0.9], choir_3: ['muzzle_toll', 0.7],
  choir_4: ['muzzle_toll', 1.4], choir_5: ['muzzle_pulse', 1.5],
};
export const muzzleEffect = (faction: string, slot: number): [EffectName, number?] | undefined => EFFECTS[key(faction, slot)];

const heaviness = (slot: number) => (slot === 3 ? 1.25 : slot === 5 ? 1.12 : 1);

/** How a jointed unit's parts stand in a pose: the Choir float, the others walk. */
const rigFor = (faction: string, slot: number, parts: object, pose: Pose) =>
  faction === 'violet' ? floater(pose, slot) : MACHINES.has(slot) ? vehicle(pose, Object.keys(parts)) : walker(pose, heaviness(slot));
/** Units posed by a rig; the rest still swing their legacy parts. */
const isJointed = (faction: string, slot: number, parts: object) => 'hip' in parts || faction === 'violet' || MACHINES.has(slot);
/** The part that carries the muzzle. */
const holder = (placed: ReturnType<typeof place>) => placed.arms ?? placed.armR ?? placed.gun ?? placed.torso ?? placed.body!;

/** Where a jointed unit's muzzle is in a pose, in the unit's own space (facing +x, before it is turned). */
export function muzzleAt(faction: string, slot: number, pose: Pose): Vec3 | undefined {
  const model = loaded.get(key(faction, slot));
  const muzzle = model?.points.muzzle;
  if (!model || !muzzle || !isJointed(faction, slot, model.parts)) return undefined;
  const pivots = Object.fromEntries(Object.entries(model.parts).map(([n, p]) => [n, p.pivot]));
  const { rig, root } = rigFor(faction, slot, model.parts, pose);
  return at(holder(place(rig, pivots, root)), muzzle);
}

/** A unit built in joints: every part placed by the rig, the old baked flash carried with the arms if it has no effect. */
function jointed(unit: Worn, faction: string, pose: Pose, slot: number, bakedFlash: boolean): MeshData {
  const pivots = Object.fromEntries(Object.entries(unit.parts).map(([n, p]) => [n, p.pivot]));
  const { rig, root } = rigFor(faction, slot, unit.parts, pose);
  const at_ = place(rig, pivots, root);
  const pieces: MeshData[] = [];
  for (const [name, part] of Object.entries(unit.parts)) {
    pieces.push(moved(part.body, at_[name]!));
    if (part.glow) pieces.push(moved(part.glow, at_[name]!));
  }
  const muzzle = unit.points.muzzle;
  if (muzzle && bakedFlash) { const [x, y, z] = at(holder(at_), muzzle); pieces.push(...flash(x, y, z, pose, unit.machine ? 2.2 : 1)); }
  return fallen(merge(pieces), pose);
}

/** Meshes made from Blender models: they want the smooth, grimy material, not the flat plated one. */
export const smoothMeshes = new WeakSet<MeshData>();

/** A unit ready to draw: the Blender model if there is one, else the old one with its plating and wear. */
export function unitMesh(faction: string, slot: number, accent: number, pose: Pose = { clip: 'idle', t: 0 }, seed = 9): MeshData {
  const smooth = smoothUnit(faction, slot, accent, pose);
  if (smooth) { smoothMeshes.add(smooth); return smooth; }
  return skin(weather(unitModel(faction, slot, accent, pose), seed, 0.4));
}
