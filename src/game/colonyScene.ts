import {
  CameraComponent, EnvironmentComponent, LightSource, MeshRenderer, RenderSystem, Scene, Transform,
  box, hex, makeRandom, merge, quatYaw,
} from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { ARMIES, enemyFaction } from './survivor/stages';
import { weather } from './art/weather';
import { mesh as dishMesh, grime, plating, skin as skinned } from './art/surface';
import { smoothMeshes, unitMesh } from './art/smoothUnits';
import { HQ_SKINS, factionHq, hqBody } from './art/factionHq';
import { writeSave } from './storage';
import { KINDS } from './base';
import type { Kind } from './base';
import { ball } from './art/shapes';
import { debris, selectionRing } from './art/structures';
import { factionBuilding, still } from './art/buildings';
import { Animator } from './animator';
import type { Moving } from './art/moving';
import { crystals, pebbles, rock, terrain } from './art/terrain';
import type { Profile } from './profile';
import type { Save } from './progression';
import { BaseSystem } from './baseSystem';
import { CameraSystem } from './cameraSystem';
import { MinimapSystem } from './minimapSystem';
import { Fog } from './fog';
import { fogTiles } from './fogTiles';
import { TroopSystem } from './troopSystem';
import { commandTruck, oreHauler, raiderModel } from './art/units';
import { CommandSystem } from './commandSystem';
import { puppet, wear } from './puppet';
import { Ground } from './ground';
import { CLEAR, LAYOUTS } from './layouts';
import type { Spot } from './layouts';
import type { Circle } from './ground';
import { clearEffects } from './effects';
import { buildingSites } from './sites';
import { HQ_RADIUS } from './commandSystem';
import type { Site } from './baseSystem';
import type { Entity, Handle } from '@engine/index';
import { sfx } from './sound';

/** Half the width of the base ground: three times what it was, so that there is a long way to explore. */
const HALF = 72;

/** The first landing: bare ground, rocks and the command vehicle. */
export class ColonyScene extends Scene {
  constructor(private readonly profile: Profile, private readonly save: Save) { super(); }

  protected override onExit(): void { clearEffects(); }

  protected onEnter(): void {
    const r = this.engine.renderer;
    const { map, faction } = this.profile;
    const material = r.createMaterial({ vertexColors: true, flatShading: true });
    const place = (mesh: MeshData, position: Vec3, yaw = 0) => {
      const e = this.world.create();
      const t = this.world.add(e, Transform);
      t.position = position; t.rotation = quatYaw(yaw);
      const m = this.world.add(e, MeshRenderer);
      m.geometry = r.createGeometry(mesh); m.material = material;
      return e;
    };

    place(terrain(HALF, map, 0.7), [0, 0, 0]);
    place(pebbles(HALF, map, 7000), [0, 0, 0]);
    const unitSkin = r.createMaterial({ vertexColors: true, flatShading: true, map: plating(7), bumpScale: 0.015, roughness: 0.7, metalness: 0.2 });
    /** Places a soldier or vehicle in its plated skin. */
    const smoothSkin = r.createMaterial({ vertexColors: true, map: grime(5), bumpScale: 0.01, roughness: 0.7, metalness: 0.25 });
    const placeUnit = (mesh: MeshData, position: Vec3) => {
      const e = place(mesh, position);
      this.world.get(e, MeshRenderer)!.material = smoothMeshes.has(mesh) ? smoothSkin : unitSkin;
      return e;
    };
    const vehicle = placeUnit(skinned(weather(commandTruck(faction.accent), 3, 0.5)), [0, 0, 0]);
    const ring = place(selectionRing(0x7cf0a0, 1.7), [0, 0.1, 0]);
    const marker = place(selectionRing(0x7cf0a0, 0.45), [0, 0.1, 0]);
    const base = place(box(0.01, 0.01, 0.01), [0, 0, 0]);
    // Windows and lamps shine by themselves.
    const glow = place(box(0.01, 0.01, 0.01), [0, 0, 0]);
    this.world.get(glow, MeshRenderer)!.material = r.createMaterial({ vertexColors: true, unlit: true });
    this.world.get(glow, MeshRenderer)!.castShadow = false;
    // The lamps are always there and only turned up: the number of lights must not change during play.
    const lamps = [0, 1, 2].map(() => {
      const e = this.world.create();
      this.world.add(e, Transform);
      this.world.add(e, LightSource).desc = { kind: 'point', color: hex(0xffb459), intensity: 0, distance: 5, decay: 1.2 };
      return e;
    });
    let lit = false, spots: Vec3[] = [];
    let moving: { moves: Moving[]; smoke: Vec3[] } = { moves: [], smoke: [] }, hqParts: number[] = [];
    /** Null Choir walls are kept clean: they wear a third as much as the others. */
    const skinWear = (skin: number) => HQ_SKINS[skin]!.wear * (faction.id === 'violet' ? 0.3 : 1);
    const skinMaterials = HQ_SKINS.map(({ plates }) => r.createMaterial({ vertexColors: true, flatShading: true, map: plating(plates), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 }));
    // The same plating on a headquarters made in Blender, over its rounded shading.
    const roundedMaterials = HQ_SKINS.map(({ plates }) => r.createMaterial({ vertexColors: true, map: plating(plates), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 }));
    /** Puts the headquarters on in a skin: its own mesh, plating and lamp places. */
    const wearSkin = (skin: number) => {
      const hq = factionHq(faction.id, faction.accent, skin);
      const wear = skinWear(skin);
      const swap = (entity: number, mesh: MeshData) => {
        const m = this.world.get(entity, MeshRenderer)!;
        if (m.handle) { r.destroy(m.handle); m.handle = 0; r.release(m.geometry); }
        m.geometry = r.createGeometry(mesh);
        this.world.get(entity, Transform)!.teleported = true;
      };
      swap(base, hqBody(hq, 5, wear, [debris(2.5, 6)]));
      swap(glow, hq.glow);
      this.world.get(base, MeshRenderer)!.material = (hq.smooth ? roundedMaterials : skinMaterials)[skin]!;
      spots = hq.lamps;
      moving = hq;
      lit = false;
    };
    let skinIndex = Math.min(HQ_SKINS.length - 1, this.save.hqSkin ?? 0);
    wearSkin(skinIndex);
    const skinButton = document.querySelector<HTMLButtonElement>('#hqSkin')!;
    skinButton.textContent = `HQ skin: ${HQ_SKINS[skinIndex]!.name}`;
    skinButton.onclick = () => {
      skinIndex = (skinIndex + 1) % HQ_SKINS.length;
      this.save.hqSkin = skinIndex;
      writeSave(this.save);
      skinButton.textContent = `HQ skin: ${HQ_SKINS[skinIndex]!.name}`;
      wearSkin(skinIndex);
    };

    const random = makeRandom(map.seed);
    const layout = LAYOUTS[map.id]!;
    // The map's own ore lies near the start; more waits further out, one field in each direction at each of three distances.
    const farOre = [34, 48, 62].flatMap((d, ring) => [0, 1, 2, 3].map((k) => { const a = ((k * 90 + ring * 37 + (map.seed % 40)) * Math.PI) / 180; return { x: Math.cos(a) * d, z: Math.sin(a) * d }; }));
    const ore = [...layout.ore, ...farOre];
    const obstacles: Circle[] = ore.map((o, i) => {
      place(crystals(map.seed + i), [o.x, 0, o.z]);
      place(crystals(map.seed + i + 9), [o.x + 0.7, 0, o.z - 0.4], 2);
      return { ...o, r: 1.4 };
    });
    // A base saved before the maps had layouts keeps its ground: no rock rises through a building.
    const built = this.save.base ? [{ x: this.save.base.x, z: this.save.base.z, r: 2.6 }, ...this.save.base.buildings.map((b) => ({ x: b.x, z: b.z, r: KINDS[b.kind].radius }))] : [];
    layout.rocks.forEach((spot, i) => {
      if (built.some((b) => Math.hypot(spot.x - b.x, spot.z - b.z) < spot.r + b.r)) return;
      place(rock(spot.r, map.seed + 100 + i, map), [spot.x, 0, spot.z], random() * Math.PI);
      obstacles.push({ x: spot.x, z: spot.z, r: spot.r * 0.9 });
    });
    // Beyond the designed ground, boulders and heaps spaced so that there are always ways between them.
    const scattered: Spot[] = [];
    for (let i = 0; i < 700 && scattered.length < 190; i++) {
      const x = (random() - 0.5) * (HALF * 2 - 4), z = (random() - 0.5) * (HALF * 2 - 4), r = 0.8 + random() * 1.1;
      if (Math.max(Math.abs(x), Math.abs(z)) < 27 || [...ore, ...built].some((o) => Math.hypot(x - o.x, z - o.z) < 6) || scattered.some((o) => Math.hypot(x - o.x, z - o.z) < 6)) continue;
      scattered.push({ x, z, r });
      place(rock(r, map.seed + 600 + i, map), [x, 0, z], random() * Math.PI);
      obstacles.push({ x, z, r: r * 0.9 });
    }
    // Loose stones between, small enough never to close a way.
    for (let i = 0; i < 160; i++) {
      const x = (random() - 0.5) * (HALF * 2 - 2), z = (random() - 0.5) * (HALF * 2 - 2);
      if (Math.hypot(x, z) < CLEAR || [...ore, ...layout.rocks, ...built].some((o) => Math.hypot(x - o.x, z - o.z) < 3)) continue;
      place(rock(0.3, map.seed + 400 + i, map), [x, 0, z], random() * Math.PI);
      obstacles.push({ x, z, r: 0.25 });
    }

    this.world.add(this.world.create(), LightSource).desc = { kind: 'hemisphere', sky: hex(0xbfd0ff), ground: hex(0x40281c), intensity: 0.4 };
    const sun = this.world.create();
    this.world.add(sun, LightSource).desc = { kind: 'directional', color: hex(0xffd2a0), intensity: 1.05, direction: [-0.75, -0.62, -0.25], castShadow: true, shadow: { size: 34, mapSize: 4096 } };
    this.world.add(sun, Transform);

    this.world.add(this.world.create(), CameraComponent).state = { kind: 'orthographic', position: [30, 34, 30], target: [0, 0, 0], size: 18, near: 0.1, far: 200 };
    this.world.add(this.world.create(), EnvironmentComponent).env = { background: [0, 0, 0], fogColor: [0, 0, 0], fogDensity: 0, exposure: 1 };

    this.addSystem(new RenderSystem());
    const animator = this.addSystem(new Animator());
    const ground = new Ground(HALF, obstacles);
    const fog = new Fog(HALF, this.save.seen);
    fog.reveal(0, 0, 11);
    const cursor = place(selectionRing(0xfff2b0, 1), [0, 0.2, 0]);
    this.world.get(cursor, MeshRenderer)!.visible = false;
    const unlit = this.world.get(glow, MeshRenderer)!.material;
    const smokeMaterial = r.createMaterial({ color: hex(0x8a8580), opacity: 0.4, unlit: true });
    const dishMaterial = r.createMaterial({ vertexColors: true, flatShading: true, map: dishMesh(), bumpScale: 0.008, roughness: 0.4, metalness: 0.25 });
    const puff = ball(0xffffff, 0.22, 0, 0, 0, 8, 6);
    /** The moving parts and smoke of a model standing at `position`. */
    const animate = (model: { moves: Moving[]; smoke: Vec3[] }, skin: number, position: Vec3): number[] => {
      const out: number[] = [];
      const world = (p: Vec3): Vec3 => [position[0] + p[0], position[1] + p[1], position[2] + p[2]];
      for (const move of model.moves) {
        for (const [mesh, lit] of [[move.mesh, false], [move.glow, true]] as const) {
          if (!mesh) continue;
          const at = world(move.at), e = place(lit ? mesh : skinned(mesh), at);
          const m = this.world.get(e, MeshRenderer)!;
          m.material = lit ? unlit : move.finish === 'dish' ? dishMaterial : skinMaterials[skin]!;
          m.castShadow = !lit;
          animator.add(e, at, move.motion, move.speed, undefined, move.aims ? `${position[0]},${position[2]}` : undefined);
          out.push(e);
        }
      }
      for (const vent of model.smoke) {
        for (let i = 0; i < 4; i++) {
          const at = world(vent), e = place(puff, at);
          const m = this.world.get(e, MeshRenderer)!;
          m.material = smokeMaterial;
          m.castShadow = m.receiveShadow = false;
          animator.add(e, at, 'smoke', 0.35, i / 4);
          out.push(e);
        }
      }
      return out;
    };
    // Each building is made once for each skin asked for.
    const made = new Map<string, { body: MeshData; glow: MeshData; moves: Moving[]; smoke: Vec3[]; smooth?: boolean }>();
    const model = (kind: Kind, skin: number) => {
      let m = made.get(`${kind}:${skin}`);
      if (!m) {
        const raw = factionBuilding(faction.id, faction.accent, kind, skin);
        m = { ...raw, body: hqBody(raw, 20 + Object.keys(KINDS).indexOf(kind), skinWear(skin)) };
        made.set(`${kind}:${skin}`, m);
      }
      return m;
    };
    const building = (kind: Kind, skin: number, position: Vec3) => {
      const m = model(kind, skin);
      const walls = place(m.body, position), lights = place(m.glow, position);
      this.world.get(walls, MeshRenderer)!.material = (m.smooth ? roundedMaterials : skinMaterials)[skin]!;
      const light = this.world.get(lights, MeshRenderer)!;
      light.material = unlit;
      light.castShadow = false;
      return [walls, lights, ...animate(m, skin, position)];
    };
    const dark = r.createMaterial({ color: hex(0x2b2826), opacity: 0.55, unlit: true });
    const fire = r.createMaterial({ vertexColors: true, unlit: true });
    const flame = ball(0xff8a2a, 0.24, 0, 0, 0, 6, 4);
    const effect = (mesh: MeshData, look: typeof dark) => (x: number, z: number) => {
      const e = place(mesh, [x, 0, z]);
      const m = this.world.get(e, MeshRenderer)!;
      m.material = look;
      m.castShadow = m.receiveShadow = false;
      return e;
    };
    const site = buildingSites(this.world, r, material);
    const baseSystem = new BaseSystem(ground, ore, {
      site: (kind: Kind, skin: number, position: Vec3) => site(`${kind}:${skin}`, model(kind, skin).body, KINDS[kind].radius, skin, position),
      damage: { smoke: effect(puff, dark), flame: effect(flame, fire) },
      place,
      building,
      aim: (x: number, z: number, tx: number, tz: number) => animator.aim(x, z, tx, tz),
      picture: (kind: Kind) => still(model(kind, 0)),
      harvester: skinned(weather(oreHauler(faction.accent), 8, 0.5)),
      placeUnit,
      puppets: {
        raider: puppet(r, (pose) => skinned(weather(raiderModel(ARMIES[enemyFaction(faction.id, 1)].color, pose), 11, 0.5))),
        harvester: puppet(r, (pose) => skinned(weather(oreHauler(faction.accent, pose), 8, 0.5))),
      },
      raider: skinned(weather(raiderModel(ARMIES[enemyFaction(faction.id, 1)].color), 11, 0.5)),
      cursor,
    }, this.save, faction.id, fog);
    // A headquarters just deployed goes up like any building, in a few seconds.
    const HQ_SECONDS = 4;
    let rising: { site: Site; since: number } | null = null;
    const raise = (position: Vec3) => {
      const body = hqBody(factionHq(faction.id, faction.accent, skinIndex), 5, skinWear(skinIndex));
      rising = { site: site(`hq:${skinIndex}`, body, HQ_RADIUS, skinIndex, position), since: performance.now() };
      this.world.get(base, Transform)!.scale = [0, 0, 0];
    };
    this.addSystem({
      name: 'headquarters-rising',
      update: () => {
        if (!rising) return;
        const progress = (performance.now() - rising.since) / (HQ_SECONDS * 1000);
        if (progress < 1) { rising.site.update(progress); return; }
        rising.site.remove();
        rising = null;
        const t = this.world.get(base, Transform)!;
        t.scale = [1, 1, 1]; t.teleported = true;
        sfx('build');
      },
    });
    // Before the command system, so that the click that deploys does not also select in the base.
    this.addSystem(baseSystem);
    const command = new CommandSystem(ground, { vehicle, ring, marker, headquarters: base }, (x, z, restored) => {
      baseSystem.start(x, z);
      if (!restored) raise([x, 0, z]);
    });
    this.addSystem(command);
    if (this.save.base) command.restore(this.save.base.x, this.save.base.z);
    const camera = this.addSystem(new CameraSystem(HALF - 6));
    this.addSystem(new MinimapSystem(ground, ore, vehicle, () => camera.centre, (x, z) => camera.look(x, z), () => baseSystem.lowPower, fog));
    this.addSystem(new TroopSystem(ground, fog, baseSystem, {
      place: (mesh: MeshData, position: Vec3) => (mesh.uvs ? placeUnit(mesh, position) : place(mesh, position)), ring: selectionRing(0x7cf0a0, 0.6),
      models: { guard: unitMesh(faction.id, 0, faction.accent, undefined, 9), scout: unitMesh(faction.id, 2, faction.accent, undefined, 10) },
      puppets: {
        guard: puppet(r, (pose) => unitMesh(faction.id, 0, faction.accent, pose, 9)),
        scout: puppet(r, (pose) => unitMesh(faction.id, 2, faction.accent, pose, 10)),
      },
      gunners: { guard: { faction: faction.id, slot: 0, accent: faction.accent }, scout: { faction: faction.id, slot: 2, accent: faction.accent } },
    }, this.save));
    const truck = puppet(r, (pose) => skinned(weather(commandTruck(faction.accent, pose), 3, 0.5)));
    const was: Vec3 = [0, 0, 0];
    this.addSystem({
      name: 'command-truck',
      update: () => {
        const at = this.world.get(vehicle, Transform)!.position;
        const moved = Math.hypot(at[0] - was[0], at[2] - was[2]) > 0.001;
        was[0] = at[0]; was[2] = at[2];
        wear(this.world, vehicle, truck, moved ? 'walk' : 'idle', performance.now() / 1000);
      },
    });
    this.addSystem({
      name: 'headquarters-light',
      update: () => {
        const on = this.world.get(base, MeshRenderer)!.visible && !rising;
        this.world.get(glow, MeshRenderer)!.visible = on;
        skinButton.hidden = !on;
        if (on === lit) return;
        lit = on;
        for (const e of hqParts) this.world.destroy(e);
        hqParts = on ? animate(moving, skinIndex, this.world.get(base, Transform)!.position) : [];
        const at = this.world.get(base, Transform)!.position;
        this.world.get(glow, Transform)!.position = [at[0], at[1], at[2]];
        lamps.forEach((lamp, i) => {
          const [x, y, z] = spots[i]!;
          this.world.get(lamp, Transform)!.position = [at[0] + x, y, at[2] + z];
          const light = this.world.get(lamp, LightSource)!;
          if (light.desc.kind === 'point') light.desc.intensity = on ? 1.1 : 0;
          light.dirty = true;
        });
      },
    });
    const paintFog = fogTiles(this.world, r, fog);
    this.addSystem({
      name: 'fog',
      update: () => {
        const t = this.world.get(vehicle, Transform)!;
        if (this.world.get(vehicle, MeshRenderer)!.visible) fog.reveal(t.position[0], t.position[2], 9);
        paintFog();
      },
    });
  }
}
