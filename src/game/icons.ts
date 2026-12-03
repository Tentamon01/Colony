/** Line icons drawn for this game. */
const PATHS = {
  build: 'M3 21V10l9-6 9 6v11M9 21v-6h6v6',
  defences: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  upgrades: 'M6 13l6-6 6 6M6 19l6-6 6 6',
  units: 'M12 4a3 3 0 100 6 3 3 0 000-6zM5 21c0-5 3-8 7-8s7 3 7 8',
  goals: 'M5 21V4M5 5h12l-3 4 3 4H5',
  credits: 'M12 3l8 9-8 9-8-9zM4 12h16',
  power: 'M13 2L4 14h7l-1 8 10-13h-7z',
  survivor: 'M12 2v5M12 17v5M2 12h5M17 12h5M12 7a5 5 0 100 10 5 5 0 000-10z',
  stay: 'M7 5v14M17 5v14',
  scout: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  patrol: 'M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5',
  auto: 'M5 20l7-16 7 16M8 14h8',
};
export type IconName = keyof typeof PATHS;

export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', PATHS[name]);
  svg.append(path);
  return svg;
}

/** Puts an icon in front of every element that asks for one with `data-icon`. */
export function decorate(root: ParentNode): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-icon]')) {
    if (!el.querySelector(':scope > .icon')) el.prepend(icon(el.dataset.icon as IconName));
  }
}
