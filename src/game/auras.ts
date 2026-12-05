/** Which units carry an aura, and how big: every Null Choir unit, the craft larger than the singers. */
import { holdEffect } from './effects';
import type { HeldEffect } from './effects';

/** How much bigger than a singer's each slot's aura is drawn. */
const SIZE: Record<number, number> = { 2: 1.6, 3: 1.25, 4: 2.3, 5: 1.12 };

/** A new aura for a unit, tinted its owner's colour, or undefined if that unit has none. Move it with the unit. */
export function unitAura(faction: string, slot: number, accent: number): HeldEffect | undefined {
  return faction === 'violet' ? holdEffect('aura_choir', accent, SIZE[slot] ?? 1) : undefined;
}
