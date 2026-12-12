/**
 * The skirmish screen: draws a Match and turns the player's clicks into orders. The match itself (sim.ts) knows nothing
 * of the screen; computer commanders (ai.ts) hand it orders just as the player does.
 */
import {
  CameraComponent, EnvironmentComponent, InstancedMeshRenderer, LightSource, MeshRenderer, RenderSystem, Scene, Transform,
  hex, makeRandom, merge, quatYaw, setInstance, sphere,
} from '@engine/index';
import type { Entity, Handle, MeshData, Vec3 } from '@engine/index';
import { CLIPS, frameAt } from '../art/clips';
import type { Clip } from '../art/clips';
import { factionBuilding, still } from '../art/buildings';
import { gateSpan, WALL_DIRS, wallLink } from '../art/fences';
import { flakWagon, motorWorks, mortar, mule, tank } from '../art/vehicles';
import { scrub as scrubArt, trees as treeArt } from '../art/scenery';
import { airfield, bomber, gunship, skyhook } from '../art/aircraft';
import { craftedBuilding, craftedMesh, hasCrafted } from '../art/crafted';
import { wornCameo } from '../cameo';
import { drum } from '../art/shapes';
import { factionHq, hqBody } from '../art/factionHq';
import { selectionRing } from '../art/structures';
import { grime, plating, skin as skinned } from '../art/surface';
import { smoothMeshes, unitMesh } from '../art/smoothUnits';
import { commandTruck, oreHauler } from '../art/units';
import { crystals, pebbles, rock } from '../art/terrain';
import { weather } from '../art/weather';
import { CameraSystem } from '../cameraSystem';
import { clearEffects, holdEffect, playEffect, shotEffect } from '../effects';
import type { HeldEffect } from '../effects';
import { MuzzleFlashes } from '../muzzle';
import type { Profile } from '../profile';
import { puppet, wear } from '../puppet';
import type { Puppet } from '../puppet';
import { sfx } from '../sound';
import { Commander } from './ai';
import { biomeOf } from './biomes';
import { Vision } from './vision';
import { groundMesh, waterSheet } from './groundMesh';
import { BUILDINGS, UNITS } from './data';
import { ammoOf, flies, isGate, isWall } from './data';
import type { BuildingSpec } from './data';
import type { BuildingKind, FactionId, UnitKind } from './data';
import type { SkirmishChoice } from './skirmishSetup';
import { Match, snapWall, wallLine } from './sim';
import type { Building, Order, PlayerOrder, Unit } from './sim';
import { TICK } from './data';

const ACCENT: Record<FactionId, number> = { amber: 0xe09a2c, teal: 0x2fb5a6, violet: 0x9a6fe0 };
/** Who is who: your colour first, then one for each rival. Allies share a faction look but not a colour. */
import { PLAYER_COLOURS } from './skirmishSetup';
const COLOURS = PLAYER_COLOURS.map((c) => c.hex);
const SLOT: Partial<Record<UnitKind, number>> = { trooper: 0, heavy: 3 };
const BUILD_KINDS: BuildingKind[] = ['power', 'refinery', 'barracks', 'motorWorks', 'airfield'];
const DEFEND_KINDS: BuildingKind[] = ['turret', 'tower', 'flak', 'wall', 'gate'];
const TRAIN_KINDS: UnitKind[] = ['trooper', 'heavy', 'harvester', 'tank', 'mortar', 'flakWagon', 'mule', 'gunship', 'bomber', 'skyhook'];
/** How high aircraft fly above the ground they are over. */
const ALTITUDE = 4.2;
const VEHICLE_ART: Partial<Record<UnitKind, (faction: string, accent: number) => MeshData>> = { tank, mortar, flakWagon, mule, gunship, bomber, skyhook };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const el = (id: string) => document.querySelector<HTMLElement>(id)!;

interface Shown { /** When it last moved or fired, so a pose does not flip back every frame it stands still for a tick (pushed by another unit, say). */ movedAt?: number; firedAt?: number; /** For a wall piece: which joins its picture shows. */ shape?: string; body: Entity; ring: Entity; known: boolean; building: boolean; owner: number; kind: string; x: number; z: number; since: number; last: number; round: number }

export class SkirmishScene extends Scene {
  constructor(private readonly profile: Profile, private readonly choice: SkirmishChoice) { super(); }

  protected override onExit(): void { clearEffects(); }

  protected onEnter(): void {
    const r = this.engine.renderer, input = this.engine.input;
    const { setup, skill, speed, fog } = this.choice;
    const match = new Match(setup);
    const commanders = setup.players.map((p, i) => (p.ai ? new Commander(i, setup.seed, p.skill ?? skill) : null));
    const colourOf = (owner: number) => COLOURS[(setup.players[owner]?.colour ?? owner) % COLOURS.length]!;
    // Dev only: the match, and a way to run it ahead without waiting for frames.
    if (import.meta.env.DEV) Object.assign(window, { match, advance: (ticks: number) => { for (let i = 0; i < ticks; i++) match.step(commanders.flatMap((c) => (c ? c.think(match) : []))); } });
    const me = 0, myTeam = setup.players[0]!.team, half = match.map.half;
    const biome = biomeOf(setup.biome);
    const shades = { seed: setup.seed, low: biome.low, high: biome.high };
    const rockShades = { seed: setup.seed, low: biome.rockLow, high: biome.rockHigh };

    // ---- the ground ----------------------------------------------------------------------------------------------
    const lit = r.createMaterial({ vertexColors: true, flatShading: true });
    const glow = r.createMaterial({ vertexColors: true, unlit: true });
    const plated = r.createMaterial({ vertexColors: true, flatShading: true, map: plating(), bumpScale: 0.03, roughness: 0.75, metalness: 0.15 });
    const grimy = r.createMaterial({ vertexColors: true, map: grime(5), bumpScale: 0.01, roughness: 0.7, metalness: 0.25 });
    const placeG = (geometry: Handle, position: Vec3, material = lit) => {
      const e = this.world.create();
      this.world.add(e, Transform).position = position;
      const m = this.world.add(e, MeshRenderer);
      m.geometry = geometry; m.material = material;
      return e;
    };
    const place = (mesh: MeshData, position: Vec3, material = lit) => placeG(r.createGeometry(mesh), position, material);
    const many = (mesh: MeshData, capacity: number, material = lit) => {
      const m = this.world.add(this.world.create(), InstancedMeshRenderer);
      m.geometry = r.createGeometry(mesh); m.material = material;
      m.transforms = new Float32Array(capacity * 16);
      m.castShadow = material === lit; m.receiveShadow = false;
      return m;
    };
    const T = match.map.terrain;
    /** Where something stands: on the ground, or just above the water. */
    const up = (x: number, z: number) => T.standAt(x, z);
    /** How far above the ground an aircraft in the air is drawn; on a pad it is on the ground. */
    const alt = (u: Unit) => (flies(u.kind) && !u.landed ? ALTITUDE : 0);
    const friendly = (owner: number) => match.players[owner]!.team === myTeam;
    /** Where your side's eyes are: every unit and finished building of your team. */
    const sources = () => {
      const out: { x: number; z: number; r: number }[] = [];
      for (const u of match.units) if (friendly(u.owner)) out.push({ x: u.x, z: u.z, r: UNITS[u.kind].sight });
      for (const b of match.buildings) if (friendly(b.owner) && b.left <= 0) out.push({ x: b.x, z: b.z, r: BUILDINGS[b.kind].sight });
      return out;
    };
    const vision = new Vision(T);
    vision.open = !fog;
    vision.update(sources());
    const seen = (x: number, z: number) => vision.isVisible(x, z);
    const baseGround = groundMesh(T, setup.seed, biome);
    const groundEntity = place(vision.paint(baseGround), [0, 0, 0]);
    const hasWater = !['open', 'hills', 'ridges'].includes(match.map.kind);
    const baseWater = hasWater ? waterSheet(T) : null;
    const waterEntity = baseWater ? place(vision.paint(baseWater), [0, 0, 0], r.createMaterial({ color: biome.water, vertexColors: true, opacity: biome.opacity, roughness: 0.15, metalness: 0.1, unlit: biome.glows })) : null;
    /** Repaints the ground, water, rocks and minimap after what is seen has changed. */
    const repaint = () => {
      const g = this.world.get(groundEntity, MeshRenderer)!, old = g.geometry;
      g.geometry = r.createGeometry(vision.paint(baseGround)); r.release(old);
      if (waterEntity && baseWater) { const w = this.world.get(waterEntity, MeshRenderer)!, o = w.geometry; w.geometry = r.createGeometry(vision.paint(baseWater)); r.release(o); }
      layRocks(); layScenery();
    };
    const random = makeRandom(setup.seed);
    const shapes = [0, 1, 2].map((i) => { const m = many(rock(1, setup.seed + 300 + i, rockShades), match.map.rocks.length); m.castShadow = m.receiveShadow = true; return m; });
    const rockSpin = match.map.rocks.map(() => random() * 6);
    /** Stones show only on ground you have discovered. */
    const layRocks = () => {
      for (const m of shapes) m.count = 0;
      for (const [i, s] of match.map.rocks.entries()) { if (!vision.isExplored(s.x, s.z)) continue; const m = shapes[i % shapes.length]!; setInstance(m, m.count, [s.x, T.heightAt(s.x, s.z), s.z], quatYaw(rockSpin[i]!), [s.r, Math.min(s.r, 1.4), s.r]); m.dirty = true; }
    };
    layRocks();
    // Woods and low growth, drawn only on ground you have discovered.
    const treeShapes = treeArt(biome.id).map((m) => { const h = many(m, match.map.trees.length + 1); h.castShadow = true; return h; });
    const treeLook = match.map.trees.map(() => ({ yaw: random() * 6.28, k: 0.85 + random() * 0.55 }));
    const scrubShape = many(scrubArt(biome.id), match.map.scrub.length + 1); scrubShape.castShadow = false;
    const scrubSpin = match.map.scrub.map(() => random() * 6.28);
    function layScenery(): void {
      for (const m of treeShapes) m.count = 0;
      for (const [i, t] of match.map.trees.entries()) {
        if (!vision.isExplored(t.x, t.z)) continue;
        const m = treeShapes[i % treeShapes.length]!, look = treeLook[i]!, k = look.k * (t.r / 0.55);
        setInstance(m, m.count, [t.x, T.heightAt(t.x, t.z), t.z], quatYaw(look.yaw), [k, k, k]); m.dirty = true;
      }
      scrubShape.count = 0;
      for (const [i, s] of match.map.scrub.entries()) {
        if (!vision.isExplored(s.x, s.z)) continue;
        setInstance(scrubShape, scrubShape.count, [s.x, T.heightAt(s.x, s.z), s.z], quatYaw(scrubSpin[i]!), [s.s, s.s, s.s]); scrubShape.dirty = true;
      }
    }
    layScenery();

    // Dark clouds hang over ground you have not discovered. They drift, and thin away once your units come near.
    const puffMesh = sphere(1, 10, 7);
    puffMesh.colors = new Float32Array(puffMesh.positions.length);
    for (let i = 0; i < puffMesh.positions.length; i += 3) {
      const k = (puffMesh.positions[i + 1]! + 1) / 2;
      puffMesh.colors.set([0.006 * k, 0.005 * k, 0.012 * k], i);
    }
    const cloudRandom = makeRandom(setup.seed + 9);
    const puffList: { x: number; z: number; size: number; phase: number; fade: number }[] = [];
    for (let z = -half; z < half; z += 3.2) for (let x = -half; x < half; x += 3.2) {
      const px = x + (cloudRandom() - 0.5) * 2.4, pz = z + (cloudRandom() - 0.5) * 2.4;
      puffList.push({ x: px, z: pz, size: 2.3 + cloudRandom() * 1.7, phase: cloudRandom() * 6.28, fade: 1 - vision.uncovered(px, pz) });
    }
    const puffs = many(puffMesh, puffList.length, r.createMaterial({ vertexColors: true, unlit: true, opacity: 0.97 }));
    puffs.castShadow = false;
    const layClouds = (time: number, dt: number) => {
      let n = 0;
      for (const p of puffList) {
        const target = 1 - vision.uncovered(p.x, p.z);
        if (p.fade !== target) p.fade += Math.sign(target - p.fade) * Math.min(Math.abs(target - p.fade), dt * 0.8);
        if (p.fade <= 0.01) continue;
        const sz = p.size * p.fade;
        setInstance(puffs, n++, [p.x + Math.sin(time * 0.35 + p.phase) * 0.8, T.heightAt(p.x, p.z) + 1.5 + Math.sin(time * 0.5 + p.phase) * 0.25, p.z + Math.cos(time * 0.3 + p.phase) * 0.8], quatYaw(p.phase), [sz * 1.3, sz * 0.75, sz * 1.3]);
      }
      puffs.count = n; puffs.dirty = true;
    };
    const fields = many(crystals(setup.seed), match.ore.length * 2, glow);

    this.world.add(this.world.create(), LightSource).desc = { kind: 'hemisphere', sky: hex(0xbfd0ff), ground: hex(0x40281c), intensity: 0.6 };
    const sun = this.world.create();
    this.world.add(sun, LightSource).desc = { kind: 'directional', color: hex(0xffe6c0), intensity: 1.1, direction: [-0.75, -0.8, -0.25], castShadow: true, shadow: { size: 30, mapSize: 2048 } };
    this.world.add(sun, Transform);
    const camComponent = this.world.add(this.world.create(), CameraComponent);
    camComponent.state = { kind: 'orthographic', position: [30, 34, 30], target: [0, 0, 0], size: 24, near: 0.1, far: 220 };
    this.world.add(this.world.create(), EnvironmentComponent).env = { background: [0, 0, 0], fogColor: [0, 0, 0], fogDensity: 0, exposure: 1 };
    this.addSystem(new RenderSystem());
    const camera = this.addSystem(new CameraSystem(half - 4));
    const start = match.players[me]!.start;
    camera.look(start.x, start.z);
    if (import.meta.env.DEV) Object.assign(window, { look: (x: number, z: number) => camera.look(x, z), zoom: (s: number) => { camComponent.state.size = s; } });

    // ---- what each thing looks like -----------------------------------------------------------------------------
    const rings = new Map<string, Handle>();
    const ringFor = (colour: number, radius: number): Handle => {
      const key = `${colour}:${radius}`;
      let h = rings.get(key);
      if (!h) { h = r.createGeometry(selectionRing(colour, radius)); rings.set(key, h); }
      return h;
    };
    /** Wall pictures by faction, tier and which neighbours they join; made when first needed. */
    const wallShapes = new Map<string, Handle>();
    const wallShape = (faction: FactionId, mask: number): Handle => {
      const key = `${faction}:${mask}`;
      let h = wallShapes.get(key);
      if (!h) { h = r.createGeometry(skinned(weather(wallLink(faction, ACCENT[faction], mask), 9, 0.3))); wallShapes.set(key, h); }
      return h;
    };
    const gateLook = (faction: FactionId): Handle => {
      const key = `${faction}:gate`;
      let h = wallShapes.get(key);
      if (!h) { h = r.createGeometry(skinned(weather(gateSpan(faction, ACCENT[faction]), 9, 0.3))); wallShapes.set(key, h); }
      return h;
    };
    const buildingLook = new Map<string, { geometry: Handle; material: typeof plated }>();
    const buildingOf = (faction: FactionId, kind: BuildingKind) => {
      const key = `${faction}:${kind}`;
      let look = buildingLook.get(key);
      if (!look) {
        const accent = ACCENT[faction];
        const made = hasCrafted(faction, kind) ? craftedBuilding(faction, kind, accent) : undefined;
        if (made) look = { geometry: r.createGeometry(made), material: grimy };
        else if (kind === 'airfield') look = { geometry: r.createGeometry(skinned(weather(airfield(faction, accent), 13, 0.4))), material: plated };
        else if (kind === 'motorWorks') look = { geometry: r.createGeometry(skinned(weather(motorWorks(faction, accent), 11, 0.4))), material: plated };
        else if (kind === 'hq') {
          const hq = factionHq(faction, accent, 0);
          look = { geometry: r.createGeometry(merge([hqBody(hq, 5, 0.3), hq.glow])), material: hq.smooth ? grimy : plated };
        } else {
          if (isWall(kind)) look = { geometry: isGate(kind) ? gateLook(faction) : wallShape(faction, 0), material: plated };
          else {
            const art = ({ turret: 'gunPost', tower: 'beamTower', flak: 'missileBattery' } as Record<string, string>)[kind] ?? kind;
            const model = factionBuilding(faction, accent, art as Parameters<typeof factionBuilding>[2], 0, true);
            look = { geometry: r.createGeometry(skinned(weather(still(model), 4 + [...BUILD_KINDS, ...DEFEND_KINDS].indexOf(kind), 0.45))), material: plated };
          }
        }
        buildingLook.set(key, look);
      }
      return look;
    };
    const puppets = new Map<string, { p: Puppet; material: typeof plated }>();
    const unitOf = (faction: FactionId, kind: UnitKind) => {
      const key = `${faction}:${kind}`;
      let look = puppets.get(key);
      if (!look) {
        const accent = ACCENT[faction], slot = SLOT[kind] ?? 0;
        if (kind === 'harvester') look = { p: puppet(r, (pose) => oreHauler(accent, pose)), material: plated };
        else if (hasCrafted(faction, kind)) look = { p: puppet(r, (pose) => craftedMesh(faction, kind, accent, pose, kind !== 'gunship' && kind !== 'bomber' && kind !== 'skyhook')!), material: grimy };
        else if (VEHICLE_ART[kind]) { const g = r.createGeometry(skinned(weather(VEHICLE_ART[kind]!(faction, accent), 12 + slot, 0.35))); look = { p: { idle: [g], walk: [g], attack: [g], walkAttack: [g], death: [g] } as unknown as Puppet, material: plated }; }
        else if (kind === 'vehicle') { const g = r.createGeometry(commandTruck(accent)); look = { p: { idle: [g], walk: [g], attack: [g], walkAttack: [g], death: [g] } as unknown as Puppet, material: plated }; }
        else look = { p: puppet(r, (pose) => unitMesh(faction, slot, accent, pose, 3)), material: smoothMeshes.has(unitMesh(faction, slot, accent, undefined, 3)) ? grimy : plated };
        puppets.set(key, look);
      }
      return look;
    };

    // ---- the picture of the match -------------------------------------------------------------------------------
    if (import.meta.env.DEV) Object.assign(window, { reveal: () => { vision.revealAll(); repaint(); } });
    const ghosts: Shown[] = [];
    const shown = new Map<number, Shown>();
    if (import.meta.env.DEV) Object.assign(window, { dbg: () => [...shown.entries()].map(([id, s]) => ({ id, kind: s.kind, body: this.world.get(s.body, MeshRenderer)!.visible, pos: this.world.get(s.body, Transform)!.position })) });
    const bars: HTMLDivElement[] = [];
    /** A dark patch on the ground under each aircraft in the air. */
    const shadows = many(drum(0x14110e, 0.9, 0.9, 0.03, 0, 0, 0, 12), 96); shadows.castShadow = false;
    const flashes = new MuzzleFlashes();
    const rounds: { fx: HeldEffect; from: { x: number; z: number }; to: { x: number; z: number }; t: number }[] = [];
    const selected = new Set<number>();
    let selectedBuilding: number | null = null;
    let placing: BuildingKind | null = null;
    /** Where a fence line was started: a wall is drawn by dragging. */
    let lineFrom: { x: number; z: number } | null = null;
    const lineOk = many(selectionRing(0x7cf0a0, 0.55), 48, glow), lineBad = many(selectionRing(0xff5050, 0.55), 48, glow);
    let attackMove = false;
    const pending: PlayerOrder[] = [];
    const send = (order: Order) => pending.push({ player: me, order });
    const ghost = placeG(ringFor(0x7cf0a0, 1), [0, 0.15, 0], glow);
    this.world.get(ghost, MeshRenderer)!.visible = false;

    const spawn = (e: Unit | Building, building: boolean): Shown => {
      const faction = match.players[e.owner]!.faction;
      const look = building ? (() => { const l = buildingOf(faction, e.kind as BuildingKind); return { geometry: l.geometry, material: l.material }; })() : (() => { const l = unitOf(faction, e.kind as UnitKind); return { geometry: l.p.idle[0]!, material: l.material }; })();
      const body = placeG(look.geometry, [e.x, up(e.x, e.z), e.z], look.material);
      const radius = building ? BUILDINGS[e.kind as BuildingKind].radius + 0.4 : Math.max(0.6, UNITS[e.kind as UnitKind].radius + 0.25);
      const ring = placeG(ringFor(colourOf(e.owner), Math.round(radius * 4) / 4), [e.x, up(e.x, e.z) + 0.1, e.z], glow);
      const s: Shown = { body, ring, known: false, building, owner: e.owner, kind: e.kind, x: e.x, z: e.z, since: performance.now(), last: 0, round: 0 };
      shown.set(e.id, s);
      return s;
    };
    const setVisible = (s: Shown, body: boolean, ring: boolean) => { this.world.get(s.body, MeshRenderer)!.visible = body; this.world.get(s.ring, MeshRenderer)!.visible = ring; };
    const setRing = (s: Shown, colour: number, radius: number) => { this.world.get(s.ring, MeshRenderer)!.geometry = ringFor(colour, radius); };

    let lastLook = 0, paintedVersion = -1, lastFrame = performance.now() / 1000;
    const draw = () => {
      const now = performance.now() / 1000;
      layClouds(now, Math.min(0.1, now - lastFrame)); lastFrame = now;
      if (now - lastLook > 0.15) {
        lastLook = now;
        if (vision.update(sources())) { repaint(); paintedVersion = -1; }
      }
      // A remembered enemy building stays until you look at the spot again.
      for (let i = ghosts.length - 1; i >= 0; i--) {
        const g = ghosts[i]!;
        if (seen(g.x, g.z)) { this.world.destroy(g.body); this.world.destroy(g.ring); ghosts.splice(i, 1); }
      }
      const live = new Set<number>();
      // Which tiles hold a wall (a gate holds three), so each piece can join its neighbours.
      const wallTiles = new Set<string>();
      const tile = (o: number, x: number, z: number) => `${o}:${x.toFixed(1)}:${z.toFixed(1)}`;
      for (const b of match.buildings) {
        if (!isWall(b.kind)) continue;
        wallTiles.add(tile(b.owner, b.x, b.z));
        for (const w of b.wings ?? []) wallTiles.add(tile(b.owner, w.x, w.z));
      }
      const each = (e: Unit | Building, building: boolean) => {
        live.add(e.id);
        const s = shown.get(e.id) ?? spawn(e, building);
        const sighted = friendly(e.owner) || seen(e.x, e.z);
        if (building && sighted) s.known = true;
        const visible = sighted;
        // Wall pieces get no ring of their own: they would be a chain of circles.
        setVisible(s, sighted || (building && s.known), sighted && !(building && isWall(e.kind as BuildingKind) && selectedBuilding !== e.id));
        const body = this.world.get(s.body, Transform)!, ring = this.world.get(s.ring, Transform)!;
        const faction = match.players[e.owner]!.faction;
        if (building) {
          const b = e as Building, k = b.kind;
          const done = b.left <= 0;
          const spec = BUILDINGS[k];
          if (isWall(k) && !isGate(k)) {
            let mask = 0;
            WALL_DIRS.forEach(([dx, dz], i) => { if (wallTiles.has(tile(b.owner, b.x + dx, b.z + dz))) mask |= 1 << i; });
            const shape = `${faction}:${k}:${mask}`;
            if (s.shape !== shape) { s.shape = shape; this.world.get(s.body, MeshRenderer)!.geometry = wallShape(faction, mask); }
          }
          body.position = [b.x, up(b.x, b.z), b.z]; body.rotation = quatYaw(isGate(b.kind) ? b.facing : 0); body.teleported = true;
          // Going up: it rises out of the ground as it is built.
          body.scale = [1, done ? 1 : Math.max(0.12, 1 - b.left / Math.max(1, spec.time)), 1];
          ring.position = [b.x, up(b.x, b.z) + 0.1, b.z]; ring.teleported = true;
          const colour = selectedBuilding === b.id ? 0xffffff : colourOf(b.owner);
          if (visible) setRing(s, colour, Math.round((spec.radius + (selectedBuilding === b.id ? 0.7 : 0.4)) * 4) / 4);
          if (b.aim && visible && now - s.last > 0.6) {
            s.last = now;
            rounds.push({ fx: holdEffect(shotEffect(faction, 0, 'cannon'), 0xffffff, 1.2), from: { x: b.x, z: b.z }, to: b.aim, t: 0 });
          }
        } else {
          const u = e as Unit;
          if (Math.hypot(u.x - s.x, u.z - s.z) > 0.002) s.movedAt = now;
          if (u.firing) s.firedAt = now;
          // A unit held up by another still walks on the spot for a moment before it settles; no flicker between poses.
          const moved = s.movedAt !== undefined && now - s.movedAt < 0.4, firing = s.firedAt !== undefined && now - s.firedAt < 0.3;
          const clip: Clip = moved ? (firing ? 'walkAttack' : 'walk') : firing ? 'attack' : 'idle';
          const look = unitOf(faction, u.kind);
          wear(this.world, s.body, look.p, clip, now + u.id * 0.37);
          body.position = [u.x, up(u.x, u.z) + alt(u) + (alt(u) ? Math.sin(now * 2.2 + u.id) * 0.12 : 0), u.z]; body.rotation = quatYaw(u.facing); body.teleported = true;
          ring.position = [u.x, up(u.x, u.z) + 0.1, u.z]; ring.teleported = true;
          if (alt(u) && visible && shadows.count < 96) { const k = UNITS[u.kind].radius * 1.1; setInstance(shadows, shadows.count, [u.x + 0.4, up(u.x, u.z) + 0.06, u.z + 0.4], quatYaw(0), [k, 1, k]); }
          if (visible) setRing(s, selected.has(u.id) ? 0xffffff : colourOf(u.owner), selected.has(u.id) ? 0.95 : 0.6);
          if (u.aim && visible && now - s.last > 0.5) {
            s.last = now;
            const slot = SLOT[u.kind] ?? 0;
            rounds.push({ fx: holdEffect(shotEffect(faction, slot, u.kind === 'tank' || u.kind === 'mortar' ? 'cannon' : 'gun'), 0xffffff, 1.6), from: { x: u.x, z: u.z }, to: u.aim, t: 0 });
            if (u.kind === 'trooper' || u.kind === 'heavy') flashes.once(faction, slot, [u.x, up(u.x, u.z), u.z], u.facing);
          }
          s.x = u.x; s.z = u.z;
        }
      };
      shadows.count = 0;
      for (const u of match.units) each(u, false);
      shadows.dirty = true;
      for (const b of match.buildings) each(b, true);
      // Health bars above anything hurt or selected, while you can see it.
      {
        const box = canvas.getBoundingClientRect();
        let n = 0;
        const bar = (e: Unit | Building, building: boolean) => {
          const hurt = e.hp < e.maxHp, chosen = building ? selectedBuilding === e.id : selected.has(e.id);
          if ((!hurt && !chosen) || !(friendly(e.owner) || seen(e.x, e.z))) return;
          if (building && (BUILDINGS[(e as Building).kind] as BuildingSpec).wall && !hurt) return;
          const high = building ? Math.max(1.6, BUILDINGS[(e as Building).kind].radius * 1.4 + 0.6) : 1.4 + alt(e as Unit);
          const at = r.project([e.x, up(e.x, e.z) + high, e.z]);
          // Off the edge of the view the bar would float over the side panel, so leave it out.
          const half = (building ? 34 + BUILDINGS[(e as Building).kind].radius * 14 : 28) / 2;
          if (!at.visible || at.x - half < 0 || at.x + half > box.width || at.y < 0 || at.y > box.height) return;
          let el = bars[n];
          if (!el) {
            el = document.createElement('div');
            el.style.cssText = 'position:fixed;height:5px;border:1px solid #000;background:#1a1216;pointer-events:none;z-index:5;box-sizing:content-box';
            el.append(document.createElement('div'));
            (el.firstChild as HTMLElement).style.cssText = 'height:100%';
            document.body.append(el); bars.push(el);
          }
          const width = building ? 34 + BUILDINGS[(e as Building).kind].radius * 14 : 28, f = Math.max(0, e.hp / e.maxHp);
          Object.assign(el.style, { display: 'block', width: `${width}px`, left: `${box.left + at.x - width / 2}px`, top: `${box.top + at.y}px` });
          Object.assign((el.firstChild as HTMLElement).style, { width: `${f * 100}%`, background: f > 0.6 ? '#5fd670' : f > 0.3 ? '#e8b84a' : '#e0503c' });
          n++;
        };
        for (const u of match.units) bar(u, false);
        for (const b of match.buildings) bar(b, true);
        for (let i = n; i < bars.length; i++) bars[i]!.style.display = 'none';
      }
      for (const [id, s] of shown) {
        if (live.has(id)) continue;
        // An enemy building that fell out of your sight stays on the map as you remember it.
        if (s.building && !friendly(s.owner) && s.known && !seen(s.x, s.z)) { setVisible(s, true, false); ghosts.push(s); shown.delete(id); continue; }
        // Gone: a blast where it stood, if anyone could see.
        if (friendly(s.owner) || seen(s.x, s.z)) playEffect(s.building ? 'boom_large' : 'boom_small', [s.x, up(s.x, s.z) + 0.3, s.z], 0, s.building ? 2 : 0.9);
        this.world.destroy(s.body); this.world.destroy(s.ring); shown.delete(id); selected.delete(id);
        if (selectedBuilding === id) selectedBuilding = null;
      }
      for (let i = rounds.length - 1; i >= 0; i--) {
        const q = rounds[i]!;
        q.t += 1 / 60 / 0.25;
        if (q.t >= 1) { q.fx.end(); rounds.splice(i, 1); continue; }
        const dx = q.to.x - q.from.x, dz = q.to.z - q.from.z;
        q.fx.move([q.from.x + dx * q.t, up(q.from.x, q.from.z) + 0.9, q.from.z + dz * q.t], Math.atan2(-dz, dx));
      }
      // Ore fields shrink as they are dug out.
      fields.count = 0;
      for (const o of match.ore) if (o.amount > 0 && vision.isExplored(o.x, o.z)) setInstance(fields, fields.count, [o.x, T.heightAt(o.x, o.z), o.z], quatYaw(0), [1.4, 1.4 * (0.4 + 0.6 * Math.min(1, o.amount / 3000)), 1.4]);
      fields.dirty = true;
    };

    // ---- the side panel -----------------------------------------------------------------------------------------
    const panel = el('#panel'), buildTab = el('#tab-structures'), defendTab = el('#tab-defences'), trainTab = el('#tab-units');
    panel.hidden = false;
    for (const id of ['#tab-upgrades', '#tab-intel', '#playSurvivor', '#playSkirmish', '#hqSkin']) el(id).hidden = true;
    panel.querySelector<HTMLElement>('footer')!.hidden = true;
    // The same tab buttons as in your base, with only the sections a match uses.
    const tabs = el('#tabs'), tabButtons = [...tabs.querySelectorAll<HTMLButtonElement>('button')];
    tabs.hidden = false; tabs.style.gridTemplateColumns = 'repeat(3, 1fr)';
    const sections: Record<string, HTMLElement> = { structures: buildTab, defences: defendTab, units: trainTab };
    const showTab = (name: string) => {
      for (const b of tabButtons) b.classList.toggle('on', b.dataset.tab === name);
      for (const [key, section] of Object.entries(sections)) section.hidden = key !== name;
    };
    for (const b of tabButtons) {
      if (!sections[b.dataset.tab!]) { b.hidden = true; continue; }
      b.addEventListener('click', () => { showTab(b.dataset.tab!); b.blur(); canvas.focus(); });
    }
    showTab('structures');
    document.body.classList.add('playing');
    const status = el('#status'), deploy = el('#deploy'), alert = el('#alert'), overlay = el('#overlay'), who = el('#who');
    const tell = (text: string) => { alert.textContent = text; setTimeout(() => { if (alert.textContent === text) alert.textContent = ''; }, 2500); };
    const cards = new Map<string, HTMLButtonElement>();
    /** The picture on a build or train card: the same model the match draws, seen from the game's angle. */
    const pictureOf = (kind: string, building: boolean): MeshData | undefined => {
      const faction = match.players[me]!.faction as FactionId, accent = ACCENT[faction];
      try {
        if (building) {
          const b = kind as BuildingKind;
          if (hasCrafted(faction, b)) return craftedBuilding(faction, b, accent);
          if (b === 'airfield') return airfield(faction, accent);
          if (b === 'motorWorks') return motorWorks(faction, accent);
          if (isWall(b)) return isGate(b) ? gateSpan(faction, accent) : wallLink(faction, accent, 0b00010001);
          const art = ({ turret: 'gunPost', tower: 'beamTower', flak: 'missileBattery' } as Record<string, string>)[b] ?? b;
          return still(factionBuilding(faction, accent, art as Parameters<typeof factionBuilding>[2], 0, true));
        }
        const u = kind as UnitKind, slot = SLOT[u] ?? 0;
        if (u === 'harvester') return oreHauler(accent, { clip: 'idle', t: 0 });
        if (hasCrafted(faction, u)) return craftedMesh(faction, u, accent, { clip: 'idle', t: 0 });
        if (VEHICLE_ART[u]) return VEHICLE_ART[u]!(faction, accent);
        if (u === 'vehicle') return commandTruck(accent);
        return unitMesh(faction, slot, accent, undefined, 3);
      } catch { return undefined; }
    };
    const makeCard = (to: HTMLElement, key: string, name: string, cost: number, click: () => void, picture?: MeshData) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'card' });
      const price = Object.assign(document.createElement('small'), { textContent: String(cost) });
      const label = Object.assign(document.createElement('span'), { textContent: name });
      b.append(...(picture ? [wornCameo(weather(picture, 5, 0.4), key, 50)] : []), label, price);
      b.addEventListener('click', () => { click(); b.blur(); canvas.focus(); });
      to.append(b); cards.set(key, b);
    };
    const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
    buildTab.replaceChildren(); defendTab.replaceChildren(); trainTab.replaceChildren();
    for (const kind of [...BUILD_KINDS, ...DEFEND_KINDS]) makeCard(DEFEND_KINDS.includes(kind) ? defendTab : buildTab, kind, BUILDINGS[kind].name, BUILDINGS[kind].cost, () => {
      if (match.players[me]!.credits < BUILDINGS[kind].cost) { tell('Not enough credits.'); return; }
      if (!match.buildings.some((b) => b.owner === me)) { tell('Deploy your command vehicle first.'); return; }
      placing = kind; selected.clear(); selectedBuilding = null; tell(isWall(kind) && !isGate(kind) ? 'Drag to draw a wall line, Esc cancels.' : isGate(kind) ? 'Click a finished wall piece to put a gate in it, Esc cancels.' : `Place the ${BUILDINGS[kind].name}: click the ground, Esc cancels.`);
    }, pictureOf(kind, true));
    for (const kind of TRAIN_KINDS) makeCard(trainTab, kind, UNITS[kind].name, UNITS[kind].cost, () => {
      const from = (UNITS[kind] as { from?: BuildingKind }).from;
      const mine = match.mine(me).buildings.filter((b) => b.kind === from && b.left <= 0).sort((a, b) => a.queue.length - b.queue.length || a.id - b.id);
      if (!mine[0]) { tell(`Needs a ${from ? BUILDINGS[from].name.toLowerCase() : 'factory'}.`); return; }
      if (match.players[me]!.credits < UNITS[kind].cost) { tell('Not enough credits.'); return; }
      send({ t: 'train', kind, at: mine[0].id });
    }, pictureOf(kind, false));

    const minimap = el('#minimap') as HTMLCanvasElement, mctx = minimap.getContext('2d')!;
    const fogImage = document.createElement('canvas'); fogImage.width = T.n; fogImage.height = T.n;
    const fctx = fogImage.getContext('2d')!;
    const toMap = (x: number, z: number) => [((x + half) / (2 * half)) * minimap.width, ((z + half) / (2 * half)) * minimap.height] as const;
    // The lay of the land, painted once: water, fords, cliffs, high ground.
    const landImage = document.createElement('canvas'); landImage.width = landImage.height = T.n;
    {
      const lctx = landImage.getContext('2d')!, img = lctx.createImageData(T.n, T.n);
      for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) {
        const c = j * T.n + i, h = T.heightAt(i - half + 0.5, j - half + 0.5);
        const lift = Math.max(0, Math.min(1, (h + 0.2) / 4));
        const rgb = T.wet[c] === 1 ? [30, 78, 104] : T.wet[c] === 2 ? [90, 150, 150] : T.solid[c] ? [96, 82, 74] : [48 + lift * 60, 36 + lift * 46, 26 + lift * 32];
        img.data.set([...rgb, 255], c * 4);
      }
      // Woods show as dark green.
      for (const t of match.map.trees) { const c = Math.floor(t.z + half) * T.n + Math.floor(t.x + half); img.data.set([30, 62, 34, 255], c * 4); }
      lctx.putImageData(img, 0, 0);
    }
    let fogShown = -1;
    // The map is drawn turned a quarter of a turn, as a diamond, the way the camera sees it: up on the minimap is up on the screen.
    const W = minimap.width;
    const flat = (mx: number, my: number) => [0.5 * mx - 0.5 * my + W / 2, 0.5 * mx + 0.5 * my] as const;
    const paintMinimap = () => {
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.clearRect(0, 0, W, minimap.height);
      mctx.setTransform(0.5, 0.5, -0.5, 0.5, W / 2, 0);
      mctx.drawImage(landImage, 0, 0, minimap.width, minimap.height);
      mctx.fillStyle = '#e8c860';
      for (const o of match.ore) if (o.amount > 0) { const [x, y] = toMap(o.x, o.z); mctx.fillRect(x - 1, y - 1, 3, 3); }
      for (const g of ghosts) { const [x, y] = toMap(g.x, g.z); mctx.fillStyle = `#${colourOf(g.owner).toString(16).padStart(6, '0')}`; mctx.globalAlpha = 0.6; mctx.fillRect(x - 3, y - 3, 6, 6); mctx.globalAlpha = 1; }
      for (const b of match.buildings) {
        if (!friendly(b.owner) && !seen(b.x, b.z)) continue;
        const [x, y] = toMap(b.x, b.z); mctx.fillStyle = `#${colourOf(b.owner).toString(16).padStart(6, '0')}`; mctx.fillRect(x - 3, y - 3, 6, 6);
      }
      for (const u of match.units) {
        if (!friendly(u.owner) && !seen(u.x, u.z)) continue;
        const [x, y] = toMap(u.x, u.z); mctx.fillStyle = `#${colourOf(u.owner).toString(16).padStart(6, '0')}`; mctx.fillRect(x - 1, y - 1, 2, 2);
      }
      if (fogShown !== vision.version) {
        fogShown = vision.version;
        const img = fctx.createImageData(T.n, T.n);
        for (let i = 0; i < vision.explored.length; i++) img.data[i * 4 + 3] = !vision.explored[i] ? 255 : vision.visible[i] ? 0 : 120;
        fctx.putImageData(img, 0, 0);
      }
      mctx.drawImage(fogImage, 0, 0, minimap.width, minimap.height);
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      const [cx, cy] = flat(...toMap(camera.centre.x, camera.centre.z));
      mctx.strokeStyle = '#fff'; mctx.strokeRect(cx - 14, cy - 10, 28, 20);
    };
    const jump = (e: MouseEvent) => {
      const b = minimap.getBoundingClientRect();
      const px = ((e.clientX - b.left) / b.width) * W - W / 2, py = ((e.clientY - b.top) / b.height) * minimap.height;
      // Undo the quarter turn: back to the square the map was drawn on.
      const mx = py + px, my = py - px;
      camera.look((mx / W) * 2 * half - half, (my / minimap.height) * 2 * half - half);
    };
    minimap.addEventListener('mousedown', (e) => { jump(e); const move = (ev: MouseEvent) => jump(ev); const up = () => { removeEventListener('mousemove', move); removeEventListener('mouseup', up); }; addEventListener('mousemove', move); addEventListener('mouseup', up); });

    const orders = el('#orders');
    orders.hidden = false;
    orders.replaceChildren(...([['Stop', () => send({ t: 'stop', units: [...selected] })], ['Unload', () => { for (const id of selected) if (match.unit(id)?.cargo?.length) send({ t: 'unload', transport: id }); }], ['Rearm', () => { const ids = [...selected].filter((id) => ammoOf(match.unit(id)?.kind ?? 'vehicle')); if (ids.length) send({ t: 'rearm', units: ids }); }], ['Lock gate', () => { if (selectedBuilding !== null) send({ t: 'lock', building: selectedBuilding }); }], ['Sell', () => { if (selectedBuilding !== null) send({ t: 'sell', building: selectedBuilding }); }]] as [string, () => void][]).map(([text, run]) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
      b.addEventListener('click', () => { run(); b.blur(); canvas.focus(); });
      return b;
    }));
    deploy.addEventListener('click', () => { const v = match.mine(me).units.find((u) => u.kind === 'vehicle'); if (v) send({ t: 'deploy', unit: v.id }); canvas.focus(); });

    // ---- input ---------------------------------------------------------------------------------------------------
    const groundAt = (x: number, y: number) => {
      const { origin, direction } = r.screenRay(x, y);
      // Meet the ground where it really is: aim at the flat plane, then again at the height found there.
      let h = 0, g = { x: 0, z: 0 };
      for (let i = 0; i < 4; i++) {
        const k = (h - origin[1]) / direction[1];
        g = { x: origin[0] + direction[0] * k, z: origin[2] + direction[2] * k };
        h = up(g.x, g.z);
      }
      return g;
    };
    /** The thing under the pointer: a unit by its picture on screen, else a building by the ground it covers. */
    const pick = (x: number, y: number): { id: number; owner: number; building: boolean } | null => {
      let best: { id: number; owner: number; building: boolean } | null = null, bd = 20;
      for (const u of match.units) {
        if (!friendly(u.owner) && !seen(u.x, u.z)) continue;
        const at = r.project([u.x, up(u.x, u.z) + 0.6 + alt(u), u.z]), d = Math.hypot(at.x - x, at.y - y);
        if (d < bd) { bd = d; best = { id: u.id, owner: u.owner, building: false }; }
      }
      if (best) return best;
      const g = groundAt(x, y);
      for (const b of match.buildings) {
        if (!friendly(b.owner) && !seen(b.x, b.z)) continue;
        if (Math.hypot(b.x - g.x, b.z - g.z) <= BUILDINGS[b.kind].radius + 0.4) return { id: b.id, owner: b.owner, building: true };
      }
      return null;
    };
    let from: { x: number; y: number } | null = null, rightDrag = 0;
    const boxEl = el('#dragBox');
    const mine = () => match.units.filter((u) => u.owner === me);

    const inputs = () => {
      const p = input.pointer;
      if (input.wasPressed('Escape')) {
        const idle = !placing && !lineFrom && !attackMove && selected.size === 0 && selectedBuilding === null;
        placing = null; lineFrom = null; attackMove = false; selected.clear(); selectedBuilding = null;
        if (idle) toggleMenu();
      }
      if (input.wasPressed('KeyQ')) { attackMove = true; tell('Attack-move: click where to go.'); }
      if (input.wasPressed('KeyX')) send({ t: 'stop', units: [...selected] });
      if (input.wasPressed('KeyE')) { const v = match.mine(me).units.find((u) => u.kind === 'vehicle'); if (v) send({ t: 'deploy', unit: v.id }); }
      if (input.wasPressed('Delete') && selectedBuilding !== null) send({ t: 'sell', building: selectedBuilding });
      const wheel = input.wheelDelta;
      if (wheel) { const s = camComponent.state; s.size = Math.max(14, Math.min(48, (s.size ?? 24) + wheel * 3)); }
      const gm = this.world.get(ghost, MeshRenderer)!;
      gm.visible = !!placing;
      lineOk.count = lineBad.count = 0; lineOk.dirty = lineBad.dirty = true;
      if (placing) {
        const g = groundAt(p.x, p.y);
        const px = Math.round(g.x * 2) / 2, pz = Math.round(g.z * 2) / 2;
        if (isWall(placing) && !isGate(placing)) {
          const kind = placing;
          // Press where the wall starts, drag to where it ends, let go.
          if (input.wasPressed('Mouse0') && p.x < canvas.clientWidth) lineFrom = { x: g.x, z: g.z };
          const pieces = wallLine(lineFrom ?? { x: g.x, z: g.z }, { x: g.x, z: g.z });
          for (const piece of pieces) { const bad = match.refusal(me, kind, piece.x, piece.z); const set = bad ? lineBad : lineOk; setInstance(set, set.count, [piece.x, up(piece.x, piece.z) + 0.12, piece.z]); }
          gm.visible = false;
          if (lineFrom && input.wasReleased('Mouse0')) {
            let sent = 0;
            for (const piece of pieces) if (!match.refusal(me, kind, piece.x, piece.z)) { send({ t: 'build', kind, x: piece.x, z: piece.z }); sent++; }
            if (!sent) tell(match.refusal(me, kind, pieces[0]!.x, pieces[0]!.z) ?? 'No room for a wall there.'); else tell(`${sent} wall pieces ordered.`);
            lineFrom = null;
            if (!input.isDown('ShiftLeft')) placing = null;
          }
          from = null; boxEl.hidden = true;
          return;
        }
        const [sx, sz] = isWall(placing) ? snapWall(g.x, g.z) : [px, pz];
        const bad = match.refusal(me, placing, sx, sz);
        gm.geometry = ringFor(bad ? 0xff5050 : 0x7cf0a0, Math.round((BUILDINGS[placing].radius + 0.3) * 4) / 4);
        const t = this.world.get(ghost, Transform)!; t.position = [sx, up(sx, sz) + 0.2, sz]; t.teleported = true;
        if (input.wasPressed('Mouse0') && p.x < canvas.clientWidth) {
          if (bad) { tell(bad); if (import.meta.env.DEV) console.log('refused', bad, px, pz, match.buildings.find((b) => b.owner === me)); } else { send({ t: 'build', kind: placing, x: sx, z: sz }); if (!input.isDown('ShiftLeft')) placing = null; }
        }
        from = null; boxEl.hidden = true;
        return;
      }
      if (input.wasPressed('Mouse0')) from = { x: p.x, y: p.y };
      if (from) {
        const left = Math.min(from.x, p.x), top = Math.min(from.y, p.y), w = Math.abs(p.x - from.x), h = Math.abs(p.y - from.y);
        const dragged = w + h > 8, offset = canvas.getBoundingClientRect();
        boxEl.hidden = !dragged;
        Object.assign(boxEl.style, { left: `${left + offset.left}px`, top: `${top + offset.top}px`, width: `${w}px`, height: `${h}px` });
        if (input.wasReleased('Mouse0')) {
          if (attackMove && !dragged) {
            const g = groundAt(p.x, p.y);
            send({ t: 'move', units: [...selected], x: g.x, z: g.z, attack: true }); attackMove = false;
          } else {
            selected.clear(); selectedBuilding = null;
            if (dragged) for (const u of mine()) { const at = r.project([u.x, up(u.x, u.z) + 0.6 + alt(u), u.z]); if (at.x >= left && at.x <= left + w && at.y >= top && at.y <= top + h) selected.add(u.id); }
            else { const hit = pick(p.x, p.y); if (hit && friendly(hit.owner)) { if (hit.building) { if (hit.owner === me) selectedBuilding = hit.id; } else if (hit.owner === me) selected.add(hit.id); } }
          }
          from = null; boxEl.hidden = true;
        }
      }
      if (input.wasPressed('Mouse2')) rightDrag = 0;
      if (input.isDown('Mouse2')) rightDrag += Math.hypot(input.mouse.dx, input.mouse.dy);
      if (input.wasReleased('Mouse2') && rightDrag < 6 && selected.size) {
        const hit = pick(p.x, p.y), ids = [...selected].filter((id) => match.unit(id)?.kind !== 'harvester');
        const foot = ids.filter((id) => (UNITS[match.unit(id)?.kind ?? 'vehicle'] as { foot?: boolean }).foot);
        if (hit && !hit.building && hit.owner === me && ['mule', 'skyhook'].includes(match.unit(hit.id)?.kind ?? '') && foot.length) { send({ t: 'load', units: foot, transport: hit.id }); tell(`${foot.length} boarding.`); }
        else if (hit && !friendly(hit.owner)) send({ t: 'attack', units: ids, target: hit.id });
        else { const g = groundAt(p.x, p.y); send({ t: 'move', units: ids, x: g.x, z: g.z, attack: attackMove }); }
        attackMove = false;
      }
    };

    // ---- the loop ------------------------------------------------------------------------------------------------
    let acc = 0, ended = false, frame = 0, spoke = 0;
    const finish = () => {
      if (ended) return;
      ended = true;
      const won = match.winner === myTeam;
      const heading = document.createElement('h2');
      heading.textContent = won ? 'Victory' : 'Defeat';
      const lines = [`${clock(match.seconds)} · ${match.players.map((p) => `${p.name}: ${p.alive ? 'standing' : 'out'}, kills ${p.kills}`).join(' · ')}`];
      const back = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Back to base' });
      back.addEventListener('click', () => location.reload());
      overlay.replaceChildren(heading, ...lines.map((t) => Object.assign(document.createElement('p'), { textContent: t })), back);
      overlay.hidden = false;
    };
    let paused = false;
    /** The match menu: pauses the game, and lets you carry on or go back to the base. */
    const toggleMenu = () => {
      if (match.over) return;
      if (!overlay.hidden) { overlay.hidden = true; paused = false; return; }
      paused = true;
      const resume = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Resume' });
      resume.addEventListener('click', () => { overlay.hidden = true; paused = false; canvas.focus(); });
      const leave = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Leave match: back to base' });
      leave.addEventListener('click', () => location.reload());
      overlay.replaceChildren(Object.assign(document.createElement('h2'), { textContent: 'Paused' }), resume, leave);
      overlay.hidden = false;
    };
    const menuButton = Object.assign(document.createElement('button'), { type: 'button', className: 'gameMenu', textContent: 'Menu (Esc)' });
    menuButton.addEventListener('click', () => { toggleMenu(); menuButton.blur(); });
    document.body.append(menuButton);
    this.addSystem({
      name: 'skirmish',
      fixedUpdate: (dt) => {
        if (paused || match.over) return;
        acc += dt * speed;
        while (acc >= TICK) {
          acc -= TICK;
          const orders = [...pending.splice(0), ...commanders.flatMap((c) => (c ? c.think(match) : []))];
          match.step(orders);
        }
      },
      update: () => {
        inputs();
        if (input.wasPressed('KeyP')) { paused = !paused; tell(paused ? 'Paused (P).' : ''); }
        draw();
        const m = match.players[me]!;
        const power = match.power(me);
        el('#credits').textContent = String(Math.floor(m.credits));
        const fill = el('#powerFill');
        fill.style.width = `${Math.min(100, (power.supply ? (power.supply - power.demand) / power.supply : 0) * 100 + 0.01)}%`;
        el('#power').classList.toggle('short', power.demand > power.supply);
        el('#powerText').textContent = `${power.supply - power.demand} / ${power.supply}`;
        who.textContent = `${this.profile.name} · ${clock(match.seconds)}`;
        for (const [key, b] of cards) {
          const cost = key in BUILDINGS ? BUILDINGS[key as BuildingKind].cost : UNITS[key as UnitKind].cost;
          b.disabled = m.credits < cost;
        }
        const vehicle = match.mine(me).units.find((u) => u.kind === 'vehicle');
        deploy.hidden = !vehicle;
        const queue = selectedBuilding !== null ? match.building(selectedBuilding)?.queue.length : 0;
        status.textContent = vehicle ? 'Drive the vehicle (select it, right-click), then Deploy (E).' : selectedBuilding !== null ? `${BUILDINGS[match.building(selectedBuilding)?.kind ?? 'hq'].name}${match.building(selectedBuilding)?.locked ? ' (locked)' : ''}${queue ? ` · ${queue} in production` : ''} · Delete sells` : `${selected.size} selected${[...selected].map((id) => match.unit(id)).filter((x) => x && ammoOf(x.kind)).map((x) => ` · ${UNITS[x!.kind].name} ammo ${Math.round(((x!.ammo ?? 0) / ammoOf(x!.kind)) * 100)}%${x!.landed ? ' (on pad)' : x!.returning ? ' (returning)' : ''}`).join('')}${[...selected].map((id) => match.unit(id)).filter((x) => x?.cargo).map((x) => ` · ${x!.cargo!.length}/${(UNITS[x!.kind] as { cargo?: number }).cargo} aboard`).join('')} · Q attack-move · X stop · P pause`;
        if (vehicle && frame === 0) selected.add(vehicle.id);
        if (match.units.some((u) => friendly(u.owner) && u.firing) && performance.now() - spoke > 350) { spoke = performance.now(); sfx('shot'); }
        if (frame++ % 6 === 0) paintMinimap();
        if (match.over || !m.alive) finish();
      },
    });
  }
}
