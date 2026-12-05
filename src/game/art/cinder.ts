/** The Cinder Tribunal: black cast iron, furnaces, chimneys, spikes. Faces +x / +z. */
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
import { furnaceEngine } from './cinderEngine';

const TAU = Math.PI * 2;
const kicked = (pose: Pose) => (firing(pose) && pose.t % 0.5 < 0.25 ? -0.06 : 0);

const IRON = 0x332c2a, PLATE = 0x54433b, EDGE = 0x75594a, RUST = 0x8a3b1c, SOOT = 0x120d0c, BRASS = 0xa8782f, EMBER = 0xff6a1a, HOT = 0xffc24a;

/** A leaning smokestack with iron bands and a toothed, glowing mouth. */
function stack(p: MeshData[], from: Vec3, to: Vec3, r: number): void {
  p.push(rod(IRON, from, to, r * 2));
  for (const k of [0.3, 0.65, 0.97]) {
    const at = from.map((v, i) => v + (to[i]! - v) * k) as Vec3;
    p.push(drum(k > 0.9 ? EDGE : RUST, r * 1.35, r * 1.35, r * 0.5, at[0], at[1], at[2], 8));
  }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.push(drum(IRON, r * 0.3, 0, r * 1.1, to[0] + Math.cos(a) * r * 1.1, to[1] + r * 0.4, to[2] + Math.sin(a) * r * 1.1, 4)); }
  p.push(drum(EMBER, r * 0.9, r * 0.9, 0.04, to[0], to[1] + r * 0.5, to[2], 8));
}
const spike = (p: MeshData[], x: number, y: number, z: number, h: number, r = h * 0.18) => p.push(drum(IRON, r, 0, h, x, y, z, 4));
/** A furnace door on a +z face: a glowing mouth behind iron bars. */
function furnace(p: MeshData[], x: number, y: number, z: number, w: number, h: number): void {
  p.push(block(EDGE, w * 1.3, h * 1.25, 0.08, x, y, z), block(EMBER, w, h, 0.04, x, y, z + 0.05), block(HOT, w * 0.6, h * 0.45, 0.02, x, y - h * 0.22, z + 0.08));
  for (let i = -2; i <= 2; i++) p.push(block(SOOT, w * 0.07, h * 1.05, 0.04, x + (i * w) / 5, y, z + 0.1));
}
const rivets = (p: MeshData[], r: number, y: number, n = 16) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; p.push(ball(BRASS, 0.035, Math.cos(a) * r, y, Math.sin(a) * r, 5, 3)); } };

/** The walls of a Cinder building: a riveted furnace drum. Returns the roof height. */
export function cinderShell(parts: Parts, accent: number, r: number): number {
  const { p, g, smoke } = parts;
  const h = 0.35 + r * 0.22, top = 0.12 + h;
  p.push(drum(SOOT, r, r * 0.95, 0.12, 0, 0, 0, 6), drum(IRON, r * 0.74, r * 0.68, h, 0, 0.12, 0, 10), drum(accent, r * 0.72, r * 0.72, 0.07, 0, 0.12 + h * 0.74, 0, 10), drum(PLATE, r * 0.76, r * 0.62, 0.14, 0, top, 0, 10));
  rivets(p, r * 0.73, 0.22); rivets(p, r * 0.7, top - 0.08);
  furnace(p, 0, 0.12 + h * 0.4, r * 0.7, r * 0.42, h * 0.55);
  const fire = from(parts);
  g.push(block(HOT, r * 0.34, 0.1, 0.03, 0, 0.12 + h * 0.24, r * 0.7 + 0.13));
  fire('flicker', [0, 0.12 + h * 0.18, r * 0.7 + 0.13], 5);
  for (const side of [-1, 1]) {
    stack(p, [side * r * 0.66, 0.3, -r * 0.34], [side * r * 0.9, top + 0.75 + (side < 0 ? 0.35 : 0), -r * 0.5], r * 0.09);
    p.push(pipe(RUST, 0.08, r * 0.8, 'z', side * r * 0.78, 0.3, r * 0.05, 8));
    g.push(block(EMBER, 0.05, h * 0.35, r * 0.16, side * r * 0.71, 0.12 + h * 0.4, r * 0.18));
  }
  for (let i = 0; i < 7; i++) { const a = 2.3 + i * 0.5; spike(p, Math.cos(a) * r * 0.86, 0.12, Math.sin(a) * r * 0.86, 0.45); }
  smoke.push([-r * 0.9, top + 1.2, -r * 0.5]);
  return top + 0.14;
}

/** The roof of the three working buildings. Returns false for kinds that use the shared signs. */
export function cinderEquipment(parts: Parts, kind: Kind, accent: number, y: number): boolean {
  const { p, g, smoke } = parts;
  if (kind === 'power') {
    p.push(ball(PLATE, 0.55, 0, y + 0.1, 0, 12, 8), drum(accent, 0.57, 0.57, 0.07, 0, y + 0.1, 0, 12), drum(IRON, 0.22, 0.28, 0.2, 0, y + 0.55, 0, 8));
    const vent = from(parts);
    g.push(drum(EMBER, 0.2, 0.2, 0.12, 0, y + 0.75, 0, 8));
    vent('flicker', [0, y + 0.75, 0], 4);
    for (const [z, speed] of [[-0.62, 4], [0.62, 5.2]] as const) {
      p.push(drum(IRON, 0.14, 0.14, 0.3, 0, y - 0.1, z, 8));
      const ram = from(parts);
      p.push(drum(BRASS, 0.05, 0.05, 0.4, 0, y + 0.1, z, 8), drum(RUST, 0.13, 0.13, 0.12, 0, y + 0.48, z, 8));
      ram('piston', [0, y + 0.3, z], speed);
    }
    for (const x of [-0.7, 0.7]) stack(p, [x, y - 0.1, 0.1], [x * 1.15, y + 1.1, 0.1], 0.13);
    smoke.push([0, y + 0.85, 0]);
  } else if (kind === 'refinery') {
    p.push(drum(IRON, 0.35, 0.6, 0.55, -0.4, y, -0.2, 10), drum(RUST, 0.64, 0.64, 0.1, -0.4, y + 0.52, -0.2, 10), block(PLATE, 0.5, 0.14, 1.2, 0.65, y + 0.12, 0.25));
    g.push(drum(HOT, 0.52, 0.52, 0.05, -0.4, y + 0.62, -0.2, 10));
    const belt = from(parts);
    for (let i = 0; i < 5; i++) g.push(block(HOT, 0.3, 0.05, 0.14, 0.65, y + 0.21, -0.2 + i * 0.22));
    belt('slide', [0.65, y + 0.21, 0], 4);
    stack(p, [0.55, y, -0.6], [0.7, y + 1.5, -0.75], 0.14);
    smoke.push([0.7, y + 1.6, -0.75]);
  } else if (kind === 'barracks') {
    p.push(block(IRON, 1.1, 0.4, 0.7, 0, y + 0.18, -0.1), block(accent, 1.14, 0.06, 0.74, 0, y + 0.36, -0.1), block(EDGE, 0.9, 0.12, 0.5, 0, y + 0.45, -0.1));
    for (const x of [-0.3, 0, 0.3]) g.push(block(EMBER, 0.1, 0.18, 0.03, x, y + 0.16, 0.26));
    for (const x of [-0.65, 0.65]) {
      p.push(drum(IRON, 0.04, 0.03, 1.4, x, y, 0.2, 6)); spike(p, x, y + 1.4, 0.2, 0.25);
      const banner = from(parts);
      p.push(block(accent, 0.28, 0.6, 0.04, x, y + 1.0, 0.22), block(SOOT, 0.08, 0.3, 0.05, x, y + 1.0, 0.24));
      banner('wave', [x, y + 1.0, 0.2], 3 + x);
    }
  } else return false;
  return true;
}

/** A defence: iron footing, then the weapon, facing +x. */
export function cinderDefence(parts: Parts, kind: Kind, accent: number): void {
  const { p, g } = parts;
  p.push(drum(SOOT, 1, 0.94, 0.12, 0, 0, 0, 6), drum(IRON, 0.7, 0.42, 0.55, 0, 0.12, 0, 6), drum(accent, 0.45, 0.45, 0.07, 0, 0.64, 0, 8));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.push(rod(EDGE, [Math.cos(a) * 0.85, 0.12, Math.sin(a) * 0.85], [Math.cos(a) * 0.4, 0.62, Math.sin(a) * 0.4], 0.1)); }
  const head = from(parts);
  const pot = () => {
    p.push(ball(PLATE, 0.44, -0.05, 1.02, 0, 12, 8), drum(IRON, 0.46, 0.46, 0.1, -0.05, 0.98, 0, 10));
    g.push(block(EMBER, 0.05, 0.08, 0.3, 0.37, 1.25, 0));
    for (const z of [-0.34, 0.34]) stack(p, [-0.32, 1.15, z], [-0.55, 1.7, z * 1.3], 0.07);
  };
  if (kind === 'gunPost') {
    pot(); p.push(pipe(IRON, 0.2, 0.75, 'x', 0.55, 1.06, 0, 10), pipe(EDGE, 0.26, 0.14, 'x', 0.92, 1.06, 0, 10));
    g.push(pipe(EMBER, 0.13, 0.04, 'x', 1.0, 1.06, 0, 8));
  } else if (kind === 'gatling') {
    pot(); for (const z of [-0.2, 0, 0.2]) for (const y of [0.95, 1.13]) p.push(pipe(IRON, 0.055, 0.8, 'x', 0.65, y, z, 6));
    p.push(pipe(EDGE, 0.3, 0.08, 'x', 0.95, 1.04, 0, 8), block(RUST, 0.3, 0.35, 0.24, -0.1, 0.9, 0.52));
  } else if (kind === 'missileBattery') {
    pot();
    for (const z of [-0.42, 0.42]) for (const [dy, dz] of [[0, -0.1], [0, 0.1], [0.2, 0]] as const) {
      p.push(rod(IRON, [-0.35, 1.2 + dy, z + dz], [0.4, 1.6 + dy, z + dz], 0.15));
      g.push(ball(EMBER, 0.07, 0.43, 1.62 + dy, z + dz, 6, 4));
    }
  } else if (kind === 'beamTower') {
    stack(p, [0, 0.65, 0], [0, 2.4, 0], 0.22);
    const orb = from(parts);
    g.push(ball(HOT, 0.24, 0, 2.85, 0, 10, 8), drum(EMBER, 0.16, 0, 0.35, 0, 3.0, 0, 6));
    orb('flicker', [0, 2.85, 0], 3);
  } else {
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; p.push(rod(IRON, [Math.cos(a) * 0.45, 0.65, Math.sin(a) * 0.45], [Math.cos(a) * 0.12, 2.3, Math.sin(a) * 0.12], 0.09)); spike(p, Math.cos(a) * 0.4, 2.2, Math.sin(a) * 0.4, 0.4); }
    for (const [i, y] of [1.0, 1.45, 1.9].entries()) p.push(drum(i % 2 ? RUST : BRASS, 0.42 - i * 0.08, 0.42 - i * 0.08, 0.08, 0, y, 0, 8));
    const orb = from(parts);
    g.push(ball(EMBER, 0.22, 0, 2.55, 0, 10, 8));
    orb('bob', [0, 2.55, 0], 3);
  }
  if (kind === 'gunPost' || kind === 'gatling' || kind === 'missileBattery') { head('sweep', [0, 0.7, 0], 0.55); parts.m[parts.m.length - 1]!.aims = true; }
}

interface Stoker { bulk: number; gun: 'lance' | 'cannon' | 'prod' | 'maul'; shield?: boolean; banner?: boolean }
const KITS: Record<number, Stoker> = { 0: { bulk: 1, gun: 'lance' }, 1: { bulk: 1.05, gun: 'prod' }, 3: { bulk: 1.35, gun: 'maul', shield: true }, 5: { bulk: 1.2, gun: 'cannon', banner: true } };

/** A hunched figure in a welded mask with a furnace on the back. */
function stoker(accent: number, o: Stoker, pose: Pose): MeshData {
  const k = o.bulk, p: MeshData[] = [], legs: MeshData[] = [], stride = walking(pose) ? Math.sin(pose.t * TAU) : 0;
  for (const s of [-1, 1]) {
    const z = s * 0.17 * k, leg = [block(SOOT, 0.3, 0.14, 0.2, 0.04, 0.07, z), block(IRON, 0.18, 0.34, 0.18 * k, -0.03, 0.3, z), block(PLATE, 0.22, 0.2, 0.22 * k, 0.02, 0.52, z), drum(IRON, 0.04, 0, 0.16, 0.14, 0.55, z, 4)];
    legs.push(shift(swing(merge(leg), 0, 0.66, s * stride * 0.5), 0, walking(pose) ? Math.max(0, s * Math.cos(pose.t * TAU)) * 0.08 : 0));
  }
  p.push(block(IRON, 0.32, 0.16, 0.44 * k, 0, 0.7, 0), block(PLATE, 0.4 * k, 0.42, 0.56 * k, 0.04, 0.96, 0), block(accent, 0.05, 0.5, 0.14, 0.26 * k, 0.82, 0), block(BRASS, 0.42 * k, 0.06, 0.58 * k, 0.04, 0.76, 0));
  p.push(block(IRON, 0.26, 0.28, 0.26, 0.2 * k, 1.25, 0), block(EDGE, 0.08, 0.3, 0.3, 0.2 * k + 0.13, 1.23, 0), block(EMBER, 0.03, 0.045, 0.24, 0.2 * k + 0.18, 1.28, 0), block(SOOT, 0.03, 0.1, 0.04, 0.2 * k + 0.18, 1.17, 0));
  for (const s of [-1, 1]) { const z = s * 0.36 * k; p.push(ball(IRON, 0.2 * k, 0, 1.16, z, 8, 5), block(PLATE, 0.13, 0.34, 0.13, 0.08, 0.9, z * 1.1), block(IRON, 0.26, 0.13, 0.14, 0.24, 0.78, z * 0.94)); spike(p, -0.02, 1.28, z * 1.2, 0.28); }
  p.push(drum(IRON, 0.2 * k, 0.2 * k, 0.46, -0.3 * k, 0.82, 0, 8), drum(EMBER, 0.205 * k, 0.205 * k, 0.09, -0.3 * k, 0.96, 0, 8));
  for (const z of [-0.11, 0.11]) stack(p, [-0.32 * k, 1.25, z], [-0.46 * k, 1.68, z * 1.5], 0.045);
  const z = 0.24 * k, held = p.length;
  if (o.gun === 'lance') p.push(pipe(IRON, 0.05, 0.9, 'x', 0.5, 0.8, z, 6), pipe(EDGE, 0.09, 0.16, 'x', 0.92, 0.8, z, 8), ball(EMBER, 0.08, 1.03, 0.8, z, 6, 4), pipe(RUST, 0.09, 0.24, 'x', 0.26, 0.68, z, 8));
  else if (o.gun === 'cannon') p.push(pipe(IRON, 0.15, 0.75, 'x', 0.55, 0.82, z, 8), pipe(BRASS, 0.19, 0.12, 'x', 0.92, 0.82, z, 8), pipe(EMBER, 0.09, 0.04, 'x', 0.99, 0.82, z, 8), block(RUST, 0.24, 0.24, 0.2, 0.2, 0.66, z));
  else if (o.gun === 'prod') { p.push(pipe(BRASS, 0.04, 0.75, 'x', 0.55, 0.8, z, 6), ball(HOT, 0.06, 1.1, 0.8, z, 6, 4)); for (const dz of [-0.09, 0.09]) p.push(rod(IRON, [0.88, 0.8, z], [1.14, 0.8, z + dz], 0.04)); }
  else p.push(pipe(IRON, 0.04, 0.9, 'x', 0.4, 0.78, z, 6), block(PLATE, 0.28, 0.36, 0.36, 0.9, 0.78, z), block(EMBER, 0.29, 0.07, 0.37, 0.9, 0.78, z), drum(IRON, 0.08, 0, 0.2, 0.9, 0.96, z, 4));
  if (firing(pose) && o.gun === 'maul') p.push(swing(merge(p.splice(held)), 0.1, 0.95, pose.t % 0.5 < 0.25 ? 0.9 : -0.4));
  else p.push(...flash(1.15, 0.8, z, pose, o.gun === 'cannon' ? 2 : 1.3, HOT, EMBER));
  if (o.shield) { p.push(block(IRON, 0.09, 0.95, 0.5, 0.42, 0.66, -0.4 * k), block(accent, 0.1, 0.09, 0.52, 0.43, 0.9, -0.4 * k), block(EMBER, 0.1, 0.05, 0.24, 0.43, 1.02, -0.4 * k)); for (const dz of [-0.18, 0, 0.18]) spike(p, 0.42, 1.12, -0.4 * k + dz, 0.2); }
  if (o.banner) { p.push(drum(IRON, 0.03, 0.03, 1.3, -0.5, 0.9, -0.2, 6), block(accent, 0.04, 0.6, 0.42, -0.52, 1.85, -0.2), block(SOOT, 0.05, 0.34, 0.1, -0.53, 1.82, -0.2)); spike(p, -0.5, 2.2, -0.2, 0.25); }
  const lift = walking(pose) ? Math.abs(Math.cos(pose.t * TAU)) * 0.05 : pose.clip === 'idle' && pose.t > 0 ? 0.022 : 0;
  return dying(merge([...legs, shift(merge(p), kicked(pose), lift)]), pose, 'person');
}

/** The scout: one great spiked wheel with a furnace slung inside it. */
function wheelRunner(accent: number, pose: Pose): MeshData {
  const p: MeshData[] = [], roll = walking(pose) ? pose.t * (TAU / 12) : 0;
  for (const z of [-0.22, 0.22]) for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU - roll; p.push(block(IRON, 0.18, 0.18, 0.1, Math.cos(a) * 0.62, 0.68 + Math.sin(a) * 0.62, z)); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU - roll; p.push(rod(EDGE, [Math.cos(a) * 0.64, 0.68 + Math.sin(a) * 0.64, 0], [Math.cos(a) * 0.76, 0.68 + Math.sin(a) * 0.76, 0], 0.09), block(RUST, 0.1, 0.1, 0.5, Math.cos(a) * 0.62, 0.68 + Math.sin(a) * 0.62, 0)); }
  p.push(ball(PLATE, 0.3, 0, 0.68, 0, 10, 7), drum(accent, 0.31, 0.31, 0.07, 0, 0.66, 0, 10), block(EMBER, 0.04, 0.08, 0.28, 0.29, 0.72, 0), pipe(IRON, 0.06, 0.8, 'x', 0.55, 0.62, 0.34, 6), pipe(IRON, 0.06, 0.8, 'x', 0.55, 0.62, -0.34, 6), pipe(IRON, 0.05, 0.72, 'z', 0.2, 0.62, 0, 6));
  for (const z of [-0.36, 0.36]) stack(p, [-0.2, 0.75, z], [-0.75, 1.15, z], 0.07);
  p.push(...flash(1.05, 0.62, 0.34, pose, 1, HOT, EMBER), ...flash(1.05, 0.62, -0.34, pose, 1, HOT, EMBER));
  return dying(shift(merge(p), kicked(pose), 0), pose, 'machine');
}

export function cinderUnit(slot: number, accent: number, pose: Pose = REST): MeshData {
  if (slot === 2) return wheelRunner(accent, pose);
  if (slot === 4) return furnaceEngine(accent, pose);
  return stoker(accent, KITS[slot] ?? KITS[0]!, pose);
}
