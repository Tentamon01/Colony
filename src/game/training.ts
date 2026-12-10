/** The barracks desk: what the Units tab trains. The base's troop system fills it in while a base is on screen. */
import type { MeshData } from '@engine/index';
import type { TroopKind } from './troops';

export interface Desk {
  /** Troops standing, troops being trained, and how many more the barracks can take; null while there is no barracks. */
  status(): { have: Record<TroopKind, number>; queued: Record<TroopKind, number>; room: number; next: number } | null;
  /** The model a card shows. */
  picture(kind: TroopKind): MeshData;
  /** Pays for one and puts it in the queue. */
  train(kind: TroopKind): boolean;
}

export const desk: { current: Desk | null } = { current: null };
