/**
 * Turns a song's hand-written material into a full piece of five minutes or more. Each form orders its sections its own
 * way and develops them on every return, and ends so that it runs straight back into its start.
 */
import { seconds } from './score.ts';
import type { Drums, Line, Score, Section, Voice } from './score.ts';
import type { Theme, ThemeSection } from './themes.ts';

export const MIN_SECONDS = 300;

export type Form = 'anthem' | 'climb' | 'assault' | 'tide' | 'rondo' | 'ritual' | 'descent' | 'nocturne';

/**
 * One song's material. Lines are written "voice: notes". `riff`, `bass` and `fig` count from the bar's chord; `hook` and
 * `verse` are tunes written in the key. Drums are "letter:pattern" words.
 */
export interface Tune {
  name: string; bpm: number; key: number; meter?: number; swing?: number; form: Form;
  drums: string; alt?: string; chords: string; bridge: string;
  riff?: string; bass: string; hook: string; verse: string; fig?: string;
  pad?: number; choir?: number; drone?: number;
  /** Who doubles the tune in the big sections, and who takes the solo, if not the usual partner. */
  double?: Voice; solo?: Voice;
}

type Kind = 'intro' | 'groove' | 'riff' | 'hook' | 'big' | 'verse' | 'duet' | 'break' | 'build' | 'solo' | 'perc' | 'calm';

const FORMS: Record<Form, { open: Kind[]; loop: Kind[]; close: Kind }> = {
  anthem: { open: ['intro', 'riff'], loop: ['hook', 'verse', 'hook', 'break', 'build', 'big'], close: 'intro' },
  climb: { open: ['intro', 'groove', 'riff'], loop: ['duet', 'hook', 'break', 'groove', 'build', 'big'], close: 'intro' },
  assault: { open: ['riff', 'hook'], loop: ['verse', 'big', 'perc', 'solo', 'break', 'build', 'big'], close: 'build' },
  tide: { open: ['intro', 'hook'], loop: ['calm', 'big', 'verse', 'perc', 'build', 'hook'], close: 'intro' },
  rondo: { open: ['intro', 'hook'], loop: ['verse', 'hook', 'solo', 'hook', 'break', 'hook', 'duet'], close: 'intro' },
  ritual: { open: ['intro', 'perc'], loop: ['groove', 'duet', 'perc', 'big', 'calm', 'riff', 'hook'], close: 'perc' },
  descent: { open: ['big', 'riff'], loop: ['verse', 'calm', 'groove', 'build', 'hook', 'solo'], close: 'build' },
  nocturne: { open: ['intro', 'calm'], loop: ['groove', 'verse', 'duet', 'calm', 'hook', 'break'], close: 'intro' },
};
const SHORT: Kind[] = ['intro', 'build', 'perc'];

/** A quieter colour for each voice, and a partner to double it. */
const SOFT: Record<Voice, Voice> = { guitar: 'clean', bass: 'bass', sub: 'sub', acid: 'synth', synth: 'sub', pulse: 'bell', stacc: 'strings', brass: 'horn', horn: 'flute', lead: 'flute', mind: 'bell', choir: 'strings', strings: 'horn', organ: 'choir', flute: 'piano', pluck: 'clean', clean: 'piano', piano: 'bell', bell: 'mallet', mallet: 'bell', shred: 'clean' };
const PARTNER: Record<Voice, Voice> = { guitar: 'brass', bass: 'synth', sub: 'bass', acid: 'sub', synth: 'bass', pulse: 'strings', stacc: 'horn', brass: 'lead', horn: 'strings', lead: 'choir', mind: 'lead', choir: 'strings', strings: 'horn', organ: 'brass', flute: 'strings', pluck: 'flute', clean: 'strings', piano: 'strings', bell: 'choir', mallet: 'bell', shred: 'brass' };

function drumsOf(text: string): Drums {
  return Object.fromEntries(text.split(/\s+/).filter(Boolean).map((word) => word.split(':') as [string, string]));
}
function lineOf(text: string, o: Partial<Line> = {}): Line {
  const cut = text.indexOf(':');
  return { voice: text.slice(0, cut) as Voice, track: text.slice(cut + 1).trim(), ...o };
}
/** Only the light percussion, for openings and quiet passages. */
const light = (d: Drums): Drums => Object.fromEntries(Object.entries(d).filter(([k]) => 'hzorwdu'.includes(k)));
const strike = (meter: number, every: number) => Array.from({ length: meter }, (_, i) => (i % every === 0 ? 'x' : '.')).join('');

export function arrange(t: Tune, faction: Score['faction']): Score {
  const meter = t.meter ?? 16;
  const main = drumsOf(t.drums);
  const alt: Drums = t.alt ? drumsOf(t.alt) : { ...main, o: `..x.${'..x.'.repeat(8)}`.slice(0, meter) };
  const riff = t.riff ? lineOf(t.riff, { follow: true }) : null;
  const bass = lineOf(t.bass, { follow: true });
  const hook = lineOf(t.hook), verse = lineOf(t.verse);
  const fig = t.fig ? lineOf(t.fig, { follow: true }) : null;
  const back = fig ?? riff ?? bass;
  const some = (...lines: (Line | null)[]) => lines.filter((l): l is Line => !!l);
  const long: Line = { ...bass, track: `0:${meter}` };
  const quiet = (l: Line, level: number): Line => ({ ...l, level });
  const pad = t.pad ?? 0, choir = t.choir ?? 0;

  /** `round` counts the returns of the form: each one is voiced a little differently. */
  const section = (kind: Kind, round: number): Section => {
    const base: Section = { bars: SHORT.includes(kind) ? 4 : 8, chords: t.chords, drums: main, lines: [], pad, choir, drone: t.drone ?? 0 };
    const tune2: Line = round % 2 ? { ...verse, voice: SOFT[verse.voice] } : verse;
    const double: Line = { ...hook, voice: t.double ?? PARTNER[hook.voice], level: 0.6 };
    switch (kind) {
      case 'intro': return { ...base, drums: light(main), lines: some(back, back === bass ? null : quiet(long, 0.6)), pad: Math.max(pad, 1), level: 1.5, fill: true };
      case 'groove': return { ...base, lines: some(bass, fig ?? riff), fill: true };
      case 'riff': return { ...base, lines: some(bass, riff ?? fig, round ? quiet({ ...verse, voice: SOFT[verse.voice] }, 0.6) : null), crash: true, fill: true };
      case 'hook': return { ...base, drums: round % 2 ? alt : main, lines: some(bass, riff, hook, round > 1 && fig ? quiet(fig, 0.6) : null), crash: true, fill: true };
      case 'big': return { ...base, drums: alt, lines: some(bass, riff, hook, double, fig ? quiet(fig, 0.6) : null), choir: Math.max(choir, 0.4), crash: true, fill: true, lift: round > 1 ? 2 : 0 };
      case 'verse': return { ...base, lines: some(bass, tune2, fig ? quiet(fig, 0.65) : riff ? quiet(riff, 0.55) : null), fill: true };
      case 'duet': return { ...base, drums: round % 2 ? main : alt, lines: some(bass, tune2, quiet({ ...hook, voice: SOFT[hook.voice] }, 0.55), riff ? quiet(riff, 0.5) : null), fill: true };
      case 'break': return { ...base, chords: t.bridge, drums: light(main), lines: some(long, { ...verse, voice: round % 2 ? PARTNER[verse.voice] : verse.voice }, round ? quiet(back, 0.5) : null), pad: Math.max(pad, 0.9), choir: Math.max(choir, 0.7), level: 1.3 };
      case 'build': return { ...base, chords: t.bridge, drums: { ...light(main), k: strike(meter, 4), R: strike(meter, 4) + strike(meter, 2) + strike(meter, 2) + 'x'.repeat(meter) }, lines: some(bass, riff ?? fig), fill: true };
      case 'solo': {
        const voice: Voice = t.solo ?? (riff?.voice === 'guitar' ? 'shred' : verse.voice === 'piano' || verse.voice === 'flute' ? verse.voice : round % 2 ? PARTNER[hook.voice] : SOFT[hook.voice]);
        return { ...base, drums: alt, lines: some(bass, riff, { ...verse, voice, up: ['shred', 'bell', 'mallet', 'pluck'].includes(voice) ? 0 : 12, level: 0.85 }), crash: true, fill: true };
      }
      case 'perc': return { ...base, drums: { ...main, ...(t.alt ? alt : { m: '..........x.x.xx'.slice(-meter).padStart(meter, '.') }) }, lines: some(bass), fill: true };
      case 'calm': return { ...base, drums: light(main), lines: some(long, { ...hook, voice: SOFT[hook.voice] }, back === bass ? null : quiet(back, 0.7)), pad: Math.max(pad, 0.9), level: 1.3 };
    }
  };

  const form = FORMS[t.form];
  const score: Score = { title: t.name, faction, tempo: t.bpm, key: t.key, meter, swing: t.swing ?? 0, sections: form.open.map((k) => section(k, 0)) };
  const close = section(form.close, 0);
  for (let i = 0; seconds({ ...score, sections: [...score.sections, close] }) < MIN_SECONDS; i++) {
    score.sections.push(section(form.loop[i % form.loop.length]!, Math.floor(i / form.loop.length)));
  }
  score.sections.push(close);
  // A lute is quieter than the rest of the band: where it carries a written song, bring it forward.
  score.sections = score.sections.map((s) => ({ ...s, lines: s.lines.map((l) => (l.voice === 'pluck' ? { ...l, level: (l.level ?? 1) * 1.7 } : l)) }));
  return score;
}

/** One of the approved themes, its own sections first and then developed out to full length. */
export function extend(theme: Theme): Score {
  const turn = (s: ThemeSection): Section => {
    const lines: Line[] = [];
    for (const voice of ['guitar', 'bass', 'pulse'] as const) if (s[voice]) lines.push({ voice, track: s[voice]!, follow: true });
    for (const voice of ['brass', 'lead', 'mind', 'pluck'] as const) if (s[voice]) lines.push({ voice, track: s[voice]! });
    const words: [string, string | undefined][] = [['k', s.kick], ['s', s.snare], ['h', s.hat], ['b', s.boots], ['R', s.roll], ['w', s.hand], ['t', s.taiko], ['S', s.stab]];
    return {
      bars: s.bars, chords: s.chords, lines, drums: Object.fromEntries(words.filter(([, p]) => p).map(([k, p]) => [k, p!.replace(/ /g, '')])),
      pad: s.pad ?? 0, choir: s.choir ?? 0, crash: !!s.crash, fill: !!s.fill, level: s.level ?? 1,
    };
  };
  const [intro, riff, main, bridge, again, end] = theme.sections.map(turn) as [Section, Section, Section, Section, Section, Section];
  const tune = main.lines.find((l) => !l.follow)!;
  const over = (s: Section, voice: Voice, level: number): Section => ({ ...s, lines: [...s.lines, { ...tune, voice, level }] });
  const without = (s: Section, ...voices: Voice[]): Section => ({ ...s, lines: s.lines.filter((l) => !voices.includes(l.voice)) });
  const score: Score = { title: theme.title, faction: theme.faction, tempo: theme.tempo, key: theme.key, meter: 16, swing: 0, sections: [intro, riff, main, bridge, again] };
  const returns: Section[] = [
    over(riff, SOFT[tune.voice], 0.7),
    without(main, tune.voice),
    { ...without(riff, 'guitar'), bars: 4, drums: { ...riff.drums, t: 'x..x..x...x.x...' }, crash: false },
    main,
    { ...bridge, lines: [...bridge.lines.filter((l) => l.follow), { ...tune, voice: 'piano', level: 0.9 }] },
    again,
    { ...without(intro, 'brass'), lines: [...without(intro, 'brass').lines, { ...tune, voice: PARTNER[tune.voice], level: 0.7 }], level: 1.4 },
    riff,
    { ...main, lift: 2 },
    bridge,
    again,
  ];
  for (let i = 0; seconds({ ...score, sections: [...score.sections, end] }) < MIN_SECONDS; i++) score.sections.push(returns[i % returns.length]!);
  score.sections.push(end);
  return score;
}
