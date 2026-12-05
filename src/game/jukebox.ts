/**
 * Plays the exported soundtrack (see soundtrack/export.ts). A song is decoded whole, so a loop runs round with no gap.
 */
import { songList } from './soundtrack/index.ts';
import type { Faction, SongInfo } from './soundtrack/index.ts';

/** Seconds a song takes to die away before the next one in the shuffle. */
const FADE = 4;

interface Playing { n: number; source: AudioBufferSourceNode; gain: GainNode; started: number; looping: boolean }

export class Jukebox {
  readonly songs: SongInfo[];
  private readonly queue: number[];
  private readonly missing = new Set<number>();
  private turn = 0;
  private loading = false;
  private on: Playing | null = null;

  /** The shuffle holds the faction's base songs, or its battle songs. */
  constructor(faction: Faction, battle: boolean) {
    this.songs = songList(faction);
    this.queue = this.songs.filter((s) => s.battle === battle).map((s) => ({ n: s.n, r: Math.random() })).sort((a, b) => a.r - b.r).map((q) => q.n);
  }

  /** `choice` is 'auto', 'off' or the number of one song to keep looping. Call it often. */
  update(ctx: AudioContext, out: AudioNode, choice: string): void {
    if (choice === 'off') { this.stop(ctx); return; }
    const picked = Number.parseInt(choice, 10);
    const loop = picked >= 0 && picked < this.songs.length;
    const n = loop ? picked : this.upNext();
    if (this.on?.n === n) {
      if (this.on.looping !== loop) this.setLoop(ctx, loop);
      return;
    }
    if (this.loading) return;
    if (n < 0 || this.missing.has(n)) { this.stop(ctx); return; }
    this.loading = true;
    void this.load(ctx, n).then((buffer) => {
      this.loading = false;
      if (buffer) this.play(ctx, out, n, buffer, loop); else this.missing.add(n);
    });
  }

  /** The song whose turn it is, passing over any that are not there. */
  private upNext(): number {
    for (let k = 0; k < this.queue.length; k++) {
      const n = this.queue[(this.turn + k) % this.queue.length]!;
      if (!this.missing.has(n)) return n;
    }
    return -1;
  }

  private async load(ctx: AudioContext, n: number): Promise<AudioBuffer | null> {
    try {
      const reply = await fetch(this.songs[n]!.file.split('/').map(encodeURIComponent).join('/'));
      return reply.ok ? await ctx.decodeAudioData(await reply.arrayBuffer()) : null;
    } catch { return null; }
  }

  private play(ctx: AudioContext, out: AudioNode, n: number, buffer: AudioBuffer, loop: boolean): void {
    this.stop(ctx);
    const gain = new GainNode(ctx), source = new AudioBufferSourceNode(ctx, { buffer });
    source.connect(gain).connect(out);
    source.onended = () => { if (this.on?.source === source) { this.on = null; this.turn++; } };
    source.start();
    this.on = { n, source, gain, started: ctx.currentTime, looping: loop };
    this.setLoop(ctx, loop);
  }

  /** Round for ever, or to the end and fading there. */
  private setLoop(ctx: AudioContext, loop: boolean): void {
    const on = this.on!, t = ctx.currentTime, volume = on.gain.gain;
    on.looping = loop;
    on.source.loop = loop;
    volume.cancelScheduledValues(t);
    volume.setValueAtTime(1, t);
    if (loop) return;
    const length = on.source.buffer!.duration, end = t + length - ((t - on.started) % length);
    volume.setValueAtTime(1, Math.max(t, end - FADE));
    volume.linearRampToValueAtTime(0, end);
  }

  private stop(ctx: AudioContext): void {
    const on = this.on;
    if (!on) return;
    this.on = null;
    const t = ctx.currentTime, volume = on.gain.gain, now = volume.value;
    volume.cancelScheduledValues(t);
    volume.setValueAtTime(now, t);
    volume.linearRampToValueAtTime(0, t + 0.4);
    on.source.stop(t + 0.45);
  }
}
