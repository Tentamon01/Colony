/**
 * The ground of each base map: where the rock stands and where the ore lies. Every map keeps the landing place open, puts one ore field close by
 * and two further out, and leaves more than one way through any wall of rock. No drawing.
 */
export interface Spot { x: number; z: number; r: number }
export interface Layout { name: string; ore: { x: number; z: number }[]; rocks: Spot[] }

/** Open ground round the landing place. */
export const CLEAR = 8;

const polar = (degrees: number, distance: number) => ({ x: Math.cos((degrees * Math.PI) / 180) * distance, z: Math.sin((degrees * Math.PI) / 180) * distance });
/** Sizes that vary without chance, so that a map is the same every time. */
const size = (i: number, base: number) => base * (0.85 + ((i * 7) % 5) * 0.08);

/** A wall of boulders from a to b. */
function ridge(ax: number, az: number, bx: number, bz: number, r = 1.1): Spot[] {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / (r * 1.5)));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: ax + ((bx - ax) * i) / n, z: az + ((bz - az) * i) / n, r: size(i, r) }));
}

/** Part of a ring, from one angle to another. */
function arc(radius: number, from: number, to: number, r = 1.1): Spot[] {
  const n = Math.round((((to - from) * Math.PI) / 180) * radius / (r * 1.5));
  return Array.from({ length: n + 1 }, (_, i) => ({ ...polar(from + ((to - from) * i) / n, radius), r: size(i, r) }));
}

/** A heap: one big rock with smaller ones round it. */
function heap(x: number, z: number, r = 1.3): Spot[] {
  return [{ x, z, r }, ...[20, 140, 260].map((a, i) => { const p = polar(a + x * 9, r * 1.25); return { x: x + p.x, z: z + p.z, r: size(i, r * 0.5) }; })];
}

export const LAYOUTS: Record<string, Layout> = {
  // Two long ridges make a pass; each has a gap half way.
  rust: {
    name: 'The pass',
    ore: [polar(45, 9), polar(160, 18), polar(340, 18)],
    rocks: [...ridge(-22, -10, -5, -11), ...ridge(1, -12, 22, -13), ...ridge(-22, 13, -2, 12), ...ridge(4, 11, 22, 10), ...heap(-17, 0), ...heap(18, -1)],
  },
  // A broken crater rim with three ways in.
  ash: {
    name: 'The crater',
    ore: [polar(200, 10), polar(30, 19), polar(150, 19)],
    rocks: [...arc(14, 20, 100), ...arc(14, 140, 220), ...arc(14, 260, 340), ...heap(0, -20), ...heap(19, 6, 1), ...heap(-19, 6, 1)],
  },
  // A great mass of rock to the east and another to the west; the way lies north and south.
  ochre: {
    name: 'Twin mesas',
    ore: [polar(90, 10), polar(315, 19), polar(135, 19)],
    rocks: [-13.5, 13.5].flatMap((x) => [...ridge(x, -6, x, 6, 1.7), ...ridge(x + Math.sign(x) * 2.8, -4, x + Math.sign(x) * 2.8, 4, 1.5), ...heap(x * 0.7, Math.sign(x) * 16, 1.1)]),
  },
  // A slanting wall of ice with two crossings; the rich fields lie beyond it.
  frost: {
    name: 'The divide',
    ore: [polar(180, 10), polar(10, 19), polar(70, 19)],
    rocks: [...ridge(22, -20, 15, -11), ...ridge(12, -6, 9, 4), ...ridge(6, 10, -2, 22), ...heap(-12, -14), ...heap(-17, 9), ...heap(2, -17, 1)],
  },
  // Outcrops spaced evenly: many ways, little room to see far.
  moss: {
    name: 'The outcrops',
    ore: [polar(270, 10), polar(40, 18), polar(160, 18)],
    rocks: [...[0, 60, 120, 180, 240, 300].flatMap((a) => heap(polar(a, 12.5).x, polar(a, 12.5).z)), ...[90, 215, 330].flatMap((a) => heap(polar(a, 20).x, polar(a, 20).z, 1.1))],
  },
};
