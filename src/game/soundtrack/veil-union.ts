/**
 * The test engine's samples of the Veil Union's Soviet voice: a factory march, a waltz and a dance. Minor keys with the
 * raised seventh, fourths and fifths, and a bass that steps between root and fifth. The full soundtrack in veil.ts has
 * its own versions of these three, written for the approved engine. All tunes are original.
 */
import { arrange } from './arrange.ts';
import type { Tune } from './arrange.ts';
import type { Score } from './score.ts';

export const UNION_TUNES: { tune: Tune; /** Which sections a sample keeps; the closing one is always added. */ keep: number[] }[] = [
  {
    keep: [0, 1, 2, 3, 5, 6, 7],
    tune: {
      name: 'Banners in the Smoke', bpm: 116, key: -2, form: 'anthem',
      drums: 'k:x.......x....... s:....x..x....x.xx b:x...x...x...x...',
      alt: 'k:x...x...x...x... s:....x.......x... a:....x.......x... R:x.x.x.x.x.x.xxxx',
      chords: '0m 5m 10M 3M 8M 5m 7M 0m', bridge: '8M 3M 5m 7M',
      riff: 'guitar: 0:4 0:2 0:2 0:4 0:2 0:2', bass: 'bass: 0:4 7:4 0:4 7:4', fig: 'clean: 0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2',
      hook: 'brass: 7:6 12:2 12:4 14:2 15:2 | 17:6 15:2 12:4 8:4 | 14:6 10:2 14:4 17:4 | 15:12 10:4 | 20:6 19:2 15:4 12:4 | 17:4 20:4 17:4 15:4 | 19:4 14:4 11:4 14:4 | 12:12 7:4',
      verse: 'choir: 0:8 7:4 8:4 | 5:6 7:2 8:8 | 10:8 5:4 2:4 | 3:6 5:2 7:8 | 8:8 12:4 8:4 | 5:4 8:4 12:8 | 11:8 7:4 11:4 | 12:16',
      pad: 0.35, choir: 0.45,
    },
  },
  {
    keep: [0, 2, 3, 4, 6],
    tune: {
      name: 'Lamplight at the Works', bpm: 84, key: 0, meter: 12, form: 'nocturne',
      drums: 'k:x........... s:....o...o... u:....x...x...',
      alt: 'k:x........... s:....o...o... h:x.x.x.x.x.x.',
      chords: '0m 5m 7M 0m 8M 5m 7M 0m', bridge: '3M 10M 5m 7M',
      bass: 'bass: 0:4 -:8', fig: 'clean: -:4 12:4 12:4',
      hook: 'organ: 7:4 12:4 15:4 | 17:8 12:4 | 14:4 11:4 14:4 | 15:8 12:4 | 20:4 19:4 15:4 | 17:4 15:4 12:4 | 14:6 12:2 11:4 | 12:12',
      verse: 'flute: 3:6 5:2 7:4 | 8:8 5:4 | 7:4 11:4 14:4 | 12:12 | 12:6 10:2 8:4 | 8:4 7:4 5:4 | 7:8 2:4 | 0:12',
      pad: 0.5,
    },
  },
  {
    keep: [0, 1, 2, 3, 4, 5],
    tune: {
      name: 'Furnace Dance', bpm: 148, key: 0, form: 'assault',
      drums: 'k:x...x...x...x... s:..x...x...x...x.',
      alt: 'k:x...x...x...x... s:..x...x...x...x. h:x.x.x.x.x.x.x.x.',
      chords: '0m 0m 5m 0m 7M 7M 0m 0m', bridge: '8M 3M 5m 7M',
      riff: 'guitar: 0:2 0:2 0:2 0:2 7:2 0:2 7:2 0:2', bass: 'bass: 0:2 12:2 7:2 12:2 0:2 12:2 7:2 12:2',
      hook: 'clean: 12:2 11:2 12:2 14:2 15:2 14:2 12:2 7:2 | 15:2 14:2 15:2 17:2 19:4 15:4 | 17:2 15:2 17:2 19:2 20:2 19:2 17:2 12:2 | 19:2 17:2 15:2 14:2 12:4 7:4 | 14:2 11:2 14:2 17:2 19:2 17:2 14:2 11:2 | 11:2 14:2 17:2 14:2 19:4 14:4 | 15:2 19:2 24:4 22:2 20:2 19:4 | 15:2 14:2 11:2 14:2 12:8',
      verse: 'brass: 0:4 3:4 7:4 3:4 | 0:4 3:4 7:8 | 5:4 8:4 12:4 8:4 | 7:4 3:4 0:8 | 7:4 11:4 14:4 11:4 | 7:4 11:4 14:8 | 12:4 7:4 3:4 7:4 | 0:12 -:4',
    },
  },
];

export function unionSamples(): Score[] {
  return UNION_TUNES.map(({ tune, keep }) => {
    const full = arrange(tune, 'violet');
    return { ...full, sections: [...keep.map((i) => full.sections[i]!), full.sections.at(-1)!] };
  });
}
