/** The soundtrack: thirty songs a faction. 1 to 15 are for the base, 16 to 30 for battle. */
import { extend } from './arrange.ts';
import { develop } from './develop.ts';
import { lengthen } from './hand.ts';
import type { Piece } from './hand.ts';
import { seconds } from './score.ts';
import type { Score } from './score.ts';
import { BASTION_BASE } from './songs/bastion-base.ts';
import { BASTION_BATTLE } from './songs/bastion-battle.ts';
import { CHOIR_BASE } from './songs/choir-base.ts';
import { CHOIR_BATTLE } from './songs/choir-battle.ts';
import { CINDER_BASE } from './songs/cinder-base.ts';
import { CINDER_BATTLE } from './songs/cinder-battle.ts';
import { THEMES } from './themes.ts';

export type Faction = Score['faction'];
export const SONGS_PER_FACTION = 30;
export const FOLDERS: Record<Faction, string> = { amber: 'Bastion Charter', teal: 'Cinder Tribunal', violet: 'Null Choir' };

/** Every song is written out by hand, section by section; `lengthen` brings its body round again, changed, to full length. */
export const HAND: Record<Faction, { base: Piece[]; battle: Piece[] }> = {
  amber: { base: BASTION_BASE, battle: BASTION_BATTLE },
  teal: { base: CINDER_BASE, battle: CINDER_BATTLE },
  violet: { base: CHOIR_BASE, battle: CHOIR_BATTLE },
};

/** Song `n` (from 0). Where a faction's hand-written songs leave a place, its hand-built theme is the first battle song. */
export function scoreOf(faction: Faction, n: number): Score {
  const { base, battle } = HAND[faction];
  if (n < base.length) return lengthen(base[n]!);
  const theme = base.length + battle.length < SONGS_PER_FACTION ? THEMES.find((t) => t.faction === faction) : undefined;
  if (theme && n === base.length) return develop(extend(theme));
  return lengthen(battle[n - base.length - (theme ? 1 : 0)]!);
}

export interface SongInfo { n: number; title: string; battle: boolean; seconds: number; /** Where the exported song lies. */ file: string }

export function songList(faction: Faction): SongInfo[] {
  return Array.from({ length: SONGS_PER_FACTION }, (_, n) => {
    const score = scoreOf(faction, n), battle = n >= HAND[faction].base.length;
    const name = `${String(n + 1).padStart(2, '0')} - ${score.title} (${battle ? 'battle' : 'base'})`;
    return { n, title: score.title, battle, seconds: seconds(score), file: `soundtrack/${FOLDERS[faction]}/${name}.ogg` };
  });
}
