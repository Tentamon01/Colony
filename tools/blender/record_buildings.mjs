// Writes down every piece of the Cinder and Choir buildings (and the Choir headquarters) as the game's own code makes
// them, into tools/blender/records, for building.py to remake smooth in the very same places.
//   node tools/blender/record_buildings.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..'), out = join(here, 'records');
const ACCENT = 0x01fe02;  // Stands for the owner's colour.

// The art code is given look-alikes of the shape makers which remember what each mesh is made of. A tag holds only
// while the mesh keeps the very vertices it was tagged with; anything reshaped by hand is kept as raw triangles.
const SHARED = `
const num = (c) => c.slice(0, 3).reduce((n, v) => n * 256 + Math.round(v * 255), 0);
const tag = (m, piece) => { m.pieces = [piece]; m.of = m.positions; return m; };
const describe = (m) => {
  if (m.pieces && m.of === m.positions) return m.pieces;
  const index = m.indices ?? Array.from({ length: m.positions.length / 3 }, (_, i) => i);
  const tris = {};
  for (let t = 0; t + 2 < index.length; t += 3) {
    const v = index[t], c = m.colors ? num([m.colors[v * 3], m.colors[v * 3 + 1], m.colors[v * 3 + 2]]) : 0x808080;
    for (let k = 0; k < 3; k++) (tris[c] ??= []).push(...[0, 1, 2].map((a) => +m.positions[index[t + k] * 3 + a].toFixed(4)));
  }
  return Object.entries(tris).map(([c, p]) => ({ t: 'raw', c: +c, p }));
};
const moved = (q, x, y, z) => {
  const add = (a) => [a[0] + x, a[1] + y, a[2] + z];
  if (q.t === 'raw') return { ...q, p: q.p.map((v, i) => v + [x, y, z][i % 3]) };
  if (q.t === 'rod') return { ...q, a: add(q.a), b: add(q.b) };
  return { ...q, at: add(q.at) };
};
`;
const VIRTUAL = {
  engine: `import * as E from '/src/engine/index.ts';
export * from '/src/engine/index.ts';
${SHARED}
export const box = (w = 1, h = 1, d = 1, c) => tag(E.box(w, h, d, c), { t: 'box', c: num(c ?? [1, 1, 1]), size: [w, h, d], at: [0, 0, 0], yaw: 0, tip: 0 });
export const cylinder = (bottom, top, h, sides, c) => tag(E.cylinder(bottom, top, h, sides, c), { t: 'drum', c: num(c ?? [1, 1, 1]), bottom, top, h, sides, at: [0, 0, 0] });
export const cone = (r, h, sides, c) => cylinder(r, 0, h, sides, c);
export const sphere = (r, w, h, c) => tag(E.sphere(r, w, h, c), { t: 'ball', c: num(c ?? [1, 1, 1]), r, at: [0, 0, 0] });
export const translate = (m, x, y, z) => { const o = E.translate(m, x, y, z); o.pieces = describe(m).map((q) => moved(q, x, y, z)); o.of = o.positions; return o; };
export const merge = (list) => { const o = E.merge(list); o.pieces = list.flatMap(describe); o.of = o.positions; return o; };
export const rotateY = (m, a) => {
  const o = E.rotateY(m, a);
  const turn = (p) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
  const known = m.pieces && m.of === m.positions && m.pieces.every((q) => q.t === 'box' || q.t === 'ball');
  if (known) { o.pieces = m.pieces.map((q) => ({ ...q, at: turn(q.at), ...(q.t === 'box' ? { yaw: q.yaw + a } : {}) })); o.of = o.positions; }
  else { delete o.pieces; delete o.of; }
  return o;
};
`,
  shapes: `import * as S from '/src/game/art/shapes.ts';
export * from '/src/game/art/shapes.ts';
${SHARED}
export const pipe = (c, r, length, axis, x, y, z, sides = 12) => tag(S.pipe(c, r, length, axis, x, y, z, sides), { t: 'pipe', c, r, length, axis, at: [x, y, z], sides });
`,
  dish: `import * as D from '/src/game/art/dish.ts';
export * from '/src/game/art/dish.ts';
${SHARED}
export const rod = (c, a, b, thick) => tag(D.rod(c, a, b, thick), { t: 'rod', c, a, b, thick });
`,
  headquarters: `import * as H from '/src/game/art/headquarters.ts';
export * from '/src/game/art/headquarters.ts';
${SHARED}
export const tipped = (c, w, h, d, x, y, z, tip, yaw) => tag(H.tipped(c, w, h, d, x, y, z, tip, yaw), { t: 'box', c, size: [w, h, d], at: [x, y, z], yaw, tip });
`,
};
// The engine is imported by its short name, which vite swaps for the path before plugins see it, so the imports are
// rewritten in the source text instead.
const record = {
  name: 'record', enforce: 'pre',
  resolveId(source) { if (source.startsWith('virtual:rec-')) return String.fromCharCode(0) + source; },
  transform(code, id) {
    if (!id.includes('/src/game/art/')) return;
    return code.replace(/from '(@engine[/]index|[.][/](shapes|dish|headquarters))'/g, (_, path, local) => "from 'virtual:rec-" + (local ?? 'engine') + "'");
  },
  load(id) { if (id.includes('virtual:rec-')) return VIRTUAL[id.split('virtual:rec-')[1]]; },
};

const server = await createServer({ root, server: { middlewareMode: true, hmr: false }, appType: 'custom', plugins: [record], logLevel: 'error' });
const { factionBuilding } = await server.ssrLoadModule('/src/game/art/buildings.ts');
const { choirHq } = await server.ssrLoadModule('/src/game/art/choir.ts');
const { KINDS } = await server.ssrLoadModule('/src/game/base.ts');
mkdirSync(out, { recursive: true });

function write(name, model) {
  const of = (m, glow, group) => (m ? m.pieces.map((q) => ({ ...q, c: q.c === ACCENT ? -1 : q.c, glow, group })) : []);
  const pieces = [...of(model.body, false, 'body'), ...of(model.glow, true, 'body')];
  const moves = model.moves.map((m, i) => {
    const group = 'move' + i;
    for (const [mesh, glow] of [[m.mesh, false], [m.glow, true]]) {
      if (!mesh) continue;
      // A moving part is kept round its own point; put it back where it stands.
      const back = (q) => (q.t === 'raw' ? { ...q, p: q.p.map((v, k) => v + m.at[k % 3]) } : q.t === 'rod' ? { ...q, a: q.a.map((v, k) => v + m.at[k]), b: q.b.map((v, k) => v + m.at[k]) } : { ...q, at: q.at.map((v, k) => v + m.at[k]) });
      pieces.push(...of(mesh, glow, group).map(back));
    }
    return { group, motion: m.motion, at: m.at, speed: m.speed, ...(m.finish ? { finish: m.finish } : {}), ...(m.aims ? { aims: true } : {}) };
  });
  writeFileSync(join(out, name + '.json'), JSON.stringify({ pieces, moves, smoke: model.smoke, lamps: model.lamps ?? [] }));
  const raw = pieces.filter((q) => q.t === 'raw').length;
  console.log(name, pieces.length, 'pieces', raw ? `(${raw} raw)` : '');
}

for (const [faction, file] of [['teal', 'cinder'], ['violet', 'choir']]) {
  for (const kind of Object.keys(KINDS)) write(`${file}_${kind}`, factionBuilding(faction, ACCENT, kind, 0));
}
write('choir_hq', choirHq(ACCENT));
await server.close();
