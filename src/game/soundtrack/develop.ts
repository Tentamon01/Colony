/**
 * Keeps a five-minute piece moving. The first time a section is heard it is as written; every later one is changed: the
 * tune is answered, climbed, turned over, ornamented or thinned, the chords are coloured differently, the drums and the
 * accompaniment play other patterns, instruments change hands, and the last stretch but one moves to a new key.
 * Everything follows from the song's title, so a song always comes out the same.
 */
import { notes } from './score.ts';
import type { Line, Note, Score, Section, Voice } from './score.ts';

interface Chord { root: number; mark: string }
const read = (text: string): Chord[] => text.split(' ').map((w) => ({ root: parseInt(w, 10), mark: w.slice(-1) }));
const third = (c: Chord) => (c.mark === 'M' ? 4 : c.mark === 'm' ? 3 : 7);
const mod = (n: number) => ((n % 12) + 12) % 12;
const isTone = (pitch: number, c: Chord) => [0, third(c), 7].includes(mod(pitch - c.root));

/** The chord tone `by` places above (or below) the tone nearest to `pitch`. */
function step(pitch: number, c: Chord, by: number): number {
  const ladder: number[] = [];
  for (let n = pitch - 30; n <= pitch + 30; n++) if (isTone(n, c)) ladder.push(n);
  let near = 0;
  for (let i = 1; i < ladder.length; i++) if (Math.abs(ladder[i]! - pitch) < Math.abs(ladder[near]! - pitch)) near = i;
  return ladder[Math.max(0, Math.min(ladder.length - 1, near + by))]!;
}

function write(list: Note[], bars: number, meter: number): string {
  return Array.from({ length: bars }, (_, bar) => {
    const words: string[] = [];
    let at = 0;
    for (const n of list.filter((x) => Math.floor(x.step / meter) === bar).sort((a, b) => a.step - b.step)) {
      const here = n.step - bar * meter;
      if (here < at) continue;
      if (here > at) words.push(`-:${here - at}`);
      const length = Math.min(n.length, meter - here);
      words.push(`${n.pitch}:${length}`);
      at = here + length;
    }
    if (at < meter) words.push(`-:${meter - at}`);
    return words.join(' ');
  }).join(' | ');
}

/** A line written out over all the bars of its section. */
function unroll(line: Line, bars: number, meter: number): Note[] {
  const { list, steps } = notes(line.track, meter);
  const out: Note[] = [];
  for (let from = 0; from < bars * meter; from += steps) for (const n of list) if (from + n.step < bars * meter) out.push({ ...n, step: from + n.step });
  return out;
}

type Turn = (list: Note[], chords: Chord[], meter: number) => Note[];
const chordAt = (chords: Chord[], n: Note, meter: number) => chords[Math.floor(n.step / meter) % chords.length]!;
const bar = (n: Note, meter: number) => Math.floor(n.step / meter);

/** Ways of telling a tune again. */
const TUNES: Turn[] = [
  // Answered: every other bar replies a step higher.
  (list, c, m) => list.map((n) => (bar(n, m) % 2 ? { ...n, pitch: step(n.pitch, chordAt(c, n, m), 1) } : n)),
  // Ornamented: long notes break into a figure round the chord.
  (list, c, m) => list.flatMap((n) => {
    if (n.length < 4) return [n];
    const piece = Math.floor(n.length / 4), chord = chordAt(c, n, m);
    return [0, 1, 2, 3].map((i) => ({ step: n.step + i * piece, length: i === 3 ? n.length - 3 * piece : piece, pitch: step(n.pitch, chord, [0, 1, 0, -1][i]!) }));
  }),
  // Turned over: the second half of each pair of bars runs the other way.
  (list, c, m) => list.map((n) => {
    if (bar(n, m) % 4 < 2) return n;
    const first = list.find((x) => bar(x, m) === bar(n, m))!;
    return { ...n, pitch: step(2 * first.pitch - n.pitch, chordAt(c, n, m), 0) };
  }),
  // A new second tune on the old rhythm: it walks the chord, up and then down.
  (list, c, m) => list.map((n, i) => ({ ...n, pitch: step(list[0]!.pitch, chordAt(c, n, m), [0, 1, 2, 1, 3, 2, 0, -1][i % 8]!) })),
  // Pushed: notes come early and leave room behind them.
  (list, c, m) => list.map((n, i) => {
    const here = n.step % m;
    return i % 2 && here >= 2 ? { step: n.step - 2, length: n.length, pitch: n.pitch } : { ...n, pitch: bar(n, m) % 4 === 3 ? step(n.pitch, chordAt(c, n, m), -1) : n.pitch };
  }),
  // Called and left hanging: the tune for one bar, then a long note while the band answers.
  (list, c, m) => list.flatMap((n) => (bar(n, m) % 2 === 0 ? [n] : n.step % m === 0 ? [{ step: n.step, length: m, pitch: step(n.pitch, chordAt(c, n, m), 1) }] : [])),
];

/** Other colours for the chords: some bars take a chord that shares two notes with the one written. */
function recolour(chords: Chord[], how: number): Chord[] {
  return chords.map((c, i) => {
    const picked = how % 3 === 0 ? i % 4 === 1 : how % 3 === 1 ? i % 4 === 2 : i % 2 === 1;
    if (!picked || c.mark === '5' || i === 0) return c;
    // Down to the relative on one side, or up to it on the other.
    const down = how % 2 === 0;
    const root = c.mark === 'm' ? c.root + (down ? -4 : 3) : c.root + (down ? -3 : 4);
    const wrapped = root > 11 ? root - 12 : root < -6 ? root + 12 : root;
    return { root: wrapped, mark: c.mark === 'm' ? 'M' : 'm' };
  });
}

/** Eight bars of drums with their own shape, instead of one bar over and over. */
function beat(drums: Section['drums'], bars: number, meter: number, how: number, metal: boolean): Section['drums'] {
  const out: Section['drums'] = {};
  for (const [letter, pattern] of Object.entries(drums)) {
    const one = pattern!.replace(/[ ,]/g, '');
    const full = one.repeat(Math.ceil((bars * meter) / one.length)).slice(0, bars * meter).split('');
    full.forEach((mark, s) => {
      const b = Math.floor(s / meter), i = s % meter;
      if (letter === 'k') {
        if (how % 4 === 1 && i === meter - 2 && b % 2) full[s] = 'x';
        if (how % 4 === 2 && b % 4 < 2 && i !== 0) full[s] = '.';
        if (how % 4 === 3 && i === Math.floor(meter / 2) + 2) full[s] = 'x';
      }
      if (letter === 's' && b % 4 === 3 && i >= meter - 4) full[s] = i % 2 ? 'o' : 'x';
      if ((letter === 'h' || letter === 'z') && how % 3 === 1) full[s] = i % 2 ? 'o' : 'x';
      if ((letter === 'h' || letter === 'z') && how % 3 === 2) full[s] = i % 4 === 2 ? 'x' : '.';
      // The band stops dead for the end of a phrase.
      if (how % 5 === 4 && b === bars - 1 && i >= meter / 2 && mark !== '.') full[s] = '.';
    });
    out[letter] = full.join('');
  }
  // The metal faction's extra is anvil and glitch where the others get shaker, rim and clap.
  const extra = (metal ? [['d', 4], ['g', 2], ['m', meter - 3], ['a', 6], ['a', 8], ['t', meter]] as const : [['d', 4], ['z', 2], ['m', meter - 3], ['r', 6], ['c', 8], ['t', meter]] as const)[how % 6]!;
  if (!out[extra[0]]) out[extra[0]] = Array.from({ length: bars * meter }, (_, s) => (s % meter % extra[1] === (extra[1] === meter ? 0 : extra[1] - 2) % extra[1] ? 'o' : '.')).join('');
  return out;
}

/** The same chords, played another way. */
function figure(list: Note[], chords: Chord[], meter: number, how: number, bars: number): Note[] {
  // Moved round within the bar, so the accents fall elsewhere.
  if (how % 3 === 0) return list.map((n) => ({ ...n, step: bar(n, meter) * meter + ((n.step + 4) % meter) }));
  // Every other bar goes back to front.
  if (how % 3 === 1) return list.map((n) => (bar(n, meter) % 2 ? { ...n, step: bar(n, meter) * meter + Math.max(0, meter - (n.step % meter) - n.length) } : n));
  // Rises through the section: silent bars at first would leave a hole, so only the pitch climbs.
  return list.map((n) => ({ ...n, pitch: n.pitch + (bar(n, meter) >= bars / 2 && mod(n.pitch) === 0 ? 7 : 0) }));
}

const HANDS: Record<Voice, Voice[]> = {
  guitar: ['guitar'], bass: ['bass', 'synth'], sub: ['sub'], acid: ['acid', 'pulse'], synth: ['synth', 'pulse', 'mallet'], pulse: ['pulse', 'mallet', 'clean'], stacc: ['stacc', 'pulse'],
  brass: ['horn', 'lead', 'strings'], horn: ['brass', 'strings', 'organ'], lead: ['mind', 'brass', 'synth'], mind: ['lead', 'flute', 'bell'], choir: ['strings', 'organ', 'horn'],
  strings: ['horn', 'flute', 'choir'], organ: ['choir', 'strings', 'brass'], flute: ['strings', 'piano', 'mind'], pluck: ['clean', 'flute', 'mallet'], clean: ['piano', 'mallet', 'flute'],
  piano: ['bell', 'clean', 'strings'], bell: ['mallet', 'piano', 'mind'], mallet: ['bell', 'piano', 'clean'], shred: ['lead', 'brass'],
};

/** The highest pitch each voice is let sing, above its own pitch 0, key and lift included (choir 24 is E6 in E). */
const TOP: Partial<Record<Voice, number>> = { choir: 24, flute: 34, horn: 32, brass: 34, bell: 32, strings: 46, organ: 36, mind: 36, lead: 36, shred: 36, pluck: 36, piano: 39, mallet: 39 };

/** The Cinder Tribunal's songs are metal: a tune moves between guitars, synth and organ, never to flute or bells. */
const METAL_HANDS: Partial<Record<Voice, Voice[]>> = { shred: ['lead', 'shred'], lead: ['shred', 'organ'], organ: ['organ', 'lead'], pulse: ['pulse', 'acid'], clean: ['clean', 'piano'] };

const seedOf = (text: string) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** `keep` opening sections, and the close, stay as written. */
export function develop(score: Score, keep = 3): Score {
  const metal = score.faction === 'teal', hands = metal ? { ...HANDS, ...METAL_HANDS } : HANDS;
  const seed = seedOf(score.title), meter = score.meter, last = score.sections.length - 1;
  const total = score.sections.reduce((n, s) => n + s.bars, 0);
  // Where the new key comes: a stretch past the middle, home again before the loop comes round.
  const rise = [3, 5, 2, -2][seed % 4]!;
  const change = (section: Section, k: number, at: number, how: number, again: number): Section => {
    const bars = section.bars;
    const written = read(section.chords);
    const plain = Array.from({ length: bars }, (_, i) => written[i % written.length]!);
    const chords = k % 3 === 0 ? plain : recolour(plain, how);
    let melodies = 0;
    const lines = section.lines.map((line): Line => {
      const list = unroll(line, bars, meter);
      if (!list.length) return line;
      if (line.follow) {
        // A third that no longer fits its chord moves with the chord.
        const fixed = list.map((n) => {
          const c = chordAt(chords, n, meter), r = mod(n.pitch);
          return (r === 3 || r === 4) && c.mark !== '5' ? { ...n, pitch: n.pitch - r + third(c) } : n;
        });
        const moved = line.voice === 'sub' || line.voice === 'guitar' ? fixed : figure(fixed, chords, meter, how, bars);
        return { ...line, voice: line.voice === 'bass' || line.voice === 'sub' || k % 2 ? line.voice : hands[line.voice][how % hands[line.voice].length]!, track: write(moved, bars, meter) };
      }
      // Notes that leaned on a chord now gone move to the one in its place.
      const fitted = list.map((n) => (n.length >= 4 && isTone(n.pitch, chordAt(plain, n, meter)) ? { ...n, pitch: step(n.pitch, chordAt(chords, n, meter), 0) } : n));
      const told = TUNES[(how + melodies * 3) % TUNES.length]!(fitted, chords, meter);
      const voice = melodies++ === 0 && how % 3 !== 0 ? hands[line.voice][how % hands[line.voice].length]! : line.voice;
      return { ...line, voice, track: write(told, bars, meter) };
    });
    // Late on, a slow high line sings against the tune.
    const tune = section.lines.find((l) => !l.follow);
    // It also steps in wherever the other changes still came out as something heard before.
    if ((tune && at > 0.45 && k % 2) || again > 2) {
      // Each voice sings it where it sounds best: bells and voices an octave under the strings' and flute's line.
      const voice = (metal ? (['shred', 'organ', 'lead', 'strings', 'choir'] as const) : (['strings', 'bell', 'choir', 'flute', 'horn'] as const))[how % 5]!;
      const octave = voice === 'bell' || voice === 'choir' || voice === 'organ' ? 0 : 12;
      const high = chords.map((c, i): Note => ({ step: i * meter, length: meter, pitch: step(octave + mod(c.root), c, [0, 1, 2, 1][(i + how + again) % 4]!) }));
      lines.push({ voice, track: write(high, bars, meter), level: 0.5 });
    }
    // A section already written higher does not climb twice.
    const lift = at > 0.55 && at < 0.82 ? rise : 0, own = section.lift ?? 0;
    const height = own && lift ? Math.max(own, lift) : own + lift;
    // A line climbed or handed to a voice that cannot sing so high comes down an octave.
    const sung = lines.map((line): Line => {
      const top = TOP[line.voice], list = notes(line.track, meter).list;
      if (line.follow || top === undefined || !list.length) return line;
      const over = Math.max(...list.map((n) => n.pitch)) + (line.up ?? 0) + score.key + height - top;
      return over > 0 ? { ...line, up: (line.up ?? 0) - 12 * Math.ceil(over / 12) } : line;
    });
    return { ...section, chords: chords.map((c) => `${c.root}${c.mark}`).join(' '), lines: sung, drums: beat(section.drums, bars, meter, how, metal), lift: height };
  };
  const heard = new Set<string>();
  const key = (s: Section) => JSON.stringify([s.bars, s.chords, s.drums, s.lines, s.lift ?? 0]);
  let before = 0;
  const sections = score.sections.map((section, k): Section => {
    const at = before / total;
    before += section.bars;
    // The opening sections and the close stay as written, so the piece loops cleanly.
    let out = section;
    if (k >= keep && k !== last && section.bars >= 4) {
      for (let again = 0; again < 8; again++) {
        out = change(section, k, at, (seed % 97) + k * 7 + again * 11, again);
        if (!heard.has(key(out))) break;
      }
    }
    heard.add(key(out));
    return out;
  });
  return { ...score, sections };
}
