/**
 * The rules of a Survivor run: seeded, fixed steps, no drawing. Timings, weapons, passives, the experience
 * curve and difficulties follow docs/design.md; enemy, unit and boss numbers are placeholders.
 */
import type { Perk } from '../base';
import type { Circle, Point } from '../ground';

export const RUN_SECONDS = 600;
const MID_BOSS = 300;
const ENEMY_CAP = 420, PICKUP_CAP = 450;
const HORDES = [120, 200, 420, 510];

export const DIFFICULTIES = {
  easy: { health: 0.75, spawn: 0.8, damage: 0.7 },
  normal: { health: 1, spawn: 1, damage: 1 },
  hard: { health: 1.35, spawn: 1.2, damage: 1.3 },
} as const;
export type Difficulty = keyof typeof DIFFICULTIES;

/** By roster slot. */
export const UNIT_STATS = [
  { health: 110, speed: 5, armour: 0, vehicle: false },
  { health: 130, speed: 4.6, armour: 1, vehicle: false },
  { health: 120, speed: 6.4, armour: 0, vehicle: true },
  { health: 180, speed: 4.4, armour: 2, vehicle: false },
  { health: 260, speed: 4, armour: 4, vehicle: true },
  { health: 160, speed: 5.4, armour: 2, vehicle: false },
] as const;

/** Level 1 and top level (8) of cooldown and damage. */
export const WEAPONS = {
  gun: { name: 'Rapid gun', cooldown: [0.5, 0.24], damage: [13, 34] },
  cannon: { name: 'Cannon', cooldown: [1.05, 0.55], damage: [32, 85] },
  lightning: { name: 'Chain lightning', cooldown: [1.7, 0.9], damage: [26, 70] },
  missiles: { name: 'Homing missiles', cooldown: [2.3, 1.25], damage: [22, 48] },
  beam: { name: 'Piercing beam', cooldown: [2.6, 1.3], damage: [45, 120] },
  aura: { name: 'Aura', cooldown: [0.5, 0.5], damage: [11, 26] },
  drones: { name: 'Orbiting drones', cooldown: [0.45, 0.45], damage: [16, 38] },
  bombs: { name: 'Planted bombs', cooldown: [3, 1.6], damage: [60, 150] },
  rockets: { name: 'Rocket strike', cooldown: [8, 4], damage: [160, 420] },
} as const;
export type WeaponId = keyof typeof WEAPONS;

export const PASSIVES = {
  health: '+20 health, +1 armour',
  speed: '+8% speed',
  experience: '+10% experience',
  pickup: '+30% pickup range',
  cooldown: '-6% cooldowns',
  blast: '+12% blast, +5% damage',
  regen: '+0.5 health a second',
} as const;
export type PassiveId = keyof typeof PASSIVES;

/** The passive each weapon needs, with level 8 and a supply drop, to evolve. Pairs are placeholders. */
export const PARTNERS: Record<WeaponId, PassiveId> = {
  gun: 'cooldown', cannon: 'blast', lightning: 'experience', missiles: 'speed', beam: 'pickup', aura: 'regen', drones: 'health', bombs: 'blast', rockets: 'cooldown',
};

export const EVENTS = {
  airDrop: 'Enemy air drop!',
  storm: 'Lightning storm',
  reinforcements: 'Friendly reinforcements',
  nuke: 'Nuclear warning: leave the marked ground!',
  invulnerable: 'Invulnerable',
  slow: 'Time slows',
  oreBoom: 'Ore boom',
  supply: 'Supply air drop',
  swarm: 'Drone swarm',
} as const;
export type EventId = keyof typeof EVENTS;

/** The mini build. Prices (in this run's credits) and strengths are placeholders; limits and the ore rules follow the design. */
export const BUILDS = { refinery: { name: 'Mini refinery', cost: 40, limit: 2 }, defence: { name: 'Small defence', cost: 30, limit: 4 } } as const;
export type BuildId = keyof typeof BUILDS;
const ORE_REACH = 6;
export interface Structure extends Point { kind: BuildId; health: number; wait: number; truck: Point & { toOre: boolean; mining: number; ore: Point } | null }

export const experienceNeeded = (level: number): number => {
  const l = level - 1;
  return Math.round(5 + 4.5 * l + 0.3 * l * l);
};

/** Enemy tiers, in the order they appear. */
export const TIERS = [
  { from: 0, health: 16, speed: 2.2, damage: 6, radius: 0.35 },
  { from: 40, health: 12, speed: 3.6, damage: 5, radius: 0.3 },
  { from: 90, health: 42, speed: 2.3, damage: 9, radius: 0.4 },
  { from: 150, health: 70, speed: 2.6, damage: 12, radius: 0.45 },
  { from: 170, health: 55, speed: 4, damage: 10, radius: 0.5 },
  { from: 260, health: 190, speed: 2.4, damage: 16, radius: 0.55 },
  { from: 330, health: 160, speed: 3.4, damage: 14, radius: 0.65 },
  { from: 390, health: 420, speed: 2, damage: 24, radius: 0.85 },
] as const;

export type Rank = 'normal' | 'midBoss' | 'finalBoss' | 'secretBoss';
export interface Enemy extends Point { tier: number; rank: Rank; health: number; speed: number; damage: number; radius: number; droneWait: number; /** Health when last looked at, to tell how hard it has been hit. */ was: number }
export interface Pickup extends Point { kind: 'ore' | 'credits' | 'supply' | 'heal' | 'magnet' | 'bomb'; value: number }
/** `weapon` says which one fired it, so that each is drawn as its own. */
export interface Shot extends Point { weapon: WeaponId; vx: number; vz: number; damage: number; blast: number; life: number; homing: boolean }
export interface Bomb extends Point { fuse: number; damage: number; blast: number }
/** Something to see for a moment: a bolt or beam from here to there, or a burst. */
export interface Flash { x: number; z: number; tx: number; tz: number; radius: number; life: number; kind?: 'beam' | 'rocket' }
export type Choice = { type: 'weapon'; id: WeaponId } | { type: 'passive'; id: PassiveId } | { type: 'heal' };

export interface RunOptions { seed: number; half: number; obstacles: Circle[]; slot: number; difficulty: Difficulty; stageHealth?: number; bonus?: Partial<Record<Perk, number>>; ore?: Point[]; unlocked: (unlock: string) => boolean }

export class Sim {
  time = 0;
  level = 1;
  experience = 0;
  kills = 0;
  credits = 0;
  supplyDrops = 0;
  midBosses = 0;
  health: number;
  readonly player = { x: 0, z: 0, facing: 0 };
  readonly weapons = new Map<WeaponId, { level: number; wait: number }>([['gun', { level: 1, wait: 0 }]]);
  readonly passives = new Map<PassiveId, number>();
  readonly enemies: Enemy[] = [];
  readonly pickups: Pickup[] = [];
  readonly shots: Shot[] = [];
  readonly bombs: Bomb[] = [];
  flashes: Flash[] = [];
  /** The newly destroyed, kept a moment so that they can be seen to fall. */
  readonly deaths: { x: number; z: number; tier: number; radius: number; at: number }[] = [];
  /** Damage done a moment ago, for showing as numbers. */
  readonly hits: { x: number; z: number; amount: number; at: number }[] = [];
  /** Waiting for the player to pick one; the run stands still. */
  choices: Choice[] | null = null;
  over: 'won' | 'lost' | null = null;
  readonly evolved = new Set<WeaponId>();
  readonly structures: Structure[] = [];
  readonly oreFields: (Point & { found: boolean })[] = [];
  refineriesBuilt = 0;
  private revived = false;
  /** The latest thing to announce, and how long it stays. */
  notice = { text: '', left: 0 };
  /** Marked ground that blows up when the time is out. */
  nuke: (Point & { left: number }) | null = null;
  effect: { id: EventId; left: number } | null = null;
  private eventWait: number;
  private strikeWait = 0;
  private crateWait = 45;
  private spawnWait = 0;
  private horde = 0;
  private midSpawned = false;
  private secretSpawned = false;
  private finalSpawned = false;
  private state: number;
  /** The obstacles by square of ground, so that each mover looks only at the ones near it. */
  private readonly near8 = new Map<number, Circle[]>();

  constructor(readonly options: RunOptions) {
    this.state = options.seed >>> 0 || 1;
    this.health = this.maxHealth;
    this.eventWait = 180 + this.random() * 120;
    for (const o of options.obstacles) {
      for (let x = Math.floor((o.x - o.r - 3) / 8); x <= Math.floor((o.x + o.r + 3) / 8); x++) {
        for (let z = Math.floor((o.z - o.r - 3) / 8); z <= Math.floor((o.z + o.r + 3) / 8); z++) {
          const key = x * 1000 + z, list = this.near8.get(key);
          if (list) list.push(o); else this.near8.set(key, [o]);
        }
      }
    }
    // A map brings its own ore; without one, three fields lie round the start.
    for (const o of options.ore ?? []) this.oreFields.push({ x: o.x, z: o.z, found: false });
    const turn = this.random() * 6.3;
    for (let i = 0; i < (options.ore ? 0 : 3); i++) {
      const a = turn + (i * Math.PI * 2) / 3, d = 12 + this.random() * 10;
      this.oreFields.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, found: false });
    }
  }

  private random(): number {
    let s = this.state;
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    this.state = s >>> 0;
    return this.state / 4294967296;
  }

  /** Ranks of a bonus from the base's upgrade buildings. */
  private bonus(perk: Perk): number { return this.options.bonus?.[perk] ?? 0; }
  private passive(id: PassiveId): number { return this.passives.get(id) ?? 0; }
  get unit() { return UNIT_STATS[this.options.slot]!; }
  get maxHealth(): number { return Math.round(this.unit.health * (1 + 0.1 * this.bonus('health'))) + 20 * this.passive('health'); }
  get armour(): number { return this.unit.armour + this.passive('health') + this.bonus('armour'); }
  get speed(): number { return this.unit.speed * (1 + 0.08 * this.passive('speed') + 0.05 * this.bonus('speed')); }
  get pickupRange(): number { return 2 * (1 + 0.3 * this.passive('pickup') + 0.25 * this.bonus('pickup')); }
  get auraRadius(): number { return 1.6 + (1.8 * ((this.weapons.get('aura')?.level ?? 1) - 1)) / 7; }
  get droneCount(): number { const w = this.weapons.get('drones'); return w ? 1 + Math.floor(w.level / 2) : 0; }
  drone(i: number): Point {
    const a = this.time * 2.6 + (i * Math.PI * 2) / this.droneCount;
    return { x: this.player.x + Math.cos(a) * 2.2, z: this.player.z + Math.sin(a) * 2.2 };
  }

  /** `move` is a direction on the ground; its length is ignored. */
  step(dt: number, move: Point): void {
    if (this.over || this.choices) return;
    this.time += dt;
    this.notice.left -= dt;
    this.events(dt);
    this.work(dt);
    this.movePlayer(dt, move);
    this.spawn(dt);
    this.moveEnemies(this.effect?.id === 'slow' ? dt * 0.4 : dt);
    this.fire(dt);
    this.aim();
    this.moveShots(dt);
    this.collect(dt);
    this.health = Math.min(this.maxHealth, this.health + (0.5 * this.passive('regen') + 0.1 * this.bonus('repair')) * dt);
    for (const f of this.flashes) f.life -= dt;
    this.flashes = this.flashes.filter((f) => f.life > 0);
    this.noteHits();
    for (let i = this.enemies.length - 1; i >= 0; i--) if (this.enemies[i]!.health <= 0) this.kill(i);
    if (this.health <= 0 && this.bonus('revival') && !this.revived) {
      this.revived = true; this.health = this.maxHealth / 2;
      this.say('Revived');
      for (const e of this.enemies) if (e.rank === 'normal' && Math.hypot(e.x - this.player.x, e.z - this.player.z) < 6) e.health = 0;
    }
    if (this.health <= 0) this.over = 'lost';
    else if (this.experience >= experienceNeeded(this.level)) this.levelUp();
  }

  private noteHits(): void {
    for (const e of this.enemies) {
      // No more than the enemy had left.
      const amount = e.was - Math.max(0, e.health);
      if (amount <= 0) continue;
      e.was = e.health;
      this.hits.push({ x: e.x, z: e.z, amount, at: this.time });
    }
    while (this.hits.length && (this.hits.length > 60 || this.time - this.hits[0]!.at > 0.7)) this.hits.shift();
  }

  private pushOut(p: Point, radius: number): void {
    for (const o of this.near8.get(Math.floor(p.x / 8) * 1000 + Math.floor(p.z / 8)) ?? []) {
      const dx = p.x - o.x, dz = p.z - o.z, min = o.r + radius;
      const d2 = dx * dx + dz * dz;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2);
      p.x = o.x + (dx / d) * min; p.z = o.z + (dz / d) * min;
    }
    const edge = this.options.half - radius;
    p.x = Math.max(-edge, Math.min(edge, p.x)); p.z = Math.max(-edge, Math.min(edge, p.z));
  }

  private movePlayer(dt: number, move: Point): void {
    const length = Math.hypot(move.x, move.z);
    if (!length) return;
    this.player.x += (move.x / length) * this.speed * dt;
    this.player.z += (move.z / length) * this.speed * dt;
    this.player.facing = Math.atan2(-move.z, move.x);
    this.pushOut(this.player, 0.5);
  }

  private add(tier: number, rank: Rank, angle: number, distance: number): void {
    const t = TIERS[tier]!, d = DIFFICULTIES[this.options.difficulty];
    const boss = rank === 'secretBoss' ? { health: 5000, size: 2 } : rank === 'finalBoss' ? { health: 9000, size: 2.3 } : rank === 'midBoss' ? { health: 2400, size: 1.8 } : null;
    const enemy: Enemy = {
      x: this.player.x + Math.cos(angle) * distance, z: this.player.z + Math.sin(angle) * distance,
      tier, rank,
      health: (boss ? boss.health : t.health * (1 + this.time / 400)) * d.health * (this.options.stageHealth ?? 1) * (1 + 0.1 * this.bonus('curse')),
      speed: boss ? 2.4 : t.speed, damage: (boss ? 30 : t.damage) * d.damage * (1 + 0.1 * this.bonus('curse')), radius: t.radius * (boss ? boss.size : 1), droneWait: 0, was: 0,
    };
    const edge = this.options.half - enemy.radius;
    // Off the map: come from the other side instead.
    if (Math.abs(enemy.x) > edge) enemy.x = this.player.x - Math.cos(angle) * distance;
    if (Math.abs(enemy.z) > edge) enemy.z = this.player.z - Math.sin(angle) * distance;
    this.pushOut(enemy, enemy.radius);
    enemy.was = enemy.health;
    this.enemies.push(enemy);
  }

  private spawn(dt: number): void {
    const unlocked = TIERS.filter((t) => this.time >= t.from).length;
    if (this.horde < HORDES.length && this.time >= HORDES[this.horde]!) {
      this.horde++;
      for (let i = 0; i < 40 && this.enemies.length < ENEMY_CAP; i++) this.add(Math.min(unlocked - 1, 2), 'normal', (i / 40) * Math.PI * 2, 17);
    }
    if (!this.midSpawned && this.time >= MID_BOSS) { this.midSpawned = true; this.add(5, 'midBoss', this.random() * 6.3, 16); }
    if (!this.finalSpawned && this.time >= RUN_SECONDS) { this.finalSpawned = true; this.add(7, 'finalBoss', this.random() * 6.3, 16); }
    // The secret boss: only for a player who is far ahead early.
    if (!this.secretSpawned && this.level >= 25 && this.time < 480) { this.secretSpawned = true; this.add(7, 'secretBoss', this.random() * 6.3, 14); this.say('Something old has woken'); }
    this.spawnWait -= dt;
    if (this.spawnWait > 0) return;
    const perSecond = (1.2 + this.time / 75) * DIFFICULTIES[this.options.difficulty].spawn * (1 + 0.1 * this.bonus('curse'));
    this.spawnWait += 1 / perSecond;
    if (this.enemies.length >= ENEMY_CAP) return;
    // Newer tiers more often.
    const tier = Math.max(0, unlocked - 1 - Math.floor(this.random() ** 2 * 4));
    this.add(tier, 'normal', this.random() * Math.PI * 2, 15 + this.random() * 5);
  }

  private moveEnemies(dt: number): void {
    const p = this.player;
    let hurt = 0;
    for (const e of this.enemies) {
      const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 1;
      const reach = e.radius + 0.45;
      if (d > reach) {
        e.x += (dx / d) * e.speed * dt; e.z += (dz / d) * e.speed * dt;
        this.pushOut(e, e.radius);
      } else hurt = Math.max(hurt, e.damage);
    }
    // Contact damage a second, from the hardest hitter touching, lowered by armour.
    if (hurt && this.effect?.id !== 'invulnerable') this.health -= Math.max(1, hurt - this.armour) * dt * 2;
  }

  /** The soldier turns to the nearest enemy in range while it shoots, whichever way it is walking. */
  private aim(): void {
    const p = this.player, target = this.nearest(p, 7);
    if (target) p.facing = Math.atan2(-(target.z - p.z), target.x - p.x);
  }

  private nearest(from: Point, range: number, skip?: Set<Enemy>): Enemy | null {
    let best: Enemy | null = null, distance = range;
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - from.x, e.z - from.z);
      if (d < distance && e.health > 0 && !skip?.has(e)) { best = e; distance = d; }
    }
    return best;
  }

  private burst(x: number, z: number, radius: number, damage: number, kind?: 'rocket'): void {
    for (const e of this.enemies) if (Math.hypot(e.x - x, e.z - z) <= radius + e.radius) e.health -= damage;
    this.flashes.push({ x, z, tx: x, tz: z, radius, life: 0.18, kind });
  }

  private shoot(weapon: WeaponId, target: Enemy, angleOffset: number, damage: number, blast: number, speed: number, homing: boolean): void {
    const p = this.player;
    const a = Math.atan2(target.z - p.z, target.x - p.x) + angleOffset;
    this.shots.push({ weapon, x: p.x + Math.cos(a) * 0.6, z: p.z + Math.sin(a) * 0.6, vx: Math.cos(a) * speed, vz: Math.sin(a) * speed, damage, blast, life: 1.6, homing });
  }

  private fire(dt: number): void {
    const p = this.player;
    const blast = 1 + 0.12 * this.passive('blast') + 0.05 * this.bonus('blast');
    for (const [id, w] of this.weapons) {
      const def = WEAPONS[id], k = (w.level - 1) / 7;
      const evolved = this.evolved.has(id);
      const damage = (def.damage[0] + (def.damage[1] - def.damage[0]) * k) * (1 + 0.05 * this.passive('blast')) * (evolved ? 2 : 1) * (1 + 0.05 * this.bonus('damage'));
      if (id === 'drones') {
        for (const e of this.enemies) {
          e.droneWait -= dt;
          if (e.droneWait > 0) continue;
          for (let i = 0; i < this.droneCount; i++) {
            const at = this.drone(i);
            if (Math.hypot(e.x - at.x, e.z - at.z) <= e.radius + 0.35) { e.health -= damage; e.droneWait = 0.45; break; }
          }
        }
        continue;
      }
      w.wait -= dt;
      if (w.wait > 0) continue;
      const target = this.nearest(p, id === 'gun' ? 6.5 : 10);
      if (!target && id !== 'aura' && id !== 'bombs') continue;
      w.wait = (def.cooldown[0] + (def.cooldown[1] - def.cooldown[0]) * k) * 0.94 ** this.passive('cooldown') * (evolved ? 0.7 : 1) * (1 - 0.025 * this.bonus('cooldown'));
      const spread = (count: number, each: (offset: number, i: number) => void) => { const n = count + this.bonus('projectile'); for (let i = 0; i < n; i++) each((i - (n - 1) / 2) * 0.16, i); };
      if (id === 'gun') spread(1 + (w.level >= 3 ? 1 : 0) + (w.level >= 6 ? 1 : 0), (o) => this.shoot('gun', target!, o, damage, 0, 18, false));
      else if (id === 'cannon') spread(1 + (w.level >= 3 ? 1 : 0) + (w.level >= 6 ? 1 : 0), (o) => this.shoot('cannon', target!, o, damage, 0.55 * blast, 13, false));
      else if (id === 'missiles') spread(1 + w.level, (o) => this.shoot('missiles', target!, o * 4, damage, 0.9 * blast, 9, true));
      else if (id === 'lightning') {
        const hit = new Set<Enemy>();
        let from: Point = p, next: Enemy | null = target;
        for (let i = 0; next && i < 3 + w.level; i++) {
          next.health -= damage; hit.add(next);
          this.flashes.push({ x: from.x, z: from.z, tx: next.x, tz: next.z, radius: 0, life: 0.12 });
          from = next; next = this.nearest(from, 4, hit);
        }
      } else if (id === 'beam') {
        const base = Math.atan2(target!.z - p.z, target!.x - p.x);
        const count = w.level >= 7 ? 5 : w.level >= 4 ? 3 : 1;
        for (let i = 0; i < count; i++) {
          const a = base + (i * Math.PI * 2) / count, ux = Math.cos(a), uz = Math.sin(a);
          for (const e of this.enemies) {
            const along = (e.x - p.x) * ux + (e.z - p.z) * uz, off = Math.abs((e.x - p.x) * uz - (e.z - p.z) * ux);
            if (along > 0 && along < 12 && off <= e.radius + 0.25) e.health -= damage;
          }
          this.flashes.push({ x: p.x, z: p.z, tx: p.x + ux * 12, tz: p.z + uz * 12, radius: 0, life: 0.16, kind: 'beam' });
        }
      } else if (id === 'aura') {
        const radius = this.auraRadius * blast;
        for (const e of this.enemies) {
          const d = Math.hypot(e.x - p.x, e.z - p.z);
          if (d > radius + e.radius) continue;
          e.health -= damage;
          if (e.rank === 'normal' && d > 0) { e.x += ((e.x - p.x) / d) * 0.35; e.z += ((e.z - p.z) / d) * 0.35; }
        }
      } else if (id === 'bombs') {
        for (let i = 0; i < 1 + Math.floor((w.level - 1) / 2); i++) {
          this.bombs.push({ x: p.x + (this.random() - 0.5) * 2, z: p.z + (this.random() - 0.5) * 2, fuse: 1.2, damage, blast: (1.5 + 0.9 * k) * blast });
        }
      } else if (id === 'rockets') {
        const crowd = (c: Enemy) => this.enemies.filter((e) => Math.hypot(e.x - c.x, e.z - c.z) < 2.5).length;
        const near = this.enemies.filter((e) => Math.hypot(e.x - p.x, e.z - p.z) < 12).slice(0, 60);
        const picked = near.map((e) => ({ e, n: crowd(e) })).sort((a, b) => b.n - a.n).slice(0, w.level >= 5 ? 2 : 1);
        for (const { e } of picked) this.burst(e.x, e.z, 2.5 * blast, damage, 'rocket');
      }
    }
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i]!;
      b.fuse -= dt;
      if (b.fuse > 0) continue;
      this.burst(b.x, b.z, b.blast, b.damage);
      this.bombs.splice(i, 1);
    }
  }

  private moveShots(dt: number): void {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]!;
      s.life -= dt;
      if (s.homing) {
        const t = this.nearest(s, 8);
        if (t) {
          const d = Math.hypot(t.x - s.x, t.z - s.z) || 1, speed = Math.hypot(s.vx, s.vz);
          s.vx += (((t.x - s.x) / d) * speed - s.vx) * Math.min(1, dt * 6);
          s.vz += (((t.z - s.z) / d) * speed - s.vz) * Math.min(1, dt * 6);
        }
      }
      s.x += s.vx * dt; s.z += s.vz * dt;
      const hit = this.enemies.find((e) => e.health > 0 && Math.hypot(e.x - s.x, e.z - s.z) <= e.radius + 0.2);
      if (hit) { if (s.blast) this.burst(s.x, s.z, s.blast, s.damage); else hit.health -= s.damage; }
      if (hit || s.life <= 0) this.shots.splice(i, 1);
    }
  }

  private drop(kind: Pickup['kind'], x: number, z: number, value: number): void {
    if (this.pickups.length < PICKUP_CAP || kind !== 'ore') this.pickups.push({ kind, x, z, value });
    else this.pickups.find((p) => p.kind === 'ore')!.value += value;
  }

  private kill(i: number): void {
    const e = this.enemies[i]!;
    this.enemies.splice(i, 1);
    this.deaths.push({ x: e.x, z: e.z, tier: e.tier, radius: e.radius, at: this.time });
    while (this.deaths.length && (this.deaths.length > 120 || this.time - this.deaths[0]!.at > 0.7)) this.deaths.shift();
    this.kills++;
    this.drop('ore', e.x, e.z, 1 + Math.floor(e.tier / 2));
    if (this.random() < 0.02 * (1 + 0.1 * this.bonus('luck'))) this.drop('credits', e.x + 0.4, e.z, 5);
    if (e.rank === 'midBoss') { this.midBosses++; this.drop('supply', e.x, e.z, 100); }
    if (e.rank === 'secretBoss') { this.credits += 1000; this.say('The old one falls'); }
    if (e.rank === 'finalBoss') { this.credits += 500; this.over = 'won'; }
  }

  private collect(dt: number): void {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const it = this.pickups[i]!;
      const d = Math.hypot(p.x - it.x, p.z - it.z);
      if (d > this.pickupRange) continue;
      if (d > 0.5) { it.x += ((p.x - it.x) / d) * 12 * dt; it.z += ((p.z - it.z) / d) * 12 * dt; continue; }
      if (it.kind === 'ore') this.experience += it.value * (1 + 0.1 * this.passive('experience') + 0.03 * this.bonus('experience'));
      else if (it.kind === 'credits') this.credits += it.value;
      else if (it.kind === 'supply') this.openSupply(it.value);
      else if (it.kind === 'heal') this.health = Math.min(this.maxHealth, this.health + 40);
      else if (it.kind === 'magnet') for (const o of this.pickups) { if (o.kind === 'ore') { this.experience += o.value * (1 + 0.1 * this.passive('experience')); o.value = 0; } }
      else for (const e of this.enemies) { if (e.rank === 'normal' && Math.hypot(e.x - p.x, e.z - p.z) < 12) e.health = 0; }
      this.pickups.splice(i, 1);
    }
  }

  private say(text: string): void { this.notice = { text, left: 4 }; }

  private openSupply(credits: number): void {
    this.supplyDrops++;
    this.credits += credits;
    this.health = this.maxHealth;
    for (const [id, w] of this.weapons) {
      if (w.level < 8 || this.evolved.has(id) || !this.passives.has(PARTNERS[id])) continue;
      this.evolved.add(id);
      this.say(`${WEAPONS[id].name} evolved!`);
      return;
    }
    this.say('Supply drop');
  }

  private near(distance: number): Point {
    const a = this.random() * Math.PI * 2, edge = this.options.half - 1;
    const clip = (v: number) => Math.max(-edge, Math.min(edge, v));
    return { x: clip(this.player.x + Math.cos(a) * distance), z: clip(this.player.z + Math.sin(a) * distance) };
  }

  startEvent(id: EventId): void {
    this.say(EVENTS[id]);
    const p = this.player;
    if (id === 'storm' || id === 'reinforcements' || id === 'slow') this.effect = { id, left: 12 };
    else if (id === 'invulnerable') this.effect = { id, left: 8 };
    else if (id === 'nuke') this.nuke = { x: p.x, z: p.z, left: 5 };
    else if (id === 'supply') this.drop('supply', this.near(7).x, this.near(7).z, 50);
    else if (id === 'oreBoom') for (let i = 0; i < 60; i++) { const at = this.near(2 + this.random() * 6); this.drop('ore', at.x, at.z, 2); }
    else for (let i = 0; i < (id === 'airDrop' ? 18 : 30) && this.enemies.length < ENEMY_CAP; i++) {
      // An air drop lands close all round; a swarm comes as one fast pack.
      if (id === 'airDrop') this.add(2, 'normal', (i / 18) * Math.PI * 2, 8);
      else this.add(1, 'normal', this.random() * 0.5, 16 + this.random() * 4);
    }
  }

  private events(dt: number): void {
    this.eventWait -= dt;
    if (this.eventWait <= 0) {
      this.eventWait = 180 + this.random() * 120;
      const ids = Object.keys(EVENTS) as EventId[];
      this.startEvent(ids[Math.floor(this.random() * ids.length)]!);
    }
    this.crateWait -= dt;
    if (this.crateWait <= 0) {
      this.crateWait = 45 / (1 + 0.1 * this.bonus('luck'));
      const at = this.near(8);
      const roll = this.random();
      this.drop(roll < 0.4 ? 'heal' : roll < 0.6 ? 'magnet' : roll < 0.75 ? 'bomb' : 'supply', at.x, at.z, 20);
    }
    if (this.nuke) {
      this.nuke.left -= dt;
      if (this.nuke.left <= 0) {
        const { x, z } = this.nuke;
        this.burst(x, z, 6, 600);
        if (Math.hypot(this.player.x - x, this.player.z - z) < 6 && this.effect?.id !== 'invulnerable') this.health -= 60;
        this.nuke = null;
      }
    }
    const effect = this.effect;
    if (!effect) return;
    effect.left -= dt;
    this.strikeWait -= dt;
    if (this.strikeWait <= 0 && (effect.id === 'storm' || effect.id === 'reinforcements')) {
      this.strikeWait = effect.id === 'storm' ? 0.4 : 0.25;
      if (effect.id === 'storm') { const at = this.near(this.random() * 9); this.burst(at.x, at.z, 1.5, 120); }
      else { const e = this.nearest(this.player, 9); if (e) { e.health -= 30; this.flashes.push({ x: this.player.x + 2, z: this.player.z + 2, tx: e.x, tz: e.z, radius: 0, life: 0.1 }); } }
    }
    if (effect.left <= 0) this.effect = null;
  }

  /** Why this can't be built where the player stands, or null when it can. */
  buildRefusal(kind: BuildId): string | null {
    const b = BUILDS[kind], p = this.player;
    if (this.structures.filter((s) => s.kind === kind).length >= b.limit) return `Limit of ${b.limit} reached.`;
    if (this.credits < b.cost) return `Needs ${b.cost} run credits.`;
    if (kind === 'refinery' && !this.oreFields.some((o) => o.found && Math.hypot(o.x - p.x, o.z - p.z) <= ORE_REACH)) return 'No discovered ore within reach.';
    return null;
  }

  build(kind: BuildId): boolean {
    if (this.buildRefusal(kind)) return false;
    const p = this.player;
    this.credits -= BUILDS[kind].cost;
    let truck: Structure['truck'] = null;
    if (kind === 'refinery') {
      this.refineriesBuilt++;
      const ore = this.oreFields.filter((o) => o.found).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]!;
      truck = { x: p.x, z: p.z, toOre: true, mining: 0, ore };
    }
    this.structures.push({ kind, x: p.x, z: p.z, health: 200, wait: 0, truck });
    return true;
  }

  /** Discovery, and what the mini build does. */
  private work(dt: number): void {
    for (const o of this.oreFields) if (!o.found && Math.hypot(o.x - this.player.x, o.z - this.player.z) < 9) o.found = true;
    for (let i = this.structures.length - 1; i >= 0; i--) {
      const s = this.structures[i]!;
      for (const e of this.enemies) if (Math.hypot(e.x - s.x, e.z - s.z) < e.radius + 0.9) s.health -= e.damage * dt;
      if (s.health <= 0) { this.structures.splice(i, 1); continue; }
      if (s.kind === 'defence') {
        s.wait -= dt;
        const e = s.wait <= 0 ? this.nearest(s, 5) : null;
        if (e) { e.health -= 14; s.wait = 0.6; this.flashes.push({ x: s.x, z: s.z, tx: e.x, tz: e.z, radius: 0, life: 0.08 }); }
        continue;
      }
      const t = s.truck!;
      if (t.mining > 0) { t.mining -= dt; continue; }
      const goal = t.toOre ? t.ore : s;
      const d = Math.hypot(goal.x - t.x, goal.z - t.z);
      if (d > 0.3) { t.x += ((goal.x - t.x) / d) * 1.3 * dt; t.z += ((goal.z - t.z) / d) * 1.3 * dt; continue; }
      if (t.toOre) t.mining = 4;
      else { this.credits += 60; this.experience += 4; }
      t.toOre = !t.toOre;
    }
  }

  private levelUp(): void {
    this.experience -= experienceNeeded(this.level);
    this.level++;
    const open = this.options.unlocked;
    const pool: Choice[] = [];
    for (const id of Object.keys(WEAPONS) as WeaponId[]) {
      const have = this.weapons.get(id);
      if (have ? have.level < 8 : this.weapons.size < 6 && open(`weapon:${id}`)) pool.push({ type: 'weapon', id });
    }
    for (const id of Object.keys(PASSIVES) as PassiveId[]) {
      const have = this.passives.get(id) ?? 0;
      if (have ? have < 5 : this.passives.size < 6 && (id === 'health' || open(`passive:${id}`))) pool.push({ type: 'passive', id });
    }
    const picked: Choice[] = [];
    while (pool.length && picked.length < 3) picked.push(...pool.splice(Math.floor(this.random() * pool.length), 1));
    this.choices = picked.length ? picked : [{ type: 'heal' }];
  }

  choose(choice: Choice): void {
    if (choice.type === 'heal') this.health = this.maxHealth;
    else if (choice.type === 'weapon') {
      const have = this.weapons.get(choice.id);
      if (have) have.level++; else this.weapons.set(choice.id, { level: 1, wait: 0 });
    } else {
      this.passives.set(choice.id, this.passive(choice.id) + 1);
      if (choice.id === 'health') this.health += 20;
    }
    this.choices = null;
  }

  /** What the run is worth when it ends: what was picked up, and a bonus for lasting. */
  get payout(): number { return Math.round((this.credits + Math.floor(this.time / 6)) * (1 + 0.1 * this.bonus('credits') + 0.1 * this.bonus('curse'))); }
}
