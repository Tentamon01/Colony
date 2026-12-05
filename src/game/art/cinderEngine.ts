/** The Cinder Tribunal's heavy: a furnace engine on tracks behind a toothed ram. Faces +x. Same build as the new headquarters. */
import { merge } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';
import { rod } from './dish';
import { dying, firing, shift, walking } from './clips';
import type { Pose } from './clips';
import { flash } from './flash';
import { tipped } from './headquarters';

const HULL = 0x7f7168, PANEL = 0x655851, DARK = 0x2b2422, STEEL = 0x5b5654, RUST = 0x8a3b1c, SOOT = 0x15100e, BRASS = 0xb08436, COAL = 0x231d1c, HAZARD = 0xd49a1e;
const EMBER = 0xff6a1a, HOT = 0xffc24a, WARM = 0xffa646;

export function furnaceEngine(accent: number, pose: Pose): MeshData {
  const p: MeshData[] = [], roll = walking(pose) ? pose.t * 0.15 : 0;

  // Running gear: road wheels, a drive sprocket, track plates top and bottom, skirts with rivets and stripes.
  for (const s of [-1, 1]) {
    const z = s * 0.58;
    p.push(block(SOOT, 1.95, 0.34, 0.3, 0, 0.2, z));
    for (let x = -0.78; x <= 0.8; x += 0.26) p.push(pipe(STEEL, 0.13, 0.32, 'z', x, 0.17, z, 10), pipe(DARK, 0.05, 0.34, 'z', x, 0.17, z, 6));
    p.push(pipe(RUST, 0.17, 0.3, 'z', 0.98, 0.28, z, 10));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + roll * 6; p.push(block(DARK, 0.06, 0.06, 0.32, 0.98 + Math.cos(a) * 0.18, 0.28 + Math.sin(a) * 0.18, z)); }
    for (let x = -0.95 + (roll % 0.14); x <= 0.95; x += 0.14) p.push(block(DARK, 0.07, 0.04, 0.32, x, 0.025, z), block(DARK, 0.07, 0.04, 0.32, x, 0.385, z));
    p.push(block(HULL, 1.8, 0.2, 0.05, -0.02, 0.36, s * 0.75), block(DARK, 1.82, 0.04, 0.06, -0.02, 0.26, s * 0.75));
    for (let i = 0; i < 9; i++) p.push(ball(BRASS, 0.022, -0.85 + i * 0.21, 0.42, s * 0.78, 5, 3));
    for (let i = 0; i < 4; i++) p.push(block(i % 2 ? SOOT : HAZARD, 0.08, 0.1, 0.02, 0.62 + i * 0.08, 0.34, s * 0.78));
  }

  // The hull deck, riveted plates and a step at the back.
  p.push(block(DARK, 1.7, 0.22, 1.04, -0.05, 0.5, 0), block(HULL, 1.62, 0.1, 1.0, -0.05, 0.66, 0));
  for (const x of [-0.6, -0.1, 0.4]) p.push(block(DARK, 0.02, 0.02, 1.0, x, 0.72, 0));

  // The boiler: a banded drum lying along the hull, gauges and valve wheels, a hatch on top.
  p.push(pipe(PANEL, 0.4, 1.0, 'x', -0.3, 1.1, 0, 14));
  for (const x of [-0.72, -0.42, -0.12, 0.16]) p.push(pipe(RUST, 0.43, 0.06, 'x', x, 1.1, 0, 14));
  for (const x of [-0.6, -0.27, 0.02]) for (const s of [-1, 1]) p.push(ball(BRASS, 0.025, x, 1.1, s * 0.41, 5, 3));
  p.push(block(DARK, 0.16, 0.3, 0.06, -0.3, 0.84, 0.42), block(DARK, 0.16, 0.3, 0.06, -0.3, 0.84, -0.42));
  p.push(drum(STEEL, 0.14, 0.14, 0.06, -0.45, 1.48, 0.0, 10), drum(DARK, 0.1, 0.1, 0.05, -0.45, 1.54, 0.0, 10), block(STEEL, 0.03, 0.03, 0.24, -0.45, 1.6, 0));
  for (const [x, z] of [[-0.1, 0.3], [-0.6, 0.3]] as const) p.push(drum(BRASS, 0.07, 0.07, 0.03, x, 1.35, z, 8), block(SOOT, 0.02, 0.01, 0.08, x, 1.385, z));
  p.push(pipe(BRASS, 0.09, 0.02, 'z', -0.75, 0.86, 0.47, 10), block(DARK, 0.03, 0.14, 0.03, -0.75, 0.86, 0.46));

  // The firebox at the front of the boiler: an iron face with a glowing grate.
  p.push(block(DARK, 0.3, 0.62, 0.84, 0.36, 1.0, 0), block(accent, 0.32, 0.06, 0.86, 0.36, 1.33, 0));
  p.push(block(EMBER, 0.02, 0.28, 0.5, 0.52, 0.9, 0), block(HOT, 0.02, 0.12, 0.3, 0.525, 0.84, 0));
  for (let i = -2; i <= 2; i++) p.push(block(SOOT, 0.03, 0.32, 0.03, 0.54, 0.9, i * 0.1));
  for (const z of [-0.36, 0.36]) p.push(block(WARM, 0.02, 0.06, 0.08, 0.52, 1.22, z), block(DARK, 0.06, 0.1, 0.12, 0.5, 1.22, z));

  // Twin chimneys, banded and spiked, leaning back.
  for (const z of [-0.24, 0.24]) {
    p.push(rod(DARK, [-0.65, 1.3, z], [-0.92, 2.05, z * 1.4], 0.2));
    for (const k of [0.35, 0.7]) p.push(drum(RUST, 0.13, 0.13, 0.06, -0.65 - 0.27 * k, 1.3 + 0.75 * k, z + z * 0.4 * k, 8));
    p.push(drum(STEEL, 0.14, 0.14, 0.08, -0.92, 2.05, z * 1.4, 8), drum(EMBER, 0.09, 0.09, 0.02, -0.92, 2.13, z * 1.4, 8));
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; p.push(drum(DARK, 0.025, 0, 0.12, -0.92 + Math.cos(a) * 0.12, 2.13, z * 1.4 + Math.sin(a) * 0.12, 4)); }
  }

  // The gun: a short cannon over the firebox on a ringed mount, with a muzzle brake.
  p.push(drum(DARK, 0.26, 0.26, 0.08, 0.15, 1.5, 0, 12), block(HULL, 0.5, 0.24, 0.48, 0.12, 1.7, 0), block(PANEL, 0.36, 0.08, 0.36, 0.08, 1.86, 0));
  p.push(block(accent, 0.52, 0.05, 0.5, 0.12, 1.6, 0), block(WARM, 0.02, 0.05, 0.16, 0.375, 1.75, 0));
  p.push(pipe(STEEL, 0.15, 0.3, 'x', 0.45, 1.68, 0, 10), pipe(DARK, 0.1, 0.8, 'x', 0.85, 1.68, 0, 10), pipe(RUST, 0.13, 0.06, 'x', 0.7, 1.68, 0, 10));
  p.push(block(DARK, 0.18, 0.2, 0.24, 1.3, 1.68, 0), block(SOOT, 0.19, 0.06, 0.25, 1.3, 1.68, 0));

  // The ram: an iron blade with teeth, braced to the hull, and a hazard edge.
  p.push(block(STEEL, 0.14, 0.46, 1.56, 1.08, 0.34, 0), block(DARK, 0.04, 0.46, 1.58, 1.0, 0.34, 0));
  for (let i = 0; i < 6; i++) p.push(block(i % 2 ? SOOT : HAZARD, 0.15, 0.06, 0.26, 1.08, 0.6, -0.65 + i * 0.26));
  for (let i = -3; i <= 3; i++) p.push(rod(STEEL, [1.12, 0.14, i * 0.22], [1.45, 0.05, i * 0.22], 0.09), rod(DARK, [1.14, 0.5, i * 0.22], [1.32, 0.7, i * 0.22], 0.06));
  for (const z of [-0.5, 0.5]) p.push(rod(DARK, [0.75, 0.6, z * 0.9], [1.05, 0.4, z], 0.07));
  for (const z of [-0.34, 0.34]) p.push(block(DARK, 0.08, 0.1, 0.14, 0.86, 0.68, z), block(0xfff2b0, 0.02, 0.06, 0.1, 0.9, 0.68, z));

  // The coal bunker at the back, heaped, a tool rack and a chain hanging off the side.
  p.push(block(PANEL, 0.4, 0.3, 0.9, -0.95, 0.86, 0), block(RUST, 0.42, 0.04, 0.92, -0.95, 1.0, 0));
  for (let i = 0; i < 9; i++) p.push(tipped(COAL, 0.12, 0.1, 0.12, -1.02 + (i % 3) * 0.1, 1.02 + (i % 2) * 0.03, -0.28 + Math.floor(i / 3) * 0.28, i * 0.7, i * 1.3));
  p.push(block(DARK, 0.04, 0.04, 0.6, -1.17, 0.86, 0), block(STEEL, 0.03, 0.03, 0.5, -0.8, 1.28, 0.38), drum(BRASS, 0.04, 0.02, 0.4, -0.8, 1.05, 0.48, 5));
  for (let i = 0; i < 5; i++) p.push(ball(STEEL, 0.03, -0.62 + i * 0.07, 0.68 - Math.sin((i / 4) * Math.PI) * 0.1, 0.8, 5, 3));
  p.push(block(accent, 0.02, 0.4, 0.2, -1.17, 0.62, 0.3), block(SOOT, 0.022, 0.4, 0.06, -1.17, 0.62, 0.3));

  p.push(...flash(1.42, 1.68, 0, pose, 2.2, HOT, EMBER));
  const lift = walking(pose) ? (Math.floor(pose.t * 4) % 2) * 0.025 : pose.t > 0 && pose.clip === 'idle' ? 0.012 : 0;
  const kick = firing(pose) && pose.t % 0.5 < 0.25 ? -0.06 : 0;
  return dying(shift(merge(p), kick, lift), pose, 'machine');
}
