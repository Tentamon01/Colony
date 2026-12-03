import { FACTIONS, MAPS, isValidName } from './profile';
import type { Profile } from './profile';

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

  return (async () => {
    const name = await askName();
    const faction = await choose('Choose a faction', FACTIONS, (f) => f.accent);
    const map = await choose('Choose a map', MAPS, (m) => m.high);
    menu.hidden = true;
    return { name, faction, map };
  })();
}
