/** Effects are made here from oscillators and noise; the music is our own, played from soundtrack/. Nothing borrowed. */
export interface Settings { master: number; music: number; effects: number; voice: number; /** 'auto', 'off', or the number of one song to keep looping. */
  track: string; /** Show the damage of each hit in Survivor. */ damageNumbers: boolean }

import { Jukebox } from './jukebox';
import type { Faction } from './soundtrack/index.ts';

let jukebox: Jukebox | null = null;

const KEY = 'colony.settings';
const DEFAULTS: Settings = { master: 0.8, music: 0.5, effects: 0.7, voice: 0.9, track: 'auto', damageNumbers: false };

function load(): Settings {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...DEFAULTS }; }
}
export const settings = load();

let ctx: AudioContext | null = null;
let buses: { master: GainNode; music: GainNode; effects: GainNode } | null = null;
let noise: AudioBuffer;

export function applySettings(): void {
  localStorage.setItem(KEY, JSON.stringify(settings));
  if (!buses) return;
  for (const k of ['master', 'music', 'effects'] as const) buses[k].gain.value = settings[k];
}

function start(): void {
  if (!ctx) {
    ctx = new AudioContext();
    const master = new GainNode(ctx), music = new GainNode(ctx), effects = new GainNode(ctx);
    // The songs come ready mastered, so only the effects are held down.
    music.connect(master);
    effects.connect(new DynamicsCompressorNode(ctx, { threshold: -12, ratio: 6 })).connect(master);
    master.connect(ctx.destination);
    buses = { master, music, effects };
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    applySettings();
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

/** A note that slides from `from` to `to` and dies away. */
function tone(to: AudioNode, type: OscillatorType, from: number, end: number, length: number, level: number, at = 0): void {
  const t = ctx!.currentTime + at;
  const o = new OscillatorNode(ctx!, { type, frequency: from }), g = new GainNode(ctx!, { gain: 0 });
  o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + length);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + length);
  o.connect(g).connect(to); o.start(t); o.stop(t + length + 0.05);
}
/** A burst of filtered noise: shots, blasts, drums. */
function hiss(to: AudioNode, kind: BiquadFilterType, from: number, end: number, length: number, level: number, at = 0): void {
  const t = ctx!.currentTime + at;
  const s = new AudioBufferSourceNode(ctx!, { buffer: noise, loop: true }), f = new BiquadFilterNode(ctx!, { type: kind, frequency: from }), g = new GainNode(ctx!, { gain: level });
  f.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + length);
  g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.001, t + length);
  s.connect(f).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + length + 0.05);
}

const EFFECTS = {
  shot: { gap: 0.07, play: (o: AudioNode) => { hiss(o, 'bandpass', 2600, 700, 0.07, 0.35); tone(o, 'square', 220, 70, 0.05, 0.08); } },
  zap: { gap: 0.12, play: (o: AudioNode) => { tone(o, 'sawtooth', 1800, 140, 0.16, 0.14); hiss(o, 'highpass', 3000, 5000, 0.1, 0.12); } },
  blast: { gap: 0.1, play: (o: AudioNode) => { hiss(o, 'lowpass', 1400, 60, 0.5, 0.7); tone(o, 'sine', 120, 35, 0.4, 0.5); } },
  kill: { gap: 0.06, play: (o: AudioNode) => { hiss(o, 'bandpass', 900, 200, 0.12, 0.25); tone(o, 'square', 160, 50, 0.1, 0.07); } },
  hurt: { gap: 0.4, play: (o: AudioNode) => tone(o, 'sawtooth', 190, 80, 0.2, 0.2) },
  pickup: { gap: 0.09, play: (o: AudioNode) => tone(o, 'triangle', 880, 1500, 0.07, 0.12) },
  level: { gap: 0.3, play: (o: AudioNode) => [392, 523, 659, 784].forEach((f, i) => tone(o, 'triangle', f, f, 0.22, 0.2, i * 0.07)) },
  click: { gap: 0.03, play: (o: AudioNode) => { hiss(o, 'highpass', 4000, 3000, 0.025, 0.2); tone(o, 'square', 520, 340, 0.03, 0.06); } },
  build: { gap: 0.1, play: (o: AudioNode) => { for (let i = 0; i < 3; i++) { hiss(o, 'bandpass', 1800, 900, 0.08, 0.5, i * 0.13); tone(o, 'triangle', 300, 220, 0.09, 0.15, i * 0.13); } } },
  sell: { gap: 0.1, play: (o: AudioNode) => [900, 700, 1200].forEach((f, i) => tone(o, 'triangle', f, f, 0.1, 0.16, i * 0.06)) },
  deny: { gap: 0.2, play: (o: AudioNode) => { tone(o, 'square', 150, 140, 0.1, 0.12); tone(o, 'square', 120, 110, 0.16, 0.12, 0.12); } },
  siren: { gap: 3, play: (o: AudioNode) => { for (let i = 0; i < 3; i++) { tone(o, 'sawtooth', 330, 620, 0.45, 0.12, i * 0.9); tone(o, 'sawtooth', 620, 330, 0.45, 0.12, i * 0.9 + 0.45); } } },
};
export type Effect = keyof typeof EFFECTS;

const last = new Map<Effect, number>();
/** Plays an effect, no more often than it can be told apart. */
export function sfx(name: Effect): void {
  if (!ctx || !buses || ctx.state !== 'running') return;
  const { gap, play } = EFFECTS[name];
  if (ctx.currentTime - (last.get(name) ?? -9) < gap) return;
  last.set(name, ctx.currentTime);
  play(buses.effects);
}

/**
 * Starts the music for a screen, and wakes the sound at the player's first click or key. Left to itself it plays the
 * faction's base or battle songs, each once through, in a shuffled order; a song picked in the jukebox loops.
 */
export function initSound(scene: 'base' | 'combat', faction: string): void {
  jukebox = new Jukebox(faction as Faction, scene === 'combat');
  setInterval(() => {
    if (ctx && buses && ctx.state === 'running') jukebox!.update(ctx, buses.music, settings.track);
  }, 250);
  for (const type of ['pointerdown', 'keydown'] as const) window.addEventListener(type, start, true);
  document.addEventListener('click', (e) => { if ((e.target as Element).closest?.('button')) sfx('click'); });
}

/** The settings window, over whatever is on screen. */
export function openSettings(): void {
  if (document.querySelector('#settings')) return;
  const box = Object.assign(document.createElement('div'), { id: 'settings' });
  const panel = document.createElement('div');
  panel.append(Object.assign(document.createElement('h2'), { textContent: 'Settings' }));
  const row = (label: string, control: HTMLElement) => {
    const l = document.createElement('label');
    l.append(label, control);
    panel.append(l);
  };
  for (const [key, label] of [['master', 'Master volume'], ['music', 'Music'], ['effects', 'Effects'], ['voice', 'Announcer']] as const) {
    const input = Object.assign(document.createElement('input'), { type: 'range', min: '0', max: '1', step: '0.05', value: String(settings[key]) });
    input.addEventListener('input', () => { settings[key] = Number(input.value); applySettings(); });
    input.addEventListener('change', () => sfx('shot'));
    row(label, input);
  }
  const track = document.createElement('select');
  const songs = (jukebox?.songs ?? []).map((s): [string, string] =>
    [String(s.n), `${s.n + 1}. ${s.title} (${s.battle ? 'battle' : 'base'}, ${Math.floor(s.seconds / 60)}:${String(Math.floor(s.seconds % 60)).padStart(2, '0')})`]);
  for (const [value, text] of [['auto', 'Fit the moment'], ['off', 'No music'], ...songs]) track.append(Object.assign(document.createElement('option'), { value, textContent: text }));
  track.value = settings.track;
  if (!track.value) track.value = 'auto';
  track.addEventListener('change', () => { settings.track = track.value; applySettings(); });
  row('Jukebox', track);
  const numbers = Object.assign(document.createElement('input'), { type: 'checkbox', checked: settings.damageNumbers });
  numbers.addEventListener('change', () => { settings.damageNumbers = numbers.checked; applySettings(); });
  row('Damage numbers', numbers);
  const close = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Done' });
  const shut = () => { box.remove(); window.removeEventListener('keydown', onKey, true); };
  // Escape closes this window and goes no further.
  const onKey = (e: KeyboardEvent) => { if (e.code === 'Escape') { e.stopImmediatePropagation(); shut(); } };
  window.addEventListener('keydown', onKey, true);
  close.addEventListener('click', shut);
  panel.append(close);
  box.append(panel);
  document.body.append(box);
}
