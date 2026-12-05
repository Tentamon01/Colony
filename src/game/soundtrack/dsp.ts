/** The small signal maths the richer sound is made from. */
export const RATE = 44100;
export const TAU = Math.PI * 2;

/** Seeded, so a piece comes out the same every time. */
export function dice(seed: number): () => number {
  return () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
}
export const fill = (seconds: number, each: (t: number, i: number) => number) => Float32Array.from({ length: Math.ceil(seconds * RATE) }, (_, i) => each(i / RATE, i));
export const decay = (t: number, time: number) => Math.exp(-t / time);
export const white = (seconds: number, seed: number) => { const noise = dice(seed); return fill(seconds, () => noise()); };

/** A biquad run over samples, for making sounds and impulse responses. */
export function biquad(data: Float32Array, kind: 'lowpass' | 'highpass' | 'bandpass' | 'peaking', f: number, q = 0.707, db = 0): Float32Array {
  const w = (TAU * Math.min(f, RATE * 0.45)) / RATE, alpha = Math.sin(w) / (2 * q), cos = Math.cos(w), amp = 10 ** (db / 40);
  const [b0, b1, b2, a0, a1, a2] = kind === 'lowpass' ? [(1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alpha, -2 * cos, 1 - alpha]
    : kind === 'highpass' ? [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2, 1 + alpha, -2 * cos, 1 - alpha]
      : kind === 'bandpass' ? [alpha, 0, -alpha, 1 + alpha, -2 * cos, 1 - alpha]
        : [1 + alpha * amp, -2 * cos, 1 - alpha * amp, 1 + alpha / amp, -2 * cos, 1 - alpha / amp];
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return data.map((x) => {
    const y = (b0! * x + b1! * x1 + b2! * x2 - a1! * y1 - a2! * y2) / a0!;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  });
}
export const noise = (seconds: number, seed: number, low: number, high: number) => biquad(biquad(white(seconds, seed), 'highpass', low), 'lowpass', high);
/** The phase of a pitch sliding from one frequency to another. */
export const sweep = (from: number, to: number, time: number, t: number) => TAU * (to * t + (from - to) * time * (1 - Math.exp(-t / time)));
export const peakAt = (channels: Float32Array[], peak: number): Float32Array[] => {
  let most = 0;
  for (const d of channels) for (const v of d) most = Math.max(most, Math.abs(v));
  return channels.map((d) => d.map((v) => (v * peak) / (most || 1)));
};
