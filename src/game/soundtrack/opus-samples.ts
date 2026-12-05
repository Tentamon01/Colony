/**
 * Nine hand-written samples, three for each faction, to compare with the earlier ones. Every section is written out by
 * hand: themes with a shape and a high point, counter-lines that move against them, bass and drums that change from
 * section to section, and a lift into a new key for the last statement. All tunes are original.
 */
import { chord, part, rest, swell, times, tune } from './hand.ts';
import type { Drums, Score } from './score.ts';

// ---- Bastion Charter ----

const oathTheme = '7:3 7:1 12:8 10:2 8:2 | 12:6 10:2 8:8 | 7:3 7:1 10:4 12:2 10:2 7:4 | 14:10 10:2 5:4 | 7:3 7:1 12:8 15:2 17:2 | 15:6 12:2 8:8 | 17:6 15:2 12:4 8:4 | 14:4 11:4 7:8';
const oathUnder = '3:16 | 0:16 | -2:16 | 2:16 | 0:8 3:8 | 3:16 | 5:16 | -1:16';
const oathClimb = '12:4 8:4 5:8 | 14:4 10:4 7:8 | 15:4 12:4 8:8 | 17:4 14:4 10:8 | 17:6 15:2 12:8 | 19:6 17:2 14:8 | 20:6 19:2 15:4 12:4 | 19:12 -:4';
const oathRiff = '0:1 0:1 -:1 0:1 0:1 -:1 0:2 0:1 0:1 -:1 0:1 7:2 5:2';
const oathDrive = '0:2 0:1 0:1 0:4 0:2 0:1 0:1 0:4';
const oathGallop = '0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 0:4';
const march: Drums = { k: 'x.......x.x.....', s: '....x.......x...', b: 'x...x...x...x...', h: 'x.x.x.x.x.x.x.x.' };
const oathChords = '0m 8M 3M 10M 0m 8M 5m 7M';

export const ironOath: Score = {
  title: 'Iron Oath', faction: 'amber', tempo: 112, key: -2, meter: 16, swing: 0,
  sections: [
    part(4, '0m 0m 8M 7M', { R: 'x...x...x...x...x...x...x...x...x.x.x.x.x.x.x.x.xxxxxxxxxxxxxxxx', b: 'x...x...x...x...', t: 'x...............' + rest(3) },
      [tune('brass', '0:16 | 0:16 | 0:16 | -1:16'), chord('bass', '0:16')], { choir: 0.6, pad: 0.5, level: 1.6 }),
    part(8, '0m 0m 8M 10M', { ...march, S: 'x' + rest(8).slice(1) }, [chord('guitar', oathRiff), chord('bass', oathRiff)], { pad: 0.3, crash: true, fill: true }),
    part(8, oathChords, { ...march, R: rest(3) + '........x.x.xxxx' },
      [chord('guitar', oathDrive), chord('bass', oathDrive), tune('brass', oathTheme), tune('strings', oathUnder, { level: 0.7 })], { pad: 0.4, choir: 0.3, crash: true, fill: true }),
    part(8, '5m 7m 8M 10M 5m 7m 8M 7M', { k: 'x.....x.x.x.....', s: '....x.......x...', b: 'x...x...x...x...', h: 'xxxxxxxxxxxxxxxx' },
      [chord('guitar', oathGallop), chord('bass', oathGallop), tune('horn', oathClimb), chord('stacc', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2', { level: 0.6 })], { choir: 0.5, pad: 0.3, fill: true }),
    part(4, '8M 10M 5m 7M', { t: 'x.......x.......', R: rest(2) + 'x.x.x.x.x.x.x.x.' + 'xxxxxxxxxxxxxxxx' },
      [chord('bass', '0:16'), tune('choir', '12:16 | 14:16 | 12:16 | 11:16')], { choir: 1, pad: 0.9, level: 1.2 }),
    part(8, oathChords, { k: 'x.x...x.x.x...x.', s: '....x.......x...', b: 'x...x...x...x...', h: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [chord('guitar', oathGallop), chord('bass', oathGallop), tune('brass', oathTheme), tune('lead', oathTheme, { level: 0.45 }), tune('strings', oathUnder, { level: 0.7 })],
      { choir: 0.7, pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { k: 'x.x...x.x.x...x.'.repeat(3) + 'x...............', s: '....x.......x...'.repeat(3) + rest(1), S: rest(3) + 'x...............', t: rest(3) + 'x...............' },
      [chord('guitar', `${times(oathDrive, 3)} | 0:4 -:12`), chord('bass', `${times(oathDrive, 3)} | 0:4 -:12`), tune('brass', '7:3 7:1 12:8 10:2 8:2 | 12:6 10:2 8:8 | 14:4 11:4 7:8 | 12:4 -:12')],
      { choir: 0.8, crash: true, lift: 2 }),
  ],
};

const dawnCall = '7:3 7:1 12:4 7:4 4:4 | 7:3 7:1 12:4 16:8 | 12:4 9:4 5:8 | 7:16';
const dawnTheme = '4:6 5:2 7:8 | 11:6 9:2 7:8 | 9:4 12:4 9:4 5:4 | 7:12 -:4 | 12:6 11:2 9:8 | 12:6 14:2 17:8 | 17:4 14:4 9:4 14:4 | 14:8 11:8';
const dawnAnswer = '12:4 16:4 12:4 9:4 | 12:8 9:8 | 7:4 12:4 16:8 | 14:12 11:4 | 12:4 16:4 21:4 16:4 | 17:8 12:8 | 14:4 17:4 21:8 | 19:8 14:4 11:4';
const dawnAbove = '4:16 | 5:16 | 4:8 7:8 | 2:16 | 0:16 | 9:16 | 5:16 | 7:8 11:8';
const dawnInner = '4:16 | 4:16 | 5:16 | 4:16 | 4:16 | 5:16 | 5:16 | 2:16';
const dawnChords = '0M 4m 5M 0M 9m 5M 2m 7M';
const ripple = '0:2 7:2 12:2 7:2 0:2 7:2 12:2 19:2';

export const dawnRampart: Score = {
  title: 'Dawn Over the Rampart', faction: 'amber', tempo: 84, key: 1, meter: 16, swing: 0,
  sections: [
    part(4, '0M 0M 5M 0M', { R: rest(3) + '........x.x.xxxx' }, [tune('horn', dawnCall)], { pad: 0.8, drone: 0.4, level: 1.5 }),
    part(8, dawnChords, { u: '....x.......x...', k: 'x...............' },
      [tune('piano', dawnTheme), chord('clean', ripple, { level: 0.5 }), chord('bass', '0:10 7:6')], { pad: 0.6 }),
    part(8, '9m 5M 0M 7M 9m 5M 2m 7M', { k: 'x.......x.......', r: '....x.......x...', R: rest(3) + '............xxxx' },
      [tune('horn', dawnAnswer), tune('flute', dawnAbove, { level: 0.6 }), chord('piano', '0:4 7:4 12:4 7:4', { level: 0.4 }), chord('bass', '0:8 7:8')], { pad: 0.5, choir: 0.3, fill: true }),
    part(8, dawnChords, { k: 'x.......x.x.....', s: '....o.......o...', b: 'x...x...x...x...', d: 'x...x...x...x...' },
      [tune('horn', dawnTheme, { up: 12 }), tune('strings', dawnInner, { level: 0.6 }), chord('piano', ripple, { level: 0.45 }), chord('bass', '0:6 0:2 7:8')],
      { choir: 0.6, pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '5M 7M 0M 0M', { u: '....x.......x...'.repeat(2) + rest(2) }, [tune('horn', '12:4 9:4 5:8 | 14:8 11:8 | 12:16 | -:16'), chord('bass', '0:16')], { pad: 0.8, level: 1.3, lift: 2 }),
  ],
};

const siegeRiff = '0:1 0:1 -:2 0:1 0:1 -:2 0:1 -:1 0:1 -:1 7:2 6:1 5:1';
const siegeGallop = '0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 7:2 5:2';
const strike = (a: number, b: number, c: number) => `${a}:2 ${a}:2 ${b}:2 ${a}:2 ${c}:2 ${a}:2 ${b}:2 ${a}:2`;
const siegeStrings = [strike(12, 15, 19), strike(12, 15, 19), strike(12, 15, 20), strike(11, 14, 19), strike(12, 17, 20), strike(12, 17, 20), strike(12, 15, 20), strike(11, 14, 19)].join(' | ');
const siegeTheme = '0:4 3:4 7:6 8:2 | 12:8 8:4 3:4 | 10:6 7:2 3:8 | 5:4 10:4 14:8 | 15:6 14:2 12:8 | 15:4 20:4 15:4 12:4 | 14:6 11:2 7:8 | 11:4 14:4 19:8';
const siegeSolo = '12:2 15:2 19:2 15:2 12:2 15:2 19:2 24:2 | 24:4 22:2 19:2 15:4 12:4 | 20:2 24:2 27:2 24:2 20:2 24:2 27:4 | 26:4 23:4 19:4 14:4 | 24:1 22:1 19:1 22:1 24:2 27:2 31:4 27:2 24:2 | 31:6 29:2 27:4 24:4 | 32:4 27:4 24:4 20:4 | 31:4 26:4 23:8';
const siegeDrums: Drums = { k: 'xx..xx..x.x.....', s: '....x.......x...', a: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };
const siegeChorusDrums: Drums = { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) };
const siegeChords = '0m 8M 3M 10M 0m 8M 7M 7M';

export const siegeEngines: Score = {
  title: 'Siege Engines', faction: 'amber', tempo: 132, key: -4, meter: 16, swing: 0,
  sections: [
    part(4, '0m 0m 8M 7M', { a: 'x.......x.......', t: 'x.....x...x.....', S: 'x' + rest(2).slice(1) }, [chord('bass', '0:16'), chord('guitar', '0:16 | -:16 | 0:16 | -:16')], { choir: 0.4, level: 1.4 }),
    part(8, '0m 0m 8M 7M', siegeDrums, [chord('guitar', siegeRiff), chord('bass', siegeRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 8M 7M 5m 5m 8M 7M', { k: 'x.x...x.x.x...x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [chord('guitar', siegeGallop), chord('bass', siegeGallop), tune('stacc', siegeStrings)], { choir: 0.3 }),
    part(8, siegeChords, siegeChorusDrums, [chord('guitar', siegeGallop), chord('bass', siegeGallop), tune('brass', siegeTheme)], { choir: 0.6, crash: true, fill: true }),
    part(4, '8M 8M 7M 7M', { k: 'x.........x.....', s: '........x.......', t: 'x.......x.......' },
      [chord('guitar', '0:4 -:2 0:2 -:4 0:2 0:2'), chord('bass', '0:4 -:2 0:2 -:4 0:2 0:2')], { choir: 0.8, pad: 0.5 }),
    part(8, '0m 0m 8M 7M', siegeDrums, [chord('guitar', siegeRiff, { level: 0.8 }), chord('bass', siegeRiff), tune('shred', siegeSolo, { up: -12 })], { crash: true, fill: true }),
    part(8, siegeChords, siegeChorusDrums, [chord('guitar', siegeGallop), chord('bass', siegeGallop), tune('brass', siegeTheme), tune('lead', siegeTheme, { level: 0.45 })], { choir: 1, crash: true, fill: true, lift: 1 }),
    part(4, '0m 8M 7M 0m', { k: 'x.x.x.x.x.x.x.x.'.repeat(3) + 'x...............', s: '....x.......x...'.repeat(3) + rest(1), S: rest(3) + 'x...............' },
      [chord('guitar', `${times(siegeGallop, 3)} | 0:4 -:12`), chord('bass', `${times(siegeGallop, 3)} | 0:4 -:12`), tune('brass', '12:8 15:8 | 15:8 20:8 | 19:8 14:4 11:4 | 12:4 -:12')],
      { choir: 0.8, crash: true, lift: 1 }),
  ],
};

// ---- The Cinder Tribunal (the old Cortex Assembly sound, to be replaced) ----

const tideArp = '0:1 7:1 12:1 7:1 14:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 14:1 12:1 7:1 2:1';
const tideTheme = '7:8 12:8 | 14:4 18:8 14:4 | 16:12 19:4 | 18:8 14:8 | 19:6 16:2 12:8 | 18:6 21:2 18:8 | 16:4 12:4 9:8 | 11:8 14:8';
const tideAnswer = '0:2 4:2 9:2 4:2 0:2 4:2 9:4 | 7:2 4:2 -1:2 4:2 7:4 11:4 | 9:2 6:2 2:2 6:2 9:4 14:4 | 11:4 7:4 2:8 | 0:2 4:2 9:2 4:2 0:2 4:2 9:4 | 7:2 4:2 -1:2 4:2 7:4 11:4 | 6:4 9:4 14:8 | 14:4 9:4 6:8';
const tideHeld = '9:16 | 11:16 | 9:16 | 11:16 | 12:16 | 11:16 | 6:16 | 6:16';
const tideChords = '0M 2M 4m 2M 0M 2M 9m 7M';
const tideDrums: Drums = { k: 'x......x..x.....', r: '....x.......x...', z: '..x...x...x...x.' };

export const neuralTide: Score = {
  title: 'Neural Tide', faction: 'teal', tempo: 96, key: 2, meter: 16, swing: 0,
  sections: [
    part(4, '0M 0M 2M 2M', {}, [chord('bell', '0:4 7:4 12:4 7:4', { level: 0.7 })], { pad: 0.9, level: 1.5 }),
    part(8, '0M 2M 4m 2M', tideDrums, [chord('pulse', tideArp), chord('sub', '0:6 0:2 -:4 0:4'), chord('bell', '0:4 -:12', { level: 0.5 })], { pad: 0.5 }),
    part(8, tideChords, tideDrums, [tune('mind', tideTheme), chord('pulse', tideArp), chord('sub', '0:6 0:2 -:4 0:4')], { pad: 0.5, choir: 0.2 }),
    part(8, '9m 4m 2M 7M 9m 4m 2M 2M', { k: 'x......x..x.....', s: '....x.......x...', z: 'x.x.x.x.x.x.x.x.' },
      [tune('piano', tideAnswer), tune('mind', tideHeld, { level: 0.6 }), chord('pulse', tideArp), chord('sub', '0:8 0:8')], { pad: 0.4, fill: true }),
    part(4, '4m 2M 0M 2M', { z: '..x...x...x...x.' }, [tune('mind', '16:16 | 18:16 | 19:16 | 18:16'), chord('pulse', tideArp)], { choir: 1, pad: 0.8, level: 1.2 }),
    part(8, tideChords, { k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', z: '..x...x...x...x.' },
      [tune('mind', tideTheme), tune('strings', tideTheme, { level: 0.5 }), chord('pulse', tideArp), chord('sub', '0:6 0:2 -:4 0:4')], { choir: 0.4, pad: 0.4, crash: true, fill: true }),
    part(4, '0M 2M 0M 0M', {}, [tune('mind', '7:8 12:8 | 14:4 18:12 | 16:16 | -:16'), chord('bell', '0:4 7:4 12:4 7:4', { level: 0.6 })], { pad: 0.9, level: 1.3 }),
  ],
};

const policeAcid = '0:1 0:1 12:1 0:1 -:1 0:1 7:1 0:1 0:1 12:1 0:1 -:1 6:1 7:1 0:1 12:1';
const policePulse = '0:1 12:1 7:1 12:1 0:1 12:1 7:1 19:1 0:1 12:1 7:1 12:1 0:1 12:1 7:1 24:1';
const policeHook = '7:2 -:2 7:2 8:2 7:4 3:4 | 0:6 1:2 0:8 | 8:2 -:2 8:2 10:2 8:4 5:4 | 1:12 -:4 | 12:2 -:2 12:2 13:2 12:4 7:4 | 15:6 13:2 12:8 | 13:6 12:2 8:4 5:4 | 7:8 10:8';
const policeVoice = '12:16 | 13:16 | 17:8 13:8 | 15:8 12:8 | 15:12 20:4 | 17:8 22:8 | 20:8 17:8 | 19:8 23:8';
const policeStab = '-:2 0:1 -:5 -:2 0:1 -:5';
const policeChords = '0m 0m 1M 1M 0m 0m 1M 3M';
const policeDrums: Drums = { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', g: '......x.......x.' };

export const thoughtPolice: Score = {
  title: 'Thought Police', faction: 'teal', tempo: 126, key: -1, meter: 16, swing: 0,
  sections: [
    part(4, '0m 0m 1M 0m', { g: '..x.....x.x.....', e: 'x...............' }, [chord('pulse', policePulse), chord('sub', '0:16')], { pad: 0.5, level: 1.5 }),
    part(8, '0m 0m 1M 0m', { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', g: '..............x.' }, [chord('acid', policeAcid), chord('pulse', policePulse, { level: 0.6 })], { crash: true }),
    part(8, policeChords, { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', g: '..............x.' },
      [tune('lead', policeHook), chord('acid', policeAcid), chord('pulse', policePulse, { level: 0.5 })], { choir: 0.2, fill: true }),
    part(8, '8M 10m 1M 0m 8M 10m 5m 7M', policeDrums, [tune('mind', policeVoice), chord('acid', policeAcid), chord('organ', policeStab, { level: 0.7 })], { pad: 0.4 }),
    part(4, '8M 10m 1M 7M', { g: '..x.....x.x.....' }, [tune('mind', '12:16 | 13:16 | 17:16 | 19:16'), chord('sub', '0:16')], { choir: 1, pad: 0.8, level: 1.2 }),
    part(4, '0m 0m 1M 7M', { k: 'x...x...x...x...', s: swell, R: rest(3) + 'x.x.x.x.xxxxxxxx' }, [chord('acid', policeAcid), chord('pulse', policePulse)], { fill: true }),
    part(8, policeChords, { ...policeDrums, S: 'x' + rest(8).slice(1) },
      [tune('lead', policeHook), tune('brass', policeHook, { level: 0.5 }), chord('acid', policeAcid), chord('organ', policeStab, { level: 0.6 })], { choir: 0.6, crash: true, fill: true }),
    part(4, '0m 1M 0m 0m', { k: 'x...x...x...x...'.repeat(3) + 'x...............', c: '....x.......x...'.repeat(3) + rest(1), h: '..x...x...x...x.'.repeat(3) + rest(1) },
      [tune('lead', '7:2 -:2 7:2 8:2 7:4 3:4 | 8:4 5:4 1:8 | 0:16 | -:16'), chord('acid', `${times(policeAcid, 3)} | 0:2 -:14`)], { crash: true }),
  ],
};

const roomArp = '0:2 7:2 12:2 7:2 14:2 7:2 12:2';
const roomTheme = '7:4 10:2 12:8 | 14:4 12:2 10:8 | 12:4 8:2 15:8 | 14:6 10:8 | 15:4 14:2 12:8 | 17:4 14:2 10:8 | 15:4 12:2 8:8 | 11:6 14:8';
const roomAnswer = '19:2 -:2 15:2 -:2 12:2 15:2 19:2 | 17:2 -:2 14:2 -:2 10:2 14:2 17:2 | 15:2 -:2 12:2 -:2 8:2 12:2 15:2 | 14:4 17:2 22:8 | 24:2 -:2 19:2 -:2 15:2 19:2 24:2 | 22:2 -:2 17:2 -:2 14:2 17:2 22:2 | 20:2 -:2 15:2 -:2 12:2 15:2 20:2 | 19:4 23:2 14:8';
const roomChords = '0m 10M 8M 10M 0m 10M 8M 7M';
const roomDrums: Drums = { k: 'x.......x.....', r: '....x.......x.', z: 'x.x.x.x.x.x.x.' };

export const cleanRoom: Score = {
  title: 'Clean Room', faction: 'teal', tempo: 108, key: 3, meter: 14, swing: 0,
  sections: [
    part(4, '0m 10M 8M 10M', {}, [chord('clean', roomArp)], { pad: 0.5, level: 1.5 }),
    part(8, '0m 10M 8M 10M', roomDrums, [chord('clean', roomArp), chord('sub', '0:8 0:6')], { pad: 0.3 }),
    part(8, roomChords, roomDrums, [tune('piano', roomTheme), chord('clean', roomArp, { level: 0.6 }), chord('sub', '0:8 0:6')], { pad: 0.3 }),
    part(8, roomChords, { ...roomDrums, h: 'x.x.x.x.x.x.x.' }, [tune('lead', roomAnswer, { up: -12 }), chord('clean', roomArp, { level: 0.6 }), chord('sub', '0:8 0:6')], { pad: 0.3, fill: true }),
    part(8, '3M 5m 8M 10M 3M 5m 7M 7M', { k: 'x.............', z: 'x.x.x.x.x.x.x.' },
      [tune('mind', '15:14 | 17:14 | 15:14 | 14:14 | 15:14 | 12:14 | 14:14 | 11:14'), chord('clean', roomArp, { level: 0.5 }), chord('sub', '0:14')], { choir: 0.6, pad: 0.5 }),
    part(8, roomChords, { k: 'x.....x.x.....', r: '....x.......x.', z: 'x.x.x.x.x.x.x.', h: 'x.x.x.x.x.x.x.' },
      [tune('piano', roomTheme, { level: 0.85 }), tune('lead', roomAnswer, { up: -12, level: 0.7 }), chord('clean', roomArp, { level: 0.5 }), chord('sub', '0:8 0:6')], { choir: 0.3, crash: true, fill: true }),
    part(4, '0m 10M 8M 0m', {}, [tune('piano', '7:4 10:2 12:8 | 14:4 12:2 10:8 | 12:4 8:2 15:8 | 7:14'), chord('clean', roomArp)], { pad: 0.6, level: 1.3 }),
  ],
};

// ---- The Null Choir ----

const staticHymn = '12:8 15:8 | 15:8 11:8 | 13:8 9:8 | 12:16 | 15:8 18:8 | 18:8 14:8 | 15:8 20:8 | 19:8 23:8';
const staticTheme = '0:6 3:2 7:8 | 8:6 11:2 15:8 | 13:8 9:4 6:4 | 7:12 3:4 | 10:6 6:2 3:8 | 6:4 11:4 14:8 | 15:6 11:2 8:8 | 7:8 11:4 14:4';
const staticChords = '0m 8m 6m 0m 3m 11m 8m 7M';

export const cathedralOfStatic: Score = {
  title: 'Cathedral of Static', faction: 'violet', tempo: 66, key: -5, meter: 16, swing: 0,
  sections: [
    part(4, '0m 0m 6m 0m', { t: 'x...............' + rest(1) }, [tune('bell', '0:16 | -:16 | 6:16 | -:16'), chord('sub', '0:16')], { drone: 1, choir: 0.4, level: 1.6 }),
    part(8, staticChords, { t: 'x...............' }, [tune('organ', staticHymn), chord('sub', '0:16')], { choir: 0.6, drone: 0.5, pad: 0.4 }),
    part(8, staticChords, { t: 'x.......x.......', k: 'x...............', R: rest(3) + '............xxxx' },
      [tune('brass', staticTheme), tune('organ', staticHymn, { level: 0.45 }), chord('sub', '0:16')], { choir: 0.7, drone: 0.4, fill: true }),
    part(8, staticChords, { t: 'x.......x.......', k: 'x.....x...x.....', s: '........x.......', S: 'x' + rest(4).slice(1) },
      [tune('choir', staticTheme), tune('brass', staticTheme), tune('organ', staticHymn, { level: 0.4 }), chord('sub', '0:16')], { choir: 1, pad: 0.5, crash: true, fill: true, lift: 1 }),
    part(4, '0m 6m 0m 0m', { t: 'x...............' + rest(3) }, [tune('organ', '12:16 | 13:16 | 12:16 | -:16'), tune('bell', '0:16 | 6:16 | 0:16 | -:16')], { drone: 1, level: 1.3, lift: 1 }),
  ],
};

const cradleBox = [
  '12:2 15:2 19:2 15:2 12:2 7:2', '12:2 15:2 20:2 15:2 12:2 8:2', '12:2 17:2 20:2 17:2 12:2 8:2', '13:2 17:2 20:2 17:2 13:2 8:2',
  '12:2 15:2 19:2 15:2 12:2 7:2', '12:2 15:2 20:2 15:2 12:2 8:2', '13:2 18:2 21:2 18:2 13:2 9:2', '11:2 14:2 19:2 14:2 11:2 7:2',
];
const cradleTheme = '7:6 8:2 7:4 | 12:6 10:2 8:4 | 8:4 12:4 17:4 | 17:8 13:4 | 15:6 14:2 15:4 | 15:4 20:4 15:4 | 18:6 13:2 9:4 | 11:6 14:2 19:4';
const cradleChords = '0m 8M 5m 1M 0m 8M 6m 7M';
const brush: Drums = { u: '....x...x...' };

export const cradleHymn: Score = {
  title: 'The Cradle Hymn', faction: 'violet', tempo: 88, key: 2, meter: 12, swing: 0,
  sections: [
    part(4, '0m 8M 5m 1M', {}, [tune('mallet', cradleBox.slice(0, 4).join(' | '))], { pad: 0.3, level: 1.5 }),
    part(8, cradleChords, brush, [tune('piano', cradleTheme), tune('mallet', cradleBox.join(' | '), { level: 0.7 }), chord('sub', '0:12')], { pad: 0.4 }),
    part(8, cradleChords, { ...brush, k: 'x...........' },
      [tune('bell', cradleTheme, { up: -12 }), tune('mallet', cradleBox.join(' | '), { level: 0.6 }), chord('bell', '-:6 12:2 -:4', { level: 0.4 }), chord('sub', '0:12')], { pad: 0.4, choir: 0.3 }),
    part(8, '8M 5m 6m 7M 8M 5m 1M 0m', { ...brush, k: 'x...........' },
      [tune('mind', '12:12 | 8:8 5:4 | 9:8 13:4 | 11:12 | 15:8 12:4 | 17:8 12:4 | 13:6 17:6 | 15:12'), chord('piano', '0:2 7:2 12:2 7:2 0:2 7:2', { level: 0.5 }), chord('bell', '-:6 12:2 -:4', { level: 0.5 }), chord('sub', '0:12')],
      { pad: 0.5 }),
    part(8, '0m 6m 0m 6m 3m 9m 3m 7M', { g: '........x...' },
      [tune('choir', '7:12 | 9:12 | 7:12 | 6:12 | 6:12 | 4:12 | 3:12 | 2:12'), chord('bell', '0:4 7:4 12:4', { level: 0.6 }), chord('sub', '0:12')], { pad: 0.5, level: 1.2 }),
    part(8, cradleChords, { ...brush, k: 'x...........' },
      [tune('piano', cradleTheme), tune('mind', cradleTheme, { level: 0.35 }), tune('mallet', cradleBox.join(' | '), { level: 0.6 }), chord('sub', '0:12')], { choir: 0.4, pad: 0.4 }),
    part(4, '0m 8M 6m 0m', {}, [tune('mallet', '12:2 15:2 19:2 15:2 12:2 7:2 | 12:2 15:2 20:2 15:2 12:4 | 13:4 18:4 21:4 | 12:12')], { pad: 0.6, level: 1.3 }),
  ],
};

const pulseFig = '0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 12:1 19:1';
const pulseAcid = '0:2 0:1 12:1 -:2 0:1 7:1 -:2 0:1 0:1 6:2 7:2';
const pulseHook = '-:2 7:2 3:2 0:6 -:4 | -:2 7:2 8:2 7:6 -:4 | -:2 9:2 6:2 1:6 -:4 | 0:6 3:2 5:8 | -:2 12:2 15:2 19:6 -:4 | -:2 19:2 20:2 19:6 -:4 | -:2 21:2 18:2 13:6 -:4 | 14:6 11:2 7:8';
const pulseChords = '0m 0m 6m 5m 0m 0m 6m 7M';
const pulseDrums: Drums = { e: 'x.....x...x.....', s: '....x.......x...', h: 'x.xxx.x.x.xxx.x.' };

export const blackPulse: Score = {
  title: 'Black Pulse Protocol', faction: 'violet', tempo: 116, key: -1, meter: 16, swing: 0,
  sections: [
    part(4, '0m 0m 6m 5m', { g: '....x.....x...x.', e: 'x.........x.....' }, [chord('pulse', pulseFig), chord('sub', '0:16')], { pad: 0.5, level: 1.5 }),
    part(8, '0m 0m 6m 5m', pulseDrums, [chord('acid', pulseAcid), chord('pulse', pulseFig, { level: 0.6 })], { crash: true }),
    part(8, pulseChords, pulseDrums, [tune('lead', pulseHook), chord('acid', pulseAcid), chord('pulse', pulseFig, { level: 0.5 })], { fill: true }),
    part(8, '8m 8m 1m 11m 8m 8m 1m 7M', { e: 'x.....x...x.....', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', t: 'x...............' },
      [tune('choir', '15:16 | 11:16 | 13:16 | 14:16 | 15:16 | 20:16 | 16:16 | 14:16'), chord('acid', pulseAcid), chord('pulse', pulseFig, { level: 0.6 }), chord('bell', '-:4 12:2 -:10', { level: 0.5 })], { pad: 0.4 }),
    part(4, '8m 1m 6m 7M', { g: '..x.....x..x....' }, [tune('choir', '15:16 | 13:16 | 13:16 | 14:16'), chord('sub', '0:16')], { choir: 1, pad: 0.8, level: 1.2 }),
    part(4, '0m 0m 6m 7M', { k: 'x...x...x...x...', s: swell }, [chord('acid', pulseAcid), chord('pulse', pulseFig)], { fill: true }),
    part(8, pulseChords, { e: 'x.....x...x.....', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', t: 'x...............' },
      [tune('lead', pulseHook), tune('choir', '7:16 | 3:16 | 9:16 | 8:16 | 7:16 | 7:16 | 6:16 | 11:16'), chord('acid', pulseAcid), chord('pulse', pulseFig, { level: 0.5 })], { crash: true, fill: true }),
    part(4, '0m 6m 5m 0m', { e: 'x.....x...x.....'.repeat(3) + 'x...............', s: '....x.......x...'.repeat(3) + rest(1), h: 'x.xxx.x.x.xxx.x.'.repeat(3) + rest(1) },
      [tune('lead', '-:2 7:2 3:2 0:6 -:4 | -:2 9:2 6:2 1:6 -:4 | 0:6 3:2 5:8 | 0:4 -:12'), chord('acid', `${times(pulseAcid, 3)} | 0:2 -:14`)]),
  ],
};

export const OPUS_SAMPLES: { folder: string; score: Score }[] = [
  { folder: 'Bastion Charter', score: ironOath }, { folder: 'Bastion Charter', score: dawnRampart }, { folder: 'Bastion Charter', score: siegeEngines },
  { folder: 'Cortex Assembly', score: neuralTide }, { folder: 'Cortex Assembly', score: thoughtPolice }, { folder: 'Cortex Assembly', score: cleanRoom },
  { folder: 'Null Choir', score: cathedralOfStatic }, { folder: 'Null Choir', score: cradleHymn }, { folder: 'Null Choir', score: blackPulse },
];
