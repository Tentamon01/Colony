import {
  CameraComponent, EnvironmentComponent, LightSource, MeshRenderer, RenderSystem, Scene, Transform,
  box, cylinder, hex, makeRandom, merge, quatYaw, sphere, translate,
} from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { CameraSystem } from './cameraSystem';
import { CommandSystem } from './commandSystem';
import { Ground } from './ground';
import type { Circle } from './ground';

const HALF = 24;

/** The first landing: bare ground, rocks and the command vehicle. */
export class ColonyScene extends Scene {
  protected onEnter(): void {
    const r = this.engine.renderer;
    const material = r.createMaterial({ vertexColors: true, flatShading: true });
    const place = (mesh: MeshData, position: Vec3, yaw = 0) => {
      const e = this.world.create();
      const t = this.world.add(e, Transform);
      t.position = position; t.rotation = quatYaw(yaw);
      const m = this.world.add(e, MeshRenderer);
      m.geometry = r.createGeometry(mesh); m.material = material;
      return e;
    };

    place(box(HALF * 2, 1, HALF * 2, hex(0x8a5a44)), [0, -0.5, 0]);

    const vehicle = place(merge([
      translate(box(2.2, 0.7, 1.4, hex(0xd8d2c0)), 0, 0.65, 0),
      translate(box(0.7, 0.6, 1.2, hex(0x3f7f8c)), 0.65, 1.3, 0),
      translate(box(0.9, 0.5, 1, hex(0xe0a030)), -0.5, 1.25, 0),
      translate(box(2, 0.45, 1.8, hex(0x2c2f36)), 0, 0.22, 0),
    ]), [0, 0, 0]);
    const ring = place(cylinder(1.6, 1.6, 0.04, 20, hex(0x7cf0a0)), [0, 0.05, 0]);
    const marker = place(cylinder(0.4, 0.4, 0.08, 8, hex(0x7cf0a0)), [0, 0.05, 0]);
    const headquarters = place(merge([
      cylinder(2.5, 2.5, 0.6, 12, hex(0x6c7480)),
      translate(sphere(1.7, 12, 8, hex(0x9fd8e0)), 0, 0.5, 0),
      translate(box(0.5, 3.4, 0.5, hex(0xc9c4b8)), 1.6, 1.7, -1),
      translate(box(1, 0.3, 1, hex(0xe0a030)), 1.6, 3.5, -1),
    ]), [0, 0, 0]);

    const obstacles: Circle[] = [];
    const random = makeRandom(7);
    for (let i = 0; i < 60; i++) {
      const x = (random() - 0.5) * (HALF * 2 - 2), z = (random() - 0.5) * (HALF * 2 - 2);
      if (Math.hypot(x, z) < 5) continue;
      const size = 0.4 + random() * 1.2;
      place(translate(box(size, size * 0.7, size, hex(0x5e3d33)), 0, size * 0.35, 0), [x, 0, z], random() * Math.PI);
      obstacles.push({ x, z, r: size * 0.7 });
    }

    this.world.add(this.world.create(), LightSource).desc = { kind: 'hemisphere', sky: hex(0xbfd0ff), ground: hex(0x40281c), intensity: 0.7 };
    const sun = this.world.create();
    this.world.add(sun, LightSource).desc = { kind: 'directional', color: hex(0xffe6c0), intensity: 0.9, direction: [-0.4, -1, -0.7], castShadow: true, shadow: { size: 34 } };
    this.world.add(sun, Transform);

    this.world.add(this.world.create(), CameraComponent).state = { kind: 'orthographic', position: [30, 34, 30], target: [0, 0, 0], size: 22, near: 0.1, far: 200 };
    this.world.add(this.world.create(), EnvironmentComponent).env = { background: [0, 0, 0], fogColor: [0, 0, 0], fogDensity: 0, exposure: 1 };

    this.addSystem(new RenderSystem());
    this.addSystem(new CommandSystem(new Ground(HALF, obstacles), { vehicle, ring, marker, headquarters }));
    this.addSystem(new CameraSystem(HALF - 6));
  }
}
