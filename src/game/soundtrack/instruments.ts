/**
 * Instruments made from first principles, no recordings. Four ways of making sound cover them: held tones (winds,
 * brass, bows, voices, organs, pads), plucked strings, struck bars and skins, and frequency modulation. Pitches are
 * MIDI numbers (60 is middle C). Each instrument knows its range and its seat on the stage.
 */
import { RATE, TAU, biquad, decay, dice, fill, noise, white } from './dsp.ts';

type Triple = readonly [number, number, number];

interface Seat {
  /** Lowest, usual and highest note. */
  lo: number; mid: number; hi: number;
  pan?: number; /** How wide a section spreads. */ width?: number; /** Distance: how much of the hall it gets. */ far?: number;
  echo?: number; chorus?: number; high?: number;
  /** Bumps and dips of the body or bell: frequency, sharpness, decibels. */
  body?: readonly Triple[];
}
export interface Held extends Seat {
  kind: 'held';
  /** Loudness of each harmonic, or a plain oscillator shape. */
  wave: readonly number[] | OscillatorType;
  players?: number; spread?: number; attack?: number; release?: number;
  /** Vibrato: speed, depth in cents, seconds before it starts. */
  vib?: Triple;
  /** Brightness over the note, as multiples of the pitch: at the start, at its brightest, afterwards; and the rise time. */
  low?: readonly [number, number, number, number]; q?: number; ceiling?: number;
  /** A mouth: bands that sound side by side. */
  vowel?: readonly Triple[];
  /** Breath or bow noise: multiple of the pitch, sharpness, loudness. */
  breath?: Triple; chiff?: number;
  /** Semitones the note starts off pitch, and seconds to arrive. */
  scoop?: readonly [number, number]; glide?: number;
  tremolo?: readonly [number, number]; swell?: number;
  /** Extra voices at other pitches: ratio, loudness. */
  stack?: readonly (readonly [number, number])[];
  /** Overtone singing: harmonics picked out one after another. */
  sings?: readonly number[];
  /** A slow wobble of the filter, per second. */
  wobble?: number;
}
export interface Plucked extends Seat {
  kind: 'plucked';
  /** Seconds to die away, how hard the strike is, and where along the string. */
  ring: number; bright: number; position?: number; seconds: number;
  /** Strings struck together: pitch ratio, loudness. */
  courses?: readonly (readonly [number, number])[];
  /** Stops when the written note ends. */
  damped?: boolean;
  /** Struck again and again at this interval, for long notes. */
  repeat?: number;
  /** A flat bridge that makes the string snarl. */
  buzz?: number;
  click?: number;
}
export interface Struck extends Seat {
  kind: 'struck';
  /** Pitch ratio, loudness, seconds to die. */
  partials: readonly Triple[];
  seconds: number; click?: number; clickHz?: number; /** Detuned twin, for shimmer. */ beat?: number;
  tremolo?: readonly [number, number]; damped?: boolean;
}
export interface Fm extends Seat {
  kind: 'fm';
  ratio: number; index: number; fade: number; floor: number;
  attack: number; die: number; sustain: number; release: number;
  ping?: Triple; players?: number; spread?: number;
}
export type Instrument = Held | Plucked | Struck | Fm;

type Of<T extends Instrument> = Omit<T, 'kind'>;
const held = (o: Of<Held>): Held => ({ kind: 'held', ...o });
const plucked = (o: Of<Plucked>): Plucked => ({ kind: 'plucked', ...o });
const struck = (o: Of<Struck>): Struck => ({ kind: 'struck', ...o });
const fm = (o: Of<Fm>): Fm => ({ kind: 'fm', ...o });
const range = (lo: number, mid: number, hi: number) => ({ lo, mid, hi });

// ---- Brass ----
const TRUMPET = [1, 0.92, 0.84, 0.7, 0.56, 0.42, 0.31, 0.22, 0.15, 0.1, 0.07, 0.05] as const;
const HORN = [1, 0.72, 0.42, 0.26, 0.15, 0.09, 0.05, 0.03] as const;
const TROMBONE = [1, 0.96, 0.82, 0.66, 0.46, 0.31, 0.2, 0.13, 0.08, 0.05] as const;
const LOWBRASS = [1, 0.75, 0.4, 0.22, 0.12, 0.06, 0.03] as const;
const brass = (o: Partial<Of<Held>> & Pick<Held, 'lo' | 'mid' | 'hi' | 'wave'>) => held({ attack: 0.05, release: 0.14, low: [1.5, 9, 5, 0.07], vib: [5.2, 9, 0.25], scoop: [-0.45, 0.05], breath: [4, 1.2, 0.04], far: 0.5, ...o });

// ---- Winds ----
const wind = (o: Partial<Of<Held>> & Pick<Held, 'lo' | 'mid' | 'hi' | 'wave'>) => held({ attack: 0.05, release: 0.12, vib: [5.3, 13, 0.18], far: 0.45, ...o });
const FLUTE = [1, 0.2, 0.07, 0.025] as const;
const CLARINET = [1, 0.05, 0.75, 0.08, 0.5, 0.1, 0.28, 0.09, 0.14, 0.07, 0.07] as const;
const OBOE = [0.4, 0.65, 1, 0.82, 0.46, 0.27, 0.22, 0.16, 0.11, 0.08] as const;
const BASSOON = [0.45, 0.85, 1, 0.62, 0.36, 0.22, 0.15, 0.09, 0.05] as const;
const SAX = [1, 0.66, 0.52, 0.36, 0.3, 0.2, 0.15, 0.1, 0.08, 0.05] as const;
const REED = [1, 1, 0.95, 0.86, 0.8, 0.66, 0.55, 0.42, 0.32, 0.24, 0.16, 0.11] as const;

// ---- Bows ----
const BOW = [1, 0.55, 0.36, 0.27, 0.2, 0.17, 0.13, 0.11, 0.095, 0.08, 0.07, 0.06, 0.05, 0.045, 0.04] as const;
const bowed = (o: Partial<Of<Held>> & Pick<Held, 'lo' | 'mid' | 'hi'>) => held({ wave: BOW, attack: 0.09, release: 0.18, vib: [5.8, 16, 0.14], breath: [6, 0.8, 0.045], ceiling: 6500, far: 0.45, ...o });
const VIOLIN: readonly Triple[] = [[290, 2, 5], [470, 3, 4], [1100, 2, -3], [2800, 1.4, 6]];
const VIOLA: readonly Triple[] = [[230, 2, 5], [380, 3, 4], [1000, 2, -2], [2300, 1.4, 4]];
const CELLO: readonly Triple[] = [[110, 2, 4], [220, 2, 4], [420, 3, 3], [1800, 1.4, 3]];
const BASS: readonly Triple[] = [[70, 2, 4], [125, 2, 4], [260, 3, 3], [950, 1.4, 2]];

// ---- Voices ----
const AH: readonly Triple[] = [[800, 7, 1], [1150, 8, 0.6], [2900, 11, 0.28], [3900, 13, 0.15]];
const OH: readonly Triple[] = [[450, 7, 1], [800, 8, 0.55], [2830, 12, 0.12], [3800, 13, 0.08]];
const OO: readonly Triple[] = [[325, 7, 1], [700, 8, 0.3], [2700, 12, 0.06]];
const voice = (o: Partial<Of<Held>> & Pick<Held, 'lo' | 'mid' | 'hi' | 'vowel'>) => held({ wave: 'sawtooth', attack: 0.18, release: 0.4, vib: [5, 20, 0.2], breath: [3, 0.5, 0.03], far: 0.8, ...o });

const pad = (o: Partial<Of<Held>> & Pick<Held, 'lo' | 'mid' | 'hi' | 'wave'>) => held({ attack: 0.5, release: 0.7, players: 5, spread: 14, width: 0.8, far: 0.7, ...o });

const string = (o: Partial<Of<Plucked>> & Pick<Plucked, 'lo' | 'mid' | 'hi' | 'ring' | 'bright'>) => plucked({ seconds: Math.min(4, o.ring * 1.2 + 0.2), far: 0.35, position: 0.18, ...o });
const bar = (o: Partial<Of<Struck>> & Pick<Struck, 'lo' | 'mid' | 'hi' | 'partials' | 'seconds'>) => struck({ far: 0.45, click: 0.2, clickHz: 3000, ...o });

export const INSTRUMENTS = {
  // Brass
  trumpet: brass({ ...range(55, 69, 84), wave: TRUMPET, body: [[1200, 1.2, 4], [2500, 1.5, 3]], pan: 0.2 }),
  trumpets: brass({ ...range(55, 68, 82), wave: TRUMPET, players: 5, spread: 13, width: 0.4, pan: 0.25, body: [[1200, 1.2, 3], [2500, 1.5, 3]] }),
  cornet: brass({ ...range(55, 67, 80), wave: [1, 0.8, 0.6, 0.45, 0.3, 0.2, 0.12, 0.07], body: [[900, 1.2, 4]], pan: 0.15 }),
  mutedTrumpet: brass({ ...range(57, 69, 84), wave: [0.25, 0.5, 0.9, 1, 0.9, 0.7, 0.5, 0.35, 0.22, 0.14], high: 550, body: [[1800, 3, 8]], pan: 0.3, far: 0.35 }),
  flugelhorn: brass({ ...range(53, 65, 79), wave: [1, 0.55, 0.28, 0.14, 0.07, 0.04], body: [[650, 1, 3]], attack: 0.08, pan: -0.15 }),
  frenchHorn: brass({ ...range(41, 57, 72), wave: HORN, body: [[450, 1.4, 5]], low: [1.2, 4.5, 3, 0.12], attack: 0.1, pan: -0.35, far: 0.65 }),
  frenchHorns: brass({ ...range(41, 57, 72), wave: HORN, body: [[450, 1.4, 5]], low: [1.2, 4.5, 3, 0.12], attack: 0.11, players: 5, spread: 11, width: 0.35, pan: -0.35, far: 0.65 }),
  trombone: brass({ ...range(40, 53, 67), wave: TROMBONE, body: [[520, 1.2, 4], [1500, 1.5, 2]], pan: 0.35 }),
  trombones: brass({ ...range(40, 52, 65), wave: TROMBONE, body: [[520, 1.2, 4], [1500, 1.5, 2]], players: 4, spread: 12, width: 0.3, pan: 0.4 }),
  bassTrombone: brass({ ...range(34, 45, 58), wave: TROMBONE, body: [[320, 1.2, 4]], players: 2, spread: 7, pan: 0.4 }),
  euphonium: brass({ ...range(40, 52, 65), wave: LOWBRASS, body: [[380, 1.2, 4]], attack: 0.08, pan: 0.15 }),
  tuba: brass({ ...range(28, 38, 52), wave: LOWBRASS, body: [[230, 1.4, 4]], low: [1.5, 7, 5, 0.09], attack: 0.07, pan: 0.2, far: 0.4 }),
  brassSection: brass({ ...range(43, 60, 76), wave: TROMBONE, players: 7, spread: 15, width: 0.75, body: [[900, 0.8, 3], [2400, 1.4, 2]], stack: [[0.5, 0.45]] }),

  // Woodwinds and reeds
  piccolo: wind({ ...range(74, 86, 98), wave: [1, 0.1, 0.03], breath: [1, 6, 0.07], chiff: 0.35, pan: -0.15 }),
  fife: wind({ ...range(72, 82, 94), wave: [1, 0.22, 0.12, 0.05], breath: [2, 3, 0.09], chiff: 0.5, vib: [6, 8, 0.2], pan: -0.3 }),
  flute: wind({ ...range(60, 74, 91), wave: FLUTE, breath: [2, 4, 0.12], chiff: 0.6, pan: -0.1 }),
  flutes: wind({ ...range(60, 74, 89), wave: FLUTE, players: 3, spread: 9, width: 0.35, breath: [2, 4, 0.08], chiff: 0.35, pan: -0.15 }),
  altoFlute: wind({ ...range(55, 67, 81), wave: [1, 0.3, 0.09, 0.03], breath: [2, 3, 0.2], chiff: 0.5, attack: 0.08, pan: -0.2 }),
  recorder: wind({ ...range(65, 76, 89), wave: [1, 0.05, 0.14, 0.02, 0.04], chiff: 0.7, breath: [3, 3, 0.05], vib: [5, 5, 0.3], pan: 0.1 }),
  ocarina: wind({ ...range(65, 76, 88), wave: [1, 0.02, 0.05], breath: [1, 12, 0.07], vib: [5.5, 14, 0.15] }),
  panFlute: wind({ ...range(60, 72, 86), wave: [1, 0.04, 0.2, 0.02, 0.06], breath: [1, 5, 0.4], chiff: 1, attack: 0.06, scoop: [-0.3, 0.06], pan: 0.25, far: 0.65 }),
  shakuhachi: wind({ ...range(55, 69, 84), wave: [1, 0.42, 0.16, 0.08, 0.04], breath: [2, 1.5, 0.35], chiff: 1.2, scoop: [-1.2, 0.16], vib: [4.6, 34, 0.35], attack: 0.09, far: 0.7 }),
  bansuri: wind({ ...range(60, 72, 86), wave: [1, 0.26, 0.1, 0.03], breath: [2, 3, 0.18], chiff: 0.4, glide: 0.09, vib: [5.4, 22, 0.2], pan: -0.2, far: 0.6 }),
  ney: wind({ ...range(57, 69, 84), wave: [1, 0.5, 0.24, 0.13, 0.06], breath: [2, 2, 0.42], body: [[1000, 2, 4]], glide: 0.08, scoop: [-0.5, 0.1], vib: [5, 26, 0.25], attack: 0.08, pan: -0.25, far: 0.7 }),
  clarinet: wind({ ...range(50, 65, 86), wave: CLARINET, body: [[1500, 1.5, 3]], vib: [5, 5, 0.3], breath: [3, 1.5, 0.035], pan: 0.1 }),
  clarinets: wind({ ...range(50, 64, 82), wave: CLARINET, players: 3, spread: 9, width: 0.3, body: [[1500, 1.5, 3]], vib: [5, 5, 0.3], pan: 0.2 }),
  bassClarinet: wind({ ...range(34, 46, 62), wave: CLARINET, body: [[900, 1.5, 3]], vib: [4.6, 5, 0.3], breath: [4, 1, 0.04], pan: 0.3 }),
  oboe: wind({ ...range(58, 72, 88), wave: OBOE, body: [[1100, 2.5, 6], [2700, 2.5, 4]], high: 250, pan: -0.05 }),
  englishHorn: wind({ ...range(52, 64, 77), wave: OBOE, body: [[950, 2.5, 6], [2200, 2.5, 3]], high: 160, attack: 0.07, pan: 0.05 }),
  bassoon: wind({ ...range(34, 48, 67), wave: BASSOON, body: [[450, 2, 6], [1150, 2.5, 4]], vib: [5, 8, 0.3], pan: 0.3 }),
  contrabassoon: wind({ ...range(28, 36, 48), wave: BASSOON, body: [[230, 2, 5]], attack: 0.08, pan: 0.35 }),
  altoSax: wind({ ...range(49, 64, 80), wave: SAX, body: [[800, 1.5, 4], [2000, 2, 3]], breath: [3, 1, 0.1], scoop: [-0.6, 0.08], vib: [5, 22, 0.25], pan: -0.2, far: 0.35 }),
  tenorSax: wind({ ...range(44, 56, 72), wave: SAX, body: [[560, 1.5, 4], [1500, 2, 3]], breath: [3, 1, 0.14], scoop: [-0.7, 0.1], vib: [4.8, 24, 0.3], pan: 0.2, far: 0.35 }),
  duduk: wind({ ...range(48, 60, 72), wave: [1, 0.16, 0.58, 0.13, 0.32, 0.11, 0.13, 0.05], body: [[600, 2.5, 6], [1400, 2.5, 4]], breath: [3, 1, 0.07], glide: 0.12, scoop: [-0.7, 0.18], vib: [5.2, 38, 0.3], attack: 0.14, release: 0.22, far: 0.7 }),
  zurna: wind({ ...range(60, 72, 86), wave: REED, body: [[1600, 2.5, 7], [3000, 3, 5]], high: 350, glide: 0.05, vib: [6.4, 36, 0.12], attack: 0.025, pan: 0.3 }),
  shehnai: wind({ ...range(58, 70, 84), wave: REED, body: [[1200, 2, 6], [2600, 3, 3]], high: 250, glide: 0.1, vib: [5.8, 40, 0.18], attack: 0.05, pan: -0.3 }),
  bagpipes: wind({ ...range(62, 72, 81), wave: [1, 0.9, 0.7, 0.86, 0.52, 0.46, 0.4, 0.27, 0.2, 0.15], body: [[900, 2, 4], [2300, 2, 4]], high: 300, vib: [5, 3, 0.5], attack: 0.015, release: 0.04, players: 2, spread: 7, far: 0.6 }),
  harmonica: wind({ ...range(55, 69, 84), wave: [1, 0.62, 0.82, 0.5, 0.4, 0.26, 0.2, 0.12], players: 2, spread: 11, tremolo: [5.5, 0.28], body: [[1500, 1.5, 3]], breath: [3, 1, 0.07], scoop: [-0.4, 0.08], pan: -0.35 }),
  accordion: wind({ ...range(48, 64, 81), wave: REED, players: 3, spread: 13, width: 0.4, low: [6, 8, 7, 0.1], body: [[800, 1, 3]], high: 130, tremolo: [3, 0.1], vib: [5, 3, 0.4], far: 0.3 }),
  bandoneon: wind({ ...range(45, 60, 77), wave: [1, 0.6, 0.8, 0.45, 0.5, 0.25, 0.28, 0.15, 0.12], players: 2, spread: 8, stack: [[2, 0.35]], body: [[600, 1.5, 4]], swell: 0.4, attack: 0.06, pan: 0.25, far: 0.35 }),

  // Bowed strings
  violin: bowed({ ...range(55, 72, 91), body: VIOLIN, pan: -0.35 }),
  violins: bowed({ ...range(55, 72, 91), body: VIOLIN, players: 7, spread: 13, width: 0.4, pan: -0.5, attack: 0.16, release: 0.3 }),
  viola: bowed({ ...range(48, 62, 79), body: VIOLA, pan: -0.1 }),
  violas: bowed({ ...range(48, 62, 77), body: VIOLA, players: 5, spread: 12, width: 0.3, pan: 0.15, attack: 0.16, release: 0.3 }),
  cello: bowed({ ...range(36, 52, 69), body: CELLO, vib: [5.3, 18, 0.18], ceiling: 4500, pan: 0.3 }),
  cellos: bowed({ ...range(36, 50, 65), body: CELLO, players: 5, spread: 11, width: 0.3, ceiling: 4500, pan: 0.45, attack: 0.18, release: 0.32 }),
  contrabass: bowed({ ...range(28, 38, 52), body: BASS, vib: [4.8, 10, 0.3], ceiling: 2600, pan: 0.5, attack: 0.14 }),
  contrabasses: bowed({ ...range(28, 36, 50), body: BASS, players: 4, spread: 10, width: 0.2, ceiling: 2600, pan: 0.55, attack: 0.18 }),
  tremoloStrings: bowed({ ...range(48, 64, 84), body: VIOLIN, players: 6, spread: 15, width: 0.8, tremolo: [12.5, 0.75], vib: [5, 4, 0.2], attack: 0.3, release: 0.3, breath: [6, 0.8, 0.09] }),
  spiccato: bowed({ ...range(43, 62, 79), body: VIOLIN, players: 6, spread: 12, width: 0.7, attack: 0.012, release: 0.09, vib: [5, 0, 0.5], breath: [5, 0.8, 0.12] }),
  stringHarmonics: bowed({ ...range(76, 86, 96), wave: [1, 0.06, 0.02], players: 5, spread: 9, width: 0.8, attack: 0.5, release: 0.6, breath: [2, 1, 0.06], far: 0.8 }),
  erhu: bowed({ ...range(57, 70, 86), wave: [1, 0.75, 0.55, 0.42, 0.28, 0.2, 0.13, 0.09], body: [[450, 3, 5], [1100, 3, 6], [2600, 3, 3]], high: 220, glide: 0.1, vib: [6.2, 36, 0.14], pan: 0.2, far: 0.55 }),
  kamancheh: bowed({ ...range(53, 66, 81), body: [[600, 3, 7], [1300, 3, 5]], high: 200, glide: 0.07, scoop: [-0.6, 0.09], vib: [5.6, 30, 0.18], breath: [4, 1, 0.13], pan: -0.3, far: 0.6 }),

  // Voices
  soprano: voice({ ...range(62, 74, 84), vowel: AH, vib: [5.6, 34, 0.18], attack: 0.1, pan: -0.1 }),
  sopranos: voice({ ...range(60, 72, 81), vowel: AH, players: 5, spread: 14, width: 0.7 }),
  altos: voice({ ...range(55, 64, 72), vowel: OO, players: 5, spread: 13, width: 0.6, pan: -0.2 }),
  tenors: voice({ ...range(48, 59, 69), vowel: OH, players: 5, spread: 13, width: 0.5, pan: 0.25 }),
  maleChoir: voice({ ...range(40, 52, 64), vowel: OH, players: 6, spread: 15, width: 0.8 }),
  monks: voice({ ...range(36, 43, 52), vowel: OO, players: 4, spread: 9, width: 0.5, attack: 0.3, vib: [4, 7, 0.5] }),
  boysChoir: voice({ ...range(64, 72, 79), vowel: [[600, 8, 1], [1600, 9, 0.4], [3100, 12, 0.25]], players: 4, spread: 9, width: 0.6, vib: [5.2, 9, 0.3] }),
  throatSinger: held({ ...range(36, 40, 47), wave: 'sawtooth', attack: 0.4, release: 0.5, players: 2, spread: 5, body: [[300, 1, 3]], ceiling: 3000, sings: [8, 9, 10, 12, 10, 8, 9, 6], vib: [4, 5, 1], far: 0.75 }),
  vocoder: held({ ...range(43, 55, 69), wave: 'sawtooth', players: 3, spread: 10, width: 0.7, attack: 0.08, release: 0.3, vowel: [[500, 6, 1], [1400, 7, 0.8], [2500, 9, 0.5]], wobble: 2.2, far: 0.55, echo: 0.2 }),

  // Organs
  churchOrgan: held({ ...range(36, 60, 84), wave: [1, 0.72, 0.45, 0.42, 0, 0.24, 0, 0.3, 0, 0, 0, 0.12, 0, 0, 0, 0.1], players: 2, spread: 4, width: 0.6, stack: [[0.5, 0.5]], attack: 0.04, release: 0.25, far: 0.85 }),
  reedOrgan: held({ ...range(43, 60, 79), wave: CLARINET, players: 2, spread: 9, stack: [[2, 0.25]], low: [8, 8, 8, 0.1], attack: 0.09, release: 0.15, far: 0.4 }),
  drawbarOrgan: held({ ...range(43, 62, 84), wave: [1, 0.8, 0.6, 0.5, 0, 0.35, 0, 0.3], stack: [[0.5, 0.6]], attack: 0.008, release: 0.04, vib: [6.7, 7, 0], chorus: 0.6, far: 0.3 }),
  harmonium: held({ ...range(43, 57, 74), wave: SAX, players: 3, spread: 8, width: 0.4, low: [7, 9, 8, 0.1], high: 100, tremolo: [3.6, 0.12], attack: 0.12, release: 0.2, far: 0.45 }),

  // Pads and electronic voices
  warmPad: pad({ ...range(43, 60, 76), wave: 'sawtooth', low: [3, 6, 4, 0.8], ceiling: 3000, chorus: 0.5 }),
  glassPad: pad({ ...range(55, 70, 86), wave: [1, 0, 0.35, 0, 0.18, 0, 0.1, 0, 0.06], stack: [[2.003, 0.3]], echo: 0.2, chorus: 0.4 }),
  pwmPad: pad({ ...range(43, 58, 74), wave: 'square', spread: 18, low: [2, 7, 3.5, 1.2], q: 2, ceiling: 3500, chorus: 0.7 }),
  darkPad: pad({ ...range(31, 43, 57), wave: 'sawtooth', spread: 20, low: [2, 3, 2.5, 1], q: 1.5, ceiling: 900, stack: [[0.5, 0.4]], attack: 0.9 }),
  airPad: pad({ ...range(55, 67, 81), wave: 'sine', breath: [1, 30, 3], stack: [[2, 0.2]], attack: 0.8, release: 1 }),
  shimmerPad: pad({ ...range(64, 76, 88), wave: [1, 0.4, 0.15, 0.08], stack: [[2.005, 0.35], [3.01, 0.12]], tremolo: [4.2, 0.3], echo: 0.35, chorus: 0.5 }),
  supersaw: held({ ...range(52, 67, 84), wave: 'sawtooth', players: 7, spread: 26, width: 0.85, attack: 0.02, release: 0.18, ceiling: 7500, echo: 0.2, far: 0.35, vib: [5.5, 6, 0.3] }),
  softLead: held({ ...range(55, 69, 84), wave: 'triangle', players: 2, spread: 8, stack: [[2, 0.18]], glide: 0.07, vib: [5.4, 18, 0.2], attack: 0.03, release: 0.2, echo: 0.3, far: 0.4 }),
  theremin: held({ ...range(55, 69, 84), wave: [1, 0.1, 0.04], glide: 0.2, vib: [5.8, 45, 0.1], attack: 0.14, release: 0.3, echo: 0.2, far: 0.7 }),
  glassHarmonica: held({ ...range(60, 74, 88), wave: [1, 0.12, 0.05, 0.02], players: 3, spread: 7, width: 0.7, stack: [[2.76, 0.12]], breath: [2, 25, 0.5], attack: 0.35, release: 0.8, tremolo: [3.1, 0.18], far: 0.8 }),
  reeseBass: held({ ...range(28, 36, 48), wave: 'sawtooth', players: 3, spread: 30, low: [8, 14, 9, 0.1], q: 3, ceiling: 1200, wobble: 0.35, attack: 0.01, release: 0.08, far: 0.05 }),
  wobbleBass: held({ ...range(28, 36, 48), wave: 'square', players: 2, spread: 12, low: [6, 12, 8, 0.05], q: 7, ceiling: 1500, wobble: 5, stack: [[0.5, 0.5]], attack: 0.008, release: 0.06, far: 0.05 }),
  droneBass: held({ ...range(28, 35, 45), wave: [1, 0.5, 0.3, 0.2, 0.12, 0.08, 0.05], players: 3, spread: 8, stack: [[1.5, 0.3]], attack: 0.8, release: 0.8, far: 0.35 }),

  // Plucked and hammered strings
  nylonGuitar: string({ ...range(40, 55, 76), ring: 2.2, bright: 0.38, position: 0.22, body: [[110, 2, 5], [220, 2, 3], [2800, 1, -3]], pan: -0.3 }),
  steelGuitar: string({ ...range(40, 57, 79), ring: 2.8, bright: 0.75, position: 0.12, body: [[110, 2, 4], [250, 2, 2], [3500, 1, 3]], courses: [[1, 1], [1.002, 0.4]], pan: 0.35 }),
  twelveString: string({ ...range(40, 55, 76), ring: 2.8, bright: 0.7, courses: [[1, 1], [2.004, 0.6], [1.004, 0.5]], body: [[200, 2, 3], [3200, 1, 3]], chorus: 0.3, pan: -0.45 }),
  harp: string({ ...range(36, 62, 91), ring: 3, bright: 0.28, position: 0.42, body: [[280, 1.5, 3]], pan: -0.55, far: 0.6 }),
  lute: string({ ...range(43, 58, 76), ring: 1.5, bright: 0.55, courses: [[1, 1], [1.003, 0.6]], body: [[180, 2, 5], [420, 2, 3]], pan: -0.2 }),
  oud: string({ ...range(38, 52, 67), ring: 1.6, bright: 0.48, position: 0.14, courses: [[1, 1], [1.004, 0.75]], body: [[130, 2, 6], [300, 2.5, 4], [2200, 1.5, 2]], click: 0.25, pan: -0.25 }),
  saz: string({ ...range(48, 62, 79), ring: 1.6, bright: 0.82, position: 0.09, courses: [[1, 1], [1.005, 0.7], [2.003, 0.45]], body: [[400, 2, 4], [1900, 2, 4]], pan: 0.3 }),
  bouzouki: string({ ...range(45, 60, 79), ring: 1.9, bright: 0.85, courses: [[1, 1], [2.003, 0.55], [1.003, 0.5]], body: [[220, 2, 4], [2600, 1.5, 4]], pan: 0.4 }),
  mandolin: string({ ...range(55, 69, 86), ring: 0.9, bright: 0.8, courses: [[1, 1], [1.005, 0.8]], repeat: 0.082, body: [[350, 2, 4], [2600, 1.5, 3]], pan: 0.45 }),
  balalaika: string({ ...range(52, 66, 81), ring: 0.8, bright: 0.72, courses: [[1, 1], [1.006, 0.7]], repeat: 0.095, body: [[500, 2, 5]], pan: -0.4 }),
  banjo: string({ ...range(48, 62, 79), ring: 0.8, bright: 0.95, position: 0.08, body: [[500, 3, 6], [1500, 3, 5], [3200, 2, 4]], high: 200, click: 0.5, pan: 0.35 }),
  sitar: string({ ...range(48, 60, 76), ring: 3.2, bright: 0.85, position: 0.1, buzz: 1, courses: [[1, 1], [2.002, 0.2]], body: [[240, 2, 3], [2400, 1.5, 3]], glide: 0, pan: 0.2, far: 0.5 } as Partial<Of<Plucked>> & Pick<Plucked, 'lo' | 'mid' | 'hi' | 'ring' | 'bright'>),
  tanpura: string({ ...range(36, 45, 57), ring: 4, bright: 0.65, position: 0.3, buzz: 0.7, courses: [[1, 1], [1.002, 0.7]], seconds: 4, width: 0.5, far: 0.6 }),
  koto: string({ ...range(48, 64, 86), ring: 2, bright: 0.72, position: 0.08, body: [[300, 1.5, 3], [1700, 2, 3]], click: 0.4, pan: -0.15, far: 0.5 }),
  guzheng: string({ ...range(45, 64, 86), ring: 2.8, bright: 0.68, position: 0.11, courses: [[1, 1], [1.0015, 0.45]], body: [[600, 2, 3]], chorus: 0.2, pan: 0.15, far: 0.55 }),
  pipa: string({ ...range(50, 64, 81), ring: 1.1, bright: 0.8, position: 0.09, repeat: 0.07, body: [[900, 2, 4]], click: 0.4, pan: 0.25 }),
  shamisen: string({ ...range(50, 62, 77), ring: 0.55, bright: 0.98, position: 0.07, buzz: 0.5, body: [[700, 3, 6], [2000, 3, 4]], click: 0.9, damped: true, pan: -0.35 }),
  harpsichord: string({ ...range(43, 62, 84), ring: 1.9, bright: 1, position: 0.06, courses: [[1, 1], [2, 0.5]], damped: true, body: [[2800, 1, 4]], high: 150, pan: 0.2 }),
  clavinet: string({ ...range(36, 52, 72), ring: 0.9, bright: 0.9, position: 0.07, damped: true, body: [[900, 2, 4], [2400, 2, 4]], pan: -0.2, far: 0.2 }),
  santur: string({ ...range(52, 67, 88), ring: 2.8, bright: 0.7, position: 0.13, courses: [[1, 1], [1.003, 0.8], [0.998, 0.6]], click: 0.3, body: [[1200, 1.5, 3]], pan: -0.1, far: 0.55 }),
  cimbalom: string({ ...range(40, 57, 79), ring: 2.6, bright: 0.52, position: 0.14, courses: [[1, 1], [1.002, 0.8], [1.004, 0.5]], click: 0.35, body: [[500, 1.5, 3]], pan: 0.1, far: 0.5 }),
  kanun: string({ ...range(52, 67, 86), ring: 1.7, bright: 0.86, position: 0.09, courses: [[1, 1], [1.0035, 0.8], [0.997, 0.7]], repeat: 0.09, body: [[2000, 1.5, 3]], pan: 0.3 }),
  dulcimer: string({ ...range(50, 64, 81), ring: 2.2, bright: 0.58, courses: [[1, 1], [1.004, 0.7]], body: [[350, 2, 3]], pan: -0.3 }),
  kora: string({ ...range(43, 60, 79), ring: 1.8, bright: 0.62, position: 0.25, body: [[200, 2, 4], [1100, 2, 3]], click: 0.2, pan: 0.45 }),
  pizzicato: string({ ...range(48, 62, 84), ring: 0.5, bright: 0.45, position: 0.25, courses: [[1, 1], [1.006, 0.8], [0.995, 0.7]], body: VIOLIN, damped: false, width: 0.5, pan: -0.3, far: 0.5 }),
  pizzicatoBass: string({ ...range(28, 40, 55), ring: 0.8, bright: 0.34, position: 0.2, courses: [[1, 1], [1.004, 0.6]], body: CELLO, pan: 0.45 }),
  uprightBass: string({ ...range(28, 38, 55), ring: 1.4, bright: 0.28, position: 0.3, body: [[80, 2, 4], [200, 2, 3], [900, 2, 2]], damped: true, click: 0.2, far: 0.15 }),
  fretlessBass: string({ ...range(28, 38, 55), ring: 2.4, bright: 0.4, position: 0.24, courses: [[1, 1], [1.002, 0.4]], body: [[180, 2, 3], [700, 3, 4]], damped: true, chorus: 0.35, far: 0.15 }),

  // The Union's own: folk strings, the button accordion, reed and wooden pipes, and a choir of soldiers
  domra: string({ ...range(52, 66, 84), ring: 1, bright: 0.74, position: 0.16, courses: [[1, 1], [1.004, 0.7]], repeat: 0.072, body: [[420, 2, 5], [1700, 2, 3]], pan: 0.35 }),
  contrabassBalalaika: string({ ...range(28, 40, 52), ring: 1.1, bright: 0.55, position: 0.12, body: [[110, 2, 5], [600, 2, 3]], damped: true, click: 0.45, pan: 0.15, far: 0.25 }),
  gusli: string({ ...range(48, 64, 84), ring: 3, bright: 0.66, position: 0.2, courses: [[1, 1], [2.001, 0.35], [1.0018, 0.5]], body: [[320, 1.5, 3], [2400, 1.5, 3]], chorus: 0.2, pan: -0.45, far: 0.55 }),
  bayan: wind({ ...range(45, 64, 86), wave: REED, players: 3, spread: 9, width: 0.35, stack: [[0.5, 0.45], [2, 0.22]], low: [5, 9, 7, 0.09], body: [[700, 1, 3], [1800, 1.5, 2]], high: 90, vib: [5, 4, 0.35], attack: 0.045, swell: 0.3, far: 0.35, pan: -0.15 }),
  svirel: wind({ ...range(67, 79, 91), wave: [1, 0.13, 0.08, 0.02], breath: [2, 4, 0.15], chiff: 0.8, vib: [5.6, 16, 0.14], pan: 0.25 }),
  zhaleika: wind({ ...range(60, 70, 82), wave: [0.5, 0.8, 1, 0.9, 0.7, 0.55, 0.38, 0.25, 0.16], body: [[1300, 3, 7], [2900, 3, 4]], high: 300, vib: [5.8, 18, 0.15], scoop: [-0.5, 0.06], attack: 0.03, pan: -0.25 }),
  redChoir: voice({ ...range(43, 57, 69), vowel: [[650, 6, 1], [1080, 7, 0.65], [2600, 10, 0.34], [3300, 12, 0.16]], players: 7, spread: 16, width: 0.85, attack: 0.1, release: 0.3, vib: [5.1, 18, 0.2], stack: [[0.5, 0.35]] }),
  deepChoir: voice({ ...range(33, 43, 55), vowel: OH, players: 5, spread: 11, width: 0.6, attack: 0.16, vib: [4.6, 14, 0.3] }),

  // Struck bars, plates, bowls and the timpani
  glockenspiel: bar({ ...range(79, 86, 98), partials: [[1, 1, 1.5], [2.76, 0.32, 0.5], [5.4, 0.18, 0.2]], seconds: 2.2, click: 0.25, clickHz: 7000, pan: -0.4 }),
  xylophone: bar({ ...range(65, 76, 93), partials: [[1, 1, 0.2], [3, 0.38, 0.07], [6.2, 0.14, 0.03]], seconds: 0.6, click: 0.6, pan: -0.3 }),
  marimba: bar({ ...range(45, 62, 81), partials: [[1, 1, 0.55], [3.93, 0.26, 0.1], [9.2, 0.08, 0.04]], seconds: 1.4, click: 0.18, clickHz: 1500, pan: 0.3 }),
  vibraphone: bar({ ...range(53, 69, 86), partials: [[1, 1, 1.9], [3.93, 0.2, 0.45], [10, 0.05, 0.1]], seconds: 3, tremolo: [5.4, 0.45], damped: true, click: 0.12, pan: 0.25 }),
  celesta: bar({ ...range(60, 76, 93), partials: [[1, 1, 0.85], [2, 0.24, 0.45], [3, 0.12, 0.22], [4.1, 0.07, 0.14]], seconds: 1.8, click: 0.08, beat: 1.001, pan: -0.2 }),
  crotales: bar({ ...range(84, 89, 96), partials: [[1, 1, 2.6], [2.7, 0.35, 1.2], [4.1, 0.2, 0.7]], seconds: 3.2, beat: 1.0022, click: 0.2, clickHz: 8000, pan: 0.4, far: 0.65 }),
  tubularBells: bar({ ...range(60, 67, 77), partials: [[0.5, 0.35, 2.4], [1, 1, 2], [1.495, 0.7, 1.5], [2.09, 0.5, 1.1], [2.72, 0.3, 0.75], [3.4, 0.18, 0.5]], seconds: 3.6, beat: 1.0015, pan: 0.35, far: 0.75 }),
  churchBell: bar({ ...range(48, 55, 64), partials: [[0.5, 0.45, 3.6], [1, 1, 2.8], [1.19, 0.75, 2.2], [1.5, 0.4, 1.8], [2, 0.65, 1.4], [2.51, 0.3, 0.9], [3, 0.25, 0.6], [4.07, 0.18, 0.4]], seconds: 4, beat: 1.003, click: 0.3, clickHz: 2000, far: 0.85 }),
  musicBox: bar({ ...range(72, 84, 96), partials: [[1, 1, 1], [2, 0.1, 0.35], [6.27, 0.16, 0.09]], seconds: 1.8, click: 0.15, clickHz: 6000, echo: 0.25, pan: 0.2 }),
  kalimba: bar({ ...range(57, 70, 84), partials: [[1, 1, 0.8], [5.95, 0.24, 0.11], [9.4, 0.09, 0.04]], seconds: 1.5, click: 0.3, clickHz: 1800, pan: -0.25 }),
  steelPan: bar({ ...range(60, 70, 84), partials: [[1, 1, 0.65], [2, 0.72, 0.4], [3.01, 0.26, 0.25], [4.1, 0.18, 0.16]], seconds: 1.4, beat: 1.004, pan: 0.45 }),
  gamelan: bar({ ...range(55, 67, 81), partials: [[1, 1, 1.4], [2.32, 0.46, 0.85], [3.9, 0.32, 0.45], [5.1, 0.18, 0.28]], seconds: 2.6, beat: 1.006, click: 0.3, pan: -0.4, far: 0.6 }),
  handpan: bar({ ...range(50, 62, 76), partials: [[1, 1, 1.4], [2, 0.62, 1], [3, 0.38, 0.65], [4.2, 0.08, 0.2]], seconds: 2.6, beat: 1.0018, click: 0.18, clickHz: 1200, pan: 0.15, far: 0.55 }),
  singingBowl: bar({ ...range(55, 62, 74), partials: [[1, 1, 3.8], [2.71, 0.5, 2.6], [5.1, 0.2, 1.4]], seconds: 4, beat: 1.004, click: 0.1, far: 0.8 }),
  toyPiano: bar({ ...range(65, 76, 89), partials: [[1, 1, 0.5], [3.17, 0.34, 0.2], [5.9, 0.2, 0.08]], seconds: 1, click: 0.4, pan: 0.3 }),
  logDrum: bar({ ...range(43, 52, 64), partials: [[1, 1, 0.3], [2.45, 0.3, 0.09], [4.1, 0.12, 0.04]], seconds: 0.8, click: 0.4, clickHz: 900, pan: -0.35 }),
  timpani: bar({ ...range(38, 45, 55), partials: [[1, 1, 0.9], [1.5, 0.55, 0.55], [1.98, 0.35, 0.4], [2.44, 0.2, 0.28], [2.9, 0.12, 0.2]], seconds: 2.4, click: 0.5, clickHz: 600, pan: -0.15, far: 0.6 }),

  // Frequency modulation
  electricPiano: fm({ ...range(43, 62, 84), ratio: 1, index: 1.6, fade: 0.5, floor: 0.25, attack: 0.004, die: 1.4, sustain: 0.2, release: 0.15, ping: [14, 0.08, 0.05], chorus: 0.4, far: 0.3, pan: -0.15 }),
  wurly: fm({ ...range(45, 60, 79), ratio: 1, index: 2.6, fade: 0.3, floor: 0.6, attack: 0.004, die: 0.9, sustain: 0.25, release: 0.1, chorus: 0.25, far: 0.25, pan: 0.2 }),
  fmBell: fm({ ...range(60, 74, 91), ratio: 3.5, index: 3.2, fade: 0.9, floor: 0.2, attack: 0.002, die: 1.6, sustain: 0, release: 0.8, echo: 0.25, far: 0.55, pan: 0.3 }),
  crystal: fm({ ...range(67, 79, 93), ratio: 7, index: 1.5, fade: 0.25, floor: 0.1, attack: 0.002, die: 0.8, sustain: 0, release: 0.4, players: 2, spread: 8, width: 0.7, echo: 0.4, far: 0.5 }),
  fmBass: fm({ ...range(28, 38, 52), ratio: 1, index: 6, fade: 0.09, floor: 0.7, attack: 0.003, die: 0.4, sustain: 0.55, release: 0.05, far: 0.04 }),
  metalStab: fm({ ...range(48, 60, 72), ratio: 1.414, index: 7, fade: 0.14, floor: 1, attack: 0.002, die: 0.25, sustain: 0.05, release: 0.12, players: 2, spread: 14, width: 0.6, far: 0.45 }),
  syncPluck: fm({ ...range(48, 64, 84), ratio: 2, index: 3, fade: 0.07, floor: 0.2, attack: 0.002, die: 0.18, sustain: 0.04, release: 0.08, players: 2, spread: 12, width: 0.8, echo: 0.35, far: 0.25 }),
} satisfies Record<string, Instrument>;

export type InstrumentName = keyof typeof INSTRUMENTS;

export const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** What the instruments play into. */
export interface Rig { c: OfflineAudioContext; out: AudioNode; room: AudioNode; echo: AudioNode; chorus: AudioNode }

const cache = new Map<string, AudioBuffer>();
export const forget = () => cache.clear();
function kept(key: string, make: () => Float32Array): AudioBuffer {
  let b = cache.get(key);
  if (!b) {
    const data = make();
    b = new AudioBuffer({ length: data.length, sampleRate: RATE });
    b.getChannelData(0).set(data);
    cache.set(key, b);
  }
  return b;
}

/** A plucked string (Karplus–Strong), read back at the exact pitch. */
function pluck(freq: number, seconds: number, ring: number, bright: number, position: number, seed: number): Float32Array {
  // The averaging loop comes round every n - 1/2 samples; reading at this rate puts it exactly in tune.
  const r = dice(seed), n = Math.max(3, Math.round(RATE / freq + 0.5));
  const rate = (freq * (n - 0.5)) / RATE;
  const damp = 10 ** (-3 / (ring * freq));
  let soft = 0;
  const burst = Float32Array.from({ length: n }, () => (soft += bright * (r() - soft)));
  // Where the string is struck decides which harmonics are missing.
  const shift = Math.max(1, Math.round(position * n));
  const line = burst.map((v, i) => v - burst[(i + n - shift) % n]!);
  const mean = line.reduce((a, b) => a + b, 0) / n;
  let top = 0;
  for (let i = 0; i < n; i++) { line[i] = line[i]! - mean; top = Math.max(top, Math.abs(line[i]!)); }
  for (let i = 0; i < n; i++) line[i] = line[i]! / (top || 1);
  const raw = new Float32Array(Math.ceil(seconds * RATE * rate) + 2);
  for (let i = 0, at = 0; i < raw.length; i++, at = (at + 1) % n) {
    raw[i] = line[at]!;
    line[at] = (line[at]! + line[(at + 1) % n]!) * 0.5 * damp;
  }
  return fill(seconds, (t, i) => {
    const x = i * rate, k = Math.floor(x);
    // The last moments fade, so a long string is never cut off with a click.
    return (raw[k]! + (raw[k + 1]! - raw[k]!) * (x - k)) * Math.min(1, (seconds - t) / 0.05);
  });
}

function stringNote(spec: Plucked, midi: number): Float32Array {
  const freq = frequency(midi);
  const parts = (spec.courses ?? [[1, 1]]).map(([ratio, level], k) => ({ level, data: pluck(freq * ratio, spec.seconds, spec.ring, spec.bright, spec.position ?? 0.18, 11 + k * 37 + midi) }));
  let out = parts[0]!.data.map((_, i) => parts.reduce((n, p) => n + p.data[i]! * p.level, 0) * 0.6);
  if (spec.buzz) {
    // The string slapping a flat bridge: only one side of the swing is caught, and the snarl sweeps downward.
    let snarl = biquad(out.map((v) => Math.max(0, v) ** 2), 'highpass', Math.min(4000, freq * 6));
    snarl = snarl.map((v, i) => v * decay(i / RATE, spec.ring * 0.5) * 3 * (1 + 0.5 * Math.sin(TAU * (3.5 * decay(i / RATE, 0.6)) * (i / RATE))));
    out = out.map((v, i) => v + snarl[i]! * spec.buzz!);
  }
  if (spec.click) {
    const knock = noise(spec.seconds, 71 + midi, 900, 6000);
    out = out.map((v, i) => v + knock[i]! * decay(i / RATE, 0.006) * spec.click!);
  }
  // A pluck is quick, but not instant: starting at full strength on the first sample is heard as a click.
  return out.map((v, i) => v * Math.min(1, i / (RATE * 0.0016)));
}

function barNote(spec: Struck, midi: number): Float32Array {
  const freq = frequency(midi), knock = noise(spec.seconds, 29 + midi, (spec.clickHz ?? 3000) * 0.5, (spec.clickHz ?? 3000) * 2);
  return fill(spec.seconds, (t, i) => {
    let v = 0;
    for (const [times, level, fade] of spec.partials) {
      const f = freq * times;
      if (f > 15000) continue;
      v += level * (spec.beat ? Math.sin(TAU * f * t) + 0.6 * Math.sin(TAU * f * spec.beat * t) : Math.sin(TAU * f * t)) * decay(t, fade);
    }
    return (v * Math.min(1, t / 0.0015) * 0.4 + knock[i]! * (spec.click ?? 0) * decay(t, 0.004)) * Math.min(1, t / 0.0008, (spec.seconds - t) / 0.05);
  });
}

/** Plays each instrument at its usual pitch and finds what makes them all equally loud. */
export async function calibrate(names: Iterable<InstrumentName>, trims: Map<InstrumentName, number>, target = 0.05): Promise<void> {
  for (const name of names) {
    if (trims.has(name)) continue;
    const c = new OfflineAudioContext(2, Math.ceil(1.4 * RATE), RATE);
    // Weighted roughly as an ear hears: little of the deepest bass, a bit more of the upper middle.
    const ear = new BiquadFilterNode(c, { type: 'highshelf', frequency: 1650, gain: 4 });
    ear.connect(new BiquadFilterNode(c, { type: 'highpass', frequency: 75, Q: -4 })).connect(c.destination);
    const nowhere = new GainNode(c);
    band({ c, out: ear, room: nowhere, echo: nowhere, chorus: nowhere }, new Map()).note(name, INSTRUMENTS[name].mid, 0.02, 0.9, 1);
    const heard = await c.startRendering();
    const sides = [heard.getChannelData(0), heard.getChannelData(1)];
    const block = Math.floor(RATE * 0.15);
    let most = 0;
    for (let at = 0; at + block <= heard.length; at += block / 3 | 0) {
      let sum = 0;
      for (const d of sides) for (let i = at; i < at + block; i++) sum += d[i]! * d[i]!;
      most = Math.max(most, Math.sqrt(sum / (block * 2)));
    }
    trims.set(name, Math.max(0.002, Math.min(40, target / (most || 1e-6))));
  }
}

/** One context's players: each instrument keeps its own seat, body and sends. */
export function band(rig: Rig, trims: ReadonlyMap<string, number>) {
  const c = rig.c;
  const node = (value: number, to: AudioNode) => { const g = new GainNode(c, { gain: value }); g.connect(to); return g; };
  const hiss = new AudioBuffer({ length: RATE * 2, sampleRate: RATE });
  hiss.getChannelData(0).set(white(2, 77));
  const seats = new Map<string, { left: AudioNode; right: AudioNode }>();
  const waves = new Map<string, PeriodicWave>();
  const last = new Map<string, number>();
  let count = 0;

  const seat = (name: InstrumentName) => {
    let s = seats.get(name);
    if (s) return s;
    const spec: Instrument = INSTRUMENTS[name];
    const make = (side: number): AudioNode => {
      const p = new StereoPannerNode(c, { pan: Math.max(-1, Math.min(1, side)) });
      const dry = node(1 - (spec.far ?? 0.4) * 0.35, rig.out);
      p.connect(dry);
      for (const [to, amount] of [[rig.room, (spec.far ?? 0.4) * 0.75], [rig.echo, spec.echo ?? 0], [rig.chorus, spec.chorus ?? 0]] as const) if (amount) p.connect(node(amount, to));
      let entry: AudioNode = p;
      const chain: BiquadFilterNode[] = [];
      if (spec.high) chain.push(new BiquadFilterNode(c, { type: 'highpass', frequency: spec.high }));
      for (const [f, q, db] of spec.body ?? []) chain.push(new BiquadFilterNode(c, { type: 'peaking', frequency: f, Q: q, gain: db }));
      for (const filter of chain.reverse()) { filter.connect(entry); entry = filter; }
      if (spec.kind === 'held' && spec.vowel && !spec.wobble) {
        const mouth = new GainNode(c);
        for (const [f, q, g] of spec.vowel) mouth.connect(new BiquadFilterNode(c, { type: 'bandpass', frequency: f, Q: q })).connect(new GainNode(c, { gain: g * 3 })).connect(entry);
        entry = mouth;
      }
      return entry;
    };
    const pan = spec.pan ?? 0, width = spec.width ?? 0;
    const left = make(pan - width);
    s = { left, right: width ? make(pan + width) : left };
    seats.set(name, s);
    return s;
  };

  const envelope = (at: number, length: number, level: number, attack: number, release: number, swell = 0) => {
    const g = new GainNode(c, { gain: 0 });
    const up = Math.min(attack, length * 0.7);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level * (1 - swell), at + up);
    if (swell) g.gain.linearRampToValueAtTime(level, at + Math.max(up, length * 0.75));
    g.gain.setValueAtTime(level, at + Math.max(up, length * 0.75, length - 0.02)); g.gain.linearRampToValueAtTime(0, at + Math.max(up, length) + release);
    return g;
  };
  const breathing = (at: number, end: number, freq: number, q: number, to: AudioNode) => {
    const source = new AudioBufferSourceNode(c, { buffer: hiss, loop: true });
    const f = new BiquadFilterNode(c, { type: 'bandpass', frequency: Math.min(9000, freq), Q: q });
    source.connect(f).connect(to);
    source.start(at, (count * 0.137) % 1.9); source.stop(end);
  };
  const lfo = (at: number, end: number, speed: number, amount: number, target: AudioParam, delay = 0) => {
    const o = new OscillatorNode(c, { frequency: speed }), depth = new GainNode(c, { gain: delay ? 0 : amount });
    if (delay) { depth.gain.setValueAtTime(0, at + delay); depth.gain.linearRampToValueAtTime(amount, at + delay + 0.25); }
    o.connect(depth).connect(target);
    o.start(at); o.stop(end);
  };

  const blow = (name: InstrumentName, spec: Held, freq: number, at: number, length: number, level: number) => {
    const attack = spec.attack ?? 0.05, release = spec.release ?? 0.15, players = spec.players ?? 1;
    const end = at + Math.max(length, Math.min(attack, length * 0.7)) + release + 0.02;
    const r = dice(1 + (Math.round(freq * 13 + at * 997) % 1000000));
    const s = seat(name);
    const sides = [s.left, s.right].map((to) => {
      const env = envelope(at, length, level / Math.sqrt(players), attack, release, spec.swell);
      let exit: AudioNode = to;
      if (spec.tremolo) {
        const shake = node(1 - spec.tremolo[1] / 2, to);
        lfo(at, end, spec.tremolo[0] * (1 + r() * 0.04), spec.tremolo[1] / 2, shake.gain);
        exit = shake;
      }
      env.connect(exit);
      if (spec.wobble && spec.vowel) {
        // A mouth that keeps changing its mind.
        const mouth = new GainNode(c);
        spec.vowel.forEach(([f, q, g], k) => {
          const band = new BiquadFilterNode(c, { type: 'bandpass', frequency: f, Q: q });
          lfo(at, end, spec.wobble! * (1 + k * 0.31), f * 0.35, band.frequency);
          mouth.connect(band).connect(new GainNode(c, { gain: g * 3 })).connect(env);
        });
        return mouth;
      }
      if (spec.low || spec.ceiling) {
        const [from, peak, after, rise] = spec.low ?? [40, 40, 40, 0.1];
        const cap = (m: number) => Math.min(spec.ceiling ?? 11000, freq * m);
        const f = new BiquadFilterNode(c, { type: 'lowpass', frequency: cap(from), Q: spec.q ?? 0.7 });
        f.frequency.setValueAtTime(cap(from), at); f.frequency.linearRampToValueAtTime(cap(peak), at + rise);
        f.frequency.setTargetAtTime(cap(after), at + rise, 0.3);
        if (spec.wobble) lfo(at, end, spec.wobble, cap(after) * 0.6, f.frequency);
        f.connect(env);
        return f;
      }
      return env;
    });

    let wave: PeriodicWave | undefined;
    if (typeof spec.wave !== 'string') {
      wave = waves.get(name);
      if (!wave) {
        wave = c.createPeriodicWave(new Float32Array(spec.wave.length + 1), new Float32Array([0, ...spec.wave]));
        waves.set(name, wave);
      }
    }
    const from = spec.glide ? last.get(name) : undefined;
    last.set(name, freq);
    const oscillator = (pitch: number, detune: number, late: number, to: AudioNode) => {
      const o = new OscillatorNode(c, wave ? { periodicWave: wave, detune } : { type: spec.wave as OscillatorType, detune });
      const target = freq * pitch;
      if (from && from !== freq) { o.frequency.setValueAtTime(from * pitch, at + late); o.frequency.exponentialRampToValueAtTime(target, at + late + spec.glide!); }
      else if (spec.scoop) { o.frequency.setValueAtTime(target * 2 ** (spec.scoop[0] / 12), at + late); o.frequency.exponentialRampToValueAtTime(target, at + late + spec.scoop[1]); }
      else o.frequency.setValueAtTime(target, at + late);
      o.connect(to); o.start(at + late); o.stop(end);
      if (spec.vib && spec.vib[1]) lfo(at + late, end, spec.vib[0] * (1 + r() * 0.07), spec.vib[1] * (1 + r() * 0.2), o.detune, spec.vib[2] * (1 + (r() + 1) * 0.2) + 0.001);
    };
    for (let k = 0; k < players; k++) {
      const cents = players > 1 ? ((k / (players - 1)) * 2 - 1) * (spec.spread ?? 10) + r() * 2 : r() * 2;
      const late = players > 1 ? (r() + 1) * Math.min(0.014, length * 0.1) : 0;
      oscillator(1, cents, late, sides[k % 2]!);
    }
    for (const [ratio, loud] of spec.stack ?? []) if (freq * ratio < 12000) oscillator(ratio, r() * 3, 0, node(loud * Math.sqrt(players) * 0.8, sides[1]!));

    if (spec.breath) {
      const [multiple, q, loud] = spec.breath;
      breathing(at, end, freq * multiple, q, node(loud * Math.sqrt(players), sides[0]!));
    }
    if (spec.chiff) {
      const burst = new GainNode(c, { gain: 0 });
      burst.gain.setValueAtTime(0, at); burst.gain.linearRampToValueAtTime(level * spec.chiff, at + 0.012); burst.gain.linearRampToValueAtTime(0, at + 0.07);
      burst.connect(s.left);
      breathing(at, at + 0.08, freq * 3, 2, burst);
    }
    if (spec.sings) {
      // One drone, and a whistle that walks up and down its harmonics.
      const ring = new BiquadFilterNode(c, { type: 'bandpass', frequency: freq * spec.sings[0]!, Q: 28 });
      const turn = Math.max(0.35, length / 6);
      for (let k = 0, t = at; t < end; k++, t += turn) ring.frequency.setTargetAtTime(freq * spec.sings[(k + count) % spec.sings.length]!, t, 0.07);
      const env = envelope(at, length, level * 4, attack, release);
      ring.connect(env).connect(s.right);
      const source = new OscillatorNode(c, { type: 'sawtooth', frequency: freq });
      source.connect(ring); source.start(at); source.stop(end);
    }
  };

  const strike = (name: InstrumentName, spec: Plucked | Struck, midi: number, at: number, length: number, level: number) => {
    const b = kept(`${name}:${midi}`, () => (spec.kind === 'plucked' ? stringNote(spec, midi) : barNote(spec, midi)));
    const s = seat(name);
    const times = spec.kind === 'plucked' && spec.repeat && length > spec.repeat * 2.5 ? Math.floor(length / spec.repeat) : 1;
    for (let k = 0; k < times; k++) {
      const when = at + k * (spec.kind === 'plucked' ? spec.repeat ?? 0 : 0);
      const source = new AudioBufferSourceNode(c, { buffer: b });
      const loud = level * (k ? 0.55 + 0.1 * (k % 2) : 1);
      const g = new GainNode(c, { gain: loud });
      source.connect(g).connect(k % 2 || (count % 2 && times === 1) ? s.right : s.left);
      source.start(when);
      const until = times > 1 && k < times - 1 ? spec.kind === 'plucked' ? spec.repeat! : length : spec.damped ? Math.max(length, 0.12) : 0;
      if (until) { g.gain.setValueAtTime(loud, when + until); g.gain.linearRampToValueAtTime(0, when + until + 0.08); source.stop(when + until + 0.1); }
      if (spec.kind === 'struck' && spec.tremolo) lfo(when, when + spec.seconds, spec.tremolo[0], loud * spec.tremolo[1] * 0.5, g.gain);
    }
  };

  const modulate = (name: InstrumentName, spec: Fm, freq: number, at: number, length: number, level: number) => {
    const s = seat(name), players = spec.players ?? 1;
    const end = at + length + spec.release + 0.05;
    for (let k = 0; k < players; k++) {
      const detune = players > 1 ? (k ? 1 : -1) * (spec.spread ?? 8) : 0;
      const g = new GainNode(c, { gain: 0 });
      const peak = level / Math.sqrt(players);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + spec.attack);
      g.gain.setTargetAtTime(peak * spec.sustain, at + spec.attack, spec.die / 3);
      g.gain.setTargetAtTime(0, at + Math.max(length, spec.attack + 0.01), spec.release / 4);
      g.connect(k ? s.right : s.left);
      const carrier = new OscillatorNode(c, { frequency: freq, detune }), source = new OscillatorNode(c, { frequency: freq * spec.ratio, detune });
      const depth = new GainNode(c, { gain: 0 });
      depth.gain.setValueAtTime(freq * spec.ratio * spec.index, at);
      depth.gain.setTargetAtTime(freq * spec.ratio * spec.floor * Math.min(1, spec.index), at, spec.fade / 3);
      source.connect(depth).connect(carrier.frequency);
      carrier.connect(g);
      for (const o of [carrier, source]) { o.start(at); o.stop(end); }
    }
    if (spec.ping && freq * spec.ping[0] < 15000) {
      const [ratio, loud, time] = spec.ping;
      const g = new GainNode(c, { gain: level * loud });
      g.gain.setValueAtTime(level * loud, at); g.gain.setTargetAtTime(0, at, time);
      g.connect(s.left);
      const o = new OscillatorNode(c, { frequency: freq * ratio });
      o.connect(g); o.start(at); o.stop(at + time * 8);
    }
  };

  return {
    /** Plays a note. The pitch is folded by octaves into what the instrument can reach. */
    note(name: InstrumentName, midi: number, at: number, length: number, level: number): void {
      const spec: Instrument = INSTRUMENTS[name];
      while (midi < spec.lo) midi += 12;
      while (midi > spec.hi) midi -= 12;
      const loud = level * (trims.get(name) ?? 1);
      count++;
      if (spec.kind === 'held') blow(name, spec, frequency(midi), at, length, loud);
      else if (spec.kind === 'fm') modulate(name, spec, frequency(midi), at, length, loud);
      else strike(name, spec, midi, at, length, loud);
    },
  };
}
