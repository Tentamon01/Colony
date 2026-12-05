/** Bastion Charter, battle songs: guitars, brass and field drums; disciplined, heavy and proud. */
import { chord, end, once, part, rest, swell, times, tune } from '../hand.ts';
import type { Piece } from '../hand.ts';
import { ironOath, siegeEngines } from '../opus-samples.ts';
import type { Drums } from '../score.ts';

const amber = (title: string, tempo: number, key: number, meter = 16, swing = 0) => ({ title, faction: 'amber' as const, tempo, key, meter, swing });
/** The last bar of a riff cut to one hit, for closes. */
const stop = (riff: string, bars: number) => `${times(riff, bars - 1)} | 0:4 -:12`;

// ---- Forced March ----
const marchRiff = '0:2 0:1 0:1 0:2 0:1 0:1 7:2 5:2 0:2 -:2';
const marchTheme = '12:6 15:2 19:8 | 19:4 15:4 12:8 | 15:6 12:2 8:8 | 10:4 14:4 17:8 | 12:6 15:2 19:8 | 24:6 22:2 19:8 | 20:6 17:2 12:8 | 14:8 11:4 7:4';
const marchSecond = '20:8 15:8 | 19:8 22:8 | 22:8 17:8 | 20:12 17:4 | 24:8 20:8 | 22:8 27:8 | 26:8 23:8 | 19:16';
const marchSolo = '12:2 15:2 19:2 24:2 22:2 19:2 15:4 | 12:1 15:1 19:1 24:1 27:4 24:2 19:2 15:4 | 20:2 24:2 27:2 24:2 20:4 15:4 | 22:2 26:2 29:2 26:2 22:8 | 24:4 27:4 31:8 | 31:2 29:2 27:2 24:2 27:2 24:2 19:4 | 20:2 24:2 29:2 32:2 29:4 24:4 | 26:4 23:4 19:8';
const marchA = '0m 0m 8M 10M 0m 0m 5m 7M';
const boots: Drums = { k: 'x...x...x...x...', s: '....x.......x...', b: 'x.x.x.x.x.x.x.x.' };

const forcedMarch: Piece = {
  ...amber('Forced March', 120, -3),
  sections: [
    part(4, '0m 0m 8M 7M', { b: 'x.x.x.x.x.x.x.x.', R: swell }, [chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { pad: 0.3, level: 1.4 }),
    part(8, '0m 0m 8M 10M', boots, [chord('guitar', marchRiff), chord('bass', marchRiff)], { crash: true, fill: true }),
    part(8, marchA, { ...boots, h: 'x.x.x.x.x.x.x.x.' }, [tune('brass', marchTheme), chord('guitar', marchRiff, { level: 0.8 }), chord('bass', marchRiff)], { choir: 0.3, crash: true, fill: true }),
    part(8, '8M 3M 10M 5m 8M 3M 7M 7M', { k: 'x.x...x.x.x...x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('strings', marchSecond), chord('stacc', '0:2 12:2 0:2 12:2 7:2 12:2 7:2 12:2', { level: 0.7 }), chord('guitar', '0:8 0:8', { level: 0.6 }), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.5, fill: true }),
    part(4, '5m 5m 7M 7M', { t: 'x.......x.......', b: 'x.x.x.x.x.x.x.x.' }, [tune('choir', '12:16 | 8:16 | 11:16 | 14:16'), chord('bass', '0:16')], { choir: 0.9, pad: 0.6, level: 1.2 }),
    part(8, marchA, { ...boots, h: 'x.x.x.x.x.x.x.x.' }, [tune('shred', marchSolo, { up: -12 }), chord('guitar', marchRiff, { level: 0.8 }), chord('bass', marchRiff)], { crash: true, fill: true }),
    part(8, marchA, { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', b: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('brass', marchTheme), tune('lead', marchTheme, { up: -12, level: 0.45 }), chord('guitar', marchRiff), chord('bass', marchRiff)], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { k: end('x...x...x...x...', 3, 'x...............'), b: end('x.x.x.x.x.x.x.x.', 3, rest(1)) },
      [tune('brass', '12:6 15:2 19:8 | 15:6 12:2 8:8 | 14:8 11:4 7:4 | 12:4 -:12'), chord('guitar', stop(marchRiff, 4)), chord('bass', stop(marchRiff, 4))], { crash: true }),
  ],
};

// ---- Counterbattery ----
const batteryRiff = '0:1 0:1 0:1 -:1 0:1 0:1 -:2 0:1 0:1 0:1 -:1 1:2 0:2';
const batteryTheme = '7:4 12:4 15:8 | 13:4 17:4 20:8 | 19:6 15:2 12:8 | 13:12 -:4 | 12:4 15:4 19:8 | 20:4 17:4 13:8 | 17:6 14:2 10:8 | 11:8 14:8';
const batteryStrike = '15:2 15:2 20:2 15:2 24:4 20:4 | 15:2 15:2 20:2 15:2 12:8 | 15:2 15:2 19:2 15:2 22:4 19:4 | 15:2 15:2 19:2 15:2 10:8 | 17:2 17:2 20:2 17:2 24:4 20:4 | 17:2 17:2 20:2 17:2 12:8 | 19:2 19:2 23:2 19:2 26:4 23:4 | 19:4 14:4 11:8';
const batteryA = '0m 1M 0m 1M 0m 1M 10M 7M';
const guns: Drums = { t: 'x...x...x...x...', a: '..x...x...x...x.', k: 'x.x...x.x.x...x.', s: '....x.......x...' };

const counterbattery: Piece = {
  ...amber('Counterbattery', 136, -5),
  sections: [
    part(4, '0m 0m 1M 0m', { t: 'x.....x...x.....', a: '..x.......x.....', S: once(4) }, [chord('sub', '0:16')], { pad: 0.3, choir: 0.3, level: 1.5 }),
    part(8, '0m 0m 1M 0m', guns, [chord('guitar', batteryRiff), chord('bass', batteryRiff)], { crash: true, fill: true }),
    part(8, batteryA, { ...guns, h: 'x.x.x.x.x.x.x.x.' }, [tune('brass', batteryTheme), chord('guitar', batteryRiff, { level: 0.8 }), chord('bass', batteryRiff)], { choir: 0.3, crash: true, fill: true }),
    part(8, '8M 8M 3M 3M 5m 5m 7M 7M', { k: 'x.....x.x.....x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('stacc', batteryStrike), tune('horn', '12:16 | 15:16 | 15:16 | 10:16 | 12:16 | 8:16 | 11:16 | 14:16', { level: 0.6 }), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.4, fill: true }),
    part(8, '5m 1M 5m 1M 3M 8M 7M 7M', { t: 'x.......x.......', k: 'x...x...x...x...', s: '....x.......x...', a: '..x...x...x...x.' },
      [tune('horn', '12:4 17:4 20:8 | 20:4 17:4 13:8 | 24:6 20:2 17:8 | 20:12 -:4 | 19:4 22:4 27:8 | 24:6 20:2 15:8 | 23:4 19:4 14:8 | 26:12 -:4'), chord('guitar', batteryRiff, { level: 0.6 }), chord('bass', batteryRiff)],
      { choir: 0.5, crash: true, fill: true }),
    part(4, '0m 0m 1M 7M', { t: 'x.x.x.x.x.x.x.x.', m: '..x...x...x.x.xx', S: 'x...............' + rest(3) }, [chord('sub', '0:16')], { choir: 0.7, pad: 0.4, level: 1.2 }),
    part(8, batteryA, { ...guns, h: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('brass', batteryTheme), tune('lead', batteryTheme, { level: 0.45 }), tune('stacc', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2 | 1:2 8:2 13:2 8:2 1:2 8:2 13:2 8:2 | 0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2 | 1:2 8:2 13:2 8:2 1:2 8:2 13:2 8:2 | 0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2 | 1:2 8:2 13:2 8:2 1:2 8:2 13:2 8:2 | -2:2 5:2 10:2 5:2 -2:2 5:2 10:2 5:2 | -1:2 7:2 11:2 7:2 -1:2 7:2 11:2 7:2', { level: 0.6 }), chord('guitar', batteryRiff), chord('bass', batteryRiff)],
      { choir: 0.8, crash: true, fill: true, lift: 1 }),
    part(4, '0m 1M 7M 0m', { t: end('x...x...x...x...', 3, 'x...............'), k: end('x.x...x.x.x...x.', 3, 'x...............') },
      [tune('brass', '7:4 12:4 15:8 | 13:4 17:4 20:8 | 11:8 14:8 | 12:4 -:12'), chord('guitar', stop(batteryRiff, 4)), chord('bass', stop(batteryRiff, 4))], { crash: true }),
  ],
};

// ---- Armoured Spearhead ----
const spearRiff = '0:3 0:3 0:2 -:2 0:2 12:2 10:2';
const spearTheme = '0:4 3:4 7:8 | 12:6 10:2 7:8 | 10:4 7:4 3:8 | 9:6 12:2 17:8 | 15:4 12:4 7:8 | 19:6 15:2 12:8 | 20:4 15:4 12:8 | 14:8 11:8';
const spearHook = '24:2 -:2 24:2 22:2 20:4 15:4 | 22:2 -:2 22:2 21:2 17:4 14:4 | 19:2 -:2 19:2 20:2 19:4 15:4 | 12:12 -:4 | 27:2 -:2 27:2 24:2 20:4 24:4 | 26:2 -:2 26:2 22:2 17:4 22:4 | 23:4 26:4 31:8 | 26:12 -:4';
const spearA = '0m 0m 3M 5M 0m 0m 8M 7M';
const tracks = '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2';
const armour: Drums = { k: 'x..x..x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

const armouredSpearhead: Piece = {
  ...amber('Armoured Spearhead', 128, -6),
  sections: [
    part(8, '0m 0m 3M 5M', { k: 'x..x..x.x.......', S: once(8) }, [chord('guitar', spearRiff), chord('bass', spearRiff)], { pad: 0.2, level: 1.2, crash: true }),
    part(8, spearA, armour, [tune('brass', spearTheme), chord('guitar', spearRiff, { level: 0.8 }), chord('synth', tracks, { level: 0.7 })], { choir: 0.3, crash: true, fill: true }),
    part(8, '8M 10M 0m 0m 8M 10M 7M 7M', { ...armour, h: 'xxxxxxxxxxxxxxxx' }, [tune('lead', spearHook, { up: -12 }), chord('guitar', '0:8 0:8', { level: 0.6 }), chord('synth', tracks)], { choir: 0.3, fill: true }),
    part(8, spearA, { k: 'x.........x.....', s: '........x.......', h: 'x...x...x...x...' },
      [tune('choir', '7:16 | 3:16 | 7:16 | 9:16 | 7:16 | 7:16 | 8:16 | 11:16'), chord('synth', tracks), chord('guitar', '0:16', { level: 0.5 })], { choir: 0.8, pad: 0.5, level: 1.1 }),
    part(4, '8M 8M 7M 7M', { k: 'x...x...x...x...', s: swell }, [chord('guitar', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2'), chord('synth', tracks)], { fill: true }),
    part(8, spearA, { k: 'x.xxx.x.x.xxx.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', S: once(8) },
      [tune('brass', spearTheme), tune('lead', spearTheme, { level: 0.45 }), chord('guitar', spearRiff), chord('synth', tracks)], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(8, '8M 10M 0m 0m 8M 10M 7M 7M', { k: 'x.xxx.x.x.xxx.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('lead', spearHook, { up: -12 }), tune('brass', spearHook, { up: -24, level: 0.5 }), chord('guitar', spearRiff), chord('synth', tracks)], { choir: 0.8, crash: true, fill: true, lift: 2 }),
    part(4, '0m 3M 7M 0m', { k: end('x..x..x.x.......', 3, 'x...............'), s: end('....x.......x...', 3, rest(1)) },
      [tune('brass', '0:4 3:4 7:8 | 10:4 7:4 3:8 | 14:8 11:8 | 12:4 -:12'), chord('guitar', stop(spearRiff, 4)), chord('synth', stop(tracks, 4))], { crash: true }),
  ],
};

// ---- Over the Top ----
const topRiff = '0:2 0:2 12:2 0:2 10:2 0:2 7:2 0:2';
const topHook = '12:2 12:2 15:2 12:2 19:4 15:4 | 14:2 14:2 17:2 14:2 22:4 17:4 | 15:2 15:2 20:2 15:2 24:4 20:4 | 22:8 26:8 | 19:2 19:2 22:2 19:2 24:4 19:4 | 17:2 17:2 22:2 17:2 26:4 22:4 | 20:2 20:2 24:2 20:2 27:4 24:4 | 26:12 -:4';
const topChorus = '17:8 20:8 | 19:8 15:8 | 20:8 24:8 | 23:12 19:4 | 24:8 20:8 | 19:8 24:8 | 24:6 20:2 15:8 | 14:16';
const topSolo = '12:1 15:1 19:1 24:1 19:1 15:1 12:1 15:1 19:4 24:4 | 22:1 26:1 29:1 26:1 22:1 17:1 14:1 17:1 22:8 | 20:1 24:1 27:1 24:1 20:1 15:1 12:1 15:1 20:4 24:4 | 26:2 24:2 22:2 21:2 22:8 | 24:2 27:2 31:4 27:4 24:4 | 29:2 26:2 22:4 26:4 29:4 | 27:2 24:2 20:4 24:4 27:4 | 26:4 29:4 34:8';
const topA = '0m 10M 8M 10M';
const punk: Drums = { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' };

const overTheTop: Piece = {
  ...amber('Over the Top', 144, -2),
  sections: [
    part(4, '0m 0m 10M 10M', { k: 'x...x...x...x...', m: '..x...x...x.x.xx', s: rest(3) + 'x.x.x.x.xxxxxxxx' }, [chord('guitar', '0:16 | 0:16 | 0:16 | 0:16', { level: 0.7 }), chord('bass', '0:16')], { pad: 0.3, level: 1.2 }),
    part(8, topA, punk, [chord('guitar', topRiff), chord('bass', topRiff)], { crash: true, fill: true }),
    part(8, topA, punk, [tune('brass', topHook), chord('guitar', topRiff, { level: 0.8 }), chord('bass', topRiff)], { crash: true, fill: true }),
    part(8, '5m 0m 5m 7M 5m 0m 8M 7M', { k: 'x...x...x...x...', s: 'x.x.x.x.x.x.x.x.', h: 'x.x.x.x.x.x.x.x.' },
      [tune('brass', topChorus), tune('choir', topChorus, { up: -12, level: 0.5 }), chord('guitar', '0:4 0:4 0:4 0:4'), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.6, crash: true, fill: true }),
    part(8, topA, { ...punk, o: '..x...x...x...x.' }, [tune('shred', topSolo, { up: -12 }), chord('guitar', topRiff, { level: 0.8 }), chord('bass', topRiff)], { crash: true, fill: true }),
    part(4, '8M 10M 8M 7M', { k: 'x.......x.......', R: swell }, [chord('guitar', '0:16', { level: 0.7 }), chord('bass', '0:16'), tune('strings', '15:16 | 17:16 | 20:16 | 23:16')], { choir: 0.6, pad: 0.5, level: 1.1 }),
    part(8, topA, { ...punk, S: once(8) }, [tune('brass', topHook), tune('lead', topHook, { up: -12, level: 0.45 }), chord('guitar', topRiff), chord('bass', topRiff)], { choir: 0.5, crash: true, fill: true, lift: 2 }),
    part(8, '5m 0m 5m 7M 5m 0m 8M 7M', { k: 'x.x.x.x.x.x.x.x.', s: 'x.x.x.x.x.x.x.x.', h: 'xxxxxxxxxxxxxxxx' },
      [tune('brass', topChorus), tune('choir', topChorus, { up: -12, level: 0.6 }), chord('guitar', topRiff), chord('bass', topRiff)], { choir: 0.8, crash: true, fill: true, lift: 2 }),
    part(4, '0m 10M 8M 0m', { k: end('x...x...x...x...', 3, 'x...............'), s: end('....x.......x...', 3, rest(1)) },
      [tune('brass', '12:2 12:2 15:2 12:2 19:4 15:4 | 14:2 14:2 17:2 14:2 22:4 17:4 | 20:8 24:8 | 24:4 -:12'), chord('guitar', stop(topRiff, 4)), chord('bass', stop(topRiff, 4))], { crash: true }),
  ],
};

// ---- Hold the Bridge ----
const bridgeRiff = '0:3 0:1 0:2 0:3 7:3';
const bridgeTheme = '12:6 15:6 | 17:4 15:2 12:6 | 15:6 20:6 | 19:8 14:4 | 15:6 19:6 | 20:4 17:2 12:6 | 15:4 19:2 22:6 | 23:6 26:6';
const bridgeChoir = '12:12 | 10:12 | 14:12 | 12:6 8:6 | 15:12 | 19:6 15:6 | 14:12 | 11:12';
const bridgeA = '0m 5m 8M 7M 0m 5m 3M 7M';
const bridge: Drums = { k: 'x.....x.....', s: '......x.....', m: '..........xx', h: 'x..x..x..x..' };

const holdTheBridge: Piece = {
  ...amber('Hold the Bridge', 100, -4, 12),
  sections: [
    part(4, '0m 0m 8M 7M', { m: '.........x.x', t: 'x...........' }, [tune('horn', '12:12 | 12:6 15:6 | 15:12 | 14:12', { level: 0.9 }), chord('sub', '0:12')], { drone: 0.6, pad: 0.4, level: 1.5 }),
    part(8, '0m 0m 8M 7M', bridge, [chord('guitar', bridgeRiff), chord('bass', bridgeRiff)], { crash: true, fill: true }),
    part(8, bridgeA, { ...bridge, h: 'x.xx.xx.xx.x' }, [tune('horn', bridgeTheme), chord('guitar', bridgeRiff, { level: 0.8 }), chord('bass', bridgeRiff)], { choir: 0.3, fill: true }),
    part(8, '8M 3M 10M 5m 8M 3M 7M 7M', { k: 'x..x..x.....', s: '......x.....', t: 'x.....x.....' },
      [tune('choir', bridgeChoir), tune('horn', '8:12 | 7:12 | 10:12 | 8:12 | 12:12 | 10:12 | 11:12 | 7:12', { level: 0.6 }), chord('guitar', '0:12', { level: 0.6 }), chord('bass', bridgeRiff)], { choir: 0.6, fill: true }),
    part(4, '5m 0m 8M 7M', { t: 'x.....x.....' }, [tune('strings', '17:12 | 15:12 | 15:12 | 14:12'), chord('sub', '0:12')], { choir: 0.8, pad: 0.6, level: 1.2 }),
    part(8, bridgeA, { k: 'x..x..x.....', s: '......x.....', t: 'x.....x.....', h: 'x.xx.xx.xx.x', S: once(8, 12) },
      [tune('brass', bridgeTheme), tune('choir', bridgeTheme, { up: -12, level: 0.5 }), chord('guitar', bridgeRiff), chord('bass', bridgeRiff)], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(8, '0m 0m 8M 7M', { ...bridge, o: '...x.....x..' },
      [tune('lead', '12:3 15:3 19:6 | 24:6 22:3 19:3 | 20:3 24:3 27:6 | 26:6 23:6 | 24:3 27:3 31:6 | 27:6 24:6 | 27:3 24:3 20:6 | 23:12', { up: -12 }), chord('guitar', bridgeRiff), chord('bass', bridgeRiff)], { choir: 0.4, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { k: end('x.....x.....', 3, 'x...........'), t: end('x...........', 3, 'x...........') },
      [tune('horn', '12:6 15:6 | 15:6 20:6 | 23:6 26:6 | 24:12'), chord('guitar', `${times(bridgeRiff, 3)} | 0:3 -:9`), chord('bass', `${times(bridgeRiff, 3)} | 0:3 -:9`)], { choir: 0.5, crash: true }),
  ],
};

// ---- Iron Rain ----
const rainRiff = '0:2 1:1 0:1 -:2 0:2 1:1 0:1 -:2 7:2 6:2';
const rainTheme = '0:6 1:2 0:8 | 5:6 8:2 13:8 | 12:6 13:2 12:4 7:4 | 10:8 13:4 17:4 | 15:6 13:2 12:8 | 13:4 17:4 20:8 | 20:6 15:2 12:8 | 13:12 -:4';
const rainSecond = '17:16 | 20:8 17:8 | 17:16 | 13:8 20:8 | 18:16 | 22:8 18:8 | 19:16 | 15:8 12:8';
const rainA = '0m 1M 0m 10m 0m 1M 8M 1M';
const rain: Drums = { t: 'x..x..x...x..x..', k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' };

const ironRain: Piece = {
  ...amber('Iron Rain', 124, 1),
  sections: [
    part(4, '0m 0m 1M 0m', { t: 'x..x..x...x..x..', R: swell }, [chord('sub', '0:16')], { pad: 0.4, choir: 0.3, level: 1.5 }),
    part(8, '0m 1M 0m 1M', rain, [chord('guitar', rainRiff), chord('bass', rainRiff)], { crash: true, fill: true }),
    part(8, rainA, rain, [tune('brass', rainTheme), chord('guitar', rainRiff, { level: 0.8 }), chord('bass', rainRiff)], { choir: 0.3, crash: true, fill: true }),
    part(8, '5m 5m 1M 1M 3m 3m 0m 0m', { t: 'x.......x.......', k: 'x.....x.x.....x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('strings', rainSecond), chord('guitar', rainRiff, { level: 0.6 }), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.6, fill: true }),
    part(4, '0m 0m 1M 0m', { t: 'x..x..x.x.x..x..', m: '....x.x.....x.xx', w: 'x.xxx.xxx.xxx.xx' }, [chord('sub', '0:16')], { pad: 0.3, level: 1.3 }),
    part(8, rainA, { ...rain, o: '..x...x...x...x.' },
      [tune('horn', rainTheme, { up: 12 }), tune('stacc', '0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 12:1 7:1 0:1 7:1 13:1 7:1', { level: 0.6 }), chord('guitar', rainRiff, { level: 0.7 }), chord('bass', rainRiff)], { choir: 0.4, fill: true }),
    part(8, rainA, { ...rain, k: 'x.x...x.x.x...x.', S: once(8) },
      [tune('brass', rainTheme), tune('choir', rainTheme, { level: 0.5 }), chord('guitar', rainRiff), chord('bass', rainRiff)], { choir: 0.8, crash: true, fill: true, lift: 1 }),
    part(4, '0m 1M 1M 0m', { t: end('x..x..x...x..x..', 3, 'x...............'), k: end('x.....x.x.......', 3, 'x...............') },
      [tune('brass', '0:6 1:2 0:8 | 5:6 8:2 13:8 | 13:12 -:4 | 12:4 -:12'), chord('guitar', stop(rainRiff, 4)), chord('bass', stop(rainRiff, 4))], { crash: true }),
  ],
};

// ---- Sappers ----
const sapRiff = '0:2 0:2 0:1 0:1 7:2 0:2 0:1 0:1 5:2';
const sapTheme = '7:4 12:4 15:6 | 14:2 12:2 7:4 3:6 | 8:4 12:4 15:6 | 14:8 11:6 | 19:4 15:4 12:6 | 15:2 17:2 19:4 24:6 | 22:4 17:4 14:6 | 19:8 23:6';
const sapSecond = '12:8 17:6 | 15:8 10:6 | 15:8 20:6 | 19:8 14:6 | 20:8 17:6 | 19:8 22:6 | 24:8 20:6 | 23:14';
const sapSolo = '12:2 15:2 19:2 24:2 19:2 15:4 | 12:1 15:1 19:1 24:1 27:4 24:6 | 20:2 24:2 27:2 24:2 20:6 | 23:2 26:2 31:4 26:6 | 24:2 27:2 31:4 27:6 | 31:2 27:2 24:2 19:2 24:6 | 22:2 26:2 29:4 26:6 | 23:4 19:4 14:6';
const sapA = '0m 0m 8M 7M 0m 0m 10M 7M';
const tunnel: Drums = { k: 'x.......x.x...', s: '....x.......x.', h: 'x.x.x.x.x.x.x.' };

const sappers: Piece = {
  ...amber('Sappers', 118, -1, 14),
  sections: [
    part(4, '0m 0m 8M 7M', { r: 'x.x.x.x.x.x.x.', m: rest(3, 14) + '........x.x.xx' }, [chord('bass', sapRiff)], { pad: 0.3, level: 1.4 }),
    part(8, '0m 0m 8M 7M', tunnel, [chord('guitar', sapRiff), chord('bass', sapRiff)], { crash: true, fill: true }),
    part(8, sapA, tunnel, [tune('horn', sapTheme), chord('guitar', sapRiff, { level: 0.8 }), chord('bass', sapRiff)], { choir: 0.3, fill: true }),
    part(8, '5m 3M 8M 7M 5m 3M 8M 7M', { ...tunnel, h: 'xxxxxxxxxxxxxx' },
      [tune('brass', sapSecond), chord('stacc', '0:2 7:2 12:2 7:2 0:2 7:2 12:2', { level: 0.7 }), chord('bass', sapRiff)], { choir: 0.4, crash: true, fill: true }),
    part(4, '0m 0m 8M 7M', { m: 'x.x.x.xx.x.x.x', k: 'x.......x.....', a: '....x.......x.' }, [chord('bass', '0:14')], { pad: 0.4, level: 1.3 }),
    part(8, sapA, tunnel, [tune('shred', sapSolo, { up: -12 }), chord('guitar', sapRiff, { level: 0.8 }), chord('bass', sapRiff)], { crash: true, fill: true }),
    part(8, sapA, { k: 'x.x.x...x.x...', s: '....x.......x.', h: 'xxxxxxxxxxxxxx', S: once(8, 14) },
      [tune('horn', sapTheme), tune('brass', sapTheme, { level: 0.6 }), chord('stacc', '0:2 7:2 12:2 7:2 0:2 7:2 12:2', { level: 0.5 }), chord('guitar', sapRiff), chord('bass', sapRiff)], { choir: 0.6, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { k: end('x.......x.x...', 3, 'x.............'), s: end('....x.......x.', 3, rest(1, 14)) },
      [tune('horn', '7:4 12:4 15:6 | 8:4 12:4 15:6 | 14:8 11:6 | 12:4 -:10'), chord('guitar', `${times(sapRiff, 3)} | 0:4 -:10`), chord('bass', `${times(sapRiff, 3)} | 0:4 -:10`)], { crash: true }),
  ],
};

// ---- Red Flare ----
const flarePulse = '12:1 0:1 7:1 0:1 12:1 0:1 10:1 0:1 12:1 0:1 7:1 0:1 5:1 0:1 7:1 0:1';
const flareGuitar = '0:4 -:2 0:2 -:2 0:2 7:4';
const flareHook = '7:2 7:2 12:4 15:4 12:4 | 14:6 10:2 7:8 | 8:2 8:2 12:4 15:4 20:4 | 17:12 14:4 | 19:2 19:2 15:4 12:4 15:4 | 22:6 19:2 14:8 | 20:4 17:4 12:8 | 14:8 11:8';
const flareSecond = '15:8 12:8 | 14:8 17:8 | 19:8 22:8 | 24:12 19:4 | 20:8 24:8 | 26:8 22:8 | 23:8 26:8 | 19:16';
const flareA = '0m 7m 8M 10M 0m 7m 5m 7M';
const flare: Drums = { k: 'x.....x.x.x.....', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' };

const redFlare: Piece = {
  ...amber('Red Flare', 132, 3),
  sections: [
    part(4, '0m 0m 8M 7M', { S: 'x...............' + rest(1) + 'x...............' + rest(1), R: rest(2) + 'x.x.x.x.x.x.x.x.xxxxxxxxxxxxxxxx' }, [chord('pulse', flarePulse, { level: 0.8 })], { pad: 0.4, level: 1.4 }),
    part(8, '0m 7m 8M 10M', flare, [chord('pulse', flarePulse), chord('guitar', flareGuitar), chord('bass', flareGuitar)], { crash: true, fill: true }),
    part(8, flareA, flare, [tune('brass', flareHook), chord('pulse', flarePulse, { level: 0.6 }), chord('guitar', flareGuitar, { level: 0.8 }), chord('bass', flareGuitar)], { choir: 0.3, crash: true, fill: true }),
    part(8, '8M 10M 3M 0m 8M 10M 7M 7M', { k: 'x.......x.x.....', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('strings', flareSecond), chord('pulse', flarePulse, { level: 0.6 }), chord('guitar', '0:8 0:8', { level: 0.6 }), chord('bass', '0:2 0:2 0:2 0:2 0:2 0:2 0:2 0:2')], { choir: 0.5, fill: true }),
    part(4, '8M 10M 5m 7M', {}, [chord('pulse', flarePulse), tune('choir', '15:16 | 14:16 | 12:16 | 11:16')], { choir: 0.9, pad: 0.6, level: 1.2 }),
    part(8, flareA, { ...flare, S: once(8) },
      [tune('brass', flareHook), tune('lead', flareHook, { level: 0.45 }), chord('pulse', flarePulse, { level: 0.6 }), chord('guitar', flareGuitar), chord('bass', flareGuitar)], { choir: 0.5, crash: true, fill: true }),
    part(8, '8M 10M 3M 0m 8M 10M 7M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('strings', flareSecond), tune('brass', flareSecond, { up: -12, level: 0.6 }), chord('pulse', flarePulse, { level: 0.5 }), chord('guitar', flareGuitar), chord('bass', flareGuitar)], { choir: 0.8, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { k: end('x.....x.x.x.....', 3, 'x...............'), s: end('....x.......x...', 3, rest(1)) },
      [tune('brass', '7:2 7:2 12:4 15:4 12:4 | 8:2 8:2 12:4 15:4 20:4 | 14:8 11:8 | 12:4 -:12'), chord('pulse', stop(flarePulse, 4)), chord('guitar', stop(flareGuitar, 4))], { crash: true }),
  ],
};

// ---- Cavalry of Steel ----
const gallop = '0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1';
const cavalryTheme = '12:4 15:4 19:8 | 21:6 17:2 12:8 | 15:4 19:4 22:8 | 22:6 17:2 14:8 | 24:4 19:4 15:8 | 17:4 21:4 24:8 | 22:4 26:4 29:8 | 26:12 -:4';
const cavalrySecond = '20:6 15:2 12:8 | 17:6 14:2 10:8 | 15:4 19:4 24:8 | 22:2 19:2 15:12 | 24:6 20:2 15:8 | 22:6 26:2 29:8 | 24:4 21:4 17:8 | 19:8 23:8';
const cavalryA = '0m 5M 3M 10M 0m 5M 10M 7m';
const hooves: Drums = { k: 'x.......x.......', s: '....x.......x...', w: 'x.xxx.xxx.xxx.xx', h: 'x.x.x.x.x.x.x.x.' };

const cavalryOfSteel: Piece = {
  ...amber('Cavalry of Steel', 140, -5),
  sections: [
    part(4, '0m 0m 5M 7m', { w: 'x.xxx.xxx.xxx.xx', R: swell }, [tune('horn', '12:4 15:4 19:8 | 19:16 | 21:4 17:4 12:8 | 14:16'), chord('bass', '0:16')], { pad: 0.4, level: 1.3 }),
    part(8, '0m 5M 0m 5M', hooves, [chord('guitar', gallop), chord('bass', gallop)], { crash: true, fill: true }),
    part(8, cavalryA, hooves, [tune('brass', cavalryTheme), chord('guitar', gallop, { level: 0.8 }), chord('bass', gallop)], { choir: 0.3, crash: true, fill: true }),
    part(8, '8M 10M 0m 0m 8M 10M 5M 7M', { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('strings', cavalrySecond), chord('stacc', '0:2 7:2 12:2 7:2 0:2 7:2 12:2 7:2', { level: 0.6 }), chord('bass', gallop)], { choir: 0.4, fill: true }),
    part(4, '0m 10M 5M 7m', { t: 'x...x...x...x...', S: 'x...............' + rest(3) }, [chord('guitar', '0:16'), chord('bass', '0:16')], { choir: 0.8, pad: 0.4, level: 1.1 }),
    part(8, cavalryA, { ...hooves, o: '..x...x...x...x.' },
      [tune('lead', '24:2 27:2 31:4 27:4 24:4 | 29:2 24:2 21:4 24:4 29:4 | 27:2 31:2 34:4 31:4 27:4 | 26:2 29:2 34:4 29:4 26:4 | 24:4 31:4 36:8 | 33:4 29:4 24:8 | 29:4 26:4 22:8 | 26:12 -:4', { up: -24 }), chord('guitar', gallop, { level: 0.8 }), chord('bass', gallop)],
      { crash: true, fill: true }),
    part(8, cavalryA, { ...hooves, k: 'x.x.x.x.x.x.x.x.', S: once(8) },
      [tune('brass', cavalryTheme), tune('strings', cavalryTheme, { level: 0.5 }), chord('guitar', gallop), chord('bass', gallop)], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(4, '0m 5M 7m 0m', { k: end('x.......x.......', 3, 'x...............'), w: end('x.xxx.xxx.xxx.xx', 3, rest(1)) },
      [tune('brass', '12:4 15:4 19:8 | 21:6 17:2 12:8 | 14:8 10:8 | 12:4 -:12'), chord('guitar', stop(gallop, 4)), chord('bass', stop(gallop, 4))], { crash: true }),
  ],
};

// ---- Breach and Clear ----
const breachRiff = '0:1 -:1 0:1 -:1 0:1 0:1 -:2 0:1 -:1 0:1 -:1 7:2 10:2';
const breachStabs = '12:2 -:2 12:2 -:2 15:4 19:4 | 19:2 -:2 15:2 -:2 12:8 | 12:2 -:2 15:2 -:2 20:4 15:4 | 15:2 -:2 12:2 -:2 8:8 | 15:2 -:2 19:2 -:2 22:4 19:4 | 19:2 -:2 15:2 -:2 10:8 | 17:2 -:2 22:2 -:2 26:4 22:4 | 26:2 -:2 22:2 -:2 17:8';
const breachSecond = '20:8 17:8 | 19:8 14:8 | 15:6 12:2 19:8 | 24:12 -:4 | 24:6 20:2 17:8 | 23:6 19:2 14:8 | 15:8 20:8 | 19:8 23:8';
const breachA = '0m 0m 8M 8M 3M 3M 10M 10M';
const entry: Drums = { k: 'x..x..x...x..x..', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', a: '..............x.' };

const breachAndClear: Piece = {
  ...amber('Breach and Clear', 126, 0),
  sections: [
    part(4, '0m 0m 0m 7M', { c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, [chord('guitar', '0:1 -:1 0:1 -:1 0:1 -:11', { level: 0.6 }), chord('bass', '0:1 -:1 0:1 -:1 0:1 -:11')], { pad: 0.3, level: 1.4 }),
    part(8, breachA, entry, [chord('guitar', breachRiff), chord('bass', breachRiff)], { crash: true, fill: true }),
    part(8, breachA, entry, [tune('brass', breachStabs), chord('guitar', breachRiff, { level: 0.8 }), chord('bass', breachRiff)], { choir: 0.2, crash: true, fill: true }),
    part(8, '5m 7M 0m 0m 5m 7M 8M 7M', { k: 'x.....x.x.....x.', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      [tune('horn', breachSecond), chord('stacc', '0:1 -:1 12:1 -:1 7:1 -:1 12:1 -:1 0:1 -:1 12:1 -:1 7:1 -:1 12:1 -:1', { level: 0.7 }), chord('bass', breachRiff)], { choir: 0.4, fill: true }),
    part(4, '0m 0m 8M 7M', { S: 'x...............'.repeat(4), m: rest(3) + '..........x.x.xx' }, [chord('guitar', '0:2 -:14'), chord('bass', '0:2 -:14')], { pad: 0.5, choir: 0.5, level: 1.2 }),
    part(8, breachA, { ...entry, o: '..x...x...x...x.' },
      [tune('brass', breachStabs), tune('stacc', breachStabs, { level: 0.6 }), chord('guitar', breachRiff), chord('bass', breachRiff)], { choir: 0.4, crash: true, fill: true }),
    part(8, '5m 7M 0m 0m 5m 7M 8M 7M', { k: 'x.x.x.x.x.x.x.x.', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', S: once(8) },
      [tune('horn', breachSecond), tune('brass', breachSecond, { up: -12, level: 0.6 }), chord('guitar', breachRiff), chord('bass', breachRiff)], { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 10M 0m', { k: end('x..x..x...x..x..', 3, 'x...............'), c: end('....x.......x...', 3, rest(1)) },
      [tune('brass', '12:2 -:2 12:2 -:2 15:4 19:4 | 12:2 -:2 15:2 -:2 20:4 15:4 | 17:2 -:2 22:2 -:2 26:4 22:4 | 24:2 -:14'), chord('guitar', stop(breachRiff, 4)), chord('bass', stop(breachRiff, 4))], { crash: true }),
  ],
};

// ---- No Surrender ----
const holdFast = '0:6 0:2 0:4 7:4';
const surrenderTheme = '7:8 12:8 | 12:6 15:2 8:8 | 8:8 12:8 | 11:12 7:4 | 12:8 15:8 | 15:6 20:2 12:8 | 17:8 12:8 | 14:8 11:8';
const surrenderSecond = '15:8 19:8 | 17:8 14:8 | 12:8 19:8 | 20:12 15:4 | 17:8 20:8 | 19:6 15:2 12:8 | 13:8 17:8 | 14:8 11:8';
const surrenderSolo = '19:6 20:2 19:4 15:4 | 20:6 22:2 24:8 | 24:4 20:4 17:8 | 23:12 19:4 | 24:2 26:2 27:4 31:8 | 32:6 31:2 27:8 | 29:4 24:4 20:8 | 26:8 23:8';
const surrenderA = '0m 8M 5m 7M 0m 8M 5m 7M';
const heavy: Drums = { k: 'x.......x.x.....', s: '........x.......', t: 'x...............', h: 'x.x.x.x.x.x.x.x.' };

const noSurrender: Piece = {
  ...amber('No Surrender', 108, -3),
  sections: [
    part(4, '0m 8M 5m 7M', { t: 'x...............' + rest(1) }, [tune('choir', '7:16 | 8:16 | 8:16 | 7:16', { level: 0.8 }), chord('sub', '0:16')], { drone: 0.7, pad: 0.4, level: 1.5 }),
    part(8, surrenderA, heavy, [tune('choir', surrenderTheme), chord('guitar', holdFast), chord('bass', holdFast)], { choir: 0.4, crash: true, fill: true }),
    part(8, '3M 10M 0m 8M 5m 0m 1M 7M', { ...heavy, k: 'x.....x.x.x.....' }, [tune('brass', surrenderSecond), chord('guitar', holdFast, { level: 0.8 }), chord('bass', holdFast)], { choir: 0.5, fill: true }),
    part(4, '5m 8M 5m 7M', {}, [tune('piano', '12:4 8:4 5:8 | 12:4 15:4 20:8 | 17:4 12:4 8:8 | 11:12 -:4'), chord('sub', '0:16')], { pad: 0.6, level: 1.4 }),
    part(8, surrenderA, { ...heavy, S: once(8) },
      [tune('choir', surrenderTheme), tune('brass', surrenderTheme, { level: 0.6 }), tune('strings', '3:16 | 3:16 | 0:16 | 2:16 | 3:16 | 0:16 | 0:16 | -1:16', { level: 0.6 }), chord('guitar', holdFast), chord('bass', holdFast)], { choir: 0.7, crash: true, fill: true }),
    part(8, surrenderA, { ...heavy, h: 'xxxxxxxxxxxxxxxx' }, [tune('shred', surrenderSolo, { up: -12 }), chord('guitar', holdFast), chord('bass', holdFast)], { choir: 0.4, crash: true, fill: true }),
    part(8, '3M 10M 0m 8M 5m 0m 1M 7M', { k: 'x.....x.x.x...x.', s: '........x.......', t: 'x.......x.......', h: 'x.x.x.x.x.x.x.x.' },
      [tune('brass', surrenderSecond), tune('choir', surrenderSecond, { level: 0.6 }), chord('guitar', holdFast), chord('bass', holdFast)], { choir: 0.9, crash: true, fill: true, lift: 2 }),
    part(4, '0m 8M 7M 0m', { t: end('x...............', 3, 'x...............') }, [tune('choir', '7:8 12:8 | 15:6 20:2 12:8 | 14:8 11:8 | 12:16'), chord('guitar', '0:16 | 0:16 | 0:16 | 0:4 -:12'), chord('bass', '0:16')], { choir: 0.6, crash: true }),
  ],
};

// ---- Victory Column ----
const victoryTheme = '7:4 12:4 16:6 14:2 | 14:6 11:2 7:8 | 9:4 12:4 17:6 16:2 | 16:12 12:4 | 16:4 21:4 24:6 23:2 | 21:6 17:2 14:8 | 19:4 23:4 26:8 | 23:12 -:4';
const victorySecond = '21:8 17:8 | 19:8 16:8 | 24:8 21:8 | 19:12 16:4 | 21:8 16:8 | 19:8 23:8 | 21:8 17:8 | 19:8 23:8';
const victoryTrio = '12:4 17:4 21:8 | 19:6 16:2 12:8 | 14:4 19:4 23:8 | 24:12 -:4 | 21:4 24:4 29:8 | 28:6 24:2 19:8 | 26:4 21:4 17:8 | 19:8 23:8';
const victoryA = '0M 7M 5M 0M 9m 2m 7M 7M';
const parade: Drums = { k: 'x.......x.......', s: '....x.......x...', b: 'x...x...x...x...', h: 'x.x.x.x.x.x.x.x.' };
const step = '0:2 0:2 7:2 0:2 12:2 0:2 7:2 0:2';

const victoryColumn: Piece = {
  ...amber('Victory Column', 112, 1),
  sections: [
    part(4, '0M 5M 7M 7M', { t: 'x.......x.......', S: once(4) }, [tune('brass', '7:4 12:4 16:8 | 17:4 12:4 9:8 | 14:4 19:4 23:8 | 19:16'), chord('bass', '0:16')], { choir: 0.5, pad: 0.4, level: 1.3 }),
    part(8, victoryA, parade, [chord('stacc', step), chord('bass', step)], { crash: true, fill: true }),
    part(8, victoryA, parade, [tune('brass', victoryTheme), chord('stacc', step, { level: 0.7 }), chord('bass', step)], { choir: 0.3, crash: true, fill: true }),
    part(8, '5M 0M 5M 0M 9m 4m 2m 7M', { ...parade, d: 'x.x.x.x.x.x.x.x.' },
      [tune('strings', victorySecond), tune('horn', '9:16 | 7:16 | 9:16 | 12:16 | 9:16 | 11:16 | 9:16 | 11:16', { level: 0.6 }), chord('stacc', step, { level: 0.6 }), chord('bass', step)], { choir: 0.4, fill: true }),
    part(8, '5M 0M 7M 0M 5M 0M 2m 7M', { k: 'x.......x.......', u: '....x.......x...' }, [tune('flute', victoryTrio, { up: -12 }), chord('piano', '0:4 7:4 12:4 7:4', { level: 0.6 }), chord('bass', '0:8 7:8')], { pad: 0.5 }),
    part(4, '5M 7M 5M 7M', { k: 'x...x...x...x...', R: swell }, [chord('stacc', step), chord('bass', step)], { choir: 0.5, pad: 0.4, level: 1.2 }),
    part(8, victoryA, { ...parade, k: 'x.......x.x.....', S: once(8) },
      [tune('brass', victoryTheme), tune('lead', victoryTheme, { level: 0.4 }), tune('choir', '4:16 | 2:16 | 5:16 | 4:16 | 4:16 | 5:16 | 2:16 | 2:16', { level: 0.6 }), chord('stacc', step, { level: 0.6 }), chord('bass', step)],
      { choir: 0.7, crash: true, fill: true, lift: 2 }),
    part(4, '0M 5M 7M 0M', { k: end('x.......x.......', 3, 'x...............'), s: end('....x.......x...', 3, rest(1)), t: rest(3) + 'x...............' },
      [tune('brass', '7:4 12:4 16:6 14:2 | 9:4 12:4 17:6 16:2 | 19:4 23:4 26:8 | 24:16'), chord('bass', '0:16')], { choir: 0.6, crash: true }),
  ],
};

export const BASTION_BATTLE: Piece[] = [
  ironOath, siegeEngines, forcedMarch, counterbattery, armouredSpearhead, overTheTop, holdTheBridge, ironRain, sappers, redFlare, cavalryOfSteel,
  breachAndClear, noSurrender, victoryColumn,
];
