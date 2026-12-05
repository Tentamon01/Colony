/** Dev page: models drawn as the game draws them (plating, wear, sun, ground), side by side. Reads and writes no save. */
import { Animator } from './animator';
import type { Moving } from './art/moving';
import type { Entity } from '@engine/index';
import {
  CameraComponent, Engine, EnvironmentComponent, LightSource, MeshRenderer, RenderSystem, Scene, Transform,
  hex, merge, quatYaw,
} from '@engine/index';
import type { MeshData, Vec3 } from '@engine/index';
import { PixelRenderer } from './pixelRenderer';
import { heatOf, wearSmooth, weather } from './art/weather';
import { unitAura } from './auras';
import { buildingSites } from './sites';
import { preloadUnits, smoothMeshes, unitMesh } from './art/smoothUnits';
import { grime, plating, skin as skinned } from './art/surface';
import { factionHq, hqBody } from './art/factionHq';
import { preloadSmooth } from './art/smoothModels';
import { factionBuilding } from './art/buildings';
import { debris } from './art/structures';
import { unitModel } from './art/units';
import { pebbles, rock, slagCracks, terrain } from './art/terrain';
import type { Stain } from './art/terrain';
import { KINDS } from './base';
import type { Kind } from './base';
import { MAPS } from './profile';
import { loadModel } from './art/glb';
import { CLIPS, frameAt, frames } from './art/clips';
import { MuzzleFlashes } from './muzzle';
import type { Clip } from './art/clips';

const q = new URLSearchParams(location.search);
const ACCENT: Record<string, number> = { amber: 0xe0a526, teal: 0x2fb5a6, violet: 0x9a6fe0 };
const factions = (q.get('f') ?? 'amber,teal,violet').split(',');
const map = MAPS.find((m) => m.id === (q.get('map') ?? 'rust')) ?? MAPS[0]!;
const what = q.get('show') ?? 'hq';

class Showroom extends Scene {
  protected onEnter(): void {
    const r = this.engine.renderer;
    const material = r.createMaterial({ vertexColors: true, flatShading: true });
    const plated = r.createMaterial({ vertexColors: true, flatShading: true, map: plating(3), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 });
    const rounded = r.createMaterial({ vertexColors: true, map: plating(3), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 });
    const unitSkin = r.createMaterial({ vertexColors: true, flatShading: true, map: plating(7), bumpScale: 0.015, roughness: 0.7, metalness: 0.2 });
    const lit = r.createMaterial({ vertexColors: true, unlit: true });
    const smoothSkin = r.createMaterial({ vertexColors: true, map: grime(5), bumpScale: 0.01, roughness: 0.7, metalness: 0.25 });
    let last: Entity | undefined;
    const place = (mesh: MeshData, position: Vec3, mat = material, yaw = 0) => {
      const e = this.world.create();
      last = e;
      const t = this.world.add(e, Transform);
      t.position = position; t.rotation = quatYaw(yaw);
      const m = this.world.add(e, MeshRenderer);
      m.geometry = r.createGeometry(mesh); m.material = mat;
      if (mat === lit) m.castShadow = false;
      return m;
    };
    const animator = this.addSystem(new Animator());
    /** A building's moving parts, set going as the game does. */
    const move = (moves: Moving[], x: number, z: number) => {
      for (const m of moves) {
        const at: Vec3 = [x + m.at[0], m.at[1], z + m.at[2]];
        for (const [mesh, mat] of [[m.mesh && skinned(m.mesh), plated], [m.glow, lit]] as const) {
          if (!mesh) continue;
          place(mesh, at, mat);
          animator.add(last!, at, m.motion, m.speed);
        }
      }
    };
    const HALF = 24;
    const rowZ = (row: number) => (row - (factions.length - 1) / 2) * 7.5;
    const stains: Stain[] = q.has('bare') ? [] : factions.flatMap<Stain>((f, row) => (f === 'teal' ? [{ x: -9, z: rowZ(row), r: 4.6, kind: 'ash' as const }] : f === 'violet' ? [{ x: -9, z: rowZ(row), r: 4.6, kind: 'glass' as const }] : []));
    place(terrain(HALF, map, undefined, stains), [0, 0, 0]);
    for (const st of stains) if (st.kind === 'ash') { const c = slagCracks(st.x, st.z, st.r, 5); place(c.body, [0, 0, 0]); place(c.glow, [0, 0, 0], lit); }
    place(pebbles(HALF, map), [0, 0, 0]);
    for (let i = 0; i < 6; i++) place(rock(0.6 + (i % 3) * 0.5, map.seed + 100 + i, map), [-14 + i * 5, 0, 9 - (i % 2) * 20]);

    const kinds = (q.get('kinds')?.split(',') ?? Object.keys(KINDS).slice(0, 5)) as Kind[];
    factions.forEach((f, row) => {
      const accent = ACCENT[f] ?? 0xe0a526, z = (row - (factions.length - 1) / 2) * 7.5;
      if (what === 'hq' || what === 'all') {
        const hq = factionHq(f, accent, 0);
        place(hqBody(hq, 5, 0.45, [debris(2.5, 6)]), [-9, 0, z], hq.smooth ? rounded : plated);
        place(hq.glow, [-9, 0, z], lit);
        move(hq.moves, -9, z);
      }
      if (what === 'buildings' || what === 'all') kinds.forEach((k, i) => {
        const b = factionBuilding(f, accent, k, 0);
        const x = (what === 'all' ? -3 : -12) + i * 5;
        place(hqBody(b, 20 + i, 0.45), [x, 0, z], b.smooth ? rounded : plated);
        place(b.glow, [x, 0, z], lit);
        move(b.moves, x, z);
      });
      if (what === 'sites') {  // Two buildings going up over and over, and one held part way (?at=0..1).
        const make = buildingSites(this.world, r, material);
        (['power', 'barracks', 'refinery'] as Kind[]).forEach((kind, i) => {
          const body = hqBody(factionBuilding(f, accent, kind, 0), 20 + i, 0.45);
          const site = make(`${f}:${kind}`, body, KINDS[kind].radius, 0, [-5 + i * 5, 0, z - i * 0]);
          const fixed = i === 2 ? Number(q.get('at') ?? 0.5) : null, t0 = performance.now();
          setInterval(() => site.update(fixed ?? (((performance.now() - t0) / 1000 + i * 2) % 6) / 6), 30);
        });
      }
      if (what === 'strip') {  // Every frame of every clip of one unit: a row per clip.
        const s = Number(q.get('slot') ?? 0), yaw = Number(q.get('yaw') ?? Math.PI / 4);
        const only = q.get('clip') as Clip | null;
        if (q.has('play')) {  // One of each clip side by side, playing at game speed; the death replays every 2.5 s.
          (Object.keys(CLIPS) as Clip[]).filter((c) => !only || c === only).forEach((clip, ci) => {
            const set = frames((pose) => r.createGeometry(unitMesh(f, s, accent, pose, 9 + s)));
            const spot: Vec3 = [-4.4 + ci * 2.2, 0, z - 6];
            const m = place(unitMesh(f, s, accent, { clip, t: 0 }, 9 + s), spot, smoothSkin, yaw);
            const t0 = performance.now(), flashes = new MuzzleFlashes();
            const held = unitAura(f, s, accent);
            setInterval(() => {
              const time = (performance.now() - t0) / 1000;
              m.geometry = set[clip][frameAt(clip, clip === 'death' ? time % 2.5 : time)]!;
              flashes.update(ci, f, s, clip, time, spot, yaw);
              if (clip === 'death' && time % 2.5 > 0.4) held?.end(); else held?.move(spot, yaw);
            }, 16);
          });
          return;
        }
        (Object.keys(CLIPS) as Clip[]).filter((c) => !only || c === only).forEach((clip, ci) => {
          for (let i = 0; i < CLIPS[clip].frames; i++) {
            if (q.has('frame') && Number(q.get('frame')) !== i) continue;  // One pose alone, at the same spot, for recording.
            const mesh = unitMesh(f, s, accent, { clip, t: i / CLIPS[clip].frames }, 9 + s);
            place(mesh, [q.has('frame') ? 0 : -6 + i * 1.7, 0, z - 6 + ci * 2.6], smoothMeshes.has(mesh) ? smoothSkin : unitSkin, yaw);
          }
        });
      }
      if (what === 'units' || what === 'all') for (let s = 0; s < 6; s++) {
        const x = (what === 'all' ? 12 : -10) + s * 4;
        const clip = (q.get('clip') ?? 'idle') as 'idle', mesh = unitMesh(f, s, accent, { clip, t: Number(q.get('t') ?? 0) }, 9 + s);
        place(mesh, [x, 0, z + 1], smoothMeshes.has(mesh) ? smoothSkin : unitSkin, Math.PI / 4);
        const held = unitAura(f, s, accent), spot: Vec3 = [x, 0, z + 1];
        if (held) setInterval(() => held.move(spot, Math.PI / 4), 100);  // Keeps trying until the effects have loaded.
      }
    });
    const modelName = q.get('model');
    if (modelName) {
      const smooth = r.createMaterial({ vertexColors: true, map: grime(5), bumpScale: 0.01, roughness: 0.7, metalness: 0.25 });
      void loadModel(modelName).then(({ body, glow }) => {
        place(q.has('clean') ? body : wearSmooth(body, 9, Number(q.get('wear') ?? 0.6), 0.09, q.has('noburn') ? undefined : { scorch: 0.5, heat: heatOf(glow) }), [0, 0, 0], smooth);
        place(glow, [0, 0, 0], lit);
      });
      place(skinned(weather(unitModel('teal', 4, ACCENT.teal!), 13, 0.4)), [-2, 0, 2], unitSkin);
    }

    this.world.add(this.world.create(), LightSource).desc = { kind: 'hemisphere', sky: hex(0xbfd0ff), ground: hex(0x40281c), intensity: 0.4 };
    const sun = this.world.create();
    this.world.add(sun, LightSource).desc = { kind: 'directional', color: hex(0xffd2a0), intensity: 1.05, direction: [-0.75, -0.62, -0.25], castShadow: true, shadow: { size: 34, mapSize: 4096 } };
    this.world.add(sun, Transform);
    const size = Number(q.get('zoom') ?? (what === 'units' ? 8 : 14));
    const cx = Number(q.get('x') ?? 0), cz = Number(q.get('z') ?? 0);
    // ?side looks straight across from the side, low, to read strides and poses.
    const eye: Vec3 = q.has('side') ? [cx, 0.9 + 6, cz + 40] : [cx + 30, 34, cz + 30];
    this.world.add(this.world.create(), CameraComponent).state = { kind: 'orthographic', position: eye, target: [cx, q.has('side') ? 0.9 : 0, cz], size, near: 0.1, far: 200 };
    this.world.add(this.world.create(), EnvironmentComponent).env = { background: [0, 0, 0], fogColor: [0, 0, 0], fogDensity: 0, exposure: 1 };
    this.addSystem(new RenderSystem());
  }
}

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const engine = new Engine({ canvas, renderer: new PixelRenderer() });
engine.start();
await preloadUnits();
if (!new URLSearchParams(location.search).has('old')) await preloadSmooth();
await engine.scenes.goto(new Showroom());
