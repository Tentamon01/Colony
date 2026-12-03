import { newSave } from './progression';
import type { Save } from './progression';

const KEY = 'colony.save';

export function loadSave(): Save {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
    const fresh = newSave();
    return { ...fresh, ...saved, records: { ...fresh.records, ...saved?.records } };
  } catch { return newSave(); }
}

export const writeSave = (save: Save): void => localStorage.setItem(KEY, JSON.stringify(save));
export const clearSave = (): void => localStorage.removeItem(KEY);
