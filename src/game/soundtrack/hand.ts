/**
 * Helpers for writing songs by hand, section by section, and for stretching a written piece to full length: the piece
 * is heard as written first, then its body comes round again, changed every time by `develop`, until it lasts five
 * minutes, and its close leads straight back into its opening.
 */
import { MIN_SECONDS } from './arrange.ts';
import { develop } from './develop.ts';
import { seconds } from './score.ts';
import type { Drums, Line, Score, Section, Voice } from './score.ts';

/** A tune written in the key. */
export const tune = (voice: Voice, track: string, more: Partial<Line> = {}): Line => ({ voice, track, ...more });
/** A line that counts from each bar's chord. */
export const chord = (voice: Voice, track: string, more: Partial<Line> = {}): Line => ({ voice, track, follow: true, ...more });
export const part = (bars: number, chords: string, drums: Drums, lines: Line[], more: Partial<Section> = {}): Section => ({ bars, chords, drums, lines, ...more });
/** Bars of silence in a drum pattern. */
export const rest = (bars: number, meter = 16) => '.'.repeat(bars * meter);
/** One strike at the top of a section of `bars` bars, then silence. */
export const once = (bars: number, meter = 16) => 'x' + '.'.repeat(bars * meter - 1);
/** A roll that thickens over four bars. */
export const swell = '....x.......x...' + '..x...x...x...x.' + 'x.x.x.x.x.x.x.x.' + 'xxxxxxxxxxxxxxxx';
/** The same bar of a line `n` times. */
export const times = (line: string, n: number) => Array.from({ length: n }, () => line).join(' | ');
/** A one-bar drum pattern for `n` bars, then a last bar of its own. */
export const end = (pattern: string, n: number, last: string) => pattern.repeat(n) + last;

/** A written piece. `again` lists, by number, the sections that come round after it; otherwise all but the first and last. */
export interface Piece extends Score { again?: number[] }

export function lengthen(piece: Piece): Score {
  const { again, ...score } = piece;
  const written = score.sections;
  const close = written[written.length - 1]!;
  const body = again ? again.map((k) => written[k]!) : written.slice(1, -1);
  const out = written.slice(0, -1);
  const long = () => seconds({ ...score, sections: [...out, close] }) >= MIN_SECONDS;
  // Never stop on a short passage that leads somewhere: finish the phrase it starts.
  const full = Math.min(8, ...body.map((s) => s.bars).filter((b) => b >= 8), Math.max(...body.map((s) => s.bars)));
  for (let i = 0; !long() || out[out.length - 1]!.bars < full; i++) out.push(body[i % body.length]!);
  out.push(close);
  return develop({ ...score, sections: out }, written.length - 1);
}
