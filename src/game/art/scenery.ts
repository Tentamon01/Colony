/** Trees and low growth for each land, built from simple parts. First look; to be redrawn smooth in Blender once the style is approved. Every model stands on y = 0 about 1 unit across at the base, so the scene scales them to fit. */
import { merge, rotateY, translate } from '@engine/index';
import type { MeshData } from '@engine/index';
import type { BiomeId } from '../match/biomes';
import { ball, drum } from './shapes';

/** Turns a mesh about the z axis through the origin, positions and normals alike. */
function rotateZ(m: MeshData, a: number): MeshData {
  const c = Math.cos(a), s = Math.sin(a);
  const turn = (v: Float32Array) => { const out = new Float32Array(v); for (let i = 0; i < out.length; i += 3) { const x = v[i]!, y = v[i + 1]!; out[i] = x * c - y * s; out[i + 1] = x * s + y * c; } return out; };
  return { ...m, positions: turn(m.positions), normals: m.normals ? turn(m.normals) : m.normals };
}

/** A branch or frond: a cone from the origin out along +x, then raised by `lift` radians and turned by `yaw`. */
const limb = (colour: number, base: number, length: number, lift: number, yaw: number, sides = 5): MeshData =>
  rotateY(rotateZ(translate(rotateZ(drum(colour, base, 0, length, 0, 0, 0, sides), -Math.PI / 2), 0, 0, 0), lift), yaw);

const pick = <T>(list: T[], i: number): T => list[i % list.length]!;

function palm(v: number): MeshData {
  const bark = pick([0x7a5a38, 0x8c6a45, 0x6a4c2e], v), frond = pick([0x4e7a34, 0x5d8a3a, 0x6f8f3a], v), p: MeshData[] = [];
  let x = 0;
  for (let i = 0; i < 6; i++) { p.push(drum(bark, 0.2 - i * 0.015, 0.18 - i * 0.015, 0.62, x, i * 0.6, 0, 7)); x += 0.07 + v * 0.01; }
  const top: [number, number] = [x, 3.6];
  for (let i = 0; i < 8; i++) p.push(translate(limb(frond, 0.28, 1.7, -0.25 - (i % 2) * 0.35, (i / 8) * Math.PI * 2 + v, 4), top[0], top[1], 0));
  p.push(ball(0x5a3d22, 0.2, top[0], top[1] - 0.1, 0, 7, 5));
  return merge(p);
}

function pine(v: number): MeshData {
  const needles = pick([0x2f5240, 0x27483a, 0x355a46], v), snow = 0xf2f6fa, p: MeshData[] = [drum(0x4a3a2c, 0.2, 0.16, 1.0, 0, 0, 0, 6)];
  for (let i = 0; i < 4; i++) {
    const w = 1.05 - i * 0.22, y = 0.8 + i * 0.85;
    p.push(drum(needles, w, 0.05, 1.5, 0, y, 0, 8), drum(snow, w * 0.55, 0.04, 0.8, 0, y + 0.75, 0, 8));
  }
  return merge(p);
}

function broadleaf(v: number): MeshData {
  const crown = pick([[0x3f6b2f, 0x4f8038, 0x356126], [0x4a7436, 0x5e8c3a, 0x3d6a2c], [0x547a30, 0x3e6a2a, 0x66903a]], v);
  return merge([
    drum(0x5a4430, 0.28, 0.2, 2.0, 0, 0, 0, 7),
    ball(crown[0]!, 1.1, 0, 2.5, 0, 9, 6), ball(crown[1]!, 0.85, 0.6, 3.0, 0.3, 8, 6), ball(crown[2]!, 0.8, -0.55, 2.9, -0.3, 8, 6), ball(crown[1]!, 0.65, 0.05, 3.5, -0.2, 8, 6),
  ]);
}

function deadTree(v: number): MeshData {
  const char = pick([0x1a1514, 0x241c19, 0x15110f], v), p: MeshData[] = [drum(char, 0.26, 0.1, 3.2, 0, 0, 0, 6)];
  for (let i = 0; i < 5; i++) {
    const y = 1.2 + i * 0.4, yaw = i * 2.3 + v;
    p.push(translate(limb(char, 0.09, 1.1 - i * 0.1, 0.75 - i * 0.05, yaw, 4), 0, y, 0));
    if (i % 2 === 0) p.push(ball(0xff6a2a, 0.07, Math.cos(yaw) * 0.8, y + 0.7, -Math.sin(yaw) * 0.8, 5, 4));
  }
  return merge(p);
}

function spires(v: number): MeshData {
  const tone = pick([[0xe8e4d6, 0xbfe0e0], [0xf0ebdc, 0xa9d4d8], [0xddd6c4, 0xc6e6e0]], v), p: MeshData[] = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + v, d = i === 0 ? 0 : 0.45, h = i === 0 ? 3.0 : 1.4 + (i % 3) * 0.5, lean = i === 0 ? 0 : 0.2 * (i % 2 ? 1 : -1);
    p.push(translate(rotateY(rotateZ(drum(tone[i % 2]!, 0.28, 0.04, h, 0, 0, 0, 6), lean), a), Math.cos(a) * d, 0, Math.sin(a) * d));
  }
  return merge(p);
}

/** Three kinds of tree for each land. */
export function trees(biome: BiomeId): MeshData[] {
  const make = ({ dust: palm, frost: pine, moss: broadleaf, ember: deadTree, salt: spires } as Record<BiomeId, (v: number) => MeshData>)[biome];
  return [0, 1, 2].map((v) => make(v));
}

/** A low clump: bushes, dry brush, ice grass, charred stubs or salt crust, by land. */
export function scrub(biome: BiomeId): MeshData {
  const tone = ({ dust: [0x8a7040, 0x9c8450], frost: [0xdfe8ee, 0xc8d8e2], moss: [0x4c7a38, 0x5f8f44], ember: [0x2a2220, 0x3a2e29], salt: [0xd8d2bc, 0xc2bba4] } as Record<BiomeId, number[]>)[biome]!;
  const p: MeshData[] = [];
  if (biome === 'moss') for (const [x, z, r] of [[0, 0, 0.42], [0.35, 0.12, 0.3], [-0.28, 0.2, 0.28]] as const) p.push(ball(tone[(x > 0 ? 1 : 0)]!, r, x, r * 0.7, z, 7, 5));
  else for (let i = 0; i < 7; i++) { const a = i * 0.9; p.push(translate(rotateZ(drum(tone[i % 2]!, 0.07, 0, 0.7 + (i % 3) * 0.12, 0, 0, 0, 4), (i % 3 - 1) * 0.28), Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18)); }
  return merge(p);
}
