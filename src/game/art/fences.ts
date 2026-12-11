/** Fence posts and gates for matches: round, so they match the circle they block, and they line up into a wall. First look; to be redrawn smooth in Blender once the style is approved. */
import { merge, scaleMesh, translate } from '@engine/index';
import type { MeshData } from '@engine/index';
import { ball, block, drum } from './shapes';

const STEEL = 0x5d6572, BRASS = 0xc9a14a, DARK = 0x2a2d33, SLAG = 0x24201e, EMBER = 0xff6a2a, GLASS = 0xb9a6f0, NIGHT = 0x2c2540;

/** A palisade is low and light; a stone wall is taller and broader. */
export function wallPiece(faction: string, accent: number, gate: boolean, stone: boolean): MeshData {
  const size = (m: MeshData) => (stone ? scaleMesh(m, 1.35, 1.5, 1.35) : scaleMesh(m, 1.1, 0.7, 1.1));
  if (!gate) return size(fencePiece(faction, accent, false));
  // A gate spans three tiles along x: a tall post on each outer tile and a lintel across the top, open in the middle.
  const h = stone ? 2.3 : 1.2;
  return merge([
    translate(size(fencePiece(faction, accent, true)), -1, 0, 0), translate(size(fencePiece(faction, accent, true)), 1, 0, 0),
    block(accent, 2.2, 0.16, 0.3, 0, h, 0), block(STEEL, 2.0, 0.1, 0.22, 0, h - 0.2, 0),
  ]);
}

function fencePiece(faction: string, accent: number, gate: boolean): MeshData {
  const p: MeshData[] = [];
  if (faction === 'teal') {
    // Cinder: a block of slag with iron spikes.
    p.push(drum(SLAG, 0.5, 0.42, 0.9, 0, 0, 0, 8), drum(EMBER, 0.505, 0.505, 0.06, 0, 0.5, 0, 8));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.push(drum(STEEL, 0.07, 0.0, 0.5, Math.cos(a) * 0.28, 0.9, Math.sin(a) * 0.28, 5)); }
    if (gate) p.push(block(EMBER, 0.2, 0.9, 0.2, 0, 0.2, 0), drum(STEEL, 0.1, 0.0, 0.9, 0, 0.9, 0, 5));
  } else if (faction === 'violet') {
    // Null Choir: needles of dark crystal that glow at the tips.
    p.push(drum(NIGHT, 0.5, 0.4, 0.35, 0, 0, 0, 7));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; p.push(drum(GLASS, 0.11, 0.0, 1.0 + (i % 2) * 0.35, Math.cos(a) * 0.22, 0.3, Math.sin(a) * 0.22, 5)); }
    p.push(drum(accent, 0.15, 0.0, 1.5, 0, 0.3, 0, 5));
    if (gate) p.push(ball(accent, 0.2, 0, 1.0, 0));
  } else {
    // Bastion: a riveted steel drum with a brass band.
    p.push(drum(STEEL, 0.5, 0.45, 1.0, 0, 0, 0, 12), drum(BRASS, 0.505, 0.505, 0.08, 0, 0.45, 0, 12), drum(DARK, 0.46, 0.46, 0.1, 0, 0.98, 0, 12));
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; p.push(ball(BRASS, 0.04, Math.cos(a) * 0.46, 0.75, Math.sin(a) * 0.46, 6, 4)); }
    if (gate) p.push(block(accent, 0.1, 0.5, 0.1, 0, 1.05, 0), ball(accent, 0.14, 0, 1.6, 0));
  }
  return merge(p);
}
