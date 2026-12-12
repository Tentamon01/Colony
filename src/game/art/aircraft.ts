/** Aircraft and the airfield for matches, built from simple parts in each faction's colours. First look; to be redrawn smooth in Blender once the style is approved. Aircraft face along +x and stand on y = 0. */
import { merge } from '@engine/index';
import type { MeshData } from '@engine/index';
import { PALETTE, styleOf } from './vehicles';
import { ball, block, drum, pipe } from './shapes';

/** Rotor blades: two thin bars crossing over a hub, at height y. */
function rotor(colour: number, span: number, x: number, y: number, z: number): MeshData[] {
  return [block(colour, span, 0.03, 0.12, x, y, z), block(colour, 0.12, 0.03, span, x, y, z), drum(0x222222, 0.1, 0.08, 0.14, x, y - 0.1, z, 6)];
}

/** A helicopter gunship: a pod with a canopy, a tail boom, stub wings carrying rockets and a rotor. */
export function gunship(faction: string, accent: number): MeshData {
  const p = PALETTE[styleOf(faction)], parts: MeshData[] = [];
  parts.push(block(p.hull, 1.3, 0.5, 0.6, 0, 0.55, 0), block(p.glow, 0.35, 0.26, 0.5, 0.5, 0.68, 0), block(p.plate, 1.1, 0.06, 0.64, -0.05, 0.82, 0));
  parts.push(block(p.hull, 1.3, 0.16, 0.16, -1.1, 0.62, 0), block(p.plate, 0.1, 0.5, 0.06, -1.7, 0.85, 0), block(accent, 0.3, 0.05, 0.1, -1.7, 1.1, 0));
  for (const s of [-1, 1]) parts.push(block(p.plate, 0.5, 0.05, 0.7, 0.05, 0.5, s * 0.55), pipe(p.dark, 0.07, 0.6, 'x', 0.3, 0.4, s * 0.8, 6), pipe(p.dark, 0.035, 0.5, 'x', 0.6, 0.5, s * 0.35, 5));
  parts.push(...rotor(p.dark, 2.6, 0, 1.05, 0), block(p.dark, 0.05, 0.2, 0.05, 0, 0.9, 0));
  return merge(parts);
}

/** A bomber: a long fuselage under a broad swept wing with a glowing bomb bay. */
export function bomber(faction: string, accent: number): MeshData {
  const p = PALETTE[styleOf(faction)];
  const out: MeshData[] = [block(p.hull, 2.4, 0.4, 0.5, 0, 0.6, 0), block(p.plate, 0.8, 0.3, 0.46, 1.3, 0.62, 0), block(p.glow, 0.3, 0.18, 0.42, 1.55, 0.72, 0), block(p.dark, 0.7, 0.1, 0.34, -0.1, 0.34, 0), block(p.glow, 0.5, 0.03, 0.26, -0.1, 0.28, 0)];
  // Swept wings: three bars stepping back.
  for (const s of [-1, 1]) out.push(block(p.plate, 1.2, 0.08, 0.9, -0.1, 0.6, s * 0.7), block(p.plate, 0.9, 0.08, 0.8, -0.35, 0.6, s * 1.4), block(accent, 0.4, 0.09, 0.2, -0.5, 0.62, s * 1.8), block(p.dark, 0.35, 0.07, 0.9, -1.1, 0.7, s * 0.6));
  out.push(block(p.plate, 0.5, 0.5, 0.06, -1.15, 0.9, 0), drum(p.dark, 0.12, 0.09, 0.3, -1.2, 0.52, 0.3, 6), drum(p.dark, 0.12, 0.09, 0.3, -1.2, 0.52, -0.3, 6));
  return merge(out);
}

/** A skyhook: a lifter with two big rotors, a slung cargo pod and struts. */
export function skyhook(faction: string, accent: number): MeshData {
  const p = PALETTE[styleOf(faction)], parts: MeshData[] = [];
  parts.push(block(p.hull, 1.9, 0.5, 0.9, 0, 0.95, 0), block(p.glow, 0.3, 0.26, 0.7, 0.9, 1.05, 0), block(p.plate, 1.6, 0.07, 0.95, 0, 1.22, 0));
  parts.push(block(p.hull, 0.9, 0.2, 0.2, -1.4, 0.98, 0), block(accent, 0.4, 0.06, 0.12, -1.5, 1.14, 0));
  for (const x of [0.65, -0.65]) parts.push(...rotor(p.dark, 2.0, x, 1.55, 0), block(p.dark, 0.08, 0.28, 0.08, x, 1.25, 0));
  // The pod underneath, hung on four struts.
  parts.push(block(p.plate, 1.3, 0.55, 0.85, 0, 0.35, 0), block(p.dark, 0.1, 0.45, 0.88, 0.45, 0.35, 0), block(p.glow, 0.04, 0.2, 0.7, 0.67, 0.38, 0));
  for (const x of [-0.5, 0.5]) for (const z of [-0.34, 0.34]) parts.push(block(p.dark, 0.06, 0.3, 0.06, x, 0.72, z));
  return merge(parts);
}

/** An airfield: a broad apron with four marked pads at (±1.1, ±1.1), a control tower, a hangar and a beacon. Radius about 2.8. */
export function airfield(faction: string, accent: number): MeshData {
  const style = styleOf(faction), p = PALETTE[style], parts: MeshData[] = [];
  parts.push(block(p.dark, 5.4, 0.16, 5.4, 0, 0.08, 0), block(p.plate, 5.2, 0.04, 5.2, 0, 0.18, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    parts.push(block(p.dark, 1.5, 0.04, 1.5, sx * 1.1, 0.21, sz * 1.1), block(p.glow, 1.1, 0.03, 0.06, sx * 1.1, 0.24, sz * 1.1), block(p.glow, 0.06, 0.03, 1.1, sx * 1.1, 0.24, sz * 1.1));
  }
  // Control tower and a hangar along one edge.
  parts.push(drum(p.hull, 0.3, 0.26, 1.7, -2.3, 0.18, -2.3, 8), block(p.glow, 0.7, 0.24, 0.7, -2.3, 2.0, -2.3), block(p.plate, 0.9, 0.08, 0.9, -2.3, 2.2, -2.3), block(accent, 0.16, 0.5, 0.16, -2.3, 2.5, -2.3));
  parts.push(block(p.hull, 0.8, 0.9, 3.0, 2.3, 0.65, 0), block(p.plate, 0.9, 0.08, 3.1, 2.3, 1.15, 0), block(p.dark, 0.05, 0.7, 2.2, 1.9, 0.6, 0));
  if (style === 'violet') parts.push(drum(p.glow, 0.2, 0, 1.0, 2.3, 1.2, 1.2, 5), ball(accent, 0.15, 2.3, 2.4, 1.2));
  if (style === 'teal') parts.push(drum(p.dark, 0.2, 0.16, 1.2, 2.3, 1.2, -1.2, 8), drum(p.glow, 0.16, 0.16, 0.05, 2.3, 2.4, -1.2, 8));
  if (style === 'amber') for (let i = 0; i < 3; i++) parts.push(block(p.plate, 0.1, 0.9, 0.1, 1.9, 0.65, -1.0 + i * 1.0));
  return merge(parts);
}
