import { Base } from '../base.ts';
import { Ground } from '../ground.ts';
import type { Save } from '../progression';
import { fightRaid } from '../raid.ts';

const BASE_HALF = 24;

/** The base's raid clock runs while you are out. Returns what to report, if a raid struck. Changes the save. */
export function awayRaid(save: Save, seconds: number, random: () => number = Math.random): string | null {
  const saved = save.base;
  if (!saved || !saved.buildings.length || save.peaceful) return null;
  save.raidWait = (save.raidWait ?? 300 + random() * 180) - seconds;
  if (save.raidWait > 0) return null;
  save.raidWait = 480 + random() * 420;

  const base = new Base(new Ground(BASE_HALF, []), saved);
  for (const b of saved.buildings) base.restore({ ...b, left: 0 });  // Anything still going up has had time to finish.
  base.credits = save.credits;
  const { lost, plundered } = fightRaid(base, BASE_HALF, random);
  save.credits = base.credits;
  saved.buildings = base.buildings.map(({ kind, x, z, rank, spent, health, skin }) => ({ kind, x, z, rank, spent, health, skin }));
  return `Your base was raided while you were out: ${lost.length} building${lost.length === 1 ? '' : 's'} lost, ${plundered} credits taken.`;
}
