/** Building sites on screen: a building going up in stages inside its scaffold, with dust and welding sparks. */
import { MeshRenderer, Transform } from '@engine/index';
import type { Entity, Handle, MeshData, Renderer, Vec3, World } from '@engine/index';
import { clipBelow, heightOf, scaffold } from './art/construction';
import { HQ_SKINS } from './art/factionHq';
import { plating } from './art/surface';
import type { Site } from './baseSystem';
import { playEffect } from './effects';

const STAGES = 24;

/**
 * Returns what makes a site: `key` names the building and skin (its stages are made once), `body` is the finished
 * model, `radius` its footprint. `frameMaterial` is what the scaffold is drawn with.
 */
export function buildingSites(world: World, r: Renderer, frameMaterial: Handle) {
  // Both sides drawn: the cut building is open at the top.
  const skins = HQ_SKINS.map(({ plates }) => r.createMaterial({ vertexColors: true, flatShading: true, doubleSided: true, map: plating(plates), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 }));
  const stages = new Map<string, { walls: Handle[]; frame: Handle[] }>();

  return (key: string, body: MeshData, radius: number, skin: number, position: Vec3): Site => {
    const top = heightOf(body);
    const level = (i: number) => 0.05 + (top * (i + 0.5)) / STAGES;
    let made = stages.get(key);
    if (!made) {
      const levels = Array.from({ length: STAGES }, (_, i) => level(i));
      stages.set(key, made = { walls: levels.map((h) => r.createGeometry(clipBelow(body, h))), frame: levels.map((h) => r.createGeometry(scaffold(radius, h, top))) });
    }
    const s = made;
    const part = (geometry: Handle, material: Handle): Entity => {
      const e = world.create();
      world.add(e, Transform).position = position;
      const m = world.add(e, MeshRenderer);
      m.geometry = geometry; m.material = material;
      return e;
    };
    const walls = part(s.walls[0]!, skins[skin]!), frame = part(s.frame[0]!, frameMaterial);
    let started = false, nextSpark = 0;
    return {
      update(progress) {
        const i = Math.max(0, Math.min(STAGES - 1, Math.floor(progress * STAGES)));
        world.get(walls, MeshRenderer)!.geometry = s.walls[i]!;
        world.get(frame, MeshRenderer)!.geometry = s.frame[i]!;
        if (!started) { started = true; if (progress < 0.1) playEffect('build_dust', position, 0, radius); }
        const now = performance.now();
        if (now < nextSpark) return;
        nextSpark = now + 120 + Math.random() * 200;
        // Welders work along the two sides turned towards the camera.
        const along = (Math.random() * 2 - 1) * radius * 0.85, side = radius * 0.9, front = Math.random() < 0.5;
        playEffect('weld_sparks', [position[0] + (front ? along : side), level(i) + 0.05, position[2] + (front ? side : along)]);
      },
      remove() { world.destroy(walls); world.destroy(frame); },
    };
  };
}
