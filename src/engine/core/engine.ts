import { EventBus } from './events';
import { JobQueue } from './jobs';
import { Perf } from './perf';
import { snapFrameTime } from './timing';
import { Input } from '../input/input';
import { Assets } from '../assets/assets';
import { AudioEngine } from '../audio/audio';
import { SceneManager } from '../scene/scene';
import type { Renderer } from '../render/renderer';

export type EngineEvents = {
  resize: { width: number; height: number };
  frame: { dt: number };
  focus: { focused: boolean };
  /** A scene is being built and made ready: show a loading screen while `active` (its `label` says what is being done). */
  loading: { active: boolean; label: string };
};

export interface EngineOptions {
  /** The canvas the renderer draws into. Left out when something else owns the picture (the moved game makes its own): the engine then only keeps the time. */
  canvas?: HTMLCanvasElement;
  renderer: Renderer;
  /** Seconds of one fixed step (default 1/60). */
  fixedStep?: number;
  /** The most fixed steps run in one frame (after a stall the game slows down instead of freezing). */
  maxSteps?: number;
}

/**
 * The engine: it owns the loop, the input, the assets, the sound, the renderer and the scenes. The loop is the usual fixed-step one: the game
 * rules run at a steady rate whatever the frame rate is, and each frame is drawn from how far it is between two steps (`alpha`).
 */
export class Engine {
  readonly canvas: HTMLCanvasElement | null;
  readonly renderer: Renderer;
  readonly events = new EventBus<EngineEvents>();
  readonly input = new Input();
  readonly assets = new Assets();
  readonly audio = new AudioEngine();
  /** Big work cut in pieces and done between frames (see `JobQueue`). */
  readonly jobs = new JobQueue();
  /** How the game feels: frame times, the slow end, hitches (see `Perf`). */
  readonly perf = new Perf();
  readonly scenes: SceneManager;

  readonly fixedStep: number;
  private readonly maxSteps: number;
  /** Time in seconds: since the start, the last frame, and the speed of the game (0 pauses, 0.5 is slow motion). */
  readonly time = { elapsed: 0, delta: 0, frame: 0, scale: 1 };
  /** Frames a second (smoothed). */
  fps = 0;

  private running = false;
  private raf = 0;
  private last = 0;
  private accumulator = 0;
  private resizeObserver: ResizeObserver | null = null;
  private waiting: (() => void)[] = [];
  private resync = false;

  constructor(o: EngineOptions) {
    this.canvas = o.canvas ?? null; this.renderer = o.renderer;
    this.fixedStep = o.fixedStep ?? 1 / 60; this.maxSteps = o.maxSteps ?? 6;
    this.scenes = new SceneManager(this);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.renderer.init(this.canvas);
    // (with no canvas of its own the engine listens for the keyboard only: the page belongs to somebody else's interface)
    if (this.canvas) this.input.attach(this.canvas); else this.input.attach(null, { pointer: false, preventKeys: false });
    const unlock = () => { this.audio.unlock(); };
    window.addEventListener('pointerdown', unlock, { once: true }); window.addEventListener('keydown', unlock, { once: true });
    if (this.canvas) { this.resizeObserver = new ResizeObserver(() => this.resize()); this.resizeObserver.observe(this.canvas); }
    else window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => { this.resetClock(); this.events.emit('focus', { focused: !document.hidden }); });
    this.resize();
    this.last = performance.now();
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  stop(): void {
    this.running = false; cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect(); this.input.detach(); this.renderer.dispose();
  }

  private resize(): void {
    const r = this.canvas ? this.canvas.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight }; const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.resize(r.width, r.height, dpr);
    this.events.emit('resize', { width: r.width, height: r.height });
    for (const s of this.scenes.visible()) s.onResize(r.width, r.height);
  }

  /** Starts the clock over after a long stretch of work that was not play (a scene was built, the tab came back): the next frame is a normal one, not a stutter. */
  resetClock(): void { this.resync = true; this.accumulator = 0; this.perf.reset(); }

  /** Resolves at the start of the next frame: `await engine.nextFrame()` lets the game breathe in the middle of a long piece of code. */
  nextFrame(): Promise<void> { return new Promise((resolve) => { this.waiting.push(resolve); }); }

  private frame(now: number): void {
    if (!this.running) return;
    this.raf = requestAnimationFrame((t) => this.frame(t));
    if (this.resync) { this.last = now; this.resync = false; }                        // (the clock starts over on the browser's own frame time)
    const raw = Math.max(0, now - this.last);                                        // (what the player felt: not capped)
    this.last = now;
    this.step(raw);
  }

  /**
   * Runs one frame that took `rawMs` milliseconds: the fixed steps that fit, the update, the jobs, the picture. The loop calls it on every display frame;
   * `advance` calls it by hand (tests and tools, and a page that is hidden, where the browser does not send frames).
   */
  private step(rawMs: number): void {
    const dt = snapFrameTime(Math.min(rawMs / 1000, 0.1), this.fixedStep);          // (a steady screen gets a steady beat of steps: see timing.ts)
    this.fps += ((dt > 0 ? 1 / dt : this.fps) - this.fps) * 0.05;
    this.time.delta = dt * this.time.scale; this.time.elapsed += this.time.delta; this.time.frame++;
    this.input.poll();
    if (this.waiting.length) { const list = this.waiting; this.waiting = []; for (const resolve of list) resolve(); }

    const t0 = performance.now();
    const scenes = this.scenes.visible();
    this.accumulator += dt * this.time.scale;
    let steps = 0;
    while (this.accumulator >= this.fixedStep - 1e-9 && steps < this.maxSteps) {
      for (const s of scenes) s.fixedUpdate(this.fixedStep);
      this.accumulator -= this.fixedStep; steps++;
    }
    if (steps === this.maxSteps) this.accumulator = 0;
    const t1 = performance.now();
    for (const s of scenes) s.update(this.time.delta);
    const t2 = performance.now();
    this.jobs.tick();
    const t3 = performance.now();
    const alpha = this.accumulator / this.fixedStep;
    for (const s of scenes) s.render(alpha);
    this.renderer.render();
    const t4 = performance.now();
    this.events.emit('frame', { dt });
    this.input.endFrame();
    if (this.time.frame > 1 && rawMs > 0 && !this.scenes.loading) this.perf.record(this.time.frame, rawMs, t1 - t0, t2 - t1, t3 - t2, t4 - t3, this.renderer.stats);
  }

  /** Runs `frames` frames by hand, each as long as one fixed step: the game goes on without the browser's frames (a hidden page, a test). */
  advance(frames = 1, frameMs = 1000 * this.fixedStep): void { for (let i = 0; i < frames; i++) this.step(frameMs); }
}
