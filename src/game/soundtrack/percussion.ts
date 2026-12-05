/** Percussion and effects beyond the drum kit, all made from first principles. Each hit is a short mono recording. */
import { RATE, TAU, biquad, decay, dice, fill, noise, peakAt, sweep, white } from './dsp.ts';

type Maker = (seconds: number, seed: number) => Float32Array;
interface Perc { make: Maker; /** How long it rings; swells take their length from the music instead. */ seconds: number; level: number; pan: number; far: number; swell?: boolean }

/** A drum head: a few ringing modes that drop in pitch as they settle, and the slap of the hand or stick. */
const skin = (f: number, fade: number, slap: number, low: number, high: number, slapFade: number, drop = 0.2): Maker => (seconds, seed) => {
  const n = noise(seconds, seed, low, high);
  return fill(seconds, (t, i) => Math.tanh(([[1, 1], [1.59, 0.38], [2.14, 0.2]] as const).reduce((sum, [r, l]) => sum + l * Math.sin(sweep(f * r * (1 + drop), f * r, 0.02, t)) * decay(t, fade / r), 0) + n[i]! * slap * decay(t, slapFade)));
};
/** Struck metal or wood: partials that do not agree with each other. */
const clang = (freqs: readonly number[], fade: number, click = 0.3, beat = 0): Maker => (seconds, seed) => {
  const n = noise(seconds, seed, 2000, 12000);
  return fill(seconds, (t, i) => freqs.reduce((sum, f, k) => sum + (Math.sin(TAU * f * t) + (beat ? Math.sin(TAU * f * (1 + beat) * t) : 0)) * decay(t, fade / (1 + k * 0.25)) / (1 + k * 0.35), 0) * Math.min(1, t / 0.001) * 0.4 + n[i]! * click * decay(t, 0.005));
};
const rattle = (low: number, high: number, fade: number, attack = 0.002): Maker => (seconds, seed) => {
  const n = noise(seconds, seed, low, high);
  return fill(seconds, (t, i) => n[i]! * Math.min(1, t / attack) * decay(t, fade));
};
/** Many small strikes in a row. */
const many = (count: number, over: number, one: Maker, grow = 0): Maker => (seconds, seed) => {
  const out = new Float32Array(Math.ceil(seconds * RATE)), takes = [one(0.12, seed + 1), one(0.12, seed + 2)], r = dice(seed + 3);
  for (let k = 0; k < count; k++) {
    const at = Math.floor(((k + (r() + 1) * 0.12) / count) * over * RATE), loud = (0.75 + 0.25 * r()) * (1 - grow + grow * (k / count));
    const hit = takes[k % 2]!;
    for (let i = 0; i < hit.length && at + i < out.length; i++) out[at + i] = out[at + i]! + hit[i]! * loud;
  }
  return out;
};
/** A filter whose pitch moves while it runs. */
function moving(data: Float32Array, at: (t: number) => number, q: number): Float32Array {
  let low = 0, band = 0;
  return data.map((x, i) => {
    const f = 2 * Math.sin((Math.PI * Math.min(at(i / RATE), RATE / 6)) / RATE);
    low += f * band;
    const high = x - low - band / q;
    band += f * high;
    return band;
  });
}
/** Little metal discs, as on a tambourine. */
const jingles = (low: number, high: number, fade: number, hits: readonly number[]): Maker => (seconds, seed) => {
  const n = noise(seconds, seed, low, high), r = dice(seed + 5);
  const tones = Array.from({ length: 9 }, () => low + ((r() + 1) / 2) * (high - low));
  return fill(seconds, (t, i) => {
    const e = hits.reduce((sum, h) => sum + (t >= h ? decay(t - h, fade) * Math.min(1, (t - h) / 0.002) : 0), 0);
    return (n[i]! * 1.2 + tones.reduce((sum, f) => sum + Math.sin(TAU * f * t), 0) * 0.12) * e;
  });
};
const cymbal = (seconds: number, seed: number) => {
  const n = noise(seconds, seed, 3500, 17000), r = dice(seed + 9);
  const tones = Array.from({ length: 36 }, () => 2500 + ((r() + 1) / 2) * 8500);
  return n.map((v, i) => v * 1.4 + tones.reduce((sum, f) => sum + Math.sin((TAU * f * i) / RATE), 0) * 0.09);
};
const p = (make: Maker, seconds: number, level: number, pan = 0, far = 0.35, swell = false): Perc => ({ make, seconds, level, pan, far, swell });

export const PERCUSSION = {
  // Orchestra and parade ground
  concertBass: p(skin(48, 0.75, 1.6, 40, 500, 0.04), 2, 0.8, 0.1, 0.55),
  orchSnare: p((s, seed) => { const wires = noise(s, seed, 1500, 11000); return fill(s, (t, i) => Math.tanh(Math.sin(sweep(260, 205, 0.012, t)) * decay(t, 0.055) * 0.7 + wires[i]! * (decay(t, 0.085) * 1.5 + decay(t, 0.01)))); }, 0.35, 0.34, -0.2, 0.4),
  snareRoll: p((s, seed) => many(Math.round(s * 26), s - 0.05, (d, k) => { const wires = noise(d, k, 1500, 10000); return fill(d, (t, i) => wires[i]! * decay(t, 0.03)); }, 0.85)(s, seed), 2, 0.4, -0.2, 0.45, true),
  piatti: p((s, seed) => { const c = cymbal(s, seed); return fill(s, (t, i) => c[i]! * (decay(t, 0.55) * 0.7 + decay(t, 0.06) * 0.8) * Math.min(1, t / 0.006)); }, 2.4, 0.34, 0.15, 0.4),
  cymbalSwell: p((s, seed) => { const c = cymbal(s, seed); return fill(s, (t, i) => c[i]! * (t / s) ** 2.4 * (0.85 + 0.15 * Math.sin(TAU * 17 * t)) * Math.min(1, (s - t) / 0.03)); }, 2, 0.34, -0.2, 0.5, true),
  reverseCymbal: p((s, seed) => { const c = cymbal(s, seed); return fill(s, (t, i) => c[i]! * decay(s - t, s * 0.22) * Math.min(1, (s - t) / 0.012)); }, 2, 0.4, 0.2, 0.3, true),
  gong: p((s, seed) => { const n = noise(s, seed, 300, 4000); return fill(s, (t, i) => [71, 113, 151, 197, 263, 331, 419, 523, 661, 809, 977].reduce((sum, f, k) => sum + Math.sin(TAU * f * t + 3 * Math.sin(TAU * (0.7 + k * 0.13) * t)) * Math.min(1, t / (0.004 + k * 0.05)) * decay(t, 2.4 / (1 + k * 0.18)) / (1 + k * 0.25), 0) * 0.35 + n[i]! * decay(t, 0.03)); }, 4, 0.5, -0.1, 0.7),
  triangle: p(clang([4190, 5630, 7410, 9870, 12600], 0.9, 0.2, 0.0015), 2, 0.12, 0.5, 0.5),
  tambourine: p(jingles(5000, 13000, 0.045, [0, 0.014]), 0.3, 0.16, 0.45, 0.3),
  sleighBells: p(jingles(4200, 9500, 0.035, [0, 0.022, 0.048, 0.081]), 0.35, 0.13, -0.45, 0.4),
  windChimes: p((s) => { const r = dice(5151); const bells = Array.from({ length: 26 }, (_, k) => [k * 0.055 + (r() + 1) * 0.01, 6200 - k * 140 + r() * 90] as const); return fill(s, (t) => bells.reduce((sum, [at, f]) => (t >= at ? sum + Math.sin(TAU * f * (t - at)) * decay(t - at, 0.4) : sum), 0) * 0.12); }, 2.6, 0.2, 0.4, 0.65),

  // Wood, spoons, rattles and the soldiers themselves
  woodblock: p(clang([1180, 1790, 2730], 0.035, 0.5), 0.2, 0.2, 0.4),
  woodblockLow: p(clang([690, 1090, 1720], 0.05, 0.4), 0.25, 0.24, -0.4),
  claves: p(clang([2480, 2530], 0.045, 0.3), 0.2, 0.18, 0.55),
  castanets: p((s, seed) => many(2, 0.05, clang([2100, 3300], 0.012, 0.6))(s, seed), 0.2, 0.2, 0.3),
  spoons: p((s, seed) => many(3, 0.075, clang([1650, 2870, 4300, 6100], 0.016, 0.7))(s, seed), 0.22, 0.22, -0.35, 0.3),
  ratchet: p((s, seed) => many(14, 0.28, clang([980, 2230, 3610], 0.006, 1.3))(s, seed), 0.4, 0.24, 0.45, 0.3),
  shout: p((s, seed) => {
    const r = dice(seed), voices = Array.from({ length: 7 }, (_, k) => [115 + k * 11 + r() * 5, (r() + 1) * 0.012] as const);
    const raw = fill(s, (t) => voices.reduce((sum, [f, late]) => (t < late ? sum : sum + 2 * ((f * (t - late) * (1 - (t - late) * 0.35)) % 1) - 1), 0) / 4);
    const mouth = [biquad(raw, 'bandpass', 560, 5), biquad(raw, 'bandpass', 1750, 8), biquad(raw, 'bandpass', 2550, 10)];
    const h = noise(s, seed + 1, 800, 4000);
    return fill(s, (t, i) => (mouth[0]![i]! * 2 + mouth[1]![i]! * 1.4 + mouth[2]![i]! * 0.8) * Math.min(1, Math.max(0, t - 0.035) / 0.025) * decay(t, 0.14) + h[i]! * decay(t, 0.03) * 0.35);
  }, 0.5, 0.36, 0, 0.55),
  cowbell: p(clang([562, 845], 0.12, 0.2), 0.45, 0.17, 0.35),
  agogo: p(clang([930, 1395, 2480], 0.11, 0.2), 0.4, 0.16, -0.5),
  guiro: p((s, seed) => many(18, 0.24, rattle(2200, 6500, 0.007))(s, seed), 0.35, 0.18, -0.4),
  cabasa: p(rattle(6500, 14000, 0.035, 0.006), 0.2, 0.15, 0.5),
  vibraslap: p((s, seed) => { const rows = many(24, 0.7, clang([2600, 3900], 0.006, 0.6))(s, seed); return rows.map((v, i) => v * decay(i / RATE, 0.3)); }, 0.9, 0.2, 0.3),
  sandShaker: p(rattle(3500, 9000, 0.06, 0.035), 0.3, 0.14, -0.5),

  // Hand drums
  bongoHigh: p(skin(390, 0.07, 1.2, 1500, 7000, 0.008, 0.1), 0.25, 0.26, 0.35),
  bongoLow: p(skin(265, 0.1, 1, 1000, 6000, 0.008, 0.1), 0.3, 0.28, 0.15),
  congaHigh: p(skin(228, 0.14, 0.9, 900, 5000, 0.01, 0.08), 0.45, 0.3, -0.3),
  congaLow: p(skin(170, 0.19, 0.8, 700, 4000, 0.012, 0.08), 0.55, 0.32, -0.15),
  djembeBass: p(skin(76, 0.22, 0.8, 200, 1500, 0.015, 0.3), 0.7, 0.46, 0),
  djembeTone: p(skin(285, 0.1, 1.3, 800, 5000, 0.012, 0.1), 0.35, 0.3, 0.25),
  djembeSlap: p(skin(430, 0.045, 2.4, 1800, 9000, 0.018, 0.1), 0.25, 0.3, 0.25),
  darbukaDum: p(skin(98, 0.2, 0.7, 300, 2500, 0.012, 0.25), 0.6, 0.42, -0.2),
  darbukaTek: p(skin(780, 0.028, 2, 3000, 10000, 0.014, 0.05), 0.18, 0.25, -0.2),
  frameDum: p(skin(88, 0.3, 0.6, 200, 1800, 0.03, 0.15), 0.9, 0.44, 0.2),
  frameTak: p(skin(310, 0.06, 1.8, 1200, 8000, 0.02, 0.05), 0.3, 0.24, 0.2),
  riq: p(jingles(6000, 14000, 0.06, [0, 0.02, 0.043]), 0.35, 0.15, 0.4),
  fingerCymbals: p(clang([2740, 5420, 8130, 10900], 0.45, 0.2, 0.004), 1.4, 0.12, -0.35, 0.5),
  tablaNa: p(clang([320, 641, 962, 1284], 0.11, 0.9), 0.4, 0.26, 0.3),
  tablaGe: p((s) => fill(s, (t) => Math.sin(TAU * (74 * t + 14 * t * t)) * decay(t, 0.24) * Math.min(1, t / 0.004)), 0.8, 0.4, -0.3),
  udu: p((s, seed) => { const n = noise(s, seed, 500, 2000); return fill(s, (t, i) => Math.sin(sweep(92, 165, 0.09, t)) * decay(t, 0.2) + n[i]! * decay(t, 0.012)); }, 0.6, 0.34, 0.15),
  cajon: p(skin(105, 0.09, 2.2, 1500, 7000, 0.03, 0.15), 0.35, 0.38, -0.1),
  daiko: p(skin(52, 0.55, 2, 60, 900, 0.05, 0.5), 1.6, 0.85, 0, 0.6),

  // Works and machines
  anvilBig: p(clang([523, 1247, 1969, 2893, 4157, 5483], 0.3, 0.9, 0.002), 1.2, 0.2, 0.25, 0.45),
  metalPipe: p(clang([331, 913, 1789, 2957, 4409], 0.22, 0.5, 0.004), 0.9, 0.2, -0.4, 0.45),
  chains: p((s, seed) => many(30, 0.5, clang([2200, 3700, 5900, 8300], 0.02, 0.8))(s, seed), 0.7, 0.17, 0.5, 0.4),
  steam: p((s, seed) => { const n = noise(s, seed, 1800, 9000); return fill(s, (t, i) => n[i]! * Math.min(1, t / 0.02) * decay(t, 0.22)); }, 1, 0.14, -0.5, 0.35),

  // Weight and air
  impact: p((s, seed) => { const n = noise(s, seed, 30, 700); return fill(s, (t, i) => Math.tanh(1.8 * (Math.sin(sweep(105, 31, 0.12, t)) * decay(t, 0.8) + n[i]! * decay(t, 0.12) * 2.5))); }, 2.6, 0.65, 0, 0.5),
  subDrop: p((s) => fill(s, (t) => Math.sin(sweep(130, 28, 0.35, t)) * decay(t, 0.9) * Math.min(1, t / 0.006)), 2, 0.5, 0, 0.1),
  riser: p((s, seed) => { const n = white(s, seed), m = moving(n, (t) => 250 * 30 ** (t / s), 3.5); return fill(s, (t, i) => m[i]! * (t / s) ** 1.8 * Math.min(1, (s - t) / 0.02)); }, 2, 0.3, 0, 0.4, true),
  downer: p((s, seed) => { const n = white(s, seed), m = moving(n, (t) => 6000 * (1 / 30) ** (t / s), 3.5); return fill(s, (t, i) => m[i]! * (1 - t / s) ** 1.5 * Math.min(1, t / 0.02)); }, 2, 0.24, 0, 0.45, true),
  braam: p((s) => { const raw = fill(s, (t) => [41.2, 41.5, 61.9, 82.2, 82.9].reduce((sum, f) => sum + 2 * ((f * t) % 1) - 1, 0) / 3); const low = moving(raw, (t) => 120 + 900 * Math.min(1, t / 0.12) * decay(t, 1.2), 1.6); return fill(s, (t, i) => Math.tanh(low[i]! * 2.4) * Math.min(1, t / 0.05) * Math.min(1, (s - t) / 0.4)); }, 2.4, 0.36, 0, 0.55),
  radarPing: p((s) => fill(s, (t) => [0, 0.32, 0.64].reduce((sum, at, k) => (t >= at ? sum + Math.sin(TAU * 1480 * (t - at)) * decay(t - at, 0.11) * 0.45 ** k : sum), 0) * 0.8), 1.4, 0.15, 0.5, 0.6),
  dataBlips: p((s, seed) => { const r = dice(seed); const blips = Array.from({ length: 9 }, (_, k) => [k * 0.035, 900 + (r() + 1) * 1500] as const); return fill(s, (t) => blips.reduce((sum, [at, f]) => (t >= at && t < at + 0.024 ? sum + Math.sin(TAU * f * t) * Math.sin((Math.PI * (t - at)) / 0.024) : sum), 0)); }, 0.45, 0.13, -0.55, 0.35),
  staticBurst: p((s, seed) => { const n = noise(s, seed, 1200, 5000), r = dice(seed + 2); let on = 1; return fill(s, (t, i) => { if (i % 200 === 0) on = r() > 0.1 ? 1 : 0.1; return n[i]! * on * Math.sin(Math.PI * Math.min(1, t / s)); }); }, 0.6, 0.12, 0.45, 0.2),
  windGust: p((s, seed) => { const m = moving(white(s, seed), (t) => 450 + 350 * Math.sin((Math.PI * t) / s), 2.5); return fill(s, (t, i) => m[i]! * Math.sin((Math.PI * t) / s) ** 2); }, 4, 0.18, -0.4, 0.55, true),
  thunder: p((s, seed) => { const n = noise(s, seed, 30, 350), r = dice(seed + 4); const bumps = Array.from({ length: 6 }, (_, k) => [k * 0.3 + (r() + 1) * 0.1, 0.4 + (r() + 1) * 0.3] as const); return fill(s, (t, i) => n[i]! * bumps.reduce((sum, [at, l]) => (t >= at ? sum + l * decay(t - at, 0.35) * Math.min(1, (t - at) / 0.04) : sum), 0)); }, 3.5, 0.45, 0, 0.6),
} satisfies Record<string, Perc>;

export type PercName = keyof typeof PERCUSSION;

const cache = new Map<string, AudioBuffer>();
export const forgetHits = () => cache.clear();

/** One context's percussionists. Two takes of everything, so a repeat is never quite the same. */
export function section(c: OfflineAudioContext, out: AudioNode, room: AudioNode) {
  let turn = 0;
  const seats = new Map<PercName, AudioNode>();
  return {
    hit(name: PercName, at: number, level: number, seconds?: number): void {
      const spec: Perc = PERCUSSION[name];
      const long = spec.swell && seconds ? Math.max(0.4, Math.round(seconds * 20) / 20) : spec.seconds;
      const take = turn++ % 2, key = `${name}:${long}:${take}`;
      let b = cache.get(key);
      if (!b) {
        const made = peakAt([spec.make(long, 400 + take * 31 + name.length * 7)], 0.9)[0]!;
        // A fade at the very end, so nothing is cut off with a click.
        const fade = Math.min(made.length, Math.floor(RATE * 0.02));
        for (let i = 0; i < fade; i++) made[made.length - 1 - i] = made[made.length - 1 - i]! * (i / fade);
        // And a hair of attack at the start.
        for (let i = 0; i < 24; i++) made[i] = made[i]! * (i / 24);
        b = new AudioBuffer({ length: made.length, sampleRate: RATE });
        b.getChannelData(0).set(made);
        cache.set(key, b);
      }
      let seat = seats.get(name);
      if (!seat) {
        const pan = new StereoPannerNode(c, { pan: spec.pan });
        pan.connect(out);
        pan.connect(new GainNode(c, { gain: spec.far * 0.7 })).connect(room);
        seats.set(name, (seat = pan));
      }
      const source = new AudioBufferSourceNode(c, { buffer: b });
      source.connect(new GainNode(c, { gain: level * spec.level })).connect(seat);
      source.start(at);
    },
  };
}
