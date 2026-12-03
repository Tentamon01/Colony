import { World } from '../ecs/world';
import type { Engine } from '../core/engine';

/**
 * A system is code that runs over the entities of a scene. `fixedUpdate` runs at a fixed rate (60 Hz by default: game rules, movement),
 * `update` once a frame (camera, effects, input reading), `render` once a frame with `alpha`, how far the frame is between two fixed steps.
 * Systems run in `order` (lowest first).
 */
export interface System {
  readonly name: string;
  order?: number;
  init?(scene: Scene): void;
  fixedUpdate?(dt: number): void;
  update?(dt: number): void;
  render?(alpha: number): void;
  dispose?(): void;
}

/** A scene is a world of entities and the systems that run it: the title screen, a town, a field, a fight. */
export abstract class Scene {
  readonly world = new World();
  readonly systems: System[] = [];
  /** A scene above this one (a menu) lets it go on being drawn. */
  readonly overlay: boolean = false;
  private eng: Engine | null = null;

  get engine(): Engine { if (!this.eng) throw new Error('The scene is not entered yet'); return this.eng; }

  addSystem<S extends System>(system: S): S {
    this.systems.push(system); this.systems.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    if (this.eng) system.init?.(this);
    return system;
  }
  getSystem<S extends System>(ctor: abstract new (...args: never[]) => S): S | undefined { return this.systems.find((s): s is S => s instanceof ctor); }

  /** Called when the scene becomes the current one: build the world here. */
  protected abstract onEnter(): void | Promise<void>;
  protected onExit(): void {}
  onResize(_width: number, _height: number): void {}

  /** @internal */
  async enter(engine: Engine): Promise<void> {
    this.eng = engine;
    await this.onEnter();                                                            // (systems added here are initialised as they are added)
  }
  /** @internal */
  exit(): void {
    this.onExit();
    for (const s of [...this.systems].reverse()) s.dispose?.();
    this.systems.length = 0; this.world.clear(); this.eng = null;
  }

  /** @internal */ fixedUpdate(dt: number): void { for (const s of this.systems) s.fixedUpdate?.(dt); }
  /** @internal */ update(dt: number): void { for (const s of this.systems) s.update?.(dt); this.world.flush(); }
  /** @internal */ render(alpha: number): void { for (const s of this.systems) s.render?.(alpha); }
}

export class SceneManager {
  private readonly stack: Scene[] = [];
  private changing = false;
  constructor(private readonly engine: Engine) {}

  get current(): Scene | undefined { return this.stack[this.stack.length - 1]; }
  /** True while a scene is being built and prepared (the frames of that time are not counted as stutters: nobody is playing). */
  get loading(): boolean { return this.changing; }

  /**
   * Builds a scene and gets it ready before it is shown: the world is made (its jobs may take many frames), the renderer is given the objects, and
   * the shaders, buffers and shadow maps are prepared. While this goes on the game is told (`loading`) so that it can show a loading screen; the
   * jobs may use most of each frame then, since nobody is playing.
   */
  private async load(scene: Scene): Promise<void> {
    const e = this.engine; const budget = e.jobs.budget;
    e.events.emit('loading', { active: true, label: 'Building the world' });
    e.jobs.budget = 10;
    try {
      await scene.enter(e);
      e.events.emit('loading', { active: true, label: 'Preparing the graphics' });
      scene.render(1);                                                               // (makes the objects of the renderer: they have to exist to be prepared)
      await e.renderer.prepare();
    } finally { e.jobs.budget = budget; }
  }

  /** Replaces every scene with this one. */
  async goto(scene: Scene): Promise<void> {
    if (this.changing) return; this.changing = true;
    try {
      while (this.stack.length) this.stack.pop()!.exit();
      await this.load(scene); this.stack.push(scene);
    } finally { this.done(); }
  }

  /** Puts a scene on top of the current one (a menu, a dialogue). */
  async push(scene: Scene): Promise<void> {
    if (this.changing) return; this.changing = true;
    try { await this.load(scene); this.stack.push(scene); } finally { this.done(); }
  }

  private done(): void { this.changing = false; this.engine.resetClock(); this.engine.events.emit('loading', { active: false, label: '' }); }

  pop(): void { const s = this.stack.pop(); s?.exit(); }

  /** @internal The scenes that are drawn: the top one and the ones below it while it is an overlay. */
  visible(): Scene[] {
    const out: Scene[] = [];
    for (let i = this.stack.length - 1; i >= 0; i--) { out.unshift(this.stack[i]!); if (!this.stack[i]!.overlay) break; }
    return out;
  }
}
