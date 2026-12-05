/** The Null Choir: dark shells, pale blades, nested arches, rings; things hang in the air. */
import { merge } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';
import { rod } from './dish';
import { REST, dying, firing, shift, swing, walking } from './clips';
import type { Pose } from './clips';
import { flash } from './flash';
import { from } from './moving';
import type { Parts } from './moving';
import type { Kind } from '../base';

const TAU = Math.PI * 2;
const kicked = (pose: Pose) => (firing(pose) && pose.t % 0.5 < 0.25 ? -0.06 : 0);

const VOID = 0x17132a, SHELL = 0x2f2a4a, SLATE = 0x4a4468, PALE = 0xcdc7dc, GLOW = 0xc39bff, WHITE = 0xf2e9ff, DEEP = 0x07060e;

/** A tapering curved blade from the ground, bending along the way `lean` points. */
function blade(p: MeshData[], at: Vec3, lean: [number, number], h: number, w: number, color = PALE): void {
  let from: Vec3 = at;
  for (let i = 1; i <= 5; i++) {
    const k = i / 5, bend = Math.sin(k * Math.PI * 0.85);
    const to: Vec3 = [at[0] + lean[0] * bend, at[1] + h * k, at[2] + lean[1] * bend];
    p.push(rod(i % 2 ? color : color === PALE ? PALE : SLATE, from, to, w * (1 - k * 0.75)));
    from = to;
  }
}
/** A ring of beads: flat on the ground, or standing in the xy plane. */
function ring(p: MeshData[], color: number, c: Vec3, r: number, size: number, upright = false, n = 28): void {
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; p.push(block(color, size, size, size, c[0] + Math.cos(a) * r, c[1] + (upright ? Math.sin(a) * r : 0), c[2] + (upright ? 0 : Math.sin(a) * r), upright ? 0 : -a)); }
}
/** A shard hanging in the air, pointed at both ends. */
const shard = (p: MeshData[], color: number, x: number, y: number, z: number, r: number, h: number) => p.push(drum(color, 0, r, h * 0.5, x, y, z, 4), drum(color, r, 0, h * 0.5, x, y + h * 0.5, z, 4));
/** A pointed doorway on a +z face. */
function arch(p: MeshData[], x: number, z: number, w: number, h: number, color: number, thick: number): void {
  for (const s of [-1, 1]) p.push(rod(color, [x + s * w, 0.12, z], [x + s * w, h * 0.6, z], thick), rod(color, [x + s * w, h * 0.6, z], [x + s * w * 0.6, h * 0.86, z], thick), rod(color, [x + s * w * 0.6, h * 0.86, z], [x, h, z], thick));
}

export function choirHq(accent: number): { body: MeshData; glow: MeshData; moves: Parts['m']; smoke: Vec3[]; lamps: Vec3[] } {
  const p: MeshData[] = [drum(DEEP, 2.6, 2.55, 0.1, 0, 0, 0, 24), drum(VOID, 2.0, 1.9, 0.14, 0, 0.1, 0, 24)];
  ring(p, GLOW, [0, 0.26, 0], 1.72, 0.08, false, 44);
  p.push(drum(SHELL, 0.95, 0.55, 1.7, 0, 0.24, 0, 8), drum(accent, 0.6, 0.58, 0.07, 0, 1.9, 0, 8), drum(VOID, 0.55, 0.28, 1.2, 0, 1.97, 0, 8), drum(SHELL, 0.28, 0, 1.15, 0, 3.17, 0, 8));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a); blade(p, [c * 1.75, 0.2, s * 1.75], [-c * 0.7, -s * 0.7], i % 2 ? 2.7 : 2.2, 0.24, i % 2 ? PALE : SLATE); }
  arch(p, 0, 0.98, 0.5, 1.65, PALE, 0.11); arch(p, 0, 1.0, 0.32, 1.3, GLOW, 0.05);
  p.push(block(DEEP, 0.5, 0.85, 0.06, 0, 0.62, 0.92), block(WHITE, 0.05, 0.7, 0.03, 0, 0.62, 0.97));
  const parts: Parts = { p, g: [], m: [], smoke: [] };
  const halo = from(parts);
  ring(p, PALE, [0, 3.35, 0], 0.85, 0.07, false, 34);
  for (const [x, z, y] of [[-1.15, 0.2, 2.9], [1.2, -0.3, 2.5], [0.4, -1.1, 3.5]] as const) shard(p, SLATE, x, y, z, 0.15, 0.6);
  halo('spin', [0, 3.35, 0], 0.4);
  const crown = from(parts);
  shard(parts.g, GLOW, 0, 4.4, 0, 0.18, 0.7);
  crown('bob', [0, 4.7, 0], 1.4);
  parts.g.push(block(WHITE, 0.05, 0.7, 0.03, 0, 0.62, 0.99));
  return { body: merge(p), glow: merge(parts.g), moves: parts.m, smoke: [], lamps: [[0, 1.5, 1.4], [1.9, 1.0, 0.8], [-1.9, 1.0, 0.8]] };
}

/** The walls of a Choir building: a low dark dish held by curved blades. Returns the roof height. */
export function choirShell(parts: Parts, accent: number, r: number): number {
  const { p, g } = parts;
  const h = 0.35 + r * 0.22, top = 0.12 + h;
  p.push(drum(DEEP, r, r * 0.97, 0.1, 0, 0, 0, 24), drum(SHELL, r * 0.76, r * 0.52, h * 0.6, 0, 0.1, 0, 8), drum(VOID, r * 0.52, r * 0.7, h * 0.4, 0, 0.1 + h * 0.6, 0, 8), drum(accent, r * 0.72, r * 0.72, 0.06, 0, top - 0.02, 0, 8), drum(SLATE, r * 0.62, r * 0.55, 0.1, 0, top + 0.03, 0, 8));
  const breath = from(parts);
  ring(g, GLOW, [0, 0.13, 0], r * 0.88, 0.06, false, 30);
  breath('pulse', [0, 0.13, 0], 1.6);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 2.2, c = Math.cos(a), s = Math.sin(a); blade(p, [c * r * 0.9, 0.1, s * r * 0.9], [-c * r * 0.28, -s * r * 0.28], top + 0.8, 0.17, i % 2 ? SLATE : PALE); }
  arch(p, 0, r * 0.72, r * 0.2, top * 0.95, PALE, 0.07);
  p.push(block(DEEP, r * 0.28, h * 0.6, 0.06, 0, 0.1 + h * 0.3, r * 0.68));
  g.push(block(WHITE, 0.04, h * 0.5, 0.03, 0, 0.1 + h * 0.3, r * 0.68 + 0.05));
  return top + 0.13;
}

export function choirEquipment(parts: Parts, kind: Kind, accent: number, y: number): boolean {
  const { p, g } = parts;
  if (kind === 'power') {
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.6, c = Math.cos(a), s = Math.sin(a); blade(p, [c * 0.6, y, s * 0.6], [-c * 0.2, -s * 0.2], 1.2, 0.13); }
    const orb = from(parts);
    g.push(ball(GLOW, 0.28, 0, y + 0.65, 0, 12, 8), ball(WHITE, 0.13, 0.1, y + 0.72, 0.18, 8, 6));
    ring(p, PALE, [0, y + 0.65, 0], 0.46, 0.05, true, 24);
    orb('spin', [0, y + 0.65, 0], 1.2);
  } else if (kind === 'refinery') {
    p.push(drum(VOID, 0.45, 0.72, 0.4, -0.25, y, -0.1, 10));
    g.push(drum(GLOW, 0.56, 0.56, 0.04, -0.25, y + 0.4, -0.1, 10));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, c = Math.cos(a), s = Math.sin(a); blade(p, [-0.25 + c * 0.7, y + 0.2, -0.1 + s * 0.7], [-c * 0.35, -s * 0.35], 0.7, 0.12); }
    const drawn = from(parts);
    shard(g, WHITE, -0.25, y + 0.75, -0.1, 0.12, 0.45);
    drawn('bob', [-0.25, y + 0.95, -0.1], 2);
  } else if (kind === 'barracks') {
    for (const x of [-0.55, 0, 0.55]) {
      for (const s of [-1, 1]) p.push(rod(PALE, [x + s * 0.22, y, 0], [x + s * 0.22, y + 0.55, 0], 0.08), rod(PALE, [x + s * 0.22, y + 0.55, 0], [x, y + 0.95, 0], 0.08));
      p.push(block(DEEP, 0.3, 0.55, 0.04, x, y + 0.28, -0.02));
      g.push(block(GLOW, 0.04, 0.38, 0.03, x, y + 0.3, 0.02));
    }
    p.push(block(accent, 1.5, 0.06, 0.5, 0, y + 0.02, 0));
    const watch = from(parts);
    shard(g, WHITE, 0, y + 1.15, 0, 0.12, 0.45);
    for (const x of [-0.3, 0.3]) shard(p, SLATE, x, y + 1.2, 0, 0.07, 0.3);
    watch('bob', [0, y + 1.35, 0], 1.6);
  } else return false;
  return true;
}

export function choirDefence(parts: Parts, kind: Kind, accent: number): void {
  const { p, g } = parts;
  p.push(drum(DEEP, 1, 0.95, 0.1, 0, 0, 0, 16), drum(VOID, 0.45, 0.3, 0.2, 0, 0.1, 0, 10), drum(accent, 0.32, 0.32, 0.05, 0, 0.28, 0, 10));
  ring(g, GLOW, [0, 0.13, 0], 0.85, 0.055, false, 26);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.6; p.push(rod(SLATE, [Math.cos(a) * 0.85, 0.1, Math.sin(a) * 0.85], [Math.cos(a) * 0.6, 0.7, Math.sin(a) * 0.6], 0.13), rod(PALE, [Math.cos(a) * 0.6, 0.7, Math.sin(a) * 0.6], [Math.cos(a) * 0.2, 0.78, Math.sin(a) * 0.2], 0.07)); }
  const head = from(parts);
  const eye = () => { p.push(ball(SHELL, 0.42, 0, 1.25, 0, 14, 10), drum(accent, 0.43, 0.43, 0.05, 0, 1.23, 0, 14)); shard(p, SLATE, -0.2, 1.72, 0, 0.12, 0.55); };
  if (kind === 'gunPost') {
    eye(); p.push(ball(PALE, 0.22, 0.26, 1.26, 0, 10, 8), ball(DEEP, 0.12, 0.45, 1.27, 0, 8, 6));
    for (const z of [-0.3, 0.3]) p.push(rod(PALE, [0.1, 1.25, z], [1.0, 1.25, z * 0.35], 0.07));
    g.push(block(GLOW, 0.02, 0.15, 0.03, 0.57, 1.27, 0));
  } else if (kind === 'gatling') {
    eye();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.push(rod(PALE, [0.2, 1.25 + Math.sin(a) * 0.3, Math.cos(a) * 0.3], [0.95, 1.25 + Math.sin(a) * 0.15, Math.cos(a) * 0.15], 0.06)); g.push(ball(GLOW, 0.045, 0.97, 1.25 + Math.sin(a) * 0.15, Math.cos(a) * 0.15, 5, 3)); }
  } else if (kind === 'missileBattery') {
    eye();
    for (const z of [-0.65, 0.65]) for (const [dy, dx] of [[0, 0], [0.35, -0.12], [0.7, -0.24]] as const) { shard(p, PALE, dx, 0.95 + dy, z, 0.11, 0.42); g.push(ball(GLOW, 0.05, dx + 0.1, 1.16 + dy, z, 5, 3)); }
  } else if (kind === 'beamTower') {
    p.push(drum(SHELL, 0.32, 0.1, 1.9, 0, 0.25, 0, 4), drum(PALE, 0.12, 0, 0.5, 0, 2.15, 0, 4));
    for (const x of [-0.45, 0.45]) blade(p, [x, 0.1, 0], [-x * 0.45, 0], 2.5, 0.14);
    const lens = from(parts);
    g.push(ball(WHITE, 0.2, 0, 2.85, 0, 10, 8));
    ring(p, PALE, [0, 2.85, 0], 0.34, 0.05, true, 20);
    lens('spin', [0, 2.85, 0], 1.6);
  } else {
    const turn = from(parts);
    for (const [i, y] of [0.9, 1.45, 2.0].entries()) ring(p, i % 2 ? GLOW : PALE, [0, y, 0], 0.55 - i * 0.12, 0.08, false, 18);
    turn('spin', [0, 1.45, 0], 1.8);
    const orb = from(parts);
    shard(g, GLOW, 0, 2.2, 0, 0.26, 0.75);
    orb('bob', [0, 2.55, 0], 3);
  }
  if (kind === 'gunPost' || kind === 'gatling' || kind === 'missileBattery') { head('sweep', [0, 0.7, 0], 0.55); parts.m[parts.m.length - 1]!.aims = true; }
}

interface Singer { bulk: number; arm: 'fork' | 'lance' | 'bells' | 'staff'; crown?: boolean }
const KITS: Record<number, Singer> = { 0: { bulk: 1, arm: 'fork' }, 1: { bulk: 1, arm: 'lance' }, 3: { bulk: 1.35, arm: 'bells' }, 5: { bulk: 1.15, arm: 'staff', crown: true } };

/** A robed figure that does not touch the ground: hollow hood, one slit of light, a halo. */
function singer(accent: number, o: Singer, pose: Pose): MeshData {
  const k = o.bulk, p: MeshData[] = [], sway = walking(pose) ? Math.sin(pose.t * TAU) : 0;
  p.push(drum(SHELL, 0.1, 0.34 * k, 0.5, 0, 0.18, 0, 8), drum(SHELL, 0.34 * k, 0.2 * k, 0.5, 0, 0.68, 0, 8), drum(accent, 0.345 * k, 0.34 * k, 0.06, 0, 0.66, 0, 8), block(PALE, 0.05, 0.7, 0.1, 0.27 * k, 0.8, 0));
  for (const s of [-1, 1]) { const z = s * 0.2 * k; p.push(rod(VOID, [-0.1, 0.6, z], [-0.24 - (walking(pose) ? 0.18 : 0), 0.08 + s * sway * 0.08, z * 1.3], 0.09), rod(PALE, [0.02, 1.12, z * 1.1], [-0.05, 1.3, z * 2.2], 0.1), rod(SLATE, [0.02, 1.05, z * 1.4], [0.3, 0.82, z * 1.2], 0.09)); }
  p.push(drum(VOID, 0.22, 0.2, 0.22, 0.02, 1.18, 0, 8), drum(VOID, 0.2, 0, 0.32, -0.01, 1.4, 0, 8), block(DEEP, 0.05, 0.22, 0.2, 0.2, 1.28, 0), block(WHITE, 0.02, 0.17, 0.035, 0.235, 1.28, 0));
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; p.push(block(GLOW, 0.04, 0.045, 0.045, -0.18, 1.34 + Math.sin(a) * 0.36, Math.cos(a) * 0.36)); }
  const z = 0.28 * k;
  if (o.arm === 'fork') {
    p.push(rod(PALE, [0.36, 0.35, z], [0.36, 1.55, z], 0.045), rod(PALE, [0.36, 1.53, z - 0.07], [0.36, 1.53, z + 0.07], 0.035), ball(GLOW, 0.06, 0.36, 1.7, z, 8, 6));
    for (const d of [-0.07, 0.07]) p.push(rod(PALE, [0.36, 1.52, z + d], [0.36, 1.88, z + d], 0.035));
    p.push(...flash(0.5, 1.7, z, pose, 1.4, WHITE, GLOW));
  } else if (o.arm === 'lance') {
    p.push(rod(PALE, [-0.1, 0.9, z], [1.05, 0.9, z], 0.06), drum(SLATE, 0.09, 0.09, 0.14, 0.35, 0.83, z, 6));
    shard(p, GLOW, 1.1, 0.75, z, 0.07, 0.3);
    p.push(...flash(1.25, 0.9, z, pose, 1.4, WHITE, GLOW));
  } else if (o.arm === 'bells') {
    const out = firing(pose) && pose.t % 0.5 < 0.25 ? 0.3 : 0;
    for (const s of [-1, 1]) p.push(rod(PALE, [0.2, 0.9, s * 0.45], [0.45 + out, 0.62, s * 0.5], 0.05), drum(PALE, 0.22, 0.1, 0.3, 0.45 + out, 0.32, s * 0.5, 10), drum(DEEP, 0.18, 0.18, 0.02, 0.45 + out, 0.31, s * 0.5, 10), ball(GLOW, 0.06, 0.45 + out, 0.3, s * 0.5, 6, 4));
  } else {
    p.push(rod(PALE, [0.36, 0.2, z], [0.36, 1.9, z], 0.05));
    ring(p, PALE, [0.36, 2.08, z], 0.2, 0.05, true, 16);
    p.push(ball(GLOW, 0.09, 0.36, 2.08, z, 8, 6), ...flash(0.55, 2.08, z, pose, 2, WHITE, GLOW));
  }
  if (o.crown) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; shard(p, PALE, -0.2, 1.55 + Math.cos(a) * 0.32, Math.sin(a) * 0.55, 0.05, 0.28); }
  const hover = 0.06 + (walking(pose) ? sway * 0.04 : pose.clip === 'idle' && pose.t > 0 ? 0.05 : 0);
  return dying(shift(merge(p), kicked(pose) + (walking(pose) ? 0.04 : 0), hover), pose, 'person');
}

/** The scout: a low flying crescent of pale blades round one light. */
function wisp(accent: number, pose: Pose): MeshData {
  const p: MeshData[] = [];
  p.push(drum(VOID, 0.08, 0.34, 0.16, 0, 0.46, 0, 8), drum(SHELL, 0.34, 0.12, 0.2, 0, 0.62, 0, 8), drum(accent, 0.35, 0.35, 0.04, 0, 0.61, 0, 8), ball(GLOW, 0.14, 0.28, 0.7, 0, 8, 6));
  for (const s of [-1, 1]) p.push(rod(SLATE, [-0.1, 0.65, s * 0.25], [0.15, 0.68, s * 0.72], 0.16), rod(PALE, [0.15, 0.68, s * 0.72], [0.65, 0.66, s * 0.62], 0.12), rod(PALE, [0.65, 0.66, s * 0.62], [1.1, 0.62, s * 0.24], 0.06), rod(SLATE, [-0.25, 0.65, s * 0.15], [-0.95, 0.8, s * 0.35], 0.07));
  if (walking(pose)) for (const s of [-1, 1]) p.push(ball(GLOW, 0.07 + (Math.floor(pose.t * 4) % 2) * 0.04, -1.0, 0.8, s * 0.36, 6, 4));
  p.push(...flash(1.2, 0.65, 0, pose, 1.2, WHITE, GLOW));
  const hover = walking(pose) ? Math.sin(pose.t * TAU) * 0.04 : pose.clip === 'idle' && pose.t > 0 ? 0.05 : 0;
  return dying(shift(merge(p), kicked(pose), hover), pose, 'machine');
}

/** The Dirge Engine: a broad hovering ray that carries one great upright ring, its voice gathered at the middle. */
function dirge(accent: number, pose: Pose): MeshData {
  const p: MeshData[] = [];
  ring(p, GLOW, [0, 0.14, 0], 0.5, 0.05, false, 20);
  p.push(drum(VOID, 0.2, 0.62, 0.26, -0.15, 0.32, 0, 8), drum(SHELL, 0.62, 0.34, 0.24, -0.15, 0.58, 0, 8), drum(accent, 0.64, 0.64, 0.05, -0.15, 0.56, 0, 8));
  for (const s of [-1, 1]) {
    p.push(rod(SHELL, [-0.3, 0.62, s * 0.4], [0.1, 0.66, s * 1.05], 0.3), rod(PALE, [0.1, 0.66, s * 1.05], [0.8, 0.6, s * 0.95], 0.18), rod(PALE, [0.8, 0.6, s * 0.95], [1.4, 0.54, s * 0.55], 0.09), rod(SLATE, [-0.4, 0.6, s * 0.35], [-1.35, 0.75, s * 0.8], 0.12));
    p.push(rod(SLATE, [0.05, 0.75, s * 0.42], [0.2, 1.2, s * 0.68], 0.12));
    shard(p, SLATE, -0.95, 1.0, s * 0.62, 0.1, 0.5);
  }
  const pulse = firing(pose) ? 1.5 : pose.clip === 'idle' && pose.t > 0 ? 1.15 : 1;
  ring(p, PALE, [0.2, 1.38, 0], 0.7, 0.12, true, 36);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; p.push(rod(PALE, [0.2, 1.38 + Math.sin(a) * 0.66, Math.cos(a) * 0.66], [0.34, 1.38 + Math.sin(a) * 0.26, Math.cos(a) * 0.26], 0.07)); }
  p.push(ball(GLOW, 0.17 * pulse, 0.34, 1.38, 0, 12, 8), ball(WHITE, 0.08 * pulse, 0.46, 1.42, 0.04, 8, 6));
  p.push(...flash(0.8, 1.38, 0, pose, 2.6, WHITE, GLOW));
  const hover = walking(pose) ? Math.sin(pose.t * TAU) * 0.035 : pose.clip === 'idle' && pose.t > 0 ? 0.04 : 0;
  return dying(shift(merge(p), kicked(pose), hover), pose, 'machine');
}

export function choirUnit(slot: number, accent: number, pose: Pose = REST): MeshData {
  if (slot === 2) return wisp(accent, pose);
  if (slot === 4) return dirge(accent, pose);
  return singer(accent, KITS[slot] ?? KITS[0]!, pose);
}
