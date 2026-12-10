import { recruit, unitState, unitsOf } from '../progression';
import { writeSave } from '../storage';
import type { FactionId, Save } from '../progression';
import { DIFFICULTIES } from './sim';
import { STAGES, stageOpen } from './stages';
import type { Stage } from './stages';
import { stageMaps } from '../maps';
import type { BigMap } from '../maps';
import type { Difficulty } from './sim';
import { crestOf } from '../hudSkin';

/** Which of your units goes out, and how hard it is. */
export function runSetup(save: Save, faction: FactionId): Promise<{ unit: number; difficulty: Difficulty; stage: Stage; area: BigMap }> {
  const menu = document.querySelector<HTMLElement>('#menu')!;
  const choose = <T>(title: string, items: [string, T][]) =>
    new Promise<T>((resolve) => {
      const heading = document.createElement('h1');
      heading.textContent = title;
      menu.replaceChildren(crestOf(faction), heading, ...items.map(([text, value]) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
        b.addEventListener('click', () => resolve(value));
        return b;
      }));
      // Leaving: a reload goes back to the base.
      const back = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Back to base' });
      back.addEventListener('click', () => location.reload());
      menu.append(back);
      menu.hidden = false;
    });
  return (async () => {
    const stage = await choose('Choose a stage', STAGES.filter((s) => stageOpen(save, s.n)).map((s) => [`${s.n}. ${s.name}`, s]));
    await choose(stage.name, [[`${stage.briefing}  ▶`, true]]);
    // The stage picks its own ground: a different one of its five each time.
    const grounds = stageMaps(stage.n), area = grounds[Math.floor(Math.random() * grounds.length)]!;
    // Units for survivor runs are bought here; the Units tab in the base trains troops for the base.
    let unit: number | null = null;
    while (unit === null) {
      const rows = unitsOf(faction).filter((u) => !(u.secret && unitState(save, faction, u) !== 'owned')).map((u) => ({ u, state: unitState(save, faction, u) }));
      const pick = await choose<number | string>('Choose your unit', rows.map(({ u, state }): [string, number | string] => state === 'owned' ? [u.name, u.slot] : state === 'forSale' ? [`Recruit ${u.name} (${u.price}${save.credits < u.price ? ', not enough credits' : ''})`, u.id] : [`${u.name}: locked`, 'locked']));
      if (typeof pick === 'number') unit = pick;
      else { const u = unitsOf(faction).find((x) => x.id === pick); if (u && recruit(save, faction, u)) writeSave(save); }
    }
    const difficulty = await choose('Difficulty', (Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => [d[0]!.toUpperCase() + d.slice(1), d]));
    menu.hidden = true;
    return { unit, difficulty, stage, area };
  })();
}
