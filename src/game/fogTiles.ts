import { InstancedMeshRenderer, box, setInstance } from '@engine/index';
import type { Handle, Renderer, World } from '@engine/index';
import type { Fog } from './fog';

/** Black blocks over the undiscovered ground: what is under them is hidden. */
export function fogTiles(world: World, renderer: Renderer, fog: Fog, top = 2.3, bottom = -0.1): () => void {
  const tiles = world.add(world.create(), InstancedMeshRenderer);
  const geometry: Handle = renderer.createGeometry(box(fog.cell, top - bottom, fog.cell, [0, 0, 0]));
  tiles.geometry = geometry;
  tiles.material = renderer.createMaterial({ vertexColors: true, unlit: true });
  tiles.transforms = new Float32Array(fog.seen.length * 16);
  tiles.castShadow = tiles.receiveShadow = false;
  let drawn = -1;
  return () => {
    if (drawn === fog.version) return;
    drawn = fog.version;
    tiles.count = 0;
    fog.seen.forEach((seen, i) => {
      if (seen) return;
      const c = fog.centre(i);
      setInstance(tiles, tiles.count, [c.x, (top + bottom) / 2, c.z]);
    });
    tiles.dirty = true;
  };
}
