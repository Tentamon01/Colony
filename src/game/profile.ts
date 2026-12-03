/** What the player chose on first launch. Names are placeholders. */
export const FACTIONS = [
  { id: 'amber', name: 'Amber Charter', accent: 0xe09a2c },
  { id: 'teal', name: 'Teal Assembly', accent: 0x2fb5a6 },
  { id: 'violet', name: 'Violet Union', accent: 0x9a6fe0 },
] as const;

/** `low` and `high` are the two main shades of the dust. */
export const MAPS = [
  { id: 'rust', name: 'Rust Flats', seed: 7, rocks: 70, low: 0x8d563f, high: 0xb77c55 },
  { id: 'ash', name: 'Ash Basin', seed: 19, rocks: 55, low: 0x55555c, high: 0x87868c },
  { id: 'ochre', name: 'Ochre Reach', seed: 33, rocks: 90, low: 0x93713a, high: 0xc4a35e },
  { id: 'frost', name: 'Frost Shelf', seed: 48, rocks: 60, low: 0x7d93a6, high: 0xbfd0da },
  { id: 'moss', name: 'Moss Hollow', seed: 61, rocks: 80, low: 0x4f6046, high: 0x7f8e62 },
] as const;

export type Faction = (typeof FACTIONS)[number];
export type GameMap = (typeof MAPS)[number];
export interface Profile { name: string; faction: Faction; map: GameMap }

const KEY = 'colony.profile';

export const isValidName = (name: string): boolean => name.trim().length >= 2 && name.trim().length <= 24;

export function loadProfile(): Profile | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { name?: unknown; faction?: unknown; map?: unknown } | null;
    const faction = FACTIONS.find((f) => f.id === saved?.faction), map = MAPS.find((m) => m.id === saved?.map);
    return typeof saved?.name === 'string' && isValidName(saved.name) && faction && map ? { name: saved.name, faction, map } : null;
  } catch { return null; }
}

export function saveProfile(p: Profile): void {
  localStorage.setItem(KEY, JSON.stringify({ name: p.name, faction: p.faction.id, map: p.map.id }));
}

export const clearProfile = (): void => localStorage.removeItem(KEY);
