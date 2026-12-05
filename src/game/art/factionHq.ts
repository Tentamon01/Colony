/** Each faction's own headquarters, and the three skins that any of them can wear. All fit a circle of radius 2.6. */
import { hex, merge, scaleMesh } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { ball, block, drum } from './shapes';
import { HQ_LAMPS, headquartersModel } from './headquarters';
import { cinderHqModel as cinderHq } from './cinderHq';
import { choirHq } from './choir';
import type { Moving } from './moving';
import { smoothModel } from './smoothModels';
import { skin as plated } from './surface';
import { wearSmooth, weather } from './weather';

export interface HqModel { body: MeshData; glow: MeshData; lamps: Vec3[]; moves: Moving[]; smoke: Vec3[]; smooth?: boolean }

export const HQ_SKINS = [
  { name: 'Field', tone: [1, 1, 1], wear: 0.45, plates: 3 },
  { name: 'Siege', tone: [0.66, 0.7, 0.52], wear: 0.7, plates: 11 },
  { name: 'Parade', tone: [1.22, 1.2, 1.16], wear: 0.12, plates: 29 },
] as const;

const RUST = 0x7a4526, DARK = 0x2a2d33;

/** What a skin adds round the walls: tank traps and wire for Siege, banners for Parade. */
function dressing(skin: number, accent: number): MeshData[] {
  const p: MeshData[] = [];
  if (skin === 1) {
    for (const a of [0.35, 1.0, 2.15, 2.85, 5.9]) {
      const x = Math.cos(a) * 2.5, z = Math.sin(a) * 2.5;
      p.push(block(RUST, 0.55, 0.08, 0.08, x, 0.26, z, a), block(RUST, 0.08, 0.08, 0.55, x, 0.3, z, a), block(RUST, 0.08, 0.5, 0.08, x, 0.36, z, a));
    }
    for (let i = 0; i < 30; i++) { const a = 0.45 + (i / 30) * 1.0; p.push(block(DARK, 0.03, 0.14 + (i % 2) * 0.06, 0.1, Math.cos(a) * 2.58, 0.22, Math.sin(a) * 2.58, -a)); }
  }
  if (skin === 2) {
    for (const [x, z] of [[-0.85, 2.4], [1.25, 2.4], [2.45, -0.9], [-2.4, 1]] as const) {
      p.push(drum(0xd9c27a, 0.035, 0.03, 1.9, x, 0.1, z, 6), block(accent, 0.5, 0.34, 0.04, x + 0.28, 1.78, z), block(0xf2ecd8, 0.5, 0.07, 0.05, x + 0.28, 1.78, z), ball(0xd9c27a, 0.07, x, 2.04, z, 6, 4));
    }
  }
  return p;
}

export function factionHq(faction: string, accent: number, skin = 0): HqModel {
  const base: HqModel = smoothModel(faction, 'hq', accent) ?? (faction === 'teal' ? cinderHq(accent) : faction === 'violet' ? choirHq(accent) : { ...headquartersModel(accent), lamps: HQ_LAMPS });
  return wearSkin(base, accent, skin, 2.6);
}

/**
 * The walls ready to draw, worn, with anything lying round them. A smooth model keeps its rounded shading under the
 * plating; a code-built one is flat on every face.
 */
export function hqBody(hq: { body: MeshData; smooth?: boolean }, seed: number, wear: number, around: MeshData[] = []): MeshData {
  return hq.smooth ? wearSmooth(merge([hq.body, ...around]), seed, Math.min(1, wear * 1.3), 0.14) : plated(merge([weather(hq.body, seed, wear), ...around]));
}

/** Repaints a model in a skin and adds that skin's dressing, sized to the model's radius. */
export function wearSkin<T extends { body: MeshData; moves: Moving[] }>(base: T, accent: number, skin: number, radius: number): T {
  const [r, g, b] = HQ_SKINS[skin]!.tone;
  // The skin repaints the walls; the faction's colour stays as it is.
  const own = hex(accent);
  const repaint = (mesh: MeshData): MeshData => {
    const colors = new Float32Array(mesh.colors!);
    for (let i = 0; i < colors.length; i += 3) {
      if (own.every((v, n) => Math.abs(colors[i + n]! - v) < 0.01)) continue;
      colors[i] = Math.min(1, colors[i]! * r); colors[i + 1] = Math.min(1, colors[i + 1]! * g); colors[i + 2] = Math.min(1, colors[i + 2]! * b);
    }
    return { ...mesh, colors };
  };
  const body = repaint(base.body);
  const moves = base.moves.map((m) => (m.mesh ? { ...m, mesh: repaint(m.mesh) } : m));
  const k = radius / 2.6;
  const extra = dressing(skin, accent).map((m) => scaleMesh(m, k, Math.max(0.65, k), k));
  return { ...base, moves, body: extra.length ? merge([body, ...extra]) : body };
}
