/**
 * The skirmish lobby: one screen where the match is set up. Pick a battleground (with a picture of the real map it
 * will be), the land and size, then every seat: who plays it, which faction, which team, colour and handicap. Rules
 * on the right: credits, starting troops, game speed and the fog. Choices are remembered between visits.
 */
import { crestOf } from '../hudSkin';
import type { Profile } from '../profile';
import type { Skill } from './ai';
import type { FactionId } from './data';
import type { MatchSetup } from './sim';
import { BIOMES, biomeOf } from './biomes';
import type { BiomeId } from './biomes';
import { MAP_SIZES, skirmishMap } from './map';
import type { MapSize } from './map';
import { MAP_KINDS, WATER_LEVEL } from './terrain';
import type { MapKind } from './terrain';
import './lobby.css';

export const FACTION_IDS: FactionId[] = ['amber', 'teal', 'violet'];
const FACTION_NAMES: Record<FactionId, string> = { amber: 'Bastion Charter', teal: 'Cinder Tribunal', violet: 'Null Choir' };
export const SETUPS = ['1v1', '2v2', '3v3', '4v4', '1v1v1', '1v1v1v1', '2v2v2', '2v2v2v2'] as const;
/** The team colours a seat can wear. */
export const PLAYER_COLOURS: { name: string; hex: number }[] = [
  { name: 'Blue', hex: 0x4aa3ff }, { name: 'Red', hex: 0xff5252 }, { name: 'Green', hex: 0x5ee07a }, { name: 'Gold', hex: 0xffd24a },
  { name: 'Violet', hex: 0xe070ff }, { name: 'Orange', hex: 0xff9a3c }, { name: 'Teal', hex: 0x40e0d0 }, { name: 'White', hex: 0xf0f0f0 },
];

export interface SkirmishChoice { setup: MatchSetup; skill: Skill; /** Game speed: 1 is normal. */ speed: number; /** Fog of war on. */ fog: boolean }

type Seat = 'you' | Skill | 'closed';
interface Slot { type: Seat; faction: FactionId | 'random'; team: number; colour: number; handicap: number }
interface Lobby { map: MapKind; biome: BiomeId; size: MapSize; slots: Slot[]; credits: number; troopers: number; speed: number; fog: boolean }

const SAVE = 'colony.lobby';
const CREDITS = [1500, 3000, 6000, 10000, 20000];
const TROOPERS = [0, 2, 4, 8];
const SPEEDS: [string, number][] = [['Slow', 0.75], ['Normal', 1], ['Fast', 1.5], ['Very fast', 2]];
const HANDICAPS = [50, 75, 100, 125, 150];

const shapeSlots = (shape: string, old: Slot[]): Slot[] => {
  const teams = shape.split('v').map(Number).flatMap((n, team) => Array.from({ length: n }, () => team));
  return Array.from({ length: 8 }, (_, i) => {
    const was = old[i];
    const open = i < teams.length;
    return {
      type: !open ? 'closed' : i === 0 ? 'you' : was && was.type !== 'closed' && was.type !== 'you' ? was.type : 'normal',
      faction: was?.faction ?? 'random', team: open ? teams[i]! : was?.team ?? i, colour: was?.colour ?? i, handicap: was?.handicap ?? 100,
    } as Slot;
  });
};

function load(profile: Profile): Lobby {
  const fresh: Lobby = { map: 'open', biome: 'dust', size: 'standard', slots: shapeSlots('1v1', []), credits: 3000, troopers: 0, speed: 1, fog: true };
  fresh.slots[0]!.faction = profile.faction.id as FactionId;
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE) ?? 'null') as Lobby | null;
    if (saved && saved.slots?.length === 8 && MAP_KINDS.some((k) => k.id === saved.map)) { saved.slots[0]!.type = 'you'; return { ...fresh, ...saved }; }
  } catch { /* start fresh */ }
  return fresh;
}

type Child = Node | string;
const h = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...kids: Child[]): HTMLElementTagNameMap[K] => {
  const { class: cls, ...rest } = props as { class?: string };
  const node = Object.assign(document.createElement(tag), rest);
  if (cls) node.className = cls;
  node.append(...kids);
  return node;
};
const select = <T extends string | number>(options: [string, T][], value: T, change: (v: T) => void): HTMLSelectElement => {
  const s = h('select');
  options.forEach(([text, v], i) => s.append(Object.assign(document.createElement('option'), { value: String(i), textContent: text, selected: v === value })));
  s.addEventListener('change', () => change(options[Number(s.value)]![1]));
  return s;
};

/** Draws the map the match will be played on: water, fords, cliffs, relief, woods, ore and the starting seats. */
function paint(canvas: HTMLCanvasElement, lobby: Lobby, seed: number, seats: Slot[]): void {
  const players = seats.length, size = canvas.width, g = canvas.getContext('2d')!;
  const map = skirmishMap(seed, players, lobby.map, lobby.size), t = map.terrain, biome = biomeOf(lobby.biome);
  const img = g.createImageData(size, size), rgb = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  const low = rgb(biome.low), high = rgb(biome.high), deep = rgb(biome.bed), ford = rgb(biome.ford);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const wx = (x / size - 0.5) * map.half * 2, wz = (y / size - 0.5) * map.half * 2, i = (y * size + x) * 4;
    const wet = t.wetAt(wx, wz), ht = t.heightAt(wx, wz), shade = 0.85 + (t.heightAt(wx - 1.5, wz - 1.5) - t.heightAt(wx + 1.5, wz + 1.5)) * 0.35;
    let c: number[];
    if (wet === 1) c = deep; else if (wet === 2) c = ford;
    else if (t.isSolid(wx, wz)) c = [60, 56, 52];
    else { const k = Math.max(0, Math.min(1, (ht - WATER_LEVEL) / 3)); c = low.map((v, j) => v + (high[j]! - v) * k); }
    img.data[i] = Math.min(255, c[0]! * shade); img.data[i + 1] = Math.min(255, c[1]! * shade); img.data[i + 2] = Math.min(255, c[2]! * shade); img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const at = (v: number) => (v / (map.half * 2) + 0.5) * size;
  g.fillStyle = '#2f4a2a';
  for (const tr of map.trees) g.fillRect(at(tr.x) - 1, at(tr.z) - 1, 2, 2);
  g.fillStyle = '#ffd24a';
  for (const field of map.ore) g.fillRect(at(field.x) - 2, at(field.z) - 2, 4, 4);
  map.starts.forEach((s, i) => {
    g.beginPath(); g.arc(at(s.x), at(s.z), 7, 0, Math.PI * 2);
    g.fillStyle = `#${PLAYER_COLOURS[seats[i]!.colour % 8]!.hex.toString(16).padStart(6, '0')}`; g.fill();
    g.lineWidth = 2; g.strokeStyle = '#000c'; g.stroke();
    g.fillStyle = '#000'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(seats[i]!.team + 1), at(s.x), at(s.z) + 0.5);
  });
}

/** You are seat 0; the rest are computer commanders, or closed. Resolves when the host starts the match. */
export function skirmishSetup(profile: Profile): Promise<SkirmishChoice> {
  const menu = document.querySelector<HTMLElement>('#menu')!;
  const lobby = load(profile), seed = (Date.now() % 100000) + 1;
  return new Promise<SkirmishChoice>((resolve) => {
    const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(lobby)); } catch { /* private mode */ } };
    const active = () => lobby.slots.filter((s) => s.type !== 'closed');
    const preview = h('canvas', { class: 'preview', width: 220, height: 220 });
    let timer = 0;
    const redraw = () => { clearTimeout(timer); timer = window.setTimeout(() => paint(preview, lobby, seed, active()), 50); };

    const mapList = h('div', { class: 'maps' });
    const about = h('p', { class: 'about' });
    const seats = h('div', { class: 'seats' });
    const hint = h('p', { class: 'hint' });
    const start = h('button', { type: 'button', class: 'go', textContent: 'Start match' });

    const fill = () => {
      mapList.replaceChildren(...MAP_KINDS.map((k) => {
        const b = h('button', { type: 'button', textContent: k.name, class: k.id === lobby.map ? 'on' : '' });
        b.addEventListener('click', () => { lobby.map = k.id; save(); fill(); });
        return b;
      }));
      about.textContent = MAP_KINDS.find((k) => k.id === lobby.map)!.about;
      seats.replaceChildren(
        h('div', { class: 'row head' }, ...['Player', 'Faction', 'Team', 'Colour', 'Handicap'].map((t) => h('span', { textContent: t }))),
        ...lobby.slots.map((s, i) => {
          const type: [string, Seat][] = i === 0 ? [[profile.name, 'you']] : [['Computer: easy', 'easy'], ['Computer: normal', 'normal'], ['Computer: hard', 'hard'], ['Closed', 'closed']];
          const row = h('div', { class: `row${s.type === 'closed' ? ' closed' : ''}` });
          const factions: [string, FactionId | 'random'][] = [['Random', 'random'], ...FACTION_IDS.map((f): [string, FactionId] => [FACTION_NAMES[f], f])];
          row.append(
            select(type, s.type, (v) => { s.type = v; save(); fill(); }),
            select(factions, s.faction, (v) => { s.faction = v; save(); }),
            select(Array.from({ length: 8 }, (_, n): [string, number] => [`Team ${n + 1}`, n]), s.team, (v) => { s.team = v; save(); redraw(); }),
            select(PLAYER_COLOURS.map((c, n): [string, number] => [c.name, n]), s.colour, (v) => { s.colour = v; save(); redraw(); }),
            select(HANDICAPS.map((n): [string, number] => [`${n}%`, n]), s.handicap, (v) => { s.handicap = v; save(); }),
          );
          const dot = h('i', { class: 'swatch' }); dot.style.background = `#${PLAYER_COLOURS[s.colour % 8]!.hex.toString(16).padStart(6, '0')}`;
          row.prepend(dot);
          return row;
        }),
      );
      const teams = new Set(active().map((s) => s.team));
      const ok = active().length >= 2 && teams.size >= 2;
      hint.textContent = ok ? `${active().length} players, ${teams.size} sides.` : 'Open at least two seats on different teams.';
      start.disabled = !ok;
      redraw();
    };

    const options = <T extends string | number>(title: string, list: [string, T][], value: T, change: (v: T) => void) =>
      h('label', { class: 'field' }, h('span', { textContent: title }), select(list, value, (v) => { change(v); save(); redraw(); }));
    const preset = h('div', { class: 'presets' }, ...SETUPS.map((shape) => {
      const b = h('button', { type: 'button', textContent: shape.replace(/v/g, ' v ') });
      b.addEventListener('click', () => { lobby.slots = shapeSlots(shape, lobby.slots); save(); fill(); [...preset.children].forEach((c) => c.classList.toggle('on', c === b)); });
      return b;
    }));

    start.addEventListener('click', () => {
      menu.hidden = true;
      const chosen = active();
      const players = chosen.map((s, id) => ({
        name: id === 0 ? profile.name : `Commander ${id}`,
        team: s.team,
        faction: s.faction === 'random' ? FACTION_IDS[(seed + id) % 3]! : s.faction,
        colour: s.colour, handicap: s.handicap,
        ...(id === 0 ? {} : { ai: true, skill: s.type as Skill }),
      }));
      resolve({ setup: { seed, players, credits: lobby.credits, startTroopers: lobby.troopers, map: lobby.map, biome: lobby.biome, size: lobby.size }, skill: 'normal', speed: lobby.speed, fog: lobby.fog });
    });
    const back = h('button', { type: 'button', textContent: 'Back to base' });
    back.addEventListener('click', () => location.reload());

    const left = h('section', { class: 'box' }, h('h2', { textContent: 'Battleground' }), mapList, preview, about,
      options('Land', BIOMES.map((b): [string, BiomeId] => [b.name, b.id]), lobby.biome, (v) => { lobby.biome = v; fill(); }),
      options('Size', MAP_SIZES.map((s): [string, MapSize] => [`${s.name} (${s.half * 2})`, s.id]), lobby.size, (v) => { lobby.size = v; }));
    const middle = h('section', { class: 'box wide' }, h('h2', { textContent: 'Players' }), preset, seats, hint);
    const right = h('section', { class: 'box' }, h('h2', { textContent: 'Rules' }),
      options('Starting credits', CREDITS.map((n): [string, number] => [String(n), n]), lobby.credits, (v) => { lobby.credits = v; }),
      options('Starting troopers', TROOPERS.map((n): [string, number] => [n ? String(n) : 'None', n]), lobby.troopers, (v) => { lobby.troopers = v; }),
      options('Game speed', SPEEDS, lobby.speed, (v) => { lobby.speed = v; }),
      options('Fog of war', [['On', 1], ['Off: see everything', 0]], lobby.fog ? 1 : 0, (v) => { lobby.fog = v === 1; }));
    menu.replaceChildren(crestOf(profile.faction.id), h('h1', { textContent: 'Skirmish lobby' }), h('div', { class: 'lobby' }, left, middle, right), h('div', { class: 'foot' }, back, start));
    menu.hidden = false;
    fill();
  });
}
