/**
 * Samples of the Cinder Tribunal's new sound, to be heard before all thirty are redone: evil industrial rock and metal.
 * Down-tuned guitars, palm-muted and locked to the kick, anvils and machine glitches for percussion, a squelching
 * sequencer, and harmony that leans on the flat second and the tritone.
 */
import { chord, part, rest, swell, times, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import type { Drums } from '../score.ts';

const metal = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'teal' as const, tempo, key, meter, swing });

// ---- Black Smelter (base): a slow, heavy stomp through a works that never stops ----

const smeltRiff = '0:1 0:1 -:1 0:1 0:1 -:1 1:2 0:1 0:1 -:1 0:1 6:2 5:2';
const smeltAcid = '0:1 0:1 12:1 0:1 0:1 10:1 0:1 0:1 13:1 0:1 12:1 0:1 0:1 7:1 6:1 0:1';
const smeltChug = '0:1 -:1 0:1 -:1 0:1 0:1 -:2 0:1 -:1 0:1 -:1 0:1 0:1 -:2';
const smeltRing = '0:4 0:1 0:1 0:1 0:1 0:4 0:1 0:1 0:2';
const smeltBreak = '0:1 0:1 -:2 0:1 -:3 0:1 0:1 -:2 1:4';
const smeltVerse = '7:6 8:2 7:8 | 3:4 1:2 0:10 | 8:6 10:2 8:8 | 5:4 3:2 1:10 | 12:6 13:2 12:8 | 15:4 13:2 12:10 | 13:4 12:2 10:4 8:2 6:4 | 7:4 11:4 14:8';
const smeltHook = '12:3 12:1 15:4 19:8 | 20:6 19:2 15:8 | 17:6 13:2 20:8 | 19:4 18:2 19:2 23:8 | 24:6 22:2 19:8 | 20:4 19:2 15:2 12:8 | 13:4 15:2 18:2 22:8 | 19:6 23:2 26:8';
const smeltDrums: Drums = { k: 'xx.x....xx.x....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', a: '......x.......x.' };

export const blackSmelter: Piece = {
  ...metal('Black Smelter', 92, -2),
  sections: [
    part(4, '0m 0m 1M 0m', { a: 'x.......x.......', g: '......x.......x.' }, [chord('acid', smeltAcid), chord('sub', '0:16')], { drone: 0.5, level: 1.4 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 7M', smeltDrums, [chord('guitar', smeltRiff), chord('bass', smeltRiff), chord('acid', smeltAcid, { level: 0.5 })], { crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 0m 0m 6M 7M', { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', g: '...............x' },
      [tune('shred', smeltVerse), chord('guitar', smeltChug), chord('bass', '0:4 0:4 0:4 0:2 0:2'), chord('acid', smeltAcid, { level: 0.35 })], { drone: 0.3, fill: true }),
    part(8, '0m 8M 1M 7M 0m 8M 6M 7M', { k: 'x.x.x.xxx.x.x.xx', s: '....x.......x...', d: 'x...x...x...x...', a: '..............x.' },
      [tune('shred', smeltHook), chord('guitar', smeltRing), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2'), chord('acid', smeltAcid, { level: 0.4 })], { choir: 0.35, crash: true, fill: true }),
    part(8, '0m 0m 0m 0m 1M 1M 6M 7M', { k: 'x.........x.....', s: '........x.......'.repeat(4) + swell, a: 'x.......x.......', g: '.....x.........x' },
      [chord('guitar', smeltBreak), chord('bass', smeltBreak), tune('organ', '12:16 | 12:16 | 15:16 | 15:16 | 13:16 | 13:16 | 13:16 | 14:16', { up: -12, level: 0.8 })], { drone: 0.6 }),
    part(8, '0m 8M 1M 7M 0m 8M 6M 7M', { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.', a: '......x.......x.' },
      [tune('shred', smeltHook), tune('lead', smeltHook, { up: -12, level: 0.5 }), chord('guitar', smeltRing), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.5, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 1M 0m', { k: 'xx.x....xx.x....'.repeat(3) + rest(1), s: '....x.......x...'.repeat(3) + rest(1), a: 'x.......x.......', g: rest(3) + '......x.......x.' },
      [chord('guitar', `${times(smeltRiff, 3)} | 0:8 -:8`), chord('bass', `${times(smeltRiff, 3)} | 0:8 -:8`), chord('acid', smeltAcid, { level: 0.6 }), chord('sub', '0:16')], { crash: true, drone: 0.5 }),
  ],
};

// ---- Kill Switch (battle): fast and merciless ----

const killRiff = '0:1 0:1 0:1 0:1 1:1 1:1 0:1 0:1 3:1 3:1 0:1 0:1 6:2 5:2';
const killRiffB = '0:1 0:1 0:1 -:1 0:1 0:1 -1:1 -1:1 0:1 0:1 0:1 -:1 0:1 0:1 -2:1 -3:1';
const killGallop = '0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 0:2';
const killDrive = '0:1 0:1 0:1 0:1 0:2 0:2 0:1 0:1 0:1 0:1 1:2 0:2';
const killBreak = '0:1 -:1 0:1 -:3 0:1 -:1 0:1 -:3 1:2 0:2';
const killSeq = '0:1 12:1 7:1 12:1 0:1 13:1 7:1 12:1 0:1 12:1 6:1 12:1 0:1 13:1 10:1 7:1';
const killHook = '12:2 15:2 19:4 18:2 19:2 15:4 | 12:8 7:8 | 20:4 19:2 15:2 20:4 24:4 | 25:6 24:2 20:8 | 19:2 22:2 24:4 22:2 19:2 15:4 | 12:12 -:4 | 18:4 22:4 25:8 | 23:6 26:2 23:8';
const killSolo = '12:1 13:1 15:1 13:1 12:1 10:1 12:1 13:1 15:1 17:1 19:1 17:1 15:4 | 13:1 15:1 17:1 20:1 17:1 15:1 13:1 15:1 17:1 20:1 22:1 20:1 25:4'
  + ' | 24:2 22:1 19:1 22:2 19:1 15:1 19:2 15:1 12:1 19:4 | 18:3 22:3 25:2 30:8'
  + ' | 31:1 30:1 27:1 24:1 31:1 30:1 27:1 24:1 31:1 30:1 27:1 24:1 31:4 | 29:1 25:1 20:1 17:1 29:1 25:1 20:1 17:1 29:1 25:1 20:1 17:1 25:4'
  + ' | 27:2 24:2 20:2 24:2 27:4 32:4 | 31:12 -:4';
const thrash: Drums = { k: 'x...x...x...x...', s: '..x...x...x...x.', h: 'x...x...x...x...', a: '..............x.' };

export const killSwitch: Piece = {
  ...metal('Kill Switch', 160, 0),
  sections: [
    part(4, '0m 0m 1M 0m', { g: 'x.x.x.x.x.x.x.x.', m: rest(3) + 'x.x.x.x.xxxxxxxx' }, [chord('guitar', '0:16 | 0:16 | 0:16 | 0:8 6:8'), chord('pulse', killSeq, { level: 0.6 })], { drone: 0.4, level: 1.3 }),
    part(8, '0m 0m 0m 0m 6m 6m 5m 1m', { ...thrash, S: 'x' + rest(8).slice(1) }, [chord('guitar', killRiff), chord('bass', killRiff), chord('pulse', killSeq, { level: 0.4 })], { crash: true, fill: true }),
    part(8, '0m 0m 1m 1m 0m 0m 6m 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', a: '......x.......x.' },
      [chord('guitar', killRiffB), chord('bass', killRiffB), chord('pulse', killSeq, { level: 0.35 }), tune('organ', '7:16 | 7:16 | 8:16 | 8:16 | 3:16 | 3:16 | 6:16 | 11:16', { up: -12, level: 0.6 })], { fill: true }),
    part(8, '0m 0m 8M 1M 0m 0m 6M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '........x.......', h: 'x...x...x...x...', g: '..............x.' },
      [tune('shred', killHook), chord('guitar', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2'), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { fill: true }),
    part(8, '0m 1M 0m 6M 0m 1M 8M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', d: 'x.x.x.x.x.x.x.x.' },
      [tune('shred', killSolo), chord('guitar', killGallop), chord('bass', killGallop), chord('pulse', killSeq, { level: 0.3 })], { crash: true, fill: true }),
    part(8, '0m 0m 1M 0m 0m 0m 6M 7M', { k: 'x.x...x.x.......', s: '........x.......', b: 'x.......x.......', a: '....x.......x...', g: '..x.......x....x' },
      [chord('guitar', killBreak), chord('bass', killBreak), tune('lead', '7:16 | 3:16 | 8:16 | 7:16 | 12:16 | 15:16 | 13:8 10:8 | 11:16', { up: -12, level: 0.7 })], { drone: 0.5, fill: true }),
    part(4, '0m 1m 6m 7M', { k: 'x...x...x...x...', s: swell, m: rest(3) + 'x.x.x.x.xxxxxxxx' },
      [chord('guitar', '0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1 0:1'), chord('pulse', killSeq, { level: 0.6 }), chord('sub', '0:16')], { drone: 0.4 }),
    part(8, '0m 0m 8M 1M 0m 0m 6M 7M', { ...thrash, k: 'x.x.x.x.x.x.x.x.', S: 'x' + rest(8).slice(1) },
      [tune('shred', killHook), tune('lead', killHook, { up: -12, level: 0.45 }), chord('guitar', killDrive), chord('bass', killDrive), chord('pulse', killSeq, { level: 0.35 })], { choir: 0.3, crash: true, fill: true, lift: 2 }),
    part(4, '0m 0m 1M 0m', { ...thrash, k: 'x...x...x...x...'.repeat(2) + rest(2), s: '..x...x...x...x.'.repeat(2) + rest(2), g: rest(2) + 'x.x.x.x.x.x.x.x.'.repeat(2), m: rest(3) + 'x.x.x.x.xxxxxxxx' },
      [chord('guitar', `${times(killRiff, 2)} | 0:16 | -:16`), chord('bass', `${times(killRiff, 2)} | 0:4 -:12 | -:16`)], { crash: true }),
  ],
};

// ---- Teeth of the Machine (base): seven beats to the bar, a gear with one tooth missing ----

const teethRiff = '0:1 0:1 -:2 0:1 0:1 -:2 0:1 0:1 0:1 -:1 1:1 -:1';
const teethPulse = '0:1 7:1 12:1 7:1 0:1 7:1 13:1 7:1 0:1 7:1 12:1 10:1 13:1 12:1';
const teethRing = '0:4 0:1 0:1 0:4 0:1 0:1 0:2';
const teethArp = '0:2 7:2 12:2 13:2 12:2 7:2 1:2';
const teethTune = '7:6 8:2 7:6 | 3:4 2:2 3:2 0:6 | 8:6 10:2 12:6 | 15:4 13:2 12:8 | 13:6 12:2 8:6 | 5:4 6:2 8:8 | 7:4 11:4 14:6 | 19:6 18:2 14:6';
const teethHook = '19:4 15:2 12:2 19:6 | 20:6 19:2 15:6 | 17:4 20:2 25:8 | 23:6 21:2 19:6 | 24:4 22:2 19:2 15:6 | 15:4 12:2 8:8 | 13:4 10:2 6:8 | 7:6 11:2 14:6';
const gear: Drums = { k: 'xx......xxx...', s: '....x.......x.', h: 'x.x.x.x.x.x.x.', a: '......x......x' };

export const teethOfTheMachine: Piece = {
  ...metal('Teeth of the Machine', 116, -5, 14),
  sections: [
    part(4, '0m 0m 0m 1M', { a: '......x......x', g: '..x.......x...' }, [chord('pulse', teethPulse, { level: 0.7 }), chord('sub', '0:14')], { drone: 0.4, level: 1.4 }),
    part(8, '0m 0m 0m 1M 0m 0m 6M 5m', gear, [chord('guitar', teethRiff), chord('bass', teethRiff), chord('pulse', teethPulse, { level: 0.45 })], { crash: true, fill: true }),
    part(8, '0m 0m 8M 8M 1M 1M 7M 7M', { ...gear, k: 'x.......x.....' },
      [tune('shred', teethTune), chord('guitar', '0:1 -:3 0:1 -:3 0:1 0:1 -:4'), chord('bass', '0:4 0:4 0:6'), chord('pulse', teethPulse, { level: 0.35 })], { drone: 0.3, fill: true }),
    part(8, '0m 8M 1M 7M 0m 8M 6M 7M', { k: 'x.x.x.x.x.x.x.', s: '....x.......x.', d: 'x...x...x.....', a: '.............x' },
      [tune('shred', teethHook), tune('lead', teethHook, { up: -12, level: 0.45 }), chord('guitar', teethRing), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.35, crash: true, fill: true }),
    part(8, '0m 0m 1M 1M 6M 6M 7M 7M', { a: '......x......x', g: '..x.......x...', m: rest(6, 14) + 'x.x.x.x.x.x.x.' + 'x.xxx.xxx.xxxx' },
      [chord('clean', teethArp), chord('sub', '0:14'), tune('organ', '7:14 | 3:14 | 8:14 | 5:14 | 6:14 | 10:14 | 11:14 | 14:14', { up: -12, level: 0.6 })], { drone: 0.6 }),
    part(8, '0m 8M 1M 7M 0m 8M 6M 7M', { ...gear, k: 'xx.xxx..xxx.xx', d: 'x...x...x.....' },
      [tune('shred', teethHook), chord('guitar', teethRiff), chord('bass', teethRiff), chord('pulse', teethPulse, { level: 0.4 })], { choir: 0.5, crash: true, fill: true, lift: 1 }),
    part(4, '0m 0m 0m 1M', { ...gear, k: 'xx......xxx...'.repeat(2) + rest(2, 14), s: '....x.......x.'.repeat(2) + rest(2, 14) },
      [chord('guitar', `${times(teethRiff, 2)} | 0:6 -:8 | -:14`), chord('bass', `${times(teethRiff, 2)} | 0:6 -:8 | -:14`), chord('pulse', teethPulse, { level: 0.7 }), chord('sub', '0:14')], { crash: true, drone: 0.4 }),
  ],
};

export const CINDER_SAMPLES: Piece[] = [blackSmelter, killSwitch, teethOfTheMachine];
