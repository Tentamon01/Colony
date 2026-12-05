/**
 * A test of a richer studio sound, for samples only: the game and the exported soundtrack use studio.ts.
 * On top of the song as written, an orchestra (orchestra.ts) plays further parts on the instruments of instruments.ts
 * and percussion.ts. What differs besides: drums that never hit the same way twice, four guitarists through modelled speaker cabinets, sections
 * of many players for strings, brass and choir, fuller pianos and bells, a hall and a small room that lose their highs
 * as they die, chorus, and a mastering stage with parallel compression and a look-ahead limiter.
 */
import { RATE, TAU, biquad, decay, dice, fill, noise, peakAt, sweep, white } from './dsp.ts';
import { band, calibrate, forget } from './instruments.ts';
import type { InstrumentName } from './instruments.ts';
import { energy, orchestrate, players } from './orchestra.ts';
import type { Plan } from './orchestra.ts';
import { forgetHits, section as percussionists } from './percussion.ts';
import { notes } from './score.ts';
import type { Line, Note, Score, Section } from './score.ts';

/** How far under the song's own band the orchestra sits, in decibels: in quiet, steady and full sections. */
const UNDER = [-4, -7, -6] as const;
/** The song as written, or what the orchestra adds. They are rendered apart so one can be balanced against the other. */
export type Only = 'song' | 'orchestra';
const trims = new Map<InstrumentName, number>();

/** One take of every drum. Four are made, each a little different, and played in turn. */
function kit(take: number) {
  const s = 1000 * (take + 1), p = 1 + (take - 1.5) * 0.007;
  const mono = (data: Float32Array, peak: number) => peakAt([data], peak);
  const wide = (make: (side: number) => Float32Array, peak: number) => peakAt([make(0), make(1)], peak);
  const layered = (seconds: number, band: Float32Array, each: (t: number, n: number) => number) => fill(seconds, (t, i) => each(t, band[i]!));

  const click = noise(0.5, s + 1, 2000, 6000), wires = noise(0.5, s + 2, 1400, 13000), crack = noise(0.5, s + 3, 3000, 12000);
  const squares = (t: number) => [2051, 3043, 3696, 5227, 5400, 8000].reduce((n, f) => n + Math.sign(Math.sin(TAU * f * p * t)), 0) / 6;
  const metal = biquad(biquad(fill(0.5, squares), 'highpass', 7000), 'highpass', 6000);
  const hiss = (side: number) => noise(2.8, s + 10 + side, 6500, 19000);
  const shimmer = (seconds: number, count: number, low: number, high: number, seed: number) => {
    const r = dice(seed);
    const tones = Array.from({ length: count }, () => [low + ((r() + 1) / 2) * (high - low), (r() + 1) * Math.PI] as const);
    return fill(seconds, (t) => tones.reduce((n, [f, at]) => n + Math.sin(TAU * f * p * t + at), 0) / Math.sqrt(count));
  };

  return {
    kick: mono(layered(0.5, click, (t, n) => Math.tanh(1.7 * (Math.sin(sweep(170 * p, 45 * p, 0.03, t)) * decay(t, 0.2) + 0.35 * Math.sin(sweep(130 * p, 85 * p, 0.02, t)) * decay(t, 0.06) + n * decay(t, 0.004) * 1.6))), 0.98),
    snare: mono(fill(0.5, (t, i) => Math.tanh(1.5 * (Math.sin(sweep(235 * p, 186 * p, 0.015, t)) * decay(t, 0.075) * 0.75 + Math.sin(TAU * 332 * p * t) * decay(t, 0.045) * 0.35 + wires[i]! * (decay(t, 0.12) * 1.7 + decay(t, 0.03)) + crack[i]! * decay(t, 0.007) * 1.6))), 0.95),
    hat: wide((side) => { const h = hiss(side); return fill(0.12, (t, i) => (h[i]! * 1.4 + metal[i]! * 0.8) * decay(t, 0.02)); }, 0.7),
    open: wide((side) => { const h = hiss(side); return fill(0.5, (t, i) => (h[i]! * 1.2 + metal[i]! * 0.8) * decay(t, 0.13)); }, 0.7),
    crash: wide((side) => { const h = hiss(side), m = shimmer(2.8, 40, 2500, 11000, s + 20 + side); return fill(2.8, (t, i) => (h[i]! * 1.6 + m[i]! * 0.7) * (decay(t, 0.9) * 0.8 + decay(t, 0.08) * 0.6) * Math.min(1, t / 0.004)); }, 0.85),
    ride: wide((side) => { const h = hiss(side), m = shimmer(1.4, 12, 2800, 7000, s + 30 + side); return fill(1.4, (t, i) => m[i]! * 0.5 * decay(t, 0.34) + h[i]! * (decay(t, 0.012) + 0.15 * decay(t, 0.25))); }, 0.7),
    roll: mono(layered(0.14, noise(0.14, s + 4, 900, 7000), (t, n) => n * decay(t, 0.032)), 0.8),
    boot: mono((() => { const thud = noise(0.35, s + 5, 60, 500), grit = noise(0.35, s + 6, 800, 4200); return fill(0.35, (t, i) => Math.tanh(thud[i]! * decay(t, 0.07) * 8 + grit[i]! * (decay(t, 0.025) + decay(Math.abs(t - 0.02), 0.01)) * 1.4)); })(), 0.95),
    low: mono(layered(0.4, noise(0.4, s + 7, 800, 2600), (t, n) => Math.sin(sweep(172 * p, 118 * p, 0.04, t)) * decay(t, 0.13) + 0.25 * Math.sin(sweep(300 * p, 232 * p, 0.03, t)) * decay(t, 0.05) + n * decay(t, 0.01) * 1.2), 0.9),
    high: mono(layered(0.3, noise(0.3, s + 8, 2000, 7000), (t, n) => Math.sin(sweep(385 * p, 300 * p, 0.02, t)) * decay(t, 0.07) * 0.8 + 0.2 * Math.sin(TAU * 710 * p * t) * decay(t, 0.025) + n * decay(t, 0.008) * 1.5), 0.8),
    taiko: wide((side) => { const skin = noise(1.5, s + 40 + side, 80, 900); return fill(1.5, (t, i) => Math.tanh(1.7 * (Math.sin(sweep(126 * p, 56 * p, 0.06, t)) * decay(t, 0.4) + 0.4 * Math.sin(sweep(215 * p, 94 * p, 0.045, t)) * decay(t, 0.16) + skin[i]! * decay(t, 0.05) * 4))); }, 0.98),
    clap: wide((side) => { const n = noise(0.4, s + 50 + side, 900, 9000); return fill(0.4, (t, i) => n[i]! * (decay(t, 0.006) + decay(Math.abs(t - 0.012 - side * 0.0015), 0.005) + decay(Math.abs(t - 0.025), 0.004) + (t > 0.03 ? decay(t - 0.03, 0.09) : 0))); }, 0.9),
    rim: mono(layered(0.12, noise(0.12, s + 9, 2500, 12000), (t, n) => (Math.sin(TAU * 1720 * p * t) * 0.7 + 0.3 * Math.sin(TAU * 820 * p * t) + n * 1.2) * decay(t, 0.012)), 0.9),
    tom: mono(layered(0.7, noise(0.7, s + 60, 1500, 8000), (t, n) => Math.tanh(1.5 * (Math.sin(sweep(212 * p, 122 * p, 0.05, t)) * decay(t, 0.2) + 0.3 * Math.sin(sweep(340 * p, 196 * p, 0.05, t)) * decay(t, 0.1) + n * decay(t, 0.008)))), 0.95),
    anvil: wide((side) => { const n = noise(1, s + 70 + side, 2500, 12000); return fill(1, (t, i) => [812, 1377, 2213, 3119, 4690, 6130].reduce((sum, f, k) => sum + Math.sin(TAU * f * p * (1 + side * 0.002) * t) / (k + 1), 0) * 0.55 * decay(t, 0.19) + n[i]! * decay(t, 0.008)); }, 1),
    shaker: wide((side) => { const n = noise(0.16, s + 80 + side, 5000, 12000); return fill(0.16, (t, i) => n[i]! * Math.min(1, t / 0.012) * decay(t, 0.038)); }, 0.7),
    k808: mono(fill(0.9, (t) => Math.tanh(1.6 * Math.sin(sweep(140 * p, 43, 0.045, t)) * decay(t, 0.34))), 0.95),
    brush: wide((side) => { const n = noise(0.32, s + 90 + side, 1200, 7000); return fill(0.32, (t, i) => n[i]! * Math.min(1, t / 0.02) * decay(t, 0.095)); }, 0.7),
    glitch: mono(fill(0.07, (t) => Math.sign(Math.sin(TAU * 2600 * p * t * (1 - t * 6))) * (Math.floor(t * 300) % 2 ? 0.2 : 0.6) * decay(t, 0.018)), 0.6),
  };
}
type Kit = ReturnType<typeof kit>;
/** Cymbals and the like stay out of the small room, which would only make them hiss. */
const DRY = new Set<keyof Kit>(['hat', 'open', 'crash', 'ride', 'glitch', 'k808']);

/** A room's impulse response: a few first reflections, then a tail that loses its highs soonest. */
export function space(seconds: number, seed: number, low: number, mid: number, high: number, before: number, reflections: number): AudioBuffer {
  const out = new AudioBuffer({ numberOfChannels: 2, length: Math.ceil(seconds * RATE), sampleRate: RATE });
  for (let side = 0; side < 2; side++) {
    const bottom = biquad(white(seconds, seed + side), 'lowpass', 500);
    const middle = noise(seconds, seed + 10 + side, 500, 3000), top = noise(seconds, seed + 20 + side, 3000, 16000);
    const data = fill(seconds, (t, i) => (t < before ? 0 : Math.min(1, (t - before) / 0.025) * (bottom[i]! * decay(t, low) + middle[i]! * decay(t, mid) + top[i]! * decay(t, high) * 0.7)));
    const r = dice(seed + 30 + side);
    for (let k = 0; k < reflections; k++) {
      const t = 0.004 + ((r() + 1) / 2) * before * 2.4;
      data[Math.floor(t * RATE)]! += r() * 5 * decay(t, 0.06);
    }
    out.copyToChannel(data, side);
  }
  return out;
}

/** A guitar speaker cabinet: its bumps and dips, and the first knocks inside the box. */
function cabinet(): AudioBuffer {
  let ir: Float32Array = new Float32Array(2048);
  ir[0] = 1; ir[14] = -0.35; ir[31] = 0.22; ir[58] = -0.14; ir[97] = 0.09;
  for (const [kind, f, q, db] of [['highpass', 80, 0.9, 0], ['peaking', 120, 1.2, 4], ['peaking', 420, 1, -5], ['peaking', 1900, 1.2, 4], ['peaking', 3300, 3, -5], ['peaking', 4300, 2, 3], ['lowpass', 5000, 0.9, 0], ['lowpass', 5600, 0.7, 0]] as const) ir = biquad(ir, kind, f, q, db);
  const out = new AudioBuffer({ length: ir.length, sampleRate: RATE });
  out.getChannelData(0).set(ir);
  return out;
}

/** A struck string pair of a piano: stretched partials, each dying in two stages. */
function piano(freq: number): Float32Array {
  const knock = noise(3.2, 23, 150, 2500);
  return fill(3.2, (t, i) => {
    let v = 0;
    for (let n = 1; n <= 12; n++) {
      const f = freq * n * Math.sqrt(1 + 0.0004 * n * n);
      if (f > 14000) break;
      const fade = 2.4 / (1 + 0.45 * (n - 1));
      v += (Math.sin(TAU * f * t) + Math.sin(TAU * f * 1.0011 * t)) * 0.5 * n ** -1.2 * (0.7 * decay(t, fade * 0.25) + 0.3 * decay(t, fade));
    }
    return v * Math.min(1, t / 0.0015) * 0.55 + knock[i]! * decay(t, 0.008) * 0.45;
  });
}
const BELL = [[1, 1, 1.4], [2, 0.5, 1], [2.76, 0.45, 0.75], [5.4, 0.24, 0.38], [8.9, 0.1, 0.18]] as const;
const MALLET = [[1, 1, 0.36], [3.93, 0.3, 0.08], [9.2, 0.1, 0.03]] as const;
/** Bars and bells: every partial with a twin a hair away, so it beats as it rings. */
function struck(freq: number, seconds: number, partials: readonly (readonly [number, number, number])[]): Float32Array {
  const knock = noise(seconds, 29, 800, 6000);
  return fill(seconds, (t, i) => partials.reduce((n, [times, level, fade]) => (freq * times < 15000 ? n + level * (Math.sin(TAU * freq * times * t) + 0.5 * Math.sin(TAU * freq * times * 1.0028 * t)) * decay(t, fade) : n), 0) * Math.min(1, t / 0.002) * 0.36 + knock[i]! * 0.25 * decay(t, 0.004));
}

/** A plucked string (Karplus–Strong), read back at the exact pitch. */
function string(freq: number, seconds: number, damp: number, bright: number, seed: number): Float32Array {
  // The averaging loop comes round every n - 1/2 samples; reading at this rate puts it exactly in tune.
  const r = dice(seed), n = Math.max(3, Math.round(RATE / freq + 0.5));
  const rate = (freq * (n - 0.5)) / RATE;
  let soft = 0;
  const line = Float32Array.from({ length: n }, () => (soft += bright * (r() - soft)));
  const mean = line.reduce((a, b) => a + b, 0) / n;
  for (let i = 0; i < n; i++) line[i] = line[i]! - mean;
  const raw = new Float32Array(Math.ceil(seconds * RATE * rate) + 2);
  for (let i = 0, at = 0; i < raw.length; i++, at = (at + 1) % n) {
    raw[i] = line[at]!;
    line[at] = (line[at]! + line[(at + 1) % n]!) * 0.5 * damp;
  }
  return fill(seconds, (_, i) => {
    const x = i * rate, k = Math.floor(x);
    return raw[k]! + (raw[k + 1]! - raw[k]!) * (x - k);
  });
}

const cache = new Map<string, AudioBuffer>();
const buffer = (key: string, make: () => Float32Array | Float32Array[]) => {
  let b = cache.get(key);
  if (!b) {
    const made = make(), channels = Array.isArray(made) ? made : [made];
    b = new AudioBuffer({ numberOfChannels: channels.length, length: channels[0]!.length, sampleRate: RATE });
    channels.forEach((d, ch) => b!.getChannelData(ch).set(d));
    cache.set(key, b);
  }
  return b;
};
let kits: Kit[];
let hall: AudioBuffer, small: AudioBuffer, speaker: AudioBuffer;
function prepare(): void {
  if (kits) return;
  kits = [0, 1, 2, 3].map(kit);
  hall = space(3.2, 31, 0.62, 0.5, 0.26, 0.028, 14);
  small = space(0.6, 131, 0.07, 0.09, 0.06, 0.006, 18);
  speaker = cabinet();
}

const TAIL = 6;

async function chunk(score: Score, section: Section, plan: Plan, fromBar: number, bars: number, first: number, only: Only): Promise<AudioBuffer> {
  const beat = 60 / score.tempo / 4, meter = score.meter;
  const c = new OfflineAudioContext(2, Math.ceil((bars * meter * beat + TAIL) * RATE), RATE);
  const hz = (n: number) => 41.2 * 2 ** ((n + score.key) / 12);
  const gain = (value: number, to: AudioNode) => { const g = new GainNode(c, { gain: value }); g.connect(to); return g; };
  const pan = (value: number, to: AudioNode) => { const p = new StereoPannerNode(c, { pan: value }); p.connect(to); return p; };
  const filter = (type: BiquadFilterType, frequency: number, to: AudioNode, q = 0.7, db = 0) => { const f = new BiquadFilterNode(c, { type, frequency, Q: q, gain: db }); f.connect(to); return f; };
  const shaper = (curve: (x: number) => number, to: AudioNode) => { const w = new WaveShaperNode(c, { curve: Float32Array.from({ length: 2048 }, (_, i) => curve(i / 1023.5 - 1)), oversample: '4x' }); w.connect(to); return w; };
  const send = (from: AudioNode, to: AudioNode, amount: number) => from.connect(gain(amount, to));

  const master = gain(1, gain(section.level ?? 1, c.destination));
  const room = new ConvolverNode(c, { buffer: hall });
  room.connect(gain(0.95, master));
  const booth = new ConvolverNode(c, { buffer: small });
  booth.connect(gain(0.7, master));
  // Echoes bouncing from side to side, each darker than the one before.
  const echo = new GainNode(c);
  for (let bounce = 0, from: AudioNode = echo; bounce < 6; bounce++) {
    const delay = new DelayNode(c, { delayTime: beat * 3 }), dull = new BiquadFilterNode(c, { type: 'lowpass', frequency: 7000 });
    if (bounce && bounce % 2 === 0) { const fade = new GainNode(c, { gain: 0.3 }); from.connect(fade); from = fade; }
    from.connect(dull).connect(delay);
    delay.connect(pan(bounce % 2 ? 0.75 : -0.75, master));
    from = delay;
  }

  const drumBus = gain(0.85, master);
  const ducked = gain(1, master);
  const synths = gain(1, ducked);
  // Chorus: two copies a few milliseconds late, never quite the same distance behind.
  const chorus = new GainNode(c);
  for (const [time, depth, speed, side] of [[0.012, 0.0027, 0.83, -0.95], [0.018, 0.0035, 0.57, 0.95]] as const) {
    const delay = new DelayNode(c, { delayTime: time, maxDelayTime: 0.05 }), sway = new OscillatorNode(c, { frequency: speed });
    sway.connect(new GainNode(c, { gain: depth })).connect(delay.delayTime);
    sway.start();
    chorus.connect(delay);
    delay.connect(pan(side, synths));
  }
  const bassBus = shaper((x) => Math.tanh(x * 2.2) * 0.7, filter('lowpass', 2200, gain(0.7, ducked)));
  // Some dirt over the bass, so it can be heard on small speakers.
  const grit = filter('highpass', 150, shaper((x) => Math.tanh(x * 5), filter('peaking', 1100, filter('lowpass', 3200, gain(0.05, ducked)), 0.8, 4)));

  // Four guitarists across the stage, each with their own two-stage amp and cabinet.
  const amps = [-0.95, -0.5, 0.5, 0.95].map((side) => {
    const out = pan(side, gain(0.11, ducked));
    send(out, room, 0.05); send(out, booth, 0.12);
    const tone = filter('lowshelf', 110, filter('peaking', 420, out, 0.9, -2), 0.7, 2);
    const cab = new ConvolverNode(c, { buffer: speaker, disableNormalization: true });
    cab.connect(tone);
    const second = filter('highpass', 150, gain(1.4, shaper((x) => Math.tanh(x * 3.2), cab)));
    const firstStage = shaper((x) => Math.tanh(x * 4.5 + 0.2) - Math.tanh(0.2), second);
    return filter('highpass', 130, filter('peaking', 750, gain(1.7, firstStage), 0.8, 5));
  });

  const play = (b: AudioBuffer, at: number, level: number, to: AudioNode, length?: number) => {
    const s = new AudioBufferSourceNode(c, { buffer: b }), g = new GainNode(c, { gain: level });
    s.connect(g).connect(to); s.start(at);
    if (length) { g.gain.setValueAtTime(level, at + length); g.gain.linearRampToValueAtTime(0, at + length + 0.02); s.stop(at + length + 0.03); }
    return g;
  };
  let turn = first;
  const hit = (name: keyof Kit, at: number, level: number, side = 0, wet = 0, soft = false) => {
    const take = (turn++ * 7 + 3) % 4;
    let to: AudioNode = side ? pan(side, drumBus) : drumBus;
    // A light stroke is a duller one.
    if (soft) to = filter('lowpass', 4200, to);
    const g = play(buffer(`${name}-${take}`, () => kits[take]![name]), at, level, to);
    if (wet) send(g, room, wet * 0.55);
    if (!DRY.has(name)) send(g, booth, 0.3);
  };
  const shape = (at: number, length: number, level: number, attack: number, release: number) => {
    const g = new GainNode(c, { gain: 0 });
    const up = Math.min(attack, length * 0.8);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + up);
    g.gain.setValueAtTime(level, at + Math.max(up, length - 0.02)); g.gain.linearRampToValueAtTime(0, at + length + release);
    return g;
  };
  const oscillator = (type: OscillatorType, freq: number, at: number, end: number, to: AudioNode, detune = 0) => {
    const o = new OscillatorNode(c, { type, frequency: freq, detune });
    o.connect(to); o.start(at); o.stop(end);
    return o;
  };
  const vibrato = (osc: OscillatorNode, at: number, end: number, speed: number, amount: number, delay: number) => {
    const depth = new GainNode(c, { gain: 0 });
    depth.gain.setValueAtTime(0, at + delay); depth.gain.linearRampToValueAtTime(osc.frequency.value * amount, at + delay + 0.25);
    depth.connect(osc.frequency);
    oscillator('sine', speed, at, end, depth);
  };
  const air = (at: number, end: number, type: BiquadFilterType, frequency: number, q: number, to: AudioNode) => {
    const breath = new AudioBufferSourceNode(c, { buffer: buffer('breath', () => white(2, 77)), loop: true });
    breath.connect(filter(type, frequency, to, q));
    breath.start(at); breath.stop(end);
  };
  /** Players are people: each a little out of tune, late and shaky in their own way. */
  const player = (freq: number, at: number) => dice(1 + (Math.round(freq * 13 + at * 997) % 1000000));

  const brass = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.22;
    const out = shape(at, length, level * 0.72, 0.045, 0.15), low = new BiquadFilterNode(c, { type: 'lowpass', frequency: freq * 1.4, Q: 0.8 });
    const bright = Math.min(8500, freq * (7 + level * 50));
    low.frequency.setValueAtTime(freq * 1.4, at); low.frequency.linearRampToValueAtTime(bright, at + 0.075);
    low.frequency.setTargetAtTime(Math.min(4800, freq * 5), at + 0.075, 0.25);
    low.connect(out).connect(synths);
    send(out, room, 0.5);
    const bell = filter('peaking', 1100, filter('peaking', 2400, low, 1.4, 2.5), 1.2, 2.5);
    const r = player(freq, at);
    [-14, -8, -3, 4, 9, 15].forEach((cents, k) => {
      const late = (r() + 1) * 0.011;
      const o = oscillator('sawtooth', freq, at + late, end, pan(-0.7 + k * 0.28, bell), cents + r() * 2);
      o.frequency.setValueAtTime(freq * (0.962 + r() * 0.01), at + late); o.frequency.linearRampToValueAtTime(freq, at + late + 0.065);
      vibrato(o, at + late, end, 5.2 + r() * 0.6, 0.0055 + r() * 0.002, 0.22 + (r() + 1) * 0.05);
    });
    const spit = new GainNode(c, { gain: 0 });
    spit.gain.setValueAtTime(0, at); spit.gain.linearRampToValueAtTime(level * 0.7, at + 0.02); spit.gain.linearRampToValueAtTime(0, at + 0.13);
    spit.connect(synths);
    air(at, at + 0.14, 'bandpass', freq * 4, 1.4, spit);
  };
  const choir = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.75;
    const out = shape(at, length, level * 0.8, 0.3, 0.6), mouth = new GainNode(c);
    for (const [f, q, g] of [[800, 7, 1], [1150, 8, 0.6], [2900, 11, 0.3], [3900, 13, 0.18], [4950, 14, 0.07]] as const) mouth.connect(filter('bandpass', f, gain(g * 3.1, out), q));
    out.connect(synths);
    send(out, room, 0.85);
    const r = player(freq, at);
    [-15, -7, 0, 6, 13].forEach((cents, k) => {
      const late = (r() + 1) * 0.03;
      vibrato(oscillator('sawtooth', freq, at + late, end, pan(-0.8 + k * 0.4, mouth), cents + r() * 3), at + late, end, 4.7 + r() * 0.5, 0.008 + r() * 0.002, 0.18 + (r() + 1) * 0.08);
    });
    air(at, end, 'lowpass', 6000, 0.5, gain(0.07, mouth));
  };
  const strings = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.55;
    const out = shape(at, length, level * 0.58, 0.32, 0.5);
    out.connect(synths);
    send(out, room, 0.65);
    // The resonances of wooden bodies.
    const body = filter('peaking', 290, filter('peaking', 620, filter('peaking', 2900, filter('lowpass', 5200, out, 0.5), 1, 3), 2, 2), 1, 3);
    const r = player(freq, at);
    [-13, -8, -4, 0, 5, 9, 14].forEach((cents, k) => {
      const late = (r() + 1) * 0.02;
      const o = oscillator('sawtooth', freq, at + late, end, pan(-0.85 + k * 0.283, body), cents + r() * 2);
      vibrato(o, at + late, end, 5.4 + r() * 0.8, 0.0045 + r() * 0.0016, 0.12 + (r() + 1) * 0.12);
    });
    air(at, end, 'bandpass', Math.min(6000, freq * 6), 0.8, gain(0.1, out));
  };
  const lead = (freq: number, from: number, at: number, length: number, level: number) => {
    const end = at + length + 0.12;
    const out = shape(at, length, level * 0.9, 0.012, 0.08), low = filter('lowpass', 4600, out, 3);
    out.connect(synths);
    send(out, room, 0.28); send(out, echo, 0.22); send(out, chorus, 0.45);
    for (const [type, mult, detune] of [['sawtooth', 1, -9], ['sawtooth', 1, 9], ['sawtooth', 2, 3], ['square', 0.5, 0]] as const) {
      const o = oscillator(type, freq * mult, at, end, gain(mult === 2 ? 0.35 : 1, low), detune);
      o.frequency.setValueAtTime(from * mult, at); o.frequency.exponentialRampToValueAtTime(freq * mult, at + 0.05);
      vibrato(o, at, end, 5.8, 0.01, 0.2);
    }
  };
  const mind = (freq: number, from: number, at: number, length: number, level: number) => {
    const end = at + length + 0.35;
    const out = shape(at, length, level * 0.88, 0.09, 0.3);
    out.connect(synths);
    send(out, room, 0.75); send(out, echo, 0.3); send(out, chorus, 0.4);
    for (const [type, mult, g] of [['sine', 1, 1], ['triangle', 1.004, 0.5], ['sine', 2.001, 0.18], ['sine', 3.002, 0.05]] as const) {
      const o = oscillator(type, freq * mult, at, end, gain(g, out));
      o.frequency.setValueAtTime(from * mult, at); o.frequency.exponentialRampToValueAtTime(freq * mult, at + 0.14);
      vibrato(o, at, end, 5.2, 0.016, 0.1);
    }
    air(at, end, 'bandpass', freq * 2, 8, gain(0.1, out));
  };
  const horn = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.25;
    const out = shape(at, length, level * 0.78, 0.09, 0.22), low = filter('lowpass', Math.min(2400, freq * 3.4), out, 1);
    out.connect(synths);
    send(out, room, 0.7);
    const body = filter('peaking', 480, low, 1.2, 4), r = player(freq, at);
    [-8, -2, 3, 9].forEach((cents, k) => vibrato(oscillator('sawtooth', freq, at + (r() + 1) * 0.012, end, pan(-0.5 + k * 0.33, body), cents), at, end, 4.9 + r() * 0.4, 0.005, 0.35));
  };
  const organPipes = c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.7, 0.45, 0.35, 0, 0.2, 0, 0.14]));
  const organ = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.08;
    const out = shape(at, length, level * 0.85, 0.01, 0.05);
    out.connect(synths);
    send(out, room, 0.35); send(out, chorus, 0.55);
    for (const [detune, side] of [[-4, -0.4], [4, 0.4]] as const) {
      const o = new OscillatorNode(c, { frequency: freq, detune, periodicWave: organPipes });
      o.connect(pan(side, out)); o.start(at); o.stop(end);
      vibrato(o, at, end, 6.4, 0.004, 0);
    }
  };
  const flute = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.12;
    const out = shape(at, length, level, 0.05, 0.1);
    out.connect(synths);
    send(out, room, 0.55); send(out, echo, 0.14);
    for (const [type, mult, g] of [['sine', 1, 1], ['triangle', 2, 0.14], ['sine', 3, 0.05]] as const) vibrato(oscillator(type, freq * mult, at, end, gain(g, out)), at, end, 5.3, 0.009, 0.16);
    air(at, end, 'bandpass', freq * 2, 4, gain(0.14, out));
    const chiff = new GainNode(c, { gain: 0 });
    chiff.gain.setValueAtTime(0, at); chiff.gain.linearRampToValueAtTime(level * 0.8, at + 0.012); chiff.gain.linearRampToValueAtTime(0, at + 0.07);
    chiff.connect(synths);
    air(at, at + 0.08, 'bandpass', freq * 3, 2, chiff);
  };
  const stacc = (freq: number, at: number, length: number, level: number) => {
    const held = Math.min(length, 0.22), end = at + held + 0.12;
    const out = shape(at, held, level * 0.65, 0.008, 0.1), low = filter('lowpass', 4200, out);
    out.connect(synths);
    send(out, room, 0.4);
    const body = filter('peaking', 420, low, 1, 4), r = player(freq, at);
    [-12, -6, 0, 5, 11, 16].forEach((cents, k) => oscillator('sawtooth', freq, at + (r() + 1) * 0.006, end, pan(-0.75 + k * 0.3, body), cents));
    const bite = new GainNode(c, { gain: 0 });
    bite.gain.setValueAtTime(level * 0.9, at); bite.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    bite.connect(synths);
    air(at, at + 0.06, 'bandpass', Math.min(5000, freq * 5), 1, bite);
  };
  const soloAmp = gain(0.07, ducked);
  send(soloAmp, room, 0.24); send(soloAmp, echo, 0.25); send(soloAmp, chorus, 0.2);
  const soloCab = new ConvolverNode(c, { buffer: speaker, disableNormalization: true });
  soloCab.connect(soloAmp);
  const soloIn = filter('highpass', 220, filter('peaking', 900, gain(2, shaper((x) => Math.tanh((x + 0.03) * 6) - Math.tanh(0.18), soloCab)), 0.8, 5));
  const shred = (freq: number, from: number, at: number, length: number, level: number) => {
    const end = at + length + 0.08;
    const out = shape(at, length, level, 0.008, 0.05);
    out.connect(soloIn);
    for (const [type, detune] of [['sawtooth', 0], ['square', 7]] as const) {
      const o = oscillator(type, freq, at, end, out, detune);
      o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(freq, at + 0.045);
      vibrato(o, at, end, 6.2, 0.018, 0.18);
    }
  };
  const clean = (freq: number, at: number, length: number, level: number) => {
    for (const [side, late, seed, mult] of [[-0.55, 0, 41, 0.999], [0.55, 0.012, 53, 1.001]] as const) {
      const g = play(buffer(`c${freq.toFixed(1)}-${seed}`, () => string(freq * mult, 2.2, 0.9975, 0.55, seed)), at + late, level, pan(side, filter('peaking', 220, synths, 1, 3)), Math.max(length, 0.35));
      send(g, room, 0.35); send(g, echo, 0.1); send(g, chorus, 0.3);
    }
  };
  const tuned = (kind: 'piano' | 'bell' | 'mallet', freq: number, at: number, length: number, level: number) => {
    const b = buffer(`${kind}${freq.toFixed(1)}`, () => (kind === 'piano' ? piano(freq) : struck(freq, kind === 'bell' ? 3.2 : 1, kind === 'bell' ? BELL : MALLET)));
    const g = play(b, at, level, pan(kind === 'piano' ? 0.1 : -0.3, synths), kind === 'piano' ? Math.max(length, 0.2) + 0.15 : undefined);
    send(g, room, 0.45); send(g, echo, kind === 'piano' ? 0.08 : 0.2);
  };
  const sub = (freq: number, at: number, length: number, level: number) => {
    const out = shape(at, length, level, 0.006, 0.06);
    out.connect(bassBus);
    send(out, grit, 0.5);
    const o = oscillator('sine', freq, at, at + length + 0.1, out);
    o.frequency.setValueAtTime(freq * 1.6, at); o.frequency.exponentialRampToValueAtTime(freq, at + 0.045);
    oscillator('triangle', freq * 2, at, at + length + 0.1, gain(0.18, out));
  };
  const squelch = shaper((x) => Math.tanh(x * 3) * 0.6, gain(0.5, ducked));
  const acid = (freq: number, at: number, length: number, level: number) => {
    const out = shape(at, length, level, 0.004, 0.025), low = new BiquadFilterNode(c, { type: 'lowpass', frequency: 2600, Q: 14 });
    low.frequency.setValueAtTime(freq * 18, at); low.frequency.exponentialRampToValueAtTime(freq * 2.2, at + 0.16);
    low.connect(out).connect(squelch);
    send(out, echo, 0.08);
    oscillator('sawtooth', freq, at, at + length + 0.05, low);
  };
  const synth = (freq: number, at: number, length: number, level: number) => {
    const out = shape(at, length, level, 0.005, 0.04), low = new BiquadFilterNode(c, { type: 'lowpass', frequency: 1700, Q: 4 });
    low.frequency.setValueAtTime(2400, at); low.frequency.setTargetAtTime(460, at + 0.01, 0.08);
    low.connect(out).connect(bassBus);
    send(out, chorus, 0.12);
    oscillator('sawtooth', freq, at, at + length + 0.06, low, -9); oscillator('sawtooth', freq, at, at + length + 0.06, low, 9);
    oscillator('square', freq / 2, at, at + length + 0.06, gain(0.6, low));
  };

  const orchestraBus = gain(1, ducked);
  const orchestra = band({ c, out: orchestraBus, room, echo, chorus }, trims);
  const own = band({ c, out: ducked, room, echo, chorus }, trims);
  const hands = percussionists(c, drumBus, room);
  const chords = section.chords.split(' ').map((word) => ({ root: parseInt(word, 10) + (section.lift ?? 0), third: word.endsWith('M') ? 4 : word.endsWith('m') ? 3 : 7 }));
  const lines = section.lines.flatMap((line, k) => {
    if (only === 'orchestra' || plan.taken.has(k)) return [];
    const { list, steps } = notes(line.track, meter);
    return [{ line, steps, at: new Map<number, Note>(list.map((n) => [n.step, n])) }];
  });
  const beats = Object.entries(section.drums).map(([letter, pattern]) => [letter, pattern!.replace(/[ ,]/g, '')] as const);
  const previous = new Map<Line['voice'], number>();

  const drum = (letter: string, at: number, i: number, soft: number, loose: number, chord: (typeof chords)[number]) => {
    // The orchestra's stem still ducks out of the kick's way, without sounding it.
    if (only === 'orchestra' && letter !== 'k' && letter !== 'e') return;
    const quarter = i % 4 === 0, light = soft < 1;
    switch (letter) {
      case 'k': if (only === 'song') hit('kick', at, 0.9 * soft); ducked.gain.setValueAtTime(0.65, at); ducked.gain.setTargetAtTime(1, at + 0.02, 0.07); break;
      case 'e': if (only === 'song') hit('k808', at, 0.85 * soft); ducked.gain.setValueAtTime(0.55, at); ducked.gain.setTargetAtTime(1, at + 0.02, 0.1); break;
      case 's': hit('snare', at, (0.55 + loose * 0.07) * soft, 0, 0.4, light); break;
      case 'h': hit(meter === 16 && i % 8 === 6 ? 'open' : 'hat', at, ((quarter ? 0.33 : 0.19) + loose * 0.045) * soft, 0.3, 0, light); break;
      case 'o': hit('open', at, 0.21 * soft, 0.35); break;
      case 'b': hit('boot', at, 0.4 * soft, -0.5, 0.45); hit('boot', at + 0.014, 0.34 * soft, 0.5, 0.45); break;
      case 'R': hit('roll', at, (0.13 + (quarter ? 0.09 : 0) + loose * 0.03) * soft, -0.2, 0.4, !quarter); break;
      case 'w': hit(i % 4 ? 'high' : 'low', at, (0.3 + loose * 0.07) * soft, i % 4 ? 0.5 : -0.5, 0.35, light); break;
      case 't': hit('taiko', at, 0.7 * soft, i % 8 ? 0.25 : -0.15, 0.55, light); break;
      case 'c': hit('clap', at, 0.34 * soft, 0.1, 0.35); break;
      case 'r': hit('rim', at, 0.32 * soft, -0.25, 0.25); break;
      case 'm': hit('tom', at, 0.45 * soft, (i % 8) / 8 - 0.45, 0.35); break;
      case 'a': hit('anvil', at, 0.26 * soft, 0.3, 0.4); break;
      case 'z': hit('shaker', at, ((quarter ? 0.2 : 0.12) + loose * 0.035) * soft, -0.4, 0.1); break;
      case 'd': hit('ride', at, (quarter ? 0.2 : 0.13) * soft, 0.35, 0.15); break;
      case 'u': hit('brush', at, (0.3 + loose * 0.05) * soft, 0.15, 0.3); break;
      case 'g': hit('glitch', at, 0.24 * soft, (i % 4) / 2 - 0.75, 0.1); break;
      case 'S':
        for (const n of [12, 24, 31, 36]) brass(hz(chord.root + n), at, beat * 3, 0.07);
        brass(hz(chord.root + 36 + chord.third), at, beat * 3, 0.05);
        hit('taiko', at, 0.6, 0, 0.6);
    }
  };

  const offset = fromBar * meter;
  for (let t = 0; t < bars * meter; t++) {
    const s = offset + t, count = first + t, i = s % meter, bar = Math.floor(s / meter), chord = chords[bar % chords.length]!;
    const loose = (((count * 7919) % 13) - 6) / 6;
    const at = t * beat + 0.02 + loose * 0.003 + (i % 2 ? score.swing * beat : 0);

    if (only === 'song') for (const n of plan.lead.get(s) ?? []) own.note(n.name, n.midi, at, n.length * beat, n.level);
    if (only === 'orchestra') {
      for (const n of plan.notes.get(s) ?? []) orchestra.note(n.name, n.midi, at + (n.late ?? 0) * beat, n.length * beat, n.level);
      for (const k of plan.knocks.get(s) ?? []) hands.hit(k.name, at, k.level, k.length ? k.length * beat : undefined);
    }

    if (only === 'song' && s === 0 && section.crash) { hit('crash', at, 0.27, -0.25, 0.2); hit('crash', at + 0.008, 0.19, 0.35, 0.2); }
    for (const [letter, pattern] of beats) {
      const mark = pattern[s % pattern.length];
      if (mark === 'x' || mark === 'o') drum(letter, at, i, mark === 'o' ? 0.45 : 1, loose, chord);
    }
    if (only === 'song' && section.fill && bar === section.bars - 1 && i >= meter - 4) hit('low', at, 0.25 + (i - meter + 4) * 0.09, (i - meter + 4) / 2 - 0.75, 0.35);

    if (only === 'song' && i === 0) {
      const tones = [chord.root, chord.root + chord.third, chord.root + 7];
      if (section.pad) for (const n of tones) strings(hz(n + 24), at, beat * meter, 0.022 * section.pad);
      if (section.choir) for (const n of tones) choir(hz(n + 36), at, beat * meter, 0.04 * section.choir);
      if (section.drone) for (const n of [chord.root, chord.root + 7]) strings(hz(n + 12), at, beat * meter, 0.05 * section.drone);
    }

    for (const { line, steps, at: written } of lines) {
      const note = written.get(s % steps);
      if (!note) continue;
      const pitch = note.pitch + (line.follow ? chord.root : section.lift ?? 0) + (line.up ?? 0);
      const length = note.length * beat * 0.95, v = line.level ?? 1;
      const glide = (up: number, voice: (f: number, from: number, at: number, length: number, level: number) => void, level: number) => {
        const f = hz(pitch + up);
        voice(f, previous.get(line.voice) ?? f, at, length, level * v);
        previous.set(line.voice, f);
      };
      switch (line.voice) {
        case 'guitar': {
          const open = note.length > 1;
          amps.forEach((amp, take) => {
            const three = buffer(`g${hz(pitch).toFixed(1)}-${take}-${open}`, () => {
              const strung = [12, 19, 24].map((up, k) => string(hz(pitch + up) * (1 + (take - 1.5) * 0.0016), open ? 3.5 : 0.3, open ? 0.9995 : 0.965, open ? 0.65 : 0.45, 101 + k * 7 + take * 31));
              return strung[0]!.map((x, j) => (x + strung[1]![j]! + strung[2]![j]!) * 0.4);
            });
            play(three, at + [0, 0.009, 0.005, 0.013][take]!, (open ? 0.85 : 1) * v, amp, note.length * beat * (open ? 0.96 : 0.85));
          });
          break;
        }
        case 'bass': {
          const held = note.length * beat * 0.92;
          const g = play(buffer(`b${hz(pitch).toFixed(1)}`, () => string(hz(pitch + 12), 3.5, 0.998, 0.45, 5)), at, 0.8 * v, bassBus, held);
          send(g, grit, 0.7);
          const low = shape(at, held, 0.3 * v, 0.008, 0.03);
          low.connect(bassBus);
          oscillator('sine', hz(pitch), at, at + held + 0.05, low);
          break;
        }
        case 'sub': sub(hz(pitch), at, length, 0.5 * v); break;
        case 'acid': acid(hz(pitch + 12), at, length, 0.2 * v); break;
        case 'synth': synth(hz(pitch + 12), at, length, 0.2 * v); break;
        case 'pulse': {
          const swell = 0.5 - 0.5 * Math.cos(count / 20);
          const out = shape(at, beat * 0.7, 0.042 * v, 0.004, 0.06), low = filter('lowpass', 900 + 4200 * swell, out, 6);
          out.connect(pan(i % 2 ? 0.5 : -0.5, synths));
          send(out, echo, 0.15); send(out, room, 0.14); send(out, chorus, 0.35);
          for (const detune of [-10, 0, 10]) oscillator('sawtooth', hz(pitch + 36), at, at + beat + 0.06, low, detune);
          break;
        }
        case 'stacc': stacc(hz(pitch + 24), at, length, 0.085 * v); break;
        case 'brass': brass(hz(pitch + 24), at, length, 0.085 * v); brass(hz(pitch + 12), at, length, 0.045 * v); break;
        case 'horn': horn(hz(pitch + 24), at, length, 0.105 * v); break;
        case 'lead': glide(36, lead, 0.05); break;
        case 'mind': glide(36, mind, 0.11); break;
        case 'choir': choir(hz(pitch + 36), at, length, 0.085 * v); break;
        case 'strings': strings(hz(pitch + 24), at, length, 0.085 * v); break;
        case 'organ': organ(hz(pitch + 36), at, length, 0.095 * v); break;
        case 'flute': flute(hz(pitch + 36), at, length, 0.1 * v); break;
        case 'shred': glide(36, shred, 0.32); break;
        case 'clean': clean(hz(pitch + 24), at, length, 0.3 * v); break;
        case 'piano': tuned('piano', hz(pitch + 36), at, length, 0.34 * v); break;
        case 'bell': tuned('bell', hz(pitch + 48), at, length, 0.16 * v); break;
        case 'mallet': tuned('mallet', hz(pitch + 36), at, length, 0.34 * v); break;
        case 'pluck': {
          // Two courses of strings, a hair apart, over a wooden belly.
          const b = buffer(`p${hz(pitch).toFixed(1)}`, () => { const one = string(hz(pitch + 36), 1.5, 0.995, 0.8, 9), two = string(hz(pitch + 36) * 1.003, 1.5, 0.9948, 0.75, 19); return [one.map((x, j) => x * 0.8 + two[j]! * 0.35), two.map((x, j) => x * 0.8 + one[j]! * 0.35)]; });
          const times = note.length > 2 ? Math.floor(note.length / 2) : 1;
          for (let k = 0; k < times; k++) {
            const g = play(b, at + k * beat * 2, (k ? 0.13 : 0.24) * v, pan(-0.2, filter('peaking', 230, filter('peaking', 520, synths, 1.4, 3), 1.2, 4)), beat * (k === times - 1 ? 5 : 2));
            send(g, echo, 0.18); send(g, room, 0.45);
          }
        }
      }
    }
  }
  return c.startRendering();
}

/** Loudness the way broadcast meters hear it, the same measure as the rest of the soundtrack. */
async function loudness(left: Float32Array, right: Float32Array): Promise<number> {
  const c = new OfflineAudioContext(2, left.length, RATE);
  const audio = new AudioBuffer({ numberOfChannels: 2, length: left.length, sampleRate: RATE });
  audio.getChannelData(0).set(left); audio.getChannelData(1).set(right);
  const source = new AudioBufferSourceNode(c, { buffer: audio });
  source.connect(new BiquadFilterNode(c, { type: 'highshelf', frequency: 1650, gain: 4 })).connect(new BiquadFilterNode(c, { type: 'highpass', frequency: 38, Q: -6 })).connect(c.destination);
  source.start();
  const heard = await c.startRendering();
  const sides = [heard.getChannelData(0), heard.getChannelData(1)];
  const block = RATE * 0.4, blocks: number[] = [];
  for (let at = 0; at + block <= heard.length; at += block / 4) {
    let sum = 0;
    for (const d of sides) for (let i = at; i < at + block; i++) sum += d[i]! * d[i]!;
    blocks.push(sum / block);
  }
  const lufs = (power: number) => -0.691 + 10 * Math.log10(power);
  const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
  const audible = blocks.filter((p) => lufs(p) > -70);
  const gate = lufs(mean(audible)) - 10;
  return lufs(mean(audible.filter((p) => lufs(p) > gate)));
}

/** Holds every peak under the ceiling, seeing it a few milliseconds early so nothing is squared off. */
function limit(left: Float32Array, right: Float32Array, ceiling: number): void {
  const n = left.length, ahead = 220, release = 1 - Math.exp(-1 / (0.1 * RATE));
  const need = new Float32Array(n), held = new Float32Array(n), eased = new Float32Array(n);
  for (let i = 0; i < n; i++) need[i] = Math.min(1, ceiling / Math.max(Math.abs(left[i]!), Math.abs(right[i]!), 1e-9));
  // The least gain called for from here to `ahead` samples on, round the loop.
  const queue = new Int32Array(n + ahead);
  for (let j = n + ahead - 1, head = 0, tail = 0; j >= 0; j--) {
    while (tail > head && need[queue[tail - 1]! % n]! >= need[j % n]!) tail--;
    queue[tail++] = j;
    while (queue[head]! > j + ahead) head++;
    if (j < n) held[j] = need[queue[head]! % n]!;
  }
  for (let pass = 0, gain = 1; pass < 2; pass++) for (let i = 0; i < n; i++) eased[i] = gain = Math.min(held[i]!, gain + (1 - gain) * release);
  let sum = 0;
  for (let i = n - ahead - 1; i < n; i++) sum += eased[i]!;
  for (let i = 0; i < n; i++) {
    sum += eased[i]! - eased[(i - ahead - 1 + n) % n]!;
    const gain = sum / (ahead + 1);
    left[i]! *= gain; right[i]! *= gain;
  }
}

/** The whole loop: lows to the middle and the rest opened up, tone, two compressors, tape, level and limiter. */
async function mastered(left: Float32Array, right: Float32Array): Promise<AudioBuffer> {
  const length = left.length;
  const mid = left.map((v, i) => (v + right[i]!) / 2), side = left.map((v, i) => (v - right[i]!) / 2), open = new Float32Array(length);
  const a = Math.exp((-TAU * 140) / RATE);
  for (let i = -RATE, x1 = 0, y1 = 0, x2 = 0, y2 = 0; i < length; i++) {
    const k = (i + length) % length, x = side[k]!;
    y1 = a * (y1 + x - x1); x1 = x;
    y2 = a * (y2 + y1 - x2); x2 = y1;
    open[k] = y2 * 1.2;
  }

  // Each compressor looks 265 samples ahead, so it hands the sound back that much late.
  const late = 265, before = RATE * 3, lag = late * 2;
  const c = new OfflineAudioContext(2, before + length + lag, RATE);
  const input = new AudioBuffer({ numberOfChannels: 2, length: before + length + lag, sampleRate: RATE });
  for (let ch = 0; ch < 2; ch++) {
    const d = input.getChannelData(ch);
    for (let i = 0; i < d.length; i++) { const k = (i - before + length * 2) % length; d[i] = ch ? mid[k]! - open[k]! : mid[k]! + open[k]!; }
  }
  const source = new AudioBufferSourceNode(c, { buffer: input });
  const eq = ([['highpass', 28, 0], ['lowshelf', 130, 1.8], ['peaking', 320, -0.8], ['peaking', 1700, -2.2], ['highshelf', 9000, 5.5]] as const)
    .reduce<AudioNode>((from, [type, frequency, db]) => from.connect(new BiquadFilterNode(c, { type, frequency, gain: db, Q: type === 'highpass' ? -3 : 0.8 })), source);
  const glue = new DynamicsCompressorNode(c, { threshold: -15, ratio: 1.8, attack: 0.025, release: 0.22, knee: 10 });
  eq.connect(new DelayNode(c, { delayTime: late / RATE })).connect(glue);
  // Parallel compression: a squashed copy underneath brings up the small sounds.
  eq.connect(new DynamicsCompressorNode(c, { threshold: -30, ratio: 6, attack: 0.004, release: 0.14, knee: 6 })).connect(new GainNode(c, { gain: 0.065 })).connect(glue);
  glue.connect(c.destination);
  source.start();
  const out = await c.startRendering();
  const flat = [0, 1].map((ch) => out.getChannelData(ch).slice(before + lag));

  // Set the loudness, warm it as tape would, hold the peaks; then correct what that cost.
  let level = 10 ** ((-14.7 - await loudness(flat[0]!, flat[1]!)) / 20);
  let done: Float32Array[] = flat;
  for (let pass = 0; pass < 2; pass++) {
    done = flat.map((d) => d.map((v) => Math.tanh(v * level * 0.9) / 0.9));
    limit(done[0]!, done[1]!, 0.89);
    level *= 10 ** ((-14.7 - await loudness(done[0]!, done[1]!)) / 20);
  }
  const result = new AudioBuffer({ numberOfChannels: 2, length, sampleRate: RATE });
  done.forEach((d, ch) => result.getChannelData(ch).set(d));
  return result;
}

/** The loop before mastering. `only` keeps just one of the two stems. */
export async function mixHD(score: Score, only?: Only): Promise<[Float32Array, Float32Array]> {
  prepare();
  cache.clear();
  forget();
  forgetHits();
  const plans = orchestrate(score);
  await calibrate(players(plans), trims);
  const beat = 60 / score.tempo / 4;
  const jobs: { section: Section; index: number; from: number; bars: number; first: number }[] = [];
  let step = 0;
  for (const [index, section] of score.sections.entries()) {
    for (let from = 0; from < section.bars; from += 4) {
      const bars = Math.min(4, section.bars - from);
      jobs.push({ section, index, from, bars, first: step });
      step += bars * score.meter;
    }
  }
  const length = Math.round(step * beat * RATE);
  const left = new Float32Array(length), right = new Float32Array(length);
  const add = (part: AudioBuffer, first: number, level: number) => {
    const at = Math.round(first * beat * RATE);
    [left, right].forEach((side, ch) => {
      const d = part.getChannelData(ch);
      for (let i = 0; i < d.length; i++) side[(at + i) % length] = side[(at + i) % length]! + d[i]! * level;
    });
  };
  const power = (part: AudioBuffer, samples: number) => {
    let sum = 0;
    for (let ch = 0; ch < 2; ch++) { const d = part.getChannelData(ch); for (let i = 0; i < samples && i < d.length; i++) sum += d[i]! * d[i]!; }
    return sum;
  };
  const stems: [AudioBuffer, AudioBuffer][] = [];
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const k = next++, job = jobs[k]!;
      const render = (stem: Only) => chunk(score, job.section, plans[job.index]!, job.from, job.bars, job.first, stem);
      stems[k] = [await render('song'), await render('orchestra')];
    }
  };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(8, navigator.hardwareConcurrency - 2)) }, worker));

  // Each section's orchestra is set against its own band.
  const level = score.sections.map((section, index) => {
    let song = 0, orchestra = 0;
    jobs.forEach((job, k) => {
      if (job.index !== index) return;
      const samples = Math.round(job.bars * score.meter * beat * RATE);
      song += power(stems[k]![0], samples);
      orchestra += power(stems[k]![1], samples);
    });
    return Math.max(0.5, Math.min(5, Math.sqrt(song / (orchestra || 1e-9)) * 10 ** (UNDER[energy(section, score.meter)]! / 20)));
  });
  jobs.forEach((job, k) => {
    if (only !== 'orchestra') add(stems[k]![0], job.first, 1);
    if (only !== 'song') add(stems[k]![1], job.first, level[job.index]!);
  });
  return [left, right];
}

/** Renders a piece to a stereo loop, with the richer sound. */
export async function renderHD(score: Score): Promise<AudioBuffer> {
  return mastered(...(await mixHD(score)));
}
