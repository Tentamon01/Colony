import { Engine } from '@engine/index';
import { ColonyScene } from './colonyScene';
import { PixelRenderer } from './pixelRenderer';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const engine = new Engine({ canvas, renderer: new PixelRenderer() });
engine.start();
void engine.scenes.goto(new ColonyScene());
canvas.focus();
if (import.meta.env.DEV) Object.assign(window, { engine });
