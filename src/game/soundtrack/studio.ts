/**
 * The studio sound of the soundtrack, rendered offline: modelled strings for guitar, bass and plucked parts, layered
 * drum hits, brass, choir and synth voices, a room reverb, ducking under the kick and a mastered stereo mix.
 * A piece is rendered four bars at a time, several at once, and the ring-out of each (the last one's too, round to the
 * start) is added on: quick to make, and the loop has no seam.
 */
import { notes } from './score.ts';
import type { Line, Note, Score, Section } from './score.ts';

const RATE = 44100;

function dice(seed: number): () => number {
  return () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
}
const fill = (seconds: number, each: (t: number, i: number) => number) => Float32Array.from({ length: Math.ceil(seconds * RATE) }, (_, i) => each(i / RATE, i));
const decay = (t: number, time: number) => Math.exp(-t / time);

/** Noise through a simple band: the gap between two one-pole low-passes. */
function band(seed: number, low: number, high: number): () => number {
  const noise = dice(seed), a = 1 - Math.exp((-2 * Math.PI * high) / RATE), b = 1 - Math.exp((-2 * Math.PI * low) / RATE);
  let x = 0, y = 0;
  return () => { x += a * (noise() - x); y += b * (x - y); return x - y; };
}

/** One-shot drum hits, layered the way recorded ones are: body, attack and air. */
function drums() {
  const sweep = (from: number, to: number, time: number, t: number) => 2 * Math.PI * (to * t + (from - to) * time * (1 - Math.exp(-t / time)));
  const snap = band(11, 1500, 9000), rattle = band(12, 900, 7000), air = band(13, 7000, 14000), ring = band(14, 3500, 11000), thud = band(15, 60, 500), grit = band(16, 800, 2600), skin = band(17, 80, 900);
  const metal = (t: number) => [4183, 5390, 6271, 7417, 8610].reduce((n, f) => n + Math.sign(Math.sin(2 * Math.PI * f * t)), 0) / 5;
  const clap = band(18, 900, 5000), shake = band(19, 5000, 12000), sweepNoise = band(20, 1200, 7000), tick = band(21, 2500, 12000);
  const partials = (t: number, list: number[]) => list.reduce((n, f, i) => n + Math.sin(2 * Math.PI * f * t) / (i + 1), 0);
  const first = {
    kick: fill(0.45, (t) => Math.tanh(2.2 * (Math.sin(sweep(190, 46, 0.032, t)) * decay(t, 0.14) + snap() * decay(t, 0.004) * 1.4))),
    snare: fill(0.4, (t) => Math.tanh(1.6 * (Math.sin(sweep(260, 180, 0.02, t)) * decay(t, 0.06) * 0.8 + rattle() * decay(t, 0.11) * 3.2 + snap() * decay(t, 0.012) * 2))),
    hat: fill(0.1, (t) => (air() * 2.5 + metal(t) * 0.2) * decay(t, 0.018)),
    open: fill(0.4, (t) => (air() * 2 + metal(t) * 0.18) * decay(t, 0.11)),
    crash: fill(2.4, (t) => (ring() * 2.6 + air() * 1.4 + metal(t) * 0.1) * decay(t, 0.65)),
    roll: fill(0.12, (t) => rattle() * decay(t, 0.03) * 3),
    boot: fill(0.35, (t) => Math.tanh(thud() * decay(t, 0.07) * 7 + grit() * (decay(t, 0.025) + decay(Math.abs(t - 0.02), 0.01)) * 1.2)),
    low: fill(0.35, (t) => Math.sin(sweep(170, 120, 0.04, t)) * decay(t, 0.11) + grit() * decay(t, 0.01) * 1.5),
    high: fill(0.25, (t) => Math.sin(sweep(380, 300, 0.02, t)) * decay(t, 0.06) * 0.8 + snap() * decay(t, 0.008) * 2),
    taiko: fill(1.2, (t) => Math.tanh(1.8 * (Math.sin(sweep(130, 62, 0.06, t)) * decay(t, 0.32) + skin() * decay(t, 0.05) * 4))),
  };
  return {
    ...first,
    clap: fill(0.35, (t) => clap() * 4 * (decay(t, 0.006) + decay(Math.abs(t - 0.012), 0.005) + decay(Math.abs(t - 0.025), 0.004) + (t > 0.03 ? decay(t - 0.03, 0.08) : 0))),
    rim: fill(0.12, (t) => (Math.sin(2 * Math.PI * 1720 * t) * 0.7 + tick() * 2) * decay(t, 0.012)),
    tom: fill(0.6, (t) => Math.tanh(1.5 * (Math.sin(sweep(210, 125, 0.05, t)) * decay(t, 0.18) + tick() * decay(t, 0.006)))),
    anvil: fill(0.8, (t) => partials(t, [812, 1377, 2213, 3119, 4690]) * 0.55 * decay(t, 0.16) + tick() * 2 * decay(t, 0.008)),
    shaker: fill(0.14, (t) => shake() * 4 * Math.min(1, t / 0.012) * decay(t, 0.035)),
    k808: fill(0.9, (t) => Math.tanh(1.6 * Math.sin(sweep(140, 43, 0.045, t)) * decay(t, 0.34))),
    ride: fill(1.1, (t) => (partials(t, [3140, 4720, 6230]) * 0.16 + tick() * 0.5) * decay(t, 0.28)),
    brush: fill(0.3, (t) => sweepNoise() * 2.2 * Math.min(1, t / 0.02) * decay(t, 0.09)),
    glitch: fill(0.07, (t) => Math.sign(Math.sin(2 * Math.PI * 2600 * t * (1 - t * 6))) * (Math.floor(t * 300) % 2 ? 0.2 : 0.6) * decay(t, 0.018)),
  };
}

/** A struck tone built from partials: [times the pitch, strength, seconds to fade]. */
function struck(freq: number, seconds: number, partials: readonly (readonly [number, number, number])[], knock: number): Float32Array {
  const click = band(23, 800, 6000);
  return fill(seconds, (t) => partials.reduce((n, [times, level, fade]) => (freq * times < 15000 ? n + level * Math.sin(2 * Math.PI * freq * times * t) * decay(t, fade) : n), 0) * Math.min(1, t / 0.002) * 0.5 + click() * knock * decay(t, 0.004));
}
const PIANO = [[1, 1, 0.9], [2.001, 0.5, 0.65], [3.004, 0.32, 0.45], [4.01, 0.2, 0.32], [5.02, 0.12, 0.22], [6.03, 0.08, 0.16]] as const;
const BELL = [[1, 1, 1.1], [2, 0.45, 0.8], [2.76, 0.4, 0.6], [5.4, 0.2, 0.3], [8.9, 0.08, 0.15]] as const;
const MALLET = [[1, 1, 0.3], [3.93, 0.3, 0.07], [9.2, 0.1, 0.025]] as const;

/**
 * A plucked string (Karplus–Strong), read back at the exact pitch (the loop alone can only be tuned in whole samples).
 * `damp` near 1 rings on; lower is palm-muted.
 */
function string(freq: number, seconds: number, damp: number, bright: number, seed: number): Float32Array {
  // The averaging loop comes round every n - 1/2 samples; reading at this rate puts it exactly in tune.
  const noise = dice(seed), n = Math.max(3, Math.round(RATE / freq + 0.5));
  const rate = (freq * (n - 0.5)) / RATE;
  let soft = 0;
  const line = Float32Array.from({ length: n }, () => (soft += bright * (noise() - soft)));
  // No offset in the pluck, or it stays in the string and upsets the amp.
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
const buffer = (key: string, make: () => Float32Array) => {
  let b = cache.get(key);
  if (!b) { const data = make(); b = new AudioBuffer({ length: data.length, sampleRate: RATE }); b.getChannelData(0).set(data); cache.set(key, b); }
  return b;
};
let kit: ReturnType<typeof drums>;
let impulse: AudioBuffer;
function prepare(): void {
  if (kit) return;
  kit = drums();
  // A hall: two ears of decaying noise.
  impulse = new AudioBuffer({ numberOfChannels: 2, length: RATE * 2.4, sampleRate: RATE });
  for (let side = 0; side < 2; side++) {
    const noise = band(31 + side, 200, 5000);
    impulse.getChannelData(side).set(fill(2.4, (t) => noise() * decay(t, 0.5) * (t < 0.018 ? 0 : 1)));
  }
}

/** Rings on after the last bar of a chunk. */
const TAIL = 6;

/** Four bars (or fewer) of one section, dry of the final glue. `first` counts sixteenths from the start of the piece. */
async function chunk(score: Score, section: Section, fromBar: number, bars: number, first: number): Promise<AudioBuffer> {
  const beat = 60 / score.tempo / 4, meter = score.meter;
  const c = new OfflineAudioContext(2, Math.ceil((bars * meter * beat + TAIL) * RATE), RATE);
  const hz = (n: number) => 41.2 * 2 ** ((n + score.key) / 12);
  const gain = (value: number, to: AudioNode) => { const g = new GainNode(c, { gain: value }); g.connect(to); return g; };
  const pan = (value: number, to: AudioNode) => { const p = new StereoPannerNode(c, { pan: value }); p.connect(to); return p; };
  const filter = (type: BiquadFilterType, frequency: number, to: AudioNode, q = 0.7, db = 0) => { const f = new BiquadFilterNode(c, { type, frequency, Q: q, gain: db }); f.connect(to); return f; };
  const shaper = (curve: (x: number) => number, to: AudioNode) => { const w = new WaveShaperNode(c, { curve: Float32Array.from({ length: 2048 }, (_, i) => curve(i / 1023.5 - 1)), oversample: '4x' }); w.connect(to); return w; };

  // Tidy the lows; the section's own volume comes last.
  const trim = gain(section.level ?? 1, c.destination);
  const master = filter('highpass', 32, filter('lowshelf', 110, filter('highshelf', 8000, trim, 0.7, 0.5), 0.7, 1));

  const room = new ConvolverNode(c, { buffer: impulse });
  room.connect(gain(0.9, master));
  // Echoes bouncing from side to side. Delays fed back into themselves come out differently from one render to the
  // next, so each bounce is laid out by itself; every second one comes back quieter.
  const echo = new GainNode(c);
  for (let bounce = 0, from: AudioNode = echo; bounce < 6; bounce++) {
    const delay = new DelayNode(c, { delayTime: beat * 3 });
    if (bounce && bounce % 2 === 0) { const fade = new GainNode(c, { gain: 0.3 }); from.connect(fade); from = fade; }
    from.connect(delay);
    delay.connect(pan(bounce % 2 ? 0.7 : -0.7, master));
    from = delay;
  }

  const drumBus = gain(0.85, master);
  const send = (from: AudioNode, to: AudioNode, amount: number) => from.connect(gain(amount, to));
  /** Everything here dips when the kick lands. */
  const ducked = gain(1, master);
  const synths = gain(1, ducked);
  const bassBus = shaper((x) => Math.tanh(x * 2.2) * 0.7, filter('lowpass', 1800, gain(0.7, ducked)));

  // Two guitarists, hard left and right: each their own amp and cabinet.
  const amps = [-0.85, 0.85].map((side) => {
    const out = pan(side, gain(0.17, ducked));
    send(out, room, 0.04);
    const cab = filter('highpass', 85, filter('peaking', 450, filter('peaking', 1800, filter('lowpass', 4200, filter('lowpass', 5000, out), 0.7), 1, 3), 1, -4));
    // Lopsided clipping, taken back to nothing at rest: an offset there clicks at the start of every render.
    return filter('highpass', 120, gain(2, shaper((x) => Math.tanh((x + 0.04) * 8) - Math.tanh(0.32), cab)));
  });

  const play = (b: AudioBuffer, at: number, level: number, to: AudioNode, length?: number) => {
    const s = new AudioBufferSourceNode(c, { buffer: b }), g = new GainNode(c, { gain: level });
    s.connect(g).connect(to); s.start(at);
    if (length) { g.gain.setValueAtTime(level, at + length); g.gain.linearRampToValueAtTime(0, at + length + 0.02); s.stop(at + length + 0.03); }
    return g;
  };
  const hit = (name: keyof typeof kit, at: number, level: number, side = 0, wet = 0) => {
    const g = play(buffer(name, () => kit[name]), at, level, side ? pan(side, drumBus) : drumBus);
    if (wet) send(g, room, wet);
  };
  /** An envelope that rises, holds and lets go. */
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
  const vibrato = (osc: OscillatorNode, at: number, end: number, rate: number, amount: number, delay: number) => {
    const depth = new GainNode(c, { gain: 0 });
    depth.gain.setValueAtTime(0, at + delay); depth.gain.linearRampToValueAtTime(osc.frequency.value * amount, at + delay + 0.25);
    depth.connect(osc.frequency);
    oscillator('sine', rate, at, end, depth);
  };

  /** A brass section: the tone opens as the players lean in, with a little scoop up to the note. */
  const brass = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.15;
    const out = shape(at, length, level, 0.05, 0.12), low = new BiquadFilterNode(c, { type: 'lowpass', frequency: freq * 1.5, Q: 1 });
    low.frequency.setValueAtTime(freq * 1.5, at); low.frequency.linearRampToValueAtTime(Math.min(7000, freq * 10), at + 0.08);
    low.frequency.setTargetAtTime(Math.min(4000, freq * 5), at + 0.08, 0.2);
    low.connect(out).connect(synths);
    send(out, room, 0.45);
    for (const [detune, side] of [[-11, -0.5], [-4, -0.15], [5, 0.15], [12, 0.5]] as const) {
      const o = oscillator('sawtooth', freq, at, end, pan(side, low), detune);
      o.frequency.setValueAtTime(freq * 0.97, at); o.frequency.linearRampToValueAtTime(freq, at + 0.06);
      vibrato(o, at, end, 5.4, 0.007, 0.25);
    }
  };
  /** Voices singing "ah": saws through the three bands of a mouth. */
  const choir = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.6;
    const out = shape(at, length, level, 0.35, 0.5), mouth = new GainNode(c);
    for (const [f, q, g] of [[750, 6, 1], [1150, 7, 0.7], [2700, 8, 0.25]] as const) mouth.connect(filter('bandpass', f, gain(g * 3, out), q));
    out.connect(synths);
    send(out, room, 0.8);
    for (const detune of [-14, 3, 15]) vibrato(oscillator('sawtooth', freq, at, end, mouth, detune), at, end, 4.6 + detune * 0.03, 0.008, 0.2);
  };
  /** Warm held strings. */
  const strings = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.4;
    const out = shape(at, length, level, 0.4, 0.35), low = filter('lowpass', 1500, out);
    out.connect(synths);
    send(out, room, 0.6);
    for (const [detune, side] of [[-9, -0.8], [0, 0], [9, 0.8]] as const) oscillator('sawtooth', freq, at, end, pan(side, low), detune);
  };
  /** The singing synth that doubles a tune, sliding from note to note. */
  const lead = (freq: number, from: number, at: number, length: number, level: number) => {
    const end = at + length + 0.1;
    const out = shape(at, length, level, 0.012, 0.07), low = filter('lowpass', 3600, out, 3);
    out.connect(synths);
    send(out, room, 0.25); send(out, echo, 0.22);
    for (const [type, mult, detune] of [['sawtooth', 1, -7], ['sawtooth', 1, 7], ['square', 0.5, 0]] as const) {
      const o = oscillator(type, freq * mult, at, end, low, detune);
      o.frequency.setValueAtTime(from * mult, at); o.frequency.exponentialRampToValueAtTime(freq * mult, at + 0.05);
      vibrato(o, at, end, 5.8, 0.01, 0.2);
    }
  };
  /** A voice that is not quite a voice: nearly pure, gliding, with a slow shiver. */
  const mind = (freq: number, from: number, at: number, length: number, level: number) => {
    const end = at + length + 0.3;
    const out = shape(at, length, level, 0.09, 0.25);
    out.connect(synths);
    send(out, room, 0.7); send(out, echo, 0.3);
    for (const [type, mult, g] of [['sine', 1, 1], ['triangle', 1.004, 0.5], ['sine', 2, 0.18]] as const) {
      const o = oscillator(type, freq * mult, at, end, gain(g, out));
      o.frequency.setValueAtTime(from * mult, at); o.frequency.exponentialRampToValueAtTime(freq * mult, at + 0.14);
      vibrato(o, at, end, 5.2, 0.016, 0.1);
    }
  };

  /** A mellow horn: slow to speak, never bright. */
  const horn = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.2;
    const out = shape(at, length, level, 0.09, 0.18), low = filter('lowpass', Math.min(2000, freq * 3.2), out, 1);
    out.connect(synths);
    send(out, room, 0.6);
    for (const detune of [-6, 6]) vibrato(oscillator('sawtooth', freq, at, end, low, detune), at, end, 5, 0.005, 0.35);
  };
  const organPipes = c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.7, 0.45, 0.35, 0, 0.2, 0, 0.14]));
  const organ = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.08;
    const out = shape(at, length, level, 0.01, 0.05);
    out.connect(synths);
    send(out, room, 0.3);
    for (const [detune, side] of [[-4, -0.4], [4, 0.4]] as const) {
      const o = new OscillatorNode(c, { frequency: freq, detune, periodicWave: organPipes });
      o.connect(pan(side, out)); o.start(at); o.stop(end);
      vibrato(o, at, end, 6.4, 0.004, 0);
    }
  };
  /** Breath and a nearly pure tone. */
  const flute = (freq: number, at: number, length: number, level: number) => {
    const end = at + length + 0.1;
    const out = shape(at, length, level, 0.05, 0.08);
    out.connect(synths);
    send(out, room, 0.5); send(out, echo, 0.14);
    for (const [type, mult, g] of [['sine', 1, 1], ['triangle', 2, 0.14]] as const) vibrato(oscillator(type, freq * mult, at, end, gain(g, out)), at, end, 5.3, 0.009, 0.16);
    const breath = new AudioBufferSourceNode(c, { buffer: buffer('breath', () => { const n = dice(77); return fill(2, () => n()); }), loop: true });
    breath.connect(filter('bandpass', freq * 2, gain(0.12, out), 4)); breath.start(at); breath.stop(end);
  };
  /** Short bowed strings, for driving figures. */
  const stacc = (freq: number, at: number, length: number, level: number) => {
    const held = Math.min(length, 0.22), end = at + held + 0.1;
    const out = shape(at, held, level, 0.008, 0.08), low = filter('lowpass', 2800, out);
    out.connect(synths);
    send(out, room, 0.35);
    for (const [detune, side] of [[-10, -0.6], [0, 0], [10, 0.6]] as const) oscillator('sawtooth', freq, at, end, pan(side, low), detune);
  };
  /** A lead guitar: held, bent into and shaken, through its own amp. */
  const soloAmp = gain(0.075, ducked);
  send(soloAmp, room, 0.2); send(soloAmp, echo, 0.25);
  const soloIn = filter('highpass', 220, gain(2, shaper((x) => Math.tanh((x + 0.03) * 6) - Math.tanh(0.18), filter('peaking', 1500, filter('lowpass', 3800, soloAmp), 1, 4))));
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
  /** An unamplified guitar, doubled a hair apart. */
  const clean = (freq: number, at: number, length: number, level: number) => {
    const b = buffer(`c${freq.toFixed(1)}`, () => string(freq, 2.2, 0.9975, 0.55, 41));
    for (const [side, late] of [[-0.5, 0], [0.5, 0.012]] as const) {
      const g = play(b, at + late, level, pan(side, synths), Math.max(length, 0.35));
      send(g, room, 0.3); send(g, echo, 0.1);
    }
  };
  const tuned = (kind: 'piano' | 'bell' | 'mallet', freq: number, at: number, length: number, level: number) => {
    const b = buffer(`${kind}${freq.toFixed(1)}`, () => struck(freq, kind === 'mallet' ? 0.9 : 2.8, kind === 'piano' ? PIANO : kind === 'bell' ? BELL : MALLET, kind === 'piano' ? 0.35 : 0.2));
    const g = play(b, at, level, pan(kind === 'piano' ? 0.1 : -0.3, synths), kind === 'piano' ? Math.max(length, 0.2) + 0.15 : undefined);
    send(g, room, 0.4); send(g, echo, kind === 'piano' ? 0.08 : 0.2);
  };
  /** Deep electronic bass. */
  const sub = (freq: number, at: number, length: number, level: number) => {
    const out = shape(at, length, level, 0.006, 0.06);
    out.connect(bassBus);
    const o = oscillator('sine', freq, at, at + length + 0.1, out);
    o.frequency.setValueAtTime(freq * 1.6, at); o.frequency.exponentialRampToValueAtTime(freq, at + 0.045);
    oscillator('triangle', freq * 2, at, at + length + 0.1, gain(0.18, out));
  };
  const squelch = shaper((x) => Math.tanh(x * 3) * 0.6, gain(0.5, ducked));
  /** A squelching resonant bass. */
  const acid = (freq: number, at: number, length: number, level: number) => {
    const out = shape(at, length, level, 0.004, 0.025), low = new BiquadFilterNode(c, { type: 'lowpass', frequency: 2600, Q: 14 });
    low.frequency.setValueAtTime(freq * 18, at); low.frequency.exponentialRampToValueAtTime(freq * 2.2, at + 0.16);
    low.connect(out).connect(squelch);
    oscillator('sawtooth', freq, at, at + length + 0.05, low);
  };
  const synth = (freq: number, at: number, length: number, level: number) => {
    const out = shape(at, length, level, 0.005, 0.04), low = new BiquadFilterNode(c, { type: 'lowpass', frequency: 1700, Q: 4 });
    low.frequency.setValueAtTime(1900, at); low.frequency.setTargetAtTime(420, at + 0.01, 0.08);
    low.connect(out).connect(bassBus);
    oscillator('sawtooth', freq, at, at + length + 0.06, low, -7); oscillator('sawtooth', freq, at, at + length + 0.06, low, 7);
    oscillator('square', freq / 2, at, at + length + 0.06, gain(0.6, low));
  };

  const chords = section.chords.split(' ').map((word) => ({ root: parseInt(word, 10) + (section.lift ?? 0), third: word.endsWith('M') ? 4 : word.endsWith('m') ? 3 : 7 }));
  const lines = section.lines.map((line) => {
    const { list, steps } = notes(line.track, meter);
    return { line, steps, at: new Map<number, Note>(list.map((n) => [n.step, n])) };
  });
  const beats = Object.entries(section.drums).map(([letter, pattern]) => [letter, pattern!.replace(/[ ,]/g, '')] as const);
  const previous = new Map<Line['voice'], number>();

  const play1 = (letter: string, at: number, i: number, soft: number, loose: number, chord: (typeof chords)[number]) => {
    const quarter = i % 4 === 0;
    switch (letter) {
      case 'k': hit('kick', at, 0.9 * soft); ducked.gain.setValueAtTime(0.65, at); ducked.gain.setTargetAtTime(1, at + 0.02, 0.07); break;
      case 'e': hit('k808', at, 0.85 * soft); ducked.gain.setValueAtTime(0.55, at); ducked.gain.setTargetAtTime(1, at + 0.02, 0.1); break;
      case 's': hit('snare', at, (0.55 + loose * 0.05) * soft, 0, 0.35); break;
      case 'h': hit(meter === 16 && i % 8 === 6 ? 'open' : 'hat', at, ((quarter ? 0.17 : 0.09) + loose * 0.025) * soft, 0.35); break;
      case 'o': hit('open', at, 0.14 * soft, 0.4); break;
      case 'b': hit('boot', at, 0.42 * soft, -0.45, 0.4); hit('boot', at + 0.014, 0.35 * soft, 0.45, 0.4); break;
      case 'R': hit('roll', at, (0.13 + (quarter ? 0.09 : 0) + loose * 0.02) * soft, -0.2, 0.35); break;
      case 'w': hit(i % 4 ? 'high' : 'low', at, (0.3 + loose * 0.05) * soft, i % 4 ? 0.5 : -0.5, 0.35); break;
      case 't': hit('taiko', at, 0.7 * soft, i % 8 ? 0.25 : -0.15, 0.45); break;
      case 'c': hit('clap', at, 0.34 * soft, 0.1, 0.3); break;
      case 'r': hit('rim', at, 0.32 * soft, -0.25, 0.25); break;
      case 'm': hit('tom', at, 0.45 * soft, (i % 8) / 8 - 0.45, 0.3); break;
      case 'a': hit('anvil', at, 0.28 * soft, 0.3, 0.35); break;
      case 'z': hit('shaker', at, ((quarter ? 0.2 : 0.12) + loose * 0.02) * soft, -0.4, 0.1); break;
      case 'd': hit('ride', at, (quarter ? 0.2 : 0.13) * soft, 0.4, 0.15); break;
      case 'u': hit('brush', at, (0.3 + loose * 0.04) * soft, 0.15, 0.3); break;
      case 'g': hit('glitch', at, 0.25 * soft, (i % 4) / 2 - 0.75, 0.1); break;
      case 'S': {
        // An orchestral blow: brass over the whole range, with a drum under it.
        for (const n of [12, 24, 31, 36]) brass(hz(chord.root + n), at, beat * 3, 0.07);
        brass(hz(chord.root + 36 + chord.third), at, beat * 3, 0.05);
        hit('taiko', at, 0.6, 0, 0.5);
      }
    }
  };

  const offset = fromBar * meter;
  for (let t = 0; t < bars * meter; t++) {
    const s = offset + t, count = first + t, i = s % meter, bar = Math.floor(s / meter), chord = chords[bar % chords.length]!;
    // A human hand is never exactly on the grid, or exactly as hard.
    const loose = (((count * 7919) % 13) - 6) / 6;
    const at = t * beat + 0.02 + loose * 0.003 + (i % 2 ? score.swing * beat : 0);

    if (s === 0 && section.crash) { hit('crash', at, 0.2, -0.3, 0.25); hit('crash', at + 0.008, 0.14, 0.4, 0.25); }
    for (const [letter, pattern] of beats) {
      const mark = pattern[s % pattern.length];
      if (mark === 'x' || mark === 'o') play1(letter, at, i, mark === 'o' ? 0.45 : 1, loose, chord);
    }
    if (section.fill && bar === section.bars - 1 && i >= meter - 4) hit('low', at, 0.25 + (i - meter + 4) * 0.09, (i - meter + 4) / 2 - 0.75, 0.3);

    // The held chord under each bar.
    if (i === 0) {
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
          // One sixteenth is a palm-muted chug; anything longer is a chord left to ring until it is stopped.
          const open = note.length > 1;
          amps.forEach((amp, side) => {
            const three = buffer(`g${hz(pitch).toFixed(1)}-${side}-${open}`, () => {
              const strung = [12, 19, 24].map((up, k) => string(hz(pitch + up) * (1 + (side - 0.5) * 0.003), open ? 3.5 : 0.3, open ? 0.9995 : 0.965, open ? 0.65 : 0.45, 101 + k * 7 + side * 31));
              return strung[0]!.map((x, j) => (x + strung[1]![j]! + strung[2]![j]!) * 0.4);
            });
            play(three, at + side * 0.009, (open ? 0.85 : 1) * v, amp, note.length * beat * (open ? 0.96 : 0.85));
          });
          break;
        }
        case 'bass': {
          const held = note.length * beat * 0.92;
          play(buffer(`b${hz(pitch).toFixed(1)}`, () => string(hz(pitch + 12), 3.5, 0.998, 0.4, 5)), at, 0.8 * v, bassBus, held);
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
          const out = shape(at, beat * 0.7, 0.045 * v, 0.004, 0.05), low = filter('lowpass', 900 + 3200 * swell, out, 6);
          out.connect(pan(i % 2 ? 0.45 : -0.45, synths));
          send(out, echo, 0.15); send(out, room, 0.12);
          for (const detune of [-8, 8]) oscillator('sawtooth', hz(pitch + 36), at, at + beat + 0.06, low, detune);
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
          // A longer note is held by plucking again, as on a lute.
          const b = buffer(`p${hz(pitch).toFixed(1)}`, () => string(hz(pitch + 36), 1.4, 0.995, 0.8, 9));
          const times = note.length > 2 ? Math.floor(note.length / 2) : 1;
          for (let k = 0; k < times; k++) {
            const g = play(b, at + k * beat * 2, (k ? 0.13 : 0.24) * v, pan(-0.25, synths), beat * (k === times - 1 ? 5 : 2));
            send(g, echo, 0.18); send(g, room, 0.4);
          }
        }
      }
    }
  }
  return c.startRendering();
}

/** The final glue over the whole loop. It is fed the end before the start, so it arrives already settled. */
async function glue(left: Float32Array, right: Float32Array): Promise<AudioBuffer> {
  const length = left.length, before = RATE * 3, lag = Math.round(RATE * 0.006);
  const c = new OfflineAudioContext(2, before + length + lag, RATE);
  const input = new AudioBuffer({ numberOfChannels: 2, length: before + length + lag, sampleRate: RATE });
  [left, right].forEach((side, ch) => {
    const d = input.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = side[(i - before + length) % length]!;
  });
  const source = new AudioBufferSourceNode(c, { buffer: input });
  source.connect(new DynamicsCompressorNode(c, { threshold: -18, ratio: 2, attack: 0.015, release: 0.22, knee: 10 })).connect(c.destination);
  source.start();
  const out = await c.startRendering();
  const trimmed = new AudioBuffer({ numberOfChannels: 2, length, sampleRate: RATE });
  for (let ch = 0; ch < 2; ch++) trimmed.copyToChannel(out.getChannelData(ch).subarray(before + lag), ch);
  return trimmed;
}

/** Every song is set to this loudness, that of the approved samples. */
const LOUDNESS = -14.7;

/** Loudness the way broadcast meters hear it (ITU-R BS.1770), close enough to match songs to each other. */
async function loudness(audio: AudioBuffer): Promise<number> {
  const c = new OfflineAudioContext(2, audio.length, RATE);
  const source = new AudioBufferSourceNode(c, { buffer: audio });
  // The Q of a high-pass is in decibels here.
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
  // Silence does not count, and neither does what lies far under the rest.
  const heardAtAll = blocks.filter((p) => lufs(p) > -70);
  const gate = lufs(mean(heardAtAll)) - 10;
  return lufs(mean(heardAtAll.filter((p) => lufs(p) > gate)));
}

/** Renders a piece to a stereo loop. */
export async function renderStudio(score: Score): Promise<AudioBuffer> {
  prepare();
  cache.clear();
  const beat = 60 / score.tempo / 4;
  const jobs: { section: Section; from: number; bars: number; first: number }[] = [];
  let step = 0;
  for (const section of score.sections) {
    for (let from = 0; from < section.bars; from += 4) {
      const bars = Math.min(4, section.bars - from);
      // Only the last piece of a section fills into the next.
      jobs.push({ section, from, bars, first: step });
      step += bars * score.meter;
    }
  }
  const length = Math.round(step * beat * RATE);
  const left = new Float32Array(length), right = new Float32Array(length);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++]!;
      const part = await chunk(score, job.section, job.from, job.bars, job.first);
      const at = Math.round(job.first * beat * RATE);
      [left, right].forEach((side, ch) => {
        const d = part.getChannelData(ch);
        for (let i = 0; i < d.length; i++) side[(at + i) % length] = side[(at + i) % length]! + d[i]!;
      });
    }
  };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(8, navigator.hardwareConcurrency - 2)) }, worker));

  const out = await glue(left, right);
  // Set the loudness, then round off only the tallest peaks.
  const sides = [out.getChannelData(0), out.getChannelData(1)];
  const level = 10 ** ((LOUDNESS - await loudness(out)) / 20), knee = 0.6, ceiling = 0.89;
  for (const d of sides) {
    for (let i = 0; i < d.length; i++) {
      const v = d[i]! * level, size = Math.abs(v);
      d[i] = size <= knee ? v : Math.sign(v) * (knee + (ceiling - knee) * Math.tanh((size - knee) / (ceiling - knee)));
    }
  }
  return out;
}
