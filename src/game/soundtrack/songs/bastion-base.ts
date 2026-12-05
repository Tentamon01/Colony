/** Bastion Charter, songs for the base: steady, warm and a little worn, horns and strings over a marching heart. */
import { chord, end, once, part, rest, swell, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import { dawnRampart } from '../opus-samples.ts';
import type { Drums } from '../score.ts';

const amber = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'amber' as const, tempo, key, meter, swing });

// ---- Morning Muster ----
const musterTheme = '4:4 7:4 12:8 | 11:6 9:2 7:8 | 9:4 12:4 16:8 | 17:6 16:2 12:8 | 16:4 12:4 7:8 | 14:6 11:2 7:8 | 9:4 12:4 17:8 | 14:12 -:4';
const musterUnder = '0:16 | -1:16 | 0:16 | 0:16 | 4:16 | 2:16 | 5:16 | 2:8 -1:8';
const musterAnswer = '16:4 12:4 9:8 | 11:4 7:4 4:8 | 9:4 12:4 17:8 | 16:12 -:4 | 21:4 16:4 12:8 | 19:4 16:4 11:8 | 17:4 14:4 9:8 | 11:8 14:8';
const musterA = '0M 7M 9m 5M 0M 7M 5M 7M';
const muster: Drums = { k: 'x.......x.......', s: '....o.......o...', b: 'x...x...x...x...' };
const musterPick = '0:4 12:2 7:2 0:4 12:2 7:2';

const morningMuster: Piece = {
  ...amber('Morning Muster', 88, -2),
  sections: [
    part(4, '0M 5M 0M 7M', { b: 'x...x...x...x...', R: rest(3) + '........x.x.xxxx' }, [tune('flute', '12:6 11:2 12:8 | 9:8 12:8 | 7:6 9:2 12:8 | 11:12 -:4'), chord('bass', '0:16')], { pad: 0.7, level: 1.5 }),
    part(8, musterA, muster, [chord('pluck', musterPick, { level: 1.3 }), chord('bass', '0:6 0:2 7:8')], { pad: 0.4 }),
    part(8, musterA, { ...muster, h: 'x.x.x.x.x.x.x.x.' }, [tune('horn', musterTheme), tune('strings', musterUnder, { level: 0.7 }), chord('pluck', musterPick), chord('bass', '0:6 0:2 7:8')], { pad: 0.4, fill: true }),
    part(8, '9m 4m 5M 0M 9m 4m 2m 7M', { k: 'x.......x.......', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('piano', musterAnswer), chord('strings', '0:16', { level: 0.5 }), chord('bass', '0:8 7:8')], { pad: 0.5, choir: 0.3, fill: true }),
    part(4, '5M 7M 9m 7M', { R: swell }, [tune('brass', '12:16 | 11:16 | 12:16 | 14:16'), chord('bass', '0:16')], { choir: 0.6, pad: 0.8, level: 1.2 }),
    part(8, musterA, { ...muster, s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('brass', musterTheme), tune('flute', musterTheme, { level: 0.45 }), tune('strings', musterUnder, { level: 0.7 }), chord('pluck', musterPick, { level: 0.8 }), chord('bass', '0:6 0:2 7:8')],
      { choir: 0.5, pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0M 5M 7M 0M', { b: end('x...x...x...x...', 3, rest(1)) }, [tune('horn', '4:4 7:4 12:8 | 9:4 12:4 17:8 | 14:12 11:4 | 12:16'), chord('bass', '0:16')], { pad: 0.8, level: 1.3 }),
  ],
};

// ---- Ledger and Lamp ----
const ledgerTheme = '7:3 10:1 12:4 7:4 3:4 | 9:6 12:2 9:4 5:4 | 7:3 10:1 12:4 15:4 14:2 12:2 | 17:8 12:8 | 15:3 14:1 15:4 10:4 7:4 | 14:6 10:2 17:8 | 12:4 9:4 5:4 9:4 | 10:8 7:4 -:4';
const ledgerSecond = '15:8 12:4 8:4 | 14:8 10:4 5:4 | 12:4 15:4 19:8 | 17:2 15:2 12:12 | 20:8 15:4 12:4 | 22:4 17:4 14:8 | 21:4 17:4 12:8 | 19:4 14:4 11:8';
const ledgerSolo = '12:2 10:2 7:2 3:2 7:2 10:2 12:4 | 17:2 16:2 12:2 9:2 12:4 9:4 | 15:2 14:2 12:2 10:2 7:4 3:4 | 5:2 9:2 12:2 14:2 17:8 | 19:2 17:2 15:2 14:2 15:4 10:4 | 14:2 12:2 10:2 9:2 10:4 5:4 | 9:2 12:2 17:2 21:2 17:4 12:4 | 19:4 17:2 14:2 10:8';
const ledgerA = '0m 5M 0m 5M 3M 10M 5M 7m';
const walk = '0:4 7:4 12:4 10:4';
const comp = '-:4 7:2 12:2 -:4 7:2 12:2';
const lamp: Drums = { k: 'x.......x.......', u: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' };

const ledgerAndLamp: Piece = {
  ...amber('Ledger and Lamp', 96, 3, 16, 0.18),
  sections: [
    part(4, '0m 5M 0m 7m', { u: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' }, [chord('bass', walk), chord('clean', comp, { level: 0.6 })], { pad: 0.4, level: 1.4 }),
    part(8, ledgerA, lamp, [tune('piano', ledgerTheme), chord('bass', walk), chord('clean', comp, { level: 0.6 })], { pad: 0.3 }),
    part(8, '8M 10M 0m 0m 8M 10M 5M 7M', { ...lamp, s: '....o.......o...' },
      [tune('clean', ledgerSecond), chord('piano', '-:4 7:4 -:4 12:4', { level: 0.5 }), chord('bass', '0:4 0:2 7:2 12:4 7:4')], { pad: 0.4, fill: true }),
    part(8, ledgerA, { k: 'x.....x...x.....', s: '....o.......x...', d: 'x.xxx.x.x.xxx.x.' }, [tune('piano', ledgerSolo), chord('bass', walk), chord('clean', comp, { level: 0.5 })], { pad: 0.3, fill: true }),
    part(4, '3M 10M 8M 7M', { u: 'x...............' }, [tune('strings', '15:16 | 14:16 | 15:16 | 14:16'), chord('bass', '0:16')], { pad: 0.7, level: 1.2 }),
    part(8, ledgerA, { ...lamp, s: '....x.......x...', h: '..x...x...x...x.' },
      [tune('clean', ledgerTheme), tune('piano', ledgerTheme, { level: 0.5 }), tune('strings', '3:16 | 0:16 | 3:16 | 0:16 | 3:16 | 2:16 | 0:16 | 2:16', { level: 0.5 }), chord('bass', walk)], { pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 5M 0m 0m', { u: end('....x.......x...', 3, rest(1)) },
      [tune('piano', '7:3 10:1 12:4 7:4 3:4 | 9:6 12:2 9:4 5:4 | 7:4 3:4 0:8 | -:16'), chord('bass', `${walk} | ${walk} | 0:8 7:8 | 0:4 -:12`)], { pad: 0.5, level: 1.3 }),
  ],
};

// ---- Lanterns on the Parapet ----
const lanternTheme = '7:4 3:2 7:4 12:2 | 15:6 12:4 8:2 | 10:4 7:2 10:4 15:2 | 14:6 -:2 10:2 12:2 | 15:4 14:2 12:4 7:2 | 8:4 12:2 17:6 | 14:4 11:2 7:6 | 11:6 -:6';
const lanternUnder = '3:12 | 3:12 | 3:12 | 2:12 | 0:12 | 0:12 | -1:12 | 2:12';
const lanternSecond = '12:6 15:6 | 15:4 14:2 10:6 | 14:6 17:6 | 15:8 12:4 | 20:6 15:6 | 19:4 17:2 15:6 | 17:4 15:2 12:6 | 14:12';
const lanternJig = '15:2 14:2 15:2 19:4 15:2 | 17:2 14:2 10:2 14:4 17:2 | 20:2 17:2 12:2 17:4 20:2 | 19:6 15:6 | 22:2 19:2 15:2 19:4 22:2 | 22:2 17:2 14:2 17:4 22:2 | 20:2 15:2 12:2 15:4 20:2 | 19:6 14:6';
const lanternA = '0m 8M 3M 10M 0m 5m 7M 7M';
const lilt = '0:4 7:2 12:4 7:2';

const lanternsOnTheParapet: Piece = {
  ...amber('Lanterns on the Parapet', 84, 0, 12),
  sections: [
    part(4, '0m 8M 0m 7M', {}, [chord('mallet', lilt, { level: 0.8 })], { pad: 0.6, drone: 0.3, level: 1.5 }),
    part(8, lanternA, { w: 'x.....x.....', u: '...x.....x..' }, [tune('flute', lanternTheme), tune('strings', lanternUnder, { level: 0.6 }), chord('mallet', lilt, { level: 0.7 }), chord('bass', '0:6 7:6')], { pad: 0.4 }),
    part(8, '8M 3M 10M 0m 8M 3M 5m 7M', { k: 'x...........', w: 'x..x..x..x..', u: '......x.....' },
      [tune('horn', lanternSecond), chord('mallet', lilt, { level: 0.6 }), chord('bass', '0:6 7:6')], { pad: 0.4, fill: true }),
    part(8, '3M 10M 5m 0m 3M 10M 8M 7M', { w: 'x..x..x..x..', k: 'x.....x.....', u: '...x.....x..' },
      [tune('pluck', lanternJig, { level: 1.6 }), tune('strings', '7:12 | 5:12 | 8:12 | 7:12 | 10:12 | 10:12 | 8:12 | 11:12', { level: 0.5 }), chord('bass', '0:6 7:6')], { pad: 0.3, crash: true, fill: true }),
    part(4, '5m 0m 5m 7M', {}, [tune('flute', '17:12 | 15:12 | 17:12 | 14:12'), chord('mallet', lilt, { level: 0.7 })], { choir: 0.5, pad: 0.6, level: 1.3 }),
    part(8, '8M 3M 10M 0m 8M 3M 5m 7M', { w: 'x.....x.....', u: '...x.....x..' },
      [tune('strings', lanternSecond), tune('flute', '20:12 | 19:12 | 17:12 | 19:12 | 24:12 | 22:12 | 20:12 | 23:12', { level: 0.5 }), chord('mallet', lilt, { level: 0.6 }), chord('bass', '0:12')], { pad: 0.5, choir: 0.3 }),
    part(8, lanternA, { k: 'x.....x.....', w: 'x..x..x..x..', s: '......o.....' },
      [tune('horn', lanternTheme), tune('flute', '19:12 | 20:12 | 19:12 | 17:12 | 19:12 | 20:12 | 19:12 | 23:12', { level: 0.5 }), chord('mallet', lilt, { level: 0.6 }), chord('bass', '0:6 7:6')],
      { choir: 0.3, pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { w: 'x.....x.....'.repeat(3) + rest(1, 12) }, [tune('flute', '7:4 3:2 7:4 12:2 | 15:6 12:4 8:2 | 14:4 11:2 7:6 | 7:12'), chord('mallet', lilt, { level: 0.7 })], { pad: 0.6, level: 1.3 }),
  ],
};

// ---- Stone and Psalm ----
const psalm = '7:8 12:8 | 12:8 9:8 | 16:8 12:8 | 14:12 11:4 | 12:8 17:8 | 16:6 14:2 12:8 | 14:8 17:8 | 14:8 11:8';
const psalmInner = '4:16 | 5:16 | 4:16 | 2:16 | 5:16 | 4:16 | 5:16 | 2:16';
const psalmSecond = '16:8 21:8 | 19:8 16:8 | 17:8 21:8 | 19:16 | 21:8 24:8 | 23:8 19:8 | 21:6 19:2 17:8 | 19:16';
const psalmA = '0M 5M 9m 7M 5M 0M 2m 7M';

const stoneAndPsalm: Piece = {
  ...amber('Stone and Psalm', 70, -3),
  sections: [
    part(4, '0M 5M 0M 7M', { t: once(4) }, [tune('horn', '7:8 12:8 | 9:16 | 7:4 4:4 7:8 | 11:16'), chord('bass', '0:16')], { pad: 0.8, drone: 0.4, level: 1.5 }),
    part(8, psalmA, {}, [tune('organ', psalm), tune('horn', psalmInner, { level: 0.6 }), chord('bass', '0:16')], { pad: 0.5, choir: 0.3 }),
    part(8, psalmA, { t: 'x.......x.......', k: 'x...............' }, [tune('brass', psalm), tune('strings', psalmInner, { level: 0.6 }), chord('bass', '0:8 7:8')], { choir: 0.4, pad: 0.4, crash: true }),
    part(8, '9m 4m 5M 0M 9m 4m 5M 7M', { t: 'x...............', R: rest(7) + '........x.x.xxxx' },
      [tune('choir', psalmSecond, { up: -12 }), chord('organ', '0:16', { level: 0.5 }), chord('bass', '0:16')], { pad: 0.5, fill: true }),
    part(4, '2m 5M 7M 7M', {}, [tune('flute', '17:16 | 17:16 | 14:16 | 11:16'), chord('bass', '0:16')], { choir: 0.7, pad: 0.8, level: 1.2 }),
    part(8, psalmA, { t: 'x.......x.......', k: 'x.......x.......', S: once(8) },
      [tune('brass', psalm), tune('choir', psalm, { level: 0.6 }), tune('horn', psalmInner, { level: 0.6 }), chord('bass', '0:8 7:8')], { choir: 0.6, pad: 0.4, crash: true, lift: 2 }),
    part(4, '0M 5M 0M 0M', { t: rest(3) + 'x...............' }, [tune('organ', '7:8 12:8 | 12:8 9:8 | 7:8 4:8 | 0:16'), chord('bass', '0:16')], { pad: 0.7, drone: 0.5, level: 1.3 }),
  ],
};

// ---- Letters to the Front ----
const lettersTheme = '12:6 10:2 7:8 | 14:6 10:2 7:8 | 8:4 12:4 15:8 | 15:6 14:2 10:8 | 12:6 15:2 12:4 8:4 | 10:6 14:2 17:8 | 15:6 12:2 8:8 | 11:12 -:4';
const lettersSecond = '15:8 20:8 | 19:12 15:4 | 17:8 20:8 | 19:8 15:8 | 24:8 20:8 | 22:8 19:8 | 22:6 21:2 17:8 | 19:8 23:8';
const lettersA = '0m 7m 8M 3M 5m 10M 8M 7M';
const broken = '0:3 7:3 12:2 7:4 12:4';

const lettersToTheFront: Piece = {
  ...amber('Letters to the Front', 66, 5),
  sections: [
    part(4, '0m 7m 8M 7M', {}, [chord('piano', broken, { up: -12, level: 0.8 })], { pad: 0.3, level: 1.6 }),
    part(8, lettersA, {}, [tune('piano', lettersTheme), chord('piano', broken, { up: -12, level: 0.55 }), chord('bass', '0:16', { level: 0.6 })], { pad: 0.3 }),
    part(8, lettersA, { u: '........x.......' },
      [tune('piano', lettersTheme), tune('strings', '7:16 | 7:16 | 8:16 | 7:16 | 8:16 | 5:16 | 3:16 | 2:16', { level: 0.6 }), chord('piano', broken, { up: -12, level: 0.5 }), chord('bass', '0:16')], { pad: 0.4 }),
    part(8, '8M 3M 5m 0m 8M 3M 10M 7M', { k: 'x...............', u: '....x.......x...' }, [tune('strings', lettersSecond), chord('piano', broken, { up: -12, level: 0.6 }), chord('bass', '0:16')], { choir: 0.3, pad: 0.4, fill: true }),
    part(4, '5m 10M 3M 7M', {}, [tune('horn', '12:16 | 14:16 | 15:16 | 14:16'), chord('bass', '0:16', { level: 0.7 })], { pad: 0.6, level: 1.3 }),
    part(8, lettersA, { k: 'x.......x.......', s: '............o...', u: '....x.......x...' },
      [tune('strings', lettersTheme), tune('piano', lettersTheme, { level: 0.6 }), tune('horn', '3:16 | 2:16 | 3:16 | 3:16 | 0:16 | 2:16 | 0:16 | -1:16', { level: 0.6 }), chord('bass', '0:8 7:8')], { choir: 0.5, pad: 0.4, lift: 3 }),
    part(4, '0m 8M 7M 0m', {}, [tune('piano', '12:6 10:2 7:8 | 8:4 12:4 15:8 | 11:12 -:4 | 12:16'), chord('piano', broken, { up: -12, level: 0.5 })], { pad: 0.4, level: 1.4 }),
  ],
};

// ---- Foundry at First Light ----
const foundryTheme = '0:6 3:2 7:8 | 8:6 7:2 3:8 | 7:6 10:2 15:8 | 14:12 10:4 | 12:6 10:2 7:8 | 8:4 12:4 15:8 | 17:6 15:2 12:8 | 11:8 14:8';
const foundrySecond = '12:4 17:4 20:8 | 19:8 15:8 | 15:4 20:4 24:8 | 22:12 17:4 | 20:6 17:2 12:8 | 15:6 19:2 22:8 | 23:8 19:8 | 26:12 -:4';
const foundryA = '0m 8M 3M 10M 0m 8M 5m 7M';
const hammer = '0:2 0:2 12:2 0:2 7:2 0:2 12:2 7:2';
const forge: Drums = { k: 'x..x..x...x.....', s: '....x.......x...', a: '..x...x...x...x.' };
const chug = '0:4 -:4 0:2 0:2 -:4';
const foundryBass = '0:2 0:2 -:2 0:2 0:2 0:2 7:2 5:2';

const foundryAtFirstLight: Piece = {
  ...amber('Foundry at First Light', 100, -4),
  sections: [
    part(4, '0m 0m 8M 7M', { a: '..x...x...x...x.', m: rest(3) + '..........x.x.xx' }, [chord('sub', '0:16')], { pad: 0.3, level: 1.4 }),
    part(8, '0m 0m 8M 10M', forge, [chord('stacc', hammer), chord('guitar', chug, { level: 0.6 }), chord('bass', foundryBass)], { pad: 0.3, crash: true, fill: true }),
    part(8, foundryA, { ...forge, h: 'x.x.x.x.x.x.x.x.' }, [tune('brass', foundryTheme), chord('stacc', hammer, { level: 0.7 }), chord('bass', foundryBass)], { pad: 0.3, fill: true }),
    part(8, '5m 3M 8M 10M 5m 3M 7M 7M', { k: 'x.....x...x.....', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('horn', foundrySecond), chord('stacc', hammer, { level: 0.6 }), chord('piano', '0:2 -:6 0:2 -:6', { up: -12, level: 0.6 }), chord('bass', foundryBass)], { choir: 0.3, pad: 0.3, fill: true }),
    part(4, '8M 10M 5m 7M', { a: '..x...x...x...x.', R: rest(2) + 'x.x.x.x.x.x.x.x.xxxxxxxxxxxxxxxx' }, [tune('strings', '15:16 | 14:16 | 12:16 | 11:16'), chord('sub', '0:16')], { choir: 0.6, pad: 0.6, level: 1.2 }),
    part(8, foundryA, { ...forge, h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('brass', foundryTheme), tune('strings', foundryTheme, { up: 12, level: 0.5 }), chord('guitar', chug, { level: 0.7 }), chord('stacc', hammer, { level: 0.6 }), chord('bass', foundryBass)],
      { choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { a: end('..x...x...x...x.', 3, rest(1)) }, [tune('brass', '0:6 3:2 7:8 | 8:6 7:2 3:8 | 11:8 14:8 | 12:4 -:12'), chord('sub', '0:16')], { pad: 0.4, level: 1.3 }),
  ],
};

// ---- Engineers' Bench ----
const benchTheme = '7:2 9:2 12:4 16:4 14:2 12:2 | 14:6 10:2 17:8 | 12:2 14:2 17:4 21:4 17:4 | 16:12 -:4 | 19:2 16:2 12:4 16:4 19:4 | 22:6 17:2 14:8 | 21:4 17:4 12:4 9:4 | 10:8 14:4 19:4';
const benchSecond = '9:4 12:4 17:8 | 16:6 14:2 12:8 | 10:4 14:4 17:8 | 16:4 19:4 24:8 | 21:6 19:2 17:8 | 19:6 16:2 12:8 | 14:4 17:4 21:8 | 22:8 19:8';
const benchA = '0M 10M 5M 0M 0M 10M 5M 7m';
const tresillo = '0:3 7:3 12:2 7:3 0:3 12:2';
const bench: Drums = { b: 'x...x...x...x...', z: 'x.x.x.x.x.x.x.x.', k: 'x.....x...x.....', r: '....x.......x...' };

const engineersBench: Piece = {
  ...amber("Engineers' Bench", 104, 2),
  sections: [
    part(4, '0M 10M 5M 0M', { z: 'x.x.x.x.x.x.x.x.' }, [chord('mallet', tresillo)], { pad: 0.4, level: 1.5 }),
    part(8, benchA, bench, [chord('mallet', tresillo, { level: 0.8 }), chord('bass', '0:3 7:3 0:2 0:3 7:3 0:2')], { pad: 0.3, crash: true }),
    part(8, benchA, bench, [tune('flute', benchTheme), chord('mallet', tresillo, { level: 0.7 }), chord('bass', '0:3 7:3 0:2 0:3 7:3 0:2')], { pad: 0.3, fill: true }),
    part(8, '5M 0M 10M 0M 5M 0M 2m 7m', { ...bench, h: '..x...x...x...x.' },
      [tune('clean', benchSecond), tune('flute', '9:16 | 7:16 | 5:16 | 7:16 | 9:16 | 12:16 | 9:16 | 10:16', { level: 0.45 }), chord('mallet', tresillo, { level: 0.6 }), chord('bass', '0:8 7:8')], { pad: 0.4, fill: true }),
    part(4, '5M 7m 10M 0M', { b: 'x...x...x...x...' }, [chord('piano', '0:4 7:4 12:8'), tune('flute', '21:16 | 19:16 | 17:16 | 16:16'), chord('bass', '0:16')], { pad: 0.6, choir: 0.3, level: 1.2 }),
    part(8, benchA, { ...bench, s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('flute', benchTheme), tune('clean', benchTheme, { level: 0.6 }), chord('mallet', tresillo, { level: 0.6 }), chord('bass', '0:3 7:3 0:2 0:3 7:3 0:2')], { pad: 0.3, crash: true, fill: true, lift: 2 }),
    part(4, '0M 10M 7m 0M', { z: end('x.x.x.x.x.x.x.x.', 3, rest(1)) },
      [tune('flute', '7:2 9:2 12:4 16:4 14:2 12:2 | 14:6 10:2 17:8 | 14:8 10:4 7:4 | 12:16'), chord('mallet', tresillo, { level: 0.7 })], { pad: 0.5, level: 1.3 }),
  ],
};

// ---- Cold Barracks ----
const barracksTheme = '7:6 12:6 | 15:8 12:4 | 12:6 8:6 | 3:12 | 5:6 8:6 | 12:8 8:4 | 11:6 14:6 | 7:12';
const barracksSecond = '15:12 | 19:6 15:6 | 17:12 | 14:6 10:6 | 15:12 | 12:6 8:6 | 11:12 | 14:6 11:6';
const barracksA = '0m 0m 8M 8M 5m 5m 7M 7M';

const coldBarracks: Piece = {
  ...amber('Cold Barracks', 60, -1, 12),
  sections: [
    part(4, '0m 0m 8M 7M', { t: once(4, 12) }, [tune('strings', '7:12 | 7:12 | 8:12 | 7:12', { level: 0.7 }), chord('sub', '0:12')], { drone: 0.8, pad: 0.4, level: 1.6 }),
    part(8, barracksA, { t: 'x...........' + rest(1, 12) }, [tune('horn', barracksTheme), chord('sub', '0:12')], { pad: 0.6, drone: 0.5 }),
    part(8, '3M 3M 10M 10M 8M 8M 7M 7M', { t: 'x...........', u: '......x.....' },
      [tune('strings', barracksSecond), tune('horn', '3:12 | 7:12 | 5:12 | 2:12 | 3:12 | 0:12 | -1:12 | 2:12', { level: 0.6 }), chord('sub', '0:12')], { pad: 0.5, drone: 0.4 }),
    part(8, barracksA, { t: 'x.....x.....', s: '.........o..' },
      [tune('flute', barracksTheme), tune('strings', '3:12 | 3:12 | 3:12 | 0:12 | 0:12 | 0:12 | 2:12 | -1:12', { level: 0.6 }), chord('bass', '0:12')], { choir: 0.5, pad: 0.4, fill: true }),
    part(8, barracksA, { t: 'x.....x.....', k: 'x...........', s: '......x.....', S: once(8, 12) },
      [tune('brass', barracksTheme, { level: 0.85 }), tune('choir', barracksTheme, { level: 0.5 }), tune('strings', '15:12 | 19:12 | 20:12 | 15:12 | 17:12 | 20:12 | 19:12 | 23:12', { level: 0.5 }), chord('bass', '0:6 7:6')],
      { choir: 0.6, pad: 0.4, crash: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { t: rest(3, 12) + 'x...........' }, [tune('horn', '7:6 12:6 | 12:6 8:6 | 11:6 14:6 | 12:12'), chord('sub', '0:12')], { drone: 0.7, pad: 0.5, level: 1.4 }),
  ],
};

// ---- Supply Road ----
const roadTheme = '12:2 12:2 14:2 16:4 12:2 7:4 | 9:2 7:2 4:4 7:8 | 12:2 12:2 14:2 17:4 12:2 9:4 | 7:2 4:2 7:4 12:8 | 14:2 14:2 16:2 19:4 14:2 11:4 | 12:2 9:2 5:4 9:8 | 7:2 9:2 12:4 16:4 19:4 | 19:4 14:4 11:8';
const roadSecond = '16:8 12:8 | 17:8 12:8 | 16:8 19:8 | 19:12 14:4 | 21:8 16:8 | 21:8 17:8 | 17:8 14:8 | 14:8 11:8';
const roadSolo = '12:4 16:2 19:2 24:4 19:4 | 21:2 19:2 16:2 12:2 16:8 | 17:4 21:2 24:2 29:4 24:4 | 26:2 24:2 19:2 16:2 19:8 | 19:4 23:2 26:2 31:4 26:4 | 24:2 21:2 17:2 12:2 17:8 | 16:2 19:2 24:4 28:4 24:4 | 23:8 26:8';
const roadA = '0M 0M 5M 0M 7M 5M 0M 7M';
const roadBass = '0:3 0:1 7:2 0:2 12:3 0:1 7:4';
const chop = '-:4 12:2 7:2 -:4 12:2 7:2';
const road: Drums = { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

const supplyRoad: Piece = {
  ...amber('Supply Road', 108, 1, 16, 0.1),
  sections: [
    part(4, '0M 0M 5M 7M', { h: 'x.x.x.x.x.x.x.x.', u: '....x.......x...' }, [chord('bass', roadBass)], { pad: 0.3, level: 1.4 }),
    part(8, roadA, road, [chord('bass', roadBass), chord('clean', chop, { level: 0.7 })], { pad: 0.3, crash: true }),
    part(8, roadA, road, [tune('pluck', roadTheme, { level: 1.7 }), chord('bass', roadBass), chord('clean', chop, { level: 0.6 })], { pad: 0.3, fill: true }),
    part(8, '9m 5M 0M 7M 9m 5M 2m 7M', { ...road, u: '..x...x...x...x.' },
      [tune('strings', roadSecond), chord('pluck', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2', { level: 1.2 }), chord('bass', roadBass)], { pad: 0.4, fill: true }),
    part(8, roadA, { k: 'x.....x.x.....x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' }, [tune('clean', roadSolo), chord('bass', roadBass), chord('piano', chop, { level: 0.5 })], { pad: 0.3, crash: true, fill: true }),
    part(8, roadA, { ...road, s: '....x.......x...', o: '..x...x...x...x.' },
      [tune('pluck', roadTheme, { level: 1.6 }), tune('flute', roadTheme, { level: 0.5 }), tune('strings', '4:16 | 7:16 | 9:16 | 7:16 | 11:16 | 9:16 | 7:16 | 11:16', { level: 0.5 }), chord('bass', roadBass)],
      { choir: 0.3, pad: 0.3, crash: true, fill: true, lift: 2 }),
    part(4, '0M 5M 7M 0M', { h: end('x.x.x.x.x.x.x.x.', 3, rest(1)), k: end('x.....x.x.......', 3, 'x...............') },
      [tune('pluck', '12:2 12:2 14:2 16:4 12:2 7:4 | 12:2 12:2 14:2 17:4 12:2 9:4 | 19:4 14:4 11:8 | 12:16', { level: 1.7 }), chord('bass', `${roadBass} | ${roadBass} | ${roadBass} | 0:4 -:12`)], { pad: 0.4, level: 1.2 }),
  ],
};

// ---- Drill Yard ----
const drillCall = '12:2 12:2 -:2 12:2 15:4 12:4 | 7:8 -:8 | 14:2 14:2 -:2 14:2 17:4 14:4 | 10:8 -:8 | 15:2 15:2 -:2 15:2 20:4 15:4 | 12:8 -:8 | 14:2 14:2 -:2 14:2 19:4 14:4 | 11:8 14:8';
const drillReply = '-:16 | -:8 15:2 14:2 12:4 | -:16 | -:8 17:2 15:2 14:4 | -:16 | -:8 15:2 17:2 20:4 | -:16 | -:16';
const drillSecond = '12:8 17:8 | 15:8 19:8 | 20:8 17:8 | 19:12 15:4 | 19:8 22:8 | 22:8 17:8 | 19:8 23:8 | 26:16';
const drillA = '0m 0m 10M 10M 8M 8M 7M 7M';
const cadence: Drums = { b: 'x...x...x...x...', s: 'x.xx..x.x.xx.x..', k: 'x.......x.......' };
const drillChug = '0:2 0:2 0:2 0:2 0:2 0:2 7:2 5:2';

const drillYard: Piece = {
  ...amber('Drill Yard', 116, -2),
  sections: [
    part(4, '0m 0m 0m 7M', cadence, [tune('flute', '12:4 -:12 | 12:2 12:2 -:12 | 12:4 -:12 | 11:2 11:2 14:4 -:8')], { pad: 0.3, level: 1.4 }),
    part(8, drillA, cadence, [tune('brass', drillCall), tune('horn', drillReply), chord('guitar', drillChug, { level: 0.8 }), chord('bass', drillChug)], { pad: 0.3, crash: true, fill: true }),
    part(8, '5m 0m 5m 0m 3M 10M 7M 7M', { b: 'x...x...x...x...', k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('strings', drillSecond), chord('guitar', drillChug, { level: 0.7 }), chord('bass', drillChug)], { pad: 0.3, choir: 0.3, fill: true }),
    part(8, '8M 10M 0m 0m 8M 10M 7M 7M', { b: 'x...x...x...x...', k: 'x.......x.......', s: '....x.......x...', t: 'x.......x.......' },
      [tune('horn', '15:4 12:4 8:8 | 14:4 17:4 22:8 | 19:6 15:2 12:8 | 15:12 -:4 | 20:4 15:4 12:8 | 17:4 22:4 26:8 | 23:6 19:2 14:8 | 19:12 -:4'),
        chord('stacc', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2', { level: 0.6 }), chord('bass', drillChug)], { pad: 0.4, choir: 0.4, fill: true }),
    part(4, '0m 0m 7M 7M', { ...cadence, R: swell }, [chord('bass', '0:16')], { pad: 0.3, level: 1.3 }),
    part(8, drillA, { ...cadence, h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('brass', drillCall), tune('flute', drillCall, { level: 0.45 }), tune('horn', drillReply), chord('guitar', drillChug), chord('bass', drillChug)], { choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '5m 0m 5m 0m 3M 10M 7M 7M', { b: 'x...x...x...x...', k: 'x.x...x.x.x.....', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('strings', drillSecond), tune('brass', drillSecond, { up: -12, level: 0.6 }), chord('guitar', drillChug), chord('bass', drillChug)], { choir: 0.5, fill: true, lift: 2 }),
    part(4, '0m 10M 7M 0m', { b: end('x...x...x...x...', 3, rest(1)), s: end('x.xx..x.x.xx.x..', 3, 'x...............') },
      [tune('brass', '12:2 12:2 -:2 12:2 15:4 12:4 | 14:2 14:2 -:2 14:2 17:4 14:4 | 11:8 14:8 | 12:4 -:12'), chord('bass', `${drillChug} | ${drillChug} | ${drillChug} | 0:4 -:12`)], { level: 1.2 }),
  ],
};

// ---- Signal Fires ----
const firesTheme = '7:4 12:4 15:6 | 15:2 14:2 15:4 10:6 | 14:4 17:4 14:6 | 12:8 8:6 | 19:4 15:4 12:6 | 15:4 19:4 22:6 | 20:4 15:4 12:6 | 14:8 11:6';
const firesSecond = '12:6 15:8 | 19:6 15:8 | 17:6 14:8 | 15:6 12:8 | 20:6 24:8 | 22:6 19:8 | 23:6 19:8 | 14:14';
const firesSolo = '12:2 15:2 19:2 15:2 12:2 7:4 | 10:2 15:2 19:2 22:2 19:2 15:4 | 17:2 14:2 10:2 14:2 17:2 22:4 | 20:2 17:2 12:2 8:2 12:6 | 19:2 24:2 19:2 15:2 12:2 15:4 | 22:2 19:2 15:2 19:2 22:2 27:4 | 24:2 20:2 15:2 12:2 15:2 20:4 | 23:4 19:4 14:6';
const firesA = '0m 3M 10M 5m 0m 3M 8M 7M';
const kindle = '0:4 7:4 12:2 7:2 12:2';
const fires: Drums = { t: 'x.......x.....', w: '..x.x.x...x.x.', k: 'x...x.........', r: '........x.....' };

const signalFires: Piece = {
  ...amber('Signal Fires', 112, 4, 14),
  sections: [
    part(4, '0m 3M 10M 7M', { t: 'x.......x.....', w: '..x.x.x...x.x.' }, [chord('pluck', kindle, { level: 1.4 })], { pad: 0.4, level: 1.5 }),
    part(8, firesA, fires, [tune('horn', firesTheme), chord('pluck', kindle, { level: 1.2 }), chord('bass', '0:8 7:6')], { pad: 0.3, fill: true }),
    part(8, '8M 3M 10M 0m 8M 3M 7M 7M', { ...fires, h: 'x.x.x.x.x.x.x.' },
      [tune('flute', firesSecond), tune('horn', '3:14 | 3:14 | 2:14 | 0:14 | 0:14 | 3:14 | 2:14 | -1:14', { level: 0.55 }), chord('pluck', kindle, { level: 1.1 }), chord('bass', '0:8 7:6')], { pad: 0.3, fill: true }),
    part(8, '5m 5m 0m 0m 10M 10M 7M 7M', { t: 'x...x...x.....', k: 'x.......x.....', s: '....x.....x...', w: '..x.x.x...x.x.' },
      [tune('strings', '12:8 17:6 | 20:8 17:6 | 19:8 15:6 | 12:14 | 14:8 17:6 | 22:8 17:6 | 19:8 23:6 | 26:14'), chord('bass', '0:4 0:4 7:6')], { choir: 0.5, pad: 0.4, crash: true, fill: true }),
    part(4, '0m 0m 8M 7M', { t: 'x...x...x.x.x.', w: 'xxx.x.x.xxx.x.', m: rest(3, 14) + '........x.x.xx' }, [chord('bass', '0:4 0:4 7:6')], { pad: 0.3, level: 1.3 }),
    part(8, firesA, { ...fires, h: 'x.x.x.x.x.x.x.' }, [tune('pluck', firesSolo, { level: 1.6 }), chord('bass', '0:8 7:6'), tune('horn', '7:14 | 7:14 | 5:14 | 8:14 | 7:14 | 7:14 | 8:14 | 11:14', { level: 0.45 })], { pad: 0.3, fill: true }),
    part(8, firesA, { ...fires, s: '........x.....', S: once(8, 14) },
      [tune('horn', firesTheme), tune('brass', firesTheme, { level: 0.6 }), tune('flute', '19:14 | 19:14 | 17:14 | 20:14 | 19:14 | 22:14 | 20:14 | 23:14', { level: 0.45 }), chord('pluck', kindle), chord('bass', '0:8 7:6')],
      { choir: 0.5, pad: 0.3, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { t: end('x.......x.....', 3, rest(1, 14)) }, [tune('horn', '7:4 12:4 15:6 | 20:4 15:4 12:6 | 14:8 11:6 | 12:14'), chord('pluck', kindle, { level: 1.2 })], { pad: 0.4, level: 1.3 }),
  ],
};

// ---- Fog on the Perimeter ----
const fogTheme = '7:12 3:4 | 8:8 12:8 | 15:12 14:2 12:2 | 8:16 | 7:8 12:8 | 15:12 20:4 | 17:8 14:8 | 14:16';
const fogSecond = '12:16 | 14:16 | 15:8 10:8 | 12:16 | 17:8 20:8 | 17:16 | 14:8 10:8 | 19:16';
const fogA = '0m 8M 0m 5m 0m 8M 10M 7m';
const drift = '0:4 7:4 12:4 7:4';

const fogOnThePerimeter: Piece = {
  ...amber('Fog on the Perimeter', 72, -5),
  sections: [
    part(4, '0m 8M 0m 7m', {}, [tune('bell', '0:4 -:12 | -:16 | 3:4 -:12 | 2:4 -:12', { up: -12, level: 0.8 }), chord('sub', '0:16')], { drone: 0.9, pad: 0.5, level: 1.6 }),
    part(8, fogA, { r: '........x.......' }, [tune('flute', fogTheme), chord('clean', drift, { level: 0.6 }), chord('sub', '0:16')], { pad: 0.5, drone: 0.5 }),
    part(8, '5m 10M 3M 8M 5m 10M 7m 7m', { r: '....x.......x...', k: 'x...............' }, [tune('horn', fogSecond), chord('clean', drift, { level: 0.6 }), chord('sub', '0:16')], { pad: 0.5, drone: 0.4, fill: true }),
    part(4, '0m 8M 5m 7m', {}, [tune('bell', '12:4 7:4 -:8 | 12:4 8:4 -:8 | 12:4 8:4 -:8 | 14:4 10:4 -:8', { up: -12, level: 0.8 })], { choir: 0.7, pad: 0.6, drone: 0.6, level: 1.4 }),
    part(8, fogA, { k: 'x.......x.......', u: '....x.......x...', r: '..........x.....' },
      [tune('flute', fogTheme), tune('horn', '3:16 | 3:16 | 3:16 | 0:16 | 0:16 | 3:16 | 2:16 | 2:16', { level: 0.6 }), chord('clean', drift, { level: 0.5 }), chord('bass', '0:16')], { choir: 0.4, pad: 0.4, lift: 3 }),
    part(4, '0m 8M 7m 0m', {}, [tune('bell', '0:4 -:12 | 3:4 -:12 | 2:4 -:12 | 0:16', { up: -12, level: 0.8 }), chord('sub', '0:16')], { drone: 0.9, pad: 0.5, level: 1.5 }),
  ],
};

// ---- Rebuild ----
const rebuildTheme = '16:4 14:2 12:2 7:8 | 11:4 12:2 14:2 16:8 | 16:4 19:2 21:2 24:8 | 21:6 17:2 12:8 | 16:4 14:2 12:2 19:8 | 19:4 16:2 14:2 11:8 | 12:4 17:4 21:8 | 19:12 -:4';
const rebuildSecond = '12:8 17:8 | 19:8 14:8 | 16:8 21:8 | 19:12 16:4 | 21:8 24:8 | 23:8 19:8 | 21:6 19:2 16:8 | 14:16';
const rebuildA = '0M 4m 9m 5M 0M 4m 5M 7M';
const strum = '0:6 7:2 12:4 7:4';

const rebuild: Piece = {
  ...amber('Rebuild', 94, 0),
  sections: [
    part(4, '0M 4m 5M 7M', {}, [chord('piano', '0:4 7:4 12:4 7:4', { level: 0.8 })], { pad: 0.3, level: 1.6 }),
    part(8, rebuildA, {}, [tune('piano', rebuildTheme), chord('bass', '0:16', { level: 0.6 })], { pad: 0.4 }),
    part(8, rebuildA, { k: 'x.......x.......', u: '....x.......x...' },
      [tune('piano', rebuildTheme), tune('strings', '4:16 | 4:16 | 4:16 | 5:16 | 7:16 | 7:16 | 5:16 | 2:16', { level: 0.6 }), chord('clean', strum, { level: 0.6 }), chord('bass', '0:8 7:8')], { pad: 0.4 }),
    part(8, '5M 7M 9m 0M 5M 7M 9m 7M', { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('strings', rebuildSecond), chord('piano', '0:4 7:4 12:4 7:4', { level: 0.6 }), chord('clean', strum, { level: 0.5 }), chord('bass', '0:8 7:8')], { pad: 0.4, choir: 0.3, fill: true }),
    part(4, '5M 7M 5M 7M', { k: 'x...x...x...x...', R: swell }, [chord('clean', strum), chord('bass', '0:4 0:4 0:4 0:4')], { pad: 0.5, choir: 0.5, level: 1.2 }),
    part(8, rebuildA, { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('strings', rebuildTheme), tune('horn', rebuildTheme, { up: -12, level: 0.6 }), chord('piano', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2', { level: 0.6 }), chord('clean', strum, { level: 0.5 }), chord('bass', '0:8 7:8')],
      { choir: 0.5, pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0M 5M 7M 0M', {}, [tune('piano', '16:4 14:2 12:2 7:8 | 12:4 17:4 21:8 | 19:12 -:4 | 16:16'), chord('bass', '0:16', { level: 0.6 })], { pad: 0.4, level: 1.4 }),
  ],
};

// ---- Last Candle Vigil ----
const vigilHymn = '7:8 3:8 | 5:8 8:8 | 12:8 15:8 | 15:12 10:4 | 14:8 10:8 | 12:8 8:8 | 11:8 14:8 | 7:16';
const vigilSecond = '15:8 19:8 | 17:8 14:8 | 16:12 19:4 | 17:8 21:8 | 22:8 19:8 | 22:6 21:2 17:8 | 17:8 12:8 | 14:8 11:8';
const vigilA = '0m 5m 8M 3M 10M 5m 7M 7M';

const lastCandleVigil: Piece = {
  ...amber('Last Candle Vigil', 62, 2),
  sections: [
    part(4, '0m 5m 8M 7M', {}, [chord('organ', '0:16'), chord('organ', '7:16', { level: 0.7 })], { pad: 0.5, drone: 0.4, level: 1.6 }),
    part(8, vigilA, {}, [tune('choir', vigilHymn), chord('organ', '0:16', { level: 0.6 }), chord('sub', '0:16')], { pad: 0.5 }),
    part(8, '3M 10M 0M 5M 3M 10M 5M 7M', { t: 'x...............' + rest(1) },
      [tune('flute', vigilSecond), tune('choir', '7:16 | 5:16 | 7:16 | 9:16 | 10:16 | 10:16 | 9:16 | 11:16', { level: 0.5 }), chord('organ', '0:16', { level: 0.5 }), chord('sub', '0:16')], { pad: 0.5 }),
    part(4, '8M 5m 7M 7M', {}, [tune('bell', '12:8 15:8 | 12:8 8:8 | 11:8 14:8 | 11:16', { up: -12, level: 0.7 }), chord('sub', '0:16')], { drone: 0.8, pad: 0.6, level: 1.4 }),
    part(8, vigilA, { t: 'x.......x.......', u: '....x.......x...' },
      [tune('choir', vigilHymn), tune('flute', '19:16 | 17:16 | 20:16 | 19:16 | 17:16 | 20:16 | 19:16 | 23:16', { level: 0.5 }), chord('organ', '0:16', { level: 0.6 }), chord('bass', '0:16')], { pad: 0.5, choir: 0.4, lift: 1 }),
    part(4, '0m 8M 7M 0M', {}, [tune('organ', '7:8 3:8 | 12:8 15:8 | 11:8 14:8 | 16:16'), chord('sub', '0:16')], { drone: 0.6, pad: 0.6, level: 1.4 }),
  ],
};

export const BASTION_BASE: Piece[] = [
  dawnRampart, morningMuster, ledgerAndLamp, lanternsOnTheParapet, stoneAndPsalm, lettersToTheFront, foundryAtFirstLight, engineersBench,
  coldBarracks, supplyRoad, drillYard, signalFires, fogOnThePerimeter, rebuild, lastCandleVigil,
];
