import { MeshRenderer, Transform, quatYaw, wrapAngle } from '@engine/index';
import type { Entity, Scene, System } from '@engine/index';
import type { Ground, Point } from './ground';
import { announce } from './announce';

const SPEED = 5;
const TURN = 5;
export const VEHICLE_RADIUS = 1.2;
export const HQ_RADIUS = 2.6;

export interface CommandParts { vehicle: Entity; ring: Entity; marker: Entity; headquarters: Entity }

/** The command vehicle: select it, send it somewhere, deploy it into the headquarters. */
export class CommandSystem implements System {
  readonly name = 'command';
  private scene!: Scene;
  private path: Point[] = [];
  private yaw = 0;
  private selected = false;
  private deployed = false;
  private message = '';
  private rightDrag = 0;
  private readonly button = document.querySelector<HTMLButtonElement>('#deploy')!;
  private readonly status = document.querySelector<HTMLElement>('#status')!;
  private readonly onButton = () => this.deploy();

  constructor(private readonly ground: Ground, private readonly parts: CommandParts, private readonly onDeploy: (x: number, z: number, restored: boolean) => void) {}

  init(scene: Scene): void {
    this.scene = scene;
    this.button.addEventListener('click', this.onButton);
    this.show();
  }

  /** A saved base: the vehicle has already become the headquarters. */
  restore(x: number, z: number): void {
    const v = this.transform(this.parts.vehicle);
    v.position = [x, 0, z]; v.teleported = true;
    this.deploy(true);
  }

  dispose(): void { this.button.removeEventListener('click', this.onButton); }

  update(): void {
    const input = this.scene.engine.input;
    if (input.wasPressed('Mouse0')) {
      const hit = this.isOverVehicle(input.pointer.x, input.pointer.y);
      if (hit && this.selected) this.deploy();
      else { this.selected = hit && !this.deployed; this.message = ''; this.show(); }
    }
    // A right click orders a move; a right drag only pans the camera.
    if (input.wasPressed('Mouse2')) this.rightDrag = 0;
    if (input.isDown('Mouse2')) this.rightDrag += Math.hypot(input.mouse.dx, input.mouse.dy);
    if (input.wasReleased('Mouse2') && this.rightDrag < 6 && this.selected) this.drive(input.pointer.x, input.pointer.y);
    if (input.wasPressed('KeyE') && this.selected) this.deploy();
  }

  fixedUpdate(dt: number): void {
    const goal = this.path[0];
    if (!goal || this.deployed) return;
    const t = this.transform(this.parts.vehicle);
    const dx = goal.x - t.position[0], dz = goal.z - t.position[2];
    const distance = Math.hypot(dx, dz);
    // The vehicle's front is +x. It turns on the spot before driving off.
    const turn = wrapAngle(Math.atan2(-dz, dx) - this.yaw);
    this.yaw += Math.sign(turn) * Math.min(Math.abs(turn), TURN * dt);
    t.rotation = quatYaw(this.yaw);
    if (Math.abs(turn) > 0.3) return;
    const step = Math.min(distance, SPEED * dt);
    if (distance > 0) { t.position[0] += (dx / distance) * step; t.position[2] += (dz / distance) * step; }
    if (distance - step < 0.01) { this.path.shift(); if (!this.path.length) this.show(); }
    this.follow();
  }

  private transform(e: Entity) { return this.scene.world.get(e, Transform)!; }

  private isOverVehicle(x: number, y: number): boolean {
    if (this.deployed) return false;
    const p = this.transform(this.parts.vehicle).position;
    const r = this.scene.engine.renderer;
    const at = r.project([p[0], 0.6, p[2]]), edge = r.project([p[0], 0.6 + VEHICLE_RADIUS, p[2]]);
    return Math.hypot(x - at.x, y - at.y) <= Math.abs(at.y - edge.y) * 1.3;
  }

  private drive(x: number, y: number): void {
    const { origin, direction } = this.scene.engine.renderer.screenRay(x, y);
    const k = -origin[1] / direction[1];
    const to = { x: origin[0] + direction[0] * k, z: origin[2] + direction[2] * k };
    const p = this.transform(this.parts.vehicle).position;
    const path = this.ground.findPath({ x: p[0], z: p[2] }, to, VEHICLE_RADIUS);
    this.message = path.length ? '' : "Can't drive there.";
    if (path.length) {
      this.path = path;
      const end = path[path.length - 1]!;
      const m = this.transform(this.parts.marker);
      m.position = [end.x, 0.1, end.z]; m.teleported = true;
    }
    this.show();
  }

  private deploy(restored = false): void {
    if (this.deployed) return;
    const v = this.transform(this.parts.vehicle);
    const [x, , z] = v.position;
    if (!this.ground.isFree(x, z, HQ_RADIUS)) { this.message = 'Not enough room to deploy here.'; this.show(); return; }
    this.deployed = true; this.selected = false; this.path = []; this.message = '';
    const hq = this.transform(this.parts.headquarters);
    hq.position = [x, 0, z]; hq.teleported = true;
    this.ground.obstacles.push({ x, z, r: HQ_RADIUS });
    this.onDeploy(x, z, restored);
    if (!restored) void announce('hq-deployed');
    this.show();
  }

  private follow(): void {
    const p = this.transform(this.parts.vehicle).position;
    const ring = this.transform(this.parts.ring);
    ring.position = [p[0], 0.1, p[2]];
  }

  /** Brings what is on screen in step with the state. */
  private show(): void {
    const world = this.scene.world;
    const visible = (e: Entity, on: boolean) => { world.get(e, MeshRenderer)!.visible = on; };
    visible(this.parts.vehicle, !this.deployed);
    visible(this.parts.headquarters, this.deployed);
    visible(this.parts.ring, this.selected);
    visible(this.parts.marker, this.selected && this.path.length > 0);
    this.follow();
    this.button.hidden = this.deployed || !this.selected;
    this.status.textContent = this.message || (this.deployed ? 'Headquarters deployed.'
      : this.selected ? 'Right-click to drive. E, the button or another click deploys.'
        : 'Click the command vehicle to select it.');
  }
}
