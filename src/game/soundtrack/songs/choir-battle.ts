/** The Null Choir, battle songs: choirs over machines, bells over guitars; cold, ceremonial and merciless. */
import { chord, end, once, part, rest, swell, times, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import { blackPulse } from '../opus-samples.ts';
import type { Drums } from '../score.ts';

const violet = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'violet' as const, tempo, key, meter, swing });
const stop = (line: string, bars: number, meter = 16) => `${times(line, bars - 1)} | 0:2 -:${meter - 2}`;
const soft = (pattern: string) => pattern.replace(/x/g, 'o');

// ---- Black Frequency (from the approved sample) ----
const freqAcid = '0:2 -:1 0:1 -:2 12:1 0:1 -:2 0:1 6:1 7:2 -:2';
const freqSub = '0:3 0:3 0:2 -:2 0:3 0:3';
const freqFig = '12:1 7:1 3:1 7:1 12:1 7:1 3:1 7:1 12:1 7:1 3:1 7:1 12:1 7:1 3:1 7:1';
const freqHook = '-:2 12:2 11:2 7:6 -:4 | -:2 12:2 14:2 15:6 -:4 | -:2 15:2 10:2 6:6 -:4 | 14:6 11:2 6:8 | -:2 19:2 18:2 15:6 -:4 | -:2 19:2 22:2 24:6 -:4 | -:2 22:2 18:2 15:6 -:4 | 18:6 14:2 11:8';
const freqVerse = '0:12 3:4 | 7:16 | 6:12 3:4 | 2:8 -1:8';
const freqA = '0m 0m 3m 11m';
const freq: Drums = { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xx' };
const freqHigh: Drums = { k: 'x..x..x.x.x.....', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx' };

const blackFrequency: Piece = {
  ...violet('Black Frequency', 108, -1),
  sections: [
    part(4, freqA, { h: 'x.x.x.x.x.x.x.xx' }, [chord('pulse', freqFig, { level: 0.7 }), chord('sub', freqSub)], { pad: 0.4, level: 1.4 }),
    part(8, freqA, freq, [chord('acid', freqAcid), chord('sub', freqSub), chord('pulse', freqFig, { level: 0.5 })], { pad: 0.3, crash: true, fill: true }),
    part(8, freqA, freq, [tune('lead', freqHook), chord('acid', freqAcid, { level: 0.8 }), chord('sub', freqSub)], { pad: 0.3, fill: true }),
    part(8, freqA, { ...freq, g: '..............x.' }, [tune('synth', freqVerse, { up: 12 }), chord('pulse', freqFig, { level: 0.6 }), chord('sub', freqSub)], { pad: 0.4, choir: 0.3, fill: true }),
    part(8, '8m 6m 8m 11m', { k: 'x.........x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.x.' },
      [tune('choir', '15:16 | 13:16 | 11:16 | 14:16'), tune('mind', '20:8 15:8 | 18:8 13:8 | 15:8 11:8 | 18:8 14:8', { level: 0.6 }), chord('sub', '0:16')], { choir: 0.8, pad: 0.5, level: 1.1 }),
    part(8, freqA, { ...freqHigh, S: once(8) },
      [tune('lead', freqHook), tune('choir', freqVerse, { up: 12, level: 0.6 }), chord('acid', freqAcid, { level: 0.8 }), chord('pulse', freqFig, { level: 0.4 }), chord('sub', freqSub)], { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(4, '0m 3m 11m 0m', { k: end('x.....x.x.......', 3, 'x...............'), s: end('....x.......x...', 3, rest(1)) },
      [tune('lead', '-:2 12:2 11:2 7:6 -:4 | -:2 15:2 10:2 6:6 -:4 | 14:6 11:2 6:8 | 12:2 -:14'), chord('acid', stop(freqAcid, 4)), chord('sub', stop(freqSub, 4))], { crash: true }),
  ],
};

// ---- Procession of Knives ----
const knives = '0:2 -:2 0:2 -:2 3:4 7:4 | 6:2 -:2 6:2 -:2 9:4 13:4 | 12:2 -:2 12:2 -:2 15:4 19:4 | 18:2 -:2 18:2 -:2 13:8 | 8:2 -:2 8:2 -:2 11:4 15:4 | 14:2 -:2 14:2 -:2 18:8 | 20:2 -:2 15:2 -:2 11:8 | 11:4 14:4 19:8';
const knivesA = '0m 6m 0m 6m 8m 11m 8m 7M';
const knivesB = '1M 1M 0m 0m 6m 6m 7M 7M';
const knivesChoir = '13:16 | 17:16 | 15:16 | 12:16 | 13:16 | 18:16 | 14:16 | 11:16';
const procession: Drums = { t: 'x.......x.......', k: 'x.......x.......', s: '....x.......x...' };

const processionOfKnives: Piece = {
  ...violet('Procession of Knives', 92, -4),
  sections: [
    part(4, '0m 6m 0m 7M', { t: 'x.......x.......' }, [chord('bell', '0:16', { up: -24, level: 0.8 }), chord('sub', '0:16')], { drone: 0.8, pad: 0.3, level: 1.5 }),
    part(8, knivesA, procession, [tune('brass', knives), chord('organ', '0:6 0:2 7:8', { level: 0.6 }), chord('sub', '0:6 0:2 7:8')], { choir: 0.4, pad: 0.3 }),
    part(8, knivesB, { ...procession, R: rest(7) + '........x.x.xxxx' }, [tune('choir', knivesChoir), chord('organ', '0:6 0:2 7:8', { level: 0.6 }), chord('sub', '0:16')], { choir: 0.7, pad: 0.4, fill: true }),
    part(8, knivesA, { ...procession, s: '....x.......x.x.', h: 'x.x.x.x.x.x.x.x.' },
      [tune('brass', knives), tune('choir', '7:16 | 9:16 | 7:16 | 6:16 | 8:16 | 6:16 | 8:16 | 11:16', { level: 0.6 }), chord('organ', '0:6 0:2 7:8', { level: 0.5 }), chord('sub', '0:6 0:2 7:8')], { choir: 0.6, crash: true, fill: true }),
    part(4, '1M 0m 6m 7M', { t: 'x...x...x...x...', R: swell }, [tune('bell', '1:16 | 0:16 | 1:16 | 2:16', { level: 0.6 }), chord('sub', '0:16')], { choir: 0.8, drone: 0.5, level: 1.2 }),
    part(8, knivesB, { t: 'x.......x.......', k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('choir', knivesChoir), tune('brass', knivesChoir, { up: -12, level: 0.6 }), tune('mind', '17:8 20:8 | 13:8 8:8 | 19:8 24:8 | 15:8 12:8 | 18:8 21:8 | 13:8 9:8 | 19:8 23:8 | 26:16', { up: -12, level: 0.5 }), chord('sub', '0:6 0:2 7:8')],
      { choir: 0.9, crash: true, fill: true, lift: 1 }),
    part(4, '0m 6m 7M 0m', { t: end('x.......x.......', 3, 'x...............') }, [tune('brass', '0:2 -:2 0:2 -:2 3:4 7:4 | 6:2 -:2 6:2 -:2 9:4 13:4 | 11:4 14:4 19:8 | 12:4 -:12'), chord('sub', '0:16')], { choir: 0.5, drone: 0.6, crash: true }),
  ],
};

// ---- Void Engines ----
const voidRiff = '0:2 0:2 -:2 0:1 0:1 -:2 0:2 7:2 6:2';
const voidDrive = '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2';
const voidTheme = '12:4 15:4 19:8 | 24:4 22:2 19:2 15:8 | 16:4 19:4 23:8 | 28:4 26:2 23:2 19:8 | 24:4 27:4 31:8 | 27:4 24:2 19:2 15:8 | 20:4 23:4 27:8 | 26:12 -:4';
const voidChoir = '15:16 | 11:16 | 13:16 | 9:16 | 10:16 | 15:16 | 14:16 | 11:16';
const voidA = '0m 0m 4m 4m 0m 0m 8m 7M';
const engine: Drums = { k: 'x..x..x.x.......', s: '....x.......x...', a: '..x...x...x...x.', h: 'x.x.x.x.x.x.x.x.' };

const voidEngines: Piece = {
  ...violet('Void Engines', 126, 2),
  sections: [
    part(4, '0m 0m 4m 7M', { a: '..x...x...x...x.' }, [chord('synth', voidDrive, { level: 0.8 })], { pad: 0.3, drone: 0.4, level: 1.4 }),
    part(8, '0m 0m 4m 4m', engine, [chord('guitar', voidRiff), chord('synth', voidDrive)], { crash: true, fill: true }),
    part(8, voidA, engine, [tune('lead', voidTheme, { up: -12 }), chord('guitar', voidRiff, { level: 0.8 }), chord('synth', voidDrive)], { choir: 0.3, fill: true }),
    part(8, '8m 8m 6m 6m 3m 3m 7M 7M', { ...engine, h: 'xxxxxxxxxxxxxxxx' }, [tune('choir', voidChoir), chord('guitar', '0:8 0:8', { level: 0.6 }), chord('synth', voidDrive)], { choir: 0.7, fill: true }),
    part(4, '0m 4m 8m 7M', { a: 'x.x.x.x.x.x.x.x.', S: 'x...............' + rest(3) }, [tune('organ', '12:16 | 11:16 | 11:16 | 14:16'), chord('sub', '0:16')], { choir: 0.8, drone: 0.6, level: 1.2 }),
    part(8, voidA, { ...engine, o: '..x...x...x...x.' },
      [tune('lead', voidTheme, { up: -12 }), tune('organ', voidTheme, { up: -24, level: 0.5 }), chord('guitar', voidRiff), chord('synth', voidDrive)], { choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(8, '8m 8m 6m 6m 3m 3m 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', a: '..x...x...x...x.', h: 'xxxxxxxxxxxxxxxx' },
      [tune('choir', voidChoir), tune('lead', '20:4 23:4 27:8 | 23:4 20:4 15:8 | 18:4 21:4 25:8 | 21:4 18:4 13:8 | 15:4 18:4 22:8 | 22:4 18:4 15:8 | 19:4 23:4 26:8 | 23:12 -:4', { up: -12, level: 0.7 }), chord('guitar', voidRiff), chord('synth', voidDrive)],
      { choir: 0.8, crash: true, fill: true, lift: 2 }),
    part(4, '0m 4m 7M 0m', { k: end('x..x..x.x.......', 3, 'x...............'), a: end('..x...x...x...x.', 3, rest(1)) },
      [tune('lead', '12:4 15:4 19:8 | 16:4 19:4 23:8 | 26:12 -:4 | 24:2 -:14', { up: -12 }), chord('guitar', stop(voidRiff, 4)), chord('synth', stop(voidDrive, 4))], { crash: true }),
  ],
};

// ---- The Unmaking ----
const unmakeRiff = '0:3 0:3 0:2 -:2 0:3 0:3';
const unmakeHook = '12:6 7:6 3:4 | 8:6 11:6 15:4 | 21:6 18:6 13:4 | 11:6 2:6 -1:4 | 19:6 15:6 12:4 | 20:6 23:6 27:4 | 25:6 21:6 18:4 | 23:6 19:6 14:4';
const unmakeChoir = '15:16 | 14:16 | 15:16 | 16:16 | 18:16 | 18:16 | 18:16 | 19:16';
const unmakeA = '0m 8m 6m 11m 0m 8m 6m 7M';
const unmake: Drums = { k: 'x..x....x..x....', s: '........x.......', t: '............x.x.' };

const theUnmaking: Piece = {
  ...violet('The Unmaking', 116, 1),
  sections: [
    part(4, '0m 8m 6m 7M', { t: 'x...............' + rest(1) }, [chord('guitar', '0:16 | -:16', { level: 0.6 }), chord('sub', '0:16')], { drone: 0.6, choir: 0.4, level: 1.4 }),
    part(8, '0m 8m 6m 11m', unmake, [chord('guitar', unmakeRiff), chord('sub', unmakeRiff)], { crash: true, fill: true }),
    part(8, unmakeA, unmake, [tune('organ', unmakeHook, { up: -12 }), chord('guitar', unmakeRiff, { level: 0.8 }), chord('sub', unmakeRiff)], { choir: 0.4, fill: true }),
    part(8, '3m 11m 8m 4m 3m 11m 6m 7M', { ...unmake, h: 'x.x.x.x.x.x.x.x.' }, [tune('choir', unmakeChoir, { up: -12 }), chord('organ', '0:8 7:8', { level: 0.5 }), chord('guitar', unmakeRiff, { level: 0.6 }), chord('sub', unmakeRiff)], { choir: 0.7, fill: true }),
    part(4, '0m 11m 6m 7M', { t: 'x.....x.....x...' }, [tune('bell', '0:16 | -1:16 | 1:16 | 2:16', { level: 0.7 }), chord('sub', '0:16')], { choir: 0.9, drone: 0.6, level: 1.2 }),
    part(8, unmakeA, { ...unmake, h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('organ', unmakeHook, { up: -12 }), tune('brass', unmakeHook, { up: -12, level: 0.55 }), chord('guitar', unmakeRiff), chord('sub', unmakeRiff)], { choir: 0.6, crash: true, fill: true, lift: 1 }),
    part(8, '3m 11m 8m 4m 3m 11m 6m 7M', { k: 'x..x..x.x..x....', s: '........x.......', t: '............x.x.', h: 'xxxxxxxxxxxxxxxx' },
      [tune('choir', unmakeChoir, { up: -12 }), tune('organ', '10:8 15:8 | 11:8 18:8 | 20:8 15:8 | 19:8 23:8 | 22:8 18:8 | 23:8 18:8 | 21:8 13:8 | 19:8 23:8', { up: -12, level: 0.6 }), chord('guitar', unmakeRiff), chord('sub', unmakeRiff)],
      { choir: 0.9, crash: true, fill: true, lift: 1 }),
    part(4, '0m 8m 7M 0m', { k: end('x..x....x..x....', 3, 'x...............') }, [tune('organ', '12:6 7:6 3:4 | 8:6 11:6 15:4 | 23:6 19:6 14:4 | 12:16', { up: -12 }), chord('guitar', stop(unmakeRiff, 4)), chord('sub', stop(unmakeRiff, 4))], { choir: 0.6, crash: true }),
  ],
};

// ---- Shatterbell ----
const shatter = '12:2 19:2 15:2 12:2 24:4 19:4 | 15:8 12:8 | 12:2 16:2 21:2 16:2 24:4 21:4 | 16:8 21:8 | 17:2 20:2 24:2 20:2 29:4 24:4 | 20:8 17:8 | 19:2 23:2 26:2 23:2 31:4 26:4 | 23:12 -:4';
const shards = '0:1 7:1 12:1 19:1 12:1 7:1 0:1 7:1 12:1 19:1 12:1 7:1 0:1 7:1 12:1 7:1';
const shatterLead = '15:4 20:4 23:8 | 27:12 -:4 | 15:4 18:4 22:8 | 27:12 -:4 | 13:4 17:4 20:8 | 25:12 -:4 | 19:4 23:4 26:8 | 31:12 -:4';
const shatterA = '0m 0m 9m 9m 5m 5m 7M 7M';
const breakage: Drums = { k: 'x.....x...x.....', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', g: '..x.....x.....x.' };

const shatterbell: Piece = {
  ...violet('Shatterbell', 132, -2),
  sections: [
    part(4, '0m 0m 9m 7M', {}, [tune('bell', '12:2 19:2 15:2 12:2 24:4 19:4 | 15:8 12:8 | 12:2 16:2 21:2 16:2 24:4 21:4 | 23:12 -:4', { up: -24 })], { drone: 0.6, pad: 0.4, level: 1.5 }),
    part(8, shatterA, breakage, [chord('mallet', shards, { level: 0.7 }), chord('sub', '0:6 0:2 -:2 0:2 7:4')], { pad: 0.3, crash: true }),
    part(8, shatterA, breakage, [tune('bell', shatter, { up: -24 }), chord('mallet', shards, { level: 0.6 }), chord('sub', '0:6 0:2 -:2 0:2 7:4')], { pad: 0.3, fill: true }),
    part(8, '8m 8m 3m 3m 1M 1M 7M 7M', { ...breakage, k: 'x.x...x...x.....' }, [tune('lead', shatterLead, { up: -12 }), chord('mallet', shards, { level: 0.5 }), chord('sub', '0:6 0:2 -:2 0:2 7:4')], { choir: 0.5, fill: true }),
    part(4, '0m 9m 5m 7M', { g: 'x.x.xx.x.x.xx.xx', S: 'x.......x.......' + rest(3) }, [chord('sub', '0:16'), tune('choir', '12:16 | 12:16 | 12:16 | 11:16')], { choir: 0.8, drone: 0.5, level: 1.2 }),
    part(8, shatterA, { ...breakage, o: '..x...x...x...x.' },
      [tune('bell', shatter, { up: -24 }), tune('lead', shatter, { up: -24, level: 0.5 }), chord('mallet', shards, { level: 0.5 }), chord('sub', '0:6 0:2 -:2 0:2 7:4')], { choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '8m 8m 3m 3m 1M 1M 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '..x.....x.....x.' },
      [tune('lead', shatterLead, { up: -12 }), tune('choir', '8:16 | 11:16 | 10:16 | 15:16 | 8:16 | 13:16 | 11:16 | 14:16', { level: 0.6 }), chord('mallet', shards, { level: 0.5 }), chord('sub', '0:6 0:2 -:2 0:2 7:4')], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(4, '0m 9m 7M 0m', { k: end('x.....x...x.....', 3, 'x...............') }, [tune('bell', '12:2 19:2 15:2 12:2 24:4 19:4 | 12:2 16:2 21:2 16:2 24:4 21:4 | 23:12 -:4 | 24:2 -:14', { up: -24 }), chord('mallet', stop(shards, 4))], { crash: true }),
  ],
};

// ---- Hunting Signal ----
const huntPulse = '12:1 0:1 0:1 12:1 0:1 0:1 12:1 0:1 0:1 12:1 0:1 0:1 12:1 0:1 7:1 0:1';
const huntTheme = '12:6 15:2 12:8 | 19:6 18:2 15:8 | 17:6 20:2 17:8 | 24:6 23:2 20:8 | 24:6 27:2 24:8 | 19:6 22:2 15:8 | 18:6 22:2 25:8 | 23:12 -:4';
const huntLead = '20:2 -:2 20:2 -:2 23:4 20:4 | 27:8 23:8 | 22:2 -:2 22:2 -:2 18:4 15:4 | 22:8 18:8 | 20:2 -:2 20:2 -:2 23:4 27:4 | 32:8 27:8 | 26:2 -:2 23:2 -:2 19:4 14:4 | 19:12 -:4';
const huntA = '0m 0m 5m 5m 0m 0m 6M 7M';
const chase: Drums = { e: 'x.....x...x.....', s: '....x.......x...', h: '..x...x...x...x.', g: '.x.....x.....x..' };

const huntingSignal: Piece = {
  ...violet('Hunting Signal', 120, 3),
  sections: [
    part(4, '0m 0m 5m 7M', {}, [chord('pulse', huntPulse, { level: 0.7 }), chord('bell', '0:2 -:14', { up: -12, level: 0.6 })], { drone: 0.6, pad: 0.4, level: 1.4 }),
    part(8, huntA, chase, [tune('mind', huntTheme, { up: -12 }), chord('pulse', huntPulse, { level: 0.6 }), chord('sub', '0:4 0:4 0:4 0:4')], { pad: 0.3, fill: true }),
    part(8, '8m 8m 3m 3m 8m 8m 7M 7M', { ...chase, h: 'xxxxxxxxxxxxxxxx' }, [tune('lead', huntLead, { up: -12 }), chord('acid', '0:1 0:1 12:1 0:1 -:1 0:1 7:1 0:1 0:1 12:1 0:1 -:1 6:1 7:1 0:1 12:1', { level: 0.7 }), chord('sub', '0:4 0:4 0:4 0:4')], { pad: 0.3, fill: true }),
    part(8, huntA, { e: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', m: '..........x.x.xx', g: '.x.....x.....x..' },
      [chord('acid', '0:1 0:1 12:1 0:1 -:1 0:1 7:1 0:1 0:1 12:1 0:1 -:1 6:1 7:1 0:1 12:1'), chord('pulse', huntPulse, { level: 0.6 }), chord('sub', '0:16'), tune('bell', '3:16 | 7:16 | 8:16 | 12:16 | 7:16 | 3:16 | 6:16 | 11:16', { level: 0.5 })], { pad: 0.3, crash: true, fill: true }),
    part(4, '0m 5m 6M 7M', { g: 'x..x..x..x..x..x' }, [chord('pulse', huntPulse), tune('choir', '12:16 | 12:16 | 13:16 | 14:16')], { choir: 0.8, pad: 0.5, level: 1.2 }),
    part(8, huntA, { ...chase, o: '..x...x...x...x.' },
      [tune('mind', huntTheme, { up: -12 }), tune('choir', '3:16 | 7:16 | 5:16 | 8:16 | 7:16 | 3:16 | 6:16 | 11:16', { level: 0.6 }), chord('pulse', huntPulse, { level: 0.5 }), chord('sub', '0:4 0:4 0:4 0:4')], { choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(8, '8m 8m 3m 3m 8m 8m 7M 7M', { e: 'x.x...x...x.x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '.x.....x.....x..' },
      [tune('lead', huntLead, { up: -12 }), tune('mind', '8:16 | 11:16 | 10:16 | 6:16 | 11:16 | 15:16 | 14:16 | 11:16', { level: 0.5 }), chord('pulse', huntPulse, { level: 0.5 }), chord('sub', '0:4 0:4 0:4 0:4')], { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(4, '0m 5m 7M 0m', { e: end('x.....x...x.....', 3, 'x...............') }, [tune('mind', '12:6 15:2 12:8 | 17:6 20:2 17:8 | 23:12 -:4 | 24:2 -:14', { up: -12 }), chord('pulse', stop(huntPulse, 4))], { crash: true }),
  ],
};

// ---- Seven Silences ----
const silenceRiff = '0:2 0:2 7:2 0:2 0:2 7:2 12:2';
const silenceHook = '12:7 15:7 | 11:4 6:4 2:6 | 13:7 18:7 | 11:4 8:4 3:6 | 19:7 24:7 | 23:4 18:4 14:6 | 20:7 25:7 | 23:4 19:4 14:6';
const silenceChoir = '15:14 | 18:14 | 15:14 | 20:14 | 18:14 | 13:14 | 14:14 | 11:14';
const silenceA = '0m 11m 6m 8m 0m 11m 1M 7M';
const silences: Drums = { k: 'x...x...x.x...', t: 'x.............', s: '....x.....x...' };

const sevenSilences: Piece = {
  ...violet('Seven Silences', 120, -1, 14),
  sections: [
    part(4, '0m 11m 6m 7M', { t: 'x.............' }, [chord('stacc', silenceRiff, { level: 0.7 })], { drone: 0.5, pad: 0.3, level: 1.4 }),
    part(8, silenceA, silences, [tune('brass', silenceHook), chord('stacc', silenceRiff, { level: 0.7 }), chord('sub', '0:4 0:4 0:6')], { choir: 0.4, crash: true, fill: true }),
    part(8, '3m 3m 8m 8m 6m 6m 7M 7M', { ...silences, h: 'x.x.x.x.x.x.x.' }, [tune('choir', silenceChoir), chord('stacc', silenceRiff, { level: 0.6 }), chord('sub', '0:4 0:4 0:6')], { choir: 0.7, fill: true }),
    part(4, '0m 11m 6m 8m', { t: 'x.............' + 'x.............' + rest(2, 14) }, [chord('stacc', `${silenceRiff} | ${silenceRiff} | -:14 | -:14`), chord('sub', '0:14 | 0:14 | -:14 | -:14')], { drone: 0.7, level: 1.2 }),
    part(8, silenceA, { k: 'x...x...x.x...', t: 'x.......x.....', s: '....x.....x...', h: 'xxxxxxxxxxxxxx' },
      [tune('lead', silenceHook, { up: -12 }), tune('mind', '0:14 | 2:14 | 13:14 | 8:14 | 7:14 | 6:14 | 8:14 | 11:14', { up: 12, level: 0.5 }), chord('stacc', silenceRiff, { level: 0.6 }), chord('sub', '0:4 0:4 0:6')], { choir: 0.4, crash: true, fill: true }),
    part(8, silenceA, { ...silences, S: once(8, 14) },
      [tune('brass', silenceHook), tune('choir', silenceHook, { level: 0.5 }), chord('stacc', silenceRiff), chord('sub', '0:4 0:4 0:6')], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(8, '3m 3m 8m 8m 6m 6m 7M 7M', { k: 'x.x.x...x.x...', t: 'x.......x.....', s: '....x.....x...', h: 'xxxxxxxxxxxxxx' },
      [tune('choir', silenceChoir), tune('brass', silenceChoir, { up: -12, level: 0.6 }), chord('stacc', silenceRiff), chord('sub', '0:4 0:4 0:6')], { choir: 0.9, crash: true, fill: true, lift: 2 }),
    part(4, '0m 11m 7M 0m', { t: end('x.............', 3, 'x.............') }, [tune('brass', '12:7 15:7 | 11:4 6:4 2:6 | 23:4 19:4 14:6 | 12:4 -:10'), chord('stacc', stop(silenceRiff, 4, 14))], { choir: 0.5, crash: true }),
  ],
};

// ---- Iron Choirmaster ----
const masterHook = '12:4 12:4 15:4 12:4 | 25:8 18:8 | 18:4 18:4 22:4 18:4 | 12:16 | 15:4 15:4 20:4 15:4 | 23:8 18:8 | 20:4 20:4 23:4 27:4 | 26:16';
const masterOrgan = '0:4 3:4 7:4 3:4 | 6:4 13:4 18:8 | 10:4 6:4 3:4 6:4 | 12:16 | 8:4 11:4 15:4 11:4 | 11:4 14:4 18:8 | 15:4 11:4 8:4 11:4 | 11:16';
const masterRiff = '0:6 0:2 0:6 0:2';
const masterA = '0m 6m 3m 0m 8m 11m 8m 7M';
const anvilMarch: Drums = { t: 'x...x...x...x...', a: '......x.......x.', k: 'x.......x.......' };

const ironChoirmaster: Piece = {
  ...violet('Iron Choirmaster', 100, -3),
  sections: [
    part(4, '0m 6m 3m 7M', { t: 'x...x...x...x...' }, [tune('choir', '7:16 | 6:16 | 6:16 | 7:16', { level: 0.8 }), chord('sub', '0:16')], { drone: 0.6, level: 1.4 }),
    part(8, masterA, anvilMarch, [tune('choir', masterHook, { up: -12 }), chord('guitar', masterRiff), chord('organ', '0:16', { level: 0.5 }), chord('sub', masterRiff)], { choir: 0.5, crash: true, fill: true }),
    part(8, masterA, { ...anvilMarch, h: 'x.x.x.x.x.x.x.x.' }, [tune('organ', masterOrgan), chord('guitar', masterRiff, { level: 0.8 }), chord('sub', masterRiff)], { choir: 0.6, fill: true }),
    part(8, '3m 3m 6m 6m 8m 8m 7M 7M', { t: 'x.......x.......', k: 'x.....x.x.......', s: '....x.......x...' },
      [tune('brass', '15:8 18:8 | 22:16 | 18:8 21:8 | 25:16 | 20:8 23:8 | 27:16 | 23:8 26:8 | 23:16'), chord('guitar', masterRiff, { level: 0.6 }), chord('sub', masterRiff)], { choir: 0.8, fill: true }),
    part(4, '0m 6m 8m 7M', { a: 'x.x.x.x.x.x.x.x.', S: 'x...............' + rest(3) }, [chord('sub', '0:16'), tune('organ', '12:16 | 13:16 | 11:16 | 11:16')], { choir: 0.9, drone: 0.5, level: 1.2 }),
    part(8, masterA, { ...anvilMarch, s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('choir', masterHook, { up: -12 }), tune('brass', masterHook, { up: -12, level: 0.55 }), tune('organ', masterOrgan, { level: 0.4 }), chord('guitar', masterRiff), chord('sub', masterRiff)], { choir: 0.8, crash: true, fill: true, lift: 1 }),
    part(8, '3m 3m 6m 6m 8m 8m 7M 7M', { t: 'x...x...x...x...', k: 'x.x...x.x.......', s: '....x.......x...', a: '......x.......x.' },
      [tune('brass', '15:8 18:8 | 22:16 | 18:8 21:8 | 25:16 | 20:8 23:8 | 27:16 | 23:8 26:8 | 23:16'), tune('choir', '10:16 | 15:16 | 13:16 | 9:16 | 11:16 | 15:16 | 14:16 | 11:16', { level: 0.6 }), chord('guitar', masterRiff), chord('sub', masterRiff)],
      { choir: 1, crash: true, fill: true, lift: 1 }),
    part(4, '0m 6m 7M 0m', { t: end('x...x...x...x...', 3, 'x...............') }, [tune('choir', '12:4 12:4 15:4 12:4 | 25:8 18:8 | 26:16 | 24:16', { up: -12 }), chord('guitar', '0:16 | 0:16 | 0:16 | 0:4 -:12'), chord('sub', '0:16')], { choir: 0.7, crash: true }),
  ],
};

// ---- Swarm Geometry ----
const lattice = '0:1 12:1 7:1 0:1 12:1 7:1 0:1 12:1 7:1 0:1 12:1 7:1 0:1 12:1 7:1 19:1';
const geometryTheme = '12:4 15:4 19:8 | 15:4 18:4 22:8 | 18:4 21:4 25:8 | 21:4 24:4 28:8 | 24:4 19:4 15:8 | 27:4 22:4 18:8 | 30:4 25:4 21:8 | 26:12 -:4';
const geometryChoir = '15:16 | 14:16 | 14:16 | 12:16 | 11:16 | 11:16 | 9:16 | 11:16';
const geometryA = '0m 3m 6m 9m 0m 3m 6m 7M';
const geometry: Drums = { k: 'x...x...x...x...', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '..x..x..x..x..x.' };

const swarmGeometry: Piece = {
  ...violet('Swarm Geometry', 136, 5),
  sections: [
    part(4, '0m 3m 6m 9m', { g: '..x..x..x..x..x.' }, [chord('pulse', lattice, { level: 0.7 })], { pad: 0.5, drone: 0.4, level: 1.4 }),
    part(8, geometryA, geometry, [chord('pulse', lattice, { level: 0.7 }), chord('mallet', '12:2 7:2 0:2 7:2 12:2 7:2 0:2 7:2', { level: 0.5 }), chord('sub', '0:4 0:4 0:4 0:4')], { pad: 0.3, crash: true }),
    part(8, geometryA, geometry, [tune('lead', geometryTheme, { up: -12 }), chord('pulse', lattice, { level: 0.6 }), chord('sub', '0:4 0:4 0:4 0:4')], { pad: 0.3, fill: true }),
    part(8, '8m 11m 2m 5m 8m 11m 2m 7M', { ...geometry, o: '..x...x...x...x.' }, [tune('choir', geometryChoir), chord('mallet', '12:2 7:2 0:2 7:2 12:2 7:2 0:2 7:2', { level: 0.6 }), chord('sub', '0:4 0:4 0:4 0:4')], { choir: 0.6, fill: true }),
    part(4, '0m 3m 6m 9m', { g: 'x.xx.xx.xx.xx.xx' }, [chord('pulse', lattice), chord('mallet', lattice, { up: 12, level: 0.5 }), tune('choir', '7:16 | 6:16 | 9:16 | 12:16')], { choir: 0.8, pad: 0.4, level: 1.2 }),
    part(8, geometryA, { ...geometry, o: '..x...x...x...x.' },
      [tune('lead', geometryTheme, { up: -12 }), tune('bell', geometryTheme, { up: -36, level: 0.4 }), chord('pulse', lattice, { level: 0.5 }), chord('sub', '0:4 0:4 0:4 0:4')], { choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '8m 11m 2m 5m 8m 11m 2m 7M', { k: 'x.x.x.x.x.x.x.x.', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '..x..x..x..x..x.' },
      [tune('choir', geometryChoir), tune('lead', '20:4 23:4 27:8 | 23:4 26:4 30:8 | 26:4 29:4 33:8 | 29:4 24:4 20:8 | 23:4 20:4 15:8 | 26:4 23:4 18:8 | 29:4 26:4 21:8 | 23:12 -:4', { up: -24, level: 0.7 }), chord('pulse', lattice, { level: 0.5 }), chord('sub', '0:4 0:4 0:4 0:4')],
      { choir: 0.7, crash: true, fill: true }),
    part(4, '0m 3m 7M 0m', { k: end('x...x...x...x...', 3, 'x...............') }, [tune('lead', '12:4 15:4 19:8 | 15:4 18:4 22:8 | 26:12 -:4 | 24:2 -:14', { up: -12 }), chord('pulse', stop(lattice, 4))], { crash: true }),
  ],
};

// ---- Eclipse Advance ----
const advanceRiff = '0:4 0:2 0:2 0:4 0:2 0:2';
const advanceTheme = '0:6 3:2 7:8 | 8:6 11:2 15:8 | 12:6 15:2 19:8 | 16:6 19:2 23:8 | 24:6 19:2 15:8 | 23:6 20:2 15:8 | 18:6 14:2 11:8 | 14:8 19:8';
const advanceChoir = '13:16 | 18:16 | 15:16 | 10:16 | 13:16 | 17:16 | 14:16 | 11:16';
const advanceA = '0m 8m 0m 4m 0m 8m 11m 7M';
const advance: Drums = { t: 'x.......x.......', k: 'x...x...x...x...', s: '....x.......x...' };

const eclipseAdvance: Piece = {
  ...violet('Eclipse Advance', 112, 0),
  sections: [
    part(4, '0m 8m 4m 7M', { t: 'x.......x.......', R: swell }, [chord('sub', '0:16')], { drone: 0.7, choir: 0.4, level: 1.4 }),
    part(8, advanceA, advance, [tune('brass', advanceTheme), chord('guitar', advanceRiff), chord('sub', advanceRiff)], { choir: 0.4, crash: true, fill: true }),
    part(8, '6m 6m 3m 3m 1M 1M 7M 7M', { ...advance, h: 'x.x.x.x.x.x.x.x.' }, [tune('choir', advanceChoir), chord('guitar', advanceRiff, { level: 0.7 }), chord('sub', advanceRiff)], { choir: 0.7, fill: true }),
    part(8, advanceA, { ...advance, h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
      [tune('brass', advanceTheme), tune('lead', advanceTheme, { level: 0.45 }), chord('guitar', advanceRiff), chord('sub', advanceRiff)], { choir: 0.5, crash: true, fill: true }),
    part(4, '0m 8m 11m 7M', { t: 'x.x.x.x.x.x.x.x.', S: 'x...............' + rest(3) }, [tune('organ', '12:16 | 11:16 | 11:16 | 11:16'), chord('sub', '0:16')], { choir: 0.9, drone: 0.5, level: 1.2 }),
    part(8, '6m 6m 3m 3m 1M 1M 7M 7M', { t: 'x.......x.......', k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('choir', advanceChoir), tune('brass', advanceChoir, { up: -12, level: 0.6 }), chord('guitar', advanceRiff), chord('sub', advanceRiff)], { choir: 0.9, crash: true, fill: true, lift: 2 }),
    part(8, advanceA, { ...advance, h: 'xxxxxxxxxxxxxxxx', S: once(8) },
      [tune('brass', advanceTheme), tune('choir', advanceTheme, { level: 0.5 }), chord('guitar', advanceRiff), chord('sub', advanceRiff)], { choir: 0.8, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8m 7M 0m', { t: end('x.......x.......', 3, 'x...............') }, [tune('brass', '0:6 3:2 7:8 | 8:6 11:2 15:8 | 14:8 19:8 | 12:4 -:12'), chord('guitar', stop(advanceRiff, 4)), chord('sub', stop(advanceRiff, 4))], { choir: 0.5, crash: true }),
  ],
};

// ---- Needle and Thread ----
const needlePizz = '0:1 -:1 12:1 -:1 7:1 -:1 0:1 -:1 12:1 -:1 7:1 -:1';
const needleTheme = '12:2 13:2 12:2 7:6 | 13:2 16:2 13:2 8:6 | 15:2 19:2 15:2 12:6 | 16:2 20:2 16:2 13:6 | 15:4 20:4 23:4 | 21:4 18:4 13:4 | 14:4 19:4 23:4 | 19:12';
const needleMind = '15:12 | 18:12 | 15:12 | 20:12 | 13:12 | 16:12 | 14:12 | 11:12';
const needleA = '0m 1m 0m 1m 8m 6m 7M 7M';
const stitch: Drums = { k: 'x.....x.....', r: '...x.....x..', g: '.....x.....x', z: 'x.x.x.x.x.x.' };

const needleAndThread: Piece = {
  ...violet('Needle and Thread', 104, 6, 12),
  sections: [
    part(4, '0m 1m 0m 7M', { r: '...x.....x..' }, [chord('pluck', needlePizz, { level: 1.4 })], { drone: 0.5, pad: 0.3, level: 1.5 }),
    part(8, needleA, stitch, [tune('clean', needleTheme), chord('pluck', needlePizz, { level: 1.2 }), chord('sub', '0:6 0:6')], { pad: 0.3, fill: true }),
    part(8, '3m 3m 8m 8m 1m 1m 7M 7M', { ...stitch, h: '..x...x...x.' }, [tune('mind', needleMind, { up: -12 }), chord('pluck', needlePizz), chord('sub', '0:6 0:6')], { pad: 0.4, choir: 0.3, fill: true }),
    part(8, needleA, { k: 'x..x..x.....', r: '...x.....x..', g: '.....x.....x', h: 'x.xx.xx.xx.x' },
      [tune('clean', needleTheme), tune('stacc', needleTheme, { level: 0.5 }), chord('acid', '0:2 -:1 0:1 -:2 12:2 0:1 -:1 7:2', { level: 0.6 }), chord('sub', '0:6 0:6')], { pad: 0.3, crash: true, fill: true }),
    part(4, '8m 6m 1m 7M', { g: 'x.x..x.x..xx' }, [tune('choir', '15:12 | 13:12 | 13:12 | 14:12'), chord('sub', '0:12')], { choir: 0.8, drone: 0.5, level: 1.2 }),
    part(8, '3m 3m 8m 8m 1m 1m 7M 7M', { k: 'x..x..x..x..', r: '...x.....x..', g: '.....x.....x', h: 'xxxxxxxxxxxx' },
      [tune('mind', needleMind, { up: -12 }), tune('clean', '10:2 15:2 18:2 15:2 10:4 | 22:12 | 11:2 15:2 20:2 15:2 11:4 | 23:12 | 8:2 13:2 16:2 13:2 8:4 | 20:12 | 11:2 14:2 19:2 14:2 11:4 | 19:12', { level: 0.7 }), chord('pluck', needlePizz), chord('sub', '0:6 0:6')],
      { pad: 0.3, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(8, needleA, { ...stitch, h: 'x.xx.xx.xx.x', S: once(8, 12) },
      [tune('clean', needleTheme), tune('choir', '7:12 | 8:12 | 7:12 | 8:12 | 8:12 | 9:12 | 11:12 | 11:12', { level: 0.6 }), chord('pluck', needlePizz), chord('acid', '0:2 -:1 0:1 -:2 12:2 0:1 -:1 7:2', { level: 0.5 }), chord('sub', '0:6 0:6')],
      { pad: 0.3, choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(4, '0m 1m 7M 0m', { r: end('...x.....x..', 3, rest(1, 12)) }, [tune('clean', '12:2 13:2 12:2 7:6 | 13:2 16:2 13:2 8:6 | 19:12 | 12:2 -:10'), chord('pluck', stop(needlePizz, 4, 12), { level: 1.2 })], { crash: true }),
  ],
};

// ---- Gravity Well ----
const wellRiff = '0:11 0:5';
const wellHook = '19:11 15:5 | 21:11 18:5 | 11:11 6:5 | 8:11 -1:5 | 19:11 16:5 | 18:11 13:5 | 6:11 2:5 | 0:16';
const wellChoir = '12:16 | 13:16 | 2:16 | 3:16 | 16:16 | 13:16 | 2:16 | 0:16';
const wellA = '0m 6m 11m 8m 4m 6m 11m 0m';
const crush: Drums = { k: 'x..........x....', t: 'x...............', s: '........x.......' };

const gravityWell: Piece = {
  ...violet('Gravity Well', 84, -7),
  sections: [
    part(4, '0m 6m 11m 0m', { t: 'x...............' + rest(1) }, [tune('choir', '7:16 | 9:16 | 6:16 | 7:16', { level: 0.8 }), chord('sub', '0:16')], { drone: 0.9, pad: 0.4, level: 1.5 }),
    part(8, wellA, crush, [tune('brass', wellHook), chord('guitar', wellRiff), chord('sub', wellRiff)], { choir: 0.5, crash: true }),
    part(8, wellA, { ...crush, h: 'x...x...x...x...' }, [tune('choir', wellChoir, { up: 12 }), chord('guitar', wellRiff, { level: 0.8 }), chord('sub', wellRiff)], { choir: 0.7, fill: true }),
    part(8, '9m 9m 3m 3m 11m 11m 7M 7M', { k: 'x.......x.......', t: 'x.......x.......', s: '........x.......' },
      [tune('organ', '12:16 | 16:16 | 15:16 | 10:16 | 14:16 | 18:16 | 14:16 | 11:16'), tune('brass', '4:16 | 9:16 | 10:16 | 3:16 | 6:16 | 11:16 | 7:16 | 2:16', { level: 0.6 }), chord('sub', '0:16')], { choir: 0.8, pad: 0.4, fill: true }),
    part(4, '0m 11m 6m 7M', { t: 'x.......x.....x.', S: 'x...............' + rest(3) }, [tune('bell', '0:16 | -1:16 | 1:16 | 2:16', { level: 0.7 }), chord('sub', '0:16')], { choir: 0.9, drone: 0.7, level: 1.2 }),
    part(8, wellA, { ...crush, h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('brass', wellHook), tune('choir', wellChoir, { up: 12, level: 0.6 }), chord('guitar', wellRiff), chord('sub', wellRiff)], { choir: 0.9, crash: true, fill: true, lift: 1 }),
    part(4, '0m 6m 11m 0m', { t: end('x...............', 3, 'x...............') }, [tune('brass', '19:11 15:5 | 21:11 18:5 | 6:11 2:5 | 0:16'), chord('guitar', '0:16 | 0:16 | 0:16 | 0:4 -:12'), chord('sub', '0:16')], { choir: 0.6, drone: 0.7, crash: true }),
  ],
};

// ---- Fracture Protocol ----
const fractureAcid = '0:1 0:1 12:1 0:1 -:1 0:1 13:1 0:1 0:1 12:1 -:1 0:1 7:1 0:1 6:1 0:1';
const fractureStutter = '0:1 0:1 0:1 -:1 0:1 0:1 0:1 -:1 0:2 -:2 0:2 -:2';
const fractureLead = '12:2 -:2 12:2 15:2 19:4 15:4 | 24:8 19:8 | 13:2 -:2 13:2 17:2 22:4 17:4 | 25:8 22:8 | 15:2 -:2 15:2 20:2 23:4 20:4 | 27:8 23:8 | 19:2 -:2 19:2 23:2 26:4 23:4 | 31:12 -:4';
const fractureA = '0m 0m 10m 10m 8m 8m 7M 7M';
const fracture: Drums = { k: 'x.x.......x..x..', s: '....x..x....x...', h: 'x.xxx.x.xxx.x.xx', g: 'x..x..x...x..x..' };

const fractureProtocol: Piece = {
  ...violet('Fracture Protocol', 140, 4),
  sections: [
    part(4, '0m 0m 10m 7M', { g: 'x..x..x...x..x..' }, [chord('acid', fractureAcid, { level: 0.7 })], { pad: 0.3, level: 1.4 }),
    part(8, fractureA, fracture, [chord('acid', fractureAcid), chord('guitar', fractureStutter, { level: 0.7 })], { crash: true, fill: true }),
    part(8, fractureA, fracture, [tune('lead', fractureLead, { up: -12 }), chord('acid', fractureAcid, { level: 0.8 }), chord('guitar', fractureStutter, { level: 0.6 })], { fill: true }),
    part(8, '5m 5m 1M 1M 3m 3m 7M 7M', { ...fracture, h: 'xxxxxxxxxxxxxxxx' }, [tune('choir', '17:16 | 20:16 | 17:16 | 13:16 | 15:16 | 18:16 | 14:16 | 11:16'), chord('acid', fractureAcid, { level: 0.6 }), chord('sub', '0:4 0:4 0:4 0:4')], { choir: 0.7, fill: true }),
    part(4, '0m 10m 8m 7M', { g: 'xxx.x.xxx.x.xxxx', S: 'x.......x.......' + 'x...............' + rest(2) }, [chord('sub', '0:16')], { choir: 0.6, drone: 0.5, level: 1.2 }),
    part(8, fractureA, { ...fracture, o: '..x...x...x...x.' },
      [tune('lead', fractureLead, { up: -12 }), tune('choir', '7:16 | 3:16 | 5:16 | 10:16 | 8:16 | 3:16 | 11:16 | 14:16', { level: 0.6 }), chord('acid', fractureAcid, { level: 0.7 }), chord('guitar', fractureStutter)], { choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(8, '5m 5m 1M 1M 3m 3m 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x..x....x...', h: 'xxxxxxxxxxxxxxxx', g: 'x..x..x...x..x..' },
      [tune('choir', '17:16 | 20:16 | 17:16 | 13:16 | 15:16 | 18:16 | 14:16 | 11:16'), tune('lead', '24:4 29:4 32:8 | 29:4 24:4 20:8 | 25:4 29:4 32:8 | 29:4 25:4 20:8 | 27:4 30:4 34:8 | 30:4 27:4 22:8 | 26:4 31:4 35:8 | 31:12 -:4', { up: -24, level: 0.7 }), chord('acid', fractureAcid, { level: 0.6 }), chord('guitar', fractureStutter)],
      { choir: 0.8, crash: true, fill: true, lift: 2 }),
    part(4, '0m 10m 7M 0m', { k: end('x.x.......x..x..', 3, 'x...............'), g: end('x..x..x...x..x..', 3, rest(1)) },
      [tune('lead', '12:2 -:2 12:2 15:2 19:4 15:4 | 13:2 -:2 13:2 17:2 22:4 17:4 | 19:2 -:2 19:2 23:2 26:4 23:4 | 24:2 -:14', { up: -12 }), chord('acid', stop(fractureAcid, 4)), chord('guitar', stop(fractureStutter, 4))], { crash: true }),
  ],
};

// ---- Coronation of Nothing ----
const crownOrgan = '12:8 15:4 12:4 | 11:8 8:4 15:4 | 13:8 18:4 21:4 | 19:12 15:4 | 18:8 22:4 18:4 | 18:8 14:4 11:4 | 15:8 11:4 8:4 | 11:8 14:8';
const crownBrass = '13:8 18:8 | 17:8 13:8 | 15:8 20:8 | 22:8 15:8 | 21:8 25:8 | 20:8 17:8 | 19:8 23:8 | 26:16';
const crownA = '0m 8m 6m 0m 3m 11m 8m 7M';
const crownB = '6m 1M 8m 3m 6m 1M 7M 7M';
const toll = '0:8 7:8';

const coronationOfNothing: Piece = {
  ...violet('Coronation of Nothing', 80, -6),
  sections: [
    part(4, '0m 8m 6m 7M', { t: 'x...............' + rest(1) }, [chord('bell', toll, { up: -24, level: 0.8 }), tune('choir', '7:16 | 8:16 | 9:16 | 11:16', { level: 0.7 })], { drone: 0.9, pad: 0.4, level: 1.5 }),
    part(8, crownA, { t: 'x...............' }, [tune('organ', crownOrgan), chord('sub', '0:16')], { choir: 0.6, drone: 0.4, pad: 0.4 }),
    part(8, crownB, { t: 'x.......x.......', k: 'x...............' }, [tune('brass', crownBrass), chord('organ', '0:8 7:8', { level: 0.5 }), chord('sub', '0:16')], { choir: 0.7, pad: 0.4, fill: true }),
    part(8, crownA, { t: 'x.......x.......', k: 'x.......x.......', S: once(8) },
      [tune('choir', crownOrgan), tune('organ', crownOrgan, { level: 0.5 }), chord('bell', toll, { up: -24, level: 0.5 }), chord('sub', '0:16')], { choir: 0.8, crash: true }),
    part(4, '3m 11m 8m 7M', {}, [tune('choir', '15:16 | 14:16 | 15:16 | 14:16')], { choir: 1, drone: 0.7, pad: 0.5, level: 1.3 }),
    part(8, crownB, { t: 'x.......x.......', k: 'x.....x.x.......', s: '....x.......x...', R: rest(7) + '........x.x.xxxx' },
      [tune('brass', crownBrass), tune('choir', crownBrass, { level: 0.5 }), chord('organ', '0:8 7:8', { level: 0.5 }), chord('sub', '0:16')], { choir: 0.9, crash: true, fill: true, lift: 2 }),
    part(8, crownA, { t: 'x...x...x...x...', k: 'x.......x.......', s: '....x.......x...', S: once(8) },
      [tune('organ', crownOrgan), tune('brass', crownOrgan, { up: -12, level: 0.6 }), tune('choir', '7:16 | 8:16 | 9:16 | 7:16 | 10:16 | 11:16 | 11:16 | 14:16', { level: 0.6 }), chord('bell', toll, { up: -24, level: 0.5 }), chord('sub', '0:16')],
      { choir: 1, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8m 7M 0m', { t: end('x...............', 3, 'x...............') }, [tune('organ', '12:8 15:4 12:4 | 11:8 8:4 15:4 | 11:8 14:8 | 12:16'), chord('bell', toll, { up: -24, level: 0.6 })], { choir: 0.7, drone: 0.8, crash: true }),
  ],
};

export const CHOIR_BATTLE: Piece[] = [
  blackPulse, blackFrequency, processionOfKnives, voidEngines, theUnmaking, shatterbell, huntingSignal, sevenSilences, ironChoirmaster,
  swarmGeometry, eclipseAdvance, needleAndThread, gravityWell, fractureProtocol, coronationOfNothing,
];
