import type { RenderStats } from '../render/renderer';

/** A frame that took much longer than usual, with what was going on: this is what a stutter looks like in numbers. */
export interface Hitch {
  frame: number;
  /** The length of the frame, in milliseconds. */
  ms: number;
  /** Where the time of the frame went (milliseconds of code on the main thread). */
  fixed: number; update: number; jobs: number; render: number;
  /** What is left of the frame: time that was not spent in our code (the graphics card, the browser, garbage collection, another page). A big `wait` with small numbers above is not a bug of the game. */
  wait: number;
  /** What the frame added: compiled shaders, geometries and textures sent to the graphics card. A compile in the middle of play shows up here. */
  programs: number; geometries: number; textures: number;
}

/**
 * Measures the game as the player feels it. Averages hide stutters, so it keeps the length of the last 300 frames and reports the slow end
 * (the 95th and 99th percentile, the worst frame) and counts hitches: frames that took twice the usual time. A hitch is written to `log`
 * with what the frame did, so 'a stutter when the wolf appears' becomes 'a frame of 48 ms that compiled two shaders'.
 */
export class Perf {
  private readonly ring = new Float32Array(300);
  private readonly sorted = new Float32Array(300);
  private count = 0;
  private head = 0;
  private prev: RenderStats = { drawCalls: 0, triangles: 0, geometries: 0, textures: 0, programs: 0 };
  private started = false;

  /** The last frame, and the numbers over the last 300 frames (call `summarise` to refresh them). */
  frameMs = 0; avgMs = 0; p50Ms = 16.7; p95Ms = 0; p99Ms = 0; worstMs = 0;
  fixedMs = 0; updateMs = 0; jobsMs = 0; renderMs = 0;
  /** Frames longer than twice the usual (and over 30 ms) since the start (or the last `reset`). */
  hitches = 0;
  /** Stretches of over 50 ms where the browser says the main thread was blocked (from the browser itself: it sees garbage collection too). */
  longTasks = 0;
  readonly log: Hitch[] = [];

  constructor() {
    try {
      if (typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('longtask')) {
        new PerformanceObserver((list) => { this.longTasks += list.getEntries().length; }).observe({ entryTypes: ['longtask'] });
      }
    } catch { /* not every browser has it */ }
  }

  /** Called by the engine at the end of every frame. */
  record(frame: number, ms: number, fixed: number, update: number, jobs: number, render: number, stats: RenderStats): void {
    this.frameMs = ms; this.fixedMs = fixed; this.updateMs = update; this.jobsMs = jobs; this.renderMs = render;
    this.ring[this.head] = ms; this.head = (this.head + 1) % this.ring.length; if (this.count < this.ring.length) this.count++;
    // (the first frames build the world and compile shaders: they are not stutters, they are the start)
    if (this.started && this.count > 30 && ms > 30 && ms > this.p50Ms * 2) {
      this.hitches++;
      this.log.push({ frame, ms, fixed, update, jobs, render, wait: ms - fixed - update - jobs - render, programs: stats.programs - this.prev.programs, geometries: stats.geometries - this.prev.geometries, textures: stats.textures - this.prev.textures });
      if (this.log.length > 20) this.log.shift();
    }
    if (this.count > 5) this.started = true;
    this.prev.programs = stats.programs; this.prev.geometries = stats.geometries; this.prev.textures = stats.textures;
    if (frame % 30 === 0) this.summarise();                                          // (twice a second: what 'usual' means is kept up to date)
  }

  /** Works out the averages and the slow end of the last frames. Cheap, but not for every frame: the debug numbers call it four times a second. */
  summarise(): void {
    const n = this.count; if (!n) return;
    let sum = 0; for (let i = 0; i < n; i++) { const v = this.ring[i]!; this.sorted[i] = v; sum += v; }
    const s = this.sorted.subarray(0, n); s.sort();
    this.avgMs = sum / n; this.p50Ms = s[Math.floor(n * 0.5)]!; this.p95Ms = s[Math.min(n - 1, Math.floor(n * 0.95))]!; this.p99Ms = s[Math.min(n - 1, Math.floor(n * 0.99))]!; this.worstMs = s[n - 1]!;
  }

  reset(): void { this.count = 0; this.head = 0; this.hitches = 0; this.longTasks = 0; this.log.length = 0; this.started = false; }

  /** A plain object with everything, for the console and for tests. */
  report(): Record<string, number> {
    this.summarise();
    return { frameMs: this.frameMs, avgMs: this.avgMs, p50Ms: this.p50Ms, p95Ms: this.p95Ms, p99Ms: this.p99Ms, worstMs: this.worstMs, hitches: this.hitches, longTasks: this.longTasks, fixedMs: this.fixedMs, updateMs: this.updateMs, jobsMs: this.jobsMs, renderMs: this.renderMs };
  }
}
