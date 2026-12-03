import type { Scene, System } from '../scene/scene';
import { quatSlerpInto, vlerpInto } from '../math/math';
import type { Quat, Vec3 } from '../math/math';
import { CameraComponent, EnvironmentComponent, InstancedMeshRenderer, LightSource, MeshRenderer, Transform } from './components';
import type { Renderer } from './renderer';

/**
 * Keeps the renderer's objects in step with the entities: makes them when an entity gets a MeshRenderer or a LightSource, moves them every
 * frame (blended between the last two fixed steps), and removes them when the entity goes. Nothing in the frame allocates: the loops walk the
 * stores with `each` and the blended positions go into two arrays kept here, so there is no garbage for the collector to stop the game for.
 */
export class RenderSystem implements System {
  readonly name = 'render';
  /** Runs first among the fixed updates, so that `prev*` is what the position was before the other systems moved it. */
  readonly order = -1000;
  private scene!: Scene;
  private renderer!: Renderer;
  private off: (() => void) | null = null;
  private readonly pos: Vec3 = [0, 0, 0];
  private readonly rot: Quat = [0, 0, 0, 1];

  init(scene: Scene): void {
    this.scene = scene; this.renderer = scene.engine.renderer;
    this.off = scene.world.on('entityDestroyed', (e) => {
      const m = scene.world.get(e, MeshRenderer); if (m && m.handle) { this.renderer.destroy(m.handle); m.handle = 0; }
      const i = scene.world.get(e, InstancedMeshRenderer); if (i && i.handle) { this.renderer.destroy(i.handle); i.handle = 0; }
      const l = scene.world.get(e, LightSource); if (l && l.handle) { this.renderer.destroy(l.handle); l.handle = 0; }
    });
  }

  fixedUpdate(): void {
    this.scene.world.each([Transform], (_e, t) => {
      const p = t.prevPosition, q = t.prevRotation;
      p[0] = t.position[0]; p[1] = t.position[1]; p[2] = t.position[2];
      q[0] = t.rotation[0]; q[1] = t.rotation[1]; q[2] = t.rotation[2]; q[3] = t.rotation[3];
    });
  }

  render(alpha: number): void {
    const { world } = this.scene; const r = this.renderer; const pos = this.pos, rot = this.rot;
    world.each([Transform, MeshRenderer], (_e, t, m) => {
      if (!m.handle) {
        if (!m.geometry || !m.material) return;
        m.handle = r.createObject({ geometry: m.geometry, material: m.material, castShadow: m.castShadow, receiveShadow: m.receiveShadow });
      }
      r.setGeometry(m.handle, m.geometry);
      r.setVisible(m.handle, m.visible);
      if (!m.visible) return;
      if (t.teleported) r.setTransform(m.handle, t.position, t.rotation, t.scale);
      else r.setTransform(m.handle, vlerpInto(pos, t.prevPosition, t.position, alpha), quatSlerpInto(rot, t.prevRotation, t.rotation, alpha), t.scale);
    });
    world.each([InstancedMeshRenderer], (_e, m) => {
      const capacity = m.transforms.length / 16;
      if (m.handle && capacity !== m.capacity) { r.destroy(m.handle); m.handle = 0; m.dirty = true; }        // (the buffer grew: the object is made again)
      if (!m.handle) {
        if (!m.geometry || !m.material) return;
        m.handle = r.createInstanced({ geometry: m.geometry, material: m.material, capacity, castShadow: m.castShadow, receiveShadow: m.receiveShadow });
        m.capacity = capacity; m.dirty = true;
      }
      r.setVisible(m.handle, m.visible);
      if (m.dirty) { r.setInstances(m.handle, m.transforms, m.count); m.dirty = false; }
    });
    world.each([LightSource], (e, l) => {
      if (!l.handle) l.handle = r.createLight(l.desc);
      else if (l.dirty) { r.updateLight(l.handle, l.desc); l.dirty = false; }
      const t = world.get(e, Transform);
      if (t) r.setTransform(l.handle, t.teleported ? t.position : vlerpInto(pos, t.prevPosition, t.position, alpha));
    });
    world.each([Transform], (_e, t) => {
      if (t.teleported) {                                                            // (a jump has no 'before')
        t.prevPosition[0] = t.position[0]; t.prevPosition[1] = t.position[1]; t.prevPosition[2] = t.position[2];
        t.prevRotation[0] = t.rotation[0]; t.prevRotation[1] = t.rotation[1]; t.prevRotation[2] = t.rotation[2]; t.prevRotation[3] = t.rotation[3];
        t.teleported = false;
      }
    });
    const cam = world.first(CameraComponent); if (cam) r.setCamera(cam[1].state);
    const env = world.first(EnvironmentComponent); if (env) r.setEnvironment(env[1].env);
  }

  dispose(): void { this.off?.(); }
}
