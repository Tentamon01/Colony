import { ThreeRenderer } from '@engine/render/three/threeRenderer';
import { drawEffects, startEffects } from './effects';

/** CSS pixels to one pixel of the picture. */
const PIXEL_SIZE = 2;

/** Draws at low resolution; the page scales the canvas up with hard edges. Effects are drawn over each frame. */
export class PixelRenderer extends ThreeRenderer {
  /** Resolves once the effects are ready (or have failed to start, in which case the game plays without them). */
  effectsReady: Promise<void> = Promise.resolve();

  override init(canvas: HTMLCanvasElement | null): void {
    super.init(canvas);
    this.effectsReady = startEffects(this.renderer.getContext());
  }

  override resize(width: number, height: number, _pixelRatio: number): void {
    super.resize(width, height, 1 / PIXEL_SIZE);
  }

  override render(): void {
    super.render();
    drawEffects(this.renderer, this.camera);
  }
}
