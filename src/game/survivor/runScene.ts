import {
  CameraComponent, EnvironmentComponent, InstancedMeshRenderer, LightSource, MeshRenderer, RenderSystem, Scene, Transform,
  box, hex, makeRandom, quatYaw, setInstance, sphere,
} from '@engine/index';
import type { InstancedMeshData, MeshData, Quat, Vec3 } from '@engine/index';
import { harvester, selectionRing } from '../art/structures';
import { factionBuilding, still } from '../art/buildings';
import { plating, skin as skinned } from '../art/surface';
import { announce } from '../announce';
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
import { enemyModel, playerModel } from './models';
import { ARMIES, enemyFaction } from './stages';
import type { Stage } from './stages';
import { BUILDS, EVENTS, PASSIVES, RUN_SECONDS, Sim, TIERS, UNIT_STATS, WEAPONS, experienceNeeded } from './sim';
import type { BuildId, Choice, Difficulty } from './sim';

const HALF = 40;
const OFFSET: Vec3 = [30, 34, 30];

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const el = (id: string) => document.querySelector<HTMLElement>(id)!;

export class RunScene extends Scene {
  constructor(private readonly profile: Profile, private readonly save: Save, private readonly slot: number, private readonly difficulty: Difficulty, private readonly stage: Stage) { super(); }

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

    place(terrain(HALF, map), [0, 0, 0]);
    place(pebbles(HALF, map), [0, 0, 0]);
    const random = makeRandom(map.seed + 500);
    const obstacles: Circle[] = [];
    for (let i = 0; i < map.rocks; i++) {
      const x = (random() - 0.5) * (HALF * 2 - 3), z = (random() - 0.5) * (HALF * 2 - 3);
      if (Math.hypot(x, z) < 8) continue;
      const size = 0.5 + random() * 1.1;
      place(rock(size * 0.8, map.seed + 300 + i, map), [x, 0, z], random() * 6);
      obstacles.push({ x, z, r: size * 0.7 });
    }

    const sim = new Sim({ seed: Date.now(), half: HALF, obstacles, slot: this.slot, difficulty: this.difficulty, stageHealth: this.stage.health, bonus: perks(this.save.base?.buildings ?? []), unlocked: (u) => isUnlocked(this.save, u) });
    const player = place(weather(playerModel(UNIT_STATS[this.slot]!.vehicle, faction.accent), 3, 0.7), [0, 0, 0]);
    const aura = place(selectionRing(faction.accent, 1), [0, 0.15, 0]);

    const enemies = TIERS.map((_, tier) => many(enemyModel(tier, army.color), 450));
    const ore = many(box(0.18, 0.18, 0.18, hex(0x6ff0e0)), 460, glow);
    const coins = many(box(0.3, 0.3, 0.3, hex(0xffd24a)), 120, glow);
    const supply = many(box(0.8, 0.8, 0.8, hex(0xffffff)), 8, glow);
    const shots = many(sphere(0.14, 6, 4, hex(0xfff2b0)), 400, glow);
    const bombs = many(sphere(0.25, 8, 6, hex(0xff5a3c)), 80, glow);
    const drones = many(sphere(0.22, 8, 6, hex(0x9af0e0)), 8, glow);
    const lines = many(box(1, 0.1, 0.14, hex(0xcfe8ff)), 80, glow);
    const bursts = many(selectionRing(0xffb04a, 1), 80, glow);
    const crates = many(box(0.6, 0.6, 0.6, hex(0x8fe08a)), 24, glow);
    const fields = many(crystals(map.seed), 3);
    const plated = r.createMaterial({ vertexColors: true, flatShading: true, map: plating(), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 });
    const built = (kind: 'refinery' | 'gunPost', seed: number, capacity: number) => {
      const m = many(skinned(weather(still(factionBuilding(faction.id, faction.accent, kind)), seed, 0.45)), capacity, plated);
      m.castShadow = true;
      return m;
    };
    const mills = built('refinery', 4, 2);
    const guards = built('gunPost', 5, 4);
    const trucks = many(harvester(faction.accent), 2);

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
    const describe = (c: Choice) => {
      if (c.type === 'heal') return 'Repair: full health';
      if (c.type === 'weapon') { const w = sim.weapons.get(c.id); return `${WEAPONS[c.id].name} ${w ? `level ${w.level + 1}` : '(new)'}`; }
      return `${PASSIVES[c.id]} ${sim.passives.get(c.id) ? `(level ${sim.passives.get(c.id)! + 1})` : ''}`;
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
        `${this.stage.name} · against ${army.name}`,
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
    const pause = () => { paused = true; dialog('Paused', [], [['Resume', resume], ['End run', () => { overlay.hidden = true; finish(); }]]); };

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

    this.addSystem({
      name: 'run',
      fixedUpdate: (dt) => {
        if (paused || finished) return;
        sim.step(dt, wanted());
      },
      update: () => {
        if (!finished && input.wasPressed('Escape') && !sim.choices) { if (paused) resume(); else pause(); }
        if (!finished && !paused && !sim.choices && input.wasPressed('KeyB')) buildMenu();
        if (sim.over) finish();
        else if (sim.choices && overlay.hidden) {
          dialog(`Level ${sim.level}`, ['Pick one.'], sim.choices.map((c) => [describe(c), () => { sim.choose(c); overlay.hidden = true; }]));
        }

        const p = sim.player;
        fog.reveal(p.x, p.z, 13);
        paintFog();
        const t = this.world.get(player, Transform)!;
        t.position = [p.x, 0, p.z]; t.rotation = quatYaw(p.facing); t.teleported = true;
        const a = this.world.get(aura, Transform)!;
        this.world.get(aura, MeshRenderer)!.visible = sim.weapons.has('aura');
        a.position = [p.x, 0.15, p.z]; a.scale = [sim.auraRadius, 1, sim.auraRadius]; a.teleported = true;
        camera.state.target = [p.x, 0, p.z];
        camera.state.position = [p.x + OFFSET[0], OFFSET[1], p.z + OFFSET[2]];
        sunAt.position = [p.x, 0, p.z]; sunAt.teleported = true;

        enemies.forEach((m, tier) => draw(m, () => {
          for (const e of sim.enemies) if (e.tier === tier) put(m, [e.x, 0, e.z], quatYaw(Math.atan2(-(p.z - e.z), p.x - e.x)), [e.radius, e.radius, e.radius]);
        }));
        for (const [m, kind, y] of [[ore, 'ore', 0.2], [coins, 'credits', 0.3], [supply, 'supply', 0.5]] as const) {
          draw(m, () => { for (const it of sim.pickups) if (it.kind === kind) put(m, [it.x, y, it.z], quatYaw(sim.time * 2)); });
        }
        draw(shots, () => { for (const s of sim.shots) put(shots, [s.x, 0.8, s.z]); });
        draw(bombs, () => { for (const b of sim.bombs) put(bombs, [b.x, 0.25, b.z]); });
        draw(drones, () => { for (let i = 0; i < sim.droneCount; i++) { const d = sim.drone(i); put(drones, [d.x, 0.9, d.z]); } });
        draw(lines, () => {
          for (const f of sim.flashes) if (!f.radius) {
            const dx = f.tx - f.x, dz = f.tz - f.z;
            put(lines, [f.x + dx / 2, 0.8, f.z + dz / 2], quatYaw(Math.atan2(-dz, dx)), [Math.hypot(dx, dz), 1, 1]);
          }
        });
        draw(bursts, () => { for (const f of sim.flashes) if (f.radius) put(bursts, [f.x, 0.4, f.z], undefined, [f.radius, 4, f.radius]); if (sim.nuke) put(bursts, [sim.nuke.x, 0.3, sim.nuke.z], undefined, [6, 2, 6]); });

        draw(crates, () => { for (const it of sim.pickups) if (it.kind === 'heal' || it.kind === 'magnet' || it.kind === 'bomb') put(crates, [it.x, 0.4, it.z], quatYaw(sim.time)); });
        draw(fields, () => { for (const o of sim.oreFields) put(fields, [o.x, 0, o.z]); });
        draw(mills, () => { for (const s of sim.structures) if (s.kind === 'refinery') put(mills, [s.x, 0, s.z], undefined, [0.7, 0.7, 0.7]); });
        draw(guards, () => { for (const s of sim.structures) if (s.kind === 'defence') put(guards, [s.x, 0, s.z]); });
        draw(trucks, () => { for (const s of sim.structures) if (s.truck) put(trucks, [s.truck.x, 0, s.truck.z]); });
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
