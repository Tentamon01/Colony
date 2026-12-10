import {
  CameraComponent, EnvironmentComponent, InstancedMeshRenderer, LightSource, MeshRenderer, RenderSystem, Scene, Transform,
  box, hex, makeRandom, quatYaw, setInstance, sphere,
} from '@engine/index';
import type { InstancedMeshData, MeshData, Quat, Vec3 } from '@engine/index';
import { selectionRing } from '../art/structures';
import { factionBuilding, still } from '../art/buildings';
import { grime, plating, skin as skinned } from '../art/surface';
import { openSettings, settings, sfx } from '../sound';
import { damageNumbers } from './damageNumbers';
import { announce } from '../announce';
import { pickPicture } from '../art/pickIcons';
import { MAX_PIPS, card } from './cards';
import { CLIPS, frameAt } from '../art/clips';
import { MuzzleFlashes } from '../muzzle';
import { unitAura } from '../auras';
import type { Clip } from '../art/clips';
import { puppet, wear } from '../puppet';
import { weather } from '../art/weather';
import { crystals, pebbles, rock, terrain } from '../art/terrain';
import { Fog } from '../fog';
import { fogTiles } from '../fogTiles';
import { perks } from '../base';
import type { Circle } from '../ground';
import type { Profile } from '../profile';
import { canBuild, isUnlocked, recordRun } from '../progression';
import type { Save } from '../progression';
import { writeSave } from '../storage';
import { awayRaid } from './awayRaid';
import { droneModel, enemyModel, oreHauler } from '../art/units';
import { smoothMeshes, unitMesh } from '../art/smoothUnits';
import { ARMIES, enemyFaction } from './stages';
import type { Stage } from './stages';
import type { BigMap } from '../maps';
import { BUILDS, EVENTS, PASSIVES, RUN_SECONDS, Sim, TIERS, UNIT_STATS, WEAPONS, experienceNeeded } from './sim';
import type { BuildId, Choice, Difficulty, PassiveId, WeaponId } from './sim';
import { clearEffects, holdEffect, playEffect, playSpan, shotEffect } from '../effects';
import type { HeldEffect } from '../effects';

const OFFSET: Vec3 = [30, 34, 30];

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const el = (id: string) => document.querySelector<HTMLElement>(id)!;

export class RunScene extends Scene {
  constructor(private readonly profile: Profile, private readonly save: Save, private readonly slot: number, private readonly difficulty: Difficulty, private readonly stage: Stage, private readonly area: BigMap) { super(); }

  protected override onExit(): void { clearEffects(); }

  protected onEnter(): void {
    const r = this.engine.renderer;
    const { faction } = this.profile;
    const map = this.stage.ground;
    const army = ARMIES[enemyFaction(faction.id, this.stage.n)];
    const lit = r.createMaterial({ vertexColors: true, flatShading: true });
    const glow = r.createMaterial({ vertexColors: true, unlit: true });
    const place = (mesh: MeshData, position: Vec3, yaw = 0) => {
      const e = this.world.create();
      const t = this.world.add(e, Transform);
      t.position = position; t.rotation = quatYaw(yaw);
      const m = this.world.add(e, MeshRenderer);
      m.geometry = r.createGeometry(mesh); m.material = lit;
      return e;
    };
    const many = (mesh: MeshData, capacity: number, material = lit) => {
      const m = this.world.add(this.world.create(), InstancedMeshRenderer);
      m.geometry = r.createGeometry(mesh); m.material = material;
      m.transforms = new Float32Array(capacity * 16);
      m.castShadow = material === lit; m.receiveShadow = false;
      return m;
    };

    const area = this.area, HALF = area.half;
    place(terrain(HALF, map, HALF > 200 ? 2 : 1), [0, 0, 0]);
    place(pebbles(HALF, map, 5000), [0, 0, 0]);
    const random = makeRandom(area.seed);
    // A handful of rock shapes, each drawn many times over.
    const shapes = [0, 1, 2, 3, 4, 5].map((i) => {
      const m = many(rock(1, map.seed + 300 + i, map), area.rocks.length);
      m.castShadow = m.receiveShadow = true;
      return m;
    });
    for (const [i, s] of area.rocks.entries()) {
      const m = shapes[i % shapes.length]!;
      setInstance(m, m.count, [s.x, 0, s.z], quatYaw(random() * 6), [s.r, Math.min(s.r, 1.4), s.r]);
    }
    const obstacles: Circle[] = area.rocks.map((s) => ({ x: s.x, z: s.z, r: s.r * 0.9 }));

    const sim = new Sim({ seed: Date.now(), half: HALF, obstacles, ore: area.ore, slot: this.slot, difficulty: this.difficulty, stageHealth: this.stage.health, bonus: perks(this.save.base?.buildings ?? []), unlocked: (u) => isUnlocked(this.save, u) });
    const unitSkin = r.createMaterial({ vertexColors: true, flatShading: true, map: plating(7), bumpScale: 0.015, roughness: 0.7, metalness: 0.2 });
    const poses = puppet(r, (pose) => unitMesh(faction.id, this.slot, faction.accent, pose, 3));
    const flashes = new MuzzleFlashes();
    const playerAura = unitAura(faction.id, this.slot, faction.accent);
    const standing = unitMesh(faction.id, this.slot, faction.accent, undefined, 3);
    const player = place(standing, [0, 0, 0]);
    this.world.get(player, MeshRenderer)!.material = smoothMeshes.has(standing) ? r.createMaterial({ vertexColors: true, map: grime(5), bumpScale: 0.01, roughness: 0.7, metalness: 0.25 }) : unitSkin;
    const aura = place(selectionRing(faction.accent, 1), [0, 0.15, 0]);

    // One batch for each pose of each tier.
    const batches = (tier: number, clip: Clip, capacity: number) => Array.from({ length: CLIPS[clip].frames }, (_, i) => many(enemyModel(tier, army.color, { clip, t: i / CLIPS[clip].frames }), capacity));
    const enemies = TIERS.map((_, tier) => ({ walk: batches(tier, 'walk', 450), attack: batches(tier, 'attack', 200), death: batches(tier, 'death', 120) }));
    let fell = 0;
    const ore = many(box(0.18, 0.18, 0.18, hex(0x6ff0e0)), 460, glow);
    const coins = many(box(0.3, 0.3, 0.3, hex(0xffd24a)), 120, glow);
    const supply = many(box(0.8, 0.8, 0.8, hex(0xffffff)), 8, glow);
    // A round in flight is the faction's own projectile effect, carried along the shot's path.
    const flying = new Map<object, HeldEffect>();
    let lastVolley = -1;
    const born = new Map<object, { dx: number; dy: number; dz: number; t: number }>();
    const ticking = new Map<object, HeldEffect>();
    const orbiting: HeldEffect[] = [];
    const auraFx: { fx?: HeldEffect; reach: number } = { reach: 0 };
    const bombs = many(sphere(0.25, 8, 6, hex(0xff5a3c)), 80, glow);
    const drones = [0, 0.8].map((spin) => many(droneModel(faction.accent, spin), 8));
    const lines = many(box(1, 0.1, 0.14, hex(0xcfe8ff)), 80, glow);
    const bursts = many(selectionRing(0xffb04a, 1), 80, glow);
    const crates = many(box(0.6, 0.6, 0.6, hex(0x8fe08a)), 24, glow);
    const fields = many(crystals(map.seed), area.ore.length);
    const plated = r.createMaterial({ vertexColors: true, flatShading: true, map: plating(), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 });
    const built = (kind: 'refinery' | 'gunPost', seed: number, capacity: number) => {
      const m = many(skinned(weather(still(factionBuilding(faction.id, faction.accent, kind, 0, true)), seed, 0.45)), capacity, plated);
      m.castShadow = true;
      return m;
    };
    const mills = built('refinery', 4, 2);
    const guards = built('gunPost', 5, 4);
    const trucks = Array.from({ length: CLIPS.walk.frames }, (_, i) => many(oreHauler(faction.accent, { clip: 'walk', t: i / CLIPS.walk.frames }), 2));

    this.world.add(this.world.create(), LightSource).desc = { kind: 'hemisphere', sky: hex(0xbfd0ff), ground: hex(0x40281c), intensity: 0.6 };
    const sun = this.world.create();
    this.world.add(sun, LightSource).desc = { kind: 'directional', color: hex(0xffe6c0), intensity: 1.1, direction: [-0.75, -0.8, -0.25], castShadow: true, shadow: { size: 24, mapSize: 2048 } };
    const sunAt = this.world.add(sun, Transform);
    const camera = this.world.add(this.world.create(), CameraComponent);
    camera.state = { kind: 'orthographic', position: [...OFFSET], target: [0, 0, 0], size: 20, near: 0.1, far: 220 };
    this.world.add(this.world.create(), EnvironmentComponent).env = { background: [0, 0, 0], fogColor: [0, 0, 0], fogDensity: 0, exposure: 1 };

    const input = this.engine.input;
    input.bind('left', ['KeyA', 'ArrowLeft']); input.bind('right', ['KeyD', 'ArrowRight']);
    input.bind('up', ['KeyW', 'ArrowUp']); input.bind('down', ['KeyS', 'ArrowDown']);

    let paused = false, finished = false, shown = '';
    const overlay = el('#overlay'), hud = el('#runHud');
    hud.hidden = false;
    let met = 0, said = '';

    const dialog = (title: string, lines: string[], buttons: [string, () => void][]) => {
      const heading = document.createElement('h2');
      heading.textContent = title;
      overlay.replaceChildren(heading, ...lines.map((text) => Object.assign(document.createElement('p'), { textContent: text })),
        ...buttons.map(([text, run]) => {
          const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
          b.addEventListener('click', run);
          return b;
        }));
      overlay.hidden = false;
    };
    /** The level-up pick, as a row of icon cards. */
    const levelUp = (choices: Choice[]) => {
      dialog(`Level ${sim.level}`, ['Pick one.'], []);
      const row = Object.assign(document.createElement('div'), { className: 'choices' });
      const tag = (name: string, className: string, text = '') => Object.assign(document.createElement(name), { className, textContent: text });
      row.append(...choices.map((c) => {
        const owned = c.type === 'weapon' ? sim.weapons.get(c.id)?.level ?? 0 : c.type === 'passive' ? sim.passives.get(c.id) ?? 0 : 0;
        const info = card(c, owned, (id) => sim.weapons.has(id as WeaponId) || sim.passives.has(id as PassiveId));
        const b = Object.assign(document.createElement('button'), { type: 'button', className: `choice ${c.type}` });
        const frame = tag('i', 'frame');
        frame.append(pickPicture(c.type === 'heal' ? 'heal' : c.id));
        const stats = tag('span', 'stats');
        stats.append(...info.stats.map((line) => tag('span', '', line)));
        // One pip a level, the one on offer blinking.
        const pips = tag('span', 'pips');
        if (c.type === 'weapon') for (let i = 1; i <= MAX_PIPS; i++) pips.append(tag('i', i <= owned ? 'on' : i === info.level ? 'next' : ''));
        b.append(tag('span', 'kind', info.kind), frame, tag('strong', '', info.name), pips, tag('span', 'about', info.about), stats, tag('span', 'pair', info.pair),
          tag('small', '', c.type === 'heal' ? '' : owned ? `LV ${info.level}` : 'NEW'));
        b.addEventListener('click', () => { sim.choose(c); overlay.hidden = true; });
        return b;
      }));
      overlay.append(row);
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      const before = this.save.credits;
      const done = recordRun(this.save, {
        seconds: sim.time, level: sim.level, kills: sim.kills, won: sim.over === 'won', hard: this.difficulty === 'hard',
        supplyDrops: sim.supplyDrops, midBosses: sim.midBosses, refineries: sim.refineriesBuilt, credits: sim.payout,
      });
      const raid = awayRaid(this.save, sim.time);
      writeSave(this.save);
      void announce(done.length ? 'goal-complete' : sim.over === 'won' ? 'run-won' : 'run-lost');
      dialog(sim.over === 'won' ? 'You survived' : 'Run over', [
        `${this.stage.name}, ${area.name} · against ${army.name}`,
        `Time ${clock(sim.time)} · level ${sim.level} · kills ${sim.kills}`,
        `Earned ${this.save.credits - before} credits (now ${this.save.credits})`,
        ...done.map((g) => `Goal done: ${g.hint}`),
        ...(raid ? [raid] : []),
        ...(done.some((g) => g.unlocks.includes('building:beamTower')) && canBuild(this.save, 'beamTower') ? ['New building unlocked.'] : []),
      ], [['Back to base', () => location.reload()]]);
    };
    const resume = () => { paused = false; overlay.hidden = true; };
    const buildMenu = () => {
      paused = true;
      dialog(`Build here · ${sim.credits} run credits`, [], [
        ...(Object.keys(BUILDS) as BuildId[]).map((id): [string, () => void] => {
          const why = sim.buildRefusal(id);
          return [`${BUILDS[id].name} (${BUILDS[id].cost})${why ? ` · ${why}` : ''}`, () => { if (sim.build(id)) resume(); }];
        }),
        ['Cancel', resume],
      ]);
    };
    const pause = () => { paused = true; dialog('Paused', [], [['Resume', resume], ['Settings', openSettings], ['End run', () => { overlay.hidden = true; finish(); }]]); };

    /** The way the player wants to go, on the ground. Screen right is (1, 0, -1), screen up is (-1, 0, -1). */
    const wanted = () => {
      let x = input.axis('left', 'right') + input.gamepadAxis(0), y = input.axis('down', 'up') - input.gamepadAxis(1);
      // Dragging (mouse or touch): towards the pointer from the middle of the screen.
      if (input.isDown('Mouse0')) {
        const at = r.project([sim.player.x, 0, sim.player.z]);
        const dx = input.pointer.x - at.x, dy = at.y - input.pointer.y;
        if (Math.hypot(dx, dy) > 20) { x = dx; y = dy; }
      }
      return { x: x - y, z: -x - y };
    };

    const draw = (m: InstancedMeshData, count: () => void) => { m.count = 0; count(); m.dirty = true; };
    const put = (m: InstancedMeshData, position: Vec3, rotation?: Quat, scale?: Vec3) => {
      if ((m.count + 1) * 16 <= m.transforms.length) setInstance(m, m.count, position, rotation, scale);
    };

    const fog = new Fog(HALF);
    const paintFog = fogTiles(this.world, r, fog);
    const paintHits = damageNumbers(r);

    // Sound follows what changed in the rules since the last picture.
    const heard = { shots: 0, kills: 0, level: 1, health: sim.health, pickups: 0, flashes: new Set<object>() };
    const listen = () => {
      if (sim.shots.length > heard.shots) sfx('shot');
      for (const f of sim.flashes) if (!heard.flashes.has(f)) { sfx(f.radius ? 'blast' : 'zap'); if (!f.radius) playSpan(f.kind === 'beam' ? 'wpn_beam' : 'wpn_lightning', [f.x, 0.9, f.z], [f.tx, 0.9, f.tz]); else { if (f.kind === 'rocket') playEffect('wpn_rockets', [f.x, 3, f.z], 0, f.radius / 2.2 + 0.4); playEffect(f.radius > 1.5 ? 'boom_large' : 'boom_small', [f.x, 0.3, f.z], 0, Math.max(0.6, f.radius / (f.radius > 1.5 ? 2.2 : 1.1))); } }
      heard.flashes = new Set(sim.flashes);
      if (sim.kills > heard.kills) sfx('kill');
      if (sim.level > heard.level) sfx('level');
      if (sim.health < heard.health - 0.5) { sfx('hurt'); heard.health = sim.health; } else if (sim.health > heard.health) heard.health = sim.health;
      if (sim.pickups.length < heard.pickups) sfx('pickup');
      heard.shots = sim.shots.length; heard.kills = sim.kills; heard.level = sim.level; heard.pickups = sim.pickups.length;
    };

    this.addSystem({
      name: 'run',
      fixedUpdate: (dt) => {
        if (paused || finished) return;
        sim.step(dt, wanted());
      },
      update: () => {
        if (!finished && input.wasPressed('Escape') && !sim.choices) { if (paused) resume(); else pause(); }
        if (!finished && !paused && !sim.choices && input.wasPressed('KeyB')) buildMenu();
        if (sim.over === 'lost' && !fell) fell = performance.now();
        // Let the fall play out before the score comes up.
        if (sim.over && (sim.over === 'won' || performance.now() - fell > 1200)) finish();
        else if (sim.choices && overlay.hidden) levelUp(sim.choices);

        listen();
        paintHits(settings.damageNumbers && overlay.hidden ? sim.hits : [], sim.time);
        const p = sim.player;
        fog.reveal(p.x, p.z, 13);
        paintFog();
        const t = this.world.get(player, Transform)!;
        const moved = Math.hypot(p.x - t.position[0], p.z - t.position[2]) > 0.001;
        const shooting = sim.enemies.some((e) => Math.hypot(e.x - p.x, e.z - p.z) < 7);
        if (fell) wear(this.world, player, poses, 'death', (performance.now() - fell) / 1000);
        else {
          const clip = moved ? (shooting ? 'walkAttack' : 'walk') : shooting ? 'attack' : 'idle';
          wear(this.world, player, poses, clip, performance.now() / 1000);
        }
        t.position = [p.x, 0, p.z]; t.rotation = quatYaw(p.facing); t.teleported = true;
        if (fell) playerAura?.end(); else playerAura?.move([p.x, 0, p.z], p.facing);
        const a = this.world.get(aura, Transform)!;
        this.world.get(aura, MeshRenderer)!.visible = false;
        const reach = Math.round(sim.auraRadius * 4) / 4;
        if (sim.weapons.has('aura') && !fell) {
          if (auraFx.reach !== reach) { auraFx.fx?.end(); auraFx.fx = holdEffect('wpn_aura', faction.accent, reach); auraFx.reach = reach; }
          auraFx.fx!.move([p.x, 0, p.z]);
        } else if (auraFx.fx) { auraFx.fx.end(); auraFx.fx = undefined; auraFx.reach = 0; }
        a.position = [p.x, 0.15, p.z]; a.scale = [sim.auraRadius, 1, sim.auraRadius]; a.teleported = true;
        camera.state.target = [p.x, 0, p.z];
        camera.state.position = [p.x + OFFSET[0], OFFSET[1], p.z + OFFSET[2]];
        sunAt.position = [p.x, 0, p.z]; sunAt.teleported = true;

        const face = (e: { x: number; z: number }) => quatYaw(Math.atan2(-(p.z - e.z), p.x - e.x));
        enemies.forEach((set, tier) => {
          for (const m of [...set.walk, ...set.attack, ...set.death]) { m.count = 0; m.dirty = true; }
          for (const e of sim.enemies) {
            if (e.tier !== tier) continue;
            const clip = Math.hypot(p.x - e.x, p.z - e.z) <= e.radius + 0.5 ? 'attack' : 'walk';
            // Out of step with one another.
            put(set[clip][frameAt(clip, sim.time + e.speed * 7 + e.damage + (e.health % 1))]!, [e.x, 0, e.z], face(e), [e.radius, e.radius, e.radius]);
          }
          for (const d of sim.deaths) if (d.tier === tier && sim.time - d.at < 0.7) put(set.death[frameAt('death', sim.time - d.at)]!, [d.x, 0, d.z], face(d), [d.radius, d.radius, d.radius]);
        });
        for (const [m, kind, y] of [[ore, 'ore', 0.2], [coins, 'credits', 0.3], [supply, 'supply', 0.5]] as const) {
          draw(m, () => { for (const it of sim.pickups) if (it.kind === kind) put(m, [it.x, y, it.z], quatYaw(sim.time * 2)); });
        }
        const live = new Set<object>(sim.shots);
        for (const [s, fx] of flying) if (!live.has(s)) { fx.end(); flying.delete(s); born.delete(s); }
        for (const s of sim.shots) {
          let fx = flying.get(s);
          if (!fx) {
            flying.set(s, fx = holdEffect(shotEffect(faction.id, this.slot, s.weapon), 0xffffff, 1.9));
            // One muzzle flash per volley, when the shot really leaves the gun.
            if (s.weapon === 'gun' && sim.time !== lastVolley) { lastVolley = sim.time; flashes.once(faction.id, this.slot, [sim.player.x, 0, sim.player.z], sim.player.facing); }
            // It leaves from the muzzle, then settles onto its flight line.
            const mz = flashes.where(faction.id, this.slot, [sim.player.x, 0, sim.player.z], sim.player.facing);
            if (mz) born.set(s, { dx: mz[0] - s.x, dy: mz[1] - 1.0, dz: mz[2] - s.z, t: sim.time });
          }
          const b = born.get(s), k = b ? Math.max(0, 1 - (sim.time - b.t) / 0.2) : 0;
          fx.move([s.x + (b ? b.dx * k : 0), 1.0 + (b ? b.dy * k : 0), s.z + (b ? b.dz * k : 0)], Math.atan2(-s.vz, s.vx));
        }
        const armed = new Set<object>(sim.bombs);
        for (const [b, fx] of ticking) if (!armed.has(b)) { fx.end(); ticking.delete(b); }
        for (const b of sim.bombs) {
          let fx = ticking.get(b);
          if (!fx) ticking.set(b, fx = holdEffect('wpn_bomb', 0xffffff, 1));
          fx.move([b.x, 0.3, b.z]);
        }
        while (orbiting.length < sim.droneCount) orbiting.push(holdEffect('wpn_drone', 0xffffff, 1));
        orbiting.forEach((fx, i) => { const d = sim.drone(i); fx.move([d.x, 1.1 + Math.sin(sim.time * 6 + i) * 0.08, d.z]); });
        drones.forEach((m, blade) => draw(m, () => {
          if (Math.floor(sim.time * 20) % 2 !== blade) return;
          for (let i = 0; i < sim.droneCount; i++) { const d = sim.drone(i); put(m, [d.x, 1.1 + Math.sin(sim.time * 6 + i) * 0.08, d.z], quatYaw(sim.time * 5 + i)); }
        }));
        draw(bursts, () => { if (sim.nuke) put(bursts, [sim.nuke.x, 0.3, sim.nuke.z], undefined, [6, 2, 6]); });

        draw(crates, () => { for (const it of sim.pickups) if (it.kind === 'heal' || it.kind === 'magnet' || it.kind === 'bomb') put(crates, [it.x, 0.4, it.z], quatYaw(sim.time)); });
        draw(fields, () => { for (const o of sim.oreFields) put(fields, [o.x, 0, o.z]); });
        draw(mills, () => { for (const s of sim.structures) if (s.kind === 'refinery') put(mills, [s.x, 0, s.z], undefined, [0.7, 0.7, 0.7]); });
        draw(guards, () => { for (const s of sim.structures) if (s.kind === 'defence') put(guards, [s.x, 0, s.z]); });
        for (const m of trucks) { m.count = 0; m.dirty = true; }
        draw(trucks[frameAt('walk', sim.time)]!, () => { for (const s of sim.structures) if (s.truck) put(trucks[frameAt('walk', sim.time)]!, [s.truck.x, 0, s.truck.z]); });
        // Name each boss as it arrives.
        const boss = sim.enemies.find((e) => e.rank === 'midBoss' || e.rank === 'finalBoss');
        const rank = boss ? (boss.rank === 'midBoss' ? 1 : 2) : 0;
        if (rank > met) { met = rank; void announce('boss-incoming'); sim.notice = { text: `${rank === 1 ? army.midBoss : army.finalBoss} is coming`, left: 4 }; }
        const news = sim.notice.left > 0 ? sim.notice.text : '';
        if (news !== said) {
          said = news;
          const line = news === EVENTS.storm ? 'storm' : news === EVENTS.nuke ? 'nuke-warning' : news === EVENTS.supply ? 'supply-drop' : null;
          if (line) void announce(line);
        }
        el('#notice').textContent = sim.notice.left > 0 ? sim.notice.text : '';

        const text = `${clock(sim.time)} / ${clock(RUN_SECONDS)}|${Math.ceil(sim.health)}/${sim.maxHealth}|${sim.level}|${sim.kills}|${sim.payout}`;
        if (text !== shown) {
          shown = text;
          el('#runText').textContent = `${clock(sim.time)} · Level ${sim.level} · Kills ${sim.kills} · ${sim.payout} cr · B builds · Esc pauses`;
          el('#healthFill').style.width = `${Math.max(0, (sim.health / sim.maxHealth) * 100)}%`;
        }
        el('#xpFill').style.width = `${Math.min(100, (sim.experience / experienceNeeded(sim.level)) * 100)}%`;
      },
    });
    this.addSystem(new RenderSystem());
  }
}
