import { GOALS, recruit, unitState, unitsOf } from './progression';
import type { FactionId, Save } from './progression';
import { STAGES, stageOpen } from './survivor/stages';
import { writeSave } from './storage';
import { announce } from './announce';

/** The panel's tabs, and what is in the units and goals tabs. */
export function hub(save: Save, faction: FactionId): void {
  const units = document.querySelector<HTMLElement>('#tab-units')!;
  const intel = document.querySelector<HTMLElement>('#tab-intel')!;
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('#tabs button')];
  const add = (to: HTMLElement, tag: string, text: string) => {
    const e = document.createElement(tag);
    e.textContent = text;
    to.append(e);
    return e;
  };
  const draw = () => {
    units.replaceChildren();
    for (const unit of unitsOf(faction)) {
      const state = unitState(save, faction, unit);
      if (unit.secret && state !== 'owned') { add(units, 'div', '???'); continue; }
      const row = add(units, 'div', `${unit.name}: ${state === 'owned' ? 'yours' : state === 'locked' ? 'locked' : `${unit.price} `}`);
      if (state !== 'forSale') continue;
      const buy = document.createElement('button');
      buy.type = 'button'; buy.textContent = 'Recruit'; buy.disabled = save.credits < unit.price;
      buy.addEventListener('click', () => { if (recruit(save, faction, unit)) { void announce('recruited'); writeSave(save); draw(); } });
      row.append(buy);
    }
    intel.replaceChildren();
    const r = save.records;
    add(intel, 'h2', 'Records');
    add(intel, 'div', `Best ${Math.floor(r.bestTime / 60)}:${String(Math.floor(r.bestTime % 60)).padStart(2, '0')} · level ${r.maxLevel} · kills ${r.kills} · wins ${r.wins}`);
    add(intel, 'h2', 'Archive');
    for (const s of STAGES) add(intel, 'div', stageOpen(save, s.n) ? `${s.n}. ${s.name}: ${s.briefing}` : `${s.n}. ???`);
    add(intel, 'h2', `Goals ${save.goals.length}/${GOALS.length}`);
    for (const goal of GOALS) add(intel, 'div', `${save.goals.includes(goal.id) ? '✔' : '·'} ${goal.hint}${goal.secret ? '' : ` (${goal.credits})`}`);
  };
  const show = (name: string) => {
    for (const t of tabs) {
      const on = t.dataset.tab === name;
      t.classList.toggle('on', on);
      document.querySelector<HTMLElement>(`#tab-${t.dataset.tab}`)!.hidden = !on;
    }
    draw();
  };
  for (const t of tabs) t.addEventListener('click', () => { show(t.dataset.tab!); t.blur(); });
  show('structures');
}
