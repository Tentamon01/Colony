import type { Engine } from '../core/engine';

/** A few lines of numbers in a corner of the page (frames a second, entities, draw calls, the slow end of the frame times): F3 shows or hides them. */
export class DebugHud {
  private visible: boolean;
  private lines: (() => string)[] = [];
  private acc = 0;
  constructor(private readonly engine: Engine, private readonly el: HTMLElement, opts: { visible?: boolean } = {}) {
    this.visible = opts.visible ?? true; this.el.style.display = this.visible ? 'block' : 'none';
    engine.events.on('frame', ({ dt }) => {
      if (engine.input.wasPressed('F3')) { this.visible = !this.visible; this.el.style.display = this.visible ? 'block' : 'none'; }
      this.acc += dt; if (this.acc < 0.25 || !this.visible) return; this.acc = 0;
      const s = engine.renderer.stats; const scene = engine.scenes.current; const p = engine.perf;
      p.summarise();
      this.el.textContent = [
        `${engine.fps.toFixed(0)} fps   ${s.drawCalls} draws   ${(s.triangles / 1000).toFixed(1)}k tris`,
        `frame ${p.avgMs.toFixed(1)} ms   p99 ${p.p99Ms.toFixed(1)}   worst ${p.worstMs.toFixed(0)}   hitches ${p.hitches}   long ${p.longTasks}`,
        `cpu: fixed ${p.fixedMs.toFixed(1)}  update ${p.updateMs.toFixed(1)}  jobs ${p.jobsMs.toFixed(1)}  render ${p.renderMs.toFixed(1)} ms`,
        `${scene ? scene.world.count : 0} entities   ${s.geometries} geometries   ${s.textures} textures   ${s.programs} shaders`,
        (() => {                                                                    // the last frame that was much longer than the others, and what was in it (send this line when the game stutters)
          const l = p.log[p.log.length - 1]; if (!l) return 'no hitch yet';
          return `last hitch: ${l.ms.toFixed(0)} ms (frame ${l.frame}): steps ${l.fixed.toFixed(0)}, update ${l.update.toFixed(0)}, jobs ${l.jobs.toFixed(0)}, picture ${l.render.toFixed(0)}, elsewhere ${l.wait.toFixed(0)} ms; new shaders ${l.programs}, geometries ${l.geometries}, textures ${l.textures}`;
        })(),
        ...this.lines.map((f) => f()),
      ].join('\n');
    });
  }
  /** Adds a line that is asked again each time the numbers are shown. */
  line(fn: () => string): void { this.lines.push(fn); }
}
