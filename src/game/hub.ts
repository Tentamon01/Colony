import { GOALS, unitsOf } from './progression';
import { TROOPS } from './troops';
import type { TroopKind } from './troops';
import { desk } from './training';
import { wornCameo } from './cameo';
import { weather } from './art/weather';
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
  const cards = new Map<TroopKind, HTMLButtonElement>();
  const note = document.createElement('div');
  const squad = unitsOf(faction);
  const draw = () => {
    const status = desk.current?.status();
    // The cards are made once, like the building cards, and only their words change.
    if (desk.current && !cards.size) {
      for (const kind of Object.keys(TROOPS) as TroopKind[]) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'card';
        const price = Object.assign(document.createElement('small'), { textContent: String(TROOPS[kind].price) });
        const label = Object.assign(document.createElement('span'), { textContent: squad[kind === 'guard' ? 0 : 2]!.name });
        b.append(wornCameo(weather(desk.current.picture(kind), 5, 0.4), kind, 50), label, price);
        b.addEventListener('click', () => { if (desk.current?.train(kind)) { void announce('recruited'); draw(); } b.blur(); });
        cards.set(kind, b);
      }
      note.className = 'note';
      units.replaceChildren(...cards.values(), note);
    }
    if (!desk.current) { cards.clear(); units.replaceChildren(Object.assign(document.createElement('div'), { textContent: 'Loading…' })); }
    for (const [kind, b] of cards) {
      const spec = TROOPS[kind];
      b.disabled = !status || status.room <= 0 || save.credits < spec.price;
      const n = status ? status.have[kind] : 0, q = status ? status.queued[kind] : 0;
      b.querySelector('small')!.textContent = q ? `${q} · ${spec.price}` : String(spec.price);
      b.querySelector('span')!.textContent = `${squad[kind === 'guard' ? 0 : 2]!.name} ×${n}`;
    }
    note.textContent = status ? `Room for ${Math.max(0, status.room)} more. Trained troops wait at the barracks, ready to deploy.` : 'Build a barracks to train troops for the base.';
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
