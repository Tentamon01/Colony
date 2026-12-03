/** What a level-up card says: the pick, what the next level changes, and what it pairs with to evolve. */
import { PARTNERS, PASSIVES, WEAPONS } from './sim';
import type { Choice, PassiveId, WeaponId } from './sim';

export const MAX_PIPS = 8;

const ABOUT: Record<WeaponId, string> = {
  gun: 'Quick shots at the nearest enemy.',
  cannon: 'Slow shells that burst on impact.',
  lightning: 'A bolt that jumps from enemy to enemy.',
  missiles: 'Missiles that steer to their targets.',
  beam: 'A beam through everything in a line.',
  aura: 'Hurts and pushes back all who come close.',
  drones: 'Drones circle you and strike on contact.',
  bombs: 'Charges dropped at your feet, on a short fuse.',
  rockets: 'A heavy strike on the thickest crowd.',
};
const NAMES: Record<PassiveId, string> = { health: 'Plating', speed: 'Drive', experience: 'Learning', pickup: 'Magnet', cooldown: 'Loader', blast: 'Charge', regen: 'Repair kit' };

export interface Card { name: string; kind: string; about: string; stats: string[]; level: number; pair: string }

/** What this level of a weapon adds besides its numbers. */
function bonus(id: WeaponId, level: number): string {
  if ((id === 'gun' || id === 'cannon') && (level === 3 || level === 6)) return '+1 shot';
  if (id === 'missiles' && level > 1) return '+1 missile';
  if (id === 'lightning' && level > 1) return '+1 jump';
  if (id === 'beam' && (level === 4 || level === 7)) return '+2 beams';
  if (id === 'bombs' && level > 1 && level % 2 === 1) return '+1 bomb';
  if (id === 'rockets' && level === 5) return '+1 strike';
  return '';
}

/** `owned` is the level held now (0 if none); `has` says whether the other half of a pair is held. */
export function card(c: Choice, owned: number, has: (id: WeaponId | PassiveId) => boolean): Card {
  if (c.type === 'heal') return { name: 'Repair', kind: 'Supply', about: 'Patch up on the spot.', stats: ['Full health'], level: 0, pair: '' };
  const level = owned + 1;
  if (c.type === 'passive') {
    const feeds = (Object.keys(PARTNERS) as WeaponId[]).filter((w) => PARTNERS[w] === c.id);
    const held = feeds.filter(has);
    return {
      name: NAMES[c.id], kind: 'Passive', about: PASSIVES[c.id], stats: [owned ? `Taken ${owned} → ${level}` : 'First one'], level,
      pair: feeds.length ? `Evolves ${(held.length ? held : feeds).map((w) => WEAPONS[w].name).join(', ')}` : '',
    };
  }
  const def = WEAPONS[c.id];
  const at = (pair: readonly [number, number], l: number) => pair[0] + ((pair[1] - pair[0]) * (l - 1)) / 7;
  const change = (label: string, pair: readonly [number, number], digits: number, unit = '') => {
    const next = `${at(pair, level).toFixed(digits)}${unit}`;
    return owned ? `${label} ${at(pair, owned).toFixed(digits)} → ${next}` : `${label} ${next}`;
  };
  const stats = [change('Damage', def.damage, 0)];
  // Some strike at a steady beat that levels do not change.
  if (def.cooldown[0] !== def.cooldown[1]) stats.push(change('Every', def.cooldown, 2, 's'));
  const extra = bonus(c.id, level);
  if (extra) stats.push(extra);
  const partner = PARTNERS[c.id];
  return { name: def.name, kind: 'Weapon', about: ABOUT[c.id], stats, level, pair: `Evolves at 8 with ${NAMES[partner]}${has(partner) ? ' (held)' : ''}` };
}
