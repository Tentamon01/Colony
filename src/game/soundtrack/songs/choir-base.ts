/** The Null Choir, songs for the base: patient, glassy and wrong; minor chords that drift by thirds and tritones. */
import { chord, end, part, rest, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import { cathedralOfStatic, cradleHymn } from '../opus-samples.ts';
import type { Drums } from '../score.ts';

const violet = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'violet' as const, tempo, key, meter, swing });

// ---- Glass Liturgy (from the approved sample) ----
const glassHook = '7:4 12:4 15:4 | 16:8 11:4 | 15:4 12:4 7:4 | 8:8 11:4 | 15:4 10:4 6:4 | 14:8 11:4 | 13:4 9:4 6:4 | 12:12';
const glassVerse = '3:12 | 4:8 7:4 | 0:12 | -1:4 3:8 | 6:8 10:4 | 11:12 | 9:8 6:4 | 7:12';
const glassFig = '0:2 7:2 12:2 15:2 12:2 7:2';
const glassA = '0m 4m 0m 8m 3m 11m 6m 0m';
const glassB = '8m 4m 11m 3m 6m 8m 11m 0m';

const glassLiturgy: Piece = {
  ...violet('Glass Liturgy', 92, 2, 12),
  sections: [
    part(4, '0m 4m 0m 8m', {}, [chord('piano', glassFig, { level: 0.8 })], { pad: 0.7, drone: 0.4, level: 1.5 }),
    part(8, glassA, { u: 'x...........', r: '........x...' }, [tune('bell', glassHook, { up: -24 }), chord('piano', glassFig, { level: 0.6 }), chord('sub', '0:12')], { pad: 0.6, drone: 0.3 }),
    part(8, glassA, { k: 'x...........', u: '....x...x...', r: '..........x.' }, [tune('mind', glassVerse, { up: 12 }), chord('piano', glassFig, { level: 0.6 }), chord('sub', '0:12')], { pad: 0.5, choir: 0.3 }),
    part(8, glassB, { u: 'x...........' },
      [tune('piano', '15:4 11:4 8:4 | 16:4 11:4 7:4 | 14:4 18:4 23:4 | 22:8 18:4 | 21:4 18:4 13:4 | 20:4 15:4 11:4 | 18:4 14:4 11:4 | 15:12'), tune('choir', '11:12 | 11:12 | 14:12 | 10:12 | 9:12 | 8:12 | 11:12 | 12:12', { level: 0.6 }), chord('sub', '0:12')],
      { choir: 0.6, pad: 0.6, drone: 0.4, level: 1.1 }),
    part(8, glassA, { k: 'x...........', u: '....x...x...', r: '..........x.' },
      [tune('bell', glassHook, { up: -24 }), tune('mallet', glassHook, { up: -12, level: 0.45 }), tune('mind', glassVerse, { up: 12, level: 0.5 }), chord('piano', glassFig, { level: 0.5 }), chord('sub', '0:12')], { pad: 0.5, choir: 0.4, lift: 2 }),
    part(8, glassB, { k: 'x...........', u: '....x...x...', g: '..........x.' },
      [tune('mallet', '15:4 20:4 23:4 | 19:4 16:4 11:4 | 18:4 14:4 11:4 | 15:4 18:4 22:4 | 21:4 18:4 13:4 | 15:4 11:4 8:4 | 14:4 11:4 6:4 | 7:12'), tune('organ', '11:12 | 11:12 | 14:12 | 10:12 | 9:12 | 8:12 | 11:12 | 12:12', { level: 0.5 }), chord('piano', glassFig, { level: 0.4 }), chord('sub', '0:12')],
      { pad: 0.5, choir: 0.5, lift: 2 }),
    part(4, '0m 8m 6m 0m', {}, [tune('bell', '7:4 12:4 15:4 | 8:8 11:4 | 13:4 9:4 6:4 | 12:12', { up: -24 }), chord('piano', glassFig, { level: 0.6 })], { pad: 0.7, drone: 0.5, level: 1.3 }),
  ],
};

// ---- The Hollow Throne (from the approved sample) ----
const throneHook = '0:6 3:2 7:8 | 6:12 9:4 | 12:6 10:2 7:8 | 11:8 6:8 | 8:6 11:2 15:8 | 13:8 9:4 6:4 | 11:8 14:8 | 12:16';
const throneVerse = '7:8 3:8 | 1:8 6:8 | 3:8 0:8 | 2:8 -1:8 | 3:8 8:8 | 9:8 6:8 | 6:8 2:8 | 0:16';
const throneRiff = '0:3 0:1 0:4 0:3 0:1 7:4';
const throneA = '0m 6m 0m 11m 8m 6m 11m 0m';
const throne: Drums = { k: 'x.........x.....', t: 'x...............' };
const throneHigh: Drums = { k: 'x.....x...x.....', t: 'x.......x.......', s: '....x.......x...' };

const hollowThrone: Piece = {
  ...violet('The Hollow Throne', 74, -5),
  sections: [
    part(4, '0m 6m 11m 0m', { t: 'x...............' + rest(1) }, [tune('choir', '7:16 | 6:16 | 6:16 | 7:16', { level: 0.8 }), chord('sub', '0:16')], { drone: 0.8, pad: 0.4, level: 1.5 }),
    part(8, throneA, throne, [tune('brass', throneHook), chord('stacc', throneRiff, { level: 0.7 }), chord('sub', '0:8 0:4 0:4')], { choir: 0.5, pad: 0.4 }),
    part(8, throneA, { ...throne, r: '....x.......x...' }, [tune('horn', throneVerse, { up: 12 }), chord('stacc', throneRiff, { level: 0.6 }), chord('sub', '0:8 0:4 0:4')], { choir: 0.7, pad: 0.5, fill: true }),
    part(8, '3m 11m 8m 3m 6m 11m 6m 0m', { t: 'x.......x.......' },
      [tune('choir', '15:16 | 14:16 | 15:16 | 10:16 | 13:16 | 11:16 | 9:16 | 7:16'), chord('organ', '0:16', { level: 0.6 }), chord('sub', '0:16')], { choir: 0.9, pad: 0.6, drone: 0.4, level: 1.1 }),
    part(8, throneA, { ...throneHigh, S: 'x' + rest(8).slice(1) },
      [tune('brass', throneHook), tune('choir', throneHook, { up: 12, level: 0.5 }), tune('horn', throneVerse, { up: 12, level: 0.5 }), chord('stacc', throneRiff), chord('sub', '0:8 0:4 0:4')], { choir: 0.8, crash: true, fill: true, lift: 1 }),
    part(4, '0m 6m 11m 0m', { t: end('x...............', 3, 'x...............') }, [tune('brass', '0:6 3:2 7:8 | 6:12 9:4 | 11:8 14:8 | 12:16'), chord('sub', '0:16')], { choir: 0.6, drone: 0.6, level: 1.3 }),
  ],
};

// ---- First Contact ----
const contactTheme = '7:12 3:4 | 11:12 7:4 | 8:8 15:8 | 12:16 | 15:8 18:8 | 18:12 14:4 | 15:8 11:8 | 14:16';
const contactA = '0m 4m 8m 0m 3m 11m 8m 7M';
const contactB = '8m 4m 11m 3m 8m 4m 1M 7M';
const ping = '0:2 -:6 7:2 -:6';
const contactReply = '-:8 3:4 8:4 | -:8 7:4 4:4 | -:8 6:4 11:4 | -:8 10:4 6:4 | -:8 11:4 15:4 | -:8 11:4 16:4 | -:8 8:4 13:4 | -:8 11:4 14:4';

const firstContact: Piece = {
  ...violet('First Contact', 64, 0),
  sections: [
    part(4, '0m 4m 8m 7M', {}, [chord('bell', ping, { up: -12, level: 0.7 }), chord('sub', '0:16')], { drone: 0.9, pad: 0.5, level: 1.6 }),
    part(8, contactA, { u: 'x...............' }, [tune('mind', contactTheme), chord('bell', ping, { up: -12, level: 0.5 }), chord('sub', '0:16')], { drone: 0.5, pad: 0.5 }),
    part(8, contactB, { u: 'x...............', r: '............x...' }, [tune('choir', '11:16 | 11:16 | 14:16 | 15:16 | 15:16 | 16:16 | 13:16 | 14:16'), tune('piano', contactReply), chord('sub', '0:16')], { pad: 0.5, drone: 0.4 }),
    part(4, '0m 8m 3m 7M', { g: '......x.......x.' }, [chord('sub', '0:16')], { choir: 0.8, drone: 0.8, pad: 0.4, level: 1.4 }),
    part(8, contactA, { t: 'x.......x.......', g: '..............x.' },
      [tune('mind', contactTheme), tune('organ', '3:16 | 4:16 | 3:16 | 3:16 | 3:16 | 2:16 | 3:16 | 2:16', { level: 0.5 }), chord('bell', ping, { up: -12, level: 0.5 }), chord('sub', '0:16')], { choir: 0.4, pad: 0.4 }),
    part(8, contactB, { t: 'x.......x.......', u: '....x.......x...', g: '..............x.' },
      [tune('choir', '11:16 | 11:16 | 14:16 | 15:16 | 15:16 | 16:16 | 13:16 | 14:16'), tune('piano', contactReply), tune('mind', '15:16 | 16:16 | 18:16 | 18:16 | 20:16 | 19:16 | 17:16 | 19:16', { level: 0.5 }), chord('sub', '0:16')], { pad: 0.5, choir: 0.5, lift: 1 }),
    part(4, '0m 4m 7M 0m', {}, [tune('mind', '7:12 3:4 | 11:12 7:4 | 14:16 | 12:16'), chord('bell', ping, { up: -12, level: 0.6 })], { drone: 0.9, pad: 0.5, level: 1.4 }),
  ],
};

// ---- Cold Cloister ----
const cloisterTheme = '12:8 7:4 3:4 | 3:12 8:4 | 15:8 10:8 | 14:6 11:2 6:8 | 12:4 15:4 19:8 | 15:8 11:8 | 18:6 21:2 13:8 | 12:16';
const cloisterSecond = '15:8 20:8 | 18:8 15:8 | 14:8 18:8 | 18:12 13:4 | 20:8 23:8 | 22:8 18:8 | 18:8 14:8 | 19:8 14:8';
const cloisterA = '0m 8m 3m 11m 0m 8m 6m 0m';
const cloisterB = '8m 3m 11m 6m 8m 3m 11m 7M';

const coldCloister: Piece = {
  ...violet('Cold Cloister', 70, 3),
  sections: [
    part(4, '0m 8m 3m 0m', {}, [chord('organ', '0:16', { level: 0.8 }), chord('organ', '7:16', { level: 0.5 })], { drone: 0.7, pad: 0.4, level: 1.6 }),
    part(8, cloisterA, { u: '....x.......x...' }, [tune('organ', cloisterTheme), chord('sub', '0:12 0:4')], { pad: 0.5, choir: 0.4 }),
    part(8, cloisterB, { u: '....x.......x...', r: '..x.............' }, [tune('horn', cloisterSecond), chord('organ', '0:16', { level: 0.5 }), chord('sub', '0:12 0:4')], { choir: 0.7, pad: 0.5 }),
    part(4, '0m 11m 6m 0m', {}, [tune('bell', '0:8 7:8 | 11:8 6:8 | 9:8 6:8 | 7:16', { level: 0.6 })], { choir: 0.8, drone: 0.7, pad: 0.6, level: 1.4 }),
    part(8, cloisterA, { t: 'x...............', u: '....x.......x...' },
      [tune('choir', cloisterTheme), tune('organ', cloisterTheme, { level: 0.5 }), tune('horn', '3:16 | 3:16 | 3:16 | 2:16 | 3:16 | 3:16 | 1:16 | 0:16', { up: 12, level: 0.5 }), chord('sub', '0:12 0:4')], { pad: 0.5, choir: 0.5 }),
    part(8, cloisterB, { t: 'x.......x.......', u: '....x.......x...' },
      [tune('horn', cloisterSecond), tune('choir', '8:16 | 6:16 | 6:16 | 6:16 | 8:16 | 10:16 | 11:16 | 11:16', { level: 0.6 }), chord('organ', '0:16', { level: 0.5 }), chord('sub', '0:12 0:4')], { choir: 0.8, pad: 0.5, lift: 1 }),
    part(4, '0m 8m 6m 0m', {}, [tune('organ', '12:8 7:4 3:4 | 3:12 8:4 | 13:16 | 12:16'), chord('sub', '0:16')], { drone: 0.7, pad: 0.5, level: 1.4 }),
  ],
};

// ---- The Listening Dark ----
const listenTheme = '-:4 7:4 12:8 | 15:4 12:4 -:8 | -:4 2:4 6:8 | 11:12 -:4 | -:4 8:4 11:8 | 15:4 11:4 -:8 | -:4 11:4 7:8 | 4:12 -:4';
const sonar = '12:1 -:3 7:1 -:3 12:1 -:3 0:1 -:3';
const listenA = '0m 0m 11m 11m 8m 8m 4m 4m';
const listenB = '3m 3m 6m 6m 8m 8m 7M 7M';
const listenLong = '15:16 | 18:16 | 18:16 | 13:16 | 15:16 | 20:16 | 19:16 | 14:16';

const listeningDark: Piece = {
  ...violet('The Listening Dark', 80, -3),
  sections: [
    part(4, '0m 0m 11m 4m', {}, [chord('pulse', sonar, { level: 0.7 }), chord('sub', '0:16')], { drone: 0.8, pad: 0.4, level: 1.5 }),
    part(8, listenA, { h: '..x...x...x...x.' }, [tune('clean', listenTheme, { up: 12 }), chord('pulse', sonar, { level: 0.6 }), chord('sub', '0:6 0:2 -:8')], { drone: 0.5, pad: 0.4 }),
    part(8, listenB, { k: 'x...............', h: '..x...x...x...x.' }, [tune('mind', listenLong), chord('clean', '0:4 7:4 12:4 7:4', { level: 0.5 }), chord('sub', '0:6 0:2 -:8')], { pad: 0.5, choir: 0.3 }),
    part(8, listenA, { k: 'x.....x...x.....', r: '....x.......x...', h: '..x...x...x...x.' },
      [tune('clean', listenTheme, { up: 12 }), tune('bell', listenTheme, { up: -12, level: 0.4 }), chord('pulse', sonar, { level: 0.5 }), chord('sub', '0:6 0:2 -:8')], { pad: 0.4, choir: 0.4, fill: true }),
    part(4, '8m 4m 3m 7M', { g: '..x.......x.....' }, [chord('pulse', sonar), tune('choir', '15:16 | 16:16 | 15:16 | 14:16')], { choir: 0.8, drone: 0.6, pad: 0.4, level: 1.3 }),
    part(8, listenB, { k: 'x.....x...x.....', r: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('mind', listenLong), tune('clean', '10:8 15:8 | 15:8 18:8 | 21:8 18:8 | 13:8 9:8 | 11:8 15:8 | 20:8 23:8 | 19:8 23:8 | 26:16', { level: 0.6 }), chord('pulse', sonar, { level: 0.5 }), chord('sub', '0:6 0:2 -:8')], { pad: 0.4, choir: 0.5, lift: 2 }),
    part(4, '0m 11m 4m 0m', {}, [tune('clean', '-:4 7:4 12:8 | -:4 2:4 6:8 | 4:12 -:4 | 3:16', { up: 12 }), chord('pulse', sonar, { level: 0.6 })], { drone: 0.8, pad: 0.4, level: 1.4 }),
  ],
};

// ---- Porcelain Hours ----
const porcelainTheme = '12:4 15:4 19:6 18:2 | 18:4 15:4 10:8 | 12:4 15:4 19:4 24:4 | 22:12 -:4 | 20:4 23:4 27:8 | 26:4 23:4 18:8 | 20:4 15:4 11:8 | 14:8 11:8';
const porcelainBells = '15:4 11:4 8:8 | 23:12 -:4 | 15:4 12:4 7:8 | 19:12 -:4 | 13:4 9:4 6:8 | 21:12 -:4 | 14:4 11:4 7:8 | 19:12 -:4';
const porcelainA = '0m 3m 0m 3m 8m 11m 8m 7M';
const tick: Drums = { r: 'x.x.x.x.x.x.x.x.' };
const turn = '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2';

const porcelainHours: Piece = {
  ...violet('Porcelain Hours', 96, 5),
  sections: [
    part(4, '0m 3m 8m 7M', tick, [chord('mallet', turn, { level: 0.7 })], { pad: 0.4, level: 1.5 }),
    part(8, porcelainA, tick, [tune('piano', porcelainTheme, { up: -12 }), chord('mallet', turn, { level: 0.5 }), chord('sub', '0:16')], { pad: 0.5 }),
    part(8, '8m 8m 0m 0m 6m 6m 7M 7M', { ...tick, u: '....x.......x...' }, [tune('bell', porcelainBells, { up: -24 }), chord('piano', '0:4 7:4 12:8', { up: -12, level: 0.6 }), chord('sub', '0:16')], { pad: 0.5, choir: 0.3 }),
    part(4, '8m 6m 3m 7M', {}, [tune('choir', '15:16 | 13:16 | 15:16 | 14:16'), chord('mallet', turn, { level: 0.5 })], { choir: 0.8, drone: 0.5, pad: 0.6, level: 1.3 }),
    part(8, porcelainA, { ...tick, k: 'x.......x.......', u: '....x.......x...' },
      [tune('piano', porcelainTheme, { up: -12 }), tune('bell', porcelainTheme, { up: -36, level: 0.45 }), chord('mallet', turn, { level: 0.5 }), chord('sub', '0:16')], { pad: 0.5, choir: 0.3 }),
    part(8, '8m 8m 0m 0m 6m 6m 7M 7M', { k: 'x.......x.......', r: 'x.x.x.x.x.x.x.x.', g: '..............x.' },
      [tune('bell', porcelainBells, { up: -24 }), tune('organ', '8:16 | 11:16 | 7:16 | 12:16 | 9:16 | 13:16 | 11:16 | 14:16', { level: 0.5 }), chord('mallet', turn, { level: 0.5 }), chord('sub', '0:16')], { pad: 0.5, choir: 0.4, lift: 2 }),
    part(4, '0m 3m 7M 0m', { r: end('x.x.x.x.x.x.x.x.', 3, rest(1)) }, [tune('piano', '12:4 15:4 19:6 18:2 | 18:4 15:4 10:8 | 14:8 11:8 | 12:16', { up: -12 }), chord('mallet', turn, { level: 0.6 })], { pad: 0.5, level: 1.3 }),
  ],
};

// ---- Reliquary ----
const relicTheme = '0:8 7:8 | 9:12 6:4 | 3:8 8:8 | 7:16 | 10:8 6:8 | 13:8 9:8 | 11:8 14:8 | 12:16';
const relicA = '0m 6m 8m 0m 3m 6m 11m 0m';
const relicB = '8m 4m 6m 1m 8m 4m 11m 7M';

const reliquary: Piece = {
  ...violet('Reliquary', 60, -6),
  sections: [
    part(4, '0m 6m 8m 0m', { t: 'x...............' + rest(1) }, [chord('bell', '0:8 7:8', { up: -24, level: 0.7 })], { drone: 1, pad: 0.4, level: 1.6 }),
    part(8, relicA, { t: 'x...............', a: '............x...' }, [tune('choir', relicTheme), chord('sub', '0:16')], { drone: 0.6, pad: 0.4 }),
    part(8, relicB, { t: 'x...............' },
      [tune('organ', '15:16 | 16:16 | 13:16 | 13:16 | 20:16 | 19:16 | 18:16 | 19:16'), tune('mind', '8:8 11:8 | 11:8 7:8 | 9:8 6:8 | 8:8 4:8 | 11:8 15:8 | 11:8 16:8 | 14:8 11:8 | 14:8 11:8', { level: 0.6 }), chord('sub', '0:16')], { choir: 0.6, drone: 0.5, pad: 0.4 }),
    part(8, relicA, { t: 'x.......x.......', k: 'x...............', a: '............x...' },
      [tune('choir', relicTheme), tune('organ', relicTheme, { up: 12, level: 0.5 }), chord('bell', '0:8 7:8', { up: -24, level: 0.5 }), chord('sub', '0:16')], { choir: 0.6, drone: 0.5, lift: 1 }),
    part(4, '0m 6m 11m 0m', { t: rest(3) + 'x...............' }, [tune('choir', '0:8 7:8 | 9:12 6:4 | 11:8 14:8 | 12:16'), chord('sub', '0:16')], { drone: 1, pad: 0.4, level: 1.4 }),
  ],
};

// ---- Pale Observers ----
const watchHook = '0:3 3:3 7:2 -:8 | 15:3 10:3 6:2 -:8 | 7:3 12:3 15:2 -:8 | 11:3 6:3 -1:2 -:8 | 12:3 15:3 19:2 -:8 | 22:3 18:3 15:2 -:8 | 20:3 15:3 11:2 -:8 | 19:3 14:3 11:2 -:8';
const watchReply = '-:8 19:4 15:4 | -:8 18:4 15:4 | -:8 12:4 19:4 | -:8 14:8 | -:8 24:4 19:4 | -:8 22:4 18:4 | -:8 23:4 20:4 | -:8 23:8';
const watchPulse = '12:2 7:2 12:2 7:2 12:2 7:2 14:2 7:2';
const watchA = '0m 3m 0m 11m 0m 3m 8m 7M';
const watch: Drums = { k: 'x.....x.........', z: '..x...x...x...x.', r: '....x.......x...' };

const paleObservers: Piece = {
  ...violet('Pale Observers', 96, 1),
  sections: [
    part(4, '0m 3m 0m 7M', {}, [chord('pulse', watchPulse, { level: 0.7 })], { pad: 0.5, drone: 0.3, level: 1.5 }),
    part(8, watchA, watch, [tune('mind', watchHook), chord('pulse', watchPulse, { level: 0.6 }), chord('sub', '0:3 0:3 0:2 -:8')], { pad: 0.4 }),
    part(8, watchA, watch, [tune('mind', watchHook), tune('bell', watchReply, { up: -24 }), chord('pulse', watchPulse, { level: 0.5 }), chord('sub', '0:3 0:3 0:2 -:8')], { pad: 0.4, fill: true }),
    part(8, '8m 8m 4m 4m 6m 6m 7M 7M', { ...watch, h: '..x...x...x...x.' }, [tune('choir', '15:16 | 11:16 | 16:16 | 11:16 | 13:16 | 18:16 | 14:16 | 11:16'), chord('pulse', watchPulse, { level: 0.5 }), chord('sub', '0:8 0:8')], { pad: 0.4, choir: 0.4 }),
    part(4, '0m 11m 8m 7M', { g: '..x.....x.......' }, [tune('bell', '7:8 3:8 | 6:8 2:8 | 3:8 8:8 | 2:16', { level: 0.6 })], { choir: 0.7, drone: 0.5, pad: 0.6, level: 1.3 }),
    part(8, watchA, { ...watch, h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' },
      [tune('mind', watchHook), tune('mallet', watchHook, { level: 0.5 }), tune('bell', watchReply, { up: -24 }), chord('pulse', watchPulse, { level: 0.5 }), chord('sub', '0:3 0:3 0:2 -:8')], { pad: 0.4, choir: 0.4, crash: true, lift: 2 }),
    part(4, '0m 3m 7M 0m', { z: end('..x...x...x...x.', 3, rest(1)) }, [tune('mind', '0:3 3:3 7:2 -:8 | 15:3 10:3 6:2 -:8 | 19:3 14:3 11:2 -:8 | 12:16'), chord('pulse', watchPulse, { level: 0.6 })], { pad: 0.5, level: 1.3 }),
  ],
};

// ---- Slow Eclipse ----
const eclipseTheme = '12:12 15:4 | 15:16 | 16:12 11:4 | 15:16 | 17:8 20:8 | 15:16 | 14:8 11:8 | 12:16';
const eclipseA = '0m 8m 4m 0m 5m 8m 11m 0m';
const eclipseB = '0m 11m 4m 5m 5m 1m 11m 3m';

const slowEclipse: Piece = {
  ...violet('Slow Eclipse', 54, 5),
  sections: [
    part(4, '0m 8m 4m 0m', { t: 'x...............' + rest(3) }, [chord('sub', '0:16')], { drone: 1, pad: 0.8, level: 1.7 }),
    part(8, eclipseA, {}, [tune('strings', eclipseTheme), chord('sub', '0:16')], { drone: 0.6, pad: 0.6 }),
    part(8, eclipseB, { t: 'x...............' }, [tune('choir', '7:16 | 6:16 | 7:16 | 8:16 | 12:16 | 13:16 | 11:16 | 10:16'), tune('bell', '0:4 -:12 | -1:4 -:12 | 4:4 -:12 | 5:4 -:12 | 8:4 -:12 | 8:4 -:12 | 6:4 -:12 | 3:4 -:12', { level: 0.5 }), chord('sub', '0:16')], { choir: 0.6, drone: 0.5, pad: 0.6 }),
    part(8, eclipseA, { t: 'x.......x.......' },
      [tune('strings', eclipseTheme), tune('choir', '3:16 | 3:16 | 4:16 | 3:16 | 5:16 | 3:16 | 2:16 | 3:16', { level: 0.6 }), tune('mind', eclipseTheme, { level: 0.35 }), chord('sub', '0:16')], { choir: 0.5, drone: 0.5, pad: 0.6, lift: 1 }),
    part(4, '0m 8m 11m 0m', {}, [tune('strings', '12:12 15:4 | 15:16 | 14:8 11:8 | 12:16'), chord('sub', '0:16')], { drone: 1, pad: 0.7, level: 1.5 }),
  ],
};

// ---- Whispering Archive ----
const archiveTheme = '12:2 7:2 12:2 -:2 19:4 15:4 | 14:2 11:2 14:2 -:2 11:8 | 8:2 3:2 8:2 -:2 11:4 15:4 | 14:2 11:2 6:2 -:2 2:8 | 15:2 12:2 15:2 -:2 24:4 19:4 | 18:2 14:2 18:2 -:2 14:8 | 11:2 8:2 11:2 -:2 15:4 20:4 | 14:2 11:2 7:2 -:2 2:8';
const archiveA = '0m 11m 8m 11m 0m 11m 8m 7M';
const archiveB = '4m 4m 8m 8m 2m 2m 7M 7M';
const pages: Drums = { h: 'x..x..x...x.x...', k: 'x...............', g: '.........x......' };
const leaf = '0:2 7:2 12:2 7:2 -:8';

const whisperingArchive: Piece = {
  ...violet('Whispering Archive', 88, -1, 16, 0.2),
  sections: [
    part(4, '0m 11m 8m 7M', { h: 'x..x..x...x.x...' }, [chord('clean', leaf, { level: 0.8 })], { pad: 0.5, drone: 0.3, level: 1.5 }),
    part(8, archiveA, pages, [tune('piano', archiveTheme), chord('clean', leaf, { level: 0.6 }), chord('sub', '0:8 -:4 0:4')], { pad: 0.5 }),
    part(8, archiveB, { ...pages, r: '....x.......x...' }, [tune('mind', '11:16 | 16:16 | 15:16 | 11:16 | 14:16 | 17:16 | 14:16 | 11:16'), chord('clean', leaf, { level: 0.6 }), chord('sub', '0:8 -:4 0:4')], { pad: 0.5, choir: 0.3 }),
    part(8, archiveA, { h: 'x..x..x...x.x...', k: 'x.......x.......', r: '....x.......x...', g: '.........x......' },
      [tune('piano', archiveTheme), tune('bell', archiveTheme, { up: -24, level: 0.4 }), tune('mind', '3:16 | 2:16 | 3:16 | 2:16 | 3:16 | 2:16 | 3:16 | 2:16', { up: 12, level: 0.4 }), chord('sub', '0:8 -:4 0:4')], { pad: 0.5, fill: true }),
    part(4, '8m 2m 4m 7M', { g: '..x.....x.......' }, [tune('choir', '15:16 | 14:16 | 16:16 | 14:16'), chord('sub', '0:16')], { choir: 0.8, drone: 0.5, pad: 0.6, level: 1.3 }),
    part(8, archiveB, { h: 'x..x..x...x.x...', k: 'x.......x.......', r: '....x.......x...', g: '.........x......' },
      [tune('mind', '11:16 | 16:16 | 15:16 | 11:16 | 14:16 | 17:16 | 14:16 | 11:16'), tune('piano', '4:2 7:2 11:2 -:2 16:4 11:4 | 19:2 16:2 11:2 -:2 7:8 | 8:2 11:2 15:2 -:2 20:4 15:4 | 23:2 20:2 15:2 -:2 11:8 | 5:2 9:2 14:2 -:2 17:4 14:4 | 21:2 17:2 14:2 -:2 9:8 | 7:2 11:2 14:2 -:2 19:4 14:4 | 23:2 19:2 14:2 -:2 11:8', { level: 0.7 }), chord('clean', leaf, { level: 0.5 }), chord('sub', '0:8 -:4 0:4')],
      { pad: 0.5, choir: 0.4, lift: 2 }),
    part(4, '0m 11m 7M 0m', { h: end('x..x..x...x.x...', 3, rest(1)) }, [tune('piano', '12:2 7:2 12:2 -:2 19:4 15:4 | 14:2 11:2 14:2 -:2 11:8 | 14:2 11:2 7:2 -:2 2:8 | 0:16'), chord('clean', leaf, { level: 0.6 })], { pad: 0.5, level: 1.3 }),
  ],
};

// ---- The Seventh Door ----
const doorOrgan = '0:2 7:2 12:2 7:2 0:2 7:2 13:2';
const doorTheme = '12:8 7:6 | 13:8 8:6 | 15:8 12:6 | 13:8 18:6 | 19:8 15:6 | 20:8 16:6 | 15:8 11:6 | 14:14';
const doorSecond = '13:4 18:4 21:6 | 18:14 | 15:4 18:4 22:6 | 15:14 | 20:4 23:4 27:6 | 23:14 | 19:4 23:4 26:6 | 23:14';
const doorMelody = '12:2 15:2 19:4 15:6 | 13:2 16:2 20:4 16:6 | 15:2 19:2 24:4 19:6 | 18:2 21:2 25:4 21:6 | 19:2 24:2 27:4 24:6 | 20:2 25:2 28:4 25:6 | 23:2 20:2 15:4 11:6 | 19:4 14:4 11:6';
const doorA = '0m 1m 0m 6m 0m 1m 8m 7M';
const doorB = '6m 6m 3m 3m 8m 8m 7M 7M';
const rite: Drums = { t: 'x.......x.....', g: '....x.....x...', k: 'x.............' };

const seventhDoor: Piece = {
  ...violet('The Seventh Door', 100, 4, 14),
  sections: [
    part(4, '0m 1m 0m 7M', {}, [chord('organ', doorOrgan, { level: 0.7 })], { drone: 0.8, pad: 0.4, level: 1.5 }),
    part(8, doorA, { t: 'x.............' }, [tune('choir', doorTheme), chord('organ', doorOrgan, { level: 0.5 }), chord('sub', '0:14')], { drone: 0.4, pad: 0.4 }),
    part(8, doorB, rite, [tune('mind', doorSecond, { up: -12 }), chord('organ', doorOrgan, { level: 0.5 }), chord('sub', '0:8 0:6')], { pad: 0.4, choir: 0.3, fill: true }),
    part(8, doorA, { ...rite, z: 'x.x.x.x.x.x.x.' }, [tune('organ', doorMelody, { up: -12 }), tune('choir', '7:14 | 8:14 | 7:14 | 9:14 | 7:14 | 8:14 | 8:14 | 11:14', { level: 0.5 }), chord('sub', '0:8 0:6')], { pad: 0.4, fill: true }),
    part(4, '0m 0m 1m 7M', { t: 'x...x...x.x.x.', w: 'x.xx.xx.xx.x.x', m: rest(3, 14) + '........x.x.xx' }, [chord('sub', '0:14')], { choir: 0.6, drone: 0.6, level: 1.3 }),
    part(8, doorB, { ...rite, z: 'x.x.x.x.x.x.x.', a: '..........x...' },
      [tune('mind', doorSecond, { up: -12 }), tune('choir', '13:14 | 9:14 | 15:14 | 10:14 | 15:14 | 11:14 | 14:14 | 11:14', { level: 0.6 }), chord('organ', doorOrgan, { level: 0.5 }), chord('sub', '0:8 0:6')], { pad: 0.4, choir: 0.5, crash: true, lift: 1 }),
    part(8, doorA, { t: 'x...x...x.....', k: 'x.......x.....', g: '....x.....x...', z: 'x.x.x.x.x.x.x.' },
      [tune('choir', doorTheme), tune('organ', doorMelody, { up: -12, level: 0.6 }), chord('sub', '0:8 0:6')], { pad: 0.4, choir: 0.6, crash: true, lift: 1 }),
    part(4, '0m 1m 7M 0m', { t: end('x.......x.....', 3, 'x.............') }, [tune('choir', '12:8 7:6 | 13:8 8:6 | 14:14 | 12:14'), chord('organ', doorOrgan, { level: 0.6 })], { drone: 0.8, pad: 0.4, level: 1.3 }),
  ],
};

// ---- Mirror Liturgy ----
const mirrorBell = '7:5 12:5 15:10 | 15:5 10:5 6:10 | 2:5 6:5 11:10 | 7:5 3:5 0:10 | 8:5 11:5 15:10 | 18:5 15:5 10:10 | 14:5 11:5 6:10 | 11:5 14:5 19:10';
const mirrorFig = '0:5 7:5 12:5 7:5';
const mirrorA = '0m 3m 11m 0m 8m 3m 11m 7M';
const mirrorB = '8m 4m 8m 4m 6m 3m 11m 7M';

const mirrorLiturgy: Piece = {
  ...violet('Mirror Liturgy', 66, 4, 20),
  sections: [
    part(4, '0m 3m 11m 0m', {}, [chord('piano', mirrorFig, { level: 0.8 })], { pad: 0.6, drone: 0.5, level: 1.6 }),
    part(8, mirrorA, { u: 'x.........x.........' }, [tune('bell', mirrorBell, { up: -24 }), chord('piano', mirrorFig, { level: 0.6 }), chord('sub', '0:10 0:10')], { pad: 0.6, drone: 0.4 }),
    part(8, mirrorB, { u: 'x.........x.........' },
      [tune('choir', '11:20 | 11:20 | 15:20 | 16:20 | 13:20 | 15:20 | 14:20 | 14:20'), tune('mind', '3:10 8:10 | 7:10 4:10 | 8:10 11:10 | 7:10 11:10 | 9:10 6:10 | 10:10 6:10 | 11:10 6:10 | 11:10 7:10', { level: 0.6 }), chord('sub', '0:20')], { choir: 0.6, pad: 0.6 }),
    part(8, mirrorA, { u: 'x.........x.........', t: 'x...................' },
      [tune('bell', mirrorBell, { up: -24 }), tune('mind', mirrorBell, { level: 0.4 }), tune('choir', '7:20 | 6:20 | 6:20 | 7:20 | 8:20 | 6:20 | 6:20 | 11:20', { level: 0.6 }), chord('piano', mirrorFig, { level: 0.5 }), chord('sub', '0:10 0:10')], { pad: 0.5, choir: 0.5, lift: 2 }),
    part(4, '0m 3m 7M 0m', {}, [tune('bell', '7:5 12:5 15:10 | 15:5 10:5 6:10 | 11:5 14:5 19:10 | 12:20', { up: -24 }), chord('piano', mirrorFig, { level: 0.6 })], { pad: 0.6, drone: 0.5, level: 1.4 }),
  ],
};

// ---- Orphan Satellite ----
const orphanHook = '19:2 -:2 15:2 -:2 12:2 -:6 | 11:2 -:2 8:2 -:2 3:2 -:6 | 18:2 -:2 23:2 -:2 26:2 -:6 | 23:4 19:4 16:8 | 24:2 -:2 19:2 -:2 15:2 -:6 | 15:2 -:2 20:2 -:2 23:2 -:6 | 25:4 21:4 18:8 | 19:4 23:4 26:8';
const orphanA = '0m 8m 11m 4m 0m 8m 6m 7M';
const orphanB = '3m 3m 11m 11m 8m 8m 7M 7M';
const drift: Drums = { k: 'x.......x..x....', h: 'x.x.x.x.x.x.x.x.', r: '....x.......x...' };

const orphanSatellite: Piece = {
  ...violet('Orphan Satellite', 112, 2),
  sections: [
    part(4, '0m 8m 11m 7M', {}, [chord('synth', '0:4 7:4 12:4 7:4', { level: 0.7 })], { pad: 0.6, drone: 0.4, level: 1.4 }),
    part(8, orphanA, drift, [chord('synth', '0:4 7:4 12:4 7:4'), chord('sub', '0:12 0:4')], { pad: 0.4, crash: true }),
    part(8, orphanA, drift, [tune('mind', orphanHook, { up: -12 }), chord('synth', '0:4 7:4 12:4 7:4', { level: 0.7 }), chord('sub', '0:12 0:4')], { pad: 0.4, fill: true }),
    part(8, orphanB, { ...drift, z: '..x...x...x...x.' }, [tune('strings', '15:16 | 10:16 | 14:16 | 18:16 | 15:16 | 20:16 | 19:16 | 14:16'), chord('mallet', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2', { level: 0.5 }), chord('sub', '0:12 0:4')], { pad: 0.4, choir: 0.3 }),
    part(4, '8m 6m 4m 7M', { g: '..x.......x.....' }, [tune('bell', '3:16 | 1:16 | 4:16 | 2:16', { level: 0.6 })], { choir: 0.7, drone: 0.6, pad: 0.6, level: 1.3 }),
    part(8, orphanA, { ...drift, c: '....x.......x...', o: '..x...x...x...x.' },
      [tune('mind', orphanHook, { up: -12 }), tune('bell', orphanHook, { up: -36, level: 0.4 }), chord('synth', '0:4 7:4 12:4 7:4', { level: 0.6 }), chord('sub', '0:12 0:4')], { pad: 0.4, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(8, orphanB, { k: 'x.......x..x....', h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' },
      [tune('strings', '15:16 | 10:16 | 14:16 | 18:16 | 15:16 | 20:16 | 19:16 | 14:16'), tune('mind', '10:8 15:8 | 18:8 15:8 | 18:8 14:8 | 11:8 6:8 | 11:8 15:8 | 20:8 23:8 | 23:8 19:8 | 26:16', { up: -12, level: 0.6 }), chord('synth', '0:4 7:4 12:4 7:4', { level: 0.5 }), chord('sub', '0:12 0:4')],
      { pad: 0.4, choir: 0.5, crash: true, fill: true }),
    part(4, '0m 8m 7M 0m', { k: end('x.......x..x....', 3, 'x...............') }, [tune('mind', '19:2 -:2 15:2 -:2 12:2 -:6 | 11:2 -:2 8:2 -:2 3:2 -:6 | 19:4 23:4 26:8 | 24:16', { up: -12 }), chord('synth', '0:4 7:4 12:4 7:4', { level: 0.6 })], { pad: 0.5, level: 1.3 }),
  ],
};

export const CHOIR_BASE: Piece[] = [
  cradleHymn, cathedralOfStatic, glassLiturgy, hollowThrone, firstContact, coldCloister, listeningDark, porcelainHours, reliquary, paleObservers,
  slowEclipse, whisperingArchive, seventhDoor, mirrorLiturgy, orphanSatellite,
];
