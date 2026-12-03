import { makeRandom, merge } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum, pipe } from './shapes';

const HULL = 0xd9d3c3, PANEL = 0xb4ae9f, DARK = 0x30343c, STEEL = 0x6f7885, GLASS = 0x3f8fa3;

/** The command vehicle, front towards +x. */
export function commandVehicle(ACCENT: number): MeshData {
  const p: MeshData[] = [
    block(STEEL, 2.3, 0.22, 1.1, 0, 0.45, 0),
    block(HULL, 1.5, 0.62, 1.3, -0.3, 0.88, 0),
    block(ACCENT, 1.52, 0.1, 1.32, -0.3, 0.72, 0),
    block(PANEL, 1.3, 0.1, 1.1, -0.35, 1.24, 0),
    block(HULL, 0.66, 0.7, 1.2, 0.8, 0.92, 0),
    block(GLASS, 0.06, 0.3, 1.04, 1.14, 1.04, 0),
    block(PANEL, 0.5, 0.1, 1.06, 0.76, 1.32, 0),
    block(DARK, 0.18, 0.22, 1.3, 1.2, 0.52, 0),
    drum(DARK, 0.07, 0.05, 0.8, -0.85, 1.28, -0.4, 6),
    ball(0xff5a3c, 0.07, -0.85, 2.1, -0.4, 6, 4),
    drum(STEEL, 0.1, 0.1, 0.2, -0.3, 1.28, 0.2, 8),
    drum(HULL, 0.08, 0.4, 0.16, -0.3, 1.46, 0.2),
    pipe(ACCENT, 0.16, 0.9, 'x', -0.4, 1.4, -0.3),
  ];
  for (const side of [-1, 1]) {
    for (const x of [-0.82, 0, 0.82]) {
      p.push(pipe(DARK, 0.33, 0.3, 'z', x, 0.33, side * 0.74, 14), pipe(PANEL, 0.15, 0.34, 'z', x, 0.33, side * 0.74, 8));
      p.push(block(STEEL, 0.6, 0.07, 0.36, x, 0.7, side * 0.74));
    }
    for (const x of [-0.75, -0.3, 0.15]) p.push(block(DARK, 0.3, 0.2, 0.04, x, 0.96, side * 0.66));
    p.push(block(GLASS, 0.34, 0.26, 0.04, 0.84, 1.04, side * 0.61), block(0xfff2b0, 0.05, 0.1, 0.18, 1.3, 0.55, side * 0.45));
  }
  return merge(p);
}

/** The headquarters: a dome on a ringed base, with airlock, wings, tanks, mast and dish. Fits a circle of radius 2.6. */
export function headquarters(ACCENT: number): MeshData {
  const p: MeshData[] = [
    drum(DARK, 2.55, 2.5, 0.16, 0, 0, 0, 24),
    drum(STEEL, 2.15, 2, 0.6, 0, 0.16, 0, 24),
    drum(ACCENT, 1.86, 1.86, 0.12, 0, 0.76, 0, 24),
    drum(HULL, 1.72, 1.66, 0.4, 0, 0.88, 0, 24),
    ball(HULL, 1.5, 0, 1.2, 0, 24, 16),
    drum(PANEL, 0.6, 0.45, 0.25, 0, 2.62, 0),
    drum(GLASS, 0.42, 0.42, 0.28, 0, 2.87, 0),
    drum(HULL, 0.52, 0.2, 0.2, 0, 3.15, 0),
    // Airlock towards the camera.
    block(PANEL, 0.95, 0.85, 0.9, 0.2, 0.58, 1.95),
    block(DARK, 0.55, 0.62, 0.05, 0.2, 0.48, 2.42),
    block(ACCENT, 0.99, 0.1, 0.94, 0.2, 1.03, 1.95),
    block(0xfff2b0, 0.5, 0.07, 0.06, 0.2, 0.88, 2.43),
    // Side wing with roof units.
    block(HULL, 1, 0.8, 1.2, 1.9, 0.56, 0),
    block(PANEL, 0.8, 0.14, 1, 1.9, 1.03, 0),
    drum(DARK, 0.18, 0.18, 0.12, 1.9, 1.1, 0.25, 10),
    drum(DARK, 0.18, 0.18, 0.12, 1.9, 1.1, -0.25, 10),
    // Mast and dish.
    drum(STEEL, 0.1, 0.06, 2.8, -1.45, 0.7, -1.2, 8),
    block(STEEL, 0.7, 0.05, 0.05, -1.45, 2.9, -1.2),
    ball(0xff5a3c, 0.09, -1.45, 3.55, -1.2, 8, 6),
    drum(STEEL, 0.12, 0.12, 0.9, 1.35, 0.7, -1.4, 8),
    drum(HULL, 0.1, 0.62, 0.26, 1.35, 1.6, -1.4),
    drum(DARK, 0.03, 0.03, 0.4, 1.35, 1.8, -1.4, 6),
  ];
  // Tanks and their pipe.
  for (const z of [-0.35, 0.45]) {
    p.push(drum(PANEL, 0.34, 0.34, 1, -2.05, 0.16, z), ball(PANEL, 0.34, -2.05, 1.16, z), drum(ACCENT, 0.36, 0.36, 0.1, -2.05, 0.75, z));
  }
  p.push(pipe(STEEL, 0.09, 0.9, 'x', -1.6, 0.45, 0.05, 8));
  // Windows and buttresses round the base, lamps on the pad.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    p.push(block(i % 3 ? 0xffdf8a : GLASS, 0.05, 0.18, 0.24, c * 1.71, 1.07, s * 1.71, -a));
    p.push(block(PANEL, 0.26, 0.5, 0.14, c * 2.12, 0.4, s * 2.12, -a));
    p.push(drum(i % 2 ? ACCENT : 0x9af0e0, 0.06, 0.04, 0.1, c * 2.4, 0.16, s * 2.4, 6));
  }
  return merge(p);
}

/** A flat ring, shown under the selected vehicle. */
export function selectionRing(color: number, radius: number): MeshData {
  const parts: MeshData[] = [];
  for (let i = 0; i < 28; i++) {
    if (i % 7 === 6) continue;
    const a = (i / 28) * Math.PI * 2;
    parts.push(block(color, 0.1, 0.05, (Math.PI * 2 * radius) / 28 + 0.02, Math.cos(a) * radius, 0, Math.sin(a) * radius, -a));
  }
  return merge(parts);
}

export function powerPlant(ACCENT: number): MeshData {
  const p = [drum(DARK, 1.45, 1.4, 0.14, 0, 0, 0, 20), block(HULL, 1.3, 0.7, 1, 0.2, 0.49, 0.5), block(ACCENT, 1.34, 0.1, 1.04, 0.2, 0.8, 0.5), block(0xfff2b0, 0.8, 0.12, 0.05, 0.2, 0.55, 1.02)];
  for (const x of [-0.55, 0.55]) {
    p.push(drum(PANEL, 0.52, 0.34, 0.9, x, 0.14, -0.4), drum(PANEL, 0.34, 0.42, 0.5, x, 1.04, -0.4), drum(DARK, 0.34, 0.34, 0.04, x, 1.54, -0.4), drum(ACCENT, 0.4, 0.38, 0.08, x, 0.9, -0.4));
  }
  p.push(pipe(STEEL, 0.1, 1.1, 'x', 0, 0.35, -0.4, 8));
  return merge(p);
}

export function refinery(ACCENT: number): MeshData {
  const p = [drum(DARK, 1.95, 1.9, 0.14, 0, 0, 0, 20), block(HULL, 1.7, 1.1, 1.3, -0.4, 0.69, -0.4), block(PANEL, 1.5, 0.15, 1.1, -0.4, 1.31, -0.4), block(ACCENT, 1.74, 0.12, 1.34, -0.4, 0.95, -0.4),
    block(DARK, 0.9, 0.6, 0.06, -0.4, 0.44, 0.27), block(STEEL, 0.5, 0.12, 1.1, 0.4, 0.6, 0.7), drum(STEEL, 0.14, 0.12, 1.3, -1, 1.2, -0.8, 8)];
  for (const z of [-0.6, 0.45]) p.push(drum(PANEL, 0.45, 0.45, 1, 1.05, 0.14, z), ball(PANEL, 0.45, 1.05, 1.14, z), drum(ACCENT, 0.47, 0.47, 0.1, 1.05, 0.7, z));
  return merge(p);
}

export function gunPost(ACCENT: number): MeshData {
  return merge([drum(DARK, 0.95, 0.9, 0.2, 0, 0, 0), drum(STEEL, 0.55, 0.45, 0.6, 0, 0.2, 0), block(HULL, 0.8, 0.4, 0.7, 0, 1, 0), block(ACCENT, 0.84, 0.08, 0.74, 0, 1.2, 0),
    pipe(DARK, 0.07, 0.9, 'x', 0.7, 1.05, -0.18, 8), pipe(DARK, 0.07, 0.9, 'x', 0.7, 1.05, 0.18, 8)]);
}

export function beamTower(ACCENT: number): MeshData {
  const p = [drum(DARK, 0.95, 0.9, 0.2, 0, 0, 0), drum(HULL, 0.5, 0.22, 2, 0, 0.2, 0, 8), ball(0x9af0e0, 0.34, 0, 2.5, 0)];
  for (const y of [0.7, 1.3, 1.9]) p.push(drum(ACCENT, 0.6 - y * 0.14, 0.6 - y * 0.14, 0.09, 0, y, 0));
  return merge(p);
}

export function missileBattery(ACCENT: number): MeshData {
  const p = [drum(DARK, 0.95, 0.9, 0.2, 0, 0, 0), drum(STEEL, 0.4, 0.35, 0.5, 0, 0.2, 0), block(HULL, 0.9, 0.6, 0.9, 0, 1, 0)];
  for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) p.push(drum(DARK, 0.14, 0.14, 0.12, x, 1.3, z, 8), drum(ACCENT, 0.1, 0, 0.3, x, 1.4, z, 8));
  return merge(p);
}

export function lightningTower(ACCENT: number): MeshData {
  const p = [drum(DARK, 0.95, 0.9, 0.2, 0, 0, 0), drum(STEEL, 0.2, 0.12, 2.2, 0, 0.2, 0, 8), ball(0xbfe8ff, 0.28, 0, 2.55, 0)];
  for (const y of [0.9, 1.4, 1.9, 2.2]) p.push(drum(ACCENT, 0.5 - y * 0.1, 0.5 - y * 0.1, 0.07, 0, y, 0));
  return merge(p);
}

export function gatling(ACCENT: number): MeshData {
  const p = [drum(DARK, 0.95, 0.9, 0.2, 0, 0, 0), drum(HULL, 0.6, 0.5, 0.6, 0, 0.2, 0), block(ACCENT, 0.6, 0.35, 0.6, -0.1, 0.97, 0)];
  for (let i = 0; i < 6; i++) p.push(pipe(DARK, 0.04, 1, 'x', 0.55, 1 + Math.sin(i * 1.05) * 0.13, Math.cos(i * 1.05) * 0.13, 6));
  return merge(p);
}

/** The upgrade buildings share a hall; the sign on the roof tells them apart. */
export function hall(ACCENT: number, sign: number, height: number): MeshData {
  return merge([drum(DARK, 1.15, 1.1, 0.14, 0, 0, 0, 16), block(HULL, 1.4, 0.8, 1.2, 0, 0.54, 0), block(ACCENT, 1.44, 0.1, 1.24, 0, 0.85, 0),
    block(DARK, 0.4, 0.5, 0.05, 0, 0.39, 0.62), drum(sign, 0.3, 0.05, height, 0, 0.94, 0, 6)]);
}

export function barracks(ACCENT: number): MeshData {
  return merge([drum(DARK, 1.45, 1.4, 0.14, 0, 0, 0, 20), block(PANEL, 2, 0.7, 1.2, 0, 0.49, 0), block(HULL, 1.9, 0.25, 0.9, 0, 0.95, 0), block(ACCENT, 2.04, 0.1, 1.24, 0, 0.75, 0),
    block(DARK, 0.45, 0.55, 0.05, 0, 0.42, 0.61), drum(STEEL, 0.05, 0.05, 1.3, -0.9, 0.8, -0.5, 6), block(ACCENT, 0.5, 0.3, 0.04, -0.65, 1.9, -0.5)]);
}

export function raider(color: number): MeshData {
  return merge([block(color, 0.7, 0.4, 0.5, 0, 0.5, 0), ball(0xffd24a, 0.14, 0.35, 0.62, 0), block(DARK, 0.15, 0.35, 0.6, -0.2, 0.17, 0), block(DARK, 0.15, 0.35, 0.6, 0.2, 0.17, 0)]);
}

export function harvester(ACCENT: number): MeshData {
  const p = [block(DARK, 1, 0.2, 0.7, 0, 0.25, 0), block(ACCENT, 0.55, 0.35, 0.66, -0.18, 0.52, 0), block(HULL, 0.36, 0.45, 0.6, 0.35, 0.57, 0), block(GLASS, 0.04, 0.16, 0.5, 0.54, 0.65, 0)];
  for (const x of [-0.32, 0.32]) for (const z of [-0.4, 0.4]) p.push(pipe(DARK, 0.2, 0.18, 'z', x, 0.2, z, 10));
  return merge(p);
}

/** Scrap, broken plates and a scorched patch lying round a building of this radius. */
export function debris(radius: number, seed: number): MeshData {
  const random = makeRandom(seed);
  const parts = [drum(0x2b2220, radius * 0.5, radius * 0.45, 0.02, radius * 0.55, 0, radius * 0.5, 9)];
  for (let i = 0; i < 14; i++) {
    const a = random() * Math.PI * 2, d = radius * (0.85 + random() * 0.3);
    parts.push(block(i % 3 ? 0x4a4440 : 0x6b4a34, 0.08 + random() * 0.22, 0.03 + random() * 0.1, 0.06 + random() * 0.14, Math.cos(a) * d, 0.06, Math.sin(a) * d, random() * 3));
  }
  return merge(parts);
}
