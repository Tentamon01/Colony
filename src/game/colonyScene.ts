import {
  CameraComponent, EnvironmentComponent, LightSource, MeshRenderer, RenderSystem, Scene, Transform,
  hex, makeRandom, quatYaw,
} from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { ARMIES, enemyFaction } from './survivor/stages';
import { barracks, beamTower, commandVehicle, gatling, gunPost, hall, harvester, headquarters, lightningTower, missileBattery, powerPlant, raider, refinery, selectionRing } from './art/structures';
import { crystals, pebbles, rock, terrain } from './art/terrain';
import type { Profile } from './profile';
import type { Save } from './progression';
import { BaseSystem } from './baseSystem';
import { CameraSystem } from './cameraSystem';
import { MinimapSystem } from './minimapSystem';
import { Fog } from './fog';
import { fogTiles } from './fogTiles';
import { TroopSystem } from './troopSystem';
import { playerModel } from './survivor/models';
import { CommandSystem } from './commandSystem';
import { Ground } from './ground';
import type { Circle } from './ground';

const HALF = 24;

/** The first landing: bare ground, rocks and the command vehicle. */
export class ColonyScene extends Scene {
  constructor(private readonly profile: Profile, private readonly save: Save) { super(); }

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

    place(terrain(HALF, map), [0, 0, 0]);
    place(pebbles(HALF, map), [0, 0, 0]);
    const vehicle = place(commandVehicle(faction.accent), [0, 0, 0]);
    const ring = place(selectionRing(0x7cf0a0, 1.7), [0, 0.1, 0]);
    const marker = place(selectionRing(0x7cf0a0, 0.45), [0, 0.1, 0]);
    const base = place(headquarters(faction.accent), [0, 0, 0]);

    const random = makeRandom(map.seed);
    // Three ore fields, spread round the landing place.
    const turn = random() * Math.PI * 2;
    const ore = [0, 1, 2].map((i) => {
      const a = turn + (i * Math.PI * 2) / 3, d = 11 + random() * 6;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d };
    });
    const obstacles: Circle[] = ore.map((o, i) => {
      place(crystals(map.seed + i), [o.x, 0, o.z]);
      place(crystals(map.seed + i + 9), [o.x + 0.7, 0, o.z - 0.4], 2);
      return { ...o, r: 1.4 };
    });
    for (let i = 0; i < map.rocks; i++) {
      const x = (random() - 0.5) * (HALF * 2 - 2), z = (random() - 0.5) * (HALF * 2 - 2);
      if (Math.hypot(x, z) < 5 || ore.some((o) => Math.hypot(x - o.x, z - o.z) < 4)) continue;
      const size = 0.4 + random() * 1.2;
      place(rock(size * 0.8, map.seed + 100 + i, map), [x, 0, z], random() * Math.PI);
      obstacles.push({ x, z, r: size * 0.7 });
    }

    this.world.add(this.world.create(), LightSource).desc = { kind: 'hemisphere', sky: hex(0xbfd0ff), ground: hex(0x40281c), intensity: 0.55 };
    const sun = this.world.create();
    this.world.add(sun, LightSource).desc = { kind: 'directional', color: hex(0xffe6c0), intensity: 1.15, direction: [-0.75, -0.8, -0.25], castShadow: true, shadow: { size: 34, mapSize: 4096 } };
    this.world.add(sun, Transform);

    this.world.add(this.world.create(), CameraComponent).state = { kind: 'orthographic', position: [30, 34, 30], target: [0, 0, 0], size: 18, near: 0.1, far: 200 };
    this.world.add(this.world.create(), EnvironmentComponent).env = { background: [0, 0, 0], fogColor: [0, 0, 0], fogDensity: 0, exposure: 1 };

    this.addSystem(new RenderSystem());
    const ground = new Ground(HALF, obstacles);
    const fog = new Fog(HALF, this.save.seen);
    fog.reveal(0, 0, 11);
    const cursor = place(selectionRing(0xfff2b0, 1), [0, 0.2, 0]);
    this.world.get(cursor, MeshRenderer)!.visible = false;
    const baseSystem = new BaseSystem(ground, ore, {
      place,
      buildings: {
        power: powerPlant(faction.accent), refinery: refinery(faction.accent), gunPost: gunPost(faction.accent), beamTower: beamTower(faction.accent),
        missileBattery: missileBattery(faction.accent), lightningTower: lightningTower(faction.accent), gatling: gatling(faction.accent), barracks: barracks(faction.accent),
        damageHall: hall(faction.accent, 0xd8463a, 1), healthHall: hall(faction.accent, 0x4fbf5f, 0.8), armourHall: hall(faction.accent, 0x8d97a8, 0.5),
        repairHall: hall(faction.accent, 0xffd24a, 0.6), creditsHall: hall(faction.accent, 0xe8b830, 1.2), experienceHall: hall(faction.accent, 0x56d6c9, 1.1),
        pickupHall: hall(faction.accent, 0xc66ad8, 0.9), cooldownHall: hall(faction.accent, 0x5a8fe0, 1.3), blastHall: hall(faction.accent, 0xf07a2a, 0.7), speedHall: hall(faction.accent, 0xf4f4f4, 1.4),
      },
      raider: raider(ARMIES[enemyFaction(faction.id, 1)].color),
      harvester: harvester(faction.accent),
      cursor,
    }, this.save, faction.id, fog);
    // Before the command system, so that the click that deploys does not also select in the base.
    this.addSystem(baseSystem);
    const command = new CommandSystem(ground, { vehicle, ring, marker, headquarters: base }, (x, z) => baseSystem.start(x, z));
    this.addSystem(command);
    if (this.save.base) command.restore(this.save.base.x, this.save.base.z);
    const camera = this.addSystem(new CameraSystem(HALF - 6));
    this.addSystem(new MinimapSystem(ground, ore, vehicle, () => camera.centre, (x, z) => camera.look(x, z), () => baseSystem.lowPower, fog));
    this.addSystem(new TroopSystem(ground, fog, baseSystem, {
      place, ring: selectionRing(0x7cf0a0, 0.6),
      models: { guard: playerModel(false, faction.accent), scout: playerModel(true, faction.accent) },
    }));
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
