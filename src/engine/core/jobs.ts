/**
 * Work that can be cut into pieces and done a little at a time between frames: building a map, making the far land, sending textures to the
 * graphics card. A job is a generator; each `yield` is a place where it may stop and let the frame go on. Every frame the queue runs jobs
 * (round-robin) until the time given to it is used up, so a big piece of work never stretches one frame into a stutter.
 *
 * ```ts
 * await engine.jobs.run(function* () {
 *   for (const chunk of chunks) { buildChunk(chunk); yield; }      // (one chunk, then let the frame breathe)
 * });
 * ```
 */
interface Job { it: Generator<void, void, void>; done: () => void; fail: (e: unknown) => void; }

export class JobQueue {
  private readonly jobs: Job[] = [];
  /** Milliseconds of every frame that jobs may use. Raised while a loading screen covers the game. */
  budget = 3;

  get pending(): number { return this.jobs.length; }

  /** Starts a job; the promise is done when it has run to its end. */
  run(job: () => Generator<void, void, void>): Promise<void> {
    return new Promise<void>((done, fail) => { this.jobs.push({ it: job(), done, fail }); });
  }

  /** Called by the engine once a frame. Always runs at least one step (so a job cannot starve), then stops at the budget. */
  tick(): void {
    if (!this.jobs.length) return;
    const start = performance.now();
    do {
      const j = this.jobs[0]!;
      try {
        const r = j.it.next();
        if (r.done) { this.jobs.shift(); j.done(); } else if (this.jobs.length > 1) this.jobs.push(this.jobs.shift()!);
      } catch (e) { this.jobs.shift(); j.fail(e); }
    } while (this.jobs.length && performance.now() - start < this.budget);
  }
}
