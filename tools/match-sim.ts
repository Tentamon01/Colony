/**
 * Runs whole matches with no screen: `node tools/match-sim.ts [setup] [minutes] [seed]`, setup like 1v1 or 2v2 or 1v1v1v1.
 * Prints how each ended and a hash of the final state; every match runs twice and the hashes must agree.
 */
import { Commander } from '../src/game/match/ai.ts';
import type { FactionId } from '../src/game/match/data.ts';
import type { MapSize } from '../src/game/match/map.ts';
import type { MapKind } from '../src/game/match/terrain.ts';
import { Match } from '../src/game/match/sim.ts';

const FACTIONS: FactionId[] = ['amber', 'teal', 'violet'];
const [setupArg = '1v1', minutesArg = '20', seedArg = '1', kindArg = 'open', sizeArg = ''] = process.argv.slice(2);
const sides = setupArg.split('v').map(Number);
const players = sides.flatMap((n, team) => Array.from({ length: n }, (_, i) => ({ name: `P${team}${i}`, team, faction: FACTIONS[(team + i) % 3]!, ai: true })));
const minutes = Number(minutesArg), seed = Number(seedArg);

function run(): { m: Match; ms: number } {
  const m = new Match({ seed, players, map: kindArg as MapKind, size: (sizeArg || undefined) as MapSize | undefined });
  const ai = players.map((_, i) => new Commander(i, seed));
  const start = performance.now();
  while (!m.over && m.seconds < minutes * 60) m.step(ai.flatMap((c) => c.think(m)));
  return { m, ms: performance.now() - start };
}

const a = run(), b = run();
const m = a.m;
console.log(`${kindArg} ${setupArg} seed ${seed}: ${m.over ? `team ${m.winner} won` : 'time up'} at ${Math.floor(m.seconds / 60)}:${String(Math.floor(m.seconds % 60)).padStart(2, '0')} (${a.ms.toFixed(0)} ms for ${m.tick} ticks)`);
for (const p of m.players) {
  const mine = m.mine(p.id);
  console.log(`  ${p.name} ${p.faction.padEnd(6)} team ${p.team} ${p.alive ? 'alive' : 'out  '} credits ${Math.round(p.credits)} units ${mine.units.length} buildings ${mine.buildings.length} kills ${p.kills} lost ${p.lost}`);
}
console.log(a.m.hash() === b.m.hash() ? `deterministic: ${a.m.hash()}` : `MISMATCH ${a.m.hash()} vs ${b.m.hash()}`);
process.exit(a.m.hash() === b.m.hash() ? 0 : 1);
