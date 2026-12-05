/** What the player chose on first launch. Names are placeholders. */
export const FACTIONS = [
  { id: 'amber', name: 'Bastion Charter', accent: 0xe09a2c },
  { id: 'teal', name: 'The Cinder Tribunal', accent: 0x2fb5a6 },
  { id: 'violet', name: 'The Null Choir', accent: 0x9a6fe0 },
] as const;

/** `low` and `high` are the two main shades of the dust. */
export const MAPS = [
  { id: 'rust', name: 'Rust Flats', seed: 7, rocks: 70, low: 0x8d563f, high: 0xb77c55 },
  { id: 'ash', name: 'Ash Basin', seed: 19, rocks: 55, low: 0x55555c, high: 0x87868c },
  { id: 'ochre', name: 'Ochre Reach', seed: 33, rocks: 90, low: 0x93713a, high: 0xc4a35e },
  { id: 'frost', name: 'Frost Shelf', seed: 48, rocks: 60, low: 0x7d93a6, high: 0xbfd0da },
  { id: 'moss', name: 'Moss Hollow', seed: 61, rocks: 80, low: 0x4f6046, high: 0x7f8e62 },
] as const;

/** The colours a player may pick from; any other can be mixed by hand. */
export const TEAM_COLORS = [0xd8463a, 0x3d7be0, 0x43a851, 0xe8c230, 0xe8832a, 0x2fb5a6, 0x9a6fe0, 0xe0609e] as const;

/** `accent` is the player's team colour. */
export type Faction = { id: (typeof FACTIONS)[number]['id']; name: string; accent: number };
export type GameMap = (typeof MAPS)[number];
export interface Profile { name: string; faction: Faction; map: GameMap }

const KEY = 'colony.profile';

export const isValidName = (name: string): boolean => name.trim().length >= 2 && name.trim().length <= 24;

export function loadProfile(): Profile | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { name?: unknown; faction?: unknown; map?: unknown; color?: unknown } | null;
    const faction = FACTIONS.find((f) => f.id === saved?.faction), map = MAPS.find((m) => m.id === saved?.map);
    return typeof saved?.name === 'string' && isValidName(saved.name) && faction && map ? { name: saved.name, faction: typeof saved.color === 'number' ? { ...faction, accent: saved.color & 0xffffff } : faction, map } : null;
  } catch { return null; }
}

export function saveProfile(p: Profile): void {
  localStorage.setItem(KEY, JSON.stringify({ name: p.name, faction: p.faction.id, map: p.map.id, color: p.faction.accent }));
}

export const clearProfile = (): void => localStorage.removeItem(KEY);
