/** Every instrument and percussion sound in turn, for judging them one at a time. */
import { RATE } from './dsp.ts';
import { INSTRUMENTS, band, calibrate } from './instruments.ts';
import type { Instrument, InstrumentName } from './instruments.ts';
import { PERCUSSION, section } from './percussion.ts';
import type { PercName } from './percussion.ts';
import { space } from './studio-hd.ts';

/** Seconds each one gets. */
export const SLOT = 3;

export const readable = (name: string) => name.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, (c) => c.toUpperCase());

export const tourOrder = (): { name: string; percussion: boolean }[] => [
  ...Object.keys(INSTRUMENTS).map((name) => ({ name, percussion: false })),
  ...Object.keys(PERCUSSION).map((name) => ({ name, percussion: true })),
];

/** The tour as interleaved stereo. */
export async function tour(): Promise<Float32Array> {
  const trims = new Map<InstrumentName, number>();
  await calibrate(Object.keys(INSTRUMENTS) as InstrumentName[], trims);
  const hall = space(2.4, 31, 0.5, 0.4, 0.22, 0.025, 14);
  const order = tourOrder();
  const step = SLOT * RATE;
  const out = new Float32Array((order.length * SLOT + 4) * RATE * 2);
  for (const [k, { name, percussion }] of order.entries()) {
    const c = new OfflineAudioContext(2, (SLOT + 3) * RATE, RATE);
    const master = new GainNode(c, { gain: 2.2 }), room = new ConvolverNode(c, { buffer: hall }), nowhere = new GainNode(c);
    master.connect(c.destination);
    room.connect(new GainNode(c, { gain: 0.7 })).connect(master);
    if (percussion) {
      const hands = section(c, master, room), hit = name as PercName;
      const spec: { seconds: number; swell?: boolean } = PERCUSSION[hit];
      const times = spec.swell || spec.seconds > 2 ? [0.05] : [0.05, 0.6, 0.9, 1.45];
      for (const at of times) hands.hit(hit, at, 0.8, spec.swell ? 2 : undefined);
    } else {
      const players = band({ c, out: master, room, echo: nowhere, chorus: master }, trims);
      const instrument = name as InstrumentName;
      const spec: Instrument = INSTRUMENTS[instrument];
      if (spec.kind === 'held' && (spec.attack ?? 0) >= 0.2) {
        for (const up of [0, 7, 12]) players.note(instrument, spec.mid + up - 5, 0.05, 2.3, 0.7);
      } else {
        [[0, 0.05, 0.32], [3, 0.4, 0.32], [7, 0.75, 0.32], [12, 1.1, 1.2]].forEach(([up, at, length]) => players.note(instrument, spec.mid + up! - 5, at!, length!, 1));
      }
    }
    const part = await c.startRendering();
    const l = part.getChannelData(0), r = part.getChannelData(1);
    for (let i = 0; i < part.length; i++) {
      const j = (k * step + i) * 2;
      if (j + 1 >= out.length) break;
      // The tail of one fades before the next has finished.
      const fade = i < step ? 1 : Math.max(0, 1 - (i - step) / (RATE * 1.5));
      out[j] = out[j]! + l[i]! * fade; out[j + 1] = out[j + 1]! + r[i]! * fade;
    }
  }
  let most = 0;
  for (const v of out) most = Math.max(most, Math.abs(v));
  return out.map((v) => (v * 0.89) / Math.max(0.89, most));
}
