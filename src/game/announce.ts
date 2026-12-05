/**
 * Announcements are the user's own recordings in public/voice (see docs/voice-lines.md), played through a
 * radio effect. A line with no recording is silent.
 */
export type Line =
  | 'raid-sighted' | 'raid-started' | 'building-lost' | 'plundered' | 'raid-over' | 'construction-complete'
  | 'hq-deployed' | 'low-power' | 'no-credits' | 'cannot-build' | 'unit-lost' | 'recruited' | 'goal-complete'
  | 'boss-incoming' | 'supply-drop' | 'storm' | 'nuke-warning' | 'run-won' | 'run-lost';

import { settings } from './sound';

let context: AudioContext | null = null;
let playing: AudioBufferSourceNode | null = null;

export async function announce(line: Line): Promise<void> {
  try {
    const response = await fetch(`/voice/${line}.wav`);
    if (!response.ok) return;
    context ??= new AudioContext();
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    // Narrow band, a little drive, then even loudness: a field radio.
    const high = new BiquadFilterNode(context, { type: 'highpass', frequency: 350 });
    const low = new BiquadFilterNode(context, { type: 'lowpass', frequency: 3200 });
    const drive = new WaveShaperNode(context, { curve: Float32Array.from({ length: 256 }, (_, i) => Math.tanh((i / 127.5 - 1) * 2.5)) });
    const level = new DynamicsCompressorNode(context, { threshold: -22, ratio: 8 });
    playing?.stop();
    playing = new AudioBufferSourceNode(context, { buffer });
    playing.connect(high).connect(low).connect(drive).connect(level).connect(new GainNode(context, { gain: settings.master * settings.voice })).connect(context.destination);
    playing.start();
  } catch { /* A missing or unreadable file stays silent. */ }
}
