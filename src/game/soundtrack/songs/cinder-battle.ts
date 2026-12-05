/**
 * The Cinder Tribunal, battle songs: evil industrial metal at full burn. Thrash and gallops, groove-metal stomps, an
 * industrial dance floor, blast beats, a metal waltz, twin guitar harmonies and a war anthem to close.
 */
import { chord, part, rest, times, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import type { Drums } from '../score.ts';
import { killSwitch } from './cinder-samples.ts';

const metal = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'teal' as const, tempo, key, meter, swing });
/** The root on every eighth note, or every sixteenth. */
const eights = (n = 8) => Array.from({ length: n }, () => '0:2').join(' ');
const chugs = (n = 16) => Array.from({ length: n }, () => '0:1').join(' ');
const gallop = '0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1';
const thrash: Drums = { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };
const skank: Drums = { k: 'x...x...x...x...', s: '..x...x...x...x.', d: 'x...x...x...x...' };

// ---- Scorched Earth Doctrine: leave nothing standing ----

const scorchGallop = '0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 1:2 0:1 0:1';
const scorchB = '0:1 0:1 12:1 0:1 0:1 11:1 0:1 0:1 10:1 0:1 0:1 6:1 5:2 1:2';
const scorchBreak = '0:1 0:1 -:2 0:1 0:1 -:2 0:1 -:3 1:4';
const scorchHook = '12:2 12:2 15:2 19:2 24:8 | 22:2 19:2 15:4 12:8 | 13:2 13:2 17:2 20:2 25:8 | 24:2 20:2 17:4 13:8 | 18:2 18:2 22:2 25:2 30:8 | 29:2 25:2 22:4 18:8 | 19:4 23:4 26:8 | 31:12 -:4';
const scorchSolo = '12:1 15:1 19:1 24:1 19:1 15:1 12:1 15:1 19:1 24:1 27:1 24:1 19:4 | 13:1 17:1 20:1 25:1 20:1 17:1 13:1 17:1 20:1 25:1 29:1 25:1 20:4 | 31:2 27:2 24:2 19:2 22:2 19:2 15:4 | 14:2 19:2 23:2 26:2 23:2 19:2 14:4'
  + ' | 24:1 22:1 19:1 22:1 24:1 22:1 19:1 22:1 24:1 27:1 31:1 27:1 24:4 | 25:1 24:1 20:1 24:1 25:1 24:1 20:1 24:1 25:1 29:1 32:1 29:1 25:4 | 30:4 25:4 22:4 18:4 | 19:4 23:4 26:8';
const scorchWar = '0:16 | 3:16 | 1:16 | 5:16 | 6:16 | 10:16 | 7:16 | 11:16';

export const scorchedEarth: Piece = {
  ...metal('Scorched Earth Doctrine', 150, -2),
  sections: [
    part(4, '0m 0m 1M 0m', { t: 'x.......x.......', R: rest(2) + 'x.x.x.x.x.x.x.x.' + 'xxxxxxxxxxxxxxxx' }, [chord('guitar', '0:16 | 0:16 | 0:16 | 0:8 1:8'), chord('sub', '0:16')], { drone: 0.5, level: 1.3 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { ...thrash, S: 'x' + rest(8).slice(1) }, [chord('guitar', scorchGallop), chord('bass', scorchGallop)], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 0m 0m', { ...skank, a: '..............x.' }, [chord('guitar', scorchB), chord('bass', scorchB)], { fill: true }),
    part(8, '0m 0m 1M 1M 6M 6M 7M 7M', { ...thrash, S: 'x' + rest(4).slice(1) }, [tune('brass', scorchWar), chord('guitar', scorchGallop), chord('bass', scorchGallop)], { fill: true }),
    part(8, '0m 0m 1M 1M 6M 6M 7M 7M', { ...thrash, d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', scorchHook), chord('guitar', eights()), chord('bass', eights())], { pad: 0.3, crash: true, fill: true }),
    part(8, '0m 1M 0m 7M 0m 1M 6M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', scorchSolo, { up: -12 }), chord('guitar', scorchGallop), chord('bass', scorchGallop)], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { k: 'x.x.....x.......', s: '........x.......', t: 'x.......x.......', S: 'x' + rest(4).slice(1) },
      [chord('guitar', scorchBreak), chord('bass', scorchBreak), tune('organ', '15:16 | 12:16 | 19:16 | 15:16 | 13:16 | 17:16 | 14:16 | 19:16', { up: -12, level: 0.6 })], { drone: 0.5, fill: true }),
    part(8, '0m 0m 1M 1M 6M 6M 7M 7M', { ...thrash, d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(8).slice(1) },
      [tune('shred', scorchHook), tune('brass', scorchHook, { up: -12, level: 0.5 }), chord('guitar', scorchGallop), chord('bass', scorchGallop)], { pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 0m', { ...thrash, k: 'x.x.x.x.x.x.x.x.'.repeat(2) + rest(2), s: '....x.......x...'.repeat(2) + rest(2), R: rest(3) + 'xxxxxxxxxxxxxxxx' },
      [chord('guitar', `${times(scorchGallop, 2)} | 0:16 | 0:8 1:8`), chord('bass', `${times(scorchGallop, 2)} | 0:4 -:12 | -:16`), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

// ---- Meat Grinder: chromatic teeth, turning slowly, then fast ----

const grindA = '0:1 0:1 0:1 1:1 0:1 0:1 0:1 2:1 0:1 0:1 0:1 3:1 0:1 0:1 6:2';
const grindB = '0:2 -:1 0:1 -:2 0:2 -:1 0:1 -:2 1:2 -1:2';
const grindStomp = '0:1 -:1 0:1 -:1 0:1 -:3 0:1 -:1 0:1 -:1 0:1 -:3';
const grindRing = '0:2 0:1 0:1 0:4 0:2 0:1 0:1 0:4';
const grindVerse = '7:4 3:4 0:8 | 3:4 7:4 12:8 | 15:4 12:4 7:8 | 8:2 7:2 3:4 0:8 | 8:4 5:4 1:8 | 5:4 8:4 13:8 | 12:4 15:4 19:8 | 18:2 19:2 15:4 12:8';
const grindHook = '12:4 15:2 12:2 19:8 | 18:2 19:2 15:4 12:8 | 17:4 20:2 17:2 24:8 | 23:2 24:2 20:4 17:8 | 20:4 17:2 13:2 25:8 | 24:2 25:2 20:4 17:8 | 19:4 23:4 26:8 | 31:4 26:4 23:8';
const grindSolo = '12:1 13:1 15:1 13:1 12:1 13:1 15:1 19:1 18:1 19:1 22:1 19:1 15:4 | 24:2 22:2 19:2 15:2 19:8 | 17:1 18:1 20:1 18:1 17:1 18:1 20:1 24:1 23:1 24:1 27:1 24:1 20:4 | 29:2 27:2 24:2 20:2 24:8'
  + ' | 27:2 24:2 22:2 19:2 15:2 19:2 24:4 | 31:4 30:2 27:2 24:8 | 26:4 22:4 19:8 | 22:2 19:2 14:12';
const grind: Drums = { k: 'xxx.xxx.xxx.xx..', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

export const meatGrinder: Piece = {
  ...metal('Meat Grinder', 136, -4),
  sections: [
    part(4, '0m 0m 0m 0m', { g: 'o.o.o.o.o.o.o.o.', a: 'x.......x.......', k: rest(2) + 'xxx.xxx.xxx.xx..'.repeat(2) }, [chord('guitar', `-:16 | -:16 | ${grindA} | ${grindA}`), chord('sub', '0:16')], { drone: 0.4, level: 1.3 }),
    part(8, '0m 0m 0m 0m 5m 5m 0m 0m', grind, [chord('guitar', grindA), chord('bass', grindA)], { crash: true, fill: true }),
    part(8, '0m 0m 1M 0m 0m 0m 6M 7M', { k: 'x.....x.x.......', s: '....x.......x...', b: 'x...x...x...x...', a: '......x.......x.' }, [chord('guitar', grindB), chord('bass', grindB)], { fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 0m 0m', { k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, [tune('lead', grindVerse), chord('guitar', grindB), chord('bass', grindB)], { drone: 0.3, fill: true }),
    part(8, '0m 0m 5m 5m 1M 1M 7M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x...x...x...x...' }, [tune('shred', grindHook), chord('guitar', grindRing), chord('bass', eights())], { pad: 0.3, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 6m 6m 7m 7m', { k: 'x.x.x...x.x.x...', s: '........x.......', a: 'x.......x.......' },
      [chord('guitar', grindStomp), chord('bass', grindStomp), tune('organ', '15:16 | 12:16 | 7:16 | 3:16 | 6:16 | 9:16 | 10:16 | 14:16', { level: 0.7 })], { drone: 0.5, fill: true }),
    part(8, '0m 0m 5m 5m 0m 0m 7m 7m', { k: 'xxx.xxx.xxx.xx..', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', grindSolo), chord('guitar', grindA), chord('bass', grindA)], { crash: true, fill: true }),
    part(8, '0m 0m 5m 5m 1M 1M 7M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: '..............x.' },
      [tune('shred', grindHook), tune('lead', grindHook, { up: -12, level: 0.45 }), chord('guitar', grindRing), chord('bass', eights())], { pad: 0.4, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 0m 0m', { k: 'xxx.xxx.xxx.xx..'.repeat(2) + rest(2), s: '....x.......x...'.repeat(2) + rest(2), g: 'o.o.o.o.o.o.o.o.', a: 'x.......x.......' },
      [chord('guitar', `${times(grindA, 2)} | -:16 | -:16`), chord('bass', `${times(grindA, 2)} | -:16 | -:16`), chord('sub', '0:16')], { drone: 0.4 }),
  ],
};

// ---- Furnace Heart: a dance floor made of hot iron ----

const furnaceRiff = '0:1 0:1 -:2 0:1 0:1 -:2 0:1 0:1 -:2 1:1 1:1 -:2';
const furnaceAcid = '0:1 12:1 0:1 0:1 10:1 0:1 12:1 0:1 0:1 13:1 0:1 0:1 7:1 0:1 6:1 0:1';
const furnaceVerse = '0:2 0:2 3:2 0:2 7:8 | -:8 12:2 10:2 7:4 | 0:2 0:2 3:2 0:2 8:2 7:6 | -:8 3:2 2:2 0:4 | 8:2 8:2 12:2 8:2 15:8 | -:8 20:2 19:2 15:4 | 10:2 10:2 14:2 10:2 17:8 | 19:4 14:4 11:8';
const furnaceHook = '12:2 15:2 19:4 15:4 12:4 | 15:4 19:4 22:8 | 20:4 24:4 27:8 | 26:4 23:4 19:8 | 24:2 22:2 19:4 15:4 12:4 | 22:4 19:4 15:8 | 17:4 22:4 26:8 | 23:6 19:2 14:8';
const floor: Drums = { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' };

export const furnaceHeart: Piece = {
  ...metal('Furnace Heart', 128, 1),
  sections: [
    part(4, '0m 0m 3M 7M', floor, [chord('acid', furnaceAcid), chord('sub', '0:16')], { level: 1.3 }),
    part(8, '0m 0m 3M 3M 8M 8M 10M 7M', { ...floor, a: '..............x.' }, [chord('acid', furnaceAcid, { level: 0.7 }), chord('guitar', furnaceRiff), chord('bass', eights())], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 8M 8M 10M 7M', { ...floor, g: '.......x.......x' },
      [tune('lead', furnaceVerse), chord('acid', furnaceAcid, { level: 0.5 }), chord('guitar', furnaceRiff, { level: 0.7 }), chord('bass', eights())], { fill: true }),
    part(8, '0m 3M 8M 7M 0m 3M 10M 7M', { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', furnaceHook), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights()), chord('acid', furnaceAcid, { level: 0.4 })], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { k: rest(2) + 'x...x...x...x...'.repeat(2) + 'xxxxxxxxxxxxxxxx'.repeat(4), s: rest(4) + '....x.......x...'.repeat(4), g: 'x.xx..x.x..xx.x.' },
      [chord('guitar', `-:16 | -:16 | ${times(chugs(), 6)}`), chord('bass', `-:16 | -:16 | ${times(chugs(), 6)}`), chord('acid', furnaceAcid)], { drone: 0.4 }),
    part(8, '0m 0m 0m 0m 8M 8M 10M 7M', { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', furnaceVerse, { level: 0.8 }), chord('guitar', chugs()), chord('bass', chugs()), chord('acid', furnaceAcid, { level: 0.4 })], { fill: true }),
    part(8, '0m 3M 8M 7M 0m 3M 10M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', c: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', furnaceHook), tune('lead', furnaceHook, { up: -12, level: 0.45 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights()), chord('acid', furnaceAcid, { level: 0.4 })], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 3M 7M', floor, [chord('guitar', `${times(furnaceRiff, 2)} | -:16 | -:16`), chord('acid', furnaceAcid), chord('sub', '0:16')]),
  ],
};

// ---- Flamethrower: short fuse, no mercy ----

const flameA = '0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 5:2 6:2 0:1 0:1 1:2';
const flameB = '0:2 1:2 0:2 6:2 0:2 1:2 0:2 7:2';
const flameBreak = '0:2 -:2 0:2 -:2 0:1 0:1 0:1 -:1 1:4';
const flameHook = '12:4 12:2 15:2 19:8 | 20:4 20:2 17:2 13:8 | 15:4 15:2 19:2 24:8 | 25:4 22:4 18:8 | 24:4 24:2 27:2 31:8 | 29:4 25:4 20:8 | 26:4 23:4 19:8 | 19:16';
const flameSolo = '24:1 23:1 24:1 27:1 24:1 23:1 24:1 31:1 24:1 23:1 24:1 27:1 24:4 | 27:2 24:2 19:2 15:2 19:8 | 25:1 24:1 25:1 29:1 25:1 24:1 25:1 32:1 25:1 24:1 25:1 29:1 25:4 | 29:2 25:2 20:2 17:2 20:8'
  + ' | 30:2 25:2 22:2 18:2 22:2 25:2 30:4 | 34:4 30:4 25:8 | 31:2 26:2 23:2 19:2 23:2 26:2 31:4 | 35:12 -:4';
const dbeat: Drums = { k: 'x.....x.x.......', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' };

export const flamethrower: Piece = {
  ...metal('Flamethrower', 172, -3),
  sections: [
    part(4, '0m 0m 1M 0m', {}, [chord('guitar', flameA)], { level: 1.5 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { ...dbeat, h: 'x...x...x...x...' }, [chord('guitar', flameA), chord('bass', flameA)], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 0m 0m', skank, [chord('guitar', flameB), chord('bass', flameB)], { fill: true }),
    part(8, '0m 1M 0m 6M 0m 1M 7M 7M', { ...dbeat, S: 'x' + rest(4).slice(1) }, [tune('shred', flameHook), chord('guitar', chugs()), chord('bass', eights())], { pad: 0.3, crash: true, fill: true }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { ...dbeat, a: '......x.......x.' }, [chord('guitar', flameA), chord('bass', flameA), chord('acid', flameA, { level: 0.5 })], { fill: true }),
    part(8, '0m 0m 1M 1M 6M 6M 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', flameSolo, { up: -12 }), chord('guitar', flameA), chord('bass', flameA)], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 6M 6M 7M 7M', { k: 'x.......x.......', s: '........x.......', t: 'x...............' },
      [chord('guitar', flameBreak), chord('bass', flameBreak), tune('organ', '15:16 | 12:16 | 19:16 | 15:16 | 18:16 | 13:16 | 14:16 | 19:16', { up: -12, level: 0.6 })], { drone: 0.5, fill: true }),
    part(8, '0m 1M 0m 6M 0m 1M 7M 7M', { ...dbeat, k: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', flameHook), tune('lead', flameHook, { up: -12, level: 0.45 }), chord('guitar', chugs()), chord('bass', eights())], { pad: 0.4, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 1M 0m', { k: 'x.....x.x.......'.repeat(2) + rest(2), s: '....x.......x...'.repeat(2) + rest(2), d: 'x.x.x.x.x.x.x.x.'.repeat(2) + rest(2) },
      [chord('guitar', `${times(flameA, 3)} | 0:16`), chord('bass', `${times(flameA, 2)} | -:16 | -:16`)], { crash: true }),
  ],
};

// ---- Iron Verdict: the hammer falls on every downbeat ----

const verdictRiff = '0:3 0:1 0:2 -:2 0:1 0:1 0:2 1:2 -1:2';
const verdictBreak = '0:1 -:3 0:1 -:3 0:1 0:1 -:2 1:4';
const verdictTheme = '0:8 3:4 7:4 | 12:12 7:4 | 11:8 15:4 18:4 | 15:12 11:4 | 12:8 15:4 19:4 | 24:12 19:4 | 23:8 19:4 14:4 | 19:16';
const verdictHook = '19:6 15:2 12:8 | 18:6 22:2 25:8 | 23:6 18:2 15:8 | 19:6 23:2 26:8 | 24:6 27:2 31:8 | 30:6 25:2 22:8 | 25:6 20:2 17:8 | 19:16';
const hammer: Drums = { t: 'x.......x.......', a: 'x...............', k: 'x..x..x...x.....', s: '....x.......x...' };

export const ironVerdict: Piece = {
  ...metal('Iron Verdict', 120, -6),
  sections: [
    part(4, '0m 0m 11M 7M', { t: 'x.......x.......', a: 'x...............' }, [tune('brass', '0:16 | 0:16 | -1:16 | -1:16', { level: 0.8 }), chord('sub', '0:16')], { drone: 0.6, level: 1.4 }),
    part(8, '0m 0m 0m 11M 0m 0m 6M 7M', { ...hammer, h: 'x.x.x.x.x.x.x.x.' }, [chord('guitar', verdictRiff), chord('bass', verdictRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 11M 11M 0m 0m 7M 7M', { ...hammer, d: 'x...x...x...x...' }, [tune('brass', verdictTheme), chord('guitar', verdictRiff, { level: 0.8 }), chord('bass', verdictRiff)], { pad: 0.3, fill: true }),
    part(8, '0m 6M 11M 7M 0m 6M 1M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', t: 'x...............', S: 'x' + rest(8).slice(1) },
      [tune('shred', verdictHook), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { t: 'x.......x.......', b: 'x...x...x...x...', a: 'x.......x.......' },
      [chord('guitar', verdictBreak), chord('bass', verdictBreak), tune('organ', '12:16 | 15:16 | 19:16 | 15:16 | 17:16 | 13:16 | 14:16 | 19:16', { level: 0.8 })], { drone: 0.5, fill: true }),
    part(8, '0m 0m 11M 11M 0m 0m 7M 7M', { ...hammer, k: 'x.xx..x...x.x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('brass', verdictTheme), tune('shred', verdictTheme, { level: 0.6 }), chord('guitar', verdictRiff), chord('bass', verdictRiff)], { pad: 0.4, crash: true, fill: true, lift: 1 }),
    part(8, '0m 6M 11M 7M 0m 6M 1M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', t: 'x...............', S: 'x' + rest(4).slice(1) },
      [tune('shred', verdictHook), tune('brass', verdictHook, { up: -12, level: 0.5 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 11M 7M', { t: 'x.......x.......', a: 'x...............', k: 'x..x..x...x.....'.repeat(2) + rest(2) },
      [tune('brass', '0:16 | 0:16 | -1:16 | -1:16', { level: 0.8 }), chord('guitar', `${times(verdictRiff, 2)} | 0:16 | -:16`), chord('sub', '0:16')], { drone: 0.6 }),
  ],
};

// ---- Shrapnel Waltz: three to the bar, and every third step a blast ----

const waltzChug = '0:1 0:1 0:1 0:1 6:4 5:4';
const waltzBreak = '0:1 0:1 -:2 0:1 0:1 -:2 1:4';
const waltzTheme = '12:4 15:4 19:4 | 24:8 22:2 19:2 | 17:4 20:4 24:4 | 29:8 27:2 24:2 | 25:4 20:4 17:4 | 13:8 15:2 17:2 | 19:4 23:4 26:4 | 31:8 30:2 26:2'
  + ' | 27:4 24:4 19:4 | 15:8 19:2 22:2 | 24:4 20:4 17:4 | 12:8 15:2 17:2 | 20:4 25:4 29:4 | 32:8 29:2 25:2 | 26:4 23:4 19:4 | 23:12';
const waltzSpin = '19:4 15:4 12:4 | 13:4 17:4 20:4 | 24:4 19:4 15:4 | 14:4 19:4 23:4';
const waltz: Drums = { k: 'x.x.........', s: '....x...x...', h: 'x.x.x.x.x.x.' };

export const shrapnelWaltz: Piece = {
  ...metal('Shrapnel Waltz', 168, 4, 12),
  sections: [
    part(8, '0m 0m 5m 7M', {}, [chord('organ', '0:4 7:4 12:4', { level: 0.8 }), chord('bass', '0:12')], { drone: 0.5, level: 1.4 }),
    part(16, '0m 0m 5m 5m 1M 1M 7M 7M', waltz, [chord('guitar', waltzChug), chord('bass', waltzChug), chord('organ', '-:4 7:4 12:4', { level: 0.5 })], { crash: true, fill: true }),
    part(16, '0m 0m 5m 5m 1M 1M 7M 7M', { ...waltz, d: 'x...x...x...' },
      [tune('shred', waltzTheme, { up: -12 }), chord('guitar', '0:4 0:4 0:4'), chord('bass', '0:4 0:4 0:4'), chord('organ', '-:4 7:4 12:4', { level: 0.4 })], { crash: true, fill: true }),
    part(16, '0m 1M 0m 7M', { k: 'x.x.x.x.x.x.', s: '....x...x...', d: 'x.x.x.x.x.x.' }, [tune('lead', waltzSpin, { up: -12 }), chord('guitar', chugs(12)), chord('bass', eights(6))], { fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { k: 'x...........', s: '........x...', a: 'x...........' },
      [chord('guitar', waltzBreak), chord('bass', waltzBreak), tune('organ', '15:12 | 12:12 | 19:12 | 15:12 | 13:12 | 17:12 | 14:12 | 19:12', { up: -12, level: 0.8 })], { drone: 0.5, fill: true }),
    part(16, '0m 0m 5m 5m 1M 1M 7M 7M', { ...waltz, k: 'x.x.x.x.x.x.', d: 'x.x.x.x.x.x.', S: 'x' + rest(4, 12).slice(1) },
      [tune('shred', waltzTheme, { up: -12 }), tune('lead', waltzTheme, { up: -24, level: 0.45 }), chord('guitar', waltzChug), chord('bass', waltzChug)], { pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, '0m 0m 5m 7M', { k: 'x.x.........'.repeat(4) + rest(4, 12) },
      [chord('organ', '0:4 7:4 12:4', { level: 0.8 }), chord('guitar', '0:12 | 0:12 | 0:12 | 0:12 | -:12 | -:12 | -:12 | -:12'), chord('bass', '0:12')], { drone: 0.5 }),
  ],
};

// ---- Smelt the Weak: tremolo guitars and blast beats under a cold organ ----

const weakRiff = '0:1 0:1 1:1 0:1 0:1 6:1 0:1 0:1 5:1 0:1 0:1 1:1 0:1 0:1 6:2';
const weakLong = '15:16 | 19:8 15:8 | 17:16 | 13:8 10:8 | 15:16 | 20:8 24:8 | 25:16 | 20:8 17:8';
const weakOpening = '15:16 | 12:16 | 13:16 | 15:16';
const weakHook = '24:6 19:2 15:8 | 18:6 22:2 25:8 | 20:6 17:2 13:8 | 14:6 19:2 23:8 | 27:6 24:2 19:8 | 22:6 25:2 30:8 | 29:6 25:2 20:8 | 23:16';
const weakSolo = '12:1 15:1 19:1 15:1 12:1 15:1 19:1 15:1 12:1 15:1 19:1 22:1 24:4 | 27:2 24:2 22:2 19:2 15:8 | 19:1 22:1 24:1 22:1 19:1 22:1 24:1 22:1 19:1 22:1 24:1 27:1 31:4 | 30:2 27:2 24:2 22:2 19:8'
  + ' | 18:1 22:1 25:1 22:1 18:1 22:1 25:1 22:1 18:1 22:1 25:1 30:1 34:4 | 30:4 25:4 22:8 | 19:1 23:1 26:1 23:1 19:1 23:1 26:1 23:1 19:1 23:1 26:1 31:1 35:4 | 31:12 -:4';
const blast: Drums = { k: 'x.x.x.x.x.x.x.x.', s: '.x.x.x.x.x.x.x.x', d: 'x...x...x...x...' };

export const smeltTheWeak: Piece = {
  ...metal('Smelt the Weak', 146, 2),
  sections: [
    part(4, '0m 0m 1M 0m', {}, [tune('organ', weakOpening, { up: -12 }), chord('sub', '0:16')], { drone: 0.6, level: 1.5 }),
    part(8, '0m 0m 10m 10m 8M 8M 1M 1M', blast, [tune('lead', weakLong, { level: 0.8 }), chord('guitar', chugs()), chord('bass', eights())], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 6M 6M 7M 7M', skank, [chord('guitar', weakRiff), chord('bass', weakRiff)], { fill: true }),
    part(8, '0m 6M 1M 7M 0m 6M 1M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', weakHook, { up: -12 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 10m 10m 8M 8M 1M 1M', { ...blast, a: '..............x.' }, [tune('organ', weakLong, { up: -12 }), chord('guitar', chugs()), chord('bass', eights())], { fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { k: 'x.......x.......', s: '........x.......', a: 'x...............' },
      [chord('guitar', '0:8 0:8'), chord('bass', '0:8 0:8'), tune('organ', '12:16 | 15:16 | 13:16 | 17:16 | 19:16 | 15:16 | 18:16 | 19:16', { up: -12 })], { drone: 0.5, fill: true }),
    part(8, '0m 0m 0m 0m 6M 6M 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '..x...x...x...x.', d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', weakSolo, { up: -12 }), chord('guitar', weakRiff), chord('bass', weakRiff)], { crash: true, fill: true }),
    part(8, '0m 6M 1M 7M 0m 6M 1M 7M', { ...blast, S: 'x' + rest(4).slice(1) },
      [tune('shred', weakHook, { up: -12 }), tune('organ', weakHook, { up: -24, level: 0.5 }), chord('guitar', chugs()), chord('bass', eights())], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 0m', { k: 'x.x.x.x.x.x.x.x.'.repeat(2) + rest(2), s: '.x.x.x.x.x.x.x.x'.repeat(2) + rest(2) },
      [chord('guitar', `${times(chugs(), 2)} | -:16 | -:16`), tune('organ', weakOpening, { up: -12 }), chord('sub', '0:16')], { drone: 0.6 }),
  ],
};

// ---- Wrecking Crew: a swaggering, swinging demolition ----

const wreckRiff = '0:2 0:1 0:1 -:2 0:2 1:2 0:1 0:1 -:2 6:2';
const wreckB = '0:1 0:1 0:1 -:1 12:2 0:1 0:1 0:1 -:1 10:2 7:2 6:2';
const wreckBreak = '0:1 -:3 0:1 -:3 0:1 -:1 0:1 -:1 1:4';
const wreckHook = '12:2 15:2 12:2 19:2 15:8 | 19:2 22:2 24:4 19:8 | 22:2 19:2 22:2 27:2 22:8 | 27:4 26:2 22:2 19:8 | 17:2 20:2 24:4 20:8 | 29:4 27:2 24:2 20:8 | 26:4 23:4 19:8 | 23:2 26:2 31:12';
const wreckSolo = '12:1 15:1 17:1 18:1 19:2 15:2 12:4 7:4 | 19:1 22:1 24:1 22:1 19:2 15:2 19:8 | 15:1 19:1 22:1 19:1 15:2 10:2 15:8 | 22:1 26:1 27:1 26:1 22:2 19:2 22:8'
  + ' | 20:1 24:1 29:1 24:1 20:2 17:2 20:8 | 24:2 29:2 32:4 29:8 | 26:2 23:2 19:4 23:8 | 31:4 30:2 26:2 23:8';
const stomp: Drums = { k: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', b: 'x...x...x...x...' };

export const wreckingCrew: Piece = {
  ...metal('Wrecking Crew', 132, 3, 16, 0.15),
  sections: [
    part(4, '0m 0m 0m 0m', { b: 'x...x...x...x...', c: '........x.......' }, [chord('guitar', `-:16 | ${times(wreckRiff, 3)}`), chord('sub', '0:16')], { level: 1.4 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', stomp, [chord('guitar', wreckRiff), chord('bass', wreckRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 3M 3M 0m 0m 5m 7M', { ...stomp, a: '......x.......x.' }, [chord('guitar', wreckB), chord('bass', wreckB), chord('acid', wreckB, { level: 0.4 })], { fill: true }),
    part(8, '0m 0m 3M 3M 5m 5m 7M 7M', { k: 'x.x...x.x.x...x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', b: 'x...x...x...x...' },
      [tune('shred', wreckHook, { up: -12 }), chord('guitar', '0:4 0:2 0:2 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 0m 0m', { b: 'x...x...x...x...', c: '....x.......x...', k: 'x.......x.......' },
      [chord('guitar', wreckBreak), chord('bass', wreckBreak), tune('organ', '15:16 | 19:16 | 12:16 | 15:16 | 13:16 | 17:16 | 19:16 | 15:16', { up: -12, level: 0.8 })], { drone: 0.4, fill: true }),
    part(8, '0m 0m 3M 3M 5m 5m 7M 7M', { ...stomp, k: 'x.x...x.x.x.....', d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', wreckSolo, { up: -12 }), chord('guitar', wreckRiff), chord('bass', wreckRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 3M 3M 5m 5m 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', b: 'x...x...x...x...', S: 'x' + rest(4).slice(1) },
      [tune('shred', wreckHook, { up: -12 }), tune('lead', wreckHook, { up: -24, level: 0.45 }), chord('guitar', '0:4 0:2 0:2 0:4 0:4'), chord('bass', eights())], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 0m 0m', { b: 'x...x...x...x...', c: '........x.......', k: 'x.....x...x.....'.repeat(3) + rest(1), s: '....x.......x...'.repeat(3) + rest(1) },
      [chord('guitar', `${times(wreckRiff, 3)} | -:16`), chord('bass', `${times(wreckRiff, 3)} | -:16`), chord('sub', '0:16')]),
  ],
};

// ---- Black Smoke Rising: seven beats to the bar, three then two then two ----

const smokeRiff = '0:1 0:1 0:1 -:1 6:2 0:1 0:1 -:2 0:1 0:1 1:2';
const smokeB = '0:1 0:1 12:1 0:1 0:1 11:1 0:1 0:1 10:1 0:1 6:2 5:2';
const smokeVerse = '7:6 3:2 0:6 | 3:4 7:4 12:6 | 13:6 8:2 5:6 | 8:4 5:4 1:6 | 12:6 15:2 19:6 | 15:4 12:4 7:6 | 6:6 10:2 13:6 | 18:4 13:4 10:6';
const smokeHook = '12:4 15:2 19:8 | 18:4 22:2 25:8 | 24:6 19:2 15:6 | 18:4 15:4 11:6 | 12:2 15:2 19:4 24:6 | 25:6 22:2 18:6 | 20:4 17:4 12:6 | 14:6 19:8';
const smokeSolo = '12:1 15:1 19:1 24:1 19:1 15:1 12:1 15:1 19:1 24:1 27:4 | 25:1 22:1 18:1 22:1 25:1 30:1 25:1 22:1 18:1 22:1 25:4 | 31:2 27:2 24:2 19:2 24:6 | 30:2 27:2 23:2 18:2 23:6'
  + ' | 24:1 26:1 27:1 26:1 24:1 22:1 19:1 22:1 24:1 27:1 31:4 | 30:1 29:1 25:1 22:1 30:1 29:1 25:1 22:1 18:6 | 17:2 20:2 24:2 29:2 24:6 | 26:4 23:4 19:6';
const seven: Drums = { k: 'x.x...x.x.x...', s: '......x...x...', h: 'x.x.x.x.x.x.x.' };

export const blackSmokeRising: Piece = {
  ...metal('Black Smoke Rising', 124, -1, 14),
  sections: [
    part(4, '0m 0m 6M 7M', { m: 'x.x...x...x...', g: '.........x...x' }, [chord('guitar', '0:14 | 0:14 | 0:14 | 0:7 -1:7'), chord('sub', '0:14')], { drone: 0.5, level: 1.3 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { ...seven, a: '.............x' }, [chord('guitar', smokeRiff), chord('bass', smokeRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 6M', { ...seven, k: 'x.....x...x...' }, [tune('lead', smokeVerse), chord('guitar', '0:1 0:1 -:4 0:1 0:1 -:2 0:1 -:3'), chord('bass', '0:6 0:4 0:4')], { fill: true }),
    part(8, '0m 6M 0m 11M 0m 6M 5m 7M', { k: 'x.x.x.x.x.x.x.', s: '......x...x...', d: 'x.....x...x...' }, [tune('shred', smokeHook), chord('guitar', '0:6 0:4 0:4'), chord('bass', eights(7))], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 11M 11M', { ...seven, g: '...x......x...' }, [chord('guitar', smokeB), chord('bass', smokeB), chord('pulse', smokeB, { level: 0.4 })], { fill: true }),
    part(8, '0m 6M 0m 11M 0m 6M 5m 7M', { k: 'x.x.x.x.x.x.x.', s: '......x...x...', d: 'x.x.x.x.x.x.x.' }, [tune('shred', smokeSolo, { up: -12 }), chord('guitar', smokeRiff), chord('bass', smokeRiff)], { crash: true, fill: true }),
    part(8, '0m 6M 0m 11M 0m 6M 5m 7M', { k: 'xxxxxxxxxxxxxx', s: '......x...x...', d: 'x.x.x.x.x.x.x.', S: 'x' + rest(4, 14).slice(1) },
      [tune('shred', smokeHook), tune('lead', smokeHook, { up: -12, level: 0.45 }), chord('guitar', '0:6 0:4 0:4'), chord('bass', eights(7))], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 6M 7M', { ...seven, k: 'x.x...x.x.x...'.repeat(2) + rest(2, 14), s: '......x...x...'.repeat(2) + rest(2, 14), m: rest(3, 14) + 'x.x...x...x...' },
      [chord('guitar', `${times(smokeRiff, 2)} | 0:14 | 0:7 -1:7`), chord('bass', `${times(smokeRiff, 2)} | 0:6 -:8 | -:14`), chord('sub', '0:14')], { drone: 0.5 }),
  ],
};

// ---- Incinerator: machine riffs, synth and guitar locked together ----

const incRiff = '0:1 -:1 0:1 0:1 12:1 -:1 0:1 0:1 -:1 0:1 10:1 -:1 0:1 13:1 12:1 0:1';
const incArp = '0:1 7:1 12:1 19:1 12:1 7:1 0:1 7:1 13:1 7:1 0:1 7:1 12:1 19:1 24:1 19:1';
const incVerse = '7:4 3:4 0:8 | -:4 12:4 7:8 | 8:4 5:4 1:8 | -:4 13:4 8:8 | 12:4 15:4 19:8 | -:4 24:4 19:8 | 18:4 13:4 10:8 | 14:4 11:4 7:8';
const incHook = '12:2 12:2 15:2 19:2 24:8 | 22:2 24:2 19:4 15:8 | 20:2 20:2 24:2 27:2 32:8 | 27:4 24:4 20:8 | 22:2 22:2 25:2 29:2 22:8 | 25:4 29:4 25:8 | 23:2 26:2 31:4 26:8 | 23:16';
const incSolo = '24:1 19:1 15:1 12:1 24:1 19:1 15:1 12:1 27:1 24:1 19:1 15:1 19:4 | 24:2 27:2 31:4 27:8 | 31:1 27:1 24:1 19:1 31:1 27:1 24:1 19:1 30:1 27:1 24:1 19:1 24:4 | 25:2 29:2 32:4 29:8'
  + ' | 27:2 24:2 22:2 19:2 15:8 | 12:2 15:2 19:2 22:2 24:8 | 27:4 24:4 20:8 | 26:4 23:4 19:8';
const cyber: Drums = { e: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', g: '..............x.' };

export const incinerator: Piece = {
  ...metal('Incinerator', 140, -5),
  sections: [
    part(4, '0m 0m 1M 0m', { e: 'x.........x.....', g: 'o.o.o.o.o.o.o.o.' }, [chord('pulse', incArp), chord('sub', '0:16')], { drone: 0.4, level: 1.3 }),
    part(8, '0m 0m 0m 1M 0m 0m 8M 7M', cyber, [chord('guitar', incRiff), chord('synth', incRiff), chord('pulse', incArp, { level: 0.4 })], { crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { ...cyber, e: 'x.........x.....' },
      [tune('lead', incVerse), chord('pulse', incArp, { level: 0.5 }), chord('guitar', '0:1 -:7 0:1 0:1 -:6'), chord('synth', '0:4 -:4 0:2 0:2 -:4')], { fill: true }),
    part(8, '0m 0m 8M 8M 10m 10m 7M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('lead', incHook), tune('shred', incHook, { level: 0.6 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('synth', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m', { g: 'x.xxx.x.xx.xx.x.', e: 'x.......x.......', m: rest(6) + 'x.x.x.x.x.x.x.x.' + 'xxxxxxxxxxxxxxxx' },
      [chord('acid', '0:1 0:1 12:1 0:1 13:1 0:1 12:1 0:1 0:1 10:1 0:1 7:1 0:1 6:1 0:1 12:1'), chord('sub', '0:16')], { drone: 0.5 }),
    part(8, '0m 0m 0m 1M 0m 0m 8M 7M', { ...cyber, e: 'x.x...x.x.x.....' }, [tune('shred', incSolo), chord('guitar', incRiff), chord('synth', incRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 8M 8M 10m 10m 7M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', g: '..............x.' },
      [tune('lead', incHook), tune('shred', incHook, { up: -12, level: 0.6 }), chord('guitar', incRiff), chord('synth', incRiff)], { pad: 0.5, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 1M 0m', { ...cyber, s: '....x.......x...'.repeat(2) + rest(2) },
      [chord('guitar', `${times(incRiff, 2)} | -:16 | -:16`), chord('synth', `${times(incRiff, 2)} | -:16 | -:16`), chord('pulse', incArp), chord('sub', '0:16')], { drone: 0.4 }),
  ],
};

// ---- No Quarter Given: speed, and a chorus to shout over the guns ----

const quarterA = '0:1 0:1 12:1 0:1 0:1 11:1 0:1 0:1 10:1 0:1 0:1 7:1 6:1 5:1 1:2';
const quarterB = '0:2 0:1 0:1 1:2 1:1 1:1 6:2 6:1 6:1 5:2 1:2';
const quarterBreak = '0:1 0:1 -:2 0:1 0:1 -:2 0:2 -:2 1:2 0:2';
const quarterHook = '12:4 15:4 19:8 | 20:6 17:2 24:8 | 25:6 20:2 17:8 | 19:4 23:4 26:8 | 27:4 24:4 19:8 | 17:4 20:4 24:8 | 27:6 24:2 20:8 | 19:16';
const quarterHarmony = '7:4 12:4 15:8 | 17:6 12:2 20:8 | 20:6 17:2 13:8 | 14:4 19:4 23:8 | 24:4 19:4 15:8 | 12:4 17:4 20:8 | 24:6 20:2 15:8 | 14:16';
const quarterTradeA = '12:1 15:1 19:1 15:1 12:1 15:1 19:1 24:1 19:1 15:1 12:1 15:1 19:4 | 24:2 22:2 19:2 15:2 12:8 | 17:1 20:1 24:1 20:1 17:1 20:1 24:1 29:1 24:1 20:1 17:1 20:1 24:4 | 29:2 27:2 24:2 20:2 17:8 | -:16 | -:16 | -:16 | -:16';
const quarterTradeB = '-:16 | -:16 | -:16 | -:16 | 13:2 17:2 20:2 25:2 20:8 | 25:2 20:2 17:2 13:2 17:8 | 19:2 23:2 26:2 31:2 26:8 | 23:16';
const quarterWar = '0:16 | 3:16 | 1:16 | 5:16 | 7:16 | 3:16 | 6:16 | 7:16';

export const noQuarterGiven: Piece = {
  ...metal('No Quarter Given', 154, 5),
  sections: [
    part(4, '0m 0m 1M 0m', { m: 'x.x.x.x.x.x.x.x.', R: rest(3) + 'xxxxxxxxxxxxxxxx' }, [chord('guitar', '0:16 | 0:16 | 0:16 | 0:8 1:8'), chord('sub', '0:16')], { drone: 0.4, level: 1.3 }),
    part(8, '0m 0m 0m 0m 1M 1M 0m 0m', { ...thrash, S: 'x' + rest(8).slice(1) }, [chord('guitar', quarterA), chord('bass', quarterA)], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 0m 0m 7M 7M', skank, [chord('guitar', quarterB), chord('bass', quarterB)], { fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { ...thrash, a: '......x.......x.' }, [tune('brass', quarterWar), chord('guitar', quarterA), chord('bass', quarterA)], { fill: true }),
    part(8, '0m 5m 1M 7M 0m 5m 8M 7M', { ...thrash, d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', quarterHook, { up: -12 }), tune('lead', quarterHarmony, { up: -12, level: 0.6 }), chord('guitar', eights()), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 5m 5m 1M 1M 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', quarterTradeA, { up: -12 }), tune('lead', quarterTradeB, { up: -12 }), chord('guitar', gallop), chord('bass', eights())], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 6M 7M', { k: 'x.x.....x.......', s: '........x.......', t: 'x.......x.......' },
      [chord('guitar', quarterBreak), chord('bass', quarterBreak), tune('organ', '15:16 | 12:16 | 19:16 | 15:16 | 13:16 | 17:16 | 18:16 | 19:16', { up: -12, level: 0.6 })], { drone: 0.5, fill: true }),
    part(8, '0m 5m 1M 7M 0m 5m 8M 7M', { ...thrash, k: 'xxxxxxxxxxxxxxxx', d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', quarterHook, { up: -12 }), tune('lead', quarterHarmony, { up: -12, level: 0.6 }), tune('brass', quarterHook, { up: -12, level: 0.4 }), chord('guitar', eights()), chord('bass', eights())], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 0m', { ...thrash, k: 'x.x.x.x.x.x.x.x.'.repeat(2) + rest(2), s: '....x.......x...'.repeat(2) + rest(2), m: rest(2) + 'x.x.x.x.x.x.x.x.'.repeat(2), R: rest(3) + 'xxxxxxxxxxxxxxxx' },
      [chord('guitar', `${times(quarterA, 2)} | 0:16 | 0:8 1:8`), chord('bass', `${times(quarterA, 2)} | 0:4 -:12 | -:16`), chord('sub', '0:16')], { drone: 0.4 }),
  ],
};

// ---- Ember Storm: twin guitars in harmony, sparks in a gale ----

const emberTwin = '12:2 15:2 19:2 15:2 24:2 19:2 15:2 12:2 | 19:2 15:2 12:2 15:2 19:8 | 20:2 15:2 12:2 15:2 24:2 20:2 15:2 12:2 | 20:2 24:2 27:4 24:8 | 22:2 17:2 14:2 17:2 26:2 22:2 17:2 14:2 | 22:2 26:2 29:4 26:8 | 23:2 19:2 14:2 19:2 26:2 23:2 19:2 14:2 | 23:4 19:4 14:8';
const emberThird = '7:2 12:2 15:2 12:2 19:2 15:2 12:2 7:2 | 15:2 12:2 7:2 12:2 15:8 | 15:2 12:2 8:2 12:2 20:2 15:2 12:2 8:2 | 15:2 20:2 24:4 20:8 | 17:2 14:2 10:2 14:2 22:2 17:2 14:2 10:2 | 17:2 22:2 26:4 22:8 | 19:2 14:2 11:2 14:2 23:2 19:2 14:2 11:2 | 19:4 14:4 11:8';
const emberRiff = '0:1 0:1 0:1 0:1 12:1 0:1 0:1 10:1 0:1 0:1 0:1 0:1 7:1 0:1 5:1 0:1';
const emberHook = '24:6 22:2 19:8 | 22:6 26:2 29:8 | 27:6 24:2 20:8 | 23:6 19:2 26:8 | 27:6 24:2 19:8 | 17:6 22:2 26:8 | 24:6 20:2 15:8 | 19:16';
const emberArp = '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2';

export const emberStorm: Piece = {
  ...metal('Ember Storm', 138, 0),
  sections: [
    part(4, '0m 8M 10M 7M', {}, [chord('clean', emberArp), chord('sub', '0:16')], { drone: 0.5, level: 1.5 }),
    part(8, '0m 0m 8M 8M 10M 10M 7M 7M', { ...thrash, S: 'x' + rest(8).slice(1) },
      [tune('shred', emberTwin), tune('lead', emberThird, { level: 0.6 }), chord('guitar', gallop), chord('bass', eights())], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 8M 8M 10M 7M', skank, [chord('guitar', emberRiff), chord('bass', emberRiff)], { fill: true }),
    part(8, '0m 10M 8M 7M 0m 10M 8M 7M', { ...thrash, d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', emberHook), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 8M 10M 7M', { k: 'x.......x.......', r: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [chord('clean', emberArp), tune('lead', '19:16 | 20:16 | 22:16 | 23:16 | 24:8 19:8 | 24:8 20:8 | 26:8 22:8 | 23:8 19:8', { level: 0.7 }), chord('sub', '0:16')], { drone: 0.4 }),
    part(8, '0m 0m 8M 8M 10M 10M 7M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', emberTwin), tune('lead', emberThird, { level: 0.6 }), chord('guitar', emberRiff), chord('bass', emberRiff)], { crash: true, fill: true }),
    part(8, '0m 10M 8M 7M 0m 10M 8M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', emberHook), tune('lead', emberHook, { up: -12, level: 0.45 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 10M 7M', { k: 'x.x.x.x.x.x.x.x.'.repeat(2) + rest(2), s: '....x.......x...'.repeat(2) + rest(2) },
      [chord('clean', emberArp), chord('guitar', '0:4 0:4 0:4 0:4 | 0:4 0:4 0:4 0:4 | 0:16 | -:16'), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

// ---- Crucible: five beats to the bar, slow and crushing, poured from the ladle ----

const crucRiff = '0:2 0:1 0:1 0:2 -:2 0:1 0:1 1:2 0:2 -:2 6:4';
const crucBreak = '0:1 -:3 0:1 -:3 0:1 -:3 0:1 -:3 1:4';
const crucHook = '12:4 15:4 19:12 | 18:4 22:4 25:12 | 25:6 24:2 20:12 | 23:4 19:4 14:12 | 24:4 27:4 31:12 | 30:6 29:2 25:12 | 29:4 25:4 20:12 | 23:20';
const crucTheme = '0:12 3:8 | 7:12 3:8 | 8:12 12:8 | 15:12 12:8 | 13:12 8:8 | 5:12 8:8 | 7:12 11:8 | 14:20';
const five: Drums = { k: 'x.x...x...x.x...x...', s: '....x.......x.......', h: 'x.x.x.x.x.x.x.x.x.x.', a: '................x...' };

export const crucible: Piece = {
  ...metal('Crucible', 108, -3, 20),
  sections: [
    part(4, '0m 0m 1M 7M', { t: 'x.........x.........', a: 'x...................' }, [tune('brass', '0:20 | 0:20 | 1:20 | -1:20', { level: 0.8 }), chord('sub', '0:20')], { drone: 0.6, level: 1.4 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { ...five, S: 'x' + rest(8, 20).slice(1) }, [chord('guitar', crucRiff), chord('bass', crucRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 8M 8M 1M 1M 7M 7M', { ...five, d: 'x...x...x...x...x...' }, [tune('brass', crucTheme), chord('guitar', '0:8 0:4 0:8'), chord('bass', '0:8 0:4 0:8')], { pad: 0.4, fill: true }),
    part(8, '0m 6M 1M 7M 0m 6M 1M 7M', { k: 'x.x.x.x.x.x.x.x.x.x.', s: '....x.......x.......', d: 'x.x.x.x.x.x.x.x.x.x.' }, [tune('shred', crucHook, { up: -12 }), chord('guitar', crucRiff), chord('bass', crucRiff)], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { a: 'x...x...x...x...x...', t: 'x...................', s: '..........x.........' },
      [chord('guitar', crucBreak), chord('bass', crucBreak), tune('organ', '15:20 | 12:20 | 19:20 | 15:20 | 13:20 | 17:20 | 14:20 | 19:20', { level: 0.8 })], { drone: 0.5, fill: true }),
    part(8, '0m 0m 8M 8M 1M 1M 7M 7M', { ...five, k: 'x.x.x.x.x.x.x.x.x.x.', S: 'x' + rest(4, 20).slice(1) },
      [tune('brass', crucTheme), tune('shred', crucTheme, { level: 0.6 }), chord('guitar', crucRiff), chord('bass', crucRiff)], { choir: 0.4, crash: true, fill: true, lift: 1 }),
    part(8, '0m 6M 1M 7M 0m 6M 1M 7M', { k: 'xxxxxxxxxxxxxxxxxxxx', s: '....x.......x.......', d: 'x.x.x.x.x.x.x.x.x.x.', S: 'x' + rest(4, 20).slice(1) },
      [tune('shred', crucHook, { up: -12 }), tune('lead', crucHook, { up: -24, level: 0.45 }), chord('guitar', '0:8 0:4 0:8'), chord('bass', '0:8 0:4 0:8')], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 7M', { t: 'x.........x.........', a: 'x...................', k: 'x.x...x...x.x...x...'.repeat(2) + rest(2, 20) },
      [tune('brass', '0:20 | 0:20 | 1:20 | -1:20', { level: 0.8 }), chord('guitar', `${times(crucRiff, 2)} | 0:20 | -:20`), chord('sub', '0:20')], { drone: 0.6 }),
  ],
};

// ---- Burn Order: the Tribunal's war anthem ----

const burnA = '0:1 0:1 0:1 0:1 -:2 0:1 0:1 0:1 0:1 -:2 1:2 0:2';
const burnB = '0:2 0:1 0:1 5:2 5:1 5:1 6:2 6:1 6:1 1:2 0:2';
const burnBreak = '0:2 -:2 0:1 0:1 -:2 0:2 -:2 1:4';
const burnHook = '12:2 15:2 19:4 24:8 | 24:4 20:4 15:8 | 22:4 19:4 15:8 | 17:4 22:4 26:8 | 27:2 24:2 19:4 24:8 | 27:4 24:4 20:8 | 25:4 29:4 32:8 | 31:6 30:2 26:8';
const burnCalls = '12:4 15:4 12:8 | -:16 | 19:4 15:4 12:8 | -:16 | 24:4 19:4 15:8 | -:16 | 18:4 13:4 10:8 | 14:4 11:4 7:8';
const burnSolo = '12:1 15:1 19:1 24:1 19:1 15:1 12:1 15:1 19:1 24:1 27:1 24:1 19:4 | 20:1 24:1 27:1 32:1 27:1 24:1 20:1 24:1 27:1 32:1 27:1 24:1 20:4 | 22:2 19:2 15:2 19:2 22:8 | 26:2 22:2 17:2 22:2 26:8'
  + ' | 24:1 27:1 31:1 27:1 24:1 27:1 31:1 27:1 24:1 22:1 19:1 22:1 24:4 | 27:2 32:2 27:2 24:2 20:8 | 25:2 29:2 32:2 29:2 25:8 | 31:4 26:4 23:8';

export const burnOrder: Piece = {
  ...metal('Burn Order', 144, 4),
  sections: [
    part(4, '0m 0m 1M 7M', { S: 'x...............', R: rest(3) + 'x.x.x.x.xxxxxxxx' }, [chord('guitar', '0:16'), chord('sub', '0:16')], { drone: 0.5, level: 1.3 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', thrash, [chord('guitar', burnA), chord('bass', burnA)], { crash: true, fill: true }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { ...thrash, a: '......x.......x.' }, [tune('brass', burnCalls), chord('guitar', burnA), chord('bass', burnA)], { fill: true }),
    part(8, '0m 8M 3M 10M 0m 8M 1M 7M', { ...thrash, d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', burnHook, { up: -12 }), chord('guitar', eights()), chord('bass', eights())], { pad: 0.4, choir: 0.3, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 0m 0m 7M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x...x...x...x...' }, [chord('guitar', burnB), chord('bass', burnB)], { fill: true }),
    part(8, '0m 8M 3M 10M 0m 8M 1M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' }, [tune('shred', burnSolo, { up: -12 }), chord('guitar', gallop), chord('bass', eights())], { crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 6M 7M', { k: 'x.......x.......', s: '........x.......', t: 'x.......x.......', S: 'x' + rest(4).slice(1) },
      [chord('guitar', burnBreak), chord('bass', burnBreak), tune('organ', '15:16 | 12:16 | 19:16 | 15:16 | 13:16 | 17:16 | 18:16 | 19:16', { up: -12, level: 0.6 })], { drone: 0.5, fill: true }),
    part(8, '0m 8M 3M 10M 0m 8M 1M 7M', { ...thrash, k: 'xxxxxxxxxxxxxxxx', d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', burnHook, { up: -12 }), tune('brass', burnHook, { up: -12, level: 0.5 }), chord('guitar', eights()), chord('bass', eights())], { pad: 0.5, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 7M', { ...thrash, k: 'x.x.x.x.x.x.x.x.'.repeat(2) + rest(2), s: '....x.......x...'.repeat(2) + rest(2), R: rest(3) + 'x.x.x.x.xxxxxxxx' },
      [chord('guitar', `${times(burnA, 2)} | 0:16 | 0:16`), chord('bass', `${times(burnA, 2)} | 0:4 -:12 | -:16`), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

export const CINDER_BATTLE: Piece[] = [
  killSwitch, scorchedEarth, meatGrinder, furnaceHeart, flamethrower, ironVerdict, shrapnelWaltz, smeltTheWeak,
  wreckingCrew, blackSmokeRising, incinerator, noQuarterGiven, emberStorm, crucible, burnOrder,
];
