import { unitState, unitsOf } from '../progression';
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
    const area = await choose('Choose a map', stageMaps(stage.n).map((m) => [m.name, m]));
    const owned = unitsOf(faction).filter((u) => unitState(save, faction, u) === 'owned');
    const unit = await choose('Choose your unit', owned.map((u) => [u.name, u.slot]));
    const difficulty = await choose('Difficulty', (Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => [d[0]!.toUpperCase() + d.slice(1), d]));
    menu.hidden = true;
    return { unit, difficulty, stage, area };
  })();
}
