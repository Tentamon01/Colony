/**
 * The Cinder Tribunal, songs for the base: evil at rest. Slow furnaces, chained grooves, organ sermons and a burned
 * music box; down-tuned guitars that chug and ring, anvils for bells, and harmony that leans on the flat second and the
 * tritone.
 */
import { chord, part, rest, swell, times, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import type { Drums } from '../score.ts';
import { blackSmelter, teethOfTheMachine } from './cinder-samples.ts';

const metal = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'teal' as const, tempo, key, meter, swing });
/** The root on every eighth note, or every sixteenth. */
const eights = (n = 8) => Array.from({ length: n }, () => '0:2').join(' ');
const chugs = (n = 16) => Array.from({ length: n }, () => '0:1').join(' ');

// ---- Slag Heap: doom, slow as cooling iron ----

const slagRing = '0:6 0:2 1:8';
const slagChug = '0:1 0:1 0:1 0:1 -:4 0:1 0:1 0:1 0:1 6:4';
const slagCrawl = '0:4 -1:4 -2:4 -3:4';
const slagVerse = '7:12 8:2 7:2 | 3:8 2:2 0:6 | 8:8 12:8 | 15:12 12:4 | 13:8 12:2 8:6 | 5:12 6:2 5:2 | 7:8 3:8 | 0:16';
const slagHook = '12:6 15:2 19:8 | 18:8 22:8 | 20:6 17:2 13:8 | 15:12 12:4 | 24:6 22:2 19:8 | 25:8 22:4 18:4 | 17:8 20:8 | 19:8 23:8';
const slagOrgan = '12:16 | 15:16 | 15:16 | 18:16 | 19:16 | 15:16 | 14:16 | 11:16';

export const slagHeap: Piece = {
  ...metal('Slag Heap', 66, -6),
  sections: [
    part(4, '0m 0m 1M 0m', { a: 'x...............', t: 'x...............' }, [chord('guitar', '0:16 | 0:16 | 0:16 | 0:8 -1:8'), chord('sub', '0:16')], { drone: 0.6, level: 1.3 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { k: 'x.........x.....', s: '........x.......', h: 'x...x...x...x...', a: '....x.......x...' }, [chord('guitar', slagRing), chord('bass', slagRing)], { crash: true, fill: true }),
    part(8, '0m 0m 8M 8M 1M 1M 0m 0m', { k: 'x...x.....x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.x.', a: '...............x' },
      [tune('shred', slagVerse), chord('guitar', slagChug), chord('bass', slagChug)], { drone: 0.3, fill: true }),
    part(8, '0m 0m 0m 0m 6M 6M 7M 7M', { k: 'x...x...x...x...', s: '........x.......', d: 'x.x.x.x.x.x.x.x.' },
      [chord('guitar', slagCrawl), chord('bass', slagCrawl), tune('organ', '15:16 | 15:16 | 12:16 | 12:16 | 13:16 | 13:16 | 14:16 | 14:16', { up: -12, level: 0.7 })], { fill: true }),
    part(8, '0m 6M 1M 0m 0m 6M 5m 7M', { k: 'x.x.....x.x.....', s: '....x.......x...', d: 'x...x...x...x...', a: '..............x.' },
      [tune('shred', slagHook), chord('guitar', '0:4 0:4 0:4 0:2 0:2'), chord('bass', '0:4 0:4 0:4 0:2 0:2')], { choir: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 11M 11M 0m 0m 7M 7M', { a: 'x.......x.......', t: 'x...............' }, [tune('organ', slagOrgan, { up: -12 }), chord('sub', '0:16')], { drone: 0.6 }),
    part(8, '0m 6M 1M 0m 0m 6M 5m 7M', { k: 'x.x.x...x.x.x...', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: '..............x.' },
      [tune('shred', slagHook), tune('lead', slagHook, { up: -12, level: 0.45 }), chord('guitar', slagRing), chord('bass', '0:4 0:4 0:4 0:2 0:2')], { choir: 0.6, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 1M 0m', { k: 'x.........x.....'.repeat(3) + rest(1), s: '........x.......'.repeat(3) + rest(1), a: 'x...............' },
      [chord('guitar', `${times(slagRing, 3)} | 0:16`), chord('bass', `${times(slagRing, 3)} | 0:8 -:8`), chord('sub', '0:16')], { drone: 0.6, crash: true }),
  ],
};

// ---- Night Shift: a swung industrial groove for the hours nobody sees ----

const nightAcid = '0:1 0:1 12:1 0:1 -:1 0:1 10:1 0:1 0:1 12:1 0:1 13:1 -:1 0:1 7:1 0:1';
const nightStab = '-:2 0:2 -:2 0:1 0:1 -:2 0:2 -:2 1:2';
const nightChug = '0:1 0:1 0:1 -:1 0:1 0:1 0:1 -:1 0:1 0:1 0:1 -:1 6:2 5:2';
const nightVerse = '7:3 7:1 3:2 0:2 3:4 7:4 | 8:2 7:2 3:4 0:8 | 10:3 10:1 14:4 17:4 14:4 | 15:2 14:2 10:12 | 12:3 12:1 15:4 20:4 15:4 | 19:2 20:2 15:4 12:8 | 14:3 14:1 11:4 7:8 | 8:2 7:2 11:2 14:10';
const nightHook = '12:4 15:4 19:8 | 20:6 19:2 15:8 | 17:4 14:4 10:8 | 11:4 14:4 19:8 | 24:4 22:2 19:2 15:8 | 15:4 20:4 24:8 | 25:6 20:2 17:8 | 19:8 23:8';
const nightDance: Drums = { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', a: '..............x.' };

export const nightShift: Piece = {
  ...metal('Night Shift', 100, -3, 16, 0.2),
  sections: [
    part(4, '0m 0m 10M 7M', { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' }, [chord('acid', nightAcid), chord('sub', '0:16')], { level: 1.3 }),
    part(8, '0m 0m 10M 10M 8M 8M 7M 7M', nightDance, [chord('acid', nightAcid, { level: 0.7 }), chord('guitar', nightStab), chord('bass', eights())], { crash: true }),
    part(8, '0m 0m 10M 10M 8M 8M 7M 7M', { ...nightDance, g: '.......x.......x' },
      [tune('lead', nightVerse), chord('acid', nightAcid, { level: 0.5 }), chord('guitar', nightStab, { level: 0.7 }), chord('bass', eights())], { fill: true }),
    part(8, '0m 8M 10M 7M 0m 8M 1M 7M', { k: 'x.x.x...x.x.x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', nightHook), chord('guitar', nightChug), chord('bass', nightChug), chord('acid', nightAcid, { level: 0.4 })], { pad: 0.3, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { k: 'x.........x.....', s: '........x.......', g: '..x..x....x..x..' },
      [chord('guitar', '0:1 0:1 -:6 1:1 1:1 -:6'), chord('bass', '0:1 0:1 -:6 1:1 1:1 -:6'), tune('organ', '15:16 | 12:16 | 13:16 | 13:16 | 15:16 | 19:16 | 18:16 | 19:16', { up: -12, level: 0.7 })], { drone: 0.4, fill: true }),
    part(8, '0m 8M 10M 7M 0m 8M 1M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', nightHook), tune('lead', nightHook, { up: -12, level: 0.45 }), chord('guitar', nightChug), chord('bass', nightChug), chord('acid', nightAcid, { level: 0.4 })], { pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 10M 7M', { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' }, [chord('guitar', `${times(nightStab, 2)} | -:16 | -:16`), chord('acid', nightAcid), chord('sub', '0:16')]),
  ],
};

// ---- Conveyor: the line starts and never stops; one machine joins at a time ----

const convSeq = '0:1 7:1 12:1 7:1 0:1 7:1 13:1 7:1 0:1 7:1 12:1 7:1 0:1 10:1 7:1 6:1';
const convAcid = '0:2 0:1 0:1 12:2 0:2 0:1 0:1 10:2 0:2 1:2';
const convRiff = '0:1 -:1 0:1 0:1 -:1 0:1 0:1 -:1 0:1 -:1 0:1 0:1 -:1 0:1 1:1 0:1';
const convTheme = '0:4 3:4 7:4 12:4 | 15:4 12:4 7:8 | 13:4 8:4 5:8 | 8:4 13:4 17:8 | 19:4 15:4 12:8 | 15:4 19:4 24:8 | 24:4 20:4 15:8 | 23:4 19:4 14:8';
const belt: Drums = { k: 'x...x...x...x...', a: '..x.......x.....', g: 'o.o.o.o.o.o.o.o.' };

export const conveyor: Piece = {
  ...metal('Conveyor', 108, 2),
  sections: [
    part(4, '0m 0m 0m 0m', { g: 'o.o.o.o.o.o.o.o.' }, [chord('pulse', convSeq), chord('sub', '0:16')], { level: 1.4 }),
    part(8, '0m 0m 1M 1M 0m 0m 8M 7M', belt, [chord('pulse', convSeq, { level: 0.8 }), chord('acid', convAcid)], { drone: 0.3 }),
    part(8, '0m 0m 1M 1M 0m 0m 8M 7M', { ...belt, s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [chord('pulse', convSeq, { level: 0.6 }), chord('acid', convAcid, { level: 0.7 }), chord('guitar', convRiff), chord('bass', convRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 8M 7M', { ...belt, s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', convTheme), chord('pulse', convSeq, { level: 0.5 }), chord('guitar', convRiff), chord('bass', convRiff)], { fill: true }),
    part(8, '0m 1M 0m 8M', { g: 'x.x.x.x.x.x.x.x.', a: 'x.......x.......', m: rest(6) + 'x...x...x...x...' + 'x.x.x.x.xxxxxxxx' },
      [chord('pulse', convSeq), tune('organ', '15:16 | 13:16 | 12:16 | 15:16', { up: -12, level: 0.7 }), chord('sub', '0:16')], { drone: 0.5 }),
    part(8, '0m 0m 1M 1M 0m 0m 8M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: '..x.......x.....' },
      [tune('shred', convTheme), tune('lead', convTheme, { level: 0.45 }), chord('guitar', convRiff), chord('bass', convRiff), chord('acid', convAcid, { level: 0.5 })], { pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 0m 0m', { k: 'x...x...x...x...'.repeat(2) + rest(2), g: 'o.o.o.o.o.o.o.o.' }, [chord('guitar', `${times(convRiff, 2)} | -:16 | -:16`), chord('pulse', convSeq), chord('sub', '0:16')]),
  ],
};

// ---- Smokestack Hymn: a black hymn in six, sung by organ pipes and furnace stacks ----

const stackHymn = '7:6 3:4 0:2 | 8:6 12:6 | 12:4 8:2 5:6 | 11:6 7:6 | 15:6 12:4 15:2 | 20:6 15:6 | 17:4 13:2 8:6 | 14:6 11:6';
const stackOpening = '7:6 3:4 0:2 | 8:6 12:6 | 12:4 8:2 5:6 | 11:6 7:6';
const stackGallop = '0:2 0:1 0:1 0:2 0:2 0:1 0:1 1:2';
const stackVerse = '7:4 8:2 7:6 | 3:6 0:6 | 3:4 5:2 3:6 | 0:6 -4:6 | 0:4 1:2 0:6 | 5:6 8:6 | 7:4 11:2 14:6 | 11:6 7:6';
const stackSolo = '12:2 15:2 19:2 22:2 19:4 | 24:6 19:6 | 20:2 24:2 27:2 24:2 20:4 | 15:6 12:6 | 17:2 20:2 24:2 20:2 17:4 | 24:6 29:6 | 26:2 23:2 19:2 23:2 26:4 | 31:6 30:2 26:4';
const six: Drums = { k: 'x.....x.x...', s: '......x.....', h: 'x.x.x.x.x.x.' };

export const smokestackHymn: Piece = {
  ...metal('Smokestack Hymn', 96, -4, 12),
  sections: [
    part(4, '0m 8M 5m 7M', { a: 'x...........' }, [tune('organ', stackOpening), chord('sub', '0:12')], { drone: 0.5, level: 1.3 }),
    part(8, '0m 8M 5m 7M 0m 8M 1M 7M', six, [tune('organ', stackHymn), chord('guitar', '0:6 0:6'), chord('bass', '0:6 0:6')], { crash: true, fill: true }),
    part(8, '0m 0m 8M 8M 5m 5m 7M 7M', { ...six, a: '...........x' }, [tune('lead', stackVerse), chord('guitar', stackGallop), chord('bass', stackGallop)], { drone: 0.3, fill: true }),
    part(8, '0m 8M 5m 7M 0m 8M 1M 7M', { k: 'x.x...x.x...', s: '......x.....', d: 'x.....x.....' },
      [tune('organ', stackHymn), tune('lead', stackHymn, { up: -12, level: 0.5 }), chord('guitar', '0:6 0:4 0:2'), chord('bass', '0:6 0:4 0:2')], { choir: 0.5, crash: true, fill: true }),
    part(8, '0m 0m 8M 8M 5m 5m 7M 7M', { k: 'x.x.x.x.x.x.', s: '......x.....', h: 'x.x.x.x.x.x.' }, [tune('shred', stackSolo), chord('guitar', stackGallop), chord('bass', stackGallop)], { fill: true }),
    part(8, '0m 8M 5m 7M', { a: 'x.....x.....', g: '...x.......x' },
      [chord('clean', '0:2 7:2 12:2 7:2 13:2 7:2'), tune('organ', '12:12 | 15:12 | 12:12 | 14:12', { up: -12, level: 0.6 }), chord('sub', '0:12')], { drone: 0.6 }),
    part(8, '0m 8M 5m 7M 0m 8M 1M 7M', { k: 'x.x.x.x.x.x.', s: '......x.....', d: 'x.....x.....', S: 'x' + rest(4, 12).slice(1) },
      [tune('organ', stackHymn), tune('shred', stackHymn, { level: 0.6 }), chord('guitar', '0:6 0:4 0:2'), chord('bass', '0:6 0:4 0:2')], { choir: 0.8, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 5m 7M', { k: 'x.....x.x...'.repeat(2) + rest(2, 12), s: '......x.....'.repeat(2) + rest(2, 12), a: 'x...........' },
      [tune('organ', stackOpening), chord('guitar', '0:6 0:6 | 0:6 0:6 | 0:12 | -:12'), chord('sub', '0:12')], { drone: 0.5 }),
  ],
};

// ---- Ash Ledger: a quiet tally of what was burned, and the fury it was burned with ----

const ashArp = '0:2 7:2 12:2 7:2 13:2 7:2 12:2 10:2';
const ashVerse = '12:4 15:4 14:2 12:6 | 7:6 8:2 7:8 | 13:4 18:4 17:2 13:6 | 10:6 11:2 10:8 | 12:4 17:4 15:2 12:6 | 8:6 10:2 8:8 | 11:4 14:4 19:8 | 19:6 18:2 14:8';
const ashHook = '19:6 15:2 12:8 | 20:6 17:2 13:8 | 18:6 22:2 25:8 | 23:12 -:4 | 24:6 22:2 19:8 | 25:6 24:2 20:8 | 24:4 20:4 17:8 | 19:16';
const ashRing = '0:6 0:2 0:4 0:4';

export const ashLedger: Piece = {
  ...metal('Ash Ledger', 84, 1),
  sections: [
    part(4, '0m 0m 6M 7M', {}, [chord('clean', ashArp), chord('sub', '0:16')], { drone: 0.5, level: 1.5 }),
    part(8, '0m 0m 6M 6M 5m 5m 7M 7M', { k: 'x.......x.......', r: '....x.......x...', h: 'o.o.o.o.o.o.o.o.' }, [tune('piano', ashVerse), chord('clean', ashArp, { level: 0.7 }), chord('sub', '0:16')], { drone: 0.3 }),
    part(4, '5m 5m 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: swell }, [chord('guitar', chugs()), chord('bass', chugs())], { fill: true }),
    part(8, '0m 1M 6M 7M 0m 1M 5m 7M', { k: 'x.x...x.x.x...x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: '..............x.' },
      [tune('shred', ashHook), chord('guitar', ashRing), chord('bass', ashRing)], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 6M 6M 5m 5m 7M 7M', { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('piano', ashVerse), chord('clean', ashArp, { level: 0.5 }), chord('guitar', '0:1 -:7 0:1 -:7'), chord('bass', '0:8 0:8')], { fill: true }),
    part(8, '1M 1M 0m 0m 6M 6M 7M 7M', { a: 'x.......x.......', k: 'x...............', s: '........x.......' },
      [chord('guitar', '0:8 0:8'), chord('bass', '0:8 0:8'), tune('organ', '13:16 | 17:16 | 15:16 | 12:16 | 13:16 | 18:16 | 14:16 | 19:16', { up: -12, level: 0.8 })], { drone: 0.5 }),
    part(4, '5m 5m 7M 7M', { k: 'xxxxxxxxxxxxxxxx', s: swell }, [chord('guitar', chugs()), chord('bass', chugs())], { fill: true }),
    part(8, '0m 1M 6M 7M 0m 1M 5m 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: '..............x.' },
      [tune('shred', ashHook), tune('piano', ashHook, { up: -12, level: 0.6 }), chord('guitar', ashRing), chord('bass', ashRing)], { pad: 0.5, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 6M 7M', { k: 'x...............' }, [chord('clean', ashArp), chord('guitar', '0:16 | -:16 | -:16 | -:16'), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

// ---- Gallows Yard: boots on cobbles, a march to the scaffold ----

const gallowsRiff = '0:2 0:1 0:1 0:2 0:1 0:1 1:2 0:1 0:1 6:2 5:2';
const gallowsTheme = '12:3 12:1 15:4 12:4 7:4 | 8:2 7:2 3:4 0:8 | 8:3 8:1 12:4 15:8 | 14:4 11:4 7:8 | 19:3 19:1 15:4 12:4 15:4 | 20:2 19:2 15:4 12:8 | 13:4 17:4 20:8 | 19:4 18:2 14:2 11:8';
const gallowsLow = '7:8 3:8 | 0:8 3:8 | 7:6 8:2 7:8 | 8:8 5:8 | 12:8 15:8 | 19:8 15:8 | 18:8 13:8 | 14:8 11:8';
const gallowsHook = '24:6 22:2 19:8 | 20:6 24:2 27:8 | 25:6 24:2 20:8 | 23:6 26:2 31:8 | 31:4 27:4 24:8 | 24:4 20:4 15:8 | 17:4 20:4 25:8 | 23:16';
const gallowsBreak = '0:1 -:2 0:1 -:2 0:1 -:1 0:1 -:2 0:1 -:2 1:2';
const march: Drums = { k: 'x.......x.x.....', s: '....x.......x...', b: 'x...x...x...x...', h: 'x.x.x.x.x.x.x.x.' };

export const gallowsYard: Piece = {
  ...metal('Gallows Yard', 96, -1),
  sections: [
    part(4, '0m 0m 1M 0m', { b: 'x...x...x...x...', t: 'x.......x.......', R: rest(3) + 'x.x.x.x.xxxxxxxx' }, [chord('sub', '0:16')], { drone: 0.6, level: 1.5 }),
    part(8, '0m 0m 8M 7M 0m 0m 1M 7M', { ...march, S: 'x' + rest(8).slice(1) }, [tune('brass', gallowsTheme), chord('guitar', gallowsRiff), chord('bass', gallowsRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', { ...march, a: '......x.......x.' }, [tune('lead', gallowsLow, { level: 0.8 }), chord('guitar', gallowsRiff), chord('bass', gallowsRiff)], { drone: 0.3, fill: true }),
    part(8, '0m 8M 1M 7M 0m 8M 1M 7M', { k: 'x.x.x...x.x.x...', s: '....x.......x...', b: 'x...x...x...x...', d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', gallowsHook, { up: -12 }), chord('guitar', '0:4 0:2 0:2 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { t: 'x.......x.......', b: 'x...x...x...x...', k: 'x..x..x.........', s: '........x.......' },
      [chord('guitar', gallowsBreak), chord('bass', gallowsBreak), tune('organ', '15:16 | 12:16 | 19:16 | 15:16 | 13:16 | 17:16 | 14:16 | 19:16', { up: -12, level: 0.7 })], { drone: 0.4, fill: true }),
    part(8, '0m 0m 8M 7M 0m 0m 1M 7M', { ...march, k: 'x.x.x...x.x.x...', S: 'x' + rest(8).slice(1) },
      [tune('brass', gallowsTheme), tune('shred', gallowsTheme, { level: 0.55 }), chord('guitar', gallowsRiff), chord('bass', gallowsRiff)], { pad: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 0m', { b: 'x...x...x...x...', t: 'x.......x.......', s: '....x.......x...'.repeat(2) + rest(2), R: rest(3) + 'x.x.x.x.xxxxxxxx' },
      [chord('guitar', `${times(gallowsRiff, 2)} | 0:16 | -:16`), chord('bass', `${times(gallowsRiff, 2)} | 0:4 -:12 | -:16`), chord('sub', '0:16')], { drone: 0.6 }),
  ],
};

// ---- Ironclad Sermon: the organ preaches, the guitars answer in iron ----

const sermonRiff = '0:2 -:1 0:1 -1:2 -:1 -1:1 -2:2 -:1 -2:1 -6:4';
const sermonOrgan = '12:6 10:2 12:8 | 15:4 14:2 12:2 7:8 | 8:6 12:2 15:8 | 20:4 19:2 15:2 12:8 | 13:6 10:2 6:8 | 18:4 17:2 13:2 10:8 | 14:6 11:2 7:8 | 19:6 18:2 14:8';
const sermonOpening = '12:6 10:2 12:8 | 15:4 14:2 12:2 7:8 | 8:6 12:2 15:8 | 14:6 11:2 7:8';
const sermonHook = '19:4 15:4 24:8 | 25:6 22:2 18:8 | 20:6 24:2 27:8 | 26:6 23:2 19:8 | 24:4 27:4 31:8 | 30:6 25:2 22:8 | 24:4 20:4 15:8 | 19:12 -:4';

export const ironcladSermon: Piece = {
  ...metal('Ironclad Sermon', 88, 3),
  sections: [
    part(4, '0m 0m 8M 7M', { a: 'x...............' }, [tune('organ', sermonOpening, { up: -12 }), chord('sub', '0:16')], { drone: 0.5, level: 1.4 }),
    part(8, '0m 0m 0m 0m 8M 8M 7M 7M', { k: 'x.x.......x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', a: '......x.........' }, [chord('guitar', sermonRiff), chord('bass', sermonRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 8M 8M 6M 6M 7M 7M', { k: 'x.x.....x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('organ', sermonOrgan, { up: -12 }), chord('guitar', '0:1 0:1 -:2 0:1 0:1 -:2 0:1 0:1 -:2 0:1 0:1 -:2'), chord('bass', '0:4 0:4 0:4 0:4')], { fill: true }),
    part(8, '0m 6M 8M 7M 0m 6M 8M 7M', { k: 'x.x.x...x.x.x...', s: '....x.......x...', d: 'x...x...x...x...', a: '..............x.' },
      [tune('shred', sermonHook, { up: -12 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { choir: 0.3, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { g: '...x.......x....', a: 'x...............' },
      [chord('clean', '0:2 12:2 7:2 13:2 0:2 12:2 7:2 6:2'), tune('organ', '15:16 | 12:16 | 13:16 | 17:16 | 15:16 | 19:16 | 18:16 | 19:16', { up: -12, level: 0.7 }), chord('sub', '0:16')], { drone: 0.5 }),
    part(8, '0m 0m 8M 8M 6M 6M 7M 7M', { k: 'x.x.......x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', a: '......x.......x.' },
      [tune('organ', sermonOrgan, { up: -12 }), chord('guitar', sermonRiff), chord('bass', sermonRiff)], { drone: 0.3, crash: true, fill: true }),
    part(8, '0m 6M 8M 7M 0m 6M 8M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', sermonHook, { up: -12 }), tune('organ', sermonHook, { up: -24, level: 0.5 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 8M 7M', { k: 'x.x.......x.....'.repeat(2) + rest(2), s: '....x.......x...'.repeat(2) + rest(2), a: 'x...............' },
      [tune('organ', sermonOpening, { up: -12 }), chord('guitar', `${times(sermonRiff, 2)} | 0:16 | -:16`), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

// ---- Pressure Valve: five beats to the bar, and the needle in the red ----

const valveAcid = '0:1 0:1 12:1 0:1 0:1 10:1 0:1 13:1 0:1 7:1';
const valveRiff = '0:1 0:1 -:2 0:1 0:1 0:1 -:1 1:2';
const valveRiffB = '0:1 0:1 0:1 -:1 6:2 0:1 0:1 5:2';
const valveVerse = '7:4 8:2 7:4 | 3:4 0:6 | 5:4 8:6 | 13:4 12:2 8:4 | 12:4 15:6 | 19:4 15:2 12:4 | 13:4 10:2 6:4 | 11:4 14:6';
const valveHook = '12:2 15:2 19:6 | 20:4 15:6 | 17:2 20:2 25:6 | 23:4 19:6 | 24:4 19:6 | 20:2 24:2 27:6 | 25:4 20:6 | 26:4 23:6';
const valve: Drums = { k: 'xx....x...', s: '....x.....', h: 'x.x.x.x.x.', a: '.........x' };

export const pressureValve: Piece = {
  ...metal('Pressure Valve', 112, 0, 10),
  sections: [
    part(4, '0m 0m 1M 0m', { g: 'o.o.o.o.o.' }, [chord('acid', valveAcid), chord('sub', '0:10')], { drone: 0.4, level: 1.3 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', valve, [chord('guitar', valveRiff), chord('bass', valveRiff), chord('acid', valveAcid, { level: 0.4 })], { crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 7M 7M', { ...valve, k: 'x...x.x...' }, [chord('guitar', valveRiffB), chord('bass', valveRiffB), chord('acid', valveAcid, { level: 0.4 })], { fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { ...valve, k: 'x.....x...' },
      [tune('lead', valveVerse), chord('guitar', '0:1 -:3 0:1 0:1 -:4'), chord('bass', '0:4 0:6'), chord('acid', valveAcid, { level: 0.3 })], { fill: true }),
    part(8, '0m 8M 1M 7M 0m 8M 1M 7M', { k: 'x.x.x.x.x.', s: '....x.....', d: 'x...x.....', a: '.........x' },
      [tune('shred', valveHook), chord('guitar', '0:4 0:1 0:1 0:4'), chord('bass', eights(5))], { pad: 0.3, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { k: 'xx.xx.x...', s: '....x.....', h: 'x.x.x.x.x.' }, [tune('organ', valveVerse, { level: 0.8 }), chord('guitar', chugs(10)), chord('bass', eights(5))], { fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { k: 'x.........', s: '.....x....', g: '..x....x..', m: rest(6, 10) + 'x.x.x.x.x.' + 'xxxxxxxxxx' },
      [chord('guitar', '0:1 0:1 -:3 1:1 1:1 -:3'), chord('bass', '0:1 0:1 -:3 1:1 1:1 -:3'), tune('organ', '15:10 | 12:10 | 15:10 | 19:10 | 17:10 | 13:10 | 14:10 | 19:10', { up: -12, level: 0.7 })], { drone: 0.5 }),
    part(8, '0m 8M 1M 7M 0m 8M 1M 7M', { k: 'x.x.x.x.x.', s: '....x.....', d: 'x.x.x.x.x.', a: '.........x' },
      [tune('shred', valveHook), tune('lead', valveHook, { up: -12, level: 0.45 }), chord('guitar', '0:4 0:1 0:1 0:4'), chord('bass', eights(5))], { pad: 0.4, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 1M 0m', { ...valve, k: 'xx....x...'.repeat(2) + rest(2, 10), s: '....x.....'.repeat(2) + rest(2, 10) },
      [chord('guitar', `${times(valveRiff, 2)} | -:10 | -:10`), chord('bass', `${times(valveRiff, 2)} | -:10 | -:10`), chord('acid', valveAcid), chord('sub', '0:10')], { drone: 0.4 }),
  ],
};

// ---- Rust Engine: a slow, grinding beat; the machine is old and it is still hungry ----

const rustRiff = '0:3 0:1 -:2 0:2 -:2 0:1 0:1 1:4';
const rustSynth = '0:3 0:1 -:4 0:2 -:2 1:4';
const rustVerse = '12:8 15:4 14:2 12:2 | 7:12 -:4 | 13:6 10:2 13:8 | 17:8 13:8 | 15:6 12:2 8:8 | 20:12 19:2 15:2 | 19:6 18:2 14:8 | 11:16';
const rustHook = '19:8 24:8 | 25:6 24:2 20:8 | 19:6 15:2 12:8 | 14:6 11:2 7:8 | 24:6 27:2 31:8 | 29:6 25:2 20:8 | 27:4 24:4 19:8 | 23:16';
const rustSolo = '24:2 22:2 19:4 15:8 | 19:2 22:2 24:12 | 25:4 22:4 17:8 | 22:2 25:2 29:12 | 27:4 24:4 20:8 | 24:2 27:2 32:12 | 31:4 26:4 23:8 | 19:16';
const rustBeat: Drums = { e: 'x.....x...x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.x.', g: '.......x......x.' };

export const rustEngine: Piece = {
  ...metal('Rust Engine', 72, 4),
  sections: [
    part(4, '0m 0m 1M 0m', { e: 'x...........x...', g: '.......x......x.' }, [chord('synth', rustSynth), chord('sub', '0:16')], { drone: 0.5, level: 1.4 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', rustBeat, [chord('guitar', rustRiff), chord('synth', rustSynth)], { crash: true, fill: true }),
    part(8, '0m 0m 10m 10m 8M 8M 7M 7M', rustBeat, [tune('shred', rustVerse, { up: -12 }), chord('guitar', '0:1 -:7 0:1 -:3 1:4'), chord('synth', rustSynth)], { drone: 0.3, fill: true }),
    part(8, '0m 1M 0m 7M 0m 1M 0m 7M', { e: 'x.x...x...x.x...', s: '........x.......', d: 'x...x...x...x...', a: '..............x.' },
      [tune('shred', rustHook, { up: -12 }), chord('guitar', '0:8 0:4 0:4'), chord('bass', '0:8 0:4 0:4')], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M', { g: 'x.xx..x.x..xx.x.', e: 'x.........x.....', s: '........x.......' },
      [chord('acid', '0:1 0:1 12:1 0:1 13:1 0:1 12:1 0:1 0:1 10:1 0:1 7:1 0:1 6:1 0:1 12:1'), chord('sub', '0:16'), chord('guitar', `${'-:16 | '.repeat(6)}${chugs()} | ${chugs()}`)], { drone: 0.4 }),
    part(8, '0m 0m 10m 10m 8M 8M 7M 7M', rustBeat, [tune('shred', rustSolo, { up: -12 }), chord('guitar', rustRiff), chord('synth', rustSynth)], { fill: true }),
    part(8, '0m 1M 0m 7M 0m 1M 0m 7M', { e: 'x.x.x.x.x.x.x.x.', s: '........x.......', d: 'x.x.x.x.x.x.x.x.', a: '..............x.' },
      [tune('shred', rustHook, { up: -12 }), tune('lead', rustHook, { up: -24, level: 0.45 }), chord('guitar', '0:8 0:4 0:4'), chord('bass', '0:8 0:4 0:4')], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 0m', { ...rustBeat, s: '........x.......'.repeat(2) + rest(2) }, [chord('guitar', `${times(rustRiff, 2)} | -:16 | -:16`), chord('synth', rustSynth), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

// ---- The Quota: the anvil calls the count and the guitars answer ----

const quotaAnswer = '-:8 0:1 0:1 -:1 0:1 1:2 0:2';
const quotaRiff = '0:1 0:1 -:1 0:1 -:1 0:1 0:1 -:1 0:1 0:1 -:1 0:1 1:2 0:2';
const quotaVerse = '0:2 3:2 7:4 3:4 0:4 | 7:2 8:2 7:4 12:8 | 12:2 8:2 5:4 8:4 12:4 | 17:4 15:2 12:2 8:8 | 13:2 12:2 8:4 5:4 8:4 | 13:4 17:4 20:8 | 19:4 14:4 11:8 | 14:2 11:2 7:12';
const quotaHook = '24:4 19:4 15:4 12:4 | 20:6 15:2 12:8 | 17:4 20:4 24:8 | 23:6 19:2 14:8 | 27:4 24:4 19:4 15:4 | 24:6 20:2 15:8 | 20:4 24:4 29:8 | 26:8 23:8';
const quotaSeq = '0:1 12:1 7:1 12:1 0:1 12:1 13:1 12:1 0:1 12:1 7:1 12:1 6:1 12:1 7:1 12:1';
const count: Drums = { a: 'x.x.x...........', k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

export const theQuota: Piece = {
  ...metal('The Quota', 104, 5),
  sections: [
    part(4, '0m 0m 0m 0m', { a: 'x.x.x...........', b: '....x.......x...' }, [chord('guitar', quotaAnswer), chord('sub', '0:16')], { drone: 0.5, level: 1.4 }),
    part(8, '0m 0m 5m 5m 1M 1M 7M 7M', count, [chord('guitar', quotaRiff), chord('bass', quotaRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 5m 5m 1M 1M 7M 7M', { ...count, k: 'x.......x.......' }, [tune('lead', quotaVerse, { up: -12 }), chord('guitar', quotaAnswer), chord('bass', quotaAnswer)], { drone: 0.3, fill: true }),
    part(8, '0m 8M 5m 7M 0m 8M 5m 7M', { k: 'x.x.x...x.x.x...', s: '....x.......x...', d: 'x...x...x...x...', a: 'x.x.x...........' },
      [tune('shred', quotaHook, { up: -12 }), chord('guitar', '0:4 0:2 0:2 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { b: 'x...x...x...x...', c: '....x.......x...', g: '..x.......x..x..' },
      [chord('pulse', quotaSeq), chord('sub', '0:16'), chord('guitar', `${'-:16 | '.repeat(6)}${chugs()} | ${chugs()}`)], { drone: 0.4 }),
    part(8, '0m 0m 5m 5m 1M 1M 7M 7M', { ...count, k: 'x.x...x.x.x.....' },
      [tune('lead', quotaVerse, { up: -12 }), tune('shred', quotaVerse, { level: 0.5 }), chord('guitar', quotaRiff), chord('bass', quotaRiff)], { fill: true }),
    part(8, '0m 8M 5m 7M 0m 8M 5m 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: 'x.x.x...........' },
      [tune('shred', quotaHook, { up: -12 }), tune('lead', quotaHook, { up: -12, level: 0.45 }), chord('guitar', '0:4 0:2 0:2 0:4 0:4'), chord('bass', eights())], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 0m 0m', { a: 'x.x.x...........', b: '....x.......x...', k: 'x.....x.x.......'.repeat(2) + rest(2) },
      [chord('guitar', `${times(quotaRiff, 2)} | ${quotaAnswer} | ${quotaAnswer}`), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

// ---- Sulfur Rain: a piano in the ruins, and the sky coming down yellow ----

const sulfurPiano = '0:2 3:2 7:2 3:2 12:2 7:2 3:2 7:2';
const sulfurBare = '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2';
const sulfurVerse = '12:6 15:2 19:8 | 20:2 19:2 15:4 12:8 | 15:6 11:2 8:8 | 11:4 15:4 20:8 | 17:6 20:2 24:8 | 20:4 17:4 12:8 | 19:6 22:2 26:8 | 22:4 19:4 14:8';
const sulfurHook = '24:6 22:2 19:8 | 20:6 17:2 12:8 | 20:4 23:4 27:8 | 26:6 22:2 19:8 | 27:4 24:4 19:8 | 29:6 24:2 20:8 | 25:6 20:2 17:8 | 23:8 19:8';
const sulfurRiff = '0:1 0:1 0:1 0:1 0:1 0:1 1:2 0:1 0:1 0:1 0:1 0:1 0:1 6:2';
const rain: Drums = { u: 'o.o.o.o.o.o.o.o.' };

export const sulfurRain: Piece = {
  ...metal('Sulfur Rain', 80, -4),
  sections: [
    part(4, '0m 0m 8m 7m', rain, [chord('piano', sulfurPiano), chord('sub', '0:16')], { drone: 0.5, level: 1.4 }),
    part(8, '0m 0m 8m 8m 5m 5m 7m 7m', { ...rain, k: 'x.......x.x.....', s: '....x.......x...' }, [chord('piano', sulfurPiano, { level: 0.8 }), chord('guitar', '0:8 0:6 0:2'), chord('bass', '0:8 0:6 0:2')], { crash: true, fill: true }),
    part(8, '0m 0m 8m 8m 5m 5m 7m 7m', { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', sulfurVerse), chord('piano', sulfurPiano, { level: 0.6 }), chord('guitar', '0:1 0:1 -:6 0:1 0:1 -:6'), chord('bass', '0:8 0:8')], { fill: true }),
    part(8, '0m 5m 8m 7m 0m 5m 1M 7M', { k: 'x.x...x.x.x...x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', sulfurHook), chord('piano', sulfurBare, { level: 0.5 }), chord('guitar', '0:6 0:2 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 8m 8m 7m 7m', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', g: '...x.......x....' },
      [chord('guitar', sulfurRiff), chord('bass', sulfurRiff), chord('piano', sulfurPiano, { level: 0.5 })], { fill: true }),
    part(8, '0m 0m 8m 8m', { ...rain, a: 'x...............' }, [chord('piano', sulfurPiano), chord('clean', '0:4 7:4 12:4 7:4', { level: 0.6 }), chord('sub', '0:16')], { drone: 0.6 }),
    part(8, '0m 5m 8m 7m 0m 5m 1M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: '..............x.' },
      [tune('shred', sulfurHook), tune('lead', sulfurHook, { up: -12, level: 0.45 }), chord('guitar', '0:6 0:2 0:4 0:4'), chord('bass', eights())], { pad: 0.5, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 8m 7m', rain, [chord('piano', sulfurPiano), chord('guitar', '0:16 | -:16 | -:16 | -:16'), chord('sub', '0:16')], { drone: 0.5 }),
  ],
};

// ---- Tribunal Hall: the court of fire is in session ----

const hallRiff = '0:4 0:2 0:2 1:4 0:4';
const hallChug = '0:1 0:1 0:1 0:1 0:2 0:1 0:1 0:1 0:1 0:2 1:2 0:2';
const hallTheme = '7:6 3:2 0:8 | 3:4 7:4 12:8 | 13:6 10:2 6:8 | 10:4 13:4 18:8 | 15:6 12:2 8:8 | 12:4 15:4 20:8 | 19:6 14:2 11:8 | 14:4 11:4 7:8';
const hallCounter = '12:16 | 15:16 | 13:16 | 18:16 | 20:16 | 15:16 | 14:16 | 19:16';
const hallHook = '19:6 22:2 24:8 | 27:6 24:2 20:8 | 25:6 22:2 18:8 | 23:6 26:2 31:8 | 31:4 27:4 24:8 | 27:4 24:4 20:8 | 22:4 25:4 30:8 | 31:16';
const hallBreak = '0:1 -:3 0:1 -:3 0:1 -:3 1:4';
const court: Drums = { k: 'x.......x.......', s: '....x.......x...', b: 'x...x...x...x...', R: '........x.x.xxxx' };

export const tribunalHall: Piece = {
  ...metal('Tribunal Hall', 90, 2),
  sections: [
    part(4, '0m 0m 6M 7M', { R: 'x.x.x.x.x.x.x.x.', t: 'x...............' }, [tune('brass', '0:16 | 0:16 | 1:16 | -1:16', { level: 0.8 }), chord('sub', '0:16')], { drone: 0.6, level: 1.4 }),
    part(8, '0m 0m 6M 6M 8M 8M 7M 7M', { ...court, S: 'x' + rest(8).slice(1) }, [tune('brass', hallTheme), chord('guitar', hallRiff), chord('bass', hallRiff)], { crash: true, fill: true }),
    part(8, '0m 0m 1M 0m 0m 0m 6M 7M', { k: 'x.x.x...x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', a: '......x.......x.' },
      [chord('guitar', hallChug), chord('bass', hallChug), tune('organ', '15:16 | 12:16 | 13:16 | 19:16 | 15:16 | 12:16 | 13:16 | 14:16', { up: -12, level: 0.6 })], { fill: true }),
    part(8, '0m 0m 6M 6M 8M 8M 7M 7M', { ...court, d: 'x...x...x...x...' },
      [tune('brass', hallTheme), tune('organ', hallCounter, { up: -12, level: 0.7 }), chord('guitar', hallRiff), chord('bass', hallRiff)], { choir: 0.5, crash: true, fill: true }),
    part(8, '0m 8M 6M 7M 0m 8M 6M 7M', { k: 'x.x.x...x.x.x...', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(4).slice(1) },
      [tune('shred', hallHook, { up: -12 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', eights())], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 7M 7M', { t: 'x.......x.......', b: 'x...x...x...x...', s: '........x.......' },
      [chord('guitar', hallBreak), chord('bass', hallBreak), tune('organ', '15:16 | 12:16 | 19:16 | 15:16 | 13:16 | 17:16 | 14:16 | 19:16', { up: -12, level: 0.8 })], { drone: 0.5, fill: true }),
    part(8, '0m 0m 6M 6M 8M 8M 7M 7M', { ...court, k: 'x.x.x...x.x.x...', d: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(8).slice(1) },
      [tune('brass', hallTheme), tune('shred', hallTheme, { level: 0.6 }), chord('guitar', hallChug), chord('bass', hallChug)], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 6M 7M', { R: 'x.x.x.x.x.x.x.x.', t: 'x...............' },
      [tune('brass', '0:16 | 0:16 | 1:16 | -1:16', { level: 0.8 }), chord('guitar', '0:16 | 0:16 | -:16 | -:16'), chord('sub', '0:16')], { drone: 0.6 }),
  ],
};

// ---- Cinder Lullaby: a music box left in a burned nursery ----

const lullaby = '12:4 15:2 12:4 7:2 | 8:2 7:4 3:6 | 12:4 17:2 12:4 8:2 | 7:2 8:4 5:6 | 15:4 20:2 15:4 12:2 | 13:2 12:4 8:6 | 14:4 19:2 14:4 11:2 | 13:2 11:4 7:6';
const lullabyShort = '12:4 15:2 12:4 7:2 | 8:2 7:4 3:6 | 12:4 17:2 12:4 8:2 | 13:2 11:4 7:6';
const brokenBox = '12:2 -:2 15:2 -:2 19:4 | 18:2 -:2 15:2 -:2 12:4 | 13:2 -:2 17:2 -:2 20:4 | 17:2 -:2 13:2 -:2 8:4 | 7:2 -:2 12:2 -:2 15:4 | 19:2 -:2 15:2 -:2 12:4 | 11:2 -:2 14:2 -:2 19:4 | 18:2 -:2 14:2 -:2 11:4';
const nightmare = '19:6 15:6 | 20:6 24:6 | 24:4 20:2 17:6 | 19:6 23:6 | 24:6 27:6 | 27:4 24:2 20:6 | 20:4 17:2 12:6 | 14:6 19:6';
const lullGallop = '0:2 0:1 0:1 0:2 0:2 0:1 0:1 0:2';

export const cinderLullaby: Piece = {
  ...metal('Cinder Lullaby', 64, 1, 12),
  sections: [
    part(4, '0m 0m 5m 7M', {}, [tune('mallet', lullabyShort), chord('sub', '0:12')], { drone: 0.5, level: 1.5 }),
    part(8, '0m 0m 5m 5m 8M 8M 7M 7M', { k: 'x...........', r: '......x.....' }, [tune('mallet', lullaby), chord('guitar', '0:12', { level: 0.5 }), chord('sub', '0:12')], { drone: 0.3 }),
    part(8, '0m 0m 5m 5m 8M 8M 7M 7M', { k: 'x.....x.x...', s: '......x.....', h: 'x.x.x.x.x.x.' },
      [tune('mallet', lullaby), tune('piano', lullaby, { up: -12, level: 0.6 }), chord('guitar', '0:6 0:6', { level: 0.7 }), chord('bass', '0:6 0:6')], { fill: true }),
    part(8, '0m 8M 5m 7M 0m 8M 5m 7M', { k: 'x.x.x.x.x.x.', s: '......x.....', d: 'x.....x.....' }, [tune('shred', nightmare), chord('guitar', lullGallop), chord('bass', lullGallop)], { pad: 0.4, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 7M 7M', { g: '..x.....x...', a: 'x...........' }, [tune('mallet', brokenBox), chord('sub', '0:12')], { drone: 0.6 }),
    part(8, '0m 0m 5m 5m 8M 8M 7M 7M', { k: 'x.x.x.x.x.x.', s: '......x.....', d: 'x.....x.....', a: '...........x' },
      [tune('mallet', lullaby), tune('lead', lullaby, { up: -12, level: 0.5 }), chord('guitar', lullGallop), chord('bass', lullGallop)], { pad: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 5m 7M', { k: 'x...........' }, [tune('mallet', lullabyShort), chord('guitar', '0:12 | 0:12 | -:12 | -:12', { level: 0.5 }), chord('sub', '0:12')], { drone: 0.5 }),
  ],
};

export const CINDER_BASE: Piece[] = [
  blackSmelter, slagHeap, nightShift, conveyor, smokestackHymn, ashLedger, gallowsYard, teethOfTheMachine,
  ironcladSermon, pressureValve, rustEngine, theQuota, sulfurRain, tribunalHall, cinderLullaby,
];
