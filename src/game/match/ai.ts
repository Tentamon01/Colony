/**
 * A computer commander. It reads the match the way a player would (its own buildings and units, and the enemy it can
 * see) and hands back orders; it never touches the match itself. It has its own seeded random source, so a match
 * with computer players still repeats exactly.
 */
import { BUILDINGS, UNITS, ammoOf, flies, isWall } from './data.ts';
import type { BuildingKind, UnitKind } from './data.ts';
import { rng } from './rng.ts';
import type { Random } from './rng.ts';
import { wallLine } from './sim.ts';
import type { Match, PlayerOrder } from './sim.ts';

export type Skill = 'easy' | 'normal' | 'hard';
/** How many troops it gathers before an attack, and how often it thinks (in ticks). */
const SKILL = { easy: { wave: 14, every: 40 }, normal: { wave: 10, every: 20 }, hard: { wave: 7, every: 12 } } as const;

export class Commander {
  private readonly random: Random;
  private attacked = 0;
  private strafed = 0;
  private walled = false;

  constructor(readonly player: number, seed: number, private readonly skill: Skill = 'normal') {
    this.random = rng(seed * 31 + player * 977);
  }

  think(m: Match): PlayerOrder[] {
    const cfg = SKILL[this.skill];
    if (m.tick % cfg.every !== this.player % cfg.every) return [];
    const me = m.players[this.player]!;
    if (!me.alive) return [];
    const out: PlayerOrder[] = [];
    const { units, buildings } = m.mine(this.player);
    const order = (o: PlayerOrder['order']) => out.push({ player: this.player, order: o });
    let credits = me.credits;
    const afford = (cost: number) => { if (credits < cost) return false; credits -= cost; return true; };

    const vehicle = units.find((u) => u.kind === 'vehicle');
    if (vehicle && !buildings.length) { order({ t: 'deploy', unit: vehicle.id }); return out; }
    const hq = buildings.find((b) => b.kind === 'hq');
    if (!hq) return out;

    const count = (kind: BuildingKind) => buildings.filter((b) => b.kind === kind).length;
    const done = (kind: BuildingKind) => buildings.filter((b) => b.kind === kind && b.left <= 0);
    const DEFENCES: BuildingKind[] = ['turret', 'tower', 'flak', 'wall', 'gate'];
    const building = buildings.some((b) => b.left > 0 && !DEFENCES.includes(b.kind));
    const power = m.power(this.player);
    /** Enemy aircraft, so how much anti-air to put up. */
    const enemyAir = m.units.filter((u) => m.hostile(this.player, u.owner) && flies(u.kind)).length;
    const haulers = units.filter((u) => u.kind === 'harvester').length + buildings.reduce((n, b) => n + b.queue.filter((q) => q.kind === 'harvester').length, 0);

    // No haulers means no income at all: the first one comes before anything else is bought.
    const firstRefinery = done('refinery')[0];
    if (firstRefinery && haulers === 0) {
      if (afford(UNITS.harvester.cost)) order({ t: 'train', kind: 'harvester', at: firstRefinery.id });
      return out;
    }

    // It puts money by for the motor works and then the airfield before spending on more troops.
    const needMotor = !count('motorWorks') && !!done('refinery').length && m.seconds > 180;
    const needAir = !count('airfield') && !!done('motorWorks').length && m.seconds > 300;
    const saveFor = needMotor ? BUILDINGS.motorWorks.cost : needAir ? BUILDINGS.airfield.cost : 0;
    const spare = (cost: number) => credits >= saveFor + cost || (!saveFor && true);

    // What to build next, one thing at a time.
    if (!building) {
      let want: BuildingKind | null = null;
      if (power.supply - power.demand < 40) want = 'power';
      else if (!count('refinery')) want = 'refinery';
      else if (!count('barracks')) want = 'barracks';
      else if (!count('motorWorks') && done('refinery').length && m.seconds > 180) want = 'motorWorks';
      else if (count('refinery') < 2 && units.length > 4) want = 'refinery';
      else if (needAir) want = 'airfield';
      else if (count('flak') < Math.min(3, enemyAir) && done('barracks').length) want = 'flak';
      else if (count('turret') < 2 + Math.floor(m.seconds / 240)) want = 'turret';
      else if (count('tower') < Math.floor(m.seconds / 300) && done('barracks').length) want = 'tower';
      else if (count('barracks') < 2 && me.credits > 1800) want = 'barracks';
      if (want && afford(BUILDINGS[want].cost)) {
        const spot = this.place(m, want, hq.x, hq.z);
        if (spot) order({ t: 'build', kind: want, x: spot.x, z: spot.z });
      }
    }

    // A wall across the way the enemy comes from, with a gate in the middle for its own troops.
    if (m.seconds > 240 && credits > 600 && !this.walled) {
      const foe = this.nearestFoe(m, hq);
      if (foe) {
        const a = Math.atan2(foe.z - hq.z, foe.x - hq.x), cx = hq.x + Math.cos(a) * 9, cz = hq.z + Math.sin(a) * 9;
        const px = -Math.sin(a), pz = Math.cos(a);
        const tiles = wallLine({ x: cx - px * 5, z: cz - pz * 5 }, { x: cx + px * 5, z: cz + pz * 5 });
        const mid = tiles[Math.floor(tiles.length / 2)]!;
        const gateHere = m.buildings.some((b) => b.owner === this.player && b.kind === 'gate' && b.x === mid.x && b.z === mid.z);
        let placed = 0, open = 0;
        for (const t of tiles) {
          if (gateHere && Math.hypot(t.x - mid.x, t.z - mid.z) < 1.6) continue;
          const here = m.buildings.find((b) => b.owner === this.player && isWall(b.kind) && b.x === t.x && b.z === t.z);
          if (here) { if (here.left > 0) open++; continue; }
          if (m.refusal(this.player, 'wall', t.x, t.z) || !afford(BUILDINGS.wall.cost)) { open++; continue; }
          order({ t: 'build', kind: 'wall', x: t.x, z: t.z });
          if (++placed >= 5) break;
        }
        // The gate goes in once the pieces under it are up.
        if (!placed && !open && !gateHere && !m.refusal(this.player, 'gate', mid.x, mid.z) && afford(BUILDINGS.gate.cost)) order({ t: 'build', kind: 'gate', x: mid.x, z: mid.z });
        if (gateHere && !placed && !open) this.walled = true;
      }
    }

    // Haulers: two for the first refinery, then one per refinery more.
    const refinery = done('refinery')[0];
    if (refinery && haulers < 1 + count('refinery') && afford(UNITS.harvester.cost)) order({ t: 'train', kind: 'harvester', at: refinery.id });

    // Troops: a mix, heavier as the match goes on.
    const army = units.filter((u) => u.kind === 'trooper' || u.kind === 'heavy' || u.kind === 'tank' || u.kind === 'mortar');
    for (const b of done('barracks')) {
      if (b.queue.length >= 2) continue;
      const kind: UnitKind = this.random() < Math.min(0.6, m.seconds / 600) ? 'heavy' : 'trooper';
      if (spare(UNITS[kind].cost) && afford(UNITS[kind].cost)) order({ t: 'train', kind, at: b.id });
    }

    // Vehicles from the motor works: mostly tanks, with a mortar now and then.
    for (const b of done('motorWorks')) {
      if (b.queue.length >= 2) continue;
      const kind: UnitKind = this.random() < 0.25 ? 'mortar' : 'tank';
      if (spare(UNITS[kind].cost) && afford(UNITS[kind].cost)) order({ t: 'train', kind, at: b.id });
    }

    // Aircraft from the airfield: mostly gunships, a bomber now and then, up to six.
    const fliers = units.filter((u) => flies(u.kind) && u.kind !== 'skyhook');
    for (const b of done('airfield')) {
      if (b.queue.length >= 1 || fliers.length + b.queue.length >= 6) continue;
      const kind: UnitKind = this.random() < 0.3 ? 'bomber' : 'gunship';
      if (afford(UNITS[kind].cost)) order({ t: 'train', kind, at: b.id });
    }
    // A strike from the air once there are enough rested aircraft: bombers go for buildings, gunships for whatever they meet.
    const rested = fliers.filter((u) => u.ammo !== undefined && u.ammo >= ammoOf(u.kind) * 0.99 && !u.goal && u.target === undefined);
    if (rested.length >= 3 && m.tick - this.strafed > 600) {
      const foe = this.nearestFoe(m, hq);
      if (foe) { this.strafed = m.tick; order({ t: 'move', units: rested.map((u) => u.id), x: foe.x, z: foe.z, attack: true }); }
    }

    // Attack in waves, at the nearest enemy start; troops the wave leaves behind guard home.
    const idle = army.filter((u) => !u.goal && u.target === undefined);
    if (idle.length >= cfg.wave && m.tick - this.attacked > 400) {
      const foe = this.nearestFoe(m, hq);
      if (foe) {
        this.attacked = m.tick;
        order({ t: 'move', units: idle.map((u) => u.id), x: foe.x, z: foe.z, attack: true });
      }
    }
    return out;
  }

  private nearestFoe(m: Match, from: { x: number; z: number }): { x: number; z: number } | null {
    let best: { x: number; z: number } | null = null, bd = Infinity;
    for (const p of m.players) {
      if (!p.alive || p.team === m.players[this.player]!.team) continue;
      // Aim at a building of theirs when it is known, and at their start otherwise.
      const target = m.buildings.find((b) => b.owner === p.id && b.kind === 'hq') ?? m.buildings.find((b) => b.owner === p.id) ?? p.start;
      const d = Math.hypot(target.x - from.x, target.z - from.z);
      if (d < bd) { bd = d; best = { x: target.x, z: target.z }; }
    }
    return best;
  }

  /** A spot near the headquarters where the building fits, or none. */
  private place(m: Match, kind: BuildingKind, x: number, z: number): { x: number; z: number } | null {
    for (let i = 0; i < 40; i++) {
      const a = this.random() * Math.PI * 2, d = 4.5 + this.random() * 6;
      const px = Math.round((x + Math.cos(a) * d) * 2) / 2, pz = Math.round((z + Math.sin(a) * d) * 2) / 2;
      if (!m.refusal(this.player, kind, px, pz)) return { x: px, z: pz };
    }
    return null;
  }
}
