import { FACTIONS, MAPS, TEAM_COLORS, isValidName } from './profile';
import type { Profile } from './profile';
import { crestOf, wearFaction } from './hudSkin';

const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

/** Asks for a name, a faction and a map, one step at a time. */
export function firstLaunch(): Promise<Profile> {
  const menu = document.querySelector<HTMLElement>('#menu')!;
  menu.hidden = false;

  const step = (title: string, ...content: HTMLElement[]) => {
    const heading = document.createElement('h1');
    heading.textContent = title;
    menu.replaceChildren(heading, ...content);
  };
  const choose = <T extends { name: string }>(title: string, items: readonly T[], color: (item: T) => number) =>
    new Promise<T>((resolve) => {
      step(title, ...items.map((item) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = item.name; b.style.borderColor = css(color(item));
        b.addEventListener('click', () => resolve(item));
        return b;
      }));
    });
  /** Each faction is shown in its own look: crest, frame and lettering. */
  const chooseFaction = () =>
    new Promise<(typeof FACTIONS)[number]>((resolve) => {
      const row = document.createElement('div');
      row.className = 'factions';
      row.append(...FACTIONS.map((f) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'faction'; b.dataset.wear = f.id; b.style.setProperty('--accent', css(f.accent));
        b.append(crestOf(f.id), Object.assign(document.createElement('strong'), { textContent: f.name }));
        b.addEventListener('click', () => resolve(f));
        return b;
      }));
      step('Choose a faction', row);
    });
  const askName = () =>
    new Promise<string>((resolve) => {
      const form = document.createElement('form');
      const field = document.createElement('input');
      field.maxLength = 24; field.placeholder = '2 to 24 characters'; field.setAttribute('aria-label', 'Username');
      const next = document.createElement('button');
      next.textContent = 'Continue'; next.disabled = true;
      field.addEventListener('input', () => { next.disabled = !isValidName(field.value); });
      form.addEventListener('submit', (e) => { e.preventDefault(); if (isValidName(field.value)) resolve(field.value.trim()); });
      form.append(field, next);
      step('Choose a username', form);
      field.focus();
    });

  const askColor = (start: number) =>
    new Promise<number>((resolve) => {
      const swatches = document.createElement('div');
      swatches.className = 'swatches';
      swatches.append(...TEAM_COLORS.map((color) => {
        const b = document.createElement('button');
        b.type = 'button'; b.style.background = css(color); b.setAttribute('aria-label', `Colour ${css(color)}`);
        b.addEventListener('click', () => resolve(color));
        return b;
      }));
      const mix = document.createElement('input');
      mix.type = 'color'; mix.value = css(start); mix.setAttribute('aria-label', 'Your own colour');
      const use = document.createElement('button');
      use.type = 'button'; use.textContent = 'Use my own colour';
      use.addEventListener('click', () => resolve(parseInt(mix.value.slice(1), 16)));
      const own = document.createElement('form');
      own.append(mix, use);
      step('Choose your team colour', swatches, own);
    });

  return (async () => {
    const name = await askName();
    const faction = await chooseFaction();
    wearFaction(faction);
    const accent = await askColor(faction.accent);
    wearFaction({ ...faction, accent });
    const map = await choose('Choose a map', MAPS, (m) => m.high);
    menu.hidden = true;
    return { name, faction: { ...faction, accent }, map };
  })();
}
