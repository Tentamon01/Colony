/**
 * Writes extra parts for a piece out of its own chords and tunes: doublings, countermelodies, arpeggios, off-beat
 * chords, pads, low brass, percussion and the swells between sections. Each faction has its own players, and each song
 * deals them out in its own order, so no two songs are scored alike.
 */
import { INSTRUMENTS } from './instruments.ts';
import type { InstrumentName } from './instruments.ts';
import type { PercName } from './percussion.ts';
import { notes } from './score.ts';
import type { Line, Score, Section, Voice } from './score.ts';

export interface Played { name: InstrumentName; midi: number; /** Sixteenths. */ length: number; level: number; /** Part of a sixteenth late. */ late?: number }
export interface Knock { name: PercName; level: number; /** For swells: how many sixteenths they take. */ length?: number }
export interface Plan {
  notes: Map<number, Played[]>; knocks: Map<number, Knock[]>;
  /** Lines of the section this faction plays on its own instruments instead of the usual voice, and what they play. */
  taken: Set<number>; lead: Map<number, Played[]>;
}

/** How loud a line of the song is on a library instrument. */
const LEAD = 2;

/** Percussion, a pattern (x strikes, o softly; one bar or two) and how loud. */
type Pattern = readonly [PercName, string, number];

interface Palette {
  double: readonly InstrumentName[]; counter: readonly InstrumentName[]; figure: readonly InstrumentName[];
  pad: readonly InstrumentName[]; low: readonly InstrumentName[]; sparkle: readonly InstrumentName[];
  /** Short chords between the beats, and where in a bar of sixteen they fall. */
  strum?: { with: readonly InstrumentName[]; at: readonly number[] };
  calm: readonly Pattern[]; steady: readonly Pattern[]; full: readonly Pattern[];
  /** Heard as a big section starts, before one arrives, and as a quiet one opens. */
  arrive: readonly PercName[]; approach: readonly PercName[]; settle: readonly PercName[];
  run: InstrumentName; bells?: InstrumentName;
  /** Voices of the song that this faction gives to its own instruments. */
  recast?: Partial<Record<Voice, readonly InstrumentName[]>>;
}

export const PALETTES: Record<Score['faction'], Palette> = {
  // The Charter: a disciplined army band with a cathedral behind it.
  amber: {
    double: ['trumpets', 'violins', 'frenchHorns', 'cornet', 'piccolo', 'clarinets', 'trumpet', 'flugelhorn', 'fife', 'sopranos', 'bagpipes', 'oboe', 'mutedTrumpet'],
    counter: ['frenchHorns', 'cellos', 'trombones', 'violas', 'euphonium', 'bassoon', 'maleChoir', 'englishHorn', 'tenors', 'clarinet', 'viola', 'frenchHorn', 'trombone'],
    figure: ['spiccato', 'harp', 'pizzicato', 'glockenspiel', 'flutes', 'clarinets', 'nylonGuitar', 'xylophone', 'harpsichord', 'steelGuitar', 'celesta', 'mandolin'],
    pad: ['frenchHorns', 'violins', 'churchOrgan', 'maleChoir', 'violas', 'brassSection', 'tremoloStrings', 'altos', 'reedOrgan', 'cellos'],
    low: ['tuba', 'contrabasses', 'bassTrombone', 'timpani', 'cellos', 'contrabassoon', 'bassClarinet', 'pizzicatoBass'],
    sparkle: ['glockenspiel', 'tubularBells', 'celesta', 'harp', 'crotales', 'flute', 'harmonica', 'accordion', 'recorder'],
    strum: { with: ['frenchHorns', 'accordion', 'trombones'], at: [4, 12] },
    calm: [['concertBass', 'x...............', 0.45], ['triangle', '........x.......', 0.7], ['sleighBells', '....x.......x...', 0.4]],
    steady: [['orchSnare', '....x..x....x.xx', 0.6], ['tambourine', '..x...x...x...x.', 0.7], ['concertBass', 'x.......x.......', 0.7], ['woodblock', '....x.......x...', 0.6], ['triangle', 'x...............', 0.7], ['castanets', '..............xx', 0.6]],
    full: [['concertBass', 'x.......x.......', 0.9], ['piatti', 'x...............................', 0.8], ['orchSnare', 'x.o.xooox.o.xoxo', 0.75], ['tambourine', '..x...x...x...x.', 0.8], ['anvilBig', '............x...', 0.5], ['daiko', 'x...............', 0.5]],
    arrive: ['piatti', 'impact', 'gong'], approach: ['cymbalSwell', 'snareRoll', 'reverseCymbal'], settle: ['windChimes', 'triangle', 'gong'],
    run: 'harp', bells: 'tubularBells',
  },
  // The Assembly: cold glass, tuned metal and machines that think.
  teal: {
    double: ['theremin', 'supersaw', 'softLead', 'sopranos', 'glassHarmonica', 'fmBell', 'shakuhachi', 'soprano', 'wurly', 'bansuri', 'vocoder', 'ocarina'],
    counter: ['glassPad', 'electricPiano', 'tenors', 'bassClarinet', 'stringHarmonics', 'vocoder', 'altoFlute', 'cello', 'boysChoir', 'softLead', 'fretlessBass'],
    figure: ['crystal', 'marimba', 'vibraphone', 'syncPluck', 'kalimba', 'celesta', 'gamelan', 'musicBox', 'handpan', 'steelPan', 'koto', 'toyPiano', 'electricPiano', 'logDrum', 'guzheng', 'clavinet'],
    pad: ['glassPad', 'warmPad', 'pwmPad', 'airPad', 'shimmerPad', 'altos', 'monks', 'darkPad', 'glassHarmonica', 'stringHarmonics', 'boysChoir', 'drawbarOrgan'],
    low: ['droneBass', 'reeseBass', 'fmBass', 'darkPad', 'throatSinger', 'wobbleBass', 'contrabass', 'fretlessBass', 'uprightBass'],
    sparkle: ['crystal', 'fmBell', 'crotales', 'singingBowl', 'vibraphone', 'musicBox', 'ocarina', 'panFlute', 'metalStab'],
    calm: [['radarPing', 'x...............................', 0.55], ['dataBlips', '......x.........', 0.55], ['sandShaker', '....x.......x...', 0.5]],
    steady: [['woodblock', '..x..x....x..x..', 0.55], ['claves', '....x.......x...', 0.5], ['dataBlips', '..........x.....', 0.7], ['cabasa', 'x.x.x.x.x.x.x.x.', 0.55], ['metalPipe', '............x...', 0.5], ['steam', '......x.........', 0.7]],
    full: [['impact', 'x...............................', 0.5], ['metalPipe', '....x.......x...', 0.65], ['cowbell', '..x...x...x...x.', 0.35], ['cabasa', 'xoxoxoxoxoxoxoxo', 0.55], ['steam', '..............x.', 0.8], ['chains', '...............................x', 0.6], ['woodblockLow', 'x..x..x...x..x..', 0.6]],
    arrive: ['impact', 'subDrop', 'braam'], approach: ['riser', 'reverseCymbal', 'downer'], settle: ['windChimes', 'staticBurst', 'gong'],
    run: 'crystal',
  },
  // The Union: a factory choir, a brass band, folk strings, the button accordion, bells and hammers.
  violet: {
    double: ['redChoir', 'trumpets', 'bayan', 'violins', 'domra', 'frenchHorns', 'zhaleika', 'balalaika', 'svirel', 'cornet', 'theremin', 'violin'],
    counter: ['deepChoir', 'frenchHorns', 'cellos', 'trombones', 'bayan', 'euphonium', 'redChoir', 'violas', 'clarinet', 'harmonium', 'cello', 'bassoon'],
    figure: ['balalaika', 'gusli', 'domra', 'spiccato', 'bayan', 'mandolin', 'pizzicato', 'cimbalom', 'xylophone', 'dulcimer', 'clarinets', 'glockenspiel'],
    pad: ['deepChoir', 'violas', 'harmonium', 'frenchHorns', 'redChoir', 'tremoloStrings', 'churchOrgan', 'violins', 'trombones'],
    low: ['tuba', 'contrabassBalalaika', 'contrabasses', 'bassTrombone', 'timpani', 'deepChoir', 'contrabassoon', 'pizzicatoBass'],
    sparkle: ['tubularBells', 'gusli', 'theremin', 'glockenspiel', 'churchBell', 'balalaika', 'svirel', 'celesta'],
    strum: { with: ['balalaika', 'bayan', 'domra'], at: [2, 6, 10, 14] },
    calm: [['concertBass', 'x...............', 0.5], ['sleighBells', '....x.......x...', 0.55], ['triangle', '............x...', 0.5], ['steam', '..........x.....', 0.35]],
    steady: [['spoons', '..x.x.x...x.x.x.', 0.6], ['tambourine', '..x...x...x...x.', 0.6], ['orchSnare', '....x.xx....x.x.', 0.55], ['anvilBig', '....x.......x...', 0.65], ['concertBass', 'x.......x.......', 0.7], ['ratchet', '...............................x', 0.55]],
    full: [['concertBass', 'x.......x.......', 0.95], ['anvilBig', '....x.......x...', 0.8], ['piatti', 'x...............................', 0.75], ['orchSnare', 'x.o.xoxox.o.xooo', 0.7], ['shout', '..............................x.', 0.75], ['spoons', '..x...x...x...x.', 0.6], ['metalPipe', '............x...', 0.4]],
    arrive: ['piatti', 'impact', 'gong'], approach: ['snareRoll', 'cymbalSwell', 'reverseCymbal'], settle: ['gong', 'windGust', 'steam'],
    run: 'gusli', bells: 'churchBell',
    recast: { pluck: ['balalaika', 'domra', 'gusli'], clean: ['balalaika', 'gusli', 'domra'], organ: ['bayan'], flute: ['svirel', 'zhaleika', 'violin'], mind: ['theremin'], mallet: ['gusli', 'xylophone'] },
  },
};

const hash = (text: string) => [...text].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);

/** How hard a section drives: 0 quiet, 1 steady, 2 full. */
export function energy(s: Section, meter: number): number {
  const per = (p?: string) => (p ? [...p.replace(/[ ,]/g, '')].reduce((n, c) => n + (c === 'x' ? 1 : c === 'o' ? 0.5 : 0), 0) / Math.max(1, p.replace(/[ ,]/g, '').length / meter) : 0);
  const drive = per(s.drums.k) + per(s.drums.s) + per(s.drums.e) + per(s.drums.t) * 0.5;
  if (drive < 2) return 0;
  return s.crash && s.lines.length >= 3 ? 2 : 1;
}

/** A pattern written for bars of sixteen, cut or repeated to the bar in use. */
const fitted = (pattern: string, meter: number) => (pattern.match(/.{1,16}/g) ?? []).map((bar) => bar.repeat(2).slice(0, meter)).join('');

const FIGURES = [[0, 1, 2, 3], [0, 2, 1, 2], [3, 2, 1, 0], [0, 1, 2, 3, 2, 1], [0, 2, 3, 2], [0, 3, 2, 1, 2, 3], [0, 1, 0, 2, 0, 3]];

export function orchestrate(score: Score): Plan[] {
  const palette = PALETTES[score.faction], meter = score.meter, seed = hash(score.title);
  const dealt = new Map<string, number>();
  /** Takes the next player of a kind; each song starts at its own place and walks in its own stride. */
  const deal = <T>(kind: string, pool: readonly T[]): T => {
    const n = dealt.get(kind) ?? 0;
    dealt.set(kind, n + 1);
    const strides = [1, 5, 7, 11, 13].filter((s) => pool.length % s !== 0 || s === 1);
    const h = (hash(kind) ^ seed) >>> 0;
    return pool[(h % pool.length + n * strides[h % strides.length]!) % pool.length]!;
  };
  const levels = score.sections.map((s) => energy(s, meter));

  return score.sections.map((s, index) => {
    const plan: Plan = { notes: new Map(), knocks: new Map(), taken: new Set(), lead: new Map() };
    const level = levels[index]!, steps = s.bars * meter;
    const add = <T>(map: Map<number, T[]>, step: number, item: T) => { if (step >= 0 && step < steps) { const list = map.get(step); if (list) list.push(item); else map.set(step, [item]); } };
    const base = 28 + score.key;
    const chords = s.chords.split(' ').map((word) => ({ root: parseInt(word, 10) + (s.lift ?? 0), third: word.endsWith('M') ? 4 : word.endsWith('m') ? 3 : 7 }));
    const chord = (bar: number) => chords[bar % chords.length]!;
    const tones = (bar: number) => { const { root, third } = chord(bar); return [root, root + third, root + 7, root + 12]; };
    /** Moves a part by whole octaves to where the instrument sounds best. */
    const seat = (name: InstrumentName, usual: number) => 12 * Math.round((INSTRUMENTS[name].mid - usual) / 12);
    const play = (name: InstrumentName, step: number, midi: number, length: number, loud: number, late = 0) => add(plan.notes, step, { name, midi, length, level: loud, late });
    const knock = (name: PercName, step: number, loud: number, length?: number) => add(plan.knocks, step, length ? { name, level: loud, length } : { name, level: loud });

    /** One written line, played through by a library instrument. */
    const take = (line: Line, name: InstrumentName, loud: number, into = plan.notes) => {
      const read = notes(line.track, meter);
      const pitches = read.list.map((n) => n.pitch).sort((a, b) => a - b);
      const middle = base + 24 + (pitches[pitches.length >> 1] ?? 0);
      const shift = seat(name, middle);
      for (let from = 0; from < steps; from += read.steps) {
        for (const n of read.list) {
          const step = from + n.step;
          const pitch = n.pitch + (line.follow ? chord(Math.floor(step / meter)).root : (s.lift ?? 0));
          add(into, step, { name, midi: base + 24 + pitch + shift, length: Math.min(n.length, steps - step) * 0.95, level: loud * (line.level ?? 1) });
        }
      }
    };

    // Lines this faction gives to its own instruments.
    s.lines.forEach((line, k) => {
      const pool = palette.recast?.[line.voice];
      if (!pool) return;
      const name = pool[((hash(line.voice) ^ seed) >>> 0) % pool.length]!;
      plan.taken.add(k);
      // Pluck lines are written extra strong for the quiet lute they were meant for.
      // Accompaniment (lines that follow the chords) sits well under a tune.
      take(line, name, LEAD * (line.voice === 'pluck' ? 0.45 : 1) * (line.follow ? 0.45 : 1), plan.lead);
    });

    const tunes = s.lines.filter((l) => !l.follow);
    const tune = tunes[0];

    // Another voice on the tune.
    if (tune && (level === 2 || (level === 1 && index % 2 === 0) || (level === 0 && index % 3 === 2))) {
      const name = deal('double', palette.double);
      take(tune, name, level === 2 ? 0.62 : 0.5);
      if (level === 2 && index % 2 === 1) take(tune, deal('double', palette.double), 0.4);
    }

    // A slower tune underneath, moving between chord tones by the shortest way.
    if (level === 2 || (level === 1 && index % 2 === 1) || (level === 0 && index % 2 === 0)) {
      const name = deal('counter', palette.counter);
      const shift = seat(name, base + 24 + 17);
      let last = 19;
      const nearest = (bar: number, avoid: number) => {
        const { root, third } = chord(bar);
        const near = [root, root + third, root + 7].flatMap((p) => [p % 12, (p % 12) + 12, (p % 12) + 24]).filter((p) => p >= 10 && p <= 27 && p !== avoid);
        return near.sort((a, b) => Math.abs(a - avoid) - Math.abs(b - avoid))[0] ?? avoid;
      };
      for (let bar = 0; bar < s.bars; bar++) {
        const half = Math.floor(meter / 2);
        const first = bar ? nearest(bar, last) : nearest(bar, 17);
        const second = nearest(bar, first);
        play(name, bar * meter, base + 24 + first + shift, half * 0.98, 0.5);
        play(name, bar * meter + half, base + 24 + second + shift, (meter - half) * 0.98, 0.45);
        last = second;
      }
    }

    // Broken chords.
    if (level >= 1) {
      const name = deal('figure', palette.figure);
      const shape = FIGURES[(seed + index) % FIGURES.length]!;
      const stride = score.tempo < 84 && level === 2 ? 1 : 2;
      const shift = seat(name, base + 36 + 5);
      for (let step = 0, k = 0; step < steps; step += stride, k++) {
        const bar = Math.floor(step / meter);
        const tone = tones(bar)[shape[k % shape.length]!]!;
        play(name, step, base + 36 + tone + shift, stride * 1.6, (step % meter === 0 ? 0.42 : step % 4 === 0 ? 0.34 : 0.27) * (level === 2 ? 1 : 0.9));
      }
    }

    // Short chords between the beats: the march's "pah".
    if (palette.strum && level >= 1 && (score.faction === 'violet' || index % 2 === 0)) {
      const name = deal('strum', palette.strum.with);
      const shift = seat(name, base + 36 + 5);
      const where = meter === 12 ? [4, 8] : palette.strum.at.filter((i) => i < meter);
      for (let bar = 0; bar < s.bars; bar++) {
        const { root, third } = chord(bar);
        for (const i of where) [root, root + third, root + 7].forEach((tone, k) => play(name, bar * meter + i, base + 36 + (tone % 12) + shift, 1.1, 0.24, k * 0.06));
      }
    }

    // Held chords.
    if (level !== 1 || index % 3 === 0) {
      const name = deal('pad', palette.pad);
      const shift = seat(name, base + 24 + 8);
      for (let bar = 0; bar < s.bars; bar++) {
        const { root, third } = chord(bar);
        for (const tone of [root, root + third, root + 7]) play(name, bar * meter, base + 24 + (tone % 12) + shift, meter * 0.99, level === 0 ? 0.28 : 0.21);
      }
    }

    // Weight at the bottom: root, then fifth.
    if (level >= 1) {
      const name = deal('low', palette.low);
      const shift = seat(name, base + 12 + 3);
      const half = Math.floor(meter / 2);
      for (let bar = 0; bar < s.bars; bar++) {
        const root = chord(bar).root % 12, low = base + 12 + (root > 7 ? root - 12 : root) + shift;
        play(name, bar * meter, low, half * 0.9, 0.6);
        play(name, bar * meter + half, low + (level === 2 ? 7 : 0), (meter - half) * 0.9, 0.5);
      }
    }

    // Colour high above: a few notes at the head of each phrase.
    if (level === 0 || (level === 2 && index % 2 === 0)) {
      const name = deal('sparkle', palette.sparkle);
      const shift = seat(name, base + 48 + 3);
      for (let bar = 0; bar < s.bars; bar += level === 0 ? 2 : 4) {
        const t = tones(bar);
        [2, 3, 1].forEach((k, j) => play(name, bar * meter + j * 4 + (level === 0 ? 2 : 0), base + 48 + (t[k]! % 12) + shift, j === 2 ? 6 : 4, 0.4 - j * 0.05));
      }
    }

    // Bells ring through the full sections.
    if (palette.bells && level === 2) {
      const name = palette.bells;
      const shift = seat(name, base + 36);
      for (let bar = 0; bar < s.bars; bar += 2) {
        const root = chord(bar).root % 12;
        play(name, bar * meter, base + 36 + root + shift, meter, 0.38);
        if (score.faction === 'violet') [8, 12].forEach((i, k) => play(name, bar * meter + i, base + 36 + root + (k ? 0 : 7) + shift, 4, 0.24));
      }
    }

    // Percussion: a few of the faction's hands for this much drive.
    const pool = level === 2 ? palette.full : level === 1 ? palette.steady : palette.calm;
    const chosen = new Set<Pattern>();
    for (let k = 0; k < Math.min(level + 1, pool.length); k++) chosen.add(deal(`perc${level}`, pool));
    for (const [name, pattern, loud] of chosen) {
      const written = fitted(pattern, meter);
      for (let step = 0; step < steps; step++) {
        const mark = written[step % written.length];
        if (mark === 'x' || mark === 'o') knock(name, step, loud * (mark === 'o' ? 0.45 : 1));
      }
    }

    // The joints between sections.
    if (level === 2) knock(deal('arrive', palette.arrive), 0, 0.7);
    if (level === 0 && index > 0) knock(deal('settle', palette.settle), 0, 0.6);
    if (level === 0 && palette.bells && index % 2 === 0) play(palette.bells, 0, base + 36 + (chord(0).root % 12) + seat(palette.bells, base + 36), meter, 0.45);
    const next = levels[index + 1];
    if (next !== undefined && next > level && s.bars > 1) {
      const name = deal('approach', palette.approach);
      knock(name, steps - meter, 0.8, meter);
      // A run up the chord into the new section.
      const run = palette.run, shift = seat(run, base + 36 + 7), t = tones(s.bars - 1);
      for (let k = 0; k < 12; k++) play(run, steps - 6 + Math.floor(k / 2), base + 36 + t[k % 3]! + 12 * Math.floor(k / 3) - 12 + shift, 3, 0.2 + k * 0.022, (k % 2) * 0.5);
      if (next === 2 && score.faction !== 'teal') for (let k = 0; k < 8; k++) play('timpani', steps - 4 + Math.floor(k / 2), base + 12 + (chord(s.bars - 1).root % 12), 1, 0.18 + k * 0.05, (k % 2) * 0.5);
    }
    return plan;
  });
}

/** Every instrument a piece will use, so each can be measured before it plays. */
export function players(plans: readonly Plan[]): Set<InstrumentName> {
  return new Set(plans.flatMap((p) => [...p.notes.values(), ...p.lead.values()].flatMap((list) => list.map((n) => n.name))));
}
