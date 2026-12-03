import { box, cylinder, hex, rotateY, sphere, translate } from '@engine/index';
import type { MeshData } from '@engine/index';

/** Short forms for building models out of many parts: colour first, then size, then place. */
export const block = (c: number, w: number, h: number, d: number, x: number, y: number, z: number, yaw = 0): MeshData =>
  translate(rotateY(box(w, h, d, hex(c)), yaw), x, y, z);

/** A cylinder or cone standing on (x, y, z). */
export const drum = (c: number, bottom: number, top: number, h: number, x: number, y: number, z: number, sides = 16): MeshData =>
  translate(cylinder(bottom, top, h, sides, hex(c)), x, y, z);

export const ball = (c: number, r: number, x: number, y: number, z: number, w = 12, h = 8): MeshData =>
  translate(sphere(r, w, h, hex(c)), x, y, z);

/** Swaps two axes (and mirrors one, so that faces stay outward): lays an upright shape on its side. */
function lay(m: MeshData, axis: 'x' | 'z'): MeshData {
  const turn = (a: Float32Array) => {
    const out = new Float32Array(a);
    for (let i = 0; i < a.length; i += 3) {
      if (axis === 'x') { out[i] = a[i + 1]!; out[i + 1] = -a[i]!; }
      else { out[i + 2] = a[i + 1]!; out[i + 1] = -a[i + 2]!; }
    }
    return out;
  };
  return { ...m, positions: turn(m.positions), ...(m.normals ? { normals: turn(m.normals) } : {}) };
}

/** A cylinder lying along x or z, centred on (x, y, z): wheels, tanks, pipes. */
export const pipe = (c: number, radius: number, length: number, axis: 'x' | 'z', x: number, y: number, z: number, sides = 12): MeshData =>
  translate(lay(translate(cylinder(radius, radius, length, sides, hex(c)), 0, -length / 2, 0), axis), x, y, z);
