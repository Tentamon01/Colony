/** The six stages, their story, and the enemy armies. All names, text and numbers are placeholders. */
import { MAPS } from '../profile';
import { isUnlocked } from '../progression';
import type { FactionId, Save } from '../progression';

export interface Stage { n: number; name: string; ground: { seed: number; rocks: number; low: number; high: number }; health: number; briefing: string }

const ground = (i: number) => MAPS[i]!;
export const STAGES: Stage[] = [
  { n: 1, name: 'Landing Site', ground: ground(0), health: 1, briefing: 'The first drop went wrong. Hold out until the relay can hear you.' },
  { n: 2, name: 'Cinder Plain', ground: ground(1), health: 1.12, briefing: 'The relay answered with a warning: someone else is already mining the plain.' },
  { n: 3, name: 'Yellow Cut', ground: ground(2), health: 1.25, briefing: 'Survey stakes in the Cut carry no charter you recognise. Find out who set them.' },
  { n: 4, name: 'White Shelf', ground: ground(3), health: 1.4, briefing: 'Under the ice lies the first colony ship. Its log stops in the middle of a sentence.' },
  { n: 5, name: 'Green Deep', ground: ground(4), health: 1.55, briefing: 'Something grew here without anyone planting it. The machines guard it.' },
  { n: 6, name: 'The Quiet Station', ground: { seed: 77, rocks: 100, low: 0x3d3348, high: 0x6d5a7a }, health: 1.75, briefing: 'Every signal ends here. Switch it off, or learn why it was left on.' },
];

/** A stage needs the ones before it. */
export const stageOpen = (save: Save, n: number): boolean => STAGES.every((s) => s.n === 1 || s.n > n || isUnlocked(save, `stage:${s.n}`));

export const ARMIES: Record<FactionId, { name: string; color: number; midBoss: string; finalBoss: string }> = {
  amber: { name: 'Charter strikers', color: 0xc07a22, midBoss: 'The Overseer', finalBoss: 'The Great Furnace' },
  teal: { name: 'Assembly enforcers', color: 0x1f8f84, midBoss: 'The Marshal', finalBoss: 'The Tide Engine' },
  violet: { name: 'Choir thralls', color: 0x7348b8, midBoss: 'The Precentor', finalBoss: 'The Silent Leviathan' },
};

/** You never fight your own faction: each stage takes one of the other two. */
export function enemyFaction(player: FactionId, stage: number): FactionId {
  const others = (Object.keys(ARMIES) as FactionId[]).filter((f) => f !== player);
  return others[(stage - 1) % others.length]!;
}
