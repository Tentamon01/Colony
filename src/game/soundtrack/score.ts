/** What a piece of the soundtrack is made of: sections of drum patterns and melodic lines. */
export type Voice =
  | 'guitar' | 'bass' | 'sub' | 'acid' | 'synth' | 'pulse' | 'stacc' | 'brass' | 'horn' | 'lead' | 'mind' | 'choir'
  | 'strings' | 'organ' | 'flute' | 'pluck' | 'clean' | 'piano' | 'bell' | 'mallet' | 'shred';

/**
 * Drum letters: k kick, s snare, h hat, o open hat, c clap, r rim, t taiko, b boots, R field-drum roll, w hand drum,
 * m tom, a anvil, z shaker, e deep electronic kick, d ride, u brush, g glitch, S orchestral blow.
 * In a pattern x strikes and o strikes softly.
 */
export type Drums = Partial<Record<string, string>>;

/** A melodic line. With `follow` its pitches count from the bar's chord, otherwise from the key. */
export interface Line { voice: Voice; track: string; follow?: boolean; up?: number; level?: number }

export interface Section {
  bars: number;
  /** One chord a bar, going round: semitones above the key, then m (minor), M (major) or 5 (bare). */
  chords: string;
  drums: Drums;
  lines: Line[];
  pad?: number; choir?: number; drone?: number;
  crash?: boolean; fill?: boolean;
  /** Volume of the whole section, and semitones it is raised. */
  level?: number; lift?: number;
}

export interface Score {
  title: string; faction: 'amber' | 'teal' | 'violet';
  tempo: number; /** Semitones above E. */ key: number; /** Sixteenths to a bar. */ meter: number; /** How late the off-beats fall. */ swing: number;
  sections: Section[];
}

export interface Note { step: number; pitch: number; length: number }

/** Reads "pitch:length" notes, '-' resting and '|' ending a bar. A bar that does not add up is fitted to the meter. */
export function notes(track: string, meter = 16): { list: Note[]; steps: number; fitted: number } {
  const list: Note[] = [];
  let start = 0, fitted = 0;
  for (const bar of track.split('|')) {
    let at = 0;
    const words = bar.trim().split(/\s+/);
    for (const [i, word] of words.entries()) {
      const [pitch, size] = word.split(':');
      let length = Number(size);
      if (!(length > 0) || (pitch !== '-' && !Number.isFinite(Number(pitch)))) throw new Error(`bad note "${word}" in: ${track}`);
      length = Math.min(length, meter - at);
      if (i === words.length - 1) length = meter - at;
      if (length !== Number(size)) fitted++;
      if (length > 0 && pitch !== '-') list.push({ step: start + at, pitch: Number(pitch), length });
      at += length;
    }
    start += meter;
  }
  return { list, steps: start, fitted };
}

export const seconds = (s: Score): number => s.sections.reduce((n, part) => n + part.bars, 0) * s.meter * (15 / s.tempo);
