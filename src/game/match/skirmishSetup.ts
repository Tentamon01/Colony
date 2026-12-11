/** The skirmish menu: how many sides, how hard the computer commanders are. */
import { crestOf } from '../hudSkin';
import type { Profile } from '../profile';
import type { Skill } from './ai';
import type { FactionId } from './data';
import type { MatchSetup } from './sim';
import { BIOMES } from './biomes';
import type { BiomeId } from './biomes';
import { MAP_SIZES } from './map';
import type { MapSize } from './map';
import { MAP_KINDS } from './terrain';
import type { MapKind } from './terrain';

export const FACTION_IDS: FactionId[] = ['amber', 'teal', 'violet'];
export const SETUPS = ['1v1', '2v2', '3v3', '4v4', '1v1v1', '1v1v1v1', '2v2v2', '2v2v2v2'] as const;

export interface SkirmishChoice { setup: MatchSetup; skill: Skill }

/** You are player 0 on team 0; everyone else is a computer commander of a faction picked from the seed. */
export function skirmishSetup(profile: Profile): Promise<SkirmishChoice> {
  const menu = document.querySelector<HTMLElement>('#menu')!;
  const choose = <T>(title: string, items: [string, T][]) =>
    new Promise<T>((resolve) => {
      const heading = document.createElement('h1');
      heading.textContent = title;
      menu.replaceChildren(crestOf(profile.faction.id), heading, ...items.map(([text, value]) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
        b.addEventListener('click', () => resolve(value));
        return b;
      }));
      const back = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Back to base' });
      back.addEventListener('click', () => location.reload());
      menu.append(back);
      menu.hidden = false;
    });
  return (async () => {
    const shape = await choose('Skirmish: choose a match', SETUPS.map((s): [string, string] => [`${s.replace(/v/g, ' v ')}  (${s.split('v').reduce((n, x) => n + Number(x), 0)} players)`, s]));
    const map = await choose<MapKind>('Choose a map', MAP_KINDS.map((k): [string, MapKind] => [`${k.name} - ${k.about}`, k.id]));
    const biome = await choose<BiomeId>('Choose the land', BIOMES.map((b): [string, BiomeId] => [`${b.name} - ${b.about}`, b.id]));
    const size = await choose<MapSize>('Choose the size', MAP_SIZES.map((s): [string, MapSize] => [`${s.name} (${s.half * 2} x ${s.half * 2})`, s.id]));
    const skill = await choose<Skill>('Computer commanders', [['Easy', 'easy'], ['Normal', 'normal'], ['Hard', 'hard']]);
    menu.hidden = true;
    const seed = (Date.now() % 100000) + 1;
    const players = shape.split('v').map(Number).flatMap((n, team) => Array.from({ length: n }, (_, i) => ({ team, i })))
      .map(({ team }, id) => ({
        name: id === 0 ? profile.name : `Commander ${id}`,
        team,
        faction: id === 0 ? profile.faction.id as FactionId : FACTION_IDS[(seed + id) % 3]!,
        ai: id !== 0,
      }));
    return { setup: { seed, players, map, biome, size }, skill };
  })();
}
