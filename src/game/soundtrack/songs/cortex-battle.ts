/** The Cinder Tribunal's old battle songs, from when it was Cortex Assembly: machines thinking fast; acid lines, pulses, glitches and cold commanding voices. */
import { chord, end, part, rest, swell, times, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import { thoughtPolice } from '../opus-samples.ts';
import type { Drums } from '../score.ts';

const teal = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'teal' as const, tempo, key, meter, swing });
const stop = (line: string, bars: number, meter = 16) => `${times(line, bars - 1)} | 0:2 -:${meter - 2}`;
const run = (pattern: string) => pattern.replace(/x/g, 'o');

// ---- Overload ----
const overAcid = '0:1 12:1 0:1 0:1 -:1 0:1 12:1 0:1 7:1 0:1 -:1 0:1 10:1 0:1 12:1 0:1';
const overStab = '0:2 -:6 0:2 -:2 0:2 -:2';
const overHook = '19:2 -:2 19:2 15:2 12:4 15:4 | 19:2 -:2 22:2 19:2 24:8 | 19:2 -:2 19:2 15:2 10:4 15:4 | 22:12 -:4 | 20:2 -:2 20:2 17:2 12:4 17:4 | 24:2 -:2 20:2 17:2 20:8 | 23:2 -:2 23:2 19:2 14:4 19:4 | 26:12 -:4';
const overFig = '12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 19:1 12:1 7:1 0:1';
const overA = '0m 0m 3M 3M 5m 5m 7M 7M';
const plant: Drums = { e: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', g: '.......x.......x' };

const overload: Piece = {
  ...teal('Overload', 138, -1),
  sections: [
    part(4, '0m 0m 3M 7M', { e: 'x...x...x...x...', g: rest(3) + '..x...x.x.x.xxxx' }, [chord('acid', overAcid, { level: 0.8 })], { pad: 0.3, level: 1.4 }),
    part(8, overA, plant, [chord('acid', overAcid), chord('guitar', overStab, { level: 0.7 })], { crash: true, fill: true }),
    part(8, overA, plant, [tune('lead', overHook, { up: -12 }), chord('acid', overAcid, { level: 0.8 }), chord('guitar', overStab, { level: 0.6 })], { pad: 0.2, fill: true }),
    part(8, '8M 8M 10M 10M 0m 0m 7M 7M', { ...plant, h: 'xxxxxxxxxxxxxxxx' }, [tune('mind', '15:16 | 12:16 | 14:16 | 17:16 | 15:16 | 19:16 | 14:16 | 11:16'), chord('pulse', overFig, { level: 0.7 }), chord('sub', '0:4 0:4 0:4 0:4')], { pad: 0.3, fill: true }),
    part(8, overA, { ...plant, m: '..........x.x.xx', o: '..x...x...x...x.' }, [chord('acid', overAcid), chord('guitar', overStab), chord('sub', '0:16')], { crash: true, fill: true }),
    part(4, '8M 10M 5m 7M', { c: run(swell), h: '..x...x...x...x.' }, [chord('pulse', overFig), tune('choir', '15:16 | 14:16 | 12:16 | 11:16')], { choir: 0.9, pad: 0.6, level: 1.2 }),
    part(8, overA, { ...plant, o: '..x...x...x...x.' },
      [tune('lead', overHook, { up: -12 }), tune('bell', overHook, { up: -36, level: 0.4 }), chord('acid', overAcid, { level: 0.8 }), chord('guitar', overStab)], { choir: 0.3, crash: true, fill: true, lift: 2 }),
    part(8, '8M 8M 10M 10M 0m 0m 7M 7M', { e: 'x...x...x...x...', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '...x.......x....' },
      [tune('mind', '15:16 | 12:16 | 14:16 | 17:16 | 15:16 | 19:16 | 14:16 | 11:16'), tune('lead', '20:4 24:4 27:8 | 24:4 20:4 15:8 | 22:4 26:4 29:8 | 26:12 -:4 | 24:4 27:4 31:8 | 27:4 24:4 19:8 | 26:4 23:4 19:8 | 23:12 -:4', { up: -12, level: 0.7 }), chord('pulse', overFig, { level: 0.5 }), chord('acid', overAcid, { level: 0.6 })],
      { choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 3M 7M 0m', { e: end('x...x...x...x...', 3, 'x...............'), c: end('....x.......x...', 3, rest(1)) },
      [tune('lead', '19:2 -:2 19:2 15:2 12:4 15:4 | 19:2 -:2 19:2 15:2 10:4 15:4 | 23:2 -:2 23:2 19:2 14:4 19:4 | 24:2 -:14', { up: -12 }), chord('acid', stop(overAcid, 4))], { crash: true }),
  ],
};

// ---- Synapse Storm ----
const stormSub = '0:6 0:2 -:2 0:2 7:4';
const stormArp = '0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1';
const stormTheme = '15:8 19:8 | 20:12 17:4 | 17:8 14:8 | 15:12 19:4 | 20:8 24:8 | 24:6 20:2 17:8 | 19:8 23:8 | 26:16';
const stormLead = '10:2 7:2 3:2 7:2 10:4 15:4 | 14:2 10:2 5:2 10:2 14:8 | 12:2 8:2 5:2 8:2 12:4 17:4 | 20:12 -:4 | 15:2 19:2 22:2 19:2 15:4 10:4 | 17:2 14:2 10:2 14:2 17:8 | 19:2 23:2 26:2 23:2 19:4 14:4 | 23:12 -:4';
const stormA = '0m 5m 10M 3M 8M 5m 7M 7M';
const breaks: Drums = { k: 'x.....x...x.....', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx', g: '..x.......x.....' };

const synapseStorm: Piece = {
  ...teal('Synapse Storm', 150, 2),
  sections: [
    part(4, '0m 5m 10M 7M', {}, [chord('pulse', stormArp, { level: 0.7 })], { pad: 0.8, level: 1.4 }),
    part(8, stormA, breaks, [chord('sub', stormSub), chord('pulse', stormArp, { level: 0.6 })], { pad: 0.5, crash: true, fill: true }),
    part(8, stormA, breaks, [tune('mind', stormTheme, { up: -12 }), chord('sub', stormSub), chord('pulse', stormArp, { level: 0.5 })], { pad: 0.5, fill: true }),
    part(8, '3M 10M 5m 5m 3M 10M 7M 7M', { ...breaks, k: 'x.x.......x.....' }, [tune('lead', stormLead, { up: -12 }), chord('sub', stormSub), chord('pulse', stormArp, { level: 0.5 })], { pad: 0.4, fill: true }),
    part(8, stormA, { k: 'x.....x...x...x.', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.', o: '..x.......x.....' },
      [chord('synth', '0:2 -:2 0:1 0:1 -:2 12:2 -:2 10:2 7:2'), tune('bell', '0:4 -:12 | 5:4 -:12 | 2:4 -:12 | 3:4 -:12 | 3:4 -:12 | 5:4 -:12 | 2:4 -:12 | -1:4 -:12', { level: 0.6 }), chord('sub', stormSub)], { pad: 0.4, crash: true, fill: true }),
    part(4, '8M 5m 7M 7M', { k: 'x.........x.....', s: '........x.......' }, [tune('choir', '15:16 | 12:16 | 14:16 | 11:16'), chord('sub', '0:16')], { choir: 0.9, pad: 0.7, level: 1.2 }),
    part(8, stormA, { ...breaks, o: '..x...x...x...x.' },
      [tune('mind', stormTheme, { up: -12 }), tune('lead', stormTheme, { up: -24, level: 0.5 }), chord('sub', stormSub), chord('pulse', stormArp, { level: 0.5 })], { pad: 0.4, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '3M 10M 5m 5m 3M 10M 7M 7M', { k: 'x.x.......x...x.', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx', g: '..x...x...x.....' },
      [tune('lead', stormLead, { up: -12 }), tune('mind', '7:16 | 5:16 | 8:16 | 12:16 | 10:16 | 10:16 | 11:16 | 14:16', { level: 0.5 }), chord('sub', stormSub), chord('pulse', stormArp, { level: 0.4 })], { pad: 0.4, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 5m 7M 0m', { k: end('x.....x...x.....', 3, 'x...............'), s: end('....x.......x..x', 3, rest(1)) },
      [tune('mind', '15:8 19:8 | 20:12 17:4 | 19:8 23:8 | 24:4 -:12', { up: -12 }), chord('sub', stop(stormSub, 4))], { pad: 0.5, crash: true }),
  ],
};

// ---- Compulsion ----
const urge = '0:2 7:2 12:2 7:2 0:2 7:2 12:2 14:2';
const urgeBass = '0:2 0:2 12:2 0:2 0:2 0:2 12:2 0:2';
const urgeHook = '12:3 12:3 15:2 -:2 19:3 15:3 | 14:3 14:3 17:2 -:2 19:6 | 12:3 12:3 15:2 -:2 19:3 24:3 | 22:8 19:8 | 20:3 20:3 24:2 -:2 27:3 24:3 | 22:3 22:3 19:2 -:2 14:6 | 17:3 17:3 20:2 -:2 24:6 | 22:8 26:8';
const urgeLong = '15:16 | 19:16 | 17:16 | 14:16 | 15:16 | 20:16 | 19:16 | 23:16';
const urgeA = '0m 7m 0m 7m 8M 7m 5m 7m';
const urgeDrums: Drums = { k: 'x...x...x...x...', c: '....x.......x...', z: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' };

const compulsion: Piece = {
  ...teal('Compulsion', 122, -4),
  sections: [
    part(4, '0m 7m 0m 7m', { z: 'x.x.x.x.x.x.x.x.' }, [chord('mallet', urge, { level: 0.8 })], { pad: 0.4, level: 1.5 }),
    part(8, urgeA, urgeDrums, [chord('mallet', urge, { level: 0.7 }), chord('synth', urgeBass)], { pad: 0.3, crash: true }),
    part(8, urgeA, urgeDrums, [tune('lead', urgeHook, { up: -12 }), chord('mallet', urge, { level: 0.6 }), chord('synth', urgeBass)], { pad: 0.3, fill: true }),
    part(8, '3M 3M 10M 10M 8M 8M 7M 7M', { ...urgeDrums, h: 'xxxxxxxxxxxxxxxx' }, [tune('mind', urgeLong, { up: -12 }), chord('pulse', urge, { level: 0.6 }), chord('synth', urgeBass)], { pad: 0.4, choir: 0.3, fill: true }),
    part(4, '0m 7m 8M 7m', { z: 'x.x.x.x.x.x.x.x.', g: '..x.....x.x.....' }, [chord('mallet', urge), tune('choir', '7:16 | 10:16 | 12:16 | 14:16')], { choir: 0.8, pad: 0.6, level: 1.2 }),
    part(4, '0m 7m 0m 7m', { k: 'x...x...x...x...', c: run(swell) }, [chord('synth', urgeBass), chord('acid', '0:1 0:1 12:1 0:1 0:1 0:1 12:1 0:1 0:1 0:1 12:1 0:1 0:1 0:1 12:1 0:1', { level: 0.6 })], { fill: true }),
    part(8, urgeA, { ...urgeDrums, g: '..............x.' },
      [tune('lead', urgeHook, { up: -12 }), tune('mallet', urgeHook, { up: -12, level: 0.5 }), chord('pulse', urge, { level: 0.5 }), chord('synth', urgeBass)], { pad: 0.3, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '3M 3M 10M 10M 8M 8M 7M 7M', { k: 'x...x...x...x...', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
      [tune('mind', urgeLong, { up: -12 }), tune('lead', urgeLong, { up: -24, level: 0.5 }), chord('mallet', urge, { level: 0.5 }), chord('synth', urgeBass)], { pad: 0.4, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 7m 7m 0m', { k: end('x...x...x...x...', 3, 'x...............') }, [tune('lead', '12:3 12:3 15:2 -:2 19:3 15:3 | 14:3 14:3 17:2 -:2 19:6 | 22:8 26:8 | 24:4 -:12', { up: -12 }), chord('synth', stop(urgeBass, 4))], { crash: true }),
  ],
};

// ---- Hive Directive ----
const swarm = '0:1 1:1 0:1 7:1 0:1 1:1 0:1 12:1 0:1 1:1 0:1 7:1 0:1 1:1 0:1 10:1';
const hiveOrders = '12:4 -:4 12:4 15:4 | 19:12 -:4 | 18:4 -:4 18:4 22:4 | 13:12 -:4 | 17:4 -:4 17:4 20:4 | 24:12 -:4 | 23:4 -:4 23:4 19:4 | 14:12 -:4';
const hiveLead = '15:2 20:2 24:2 20:2 15:4 12:4 | 20:8 15:8 | 13:2 17:2 20:2 17:2 13:4 8:4 | 17:8 20:8 | 15:2 19:2 22:2 19:2 15:4 10:4 | 22:8 19:8 | 19:2 23:2 26:2 23:2 19:4 14:4 | 23:12 -:4';
const hiveA = '0m 0m 6M 6M 5m 5m 7M 7M';
const hive: Drums = { k: 'x..x..x.x..x..x.', s: '....x.......x...', z: 'xxxxxxxxxxxxxxxx', g: '..x.....x.....x.' };

const hiveDirective: Piece = {
  ...teal('Hive Directive', 128, 5),
  sections: [
    part(4, '0m 0m 6M 7M', { z: 'xxxxxxxxxxxxxxxx', g: '..x.....x.....x.' }, [chord('pulse', swarm, { level: 0.7 })], { pad: 0.5, level: 1.4 }),
    part(8, hiveA, hive, [chord('pulse', swarm, { level: 0.7 }), chord('synth', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { pad: 0.3, crash: true }),
    part(8, hiveA, hive, [tune('choir', hiveOrders, { up: -12 }), chord('pulse', swarm, { level: 0.6 }), chord('synth', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.4, pad: 0.3, fill: true }),
    part(8, '8M 8M 1M 1M 3M 3M 7M 7M', { ...hive, h: 'x.x.x.x.x.x.x.x.' }, [tune('lead', hiveLead, { up: -12 }), chord('mallet', swarm, { level: 0.5 }), chord('synth', '0:4 0:4 0:4 0:4')], { pad: 0.3, fill: true }),
    part(4, '0m 6M 5m 7M', { z: 'xxxxxxxxxxxxxxxx', m: rest(3) + '..x...x.x.x.xxxx' }, [chord('pulse', swarm), chord('mallet', swarm, { level: 0.6, up: 12 }), chord('sub', '0:16')], { choir: 0.6, pad: 0.4, level: 1.2 }),
    part(8, hiveA, { ...hive, o: '..x...x...x...x.' },
      [tune('choir', hiveOrders, { up: -12 }), tune('lead', hiveOrders, { up: -24, level: 0.5 }), chord('pulse', swarm, { level: 0.5 }), chord('synth', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(8, '8M 8M 1M 1M 3M 3M 7M 7M', { k: 'x.xx..x.x.xx..x.', s: '....x.......x...', z: 'xxxxxxxxxxxxxxxx', g: '..x.....x.....x.' },
      [tune('lead', hiveLead, { up: -12 }), tune('choir', '8:16 | 12:16 | 13:16 | 8:16 | 10:16 | 15:16 | 14:16 | 11:16', { level: 0.6 }), chord('pulse', swarm, { level: 0.5 }), chord('synth', '0:4 0:4 0:4 0:4')],
      { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(4, '0m 6M 7M 0m', { k: end('x..x..x.x..x..x.', 3, 'x...............'), z: end('xxxxxxxxxxxxxxxx', 3, rest(1)) },
      [tune('choir', '12:4 -:4 12:4 15:4 | 18:4 -:4 18:4 22:4 | 23:4 -:4 23:4 19:4 | 24:4 -:12', { up: -12 }), chord('pulse', stop(swarm, 4))], { crash: true }),
  ],
};

// ---- Neural Lash ----
const lashRiff = '0:2 0:2 -:1 0:1 -:2 0:2 12:2 0:1 1:1 0:2';
const lashAcid = '0:1 0:1 12:1 0:1 0:1 12:1 0:1 7:1 0:1 0:1 12:1 0:1 13:1 12:1 7:1 0:1';
const lashLead = '24:4 22:2 19:2 15:8 | 19:2 15:2 12:4 -:8 | 24:4 22:2 20:2 15:8 | 20:2 15:2 12:4 -:8 | 27:4 24:2 22:2 19:8 | 24:2 19:2 15:4 -:8 | 25:4 24:2 20:2 17:8 | 20:4 17:4 13:8';
const lashLong = '17:16 | 20:16 | 19:16 | 15:16 | 20:16 | 24:16 | 23:16 | 19:16';
const lashA = '0m 0m 8M 8M 0m 0m 1M 1M';
const lash: Drums = { k: 'x...x...x...x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', g: '...x.......x....' };

const neuralLash: Piece = {
  ...teal('Neural Lash', 140, 0),
  sections: [
    part(4, '0m 0m 8M 1M', { g: '...x.......x....', k: rest(2) + 'x...x...x...x...x.x.x.x.xxxxxxxx' }, [chord('acid', lashAcid, { level: 0.8 })], { pad: 0.3, level: 1.3 }),
    part(8, lashA, lash, [chord('guitar', lashRiff), chord('acid', lashAcid, { level: 0.7 })], { crash: true, fill: true }),
    part(8, lashA, lash, [tune('lead', lashLead, { up: -12 }), chord('guitar', lashRiff, { level: 0.8 }), chord('acid', lashAcid, { level: 0.6 })], { fill: true }),
    part(8, '5m 5m 3M 3M 8M 8M 7M 7M', { ...lash, h: 'xxxxxxxxxxxxxxxx' }, [tune('mind', lashLong, { up: -12 }), chord('guitar', '0:8 0:8', { level: 0.6 }), chord('acid', lashAcid, { level: 0.6 })], { choir: 0.4, fill: true }),
    part(8, lashA, { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', m: '............x.xx' }, [chord('guitar', lashRiff), chord('acid', lashAcid), chord('sub', '0:16')], { crash: true, fill: true }),
    part(4, '5m 3M 8M 7M', { s: run(swell) }, [tune('choir', '17:16 | 15:16 | 15:16 | 14:16'), chord('acid', lashAcid, { level: 0.6 })], { choir: 0.9, pad: 0.5, level: 1.2 }),
    part(8, lashA, { ...lash, o: '..x...x...x...x.' },
      [tune('lead', lashLead, { up: -12 }), tune('choir', '7:16 | 3:16 | 8:16 | 3:16 | 7:16 | 7:16 | 8:16 | 5:16', { level: 0.6 }), chord('guitar', lashRiff), chord('acid', lashAcid, { level: 0.6 })], { choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(8, '5m 5m 3M 3M 8M 8M 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '...x.......x....' },
      [tune('mind', lashLong, { up: -12 }), tune('lead', '20:4 24:4 29:8 | 29:4 24:4 20:8 | 22:4 27:4 31:8 | 27:12 -:4 | 24:4 27:4 32:8 | 32:4 27:4 24:8 | 26:4 31:4 35:8 | 31:12 -:4', { up: -24, level: 0.7 }), chord('guitar', lashRiff), chord('acid', lashAcid, { level: 0.5 })],
      { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 1M 0m', { k: end('x...x...x...x.x.', 3, 'x...............'), s: end('....x.......x...', 3, rest(1)) },
      [tune('lead', '24:4 22:2 19:2 15:8 | 24:4 22:2 20:2 15:8 | 20:4 17:4 13:8 | 12:2 -:14', { up: -12 }), chord('guitar', stop(lashRiff, 4)), chord('acid', stop(lashAcid, 4))], { crash: true }),
  ],
};

// ---- Erasure Protocol ----
const eraseBass = '0:8 0:4 12:4';
const eraseBells = '12:4 15:4 19:4 15:4 | 14:4 19:4 22:4 19:4 | 15:4 19:4 22:4 19:4 | 14:4 17:4 22:4 17:4 | 24:4 19:4 15:4 12:4 | 22:4 19:4 14:4 10:4 | 20:4 15:4 12:4 8:4 | 11:4 14:4 19:4 23:4';
const eraseLong = '7:16 | 10:16 | 10:16 | 14:16 | 15:12 12:4 | 14:16 | 15:12 12:4 | 11:16';
const eraseLead = '17:4 20:4 24:8 | 24:6 22:2 20:8 | 19:4 15:4 12:8 | 15:12 -:4 | 20:4 24:4 27:8 | 27:6 26:2 24:8 | 23:4 19:4 14:8 | 19:12 -:4';
const eraseA = '0m 7m 3M 10M 0m 7m 8M 7M';
const erase: Drums = { e: 'x.........x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.x.', g: '.......x.......x' };

const erasureProtocol: Piece = {
  ...teal('Erasure Protocol', 112, -2),
  sections: [
    part(4, '0m 7m 3M 7M', { g: '.......x.......x' }, [tune('bell', '12:4 15:4 19:4 15:4 | 14:4 19:4 22:4 19:4 | 15:4 19:4 22:4 19:4 | 11:4 14:4 19:4 23:4', { up: -24, level: 0.8 })], { pad: 0.5, level: 1.5 }),
    part(8, eraseA, erase, [tune('bell', eraseBells, { up: -24, level: 0.7 }), chord('synth', eraseBass)], { pad: 0.4, crash: true }),
    part(8, eraseA, erase, [tune('mind', eraseLong), tune('bell', eraseBells, { up: -24, level: 0.5 }), chord('synth', eraseBass)], { pad: 0.4, fill: true }),
    part(8, '5m 5m 0m 0m 8M 8M 7M 7M', { ...erase, c: '........x.......' }, [tune('lead', eraseLead, { up: -12 }), chord('pulse', '0:2 -:2 12:2 -:2 7:2 -:2 12:2 -:2', { level: 0.6 }), chord('synth', eraseBass)], { pad: 0.3, choir: 0.3, fill: true }),
    part(4, '0m 0m 7m 7m', { g: 'x..x..x..x..xxxx', e: 'x...............' }, [chord('sub', '0:16')], { choir: 0.6, drone: 0.6, pad: 0.4, level: 1.3 }),
    part(8, eraseA, { e: 'x.....x...x.....', s: '........x.......', h: 'xxxxxxxxxxxxxxxx', g: '.......x.......x' },
      [tune('mind', eraseLong), tune('lead', eraseBells, { up: -24, level: 0.5 }), chord('synth', eraseBass), chord('acid', '0:1 -:1 0:1 -:1 12:1 -:1 0:1 -:1 0:1 -:1 7:1 -:1 12:1 -:1 0:1 -:1', { level: 0.5 })], { pad: 0.3, choir: 0.4, crash: true, fill: true }),
    part(8, '5m 5m 0m 0m 8M 8M 7M 7M', { e: 'x.....x...x.....', s: '........x.......', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
      [tune('lead', eraseLead, { up: -12 }), tune('choir', '8:16 | 12:16 | 7:16 | 3:16 | 8:16 | 12:16 | 11:16 | 7:16', { level: 0.6 }), chord('synth', eraseBass)], { choir: 0.6, crash: true, fill: true, lift: 3 }),
    part(4, '0m 7m 7M 0m', { e: end('x.........x.....', 3, 'x...............') }, [tune('bell', '12:4 15:4 19:4 15:4 | 14:4 19:4 22:4 19:4 | 11:4 14:4 19:4 23:4 | 24:4 -:12', { up: -24 }), chord('synth', stop(eraseBass, 4))], { pad: 0.4, crash: true }),
  ],
};

// ---- Puppet Strings ----
const pizz = '0:2 -:2 7:2 -:2 12:2 -:2';
const puppetBox = '12:2 15:2 19:4 15:4 | 14:2 11:2 7:4 11:4 | 12:2 15:2 19:4 24:4 | 24:2 20:2 15:8 | 17:2 20:2 24:4 20:4 | 19:2 15:2 12:4 15:4 | 14:2 17:2 21:4 17:4 | 19:12';
const puppetSecond = '12:6 15:6 | 15:6 10:6 | 14:6 17:6 | 17:12 | 20:6 15:6 | 19:6 22:6 | 19:6 23:6 | 26:12';
const puppetA = '0m 7M 0m 8M 5m 0m 2m 7M';
const clockwork: Drums = { k: 'x.....x.....', r: '...x.....x..', g: '.........x..', z: 'x.x.x.x.x.x.' };

const puppetStrings: Piece = {
  ...teal('Puppet Strings', 100, 1, 12),
  sections: [
    part(4, '0m 7M 0m 7M', { r: '...x.....x..' }, [chord('pluck', pizz, { level: 1.4 })], { pad: 0.4, level: 1.5 }),
    part(8, puppetA, { r: '...x.....x..', z: 'x.x.x.x.x.x.' }, [tune('mallet', puppetBox), chord('pluck', pizz, { level: 1.2 }), chord('sub', '0:12')], { pad: 0.4 }),
    part(8, '8M 3M 10M 5m 8M 3M 7M 7M', clockwork, [tune('mind', puppetSecond, { up: -12 }), chord('pluck', pizz, { level: 1.2 }), chord('sub', '0:6 0:6')], { pad: 0.4, fill: true }),
    part(8, puppetA, { ...clockwork, h: '..x...x...x.' },
      [tune('mallet', puppetBox), tune('bell', puppetBox, { up: -36, level: 0.4 }), chord('pluck', pizz), chord('acid', '0:2 -:2 0:1 0:1 -:2 7:2 -:2', { level: 0.6 })], { pad: 0.3, choir: 0.3, crash: true, fill: true }),
    part(4, '5m 0m 2m 7M', { g: '..x..x..x.xx' }, [tune('choir', '12:12 | 12:12 | 14:12 | 11:12', { level: 0.9 }), chord('sub', '0:12')], { choir: 0.8, drone: 0.4, pad: 0.5, level: 1.2 }),
    part(8, '5m 5m 0m 0m 2m 2m 7M 7M', { ...clockwork, h: '..x...x...x.' },
      [tune('mind', '12:4 17:4 20:4 | 24:8 20:4 | 19:4 15:4 12:4 | 15:12 | 14:4 17:4 21:4 | 26:8 21:4 | 23:4 19:4 14:4 | 19:12', { up: -12 }), chord('pluck', pizz, { level: 1.2 }), chord('acid', '0:2 -:2 0:1 0:1 -:2 7:2 -:2', { level: 0.5 })],
      { pad: 0.4, choir: 0.3, fill: true }),
    part(8, '8M 3M 10M 5m 8M 3M 7M 7M', { k: 'x..x..x.....', r: '...x.....x..', h: 'x.xx.xx.xx.x', g: '.........x..' },
      [tune('mind', puppetSecond, { up: -12 }), tune('mallet', '15:2 20:2 24:4 20:4 | 15:2 19:2 22:4 19:4 | 14:2 17:2 22:4 17:4 | 20:2 17:2 12:8 | 20:2 24:2 27:4 24:4 | 22:2 19:2 15:4 19:4 | 23:2 19:2 14:4 19:4 | 23:12', { level: 0.6 }), chord('pluck', pizz), chord('acid', '0:2 -:2 0:1 0:1 -:2 7:2 -:2', { level: 0.6 })],
      { pad: 0.3, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { r: end('...x.....x..', 3, rest(1, 12)) }, [tune('mallet', '12:2 15:2 19:4 15:4 | 24:2 20:2 15:8 | 19:12 | 12:12'), chord('pluck', pizz, { level: 1.2 })], { pad: 0.4, level: 1.3 }),
  ],
};

// ---- Static Charge ----
const octaves = '0:2 12:2 0:2 12:2 0:2 12:2 0:2 12:2';
const chargeHook = '12:2 -:2 15:2 -:2 19:2 -:2 15:4 | 15:2 -:2 19:2 -:2 22:2 -:2 19:4 | 24:2 -:2 22:2 -:2 19:2 -:2 15:4 | 10:12 -:4 | 14:2 -:2 17:2 -:2 22:2 -:2 17:4 | 15:2 -:2 20:2 -:2 24:2 -:2 20:4 | 22:2 -:2 26:2 -:2 29:2 -:2 26:4 | 23:12 -:4';
const chargeLong = '17:8 20:8 | 24:16 | 20:8 15:8 | 12:16 | 15:8 19:8 | 22:16 | 19:8 23:8 | 26:16';
const chargeA = '0m 3M 0m 3M 10M 8M 10M 7M';
const electro: Drums = { k: 'x.....x...x.....', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', g: '..x.........x...' };

const staticCharge: Piece = {
  ...teal('Static Charge', 134, 4),
  sections: [
    part(4, '0m 3M 0m 7M', { g: '..x...x...x.x.xx', h: 'x.xxx.xxx.xxx.xx' }, [chord('synth', octaves, { level: 0.8 })], { pad: 0.3, level: 1.4 }),
    part(8, chargeA, electro, [chord('synth', octaves), chord('pulse', '-:2 12:2 -:2 7:2 -:2 12:2 -:2 7:2', { level: 0.6 })], { pad: 0.3, crash: true }),
    part(8, chargeA, electro, [tune('lead', chargeHook, { up: -12 }), chord('synth', octaves), chord('pulse', '-:2 12:2 -:2 7:2 -:2 12:2 -:2 7:2', { level: 0.5 })], { pad: 0.3, fill: true }),
    part(8, '5m 5m 8M 8M 3M 3M 7M 7M', { ...electro, o: '..x...x...x...x.' }, [tune('mind', chargeLong, { up: -12 }), chord('synth', octaves), chord('mallet', '0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 12:1 19:1', { level: 0.5 })], { pad: 0.4, fill: true }),
    part(4, '10M 8M 10M 7M', { c: run(swell), g: 'x.x.x.x.x.x.x.x.' }, [chord('synth', '0:16'), tune('choir', '14:16 | 12:16 | 14:16 | 11:16')], { choir: 0.8, pad: 0.5, level: 1.2 }),
    part(8, chargeA, { ...electro, o: '..x...x...x...x.' },
      [tune('lead', chargeHook, { up: -12 }), tune('bell', chargeHook, { up: -36, level: 0.4 }), chord('synth', octaves), chord('acid', '0:1 0:1 12:1 0:1 -:2 0:1 7:1 -:2 0:1 12:1 -:2 10:1 0:1', { level: 0.5 })], { pad: 0.3, choir: 0.3, crash: true, fill: true, lift: 2 }),
    part(8, '5m 5m 8M 8M 3M 3M 7M 7M', { k: 'x...x...x...x...', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '..x.........x...' },
      [tune('mind', chargeLong, { up: -12 }), tune('lead', '20:2 -:2 24:2 -:2 29:4 24:4 | 32:8 29:8 | 24:2 -:2 27:2 -:2 32:4 27:4 | 24:12 -:4 | 22:2 -:2 27:2 -:2 31:4 27:4 | 34:8 31:8 | 26:2 -:2 31:2 -:2 35:4 31:4 | 38:12 -:4', { up: -24, level: 0.6 }), chord('synth', octaves)],
      { pad: 0.4, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 3M 7M 0m', { k: end('x.....x...x.....', 3, 'x...............'), c: end('....x.......x...', 3, rest(1)) },
      [tune('lead', '12:2 -:2 15:2 -:2 19:2 -:2 15:4 | 15:2 -:2 19:2 -:2 22:2 -:2 19:4 | 23:12 -:4 | 24:2 -:14', { up: -12 }), chord('synth', stop(octaves, 4))], { crash: true }),
  ],
};

// ---- Feedback Loop ----
const loopSeq = '0:1 12:1 7:1 0:1 12:1 7:1 0:1 12:1 7:1 0:1 12:1 7:1 10:1 12:1';
const loopAcid = '0:2 0:1 12:1 0:2 7:2 0:2 0:1 12:1 10:2';
const loopTheme = '15:8 12:6 | 19:8 15:6 | 20:8 15:6 | 17:8 14:6 | 24:8 19:6 | 22:2 19:2 15:4 12:6 | 17:8 20:6 | 19:8 23:6';
const loopSecond = '15:4 19:4 22:6 | 22:4 17:4 14:6 | 17:4 20:4 24:6 | 19:8 15:6 | 22:4 27:4 22:6 | 26:4 22:4 17:6 | 23:4 19:4 14:6 | 19:14';
const loopA = '0m 0m 8M 10M 0m 0m 5m 7M';
const loopDrums: Drums = { k: 'x.....x...x...', c: '....x.......x.', h: 'x.x.x.x.x.x.x.', g: '.......x......' };

const feedbackLoop: Piece = {
  ...teal('Feedback Loop', 120, -3, 14),
  sections: [
    part(4, '0m 0m 8M 7M', { g: '.......x......' }, [chord('pulse', loopSeq, { level: 0.8 })], { pad: 0.4, level: 1.4 }),
    part(8, loopA, loopDrums, [chord('pulse', loopSeq, { level: 0.7 }), chord('acid', loopAcid, { level: 0.8 })], { pad: 0.3, crash: true }),
    part(8, loopA, loopDrums, [tune('mind', loopTheme, { up: -12 }), chord('pulse', loopSeq, { level: 0.6 }), chord('acid', loopAcid, { level: 0.7 })], { pad: 0.3, fill: true }),
    part(8, '3M 10M 5m 0m 3M 10M 7M 7M', { ...loopDrums, h: 'xxxxxxxxxxxxxx' }, [tune('lead', loopSecond, { up: -12 }), chord('pulse', loopSeq, { level: 0.5 }), chord('sub', '0:8 0:6')], { pad: 0.3, fill: true }),
    part(4, '0m 0m 5m 7M', { g: 'x..x..x..x..xx', k: 'x.............' }, [chord('pulse', loopSeq), chord('mallet', loopSeq, { up: 12, level: 0.5 })], { choir: 0.6, pad: 0.5, level: 1.2 }),
    part(8, loopA, { k: 'x.....x...x.x.', c: '....x.......x.', h: 'xxxxxxxxxxxxxx', o: '..x.....x.....' },
      [chord('acid', loopAcid), chord('pulse', loopSeq, { level: 0.6 }), tune('bell', '3:14 | 7:14 | 8:14 | 5:14 | 7:14 | 3:14 | 8:14 | 11:14', { level: 0.6 })], { pad: 0.3, crash: true, fill: true }),
    part(8, loopA, { ...loopDrums, o: '..x.....x.....' },
      [tune('mind', loopTheme, { up: -12 }), tune('lead', loopTheme, { up: -24, level: 0.5 }), chord('pulse', loopSeq, { level: 0.5 }), chord('acid', loopAcid, { level: 0.6 })], { pad: 0.3, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '3M 10M 5m 0m 3M 10M 7M 7M', { k: 'x.x...x...x.x.', c: '....x.......x.', h: 'xxxxxxxxxxxxxx', g: '.......x......' },
      [tune('lead', loopSecond, { up: -12 }), tune('choir', '7:14 | 5:14 | 8:14 | 7:14 | 10:14 | 10:14 | 11:14 | 14:14', { level: 0.6 }), chord('pulse', loopSeq, { level: 0.5 }), chord('acid', loopAcid, { level: 0.5 })],
      { pad: 0.3, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { k: end('x.....x...x...', 3, 'x.............') }, [tune('mind', '15:8 12:6 | 20:8 15:6 | 19:8 23:6 | 24:2 -:12', { up: -12 }), chord('pulse', stop(loopSeq, 4, 14))], { crash: true }),
  ],
};

// ---- Phase Shift ----
const phase = '0:2 7:2 12:2 7:2 14:2 7:2 0:2 7:2 | 12:2 7:2 14:2 7:2 0:2 7:2 12:2 7:2 | 14:2 7:2 0:2 7:2 12:2 7:2 14:2 7:2 | 0:2 7:2 12:2 7:2 14:2 7:2 0:2 7:2';
const phasePulse = '0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1';
const phaseTheme = '12:12 15:4 | 19:16 | 20:12 15:4 | 12:16 | 15:12 19:4 | 22:16 | 20:8 17:8 | 19:8 14:8';
const phaseSecond = '14:4 17:4 22:8 | 22:4 17:4 14:8 | 15:4 19:4 24:8 | 24:4 19:4 15:8 | 15:4 20:4 24:8 | 27:4 24:4 20:8 | 19:4 23:4 26:8 | 23:16';
const phaseA = '0m 0m 8M 8M 3M 3M 5m 7M';
const shift: Drums = { e: 'x..x..x...x.....', c: '....x.......x...', h: '..x...x...x...x.', z: 'x.x.x.x.x.x.x.x.' };

const phaseShift: Piece = {
  ...teal('Phase Shift', 116, 6),
  sections: [
    part(4, '0m 0m 8M 7M', {}, [chord('mallet', phase, { level: 0.8 })], { pad: 0.5, level: 1.5 }),
    part(8, phaseA, { z: 'x.x.x.x.x.x.x.x.' }, [chord('mallet', phase, { level: 0.7 }), chord('pulse', phasePulse, { level: 0.5 }), chord('sub', '0:6 0:2 -:4 0:4')], { pad: 0.4 }),
    part(8, phaseA, shift, [tune('mind', phaseTheme, { up: -12 }), chord('mallet', phase, { level: 0.6 }), chord('pulse', phasePulse, { level: 0.5 }), chord('sub', '0:6 0:2 -:4 0:4')], { pad: 0.4, fill: true }),
    part(8, '10M 10M 0m 0m 8M 8M 7M 7M', { ...shift, h: 'x.x.x.x.x.x.x.x.' }, [tune('piano', phaseSecond, { up: -12 }), chord('mallet', phase, { level: 0.5 }), chord('sub', '0:8 0:8')], { pad: 0.4, fill: true }),
    part(4, '3M 5m 8M 7M', { z: 'x.x.x.x.x.x.x.x.' }, [chord('pulse', phasePulse), chord('mallet', phase, { up: 12, level: 0.5 })], { choir: 0.7, pad: 0.6, level: 1.2 }),
    part(8, phaseA, { ...shift, o: '..x...x...x...x.', g: '..............x.' },
      [tune('mind', phaseTheme, { up: -12 }), tune('lead', '15:4 19:4 24:8 | 24:4 19:4 15:8 | 15:4 20:4 24:8 | 27:4 24:4 20:8 | 19:4 22:4 27:8 | 27:4 22:4 19:8 | 20:4 24:4 29:8 | 26:12 -:4', { up: -24, level: 0.6 }), chord('mallet', phase, { level: 0.5 }), chord('pulse', phasePulse, { level: 0.5 }), chord('sub', '0:6 0:2 -:4 0:4')],
      { pad: 0.4, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '10M 10M 0m 0m 8M 8M 7M 7M', { e: 'x..x..x...x.....', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', z: 'x.x.x.x.x.x.x.x.' },
      [tune('piano', phaseSecond, { up: -12 }), tune('mind', '14:16 | 10:16 | 12:16 | 15:16 | 15:16 | 12:16 | 14:16 | 11:16', { level: 0.6 }), chord('mallet', phase, { level: 0.5 }), chord('sub', '0:8 0:8')], { pad: 0.4, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { e: end('x..x..x...x.....', 3, 'x...............') }, [tune('mind', '12:12 15:4 | 20:12 15:4 | 19:8 14:8 | 12:16', { up: -12 }), chord('mallet', phase, { level: 0.6 })], { pad: 0.5, level: 1.2 }),
  ],
};

// ---- Cold Equations ----
const equation = '0:1 -:1 7:1 -:1 12:1 -:1 7:1 -:1 0:1 -:1 7:1 -:1 12:1 -:1 19:1 -:1';
const equationTheme = '12:4 15:4 19:4 15:4 | 24:8 19:8 | 17:4 20:4 24:4 20:4 | 29:8 24:8 | 15:4 19:4 22:4 19:4 | 27:8 22:8 | 23:4 19:4 14:4 11:4 | 14:8 19:8';
const equationLong = '14:8 17:8 | 22:16 | 15:8 20:8 | 24:16 | 17:8 20:8 | 24:16 | 19:8 23:8 | 26:16';
const equationA = '0m 0m 5m 5m 3M 3M 7M 7M';
const precise: Drums = { k: 'x.......x.......', r: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', g: '..............x.' };

const coldEquations: Piece = {
  ...teal('Cold Equations', 108, -5),
  sections: [
    part(4, '0m 0m 5m 7M', { h: 'x.x.x.x.x.x.x.x.' }, [chord('stacc', equation, { level: 0.8 })], { pad: 0.4, level: 1.5 }),
    part(8, equationA, precise, [chord('stacc', equation, { level: 0.7 }), chord('synth', '0:4 0:4 0:4 0:4')], { pad: 0.3, crash: true }),
    part(8, equationA, precise, [tune('piano', equationTheme), chord('stacc', equation, { level: 0.6 }), chord('synth', '0:4 0:4 0:4 0:4')], { pad: 0.3, fill: true }),
    part(8, '10M 10M 8M 8M 5m 5m 7M 7M', { ...precise, c: '....x.......x...' }, [tune('mind', equationLong, { up: -12 }), chord('pulse', equation, { level: 0.6 }), chord('synth', '0:8 0:8')], { pad: 0.4, choir: 0.3, fill: true }),
    part(4, '3M 5m 3M 7M', { g: 'x...x...x.x.x.xx' }, [tune('bell', '3:16 | 5:16 | 7:16 | 2:16', { level: 0.6 }), chord('sub', '0:16')], { choir: 0.6, pad: 0.6, level: 1.3 }),
    part(8, equationA, { k: 'x.....x.x.......', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '..............x.' },
      [tune('piano', equationTheme), tune('lead', equationTheme, { up: -24, level: 0.45 }), chord('stacc', equation, { level: 0.5 }), chord('synth', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { pad: 0.3, choir: 0.3, crash: true, fill: true }),
    part(8, '10M 10M 8M 8M 5m 5m 7M 7M', { k: 'x.....x.x.....x.', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
      [tune('mind', equationLong, { up: -12 }), tune('piano', '14:2 17:2 22:2 17:2 14:2 17:2 22:2 26:2 | 22:4 17:4 14:8 | 15:2 20:2 24:2 20:2 15:2 20:2 24:2 27:2 | 24:4 20:4 15:8 | 17:2 20:2 24:2 20:2 17:2 20:2 24:2 29:2 | 24:4 20:4 17:8 | 19:2 23:2 26:2 23:2 19:2 23:2 26:2 31:2 | 26:12 -:4', { up: -12, level: 0.6 }), chord('synth', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')],
      { pad: 0.4, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 5m 7M 0m', { k: end('x.......x.......', 3, 'x...............') }, [tune('piano', '12:4 15:4 19:4 15:4 | 17:4 20:4 24:4 20:4 | 23:4 19:4 14:4 11:4 | 12:2 -:14'), chord('stacc', stop(equation, 4))], { pad: 0.3, crash: true }),
  ],
};

// ---- Mindbreaker ----
const breakerRiff = '0:1 0:1 0:1 0:1 1:2 0:2 0:1 0:1 0:1 0:1 6:2 7:2';
const breakerAcid = '0:1 12:1 0:1 13:1 0:1 12:1 0:1 7:1 0:1 12:1 0:1 13:1 0:1 12:1 6:1 7:1';
const breakerChoir = '12:8 15:8 | 13:8 17:8 | 19:8 15:8 | 20:8 17:8 | 20:8 24:8 | 23:8 19:8 | 24:8 27:8 | 26:16';
const breakerLead = '24:2 20:2 17:2 20:2 24:4 29:4 | 32:4 29:4 24:8 | 25:2 22:2 18:2 22:2 25:4 30:4 | 34:4 30:4 25:8 | 24:2 20:2 17:2 20:2 24:4 29:4 | 32:4 29:4 24:8 | 26:2 23:2 19:2 23:2 26:4 31:4 | 35:12 -:4';
const breakerA = '0m 1M 0m 1M 8M 7M 8M 7M';
const breaker: Drums = { k: 'x...x...x...x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '...x.....x......' };

const mindbreaker: Piece = {
  ...teal('Mindbreaker', 146, -1),
  sections: [
    part(4, '0m 0m 1M 7M', { g: '...x.....x......', s: rest(2) + run(swell).slice(32) }, [chord('acid', breakerAcid, { level: 0.8 })], { pad: 0.3, choir: 0.4, level: 1.3 }),
    part(8, '0m 1M 0m 1M', breaker, [chord('guitar', breakerRiff), chord('acid', breakerAcid, { level: 0.7 })], { crash: true, fill: true }),
    part(8, breakerA, breaker, [tune('choir', breakerChoir, { up: -12 }), chord('guitar', breakerRiff, { level: 0.8 }), chord('acid', breakerAcid, { level: 0.6 })], { choir: 0.4, crash: true, fill: true }),
    part(8, '5m 5m 6M 6M 5m 5m 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' }, [tune('lead', breakerLead, { up: -24 }), chord('guitar', '0:8 0:8', { level: 0.6 }), chord('acid', breakerAcid, { level: 0.6 })], { choir: 0.3, fill: true }),
    part(8, '0m 1M 0m 1M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', m: '..........x.x.xx' }, [chord('guitar', breakerRiff), chord('acid', breakerAcid), chord('sub', '0:16')], { crash: true, fill: true }),
    part(4, '8M 7M 8M 7M', { k: 'x...............', g: 'x.x.x.x.x.x.x.x.' }, [tune('choir', '15:16 | 14:16 | 15:16 | 11:16'), chord('sub', '0:16')], { choir: 1, pad: 0.5, level: 1.2 }),
    part(8, breakerA, { ...breaker, o: '..x...x...x...x.' },
      [tune('choir', breakerChoir, { up: -12 }), tune('lead', breakerChoir, { up: -24, level: 0.5 }), chord('guitar', breakerRiff), chord('acid', breakerAcid, { level: 0.6 })], { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(8, '5m 5m 6M 6M 5m 5m 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '...x.....x......' },
      [tune('lead', breakerLead, { up: -24 }), tune('choir', '8:16 | 12:16 | 10:16 | 13:16 | 12:16 | 8:16 | 11:16 | 14:16', { level: 0.6 }), chord('guitar', breakerRiff), chord('acid', breakerAcid, { level: 0.5 })], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(4, '0m 1M 7M 0m', { k: end('x...x...x...x.x.', 3, 'x...............'), s: end('....x.......x...', 3, rest(1)) },
      [tune('choir', '12:8 15:8 | 13:8 17:8 | 14:16 | 12:2 -:14', { up: -12 }), chord('guitar', stop(breakerRiff, 4)), chord('acid', stop(breakerAcid, 4))], { crash: true }),
  ],
};

// ---- Singularity March ----
const marchSynth = '0:4 0:2 0:2 0:4 7:4';
const singularPulse = '12:1 0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1 0:1 12:1 7:1 12:1 0:1 19:1 12:1';
const singularTheme = '12:8 15:4 19:4 | 20:12 15:4 | 19:8 22:4 19:4 | 17:12 14:4 | 20:8 17:4 12:4 | 15:8 19:4 24:4 | 23:12 19:4 | 26:16';
const singularChoir = '15:16 | 17:16 | 19:16 | 15:16 | 20:16 | 22:16 | 23:16 | 19:16';
const singularA = '0m 8M 3M 10M 5m 0m 7M 7M';
const singular: Drums = { e: 'x.......x.......', t: '....x.......x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

const singularityMarch: Piece = {
  ...teal('Singularity March', 96, -7),
  sections: [
    part(4, '0m 8M 5m 7M', { t: 'x...............' + rest(1) }, [chord('pulse', singularPulse, { level: 0.6 }), chord('sub', '0:16')], { pad: 0.6, drone: 0.5, level: 1.5 }),
    part(8, singularA, { e: 'x.......x.......', t: '....x.......x...' }, [chord('synth', marchSynth), chord('pulse', singularPulse, { level: 0.6 })], { pad: 0.4, crash: true }),
    part(8, singularA, singular, [tune('mind', singularTheme), chord('synth', marchSynth), chord('pulse', singularPulse, { level: 0.5 })], { pad: 0.4, choir: 0.3, fill: true }),
    part(8, '8M 10M 0m 0m 8M 10M 7M 7M', { ...singular, g: '..............x.' }, [tune('choir', singularChoir), tune('lead', '20:4 24:4 27:8 | 26:4 22:4 17:8 | 24:4 19:4 15:8 | 19:12 -:4 | 24:4 27:4 32:8 | 29:4 26:4 22:8 | 26:4 23:4 19:8 | 23:12 -:4', { up: -24, level: 0.7 }), chord('synth', marchSynth)], { choir: 0.5, pad: 0.4, fill: true }),
    part(4, '5m 0m 7M 7M', { t: 'x.x.x.x.x.x.x.x.', S: 'x...............' + rest(3) }, [chord('sub', '0:16'), tune('bell', '0:16 | 3:16 | 2:16 | -1:16', { level: 0.7 })], { choir: 0.9, drone: 0.6, level: 1.2 }),
    part(8, singularA, { ...singular, k: 'x.......x.x.....', o: '..x...x...x...x.' },
      [tune('mind', singularTheme), tune('brass', singularTheme, { up: -12, level: 0.5 }), tune('choir', '3:16 | 3:16 | 7:16 | 5:16 | 8:16 | 7:16 | 11:16 | 14:16', { level: 0.6 }), chord('synth', marchSynth), chord('pulse', singularPulse, { level: 0.5 })],
      { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(8, '8M 10M 0m 0m 8M 10M 7M 7M', { e: 'x.......x.x.....', t: '....x.......x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', S: 'x' + '.'.repeat(127) },
      [tune('choir', singularChoir), tune('mind', singularChoir, { up: 12, level: 0.5 }), chord('synth', marchSynth), chord('pulse', singularPulse, { level: 0.5 })], { choir: 0.9, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { e: end('x.......x.......', 3, 'x...............'), t: end('....x.......x...', 3, rest(1)) },
      [tune('mind', '12:8 15:4 19:4 | 20:12 15:4 | 23:12 19:4 | 24:16'), chord('synth', stop(marchSynth, 4))], { choir: 0.6, pad: 0.5, crash: true }),
  ],
};

export const CORTEX_BATTLE: Piece[] = [
  thoughtPolice, overload, synapseStorm, compulsion, hiveDirective, neuralLash, erasureProtocol, puppetStrings, staticCharge, feedbackLoop,
  phaseShift, coldEquations, mindbreaker, singularityMarch,
];
