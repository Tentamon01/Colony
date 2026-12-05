/** The approved battle themes of the Charter and the Assembly: hand-written and original. */
export interface ThemeSection {
  bars: number;
  /** One chord a bar, going round: semitones above the key, then m (minor), M (major) or 5 (bare). */
  chords: string;
  /** Drum and hit patterns, 16 to a bar: x strikes. */
  kick?: string; snare?: string; hat?: string; boots?: string; roll?: string; hand?: string; taiko?: string; stab?: string;
  /** Pitch:length in sixteenths, '-' rests, '|' marks a bar. Guitar, bass and pulse follow the bar's chord. */
  guitar?: string; bass?: string; pulse?: string;
  /** These are written in the key itself. */
  brass?: string; lead?: string; mind?: string; pluck?: string;
  /** Loudness of the sung and held chords. */
  choir?: number; pad?: number;
  crash?: boolean; fill?: boolean;
  /** Turns a whole section up or down: a thin opening needs help to be heard. */
  level?: number;
}
export interface Theme { title: string; faction: 'amber' | 'teal' | 'violet'; tempo: number; /** Semitones above E. */ key: number; sections: ThemeSection[] }

// ---- Bastion Charter: a disciplined march that opens out into a brass anthem. ----
const wallRiff = '0:1 0:1 -:1 0:1 0:1 -:1 3:2 0:1 0:1 -:1 0:1 5:2 3:2 | 0:1 0:1 -:1 0:1 0:1 -:1 7:2 8:4 7:2 -:2';
const wallDrive = '0:2 0:1 0:1 0:2 0:1 0:1 0:2 0:1 0:1 0:4';
const anthem = '0:4 7:6 5:2 3:4 | 8:6 7:2 3:8 | 3:4 10:6 8:2 7:4 | 10:6 12:2 14:8 | 12:4 7:6 5:2 3:4 | 8:6 10:2 12:8 | 15:4 14:4 10:4 12:4 | 14:6 10:2 12:8';
const march = { boots: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const anthemSection: ThemeSection = { bars: 8, chords: '0m 8M 3M 10M', ...march, kick: 'x.....x.x.x.....', roll: '..............xx', guitar: wallDrive, bass: wallDrive, brass: anthem, choir: 0.5, pad: 0.5, crash: true, fill: true };

const bastion: Theme = {
  title: 'The Wall Holds', faction: 'amber', tempo: 112, key: -2,
  sections: [
    { bars: 4, level: 1.9, chords: '0m 0m 8M 10M', roll: 'x...x.xxx...x.x. x...x.xxx.xxxxxx', boots: 'x...x...x...x...', brass: '0:16 | 3:16 | 8:16 | 10:8 14:8', choir: 0.6, fill: true },
    { bars: 8, chords: '0m', ...march, kick: 'x.x.....x.x..x..', guitar: wallRiff, bass: wallRiff, stab: 'x............... ................ ................ ................', pad: 0.35, crash: true, fill: true },
    anthemSection,
    { bars: 4, chords: '5m 8M 10M 7M', kick: 'x...............', taiko: 'x.......x.....x.', snare: '................ ................ ................ ........x.x.xxxx', roll: '................ ................ x.x.x.x.x.x.x.x. xxxxxxxxxxxxxxxx', bass: '0:16', brass: '5:16 | 3:16 | 2:16 | -1:8 2:8', choir: 1, pad: 0.9 },
    { ...anthemSection, kick: 'x.x...x.x.x...x.', lead: anthem, taiko: 'x.......x.......' },
    { bars: 1, chords: '0m', kick: 'x...............', taiko: 'x...............', stab: 'x...............', guitar: '0:16', bass: '0:16', brass: '12:16', choir: 0.8, crash: true },
  ],
};

// ---- The Cinder Tribunal (from when it was Cortex Assembly): a patient machine pulse and a voice that gets inside your head. ----
const arp = '0:1 7:1 12:1 3:1 7:1 12:1 0:1 7:1 12:1 3:1 7:1 15:1 0:1 7:1 12:1 7:1';
const coil = '0:2 -:1 0:1 -:2 12:1 -:1 0:2 -:1 0:1 3:2 1:2';
const chug = '0:1 -:2 0:1 -:2 0:1 -:3 0:1 -:1 0:1 -:3';
const persuasion = '12:8 15:4 14:4 | 11:12 12:4 | 12:8 19:8 | 18:12 -:4 | 12:8 15:4 17:4 | 15:12 11:4 | 12:4 13:4 12:8 | 13:8 10:8';
const machine = { kick: 'x......x..x.....', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx' };
const voiceSection: ThemeSection = { bars: 8, chords: '0m 8m 0m 6M', ...machine, bass: coil, guitar: chug, pulse: arp, mind: persuasion, pad: 0.7, choir: 0.35, crash: true, fill: true };

const cortex: Theme = {
  title: 'Quiet Persuasion', faction: 'teal', tempo: 104, key: 2,
  sections: [
    { bars: 4, level: 1.9, chords: '0m 0m 1M 0m', pulse: arp, mind: '12:16 | -:16 | 13:16 | 12:16', pad: 0.8, hat: 'x...x...x...x...' },
    { bars: 8, chords: '0m 0m 1M 0m', ...machine, bass: coil, pulse: arp, boots: '............x...', stab: '................ ................ ................ ..........x.....', pad: 0.4, crash: true, fill: true },
    voiceSection,
    { bars: 4, chords: '8m 6M 1M 7M', kick: 'x..........x....', hat: '..x...x...x...x.', bass: '0:16', pulse: arp, choir: 1, pad: 0.8, mind: '15:16 | 13:16 | 17:16 | 11:8 14:8', fill: true },
    { ...voiceSection, kick: 'x..x...x..x..x..', lead: persuasion, boots: 'x...x...x...x...' },
    { bars: 1, chords: '0m', kick: 'x...............', stab: 'x...............', bass: '0:16', guitar: '0:16', mind: '12:16', choir: 0.8, crash: true },
  ],
};

export const THEMES: Theme[] = [bastion, cortex];
