/** The ground as the rules see it: round obstacles on a square map, and paths round them. */
export interface Circle { x: number; z: number; r: number }
export interface Point { x: number; z: number }

/** Ground that cannot be walked on (deep water, cliffs). */
export interface Solid { isSolid(x: number, z: number): boolean }

export class Ground {
  constructor(readonly half: number, readonly obstacles: Circle[], readonly terrain?: Solid) {}

  /** Whether a circle of radius `r` fits here. */
  isFree(x: number, z: number, r: number): boolean {
    if (Math.abs(x) > this.half - r || Math.abs(z) > this.half - r) return false;
    const t = this.terrain;
    if (t && (t.isSolid(x, z) || t.isSolid(x + r, z) || t.isSolid(x - r, z) || t.isSolid(x, z + r) || t.isSolid(x, z - r))) return false;
    return this.obstacles.every((o) => Math.hypot(x - o.x, z - o.z) >= o.r + r);
  }

  private isLineFree(a: Point, b: Point, r: number): boolean {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
    for (let i = 1; i <= steps; i++) {
      if (!this.isFree(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps, r)) return false;
    }
    return true;
  }

  /** The points to drive through (A* on cells of 1 unit), or an empty list when there is no way. */
  findPath(from: Point, to: Point, r: number): Point[] {
    if (this.isFree(to.x, to.z, r) && this.isLineFree(from, to, r)) return [to];
    const n = this.half * 2;
    const centre = (i: number): Point => ({ x: (i % n) - this.half + 0.5, z: Math.floor(i / n) - this.half + 0.5 });
    const cell = (v: number) => Math.max(0, Math.min(n - 1, Math.floor(v + this.half)));
    const start = cell(from.z) * n + cell(from.x), goal = cell(to.z) * n + cell(to.x);
    const free = (i: number) => { const p = centre(i); return this.isFree(p.x, p.z, r); };
    if (!free(goal)) return [];
    const cost = new Map<number, number>([[start, 0]]), parent = new Map<number, number>();
    const left = (i: number) => Math.hypot((i % n) - (goal % n), Math.floor(i / n) - Math.floor(goal / n));
    // Open cells in a binary heap ordered by cost so far plus distance left; stale entries are skipped.
    const heap: [number, number][] = [[left(start), start]];
    const push = (f: number, i: number) => { heap.push([f, i]); for (let k = heap.length - 1; k > 0;) { const p = (k - 1) >> 1; if (heap[p]![0] <= heap[k]![0]) break; [heap[p], heap[k]] = [heap[k]!, heap[p]!]; k = p; } };
    const pop = (): [number, number] => {
      const top = heap[0]!, last = heap.pop()!;
      if (heap.length) { heap[0] = last; for (let k = 0;;) { let m = k; const a = 2 * k + 1, b = a + 1; if (a < heap.length && heap[a]![0] < heap[m]![0]) m = a; if (b < heap.length && heap[b]![0] < heap[m]![0]) m = b; if (m === k) break; [heap[m], heap[k]] = [heap[k]!, heap[m]!]; k = m; } }
      return top;
    };
    const done = new Set<number>();
    while (heap.length) {
      const [, at] = pop();
      if (at === goal) break;
      if (done.has(at)) continue;
      done.add(at);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const x = (at % n) + dx, z = Math.floor(at / n) + dz;
        if ((!dx && !dz) || x < 0 || z < 0 || x >= n || z >= n) continue;
        const next = z * n + x;
        // No cutting corners.
        if (!free(next) || (dx && dz && (!free(at + dx) || !free(at + dz * n)))) continue;
        const c = cost.get(at)! + Math.hypot(dx, dz);
        if (c < (cost.get(next) ?? Infinity)) { cost.set(next, c); parent.set(next, at); push(c + left(next), next); }
      }
    }
    if (!parent.has(goal)) return [];
    const cells: Point[] = [];
    for (let i = goal; i !== start; i = parent.get(i)!) cells.unshift(centre(i));
    if (this.isFree(to.x, to.z, r)) cells.push(to);
    // Drop the points that can be skipped in a straight line.
    const path: Point[] = [];
    let here = from;
    for (let i = 0; i < cells.length; i++) {
      const after = cells[i + 1];
      if (!after || !this.isLineFree(here, after, r)) { here = cells[i]!; path.push(here); }
    }
    return path;
  }
}
