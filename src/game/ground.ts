/** The ground as the rules see it: round obstacles on a square map, and paths round them. */
export interface Circle { x: number; z: number; r: number; /** A gate: this team walks through it. */ gate?: number }
export interface Point { x: number; z: number }

/** Ground that cannot be walked on (deep water, cliffs). */
export interface Solid { isSolid(x: number, z: number): boolean }

const BUCKET = 8;
const bucket = (x: number, z: number): number => Math.floor(x / BUCKET) * 8192 + Math.floor(z / BUCKET);

export class Ground {
  constructor(readonly half: number, readonly obstacles: Circle[], readonly terrain?: Solid) {}

  add(o: Circle): void { this.obstacles.push(o); }
  remove(o: Circle): void { const i = this.obstacles.indexOf(o); if (i >= 0) this.obstacles.splice(i, 1); }

  /** Whether the ground itself (not the obstacles) lets a circle of radius `r` stand here. */
  protected land(x: number, z: number, r: number): boolean {
    if (Math.abs(x) > this.half - r || Math.abs(z) > this.half - r) return false;
    const t = this.terrain;
    return !(t && (t.isSolid(x, z) || t.isSolid(x + r, z) || t.isSolid(x - r, z) || t.isSolid(x, z + r) || t.isSolid(x, z - r)));
  }

  /** Whether a circle of radius `r` fits here. `team` walks through that team's gates. */
  isFree(x: number, z: number, r: number, team?: number): boolean {
    if (!this.land(x, z, r)) return false;
    return this.obstacles.every((o) => (team !== undefined && o.gate === team) || Math.hypot(x - o.x, z - o.z) >= o.r + r);
  }

  private isLineFree(a: Point, b: Point, r: number, team?: number): boolean {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
    for (let i = 1; i <= steps; i++) {
      if (!this.isFree(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps, r, team)) return false;
    }
    return true;
  }

  /** The points to drive through (A* on cells of 1 unit), or an empty list when there is no way. */
  findPath(from: Point, to: Point, r: number, team?: number): Point[] {
    if (this.isFree(to.x, to.z, r, team) && this.isLineFree(from, to, r, team)) return [to];
    const n = this.half * 2;
    const centre = (i: number): Point => ({ x: (i % n) - this.half + 0.5, z: Math.floor(i / n) - this.half + 0.5 });
    const cell = (v: number) => Math.max(0, Math.min(n - 1, Math.floor(v + this.half)));
    const start = cell(from.z) * n + cell(from.x);
    let goal = cell(to.z) * n + cell(to.x);
    const free = (i: number) => { const p = centre(i); return this.isFree(p.x, p.z, r, team); };
    if (!free(goal)) {
      // The spot itself is taken (a building, say): go to the nearest free cell round it.
      let near = -1, nd = Infinity;
      const gx = goal % n, gz = Math.floor(goal / n);
      for (let dz = -8; dz <= 8; dz++) for (let dx = -8; dx <= 8; dx++) {
        const x = gx + dx, z = gz + dz;
        if (x < 0 || z < 0 || x >= n || z >= n) continue;
        const d = Math.hypot(dx, dz);
        if (d < nd && free(z * n + x)) { nd = d; near = z * n + x; }
      }
      if (near < 0) return [];
      goal = near;
    }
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
    // A goal that cannot be reached would make the search cover the whole map: after this many cells it gives up and heads for the nearest it found.
    const LIMIT = 10000;
    let closest = start, closestLeft = left(start), reached = true;
    while (heap.length) {
      const [, at] = pop();
      if (at === goal) break;
      if (done.has(at)) continue;
      done.add(at);
      const l = left(at);
      if (l < closestLeft) { closest = at; closestLeft = l; }
      if (done.size > LIMIT) { goal = closest; reached = false; break; }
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
    if (reached && this.isFree(to.x, to.z, r, team)) cells.push(to);
    // Drop the points that can be skipped in a straight line.
    const path: Point[] = [];
    let here = from;
    for (let i = 0; i < cells.length; i++) {
      const after = cells[i + 1];
      if (!after || !this.isLineFree(here, after, r, team)) { here = cells[i]!; path.push(here); }
    }
    return path;
  }
}

/** The same ground for a match, where there are hundreds of obstacles: they are kept by the 8-unit square of their centre, so a check looks at nine squares instead of all of them. */
export class BucketGround extends Ground {
  private readonly buckets = new Map<number, Circle[]>();

  constructor(half: number, obstacles: Circle[], terrain?: Solid) { super(half, [], terrain); for (const o of obstacles) this.add(o); }

  override add(o: Circle): void {
    super.add(o);
    const k = bucket(o.x, o.z), list = this.buckets.get(k);
    if (list) list.push(o); else this.buckets.set(k, [o]);
  }

  override remove(o: Circle): void {
    super.remove(o);
    const list = this.buckets.get(bucket(o.x, o.z)), j = list ? list.indexOf(o) : -1;
    if (list && j >= 0) list.splice(j, 1);
  }

  override isFree(x: number, z: number, r: number, team?: number): boolean {
    if (!this.land(x, z, r)) return false;
    const cx = Math.floor(x / BUCKET), cz = Math.floor(z / BUCKET);
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) {
      const list = this.buckets.get(i * 8192 + j);
      if (!list) continue;
      for (const o of list) if (!(team !== undefined && o.gate === team) && Math.hypot(x - o.x, z - o.z) < o.r + r) return false;
    }
    return true;
  }
}
