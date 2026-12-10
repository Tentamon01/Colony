import { GOALS, unitsOf } from './progression';
import { TROOPS } from './troops';
import type { TroopKind } from './troops';
import { desk } from './training';
import type { FactionId, Save } from './progression';
import { STAGES, stageOpen } from './survivor/stages';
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
    add(units, 'h2', 'Barracks');
    const status = desk.current?.status();
    if (!status) add(units, 'div', 'Build a barracks to train troops for the base.');
    const squad = unitsOf(faction);
    for (const kind of Object.keys(TROOPS) as TroopKind[]) {
      const spec = TROOPS[kind], name = squad[kind === 'guard' ? 0 : 2]!.name;
      const row = add(units, 'div', `${name}: ${status ? `${status.have[kind]} ready${status.queued[kind] ? `, ${status.queued[kind]} training` : ''}` : 'none'} · ${spec.price} · ${spec.time}s`);
      const buy = document.createElement('button');
      buy.type = 'button'; buy.textContent = 'Train'; buy.disabled = !status || status.room <= 0 || save.credits < spec.price;
      buy.addEventListener('click', () => { if (desk.current?.train(kind)) { void announce('recruited'); draw(); } });
      row.append(buy);
    }
    if (status) add(units, 'div', `Room for ${Math.max(0, status.room)} more. Trained troops wait at the barracks, ready to deploy.`);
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
  // Training goes on while the tab is open: keep its numbers true.
  setInterval(() => { if (!units.hidden) draw(); }, 500);
  show('structures');
}
