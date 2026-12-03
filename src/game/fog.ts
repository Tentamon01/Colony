/** Which ground has been discovered, in square cells. Once seen it stays seen. */
export class Fog {
  readonly cell = 2;
  readonly size: number;
  readonly seen: Uint8Array;
  /** Goes up whenever something new is discovered. */
  version = 0;

  constructor(readonly half: number, saved = '') {
    this.size = Math.ceil((half * 2) / this.cell);
    this.seen = new Uint8Array(this.size * this.size);
    if (saved.length === this.seen.length) for (let i = 0; i < saved.length; i++) this.seen[i] = saved[i] === '1' ? 1 : 0;
  }

  centre(i: number): { x: number; z: number } {
    return { x: ((i % this.size) + 0.5) * this.cell - this.half, z: (Math.floor(i / this.size) + 0.5) * this.cell - this.half };
  }

  isSeen(x: number, z: number): boolean {
    const clip = (v: number) => Math.max(0, Math.min(this.size - 1, Math.floor((v + this.half) / this.cell)));
    return this.seen[clip(z) * this.size + clip(x)] === 1;
  }

  reveal(x: number, z: number, radius: number): void {
    const from = (v: number) => Math.max(0, Math.floor((v - radius + this.half) / this.cell));
    const to = (v: number) => Math.min(this.size - 1, Math.floor((v + radius + this.half) / this.cell));
    for (let j = from(z); j <= to(z); j++) for (let i = from(x); i <= to(x); i++) {
      const at = j * this.size + i;
      if (this.seen[at]) continue;
      const c = this.centre(at);
      if (Math.hypot(c.x - x, c.z - z) <= radius) { this.seen[at] = 1; this.version++; }
    }
  }

  encode(): string { return Array.from(this.seen).join(''); }
}
