/**
 * What your side can see. Three states for every 1-unit cell: never seen (black), seen before (dim, nothing living
 * shown), in sight now (clear). Sight is blocked by high ground, so a ridge or mesa hides what lies behind it
 * unless you stand up on it. The match never reads this; it only decides what the screen shows.
 */
import type { MeshData } from '@engine/index';
import type { Terrain } from './terrain';

export interface Eye { x: number; z: number; r: number }

/** Light the shroud lets through: how bright ground you have seen but cannot see now still is. */
const REMEMBERED = 0.4;

export class Vision {
  readonly n: number;
  /** With the fog switched off in the lobby, everything is always in sight. */
  open = false;
  readonly explored: Uint8Array;
  visible: Uint8Array;
  /** Goes up whenever what is shown changes. */
  version = 0;
  private shades: Float32Array;

  constructor(private readonly t: Terrain) {
    this.n = t.n;
    this.explored = new Uint8Array(this.n * this.n);
    this.visible = new Uint8Array(this.n * this.n);
    this.shades = new Float32Array((this.n + 1) * (this.n + 1));
  }

  private cell(v: number): number { return Math.max(0, Math.min(this.n - 1, Math.floor(v + this.t.half))); }
  isVisible(x: number, z: number): boolean { return this.visible[this.cell(z) * this.n + this.cell(x)] === 1; }
  isExplored(x: number, z: number): boolean { return this.explored[this.cell(z) * this.n + this.cell(x)] === 1; }

  /** Whether an eye at (x, z) sees the ground at (tx, tz): nothing higher stands between them. */
  private clear(x: number, z: number, eye: number, tx: number, tz: number): boolean {
    const d = Math.hypot(tx - x, tz - z);
    if (d < 3) return true;
    const th = this.t.heightAt(tx, tz), steps = Math.ceil(d / 1.5);
    for (let s = 1; s < steps; s++) {
      const k = s / steps;
      if (this.t.heightAt(x + (tx - x) * k, z + (tz - z) * k) > eye + (th - eye) * k + 0.3) return false;
    }
    return true;
  }

  /** Works out what is in sight now from where your units and buildings are. True when the picture changed. */
  update(eyes: Eye[]): boolean {
    const half = this.t.half, n = this.n, now = new Uint8Array(n * n);
    if (this.open) now.fill(1);
    for (const e of eyes) {
      const eye = this.t.heightAt(e.x, e.z) + 1.5;
      const x0 = Math.max(0, Math.floor(e.x - e.r + half)), x1 = Math.min(n - 1, Math.floor(e.x + e.r + half));
      const z0 = Math.max(0, Math.floor(e.z - e.r + half)), z1 = Math.min(n - 1, Math.floor(e.z + e.r + half));
      for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
        const at = j * n + i;
        if (now[at]) continue;
        const cx = i - half + 0.5, cz = j - half + 0.5;
        if (Math.hypot(cx - e.x, cz - e.z) > e.r) continue;
        if (this.clear(e.x, e.z, eye, cx, cz)) now[at] = 1;
      }
    }
    let changed = false;
    for (let i = 0; i < now.length; i++) {
      if (now[i] !== this.visible[i]) changed = true;
      if (now[i] && !this.explored[i]) { this.explored[i] = 1; changed = true; }
    }
    this.visible = now;
    if (changed) { this.version++; this.bake(); }
    return changed;
  }

  revealAll(): void { this.explored.fill(1); this.version++; this.bake(); }

  /** Brightness at each cell corner: smooth, so the edge of sight is soft instead of blocky. */
  private bake(): void {
    const n = this.n, W = n + 1, raw = new Float32Array(W * W);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      let sum = 0, count = 0;
      for (let dj = -1; dj <= 0; dj++) for (let di = -1; di <= 0; di++) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= n || b >= n) continue;
        const c = b * n + a;
        sum += this.explored[c] ? REMEMBERED + (1 - REMEMBERED) * this.visible[c]! : 0;
        count++;
      }
      raw[j * W + i] = count ? sum / count : 0;
    }
    // One softening pass.
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      let sum = 0, count = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a > n || b > n) continue;
        sum += raw[b * W + a]!; count++;
      }
      this.shades[j * W + i] = sum / count;
    }
  }

  /** How much of the ground here has been uncovered, from 0 (never seen) to 1 (explored), smooth across the border. */
  uncovered(x: number, z: number): number {
    const W = this.n + 1, i = Math.max(0, Math.min(this.n, Math.round(x + this.t.half))), j = Math.max(0, Math.min(this.n, Math.round(z + this.t.half)));
    return Math.min(1, this.shades[j * W + i]! / (REMEMBERED * 0.9));
  }

  /** The mesh with its colours dimmed by what is seen. Vertices must sit on whole-unit corners of the map. */
  paint(mesh: MeshData): MeshData {
    const p = mesh.positions, W = this.n + 1, out = new Float32Array(p.length);
    for (let v = 0; v < p.length; v += 3) {
      const i = Math.max(0, Math.min(this.n, Math.round(p[v]! + this.t.half))), j = Math.max(0, Math.min(this.n, Math.round(p[v + 2]! + this.t.half)));
      const s = this.shades[j * W + i]!;
      out[v] = (mesh.colors ? mesh.colors[v]! : 1) * s; out[v + 1] = (mesh.colors ? mesh.colors[v + 1]! : 1) * s; out[v + 2] = (mesh.colors ? mesh.colors[v + 2]! : 1) * s;
    }
    return { ...mesh, colors: out };
  }
}
