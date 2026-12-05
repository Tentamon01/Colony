/** The Cinder Tribunal's old base songs, from when it was Cortex Assembly: cool, clean, patient electronics, a mind at rest that never quite sleeps. */
import { chord, end, part, rest, swell, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import { cleanRoom, neuralTide } from '../opus-samples.ts';
import type { Drums } from '../score.ts';

const teal = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'teal' as const, tempo, key, meter, swing });

// ---- Idle Cognition ----
const idleArp = '0:2 7:2 14:2 7:2 12:2 7:2 14:2 19:2';
const idleTheme = '15:6 14:2 12:8 | 10:4 15:4 19:8 | 17:6 15:2 12:8 | 14:12 -:4 | 19:6 17:2 15:8 | 22:4 19:4 15:8 | 20:6 19:2 15:8 | 14:8 10:8';
const idleSecond = '12:2 15:2 20:4 15:4 12:4 | 14:2 17:2 22:4 17:4 14:4 | 15:2 19:2 24:4 19:4 15:4 | 12:12 -:4 | 20:2 24:2 27:4 24:4 20:4 | 22:2 26:2 29:4 26:4 22:4 | 24:2 20:2 17:4 20:4 24:4 | 22:8 19:8';
const idleA = '0m 3M 5m 10M 0m 3M 8M 7m';
const idle: Drums = { e: 'x......x..x.....', r: '....x.......x...', z: 'x.x.x.x.x.x.x.x.' };

const idleCognition: Piece = {
  ...teal('Idle Cognition', 90, 0),
  sections: [
    part(4, '0m 3M 5m 7m', {}, [chord('clean', idleArp, { level: 0.8 })], { pad: 0.7, level: 1.5 }),
    part(8, idleA, idle, [chord('clean', idleArp, { level: 0.7 }), chord('sub', '0:10 0:6')], { pad: 0.5 }),
    part(8, idleA, idle, [tune('mind', idleTheme), chord('clean', idleArp, { level: 0.6 }), chord('sub', '0:10 0:6')], { pad: 0.5 }),
    part(8, '8M 10M 0m 0m 8M 10M 5m 7m', { ...idle, h: '..x...x...x...x.' }, [tune('piano', idleSecond, { up: -12 }), chord('clean', idleArp, { level: 0.5 }), chord('sub', '0:8 0:8')], { pad: 0.4, fill: true }),
    part(4, '5m 10M 8M 7m', {}, [tune('bell', '0:8 5:8 | 2:8 5:8 | 3:8 0:8 | 2:16', { level: 0.7 })], { choir: 0.6, pad: 0.8, level: 1.3 }),
    part(8, idleA, { ...idle, h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' },
      [tune('mind', idleTheme), tune('piano', idleTheme, { level: 0.4 }), tune('bell', '-:8 3:8 | -:8 3:8 | -:8 0:8 | -:8 2:8 | -:8 7:8 | -:8 7:8 | -:8 3:8 | -:8 2:8', { level: 0.5 }), chord('clean', idleArp, { level: 0.5 }), chord('sub', '0:10 0:6')],
      { pad: 0.5, choir: 0.3, crash: true, lift: 2 }),
    part(4, '0m 3M 7m 0m', {}, [tune('mind', '15:6 14:2 12:8 | 10:4 15:4 19:8 | 14:8 10:8 | 12:16'), chord('clean', idleArp, { level: 0.6 })], { pad: 0.7, level: 1.3 }),
  ],
};

// ---- Glass Corridor ----
const corridorRun = '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2 14:2 12:2';
const corridorTheme = '12:8 15:4 19:8 | 20:8 15:4 12:8 | 17:8 20:4 24:8 | 23:12 19:8 | 24:8 19:4 15:8 | 15:8 20:4 24:8 | 22:8 19:4 15:8 | 14:12 11:8';
const corridorSecond = '3:6 7:6 10:8 | 14:6 10:6 5:8 | 8:6 12:6 17:8 | 15:12 12:8 | 15:6 19:6 22:8 | 22:6 17:6 14:8 | 20:6 15:6 12:8 | 11:12 14:8';
const corridorA = '0m 8M 5m 7M 0m 8M 3M 7M';
const corridor: Drums = { k: 'x.........x.........', r: '.....x.........x....', z: 'x.x.x.x.x.x.x.x.x.x.' };

const glassCorridor: Piece = {
  ...teal('Glass Corridor', 100, 5, 20),
  sections: [
    part(4, '0m 8M 5m 7M', {}, [chord('mallet', corridorRun, { level: 0.8 })], { pad: 0.5, level: 1.5 }),
    part(8, corridorA, { z: 'x.x.x.x.x.x.x.x.x.x.' }, [tune('bell', corridorTheme, { up: -24 }), chord('mallet', corridorRun, { level: 0.6 }), chord('sub', '0:10 0:10')], { pad: 0.5 }),
    part(8, '3M 10M 5m 0m 3M 10M 8M 7M', corridor, [tune('piano', corridorSecond), chord('mallet', corridorRun, { level: 0.6 }), chord('sub', '0:10 0:10')], { pad: 0.4, fill: true }),
    part(4, '5m 8M 0m 7M', {}, [tune('mind', '12:20 | 12:20 | 15:20 | 14:20'), chord('sub', '0:20')], { choir: 0.6, pad: 0.8, level: 1.3 }),
    part(8, corridorA, { ...corridor, h: '..x...x...x...x...x.' },
      [tune('bell', corridorTheme, { up: -24 }), tune('piano', corridorTheme, { up: -12, level: 0.45 }), tune('mind', '3:20 | 3:20 | 0:20 | -1:20 | 3:20 | 3:20 | 3:20 | 2:20', { up: 12, level: 0.5 }), chord('mallet', corridorRun, { level: 0.5 }), chord('sub', '0:10 0:10')],
      { pad: 0.4, choir: 0.3, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', {}, [tune('bell', '12:8 15:4 19:8 | 20:8 15:4 12:8 | 14:12 11:8 | 12:20', { up: -24 }), chord('mallet', corridorRun, { level: 0.6 })], { pad: 0.6, level: 1.3 }),
  ],
};

// ---- Copper Dreams ----
const copperBass = '0:3 0:3 7:2 -:2 12:2 10:2 7:2';
const copperComp = '-:2 12:2 -:4 7:2 12:2 -:4';
const copperTheme = '12:3 15:3 19:6 17:2 15:2 | 14:6 17:2 21:8 | 19:3 22:3 19:6 15:4 | 17:12 -:4 | 24:3 22:3 19:6 15:4 | 17:6 14:2 9:8 | 10:4 14:4 17:8 | 21:8 17:4 12:4';
const copperSecond = '21:4 17:4 12:8 | 19:4 15:4 10:8 | 17:4 14:4 22:8 | 19:12 -:4 | 24:4 21:4 17:8 | 22:4 19:4 15:8 | 17:4 21:4 26:8 | 22:8 19:8';
const copperSolo = '12:2 15:2 19:2 22:2 24:4 19:4 | 21:2 17:2 14:2 17:2 21:8 | 22:2 19:2 15:2 19:2 22:4 27:4 | 24:4 21:4 17:8 | 19:2 22:2 24:2 27:2 31:8 | 29:4 26:4 21:8 | 26:2 22:2 17:2 14:2 17:8 | 21:4 24:4 17:8';
const copperA = '0m 2m 3M 5M 0m 2m 10M 5M';
const copper: Drums = { k: 'x.......x.x.....', r: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

const copperDreams: Piece = {
  ...teal('Copper Dreams', 86, -3, 16, 0.22),
  sections: [
    part(4, '0m 2m 3M 5M', { h: 'x.x.x.x.x.x.x.x.' }, [chord('piano', copperComp, { level: 0.7 }), chord('synth', copperBass)], { pad: 0.4, level: 1.4 }),
    part(8, copperA, copper, [tune('piano', copperTheme), chord('clean', copperComp, { level: 0.6 }), chord('synth', copperBass)], { pad: 0.3 }),
    part(8, '5M 3M 10M 0m 5M 3M 2m 7m', { ...copper, z: '..x...x...x...x.' }, [tune('clean', copperSecond), chord('piano', copperComp, { level: 0.5 }), chord('synth', copperBass)], { pad: 0.4, fill: true }),
    part(8, copperA, { k: 'x.....x.x.x.....', r: '....x.......x...', h: 'x.xxx.x.x.xxx.x.' }, [tune('mind', copperSolo, { up: -12 }), chord('piano', copperComp, { level: 0.5 }), chord('synth', copperBass)], { pad: 0.3, fill: true }),
    part(4, '10M 5M 3M 7m', { r: '....x.......x...' }, [tune('bell', '2:16 | 0:16 | 3:16 | 2:16', { level: 0.7 }), chord('synth', '0:16')], { pad: 0.7, choir: 0.4, level: 1.3 }),
    part(8, copperA, { ...copper, c: '....x.......x...' },
      [tune('piano', copperTheme), tune('clean', copperTheme, { level: 0.5 }), tune('mind', '7:16 | 5:16 | 7:16 | 9:16 | 7:16 | 9:16 | 5:16 | 9:16', { level: 0.45 }), chord('synth', copperBass)], { pad: 0.4, crash: true, lift: 2 }),
    part(4, '0m 2m 5M 0m', { h: end('x.x.x.x.x.x.x.x.', 3, rest(1)) }, [tune('piano', '12:3 15:3 19:6 17:2 15:2 | 14:6 17:2 21:8 | 21:8 17:4 12:4 | 12:16'), chord('synth', `${copperBass} | ${copperBass} | ${copperBass} | 0:4 -:12`)], { pad: 0.5, level: 1.3 }),
  ],
};

// ---- Memory Index ----
const indexRun = '0:2 7:2 12:2 14:2 12:2 7:2';
const indexTheme = '16:4 19:4 24:4 | 21:8 16:4 | 21:4 24:4 29:4 | 26:8 23:4 | 28:4 24:4 19:4 | 24:6 21:2 16:4 | 17:4 21:4 26:4 | 23:12';
const indexSecond = '9:6 12:2 17:4 | 16:6 12:2 7:4 | 12:6 17:2 21:4 | 19:8 14:4 | 16:6 21:2 24:4 | 23:6 19:2 16:4 | 17:4 21:4 24:4 | 23:6 26:6';
const indexA = '0M 9m 5M 7M 0M 9m 2m 7M';
const indexPulse = '0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 12:1 19:1';
const waltz: Drums = { k: 'x...........', r: '....x...x...', z: 'x.x.x.x.x.x.' };

const memoryIndex: Piece = {
  ...teal('Memory Index', 104, 2, 12),
  sections: [
    part(4, '0M 9m 5M 7M', {}, [chord('mallet', indexRun, { level: 0.8 })], { pad: 0.5, level: 1.5 }),
    part(8, indexA, { z: 'x.x.x.x.x.x.' }, [tune('bell', indexTheme, { up: -24 }), chord('mallet', indexRun, { level: 0.6 }), chord('sub', '0:12')], { pad: 0.4 }),
    part(8, '5M 0M 5M 7M 9m 4m 5M 7M', waltz, [tune('piano', indexSecond), chord('mallet', indexRun, { level: 0.6 }), chord('sub', '0:8 7:4')], { pad: 0.4, fill: true }),
    part(8, indexA, waltz, [tune('piano', indexTheme, { up: -12 }), tune('bell', '4:12 | 4:12 | 5:12 | 2:12 | 7:12 | 9:12 | 5:12 | 2:12', { up: -12, level: 0.5 }), chord('mallet', indexRun, { level: 0.5 }), chord('sub', '0:12')], { pad: 0.4 }),
    part(8, '9m 4m 5M 0M 9m 4m 2m 7M', { ...waltz, h: '..x...x...x.' }, [tune('mind', '12:12 | 11:12 | 12:12 | 16:12 | 16:12 | 19:12 | 17:12 | 14:12'), chord('pulse', indexPulse, { level: 0.7 }), chord('sub', '0:12')], { pad: 0.4, choir: 0.3, fill: true }),
    part(8, '5M 0M 5M 7M 9m 4m 5M 7M', { ...waltz, h: '..x...x...x.', e: 'x.....x.....' },
      [tune('piano', indexSecond), tune('mind', '9:12 | 7:12 | 9:12 | 11:12 | 12:12 | 11:12 | 12:12 | 14:12', { level: 0.5 }), chord('pulse', indexPulse, { level: 0.5 }), chord('sub', '0:8 7:4')], { pad: 0.4, fill: true }),
    part(4, '5M 7M 5M 7M', {}, [chord('mallet', indexRun, { level: 0.7 }), tune('bell', '9:12 | 11:12 | 12:12 | 14:12', { level: 0.6 })], { choir: 0.6, pad: 0.7, level: 1.3 }),
    part(8, indexA, { ...waltz, h: '..x...x...x.', c: '......x.....' },
      [tune('bell', indexTheme, { up: -24 }), tune('piano', indexTheme, { up: -12, level: 0.45 }), chord('pulse', indexPulse, { level: 0.5 }), chord('mallet', indexRun, { level: 0.5 }), chord('sub', '0:12')], { pad: 0.4, choir: 0.3, crash: true, lift: 2 }),
    part(4, '0M 5M 7M 0M', {}, [tune('bell', '16:4 19:4 24:4 | 21:4 24:4 29:4 | 23:12 | 24:12', { up: -24 }), chord('mallet', indexRun, { level: 0.6 })], { pad: 0.6, level: 1.3 }),
  ],
};

// ---- Induction Hum ----
const humPulse = '0:2 -:2 12:2 -:2 7:2 -:2 12:2 -:2';
const humTheme = '7:16 | 12:8 15:8 | 15:12 12:4 | 8:16 | 8:8 12:8 | 17:16 | 17:8 13:8 | 13:16';
const humSecond = '15:4 -:4 10:4 -:4 | 19:4 -:4 15:8 | 17:4 -:4 14:4 -:4 | 22:4 -:4 17:8 | 20:4 -:4 15:4 -:4 | 24:4 -:4 20:8 | 23:4 -:4 19:4 -:4 | 14:16';
const humA = '0m 0m 8M 8M 5m 5m 1M 1M';
const hum: Drums = { g: '......x.......x.', e: 'x...............' };

const inductionHum: Piece = {
  ...teal('Induction Hum', 76, -5),
  sections: [
    part(4, '0m 0m 8M 1M', { g: rest(3) + '..........x...x.' }, [chord('sub', '0:16')], { drone: 0.9, pad: 0.6, level: 1.6 }),
    part(8, humA, hum, [tune('mind', humTheme), chord('pulse', humPulse, { level: 0.6 }), chord('sub', '0:16')], { drone: 0.5, pad: 0.5 }),
    part(8, '3M 3M 10M 10M 8M 8M 7M 7M', { e: 'x.....x...x.....', r: '....x.......x...', g: '......x.......x.' },
      [tune('piano', humSecond), chord('pulse', humPulse, { level: 0.5 }), chord('sub', '0:8 0:8')], { drone: 0.4, pad: 0.4, fill: true }),
    part(4, '0m 8M 5m 1M', { g: '..x.......x.....' }, [tune('bell', '0:8 3:8 | 3:8 0:8 | 0:16 | 1:16', { level: 0.6 })], { choir: 0.7, drone: 0.7, pad: 0.6, level: 1.3 }),
    part(8, humA, { e: 'x.....x...x.....', r: '....x.......x...', g: '......x.......x.', z: 'x.x.x.x.x.x.x.x.' },
      [tune('mind', humTheme), tune('piano', humTheme, { level: 0.4 }), chord('pulse', humPulse, { level: 0.5 }), chord('sub', '0:16')], { choir: 0.4, pad: 0.5 }),
    part(8, '3M 3M 10M 10M 8M 8M 7M 7M', { e: 'x.....x...x.....', c: '....x.......x...', h: '..x...x...x...x.', g: '......x.......x.' },
      [tune('piano', humSecond), tune('mind', '7:16 | 10:16 | 10:16 | 5:16 | 8:16 | 12:16 | 11:16 | 14:16', { level: 0.6 }), chord('pulse', humPulse, { level: 0.5 }), chord('sub', '0:8 0:8')], { choir: 0.5, pad: 0.4, crash: true, lift: 3 }),
    part(4, '0m 8M 1M 0m', {}, [tune('mind', '7:16 | 15:12 12:4 | 13:16 | 12:16'), chord('sub', '0:16')], { drone: 0.9, pad: 0.6, level: 1.4 }),
  ],
};

// ---- The Patient Machine ----
const machineSeq = '0:1 0:1 12:1 0:1 0:1 7:1 0:1 12:1 0:1 0:1 12:1 0:1 10:1 0:1 7:1 0:1';
const machineBass = '0:4 0:2 0:2 -:2 0:2 7:2 0:2';
const machineTheme = '7:4 12:4 15:6 14:2 | 12:12 -:4 | 8:4 12:4 17:6 15:2 | 12:12 -:4 | 15:4 20:4 24:6 22:2 | 20:12 -:4 | 17:4 22:4 26:6 24:2 | 22:8 17:8';
const machineA = '0m 0m 5m 5m 8M 8M 10M 10M';
const machine: Drums = { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' };

const patientMachine: Piece = {
  ...teal('The Patient Machine', 104, 1),
  sections: [
    part(4, '0m 0m 5m 5m', {}, [chord('pulse', machineSeq, { level: 0.8 })], { pad: 0.4, level: 1.5 }),
    part(8, machineA, machine, [chord('pulse', machineSeq, { level: 0.7 }), chord('synth', machineBass)], { pad: 0.3, crash: true }),
    part(8, machineA, machine, [tune('lead', machineTheme, { up: -12 }), chord('pulse', machineSeq, { level: 0.6 }), chord('synth', machineBass)], { pad: 0.3, fill: true }),
    part(8, '3M 3M 10M 10M 5m 5m 7M 7M', { ...machine, z: 'x.x.x.x.x.x.x.x.' },
      [tune('mind', '7:16 | 10:16 | 10:16 | 5:16 | 8:16 | 12:16 | 11:16 | 14:16'), chord('mallet', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2', { level: 0.6 }), chord('synth', machineBass)], { pad: 0.4, fill: true }),
    part(4, '8M 10M 5m 7M', { h: '..x...x...x...x.' }, [chord('pulse', machineSeq), tune('choir', '12:16 | 14:16 | 12:16 | 11:16')], { choir: 0.8, pad: 0.6, level: 1.2 }),
    part(8, machineA, { ...machine, z: 'x.x.x.x.x.x.x.x.', g: '..............x.' },
      [tune('lead', machineTheme, { up: -12 }), tune('bell', machineTheme, { up: -24, level: 0.4 }), chord('pulse', machineSeq, { level: 0.5 }), chord('synth', machineBass)], { pad: 0.3, choir: 0.3, crash: true, fill: true }),
    part(8, '3M 3M 10M 10M 5m 5m 7M 7M', { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      [tune('mind', '7:16 | 10:16 | 10:16 | 5:16 | 8:16 | 12:16 | 11:16 | 14:16'), tune('lead', '15:4 19:4 22:8 | 22:4 19:4 15:8 | 17:4 22:4 26:8 | 22:12 -:4 | 20:4 24:4 17:8 | 20:4 17:4 12:8 | 19:4 23:4 26:8 | 23:12 -:4', { up: -12, level: 0.7 }), chord('synth', machineBass)],
      { pad: 0.4, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 5m 10M 0m', { k: end('x...x...x...x...', 3, 'x...............') }, [tune('lead', '7:4 12:4 15:6 14:2 | 8:4 12:4 17:6 15:2 | 17:4 22:4 14:8 | 12:4 -:12', { up: -12 }), chord('pulse', machineSeq, { level: 0.6 })], { pad: 0.4, level: 1.3 }),
  ],
};

// ---- Soft Interrogation ----
const askArp = '0:2 7:2 13:2 7:2 0:2 7:2 12:2';
const askTheme = '12:2 -:2 13:2 -:2 12:6 | 13:2 -:2 17:2 -:2 13:6 | 15:2 -:2 18:2 -:2 15:6 | 17:2 -:2 13:2 -:2 8:6 | 19:2 -:2 15:2 -:2 12:6 | 20:2 -:2 17:2 -:2 13:6 | 20:2 -:2 15:2 -:2 12:6 | 11:6 14:8';
const askLong = '12:14 | 13:14 | 15:14 | 17:14 | 15:14 | 13:14 | 12:14 | 11:14';
const askA = '0m 1M 3m 1M 0m 1M 8M 7M';
const ask: Drums = { r: '....x.....x...', g: '..x......x....', e: 'x.......x.....', z: 'x.x.x.x.x.x.x.' };

const softInterrogation: Piece = {
  ...teal('Soft Interrogation', 92, -2, 14),
  sections: [
    part(4, '0m 1M 0m 7M', { g: '..x......x....' }, [chord('clean', askArp, { level: 0.8 })], { pad: 0.5, drone: 0.4, level: 1.5 }),
    part(8, askA, { r: '....x.....x...', g: '..x......x....' }, [tune('piano', askTheme), chord('sub', '0:14')], { pad: 0.5, drone: 0.3 }),
    part(8, '8M 1M 8M 1M 3m 1M 0m 7M', ask, [tune('mind', askLong), chord('clean', askArp, { level: 0.6 }), chord('sub', '0:8 0:6')], { pad: 0.4, fill: true }),
    part(8, askA, ask, [tune('piano', askTheme), tune('mind', askTheme, { level: 0.4 }), tune('bell', '0:14 | 1:14 | 3:14 | 1:14 | 0:14 | 1:14 | 0:14 | -1:14', { level: 0.5 }), chord('clean', askArp, { level: 0.5 }), chord('sub', '0:8 0:6')], { pad: 0.4 }),
    part(4, '0m 0m 1M 0m', { g: 'x.x...x..x.x..', e: 'x.............' }, [chord('sub', '0:14')], { choir: 0.7, drone: 0.7, pad: 0.4, level: 1.3 }),
    part(8, '8M 1M 8M 1M 3m 1M 0m 7M', { ...ask, c: '....x.....x...', h: '..x...x...x...' },
      [tune('mind', askLong), tune('piano', '15:2 -:2 20:2 -:2 15:6 | 17:2 -:2 20:2 -:2 13:6 | 20:2 -:2 15:2 -:2 12:6 | 13:2 -:2 17:2 -:2 20:6 | 18:2 -:2 15:2 -:2 10:6 | 17:2 -:2 13:2 -:2 8:6 | 15:2 -:2 12:2 -:2 7:6 | 11:6 14:8', { level: 0.7 }), chord('clean', askArp, { level: 0.5 }), chord('sub', '0:8 0:6')],
      { choir: 0.4, pad: 0.4, crash: true, lift: 1 }),
    part(4, '0m 1M 7M 0m', { g: end('..x......x....', 3, rest(1, 14)) }, [tune('piano', '12:2 -:2 13:2 -:2 12:6 | 13:2 -:2 17:2 -:2 13:6 | 11:6 14:8 | 12:14'), chord('clean', askArp, { level: 0.6 })], { pad: 0.5, drone: 0.4, level: 1.3 }),
  ],
};

// ---- Lattice Bloom ----
const bloomArp = '0:1 7:1 12:1 7:1 14:1 12:1 7:1 12:1 0:1 7:1 12:1 7:1 19:1 12:1 7:1 12:1';
const bloomTheme = '12:2 14:2 17:4 21:4 17:4 | 16:6 14:2 12:8 | 14:2 16:2 19:4 23:4 19:4 | 21:12 -:4 | 24:2 21:2 17:4 21:4 24:4 | 19:6 16:2 12:8 | 14:4 19:4 23:4 26:4 | 23:12 -:4';
const bloomSecond = '14:4 17:4 21:8 | 21:4 17:4 12:8 | 16:4 21:4 24:8 | 19:12 16:4 | 17:4 21:4 26:8 | 24:4 21:4 17:8 | 19:4 23:4 26:8 | 23:16';
const bloomA = '5M 0M 7M 9m 5M 0M 7M 7M';
const bloom: Drums = { k: 'x...x...x...x...', h: '..x...x...x...x.', c: '....x.......x...', z: 'x.x.x.x.x.x.x.x.' };

const latticeBloom: Piece = {
  ...teal('Lattice Bloom', 118, 4),
  sections: [
    part(4, '5M 0M 7M 7M', { z: 'x.x.x.x.x.x.x.x.' }, [chord('pulse', bloomArp, { level: 0.8 })], { pad: 0.6, level: 1.4 }),
    part(8, bloomA, bloom, [chord('pulse', bloomArp, { level: 0.7 }), chord('sub', '0:6 0:2 -:4 0:4')], { pad: 0.4, crash: true }),
    part(8, bloomA, bloom, [tune('lead', bloomTheme, { up: -12 }), chord('pulse', bloomArp, { level: 0.6 }), chord('sub', '0:6 0:2 -:4 0:4')], { pad: 0.4, fill: true }),
    part(8, '2m 5M 9m 0M 2m 5M 7M 7M', { ...bloom, o: '..x...x...x...x.' },
      [tune('mallet', bloomSecond), tune('bell', '2:16 | 0:16 | 4:16 | 4:16 | 5:16 | 5:16 | 2:16 | 2:16', { level: 0.5 }), chord('pulse', bloomArp, { level: 0.5 }), chord('sub', '0:8 0:8')], { pad: 0.4, fill: true }),
    part(4, '9m 5M 0M 7M', { z: 'x.x.x.x.x.x.x.x.', k: 'x...............' }, [tune('mind', '12:16 | 12:16 | 16:16 | 14:16'), chord('pulse', bloomArp, { level: 0.6 })], { choir: 0.6, pad: 0.7, level: 1.2 }),
    part(8, bloomA, { ...bloom, g: '..............x.' },
      [tune('lead', bloomTheme, { up: -12 }), tune('mallet', bloomTheme, { up: -12, level: 0.5 }), chord('pulse', bloomArp, { level: 0.5 }), chord('sub', '0:6 0:2 -:4 0:4')], { pad: 0.4, choir: 0.3, crash: true, fill: true }),
    part(8, '2m 5M 9m 0M 2m 5M 7M 7M', { k: 'x...x...x...x...', h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...', o: '..x...x...x...x.' },
      [tune('mallet', bloomSecond), tune('lead', bloomSecond, { up: -12, level: 0.6 }), chord('pulse', bloomArp, { level: 0.5 }), chord('sub', '0:8 0:8')], { pad: 0.4, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '5M 0M 7M 0M', { z: end('x.x.x.x.x.x.x.x.', 3, rest(1)) }, [tune('lead', '12:2 14:2 17:4 21:4 17:4 | 16:6 14:2 12:8 | 14:4 19:4 23:8 | 24:16', { up: -12 }), chord('pulse', bloomArp, { level: 0.6 })], { pad: 0.5, level: 1.3 }),
  ],
};

// ---- Sleep Study ----
const sleepTheme = '16:16 | 17:8 12:8 | 16:12 12:4 | 17:8 21:8 | 19:12 16:4 | 21:8 17:8 | 17:8 14:8 | 14:16';
const sleepBells = '12:4 -:4 16:4 -:4 | 12:4 -:4 17:4 -:4 | 12:4 -:4 19:4 -:4 | 11:4 -:4 14:4 -:4 | 16:4 -:4 21:4 -:4 | 17:4 -:4 21:4 -:4 | 14:4 -:4 17:4 -:4 | 11:4 -:4 19:4 -:4';
const sleepA = '0M 5M 9m 5M 0M 5M 2m 7M';
const cradle = '0:4 7:4 12:4 7:4';

const sleepStudy: Piece = {
  ...teal('Sleep Study', 64, -1),
  sections: [
    part(4, '0M 5M 2m 7M', {}, [chord('piano', cradle, { up: -12, level: 0.8 })], { pad: 0.6, level: 1.6 }),
    part(8, sleepA, {}, [tune('mind', sleepTheme), chord('piano', cradle, { up: -12, level: 0.6 }), chord('sub', '0:16', { level: 0.6 })], { pad: 0.6 }),
    part(8, '9m 5M 0M 7M 9m 5M 2m 7M', { r: '............x...' },
      [tune('bell', sleepBells, { up: -24 }), tune('mind', '4:16 | 5:16 | 7:16 | 7:16 | 9:16 | 9:16 | 5:16 | 2:16', { level: 0.5 }), chord('piano', cradle, { up: -12, level: 0.5 }), chord('sub', '0:16', { level: 0.6 })], { pad: 0.6 }),
    part(4, '5M 2m 5M 7M', {}, [chord('sub', '0:16', { level: 0.7 })], { choir: 0.7, drone: 0.6, pad: 0.8, level: 1.5 }),
    part(8, sleepA, { e: 'x...............', u: '........x.......' },
      [tune('mind', sleepTheme), tune('bell', '12:4 -:4 16:4 -:4 | 12:4 -:4 17:4 -:4 | 12:4 -:4 16:4 -:4 | 9:4 -:4 17:4 -:4 | 16:4 -:4 19:4 -:4 | 17:4 -:4 21:4 -:4 | 14:4 -:4 17:4 -:4 | 11:4 -:4 14:4 -:4', { up: -24, level: 0.5 }),
        chord('piano', cradle, { up: -12, level: 0.5 }), chord('sub', '0:16')], { pad: 0.6, choir: 0.3, lift: 2 }),
    part(4, '0M 5M 7M 0M', {}, [tune('mind', '16:16 | 17:8 21:8 | 14:16 | 12:16'), chord('piano', cradle, { up: -12, level: 0.6 })], { pad: 0.7, level: 1.5 }),
  ],
};

// ---- Calibration ----
const calAcid = '0:1 0:1 12:1 -:1 0:1 7:1 -:1 0:1 12:1 0:1 -:1 10:1 0:1 -:1 7:1 0:1';
const calStab = '-:2 12:2 -:2 12:2 -:2 12:2 -:2 12:2';
const calHook = '15:4 12:4 7:8 | -:4 12:2 15:2 19:8 | 15:4 10:4 7:8 | -:4 10:2 15:2 22:8 | 20:4 15:4 12:8 | -:4 15:2 20:2 24:8 | 22:4 19:4 14:8 | -:4 19:2 22:2 26:8';
const calSecond = '17:2 -:2 17:2 -:2 20:4 17:4 | 24:8 20:8 | 17:2 -:2 17:2 -:2 22:4 17:4 | 26:8 22:8 | 19:2 -:2 19:2 -:2 22:4 19:4 | 27:8 22:8 | 23:2 -:2 23:2 -:2 26:4 23:4 | 31:8 26:8';
const calA = '0m 0m 3M 3M 8M 8M 7m 7m';
const lab: Drums = { e: 'x...x...x...x...', h: '..x...x...x...x.', c: '....x.......x...', g: '...............x' };

const calibration: Piece = {
  ...teal('Calibration', 124, 3),
  sections: [
    part(4, '0m 0m 3M 7m', { e: 'x...x...x...x...' }, [chord('acid', calAcid, { level: 0.8 })], { pad: 0.3, level: 1.4 }),
    part(8, calA, lab, [chord('acid', calAcid), chord('pulse', calStab, { level: 0.6 })], { pad: 0.3, crash: true }),
    part(8, calA, lab, [tune('mind', calHook, { up: -12 }), chord('acid', calAcid, { level: 0.8 }), chord('pulse', calStab, { level: 0.5 })], { pad: 0.3, fill: true }),
    part(8, '5m 5m 10M 10M 3M 3M 7M 7M', { ...lab, h: 'xxxxxxxxxxxxxxxx' }, [tune('lead', calSecond, { up: -12 }), chord('acid', calAcid, { level: 0.7 }), chord('sub', '0:4 0:4 0:4 0:4')], { pad: 0.3, fill: true }),
    part(4, '8M 8M 7m 7m', { h: '..x...x...x...x.', c: swell.replace(/x/g, 'o') }, [chord('pulse', calStab), tune('choir', '15:16 | 12:16 | 14:16 | 10:16')], { choir: 0.8, pad: 0.6, level: 1.2 }),
    part(8, calA, { ...lab, o: '..x...x...x...x.' },
      [tune('mind', calHook, { up: -12 }), tune('bell', calHook, { up: -36, level: 0.4 }), chord('acid', calAcid, { level: 0.8 }), chord('pulse', calStab, { level: 0.5 })], { pad: 0.3, choir: 0.3, crash: true, fill: true, lift: 2 }),
    part(8, '5m 5m 10M 10M 3M 3M 7M 7M', { e: 'x...x...x...x...', h: 'xxxxxxxxxxxxxxxx', c: '....x.......x...', g: '......x.......x.' },
      [tune('lead', calSecond, { up: -12 }), tune('mind', '8:16 | 12:16 | 10:16 | 14:16 | 10:16 | 7:16 | 11:16 | 14:16', { level: 0.5 }), chord('acid', calAcid, { level: 0.7 }), chord('sub', '0:4 0:4 0:4 0:4')],
      { pad: 0.3, choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 3M 7m 0m', { e: end('x...x...x...x...', 3, 'x...............') }, [tune('mind', '15:4 12:4 7:8 | 15:4 10:4 7:8 | 14:8 10:8 | 12:4 -:12', { up: -12 }), chord('acid', `${calAcid} | ${calAcid} | ${calAcid} | 0:2 -:14`)], { pad: 0.3, level: 1.2 }),
  ],
};

// ---- Quiet Laboratory ----
const labPattern = '0:2 12:2 7:2 12:2 0:2 12:2 7:2 12:2';
const labTheme = '15:4 12:4 7:8 | 8:4 12:4 17:8 | 19:6 15:2 12:8 | 14:12 10:4 | 12:4 15:4 20:8 | 17:6 15:2 12:8 | 14:4 17:4 22:8 | 19:8 23:8';
const labSecond = '15:8 19:8 | 17:8 14:8 | 12:8 17:8 | 15:16 | 19:8 22:8 | 22:6 17:2 14:8 | 15:8 20:8 | 19:16';
const labA = '0m 5m 0m 7m 8M 5m 10M 7M';

const quietLaboratory: Piece = {
  ...teal('Quiet Laboratory', 80, -4),
  sections: [
    part(4, '0m 5m 0m 7m', {}, [chord('clean', labPattern, { level: 0.8 })], { pad: 0.4, level: 1.5 }),
    part(8, labA, {}, [tune('piano', labTheme), chord('clean', labPattern, { level: 0.6 }), chord('sub', '0:16', { level: 0.7 })], { pad: 0.4 }),
    part(8, '3M 10M 5m 0m 3M 10M 8M 7M', { r: '....x.......x...', z: '..x...x...x...x.' }, [tune('mind', labSecond), chord('clean', labPattern, { level: 0.6 }), chord('sub', '0:16')], { pad: 0.4 }),
    part(8, labA, { r: '....x.......x...', z: '..x...x...x...x.', k: 'x.......x.......' },
      [tune('piano', labTheme), tune('mind', '3:16 | 5:16 | 7:16 | 7:16 | 8:16 | 8:16 | 5:16 | 7:16', { level: 0.5 }), chord('clean', labPattern, { level: 0.5 }), chord('sub', '0:16')], { pad: 0.4, fill: true }),
    part(4, '5m 10M 3M 7M', {}, [tune('bell', '0:8 5:8 | 2:8 5:8 | 3:8 7:8 | 2:16', { level: 0.7 }), chord('sub', '0:16')], { choir: 0.5, pad: 0.6, level: 1.3 }),
    part(8, '3M 10M 5m 0m 3M 10M 8M 7M', { k: 'x.......x.x.....', r: '....x.......x...', z: 'x.x.x.x.x.x.x.x.' },
      [tune('mind', labSecond), tune('piano', labSecond, { level: 0.5 }), chord('clean', labPattern, { level: 0.5 }), chord('sub', '0:8 0:8')], { pad: 0.4, choir: 0.3, crash: true, lift: 2 }),
    part(4, '0m 5m 7M 0m', {}, [tune('piano', '15:4 12:4 7:8 | 8:4 12:4 17:8 | 19:8 23:8 | 24:16', { up: -12 }), chord('clean', labPattern, { level: 0.6 })], { pad: 0.5, level: 1.4 }),
  ],
};

// ---- Frost on the Antenna ----
const frostRun = '0:3 7:3 12:3 7:3';
const frostTheme = '12:6 15:6 | 19:6 15:6 | 20:8 15:4 | 17:12 | 19:6 24:6 | 22:8 19:4 | 17:6 22:6 | 23:12';
const frostSecond = '8:4 12:4 15:4 | 10:4 14:4 17:4 | 19:8 15:4 | 12:12 | 20:4 15:4 12:4 | 22:4 17:4 14:4 | 17:4 20:4 24:4 | 23:6 19:6';
const frostA = '0m 3M 8M 5m 0m 3M 10M 7M';
const frost: Drums = { z: 'x.....x.....', r: '......x.....' };

const frostOnTheAntenna: Piece = {
  ...teal('Frost on the Antenna', 70, 6, 12),
  sections: [
    part(4, '0m 3M 8M 7M', {}, [chord('mallet', frostRun, { level: 0.8 })], { drone: 0.6, pad: 0.5, level: 1.5 }),
    part(8, frostA, frost, [tune('bell', frostTheme, { up: -24 }), chord('mallet', frostRun, { level: 0.6 }), chord('sub', '0:12')], { pad: 0.5, drone: 0.3 }),
    part(8, '8M 10M 0m 0m 8M 10M 5m 7M', { ...frost, e: 'x...........' }, [tune('piano', frostSecond, { up: -12 }), chord('mallet', frostRun, { level: 0.6 }), chord('sub', '0:12')], { pad: 0.5 }),
    part(8, '5m 0m 5m 7M 5m 0m 10M 7M', { z: 'x.x.x.x.x.x.', e: 'x.....x.....', r: '......x.....' },
      [tune('mind', '12:12 | 15:12 | 17:12 | 14:12 | 20:12 | 19:12 | 17:12 | 11:12', { up: -12 }), chord('mallet', frostRun, { level: 0.5 }), chord('sub', '0:12')], { pad: 0.5, choir: 0.4, fill: true }),
    part(8, frostA, { z: 'x.x.x.x.x.x.', e: 'x.....x.....', r: '......x.....', h: '...x.....x..' },
      [tune('bell', frostTheme, { up: -24 }), tune('mind', frostTheme, { up: -24, level: 0.45 }), chord('mallet', frostRun, { level: 0.5 }), chord('sub', '0:12')], { pad: 0.5, choir: 0.3, lift: 1 }),
    part(4, '0m 3M 7M 0m', {}, [tune('bell', '12:6 15:6 | 19:6 15:6 | 23:12 | 24:12', { up: -24 }), chord('mallet', frostRun, { level: 0.6 })], { drone: 0.6, pad: 0.5, level: 1.4 }),
  ],
};

// ---- Observation Deck ----
const deckPulse = '0:2 7:2 12:2 7:2 0:2 7:2 12:2 19:2';
const deckTheme = '12:6 16:2 19:8 | 19:6 22:2 15:8 | 17:6 21:2 24:8 | 19:12 16:4 | 24:6 23:2 19:8 | 22:6 19:2 15:8 | 17:6 22:2 26:8 | 23:12 19:4';
const deckSecond = '16:8 21:8 | 21:6 17:2 12:8 | 16:8 19:8 | 19:12 14:4 | 21:8 24:8 | 24:6 21:2 17:8 | 15:8 19:8 | 23:16';
const deckA = '0M 3M 5M 0M 0M 3M 10M 7M';
const deck: Drums = { e: 'x.......x.......', r: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

const observationDeck: Piece = {
  ...teal('Observation Deck', 98, -6),
  sections: [
    part(4, '0M 3M 5M 7M', {}, [chord('pulse', deckPulse, { level: 0.7 })], { pad: 0.8, level: 1.5 }),
    part(8, deckA, { h: 'x.x.x.x.x.x.x.x.' }, [tune('strings', deckTheme), chord('pulse', deckPulse, { level: 0.6 }), chord('sub', '0:16')], { pad: 0.5 }),
    part(8, '9m 5M 0M 7M 9m 5M 3M 7M', deck, [tune('mind', deckSecond), chord('pulse', deckPulse, { level: 0.6 }), chord('sub', '0:8 0:8')], { pad: 0.4, fill: true }),
    part(8, '5M 7M 9m 9m 5M 7M 3M 7M', { ...deck, z: 'x.x.x.x.x.x.x.x.' },
      [tune('piano', '9:4 12:4 17:8 | 14:4 19:4 23:8 | 21:4 16:4 12:8 | 24:12 -:4 | 21:4 24:4 29:8 | 26:4 23:4 19:8 | 22:4 19:4 15:8 | 14:8 11:8'), chord('pulse', deckPulse, { level: 0.5 }), chord('sub', '0:16')], { pad: 0.4, choir: 0.3 }),
    part(4, '5M 3M 10M 7M', {}, [tune('bell', '0:16 | 3:16 | 2:16 | 2:16', { level: 0.7 })], { choir: 0.7, pad: 0.8, level: 1.3 }),
    part(8, deckA, { ...deck, c: '....x.......x...' },
      [tune('strings', deckTheme), tune('mind', deckTheme, { level: 0.45 }), chord('pulse', deckPulse, { level: 0.5 }), chord('sub', '0:16')], { pad: 0.5, choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(4, '0M 3M 7M 0M', {}, [tune('strings', '12:6 16:2 19:8 | 19:6 22:2 15:8 | 23:12 19:4 | 24:16'), chord('pulse', deckPulse, { level: 0.6 })], { pad: 0.7, level: 1.4 }),
  ],
};

export const CORTEX_BASE: Piece[] = [
  neuralTide, cleanRoom, idleCognition, glassCorridor, copperDreams, memoryIndex, inductionHum, patientMachine, softInterrogation,
  latticeBloom, sleepStudy, calibration, quietLaboratory, frostOnTheAntenna, observationDeck,
];
