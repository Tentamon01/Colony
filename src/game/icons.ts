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
  // Survivor weapons.
  gun: 'M3 8h13l5 2v2h-9l-2 3H8l-2 5H3l2-7-2-1zM12 12v2',
  cannon: 'M3 16a4 4 0 108 0 4 4 0 10-8 0M8 13l9-9 4 4-10 8',
  lightning: 'M10 2L5 11h5l-3 11 12-13h-6l4-7z',
  missiles: 'M14 3h7v7l-9 9-7-7zM8 15l-5 6M5 12H2M12 19v3',
  beam: 'M2 12h20M5 7l14 0M5 17h14M18 8l4 4-4 4',
  aura: 'M12 9a3 3 0 100 6 3 3 0 100-6M12 3a9 9 0 100 18 9 9 0 100-18',
  drones: 'M9 9h6v6H9zM9 9L5 5M15 9l4-4M9 15l-4 4M15 15l4 4M2 5h6M16 5h6M2 19h6M16 19h6',
  bombs: 'M11 8a7 7 0 100 14 7 7 0 100-14M15 10l3-4M18 6l3-3M18 2v1M22 7h-1',
  rockets: 'M12 2c4 3 4 8 3 13H9C8 10 8 5 12 2zM9 12l-4 5h4M15 12l4 5h-4M10 18l2 4 2-4',
  // Survivor passives.
  health: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  speed: 'M4 5l7 7-7 7M13 5l7 7-7 7',
  experience: 'M12 2l3 7h7l-5.5 4.5 2 7.5-6.500-4.500L5.500 21l2-7.500L2 9h7z',
  pickup: 'M5 3v9a7 7 0 0014 0V3h-5v9a2 2 0 01-4 0V3zM5 7h5M14 7h5',
  cooldown: 'M12 4a9 9 0 100 18 9 9 0 100-18M12 8v5l4 2M9 2h6',
  blast: 'M12 2l2 6 6-3-3 6 5 3-6 2 2 6-6-4-6 4 2-6-6-2 5-3-3-6 6 3z',
  regen: 'M12 20C5 15 2 11 3 7c1-4 7-4 9 0 2-4 8-4 9 0 1 4-2 8-9 13zM12 9v6M9 12h6',
  heal: 'M14 4a6 6 0 00-6 8l-5 6 3 3 6-5a6 6 0 008-6l-4 3-4-4 3-4z',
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
