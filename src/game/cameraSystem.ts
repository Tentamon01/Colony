import { CameraComponent } from '@engine/index';
import type { Scene, System, Vec3 } from '@engine/index';

/** From the point looked at to the camera. It never changes, so the view never rotates. */
const OFFSET: Vec3 = [30, 34, 30];
const SPEED = 14;

/** A fixed angled camera that scrolls on WASD / arrows and right drag. */
export class CameraSystem implements System {
  readonly name = 'camera';
  private scene!: Scene;
  private readonly goal = { x: 0, z: 0 };
  private readonly at = { x: 0, z: 0 };

  constructor(private readonly limit: number) {}

  init(scene: Scene): void {
    this.scene = scene;
    const input = scene.engine.input;
    input.bind('left', ['KeyA', 'ArrowLeft']); input.bind('right', ['KeyD', 'ArrowRight']);
    input.bind('up', ['KeyW', 'ArrowUp']); input.bind('down', ['KeyS', 'ArrowDown']);
    this.apply();
  }

  /** The point on the ground the camera looks at. */
  get centre(): { x: number; z: number } { return this.at; }
  look(x: number, z: number): void { this.goal.x = this.clamp(x); this.goal.z = this.clamp(z); }

  update(dt: number): void {
    const input = this.scene.engine.input;
    const x = input.axis('left', 'right'), y = input.axis('down', 'up');
    const step = (SPEED * dt) / (Math.hypot(x, y) || 1);
    // Screen right is (1, 0, -1) on the ground and screen up is (-1, 0, -1).
    this.goal.x = this.clamp(this.goal.x + (x - y) * Math.SQRT1_2 * step);
    this.goal.z = this.clamp(this.goal.z + (-x - y) * Math.SQRT1_2 * step);
    // Right drag: the ground stays under the pointer.
    if (input.isDown('Mouse2') && input.mouse.moved) {
      const renderer = this.scene.engine.renderer;
      const ground = (px: number, py: number) => {
        const { origin, direction } = renderer.screenRay(px, py);
        const k = -origin[1] / direction[1];
        return { x: origin[0] + direction[0] * k, z: origin[2] + direction[2] * k };
      };
      const now = ground(input.pointer.x, input.pointer.y);
      const before = ground(input.pointer.x - input.mouse.dx, input.pointer.y - input.mouse.dy);
      this.goal.x = this.clamp(this.goal.x + before.x - now.x);
      this.goal.z = this.clamp(this.goal.z + before.z - now.z);
    }
    // No easing: the view goes exactly where it is moved, at once.
    this.at.x = this.goal.x;
    this.at.z = this.goal.z;
    this.apply();
  }

  private clamp(v: number): number { return Math.max(-this.limit, Math.min(this.limit, v)); }

  private apply(): void {
    const camera = this.scene.world.first(CameraComponent);
    if (!camera) return;
    const state = camera[1].state;
    state.target = [this.at.x, 0, this.at.z];
    state.position = [this.at.x + OFFSET[0], OFFSET[1], this.at.z + OFFSET[2]];
  }
}
