/**
 * Headquarters and buildings remade smooth in Blender from their code-built designs (tools/blender/cinder_hq.py and
 * building.py). Motions, smoke and lamp places come from the same record each model was built from. Without the file
 * the code-built one is used.
 */
import { hex, merge, translate } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { loadParts } from './glb';
import type { Parts } from './glb';
import type { Motion, Moving } from './moving';
import cinder from '../../../tools/blender/cinder_hq.json';

interface Record { moves: { group: string; motion: string; at: number[]; speed: number; finish?: string; aims?: boolean }[]; smoke: number[][]; lamps: number[][] }

const records = Object.fromEntries(Object.entries(import.meta.glob<Record>('../../../tools/blender/records/*.json', { eager: true, import: 'default' }))
  .map(([path, record]) => [path.replace(/^.*\/|\.json$/g, ''), record]));

/** Every model there is a record for, by name: the file to load and the record it was built from. */
const MODELS: { [name: string]: { file: string; record: Record } } = {
  ...Object.fromEntries(Object.entries(records).map(([name, record]) => [name, { file: `buildings/${name}`, record }])),
  cinder_hq: { file: 'cinder_hq', record: cinder },
};
const FILE: { [faction: string]: string } = { teal: 'cinder', violet: 'choir' };
const loaded = new Map<string, Parts>();

export async function preloadSmooth(): Promise<void> {
  await Promise.all(Object.entries(MODELS).map(async ([name, { file }]) => {
    try { loaded.set(name, await loadParts(file)); } catch { /* not made yet */ }
  }));
}

/** The smooth model of a faction's building of a kind ('hq' for the headquarters), if there is one. */
export function smoothModel(faction: string, kind: string, accent: number): { body: MeshData; glow: MeshData; moves: Moving[]; smoke: Vec3[]; lamps: Vec3[]; smooth: true } | undefined {
  const name = `${FILE[faction]}_${kind}`;
  const model = loaded.get(name), record = MODELS[name]?.record;
  if (!model || !record) return undefined;
  const own = hex(accent);
  const share = (name: string, glow: boolean) => {
    const meshes = (model.parts[name]?.pieces ?? []).filter((x) => x.material.startsWith('glow_') === glow)
      .map((x) => (x.material === 'accent' ? { ...x.mesh, colors: new Float32Array(x.mesh.positions.length).map((_, i) => own[i % 3]!) } : x.mesh));
    return meshes.length ? merge(meshes) : undefined;
  };
  const moves: Moving[] = record.moves.map((m) => {
    const at = m.at as Vec3, mesh = share(m.group, false), glow = share(m.group, true);
    const local = (x: MeshData) => translate(x, -at[0], -at[1], -at[2]);
    return { at, motion: m.motion as Motion, speed: m.speed, ...(m.finish ? { finish: m.finish as 'dish' } : {}), ...(m.aims ? { aims: true } : {}), ...(mesh ? { mesh: local(mesh) } : {}), ...(glow ? { glow: local(glow) } : {}) };
  });
  return { body: share('body', false)!, glow: share('body', true) ?? merge([]), moves, smoke: record.smoke as Vec3[], lamps: record.lamps as Vec3[], smooth: true };
}
