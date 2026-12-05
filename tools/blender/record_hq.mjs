// Writes down every piece of a code-built headquarters, so the Blender script can remake it smooth in the very same
// places:  node --experimental-transform-types tools/blender/record_hq.mjs cinderHq cinderHqModel cinder_hq.json
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const [file, fn, out] = process.argv.slice(2);
const work = join(here, '.record');
mkdirSync(work, { recursive: true });
const random = /export function makeRandom[\s\S]*?\n}\n/.exec(readFileSync(join(root, 'src/engine/math/math.ts'), 'utf8'))[0];
writeFileSync(join(work, 'stubs.ts'), `${random}
export const merge = (a: any[]) => a;
export const block = (c: number, w: number, h: number, d: number, x: number, y: number, z: number, yaw = 0): any => ({ t: 'box', c, size: [w, h, d], at: [x, y, z], yaw, tip: 0 });
export const tipped = (c: number, w: number, h: number, d: number, x: number, y: number, z: number, tip: number, yaw: number): any => ({ t: 'box', c, size: [w, h, d], at: [x, y, z], yaw, tip });
export const drum = (c: number, bottom: number, top: number, h: number, x: number, y: number, z: number, sides = 16): any => ({ t: 'drum', c, bottom, top, h, at: [x, y, z], sides });
export const ball = (c: number, r: number, x: number, y: number, z: number): any => ({ t: 'ball', c, r, at: [x, y, z] });
export const pipe = (c: number, r: number, length: number, axis: string, x: number, y: number, z: number, sides = 12): any => ({ t: 'pipe', c, r, length, axis, at: [x, y, z], sides });
export const rod = (c: number, a: number[], b: number[], thick: number): any => ({ t: 'rod', c, a, b, thick });
export const newParts = () => ({ p: [] as any[], g: [] as any[], m: [] as any[], smoke: [] as any[] });
export function from(parts: any) {
  const p = parts.p.length, g = parts.g.length;
  return (motion: string, at: number[], speed: number) => {
    const group = 'move' + parts.m.length;
    for (const x of [...parts.p.slice(p), ...parts.g.slice(g)]) x.group = group;
    parts.m.push({ group, motion, at, speed });
  };
}
`);
const source = readFileSync(join(root, 'src/game/art', file + '.ts'), 'utf8')
  .replace(/^import type .*$/gm, '')
  .replace(/^import \{(.*)\} from '.*';$/gm, "import {$1} from './stubs.ts';");
writeFileSync(join(work, 'model.ts'), source);
const model = (await import(pathToFileURL(join(work, 'model.ts')).href))[fn](-1);
const tag = (list, glow) => list.map((x) => ({ group: 'body', ...x, glow }));
writeFileSync(join(here, out), JSON.stringify({ pieces: [...tag(model.body, false), ...tag(model.glow, true)], moves: model.moves, smoke: model.smoke, lamps: model.lamps }));
rmSync(work, { recursive: true });
console.log(out, model.body.length + model.glow.length, 'pieces,', model.moves.length, 'moving');
