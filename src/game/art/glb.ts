/** Models made in Blender (tools/blender), loaded from public/models as glTF and turned into the game's meshes. */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { BufferAttribute, Mesh, MeshStandardMaterial, Object3D } from 'three';
import { hex, merge } from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';

/** One material's share of a part. */
export interface Piece { material: string; mesh: MeshData }
/** A part (a top-level object in Blender) and the point it turns about. */
export interface Part { pieces: Piece[]; pivot: Vec3 }
export interface Parts { parts: Record<string, Part>; points: Record<string, Vec3> }

const cache = new Map<string, Promise<Parts>>();

function toMesh(mesh: Mesh, color: number): MeshData {
  const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  const c = hex(color);
  const position = geometry.getAttribute('position') as BufferAttribute, normal = geometry.getAttribute('normal') as BufferAttribute | undefined;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) colors.set(c, i * 3);
  return {
    positions: new Float32Array(position.array as ArrayLike<number>),
    colors,
    ...(normal ? { normals: new Float32Array(normal.array as ArrayLike<number>) } : {}),
    ...(geometry.index ? { indices: new Uint32Array(geometry.index.array as ArrayLike<number>) } : {}),
  };
}

/** Loads public/models/<name>.glb once. Rejects when there is no such file. */
export function loadParts(name: string): Promise<Parts> {
  let found = cache.get(name);
  if (!found) {
    found = new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}models/${name}.glb`).then((gltf) => {
      const out: Parts = { parts: {}, points: {} };
      gltf.scene.updateMatrixWorld(true);
      for (const top of gltf.scene.children as Object3D[]) {
        const at: Vec3 = [top.position.x, top.position.y, top.position.z];
        const pieces: Piece[] = [];
        top.traverse((node) => {
          const mesh = node as Mesh;
          if (!mesh.isMesh) return;
          const material = mesh.material as MeshStandardMaterial;
          // glTF keeps colours linear; the game's vertex colours are as written in hex.
          pieces.push({ material: material.name, mesh: toMesh(mesh, material.color.clone().convertLinearToSRGB().getHex()) });
        });
        if (pieces.length) out.parts[top.name] = { pieces, pivot: at };
        else out.points[top.name] = at;
      }
      return out;
    });
    cache.set(name, found);
  }
  return found;
}

/** The whole model in two meshes: what is lit, and what shines by itself. */
export async function loadModel(name: string): Promise<{ body: MeshData; glow: MeshData }> {
  const { parts } = await loadParts(name);
  const all = Object.values(parts).flatMap((p) => p.pieces);
  return { body: merge(all.filter((p) => !p.material.startsWith('glow_')).map((p) => p.mesh)), glow: merge(all.filter((p) => p.material.startsWith('glow_')).map((p) => p.mesh)) };
}
