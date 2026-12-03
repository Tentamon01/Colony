import { clamp } from '../math/math';

/**
 * Audio: one Web Audio context with three buses (master, music, effects). Effects are decoded buffers played once; music is streamed from a
 * file and crossfaded. Browsers only let sound start after the player has clicked or pressed a key: the music waits for that.
 */
export type Bus = 'master' | 'music' | 'sfx';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private gains: Record<Bus, GainNode> | null = null;
  private readonly volumes: Record<Bus, number> = { master: 0.8, music: 0.5, sfx: 0.8 };
  private current: { el: HTMLAudioElement; gain: GainNode; url: string } | null = null;
  private wanted: { url: string; fade: number } | null = null;
  private muted = false;
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();

  /** Starts the context after a click or a key (called by the engine once). */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const master = ctx.createGain(), music = ctx.createGain(), sfx = ctx.createGain();
      music.connect(master); sfx.connect(master); master.connect(ctx.destination);
      this.ctx = ctx; this.gains = { master, music, sfx };
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.wanted) { const w = this.wanted; this.wanted = null; this.playMusic(w.url, w.fade); }
  }

  get running(): boolean { return !!this.ctx && this.ctx.state === 'running'; }

  setVolume(bus: Bus, v: number): void { this.volumes[bus] = clamp(v, 0, 1); this.applyVolumes(); }
  getVolume(bus: Bus): number { return this.volumes[bus]; }
  mute(on: boolean): void { this.muted = on; this.applyVolumes(); }

  private applyVolumes(): void {
    if (!this.gains || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.gains.master.gain.setTargetAtTime(this.muted ? 0 : this.volumes.master, t, 0.05);
    this.gains.music.gain.setTargetAtTime(this.volumes.music, t, 0.05);
    this.gains.sfx.gain.setTargetAtTime(this.volumes.sfx, t, 0.05);
  }

  /** Loads and decodes a sound (once). */
  buffer(url: string): Promise<AudioBuffer> {
    let p = this.buffers.get(url);
    if (!p) {
      p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.arrayBuffer(); }).then((b) => {
        if (!this.ctx) throw new Error('The sound is not started yet');
        return this.ctx.decodeAudioData(b);
      });
      this.buffers.set(url, p);
      p.catch(() => this.buffers.delete(url));
    }
    return p;
  }

  /** Plays an effect: the sound is fetched the first time. */
  async play(url: string, o: { volume?: number; pitch?: number; pan?: number } = {}): Promise<void> {
    if (!this.ctx || !this.gains || !this.running) return;
    const buf = await this.buffer(url);
    const ctx = this.ctx;
    const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = o.pitch ?? 1;
    const g = ctx.createGain(); g.gain.value = o.volume ?? 1;
    let node: AudioNode = g;
    if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); node = p; }
    src.connect(g); node.connect(this.gains.sfx); src.start();
  }

  /** Music: the piece is streamed and crossfaded with the one before. */
  playMusic(url: string | null, fade = 2): void {
    if (!this.ctx || !this.gains || !this.running) { this.wanted = url ? { url, fade } : null; return; }
    if (this.current && this.current.url === url) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (this.current) {
      const old = this.current; old.gain.gain.cancelScheduledValues(t); old.gain.gain.setTargetAtTime(0, t, fade / 4);
      setTimeout(() => { old.el.pause(); old.el.src = ''; old.gain.disconnect(); }, fade * 1000 + 300);
      this.current = null;
    }
    if (!url) return;
    const el = new Audio(url); el.loop = true; el.crossOrigin = 'anonymous';
    const src = ctx.createMediaElementSource(el); const gain = ctx.createGain(); gain.gain.value = 0;
    src.connect(gain); gain.connect(this.gains.music);
    gain.gain.setTargetAtTime(1, t, fade / 4);
    void el.play().catch(() => { /* the browser said no: the next click starts it */ this.wanted = { url, fade }; });
    this.current = { el, gain, url };
  }
}
