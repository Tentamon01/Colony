import { MeshRenderer, Transform } from '@engine/index';
import type { Entity, Scene, System } from '@engine/index';
import type { Fog } from './fog';
import type { Ground, Point } from './ground';

/** The map in the panel. Holding the left button moves the camera with the pointer until it is let go. It goes dark when power runs short. */
export class MinimapSystem implements System {
  readonly name = 'minimap';
  private scene!: Scene;
  private readonly canvas = document.querySelector<HTMLCanvasElement>('#minimap')!;
  private readonly onPress: (e: PointerEvent) => void;
  private readonly onMove: (e: PointerEvent) => void;

  constructor(
    private readonly ground: Ground, private readonly ore: Point[], private readonly vehicle: Entity,
    private readonly view: () => Point, look: (x: number, z: number) => void, private readonly dark: () => boolean, private readonly fog: Fog,
  ) {
    const follow = (e: PointerEvent) => {
      const r = this.canvas.getBoundingClientRect();
      // The drawing is square and centred in its box.
      const side = Math.min(r.width, r.height);
      const at = (v: number, box: number) => ((v - (box - side) / 2) / side - 0.5) * ground.half * 2;
      look(at(e.clientX - r.left, r.width), at(e.clientY - r.top, r.height));
    };
    // The canvas keeps the pointer while the button is down, so dragging off the edge still steers.
    this.onPress = (e) => {
      if (e.button !== 0) return;
      this.canvas.setPointerCapture(e.pointerId);
      follow(e);
    };
    this.onMove = (e) => { if (this.canvas.hasPointerCapture(e.pointerId) && e.buttons & 1) follow(e); };
  }

  init(scene: Scene): void {
    this.scene = scene;
    this.canvas.addEventListener('pointerdown', this.onPress);
    this.canvas.addEventListener('pointermove', this.onMove);
  }
  dispose(): void {
    this.canvas.removeEventListener('pointerdown', this.onPress);
    this.canvas.removeEventListener('pointermove', this.onMove);
  }

  update(): void {
    const g = this.canvas.getContext('2d')!;
    const size = this.canvas.width, scale = size / (this.ground.half * 2);
    g.fillStyle = '#10141b';
    g.fillRect(0, 0, size, size);
    if (this.dark()) {
      g.fillStyle = '#a8402f'; g.font = '16px monospace'; g.textAlign = 'center';
      g.fillText('LOW POWER', size / 2, size / 2);
      return;
    }
    const dot = (x: number, z: number, r: number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc((x + this.ground.half) * scale, (z + this.ground.half) * scale, Math.max(2, r * scale), 0, Math.PI * 2);
      g.fill();
    };
    for (const o of this.ground.obstacles) dot(o.x, o.z, o.r, '#59606d');
    for (const o of this.ore) dot(o.x, o.z, 1.4, '#56d6c9');
    if (this.scene.world.get(this.vehicle, MeshRenderer)!.visible) {
      const p = this.scene.world.get(this.vehicle, Transform)!.position;
      dot(p[0], p[2], 1, '#e09a2c');
    }
    // Undiscovered ground is black here too.
    g.fillStyle = '#000';
    const cell = this.fog.cell * scale;
    this.fog.seen.forEach((seen, i) => { if (!seen) g.fillRect((i % this.fog.size) * cell, Math.floor(i / this.fog.size) * cell, cell + 0.5, cell + 0.5); });
    const v = this.view();
    g.strokeStyle = '#e8e4d8';
    g.strokeRect((v.x + this.ground.half - 8) * scale, (v.z + this.ground.half - 8) * scale, 16 * scale, 16 * scale);
  }
}
