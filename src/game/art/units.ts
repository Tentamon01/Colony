/** Soldiers, vehicles, drones and enemy machines. Everything faces +x and stands on y = 0. Colour first, then size, then place. */
import { hex, merge } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';
import { REST, dying, firing, shift, swing, walking } from './clips';
import type { Pose } from './clips';

const TAU = Math.PI * 2;
/** The burst at a muzzle, bigger on the first beat. */
const flash = (x: number, y: number, z: number, pose: Pose, s = 1): MeshData[] => {
  if (!firing(pose)) return [];
  const k = s * (Math.floor(pose.t * 4) % 2 ? 0.55 : 1);
  return [block(0xfff2b0, 0.2 * k, 0.1 * k, 0.1 * k, x, y, z), block(0xffa02a, 0.08 * k, 0.2 * k, 0.2 * k, x - 0.06, y, z)];
};

const HULL = 0xa9a392, PANEL = 0x827e70, DARK = 0x2a2d33, STEEL = 0x5d6572, RUST = 0x7a4526, SOOT = 0x15120f, CRATE = 0x6b6a3c, SKIN = 0xc79a78, GOLD = 0xd9ac3a;
const LENS = { amber: 0xffc766, teal: 0xe58cc4, violet: 0xff4a32 } as const;
type Faction = keyof typeof LENS;

interface Soldier { bulk?: number; gun: 'rifle' | 'heavy' | 'tool' | 'launcher' | 'hammer'; pack: 'radio' | 'tank' | 'crate' | 'coil'; shield?: boolean; cape?: boolean }

/** A person in armour, about 1.5 tall. */
function soldier(faction: Faction, accent: number, o: Soldier, pose: Pose): MeshData {
  const k = o.bulk ?? 1, lens = LENS[faction], cloth = faction === 'violet' ? 0x3c3e42 : faction === 'teal' ? 0x5c6a66 : 0x6b6248;
  const p: MeshData[] = [], legs: MeshData[] = [];
  const stride = walking(pose) ? Math.sin(pose.t * TAU) : 0;
  for (const side of [-1, 1]) {
    const z = side * 0.14 * k;
    const leg: MeshData[] = [];
    leg.push(block(DARK, 0.24, 0.1, 0.17, 0.03, 0.05, z), block(cloth, 0.15, 0.28, 0.15 * k, 0, 0.24, z), block(PANEL, 0.18, 0.1, 0.18 * k, 0.02, 0.39, z), block(cloth, 0.18, 0.22, 0.17 * k, 0, 0.53, z));
    // The leading foot lifts as the legs scissor from the hip.
    legs.push(shift(swing(merge(leg), 0, 0.64, side * stride * 0.55), 0, Math.max(0, side * Math.cos(pose.t * TAU)) * (walking(pose) ? 0.08 : 0)));
    // Shoulder, arm and glove.
    const a = side * 0.34 * k;
    p.push(block(HULL, 0.26 * k, 0.15, 0.19, 0, 1.08, a), block(accent, 0.27 * k, 0.045, 0.195, 0, 1.01, a), block(cloth, 0.13, 0.24, 0.12, 0.02, 0.88, a), block(cloth, 0.28, 0.1, 0.11, 0.13, 0.76, a * 0.88), block(DARK, 0.1, 0.1, 0.1, 0.29, 0.76, a * 0.82));
  }
  p.push(block(DARK, 0.3 * k, 0.12, 0.42 * k, 0, 0.67, 0), block(cloth, 0.28 * k, 0.4, 0.46 * k, 0, 0.9, 0), block(HULL, 0.1, 0.3, 0.4 * k, 0.15 * k, 0.94, 0), block(accent, 0.03, 0.08, 0.34 * k, 0.21 * k, 0.99, 0));
  for (const z of [-0.12, 0.02, 0.15]) p.push(block(CRATE, 0.07, 0.11, 0.09, 0.18 * k, 0.76, z * k));
  // Head.
  p.push(block(SKIN, 0.18, 0.14, 0.19, 0.02, 1.19, 0));
  if (faction === 'teal') p.push(ball(HULL, 0.17, 0, 1.31, 0, 10, 7), drum(accent, 0.175, 0.17, 0.045, 0, 1.28, 0, 10), block(lens, 0.05, 0.08, 0.2, 0.15, 1.27, 0));
  else if (faction === 'violet') p.push(block(DARK, 0.28, 0.2, 0.3, 0, 1.32, 0), block(DARK, 0.2, 0.07, 0.22, -0.02, 1.45, 0), block(lens, 0.03, 0.045, 0.22, 0.145, 1.3, 0), block(accent, 0.22, 0.03, 0.06, 0, 1.49, 0));
  else p.push(drum(HULL, 0.19, 0.12, 0.16, 0, 1.26, 0, 8), drum(DARK, 0.205, 0.2, 0.04, 0, 1.25, 0, 8), block(accent, 0.22, 0.035, 0.05, 0, 1.425, 0), block(lens, 0.04, 0.06, 0.14, 0.13, 1.2, 0));
  // On the back.
  if (o.pack === 'radio') p.push(block(CRATE, 0.18, 0.34, 0.32, -0.24 * k, 0.94, 0), drum(DARK, 0.012, 0.006, 0.55, -0.27 * k, 1.1, 0.11, 5), ball(lens, 0.025, -0.27 * k, 1.66, 0.11, 6, 4));
  else if (o.pack === 'tank') for (const z of [-0.1, 0.1]) p.push(drum(STEEL, 0.09, 0.09, 0.42, -0.24 * k, 0.74, z, 8), drum(accent, 0.095, 0.095, 0.05, -0.24 * k, 1.0, z, 8), ball(STEEL, 0.09, -0.24 * k, 1.16, z, 8, 5));
  else if (o.pack === 'crate') p.push(block(CRATE, 0.28, 0.42, 0.44, -0.29 * k, 0.94, 0), block(GOLD, 0.29, 0.04, 0.45, -0.29 * k, 1.0, 0), pipe(PANEL, 0.08, 0.5, 'z', -0.29 * k, 1.22, 0, 8));
  else { p.push(block(DARK, 0.17, 0.3, 0.3, -0.24 * k, 0.94, 0)); for (const y of [1.14, 1.23, 1.32]) p.push(drum(RUST, 0.11, 0.11, 0.045, -0.26 * k, y, 0, 8)); p.push(ball(lens, 0.06, -0.26 * k, 1.43, 0, 8, 5)); }
  // In the hands.
  const z = 0.2 * k, held = p.length;
  if (o.gun === 'rifle') p.push(block(DARK, 0.5, 0.12, 0.08, 0.32, 0.79, z), pipe(SOOT, 0.028, 0.34, 'x', 0.7, 0.81, z, 6), block(CRATE, 0.09, 0.14, 0.06, 0.34, 0.68, z), block(STEEL, 0.14, 0.05, 0.05, 0.34, 0.88, z));
  else if (o.gun === 'heavy') { p.push(block(STEEL, 0.42, 0.2, 0.16, 0.34, 0.76, z), block(CRATE, 0.18, 0.18, 0.14, 0.24, 0.59, z)); for (const dy of [-0.05, 0.05]) for (const dz of [-0.045, 0.045]) p.push(pipe(SOOT, 0.026, 0.4, 'x', 0.74, 0.78 + dy, z + dz, 6)); }
  else if (o.gun === 'launcher') p.push(pipe(CRATE, 0.1, 0.9, 'x', 0.12, 1.16, 0.3 * k, 8), pipe(DARK, 0.115, 0.1, 'x', 0.56, 1.16, 0.3 * k, 8), pipe(DARK, 0.115, 0.1, 'x', -0.32, 1.16, 0.3 * k, 8), block(lens, 0.05, 0.05, 0.05, 0.3, 1.29, 0.3 * k));
  else if (o.gun === 'hammer') p.push(pipe(STEEL, 0.032, 0.85, 'x', 0.38, 0.76, z, 6), block(DARK, 0.2, 0.24, 0.36, 0.84, 0.76, z), block(accent, 0.21, 0.05, 0.37, 0.84, 0.76, z));
  else p.push(block(STEEL, 0.4, 0.09, 0.09, 0.36, 0.77, z), drum(lens, 0.06, 0.01, 0.12, 0.62, 0.72, z, 6), block(RUST, 0.14, 0.13, 0.11, 0.28, 0.7, z));
  // Striking: the hammer swings down, guns kick and spit.
  if (firing(pose) && o.gun === 'hammer') p.push(swing(merge(p.splice(held)), 0.1, 0.95, pose.t % 0.5 < 0.25 ? 0.9 : -0.4));
  else p.push(...flash(o.gun === 'launcher' ? 0.72 : 0.98, o.gun === 'launcher' ? 1.16 : 0.8, o.gun === 'launcher' ? 0.3 * k : z, pose, o.gun === 'rifle' ? 1 : 1.4));
  if (o.shield) p.push(block(PANEL, 0.07, 0.86, 0.46, 0.38, 0.62, -0.36 * k), block(accent, 0.08, 0.09, 0.47, 0.385, 0.86, -0.36 * k), block(SOOT, 0.08, 0.07, 0.2, 0.385, 0.98, -0.36 * k));
  if (o.cape) p.push(block(accent, 0.05, 0.7, 0.5 * k, -0.36 * k, 0.76, 0), block(GOLD, 0.055, 0.05, 0.51 * k, -0.36 * k, 1.1, 0));
  // Breathing, the bounce of a step, and the kick of a shot.
  const lift = walking(pose) ? Math.abs(Math.cos(pose.t * TAU)) * 0.05 : pose.clip === 'idle' && pose.t > 0 ? 0.022 : 0;
  const kick = firing(pose) && pose.t % 0.5 < 0.25 ? -0.05 : 0;
  return dying(merge([...legs, shift(merge(p), kick, lift)]), pose, 'person');
}

/** A wheel standing in the xy plane. */
function wheel(p: MeshData[], x: number, z: number, r: number, w: number, roll = 0): void {
  p.push(pipe(SOOT, r, w, 'z', x, r, z, 12), pipe(PANEL, r * 0.5, w + 0.03, 'z', x, r, z, 8), pipe(DARK, r * 0.18, w + 0.07, 'z', x, r, z, 6));
  for (let i = 0; i < 8; i++) { const a = ((i - roll) / 8) * Math.PI * 2; p.push(block(DARK, 0.07, 0.07, w + 0.02, x + Math.cos(a) * r, r + Math.sin(a) * r, z)); }
}

/** A tracked running gear along each side. */
function tracks(p: MeshData[], length: number, z: number, roll = 0): void {
  for (const side of [-1, 1]) {
    p.push(block(SOOT, length, 0.3, 0.26, 0, 0.19, side * z), block(HULL, length * 0.94, 0.08, 0.32, 0, 0.4, side * z));
    for (let x = -length / 2 + 0.16; x <= length / 2 - 0.1; x += 0.3) p.push(pipe(STEEL, 0.13, 0.29, 'z', x, 0.18, side * z, 8));
    for (let x = -length / 2 + 0.05 + roll * 0.13; x <= length / 2; x += 0.13) p.push(block(DARK, 0.06, 0.04, 0.28, x, 0.355, side * z), block(DARK, 0.06, 0.04, 0.28, x, 0.03, side * z));
  }
}

/** Stowage and marks that every vehicle carries, on a deck of the given length, width and height. */
function stowage(p: MeshData[], accent: number, l: number, w: number, y: number): void {
  p.push(block(CRATE, 0.24, 0.18, 0.2, -l * 0.34, y + 0.09, w * 0.26), block(RUST, 0.2, 0.12, 0.26, -l * 0.36, y + 0.06, -w * 0.24), pipe(PANEL, 0.07, w * 0.7, 'z', -l * 0.47, y + 0.06, 0, 8));
  p.push(drum(DARK, 0.012, 0.006, 0.7, -l * 0.4, y, -w * 0.4, 5), block(accent, 0.2, 0.012, 0.12, l * 0.28, y + 0.008, 0));
  for (const z of [-1, 1]) p.push(block(0xfff2b0, 0.05, 0.08, 0.12, l * 0.51, y - 0.16, z * w * 0.3), block(accent, l * 0.5, 0.07, 0.02, 0, y - 0.1, z * (w / 2 + 0.005)));
}

function vehicle(faction: Faction, accent: number, heavy: boolean, pose: Pose): MeshData {
  const p: MeshData[] = [], lens = LENS[faction], roll = walking(pose) ? pose.t : 0;
  // The hull idles with the engine, bounces on the move and rocks back as it fires.
  const done = (flashes: MeshData[]) => {
    const lift = walking(pose) ? (Math.floor(pose.t * 4) % 2) * 0.025 : pose.clip === 'idle' && pose.t > 0 ? 0.012 : 0;
    return dying(shift(merge([...p, ...flashes]), firing(pose) && pose.t % 0.5 < 0.25 ? -0.06 : 0, lift), pose, 'machine');
  };
  if (!heavy) {
    if (faction === 'teal') {
      // Skimmer: rides on four lift pads.
      for (const x of [-0.55, 0.55]) for (const z of [-0.5, 0.5]) p.push(drum(DARK, 0.26, 0.3, 0.16, x, 0.12, z, 12), drum(lens, 0.2, 0.2, 0.03, x, 0.09, z, 12), block(STEEL, 0.14, 0.08, 0.4, x, 0.3, z * 0.7));
      p.push(block(HULL, 1.35, 0.26, 0.6, 0, 0.45, 0), block(PANEL, 0.5, 0.18, 0.5, 0.62, 0.43, 0), ball(0x3f8fa3, 0.24, 0.12, 0.58, 0, 10, 6), block(DARK, 0.4, 0.2, 0.44, -0.4, 0.66, 0), pipe(SOOT, 0.045, 0.6, 'x', 0.85, 0.52, 0.2, 6), pipe(SOOT, 0.045, 0.6, 'x', 0.85, 0.52, -0.2, 6));
      stowage(p, accent, 1.35, 0.6, 0.58);
      // Lift pads pulse as it moves.
      if (walking(pose)) for (const x of [-0.55, 0.55]) for (const z of [-0.5, 0.5]) p.push(drum(lens, 0.12 + (Math.floor(pose.t * 4) % 2) * 0.12, 0.05, 0.03, x, 0.04, z, 10));
      return done([...flash(1.25, 0.52, 0.2, pose), ...flash(1.25, 0.52, -0.2, pose)]);
    }
    if (faction === 'violet') {
      // Outrider: a narrow three-wheeler.
      wheel(p, 0.68, 0, 0.3, 0.22, roll); wheel(p, -0.5, 0.4, 0.28, 0.2, roll); wheel(p, -0.5, -0.4, 0.28, 0.2, roll);
      p.push(block(DARK, 1.1, 0.2, 0.34, 0.05, 0.42, 0), block(HULL, 0.5, 0.2, 0.4, -0.32, 0.6, 0), block(PANEL, 0.35, 0.28, 0.3, 0.38, 0.62, 0), block(SOOT, 0.06, 0.34, 0.05, 0.62, 0.5, 0.14), block(SOOT, 0.06, 0.34, 0.05, 0.62, 0.5, -0.14), pipe(SOOT, 0.05, 0.7, 'x', 0.55, 0.82, 0, 6), block(lens, 0.04, 0.07, 0.2, 0.57, 0.64, 0), pipe(RUST, 0.055, 0.6, 'x', -0.5, 0.4, 0.2, 6));
      stowage(p, accent, 1.1, 0.4, 0.7);
      return done(flash(1.0, 0.82, 0, pose));
    }
    // Dust buggy: four big wheels and a roll cage.
    for (const x of [-0.52, 0.52]) for (const z of [-0.48, 0.48]) wheel(p, x, z, 0.29, 0.22, roll);
    p.push(block(STEEL, 1.3, 0.12, 0.6, 0, 0.38, 0), block(HULL, 0.5, 0.24, 0.64, 0.45, 0.54, 0), block(PANEL, 0.52, 0.2, 0.64, -0.4, 0.52, 0), block(DARK, 0.06, 0.18, 0.4, 0.72, 0.54, 0), block(0x3f8fa3, 0.04, 0.2, 0.5, 0.18, 0.78, 0));
    for (const x of [-0.3, 0.18]) for (const z of [-0.3, 0.3]) p.push(block(SOOT, 0.05, 0.45, 0.05, x, 0.78, z));
    p.push(block(SOOT, 0.55, 0.05, 0.05, -0.06, 1.0, 0.3), block(SOOT, 0.55, 0.05, 0.05, -0.06, 1.0, -0.3), block(SOOT, 0.05, 0.05, 0.62, -0.3, 1.0, 0), drum(STEEL, 0.09, 0.09, 0.1, -0.06, 1.0, 0, 8), block(DARK, 0.22, 0.12, 0.14, -0.04, 1.15, 0), pipe(SOOT, 0.035, 0.55, 'x', 0.32, 1.16, 0, 6));
    stowage(p, accent, 1.3, 0.62, 0.64);
    return done(flash(0.7, 1.16, 0, pose));
  }
  if (faction === 'teal') {
    // Lancer walker: a gun house on two jointed legs.
    for (const side of [-1, 1]) {
      const z = side * 0.5, stride = walking(pose) ? Math.sin(pose.t * TAU) * side : 0, leg: MeshData[] = [];
      leg.push(block(DARK, 0.6, 0.12, 0.34, 0.08, 0.06, z), block(STEEL, 0.18, 0.5, 0.18, -0.16, 0.36, z), block(PANEL, 0.24, 0.2, 0.22, -0.26, 0.62, z), block(STEEL, 0.2, 0.5, 0.2, -0.06, 0.86, z * 0.86), drum(accent, 0.13, 0.13, 0.08, -0.26, 0.72, z, 8));
      p.push(shift(swing(merge(leg), 0, 1.05, stride * 0.35), 0, Math.max(0, side * Math.cos(pose.t * TAU)) * (walking(pose) ? 0.1 : 0)));
    }
    p.push(block(DARK, 0.5, 0.22, 0.8, 0, 1.08, 0), block(HULL, 0.9, 0.55, 0.8, 0.02, 1.45, 0), block(PANEL, 0.7, 0.12, 0.66, -0.05, 1.78, 0), block(lens, 0.04, 0.1, 0.44, 0.48, 1.55, 0), pipe(SOOT, 0.08, 1.1, 'x', 0.85, 1.32, 0.48, 8), pipe(STEEL, 0.11, 0.3, 'x', 0.42, 1.32, 0.48, 8), block(CRATE, 0.5, 0.3, 0.2, -0.05, 1.4, -0.5));
    stowage(p, accent, 0.9, 0.8, 1.84);
    return done(flash(1.5, 1.32, 0.48, pose, 1.6));
  }
  tracks(p, 1.8, 0.52, roll);
  p.push(block(HULL, 1.6, 0.34, 0.8, 0, 0.5, 0), block(PANEL, 0.4, 0.2, 0.78, 0.8, 0.48, 0));
  if (faction === 'violet') {
    // Crawler gun: one very long gun in a low sloped house, with spades behind.
    p.push(block(DARK, 0.8, 0.26, 0.7, -0.15, 0.8, 0), block(HULL, 0.55, 0.14, 0.52, -0.2, 0.99, 0), pipe(SOOT, 0.085, 1.5, 'x', 0.92, 0.86, 0, 8), pipe(STEEL, 0.13, 0.4, 'x', 0.38, 0.86, 0, 8), pipe(DARK, 0.12, 0.18, 'x', 1.65, 0.86, 0, 8), block(lens, 0.04, 0.05, 0.3, 0.27, 0.98, 0));
    for (const z of [-0.3, 0.3]) p.push(block(STEEL, 0.5, 0.08, 0.08, -1.0, 0.4, z), block(DARK, 0.1, 0.34, 0.2, -1.26, 0.2, z));
  } else {
    // Hauler tank: a broad turret.
    p.push(drum(DARK, 0.42, 0.42, 0.08, -0.1, 0.67, 0, 12), block(HULL, 0.78, 0.34, 0.66, -0.12, 0.92, 0), block(PANEL, 0.6, 0.1, 0.52, -0.16, 1.14, 0), drum(DARK, 0.15, 0.15, 0.09, -0.28, 1.18, 0.12, 8), pipe(SOOT, 0.09, 1.0, 'x', 0.75, 0.94, 0, 8), pipe(STEEL, 0.13, 0.26, 'x', 0.36, 0.94, 0, 8), pipe(DARK, 0.12, 0.14, 'x', 1.22, 0.94, 0, 8), block(RUST, 0.3, 0.22, 0.03, -0.2, 0.9, 0.345), pipe(SOOT, 0.03, 0.34, 'x', 0.1, 1.28, -0.16, 6));
  }
  stowage(p, accent, 1.6, 0.8, 0.68);
  return done(faction === 'violet' ? flash(1.85, 0.86, 0, pose, 2.2) : flash(1.4, 0.94, 0, pose, 2.2));
}

/** A faction's unit by its place on the roster (0 to 5). Places 2 and 4 are vehicles. */
export function unitModel(faction: string, slot: number, accent: number, pose: Pose = REST): MeshData {
  const f = faction as Faction;
  if (slot === 2) return vehicle(f, accent, false, pose);
  if (slot === 4) return vehicle(f, accent, true, pose);
  const kits: Record<Faction, Record<number, Soldier>> = {
    amber: { 0: { gun: 'rifle', pack: 'radio' }, 1: { gun: 'heavy', pack: 'crate', bulk: 1.15 }, 3: { gun: 'hammer', pack: 'tank', bulk: 1.3, shield: true }, 5: { gun: 'heavy', pack: 'tank', bulk: 1.2, cape: true } },
    teal: { 0: { gun: 'rifle', pack: 'coil' }, 1: { gun: 'tool', pack: 'coil', bulk: 1.05 }, 3: { gun: 'rifle', pack: 'tank', bulk: 1.35, shield: true }, 5: { gun: 'tool', pack: 'radio', bulk: 1.1, cape: true } },
    violet: { 0: { gun: 'rifle', pack: 'crate' }, 1: { gun: 'launcher', pack: 'crate' }, 3: { gun: 'hammer', pack: 'tank', bulk: 1.4 }, 5: { gun: 'launcher', pack: 'radio', bulk: 1.15, cape: true } },
  };
  return soldier(f, accent, kits[f][slot] ?? kits[f][0]!, pose);
}

export const scoutModel = (faction: string, accent: number, pose: Pose = REST): MeshData => vehicle(faction as Faction, accent, false, pose);

export function commandTruck(accent: number, pose: Pose = REST): MeshData {
  const p: MeshData[] = [];
  for (const x of [-0.85, -0.2, 0.75]) for (const z of [-0.72, 0.72]) { wheel(p, x, z, 0.33, 0.3, walking(pose) ? pose.t : 0); p.push(block(HULL, 0.6, 0.07, 0.36, x, 0.72, z)); }
  p.push(block(STEEL, 2.35, 0.22, 1.1, 0, 0.47, 0), block(HULL, 1.5, 0.62, 1.26, -0.32, 0.9, 0), block(accent, 1.52, 0.09, 1.28, -0.32, 0.74, 0), block(PANEL, 1.36, 0.1, 1.12, -0.36, 1.26, 0));
  p.push(block(HULL, 0.66, 0.66, 1.16, 0.82, 0.9, 0), block(0x3f8fa3, 0.05, 0.28, 0.98, 1.16, 1.04, 0), block(PANEL, 0.52, 0.1, 1.04, 0.78, 1.28, 0), block(DARK, 0.16, 0.24, 1.3, 1.22, 0.52, 0));
  for (const x of [-0.85, -0.45, -0.05, 0.3]) for (const z of [-0.64, 0.64]) p.push(block(PANEL, 0.34, 0.42, 0.04, x, 0.94, z), block(DARK, 0.2, 0.05, 0.05, x, 1.08, z));
  for (const z of [-0.45, 0.45]) p.push(block(0x3f8fa3, 0.3, 0.24, 0.03, 0.86, 1.04, z * 1.3), block(0xfff2b0, 0.05, 0.1, 0.18, 1.31, 0.56, z), drum(SOOT, 0.06, 0.06, 0.55, 0.42, 0.9, z * 1.2, 8));
  p.push(drum(DARK, 0.05, 0.03, 0.9, -0.95, 1.3, -0.42, 6), ball(0xff5a3c, 0.07, -0.95, 2.22, -0.42, 6, 4), drum(STEEL, 0.1, 0.1, 0.18, -0.35, 1.3, 0.15, 8), drum(HULL, 0.09, 0.42, 0.16, -0.35, 1.48, 0.15, 12), pipe(accent, 0.15, 0.9, 'x', -0.4, 1.42, -0.32, 8), block(CRATE, 0.34, 0.24, 0.3, -0.85, 1.43, 0.3), block(CRATE, 0.24, 0.18, 0.24, 0.12, 1.4, 0.36, 0.3), block(RUST, 0.5, 0.3, 0.03, -0.1, 0.92, 0.665));
  for (let i = 0; i < 6; i++) p.push(block(i % 2 ? SOOT : 0xe0a526, 0.03, 0.1, 0.2, -1.09, 0.6, -0.5 + i * 0.2));
  // The beacon blinks while it waits.
  if (pose.clip === 'idle' && pose.t > 0) p.push(ball(0xfff2b0, 0.09, -0.95, 2.22, -0.42, 6, 4));
  return shift(merge(p), 0, walking(pose) ? (Math.floor(pose.t * 4) % 2) * 0.02 : 0);
}

export function oreHauler(accent: number, pose: Pose = REST): MeshData {
  const p: MeshData[] = [];
  tracks(p, 1.1, 0.36, walking(pose) ? pose.t : 0);
  p.push(block(STEEL, 1.0, 0.14, 0.5, 0, 0.42, 0), block(HULL, 0.36, 0.42, 0.56, 0.34, 0.68, 0), block(0x3f8fa3, 0.04, 0.16, 0.46, 0.53, 0.76, 0), block(accent, 0.38, 0.06, 0.58, 0.34, 0.54, 0));
  for (const z of [-0.3, 0.3]) p.push(block(PANEL, 0.62, 0.36, 0.05, -0.2, 0.66, z), block(accent, 0.62, 0.05, 0.06, -0.2, 0.85, z));
  p.push(block(PANEL, 0.05, 0.36, 0.64, -0.52, 0.66, 0), block(DARK, 0.6, 0.08, 0.55, -0.2, 0.52, 0));
  for (const [x, z, s] of [[-0.3, 0.1, 0.18], [-0.1, -0.1, 0.15], [-0.32, -0.12, 0.12], [-0.05, 0.14, 0.11]] as const) p.push(block(0x56d6c9, s, s, s, x, 0.62, z, x * 7), block(0x9af0e0, s * 0.5, s, s * 0.5, x + 0.03, 0.72, z, z * 9));
  p.push(drum(SOOT, 0.05, 0.05, 0.3, 0.2, 0.9, 0.2, 6), block(0xffa02a, 0.1, 0.06, 0.1, 0.34, 0.92, 0), pipe(DARK, 0.16, 0.5, 'z', 0.64, 0.24, 0, 8), block(STEEL, 0.2, 0.06, 0.06, 0.56, 0.32, 0.22), block(STEEL, 0.2, 0.06, 0.06, 0.56, 0.32, -0.22));
  return shift(merge(p), 0, walking(pose) ? (Math.floor(pose.t * 4) % 2) * 0.025 : pose.t > 0 ? 0.01 : 0);
}

/** A raider: a stooped two-legged machine in the enemy's colour. */
export function raiderModel(color: number, pose: Pose = REST): MeshData {
  const p: MeshData[] = [];
  const legs: MeshData[] = [];
  for (const side of [-1, 1]) legs.push(shift(swing(merge([block(DARK, 0.34, 0.08, 0.2, 0.06, 0.04, side * 0.22), block(STEEL, 0.09, 0.3, 0.09, -0.08, 0.2, side * 0.22), block(STEEL, 0.1, 0.28, 0.1, 0.02, 0.42, side * 0.19), block(color, 0.2, 0.14, 0.16, -0.08, 0.34, side * 0.23)]), 0, 0.55, walking(pose) ? side * Math.sin(pose.t * TAU) * 0.5 : 0), 0, walking(pose) ? Math.max(0, side * Math.cos(pose.t * TAU)) * 0.08 : 0));
  p.push(block(DARK, 0.3, 0.14, 0.42, 0, 0.58, 0), block(color, 0.62, 0.34, 0.5, 0.05, 0.8, 0), block(PANEL, 0.4, 0.1, 0.4, -0.04, 1.0, 0), block(SOOT, 0.12, 0.18, 0.36, 0.38, 0.8, 0), block(0xffd24a, 0.03, 0.06, 0.24, 0.45, 0.83, 0));
  for (const side of [-1, 1]) p.push(pipe(DARK, 0.07, 0.4, 'x', 0.28, 0.7, side * 0.33, 6), pipe(SOOT, 0.035, 0.26, 'x', 0.56, 0.7, side * 0.33, 6));
  p.push(drum(DARK, 0.012, 0.006, 0.4, -0.2, 1.02, 0.14, 5), ball(0xff4a32, 0.03, -0.2, 1.43, 0.14, 6, 4), block(RUST, 0.18, 0.16, 0.03, -0.1, 0.8, 0.26));
  for (const side of [-1, 1]) p.push(...flash(0.76, 0.7, side * 0.33, pose));
  const lunge = firing(pose) && pose.t % 0.5 < 0.25 ? 0.1 : 0;
  return dying(merge([...legs, shift(merge(p), lunge, pose.clip === 'idle' && pose.t > 0 ? 0.03 : walking(pose) ? Math.abs(Math.cos(pose.t * TAU)) * 0.05 : 0)]), pose, 'machine');
}

/** A flying drone: a body between four rotors. */
export function droneModel(accent: number, spin = 0): MeshData {
  const p: MeshData[] = [block(HULL, 0.36, 0.14, 0.26, 0, 0, 0), block(accent, 0.2, 0.04, 0.28, -0.04, 0.09, 0), ball(SOOT, 0.08, 0.14, -0.08, 0, 8, 5), block(0x7fe6e0, 0.03, 0.04, 0.1, 0.2, -0.02, 0), pipe(SOOT, 0.022, 0.3, 'x', 0.2, -0.11, 0, 6)];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    p.push(block(STEEL, 0.34, 0.035, 0.04, x * 0.18, 0.02, z * 0.18, -x * z * 0.785), drum(DARK, 0.045, 0.045, 0.09, x * 0.3, 0.01, z * 0.3, 8));
    p.push(block(PANEL, 0.3, 0.012, 0.035, x * 0.3, 0.11, z * 0.3, x + spin), block(PANEL, 0.035, 0.012, 0.3, x * 0.3, 0.11, z * 0.3, x + spin));
  }
  return merge(p);
}

/** Enemies, one machine a tier, sized to a radius of 1 and scaled when drawn. Hundreds are on screen, so their parts are few and simple. */
export function enemyModel(tier: number, army: number, pose: Pose = REST): MeshData {
  // The army's colour, darker for the heavier tiers.
  const c = hex(army).map((v) => Math.round(v * (1 - tier * 0.07) * 255));
  const color = (c[0]! << 16) | (c[1]! << 8) | c[2]!;
  const p: MeshData[] = [], limbs: MeshData[] = [], step = walking(pose) ? pose.t : 0, eye = (x: number, y: number, w: number) => p.push(block(0xffd24a, 0.06, 0.12, w, x, y, 0));
  // Every other leg is lifted and reaching while the rest push.
  const leg = (a: number, out: number, h: number, i: number) => limbs.push(shift(merge([block(DARK, 0.16, h, 0.16, Math.cos(a) * out, h / 2, Math.sin(a) * out), block(STEEL, 0.34, 0.12, 0.12, Math.cos(a) * out * 0.72, h, Math.sin(a) * out * 0.72, -a)]),
    walking(pose) ? Math.cos(step * TAU + (i % 2) * Math.PI) * 0.16 : 0, walking(pose) ? Math.max(0, Math.sin(step * TAU + (i % 2) * Math.PI)) * 0.18 : 0));
  if (tier === 0 || tier === 3) {
    // Crawlers: low bodies on many legs.
    const legs = tier ? 8 : 6;
    for (let i = 0; i < legs; i++) leg(((i + 0.5) / legs) * Math.PI * 2, 0.95, 0.55, i);
    p.push(block(color, 1.1, 0.45, 0.8, 0, 0.72, 0), block(PANEL, 0.7, 0.22, 0.6, -0.15, 1.04, 0), block(SOOT, 0.2, 0.3, 0.6, 0.62, 0.7, 0), block(DARK, 0.3, 0.1, 0.14, 0.78, 0.5, 0.26), block(DARK, 0.3, 0.1, 0.14, 0.78, 0.5, -0.26));
    eye(0.73, 0.78, 0.44);
    if (tier) for (const z of [-0.22, 0.22]) p.push(pipe(STEEL, 0.12, 0.9, 'x', 0.05, 1.28, z, 6));
  } else if (tier === 1 || tier === 4) {
    // Hoverers: they float, with fins and a lit belly.
    p.push(block(color, 1.2, 0.3, 0.6, 0, 1.0, 0), block(PANEL, 0.6, 0.2, 0.44, -0.1, 1.22, 0), block(SOOT, 0.3, 0.2, 0.36, 0.7, 0.98, 0), block(0x7fe6e0, 0.7, 0.05, 0.34, -0.05, 0.82, 0));
    for (const z of [-1, 1]) p.push(block(DARK, 0.5, 0.09, 0.5, -0.3, 1.02, z * 0.52, z * 0.4), drum(STEEL, 0.2, 0.2, 0.16, -0.34, 0.9, z * 0.78, 8));
    eye(0.87, 1.0, 0.24);
    if (tier === 4) for (const z of [-0.2, 0.2]) p.push(pipe(DARK, 0.07, 0.9, 'x', 0.55, 0.86, z, 6), block(color, 0.4, 0.3, 0.1, -0.6, 1.38, z));
  } else if (tier === 2 || tier === 5) {
    // Walkers: tall, on two legs, with arms.
    for (const z of [-0.45, 0.45]) limbs.push(swing(merge([block(DARK, 0.6, 0.16, 0.36, 0.08, 0.08, z), block(STEEL, 0.2, 0.55, 0.2, -0.14, 0.4, z), block(STEEL, 0.22, 0.5, 0.22, 0, 0.88, z * 0.85), block(color, 0.34, 0.24, 0.3, -0.14, 0.68, z)]), 0, 1.1, walking(pose) ? Math.sign(z) * Math.sin(step * TAU) * 0.4 : 0));
    p.push(block(DARK, 0.5, 0.3, 0.7, 0, 1.18, 0), block(color, 0.95, 0.65, 0.95, 0.02, 1.62, 0), block(PANEL, 0.6, 0.2, 0.7, -0.1, 2.02, 0), block(SOOT, 0.1, 0.24, 0.6, 0.52, 1.66, 0));
    for (const z of [-0.68, 0.68]) p.push(block(PANEL, 0.4, 0.36, 0.34, 0, 1.74, z), pipe(DARK, 0.12, 0.8, 'x', 0.42, 1.52, z, 6));
    eye(0.58, 1.7, 0.4);
    if (tier === 5) for (const z of [-0.3, 0.3]) p.push(drum(CRATE, 0.18, 0.18, 0.6, -0.4, 1.9, z, 6), drum(0xff4a32, 0.18, 0, 0.2, -0.4, 2.5, z, 6));
  } else {
    // Crushers: tracked hulks with a ram.
    tracks(limbs, 1.8, 0.75, step);
    p.push(block(color, 1.6, 0.6, 1.2, 0, 0.72, 0), block(PANEL, 1.0, 0.4, 0.9, -0.2, 1.2, 0), block(DARK, 0.3, 0.7, 1.7, 0.98, 0.5, 0), block(SOOT, 0.1, 0.18, 0.7, 0.33, 1.24, 0));
    for (const z of [-0.6, -0.2, 0.2, 0.6]) p.push(block(STEEL, 0.36, 0.14, 0.14, 1.24, 0.4, z));
    eye(0.4, 1.26, 0.5);
    for (const z of [-0.3, 0.3]) p.push(drum(SOOT, 0.14, 0.14, 0.6, -0.65, 1.3, z, 6));
    if (tier === 7) { for (const z of [-0.5, 0.5]) p.push(pipe(DARK, 0.14, 1.3, 'x', 0.35, 1.62, z, 6), block(color, 0.5, 0.3, 0.36, -0.3, 1.58, z)); p.push(drum(PANEL, 0.3, 0.1, 0.5, -0.2, 1.4, 0, 6), ball(0xff4a32, 0.14, -0.2, 2.0, 0, 6, 4)); }
  }
  // Attacking: a lunge and a burst in front.
  const lunge = firing(pose) && pose.t % 0.5 < 0.25 ? 0.22 : 0;
  const bob = tier === 1 || tier === 4 ? Math.sin(pose.t * TAU) * 0.1 : walking(pose) ? Math.abs(Math.cos(step * TAU)) * 0.06 : 0;
  p.push(...flash(1.25, tier === 2 || tier === 5 ? 1.52 : 0.8, 0, pose, 2));
  return dying(merge([...limbs, shift(merge(p), lunge, bob)]), pose, 'machine');
}
