import { ThreeRenderer } from '@engine/render/three/threeRenderer';

/** CSS pixels to one pixel of the picture. */
const PIXEL_SIZE = 3;

/** Draws at low resolution; the page scales the canvas up with hard edges. */
export class PixelRenderer extends ThreeRenderer {
  override resize(width: number, height: number, _pixelRatio: number): void {
    super.resize(width, height, 1 / PIXEL_SIZE);
  }
}
