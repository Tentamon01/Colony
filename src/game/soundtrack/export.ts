/**
 * Renders songs and hands them to tools/soundtrack-receiver.mjs. Not part of the game: with `npm run dev` and the
 * receiver running, call exportAll() from the browser console.
 */
import { FOLDERS, scoreOf, songList } from './index.ts';
import type { Faction } from './index.ts';
import type { Score } from './score.ts';
import { renderStudio } from './studio.ts';

const RECEIVER = 'http://127.0.0.1:5198/';

export async function send(score: Score, folder: string, name: string): Promise<void> {
  const audio = await renderStudio(score);
  const left = audio.getChannelData(0), right = audio.getChannelData(1);
  const data = new Float32Array(left.length * 2);
  for (let i = 0; i < left.length; i++) { data[i * 2] = left[i]!; data[i * 2 + 1] = right[i]!; }
  const reply = await fetch(`${RECEIVER}?folder=${encodeURIComponent(folder)}&name=${encodeURIComponent(name)}`, { method: 'POST', body: data });
  if (!reply.ok) throw new Error(`the receiver refused ${name}: ${reply.status}`);
}

/** Every song, one after another. `report` hears of each as it is written. */
export async function exportAll(report: (done: number, name: string) => void = () => {}): Promise<void> {
  let done = 0;
  for (const faction of Object.keys(FOLDERS) as Faction[]) {
    for (const song of songList(faction)) {
      const name = song.file.split('/').at(-1)!.replace(/\.ogg$/, '');
      await send(scoreOf(faction, song.n), FOLDERS[faction], name);
      report(++done, name);
    }
  }
}
