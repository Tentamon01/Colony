/**
 * Special effects made in Effekseer (tools/effects builds them into public/effects): muzzle flashes, auras, and later
 * sparks and smoke. The runtime is a script and a WebAssembly file in public/effekseer, loaded once; it draws into
 * the same WebGL context straight after the scene, with the scene's camera.
 *
 * Most effects are fire-and-forget: playEffect() one at a place and facing, and it runs out by itself. Looping ones
 * (auras) are held: holdEffect() gives a handle to move each frame and to end when its unit goes.
 */
import type * as THREE from 'three';
import type { Vec3 } from '@engine/index';

/** Every effect there is, by file name in public/effects. */
const NAMES = ['muzzle_cinder', 'muzzle_bastion', 'muzzle_rotary', 'muzzle_breach', 'muzzle_cannon', 'muzzle_arc', 'muzzle_flame', 'muzzle_slagcannon', 'muzzle_pulse', 'muzzle_lance', 'muzzle_toll', 'aura_choir', 'shot_amber_0', 'shot_amber_1', 'shot_amber_2', 'shot_amber_3', 'shot_amber_4', 'shot_amber_5', 'shot_teal_0', 'shot_teal_1', 'shot_teal_2', 'shot_teal_3', 'shot_teal_4', 'shot_teal_5', 'shot_violet_0', 'shot_violet_1', 'shot_violet_2', 'shot_violet_3', 'shot_violet_4', 'shot_violet_5', 'wpn_cannon', 'wpn_missiles', 'wpn_lightning', 'wpn_beam', 'wpn_aura', 'wpn_bomb', 'wpn_drone', 'wpn_rockets', 'boom_small', 'boom_large', 'build_dust', 'weld_sparks'] as const;
export type EffectName = (typeof NAMES)[number];

let context: effekseer.EffekseerContext | undefined;
const effects = new Map<string, effekseer.EffekseerEffect>();
let last = 0;

function script(src: string): Promise<void> {
  return new Promise((done, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => done(); s.onerror = () => fail(new Error('could not load ' + src));
    document.head.appendChild(s);
  });
}

/** Starts the runtime on the renderer's WebGL context and loads every effect. Without it, play() does nothing. */
export async function startEffects(gl: WebGLRenderingContext | WebGL2RenderingContext): Promise<void> {
  try {
    await script('/effekseer/effekseer.min.js');
    await new Promise<void>((done, fail) => effekseer.initRuntime('/effekseer/effekseer.wasm', done, () => fail(new Error('effect runtime failed'))));
    const c = effekseer.createContext();
    c.init(gl);
    c.setRestorationOfStatesFlag(false);  // Faster; the renderer resets three's state after drawing them.
    await Promise.all(NAMES.map((name) => new Promise<void>((done) => {
      const fx = c.loadEffect(`/effects/${name}.efk`, 1, () => { effects.set(name, fx); done(); }, (why, url) => { console.warn('effect', name, why, url); done(); });
    })));
    context = c;
  } catch (e) {
    console.warn('effects off:', e);
  }
}

/**
 * What a shot is drawn as: the cannon and the missiles each have their own; any other round is the unit's own
 * (shot_<faction>_<slot>), or its faction's first if that unit has none yet.
 */
export function shotEffect(faction: string, slot: number, weapon: string): EffectName {
  if (weapon === 'cannon') return 'wpn_cannon';
  if (weapon === 'missiles') return 'wpn_missiles';
  const own = `shot_${faction}_${slot}`;
  return ((NAMES as readonly string[]).includes(own) ? own : `shot_${faction}_0`) as EffectName;
}

/** Plays an effect at `at`, its +x turned to `yaw` (the way a unit faces: the same turn as its model). */
export function playEffect(name: EffectName, at: Vec3, yaw = 0, scale = 1): void {
  const fx = context && effects.get(name);
  if (!context || !fx) return;
  const h = context.play(fx, at[0], at[1], at[2]);
  h.setRotation(0, yaw, 0);
  if (scale !== 1) h.setScale(scale, scale, scale);
}

/** Plays a span (a bolt or a beam, drawn one unit long along +x) from one place to another, stretched to fit. */
export function playSpan(name: EffectName, from: Vec3, to: Vec3): void {
  const fx = context && effects.get(name);
  if (!context || !fx) return;
  const dx = to[0] - from[0], dz = to[2] - from[2];
  const h = context.play(fx, from[0], from[1], from[2]);
  h.setRotation(0, Math.atan2(-dz, dx), 0);
  h.setScale(Math.hypot(dx, dz) || 0.1, 1, 1);
}

/** A looping effect that stays with something: move it each frame, end it when that thing goes. */
export interface HeldEffect { move(at: Vec3, yaw?: number): void; end(): void }

/**
 * Starts a looping effect, tinted `color` (0xrrggbb, multiplied over the effect's own pale colours). If the effects
 * are not ready yet it keeps trying on each move, so units made before they load still get theirs.
 */
export function holdEffect(name: EffectName, color = 0xffffff, scale = 1): HeldEffect {
  let h: effekseer.EffekseerHandle | undefined;
  let ended = false;
  return {
    move(at, yaw = 0) {
      if (ended) return;
      if (!h || !h.exists) {
        const fx = context && effects.get(name);
        if (!context || !fx) return;
        h = context.play(fx, at[0], at[1], at[2]);
        h.setAllColor((color >> 16) & 255, (color >> 8) & 255, color & 255, 255);
        if (scale !== 1) h.setScale(scale, scale, scale);
      }
      h.setLocation(at[0], at[1], at[2]);
      h.setRotation(0, yaw, 0);
    },
    end() { ended = true; h?.stop(); h = undefined; },
  };
}

/** Ends every effect playing: for leaving a scene, so its auras and smoke do not hang over the next one. */
export function clearEffects(): void { context?.stopAll(); }

/** Moves every effect on by the time since the last frame and draws them over the scene. */
export function drawEffects(renderer: THREE.WebGLRenderer, camera: THREE.Camera): void {
  if (!context) return;
  const now = performance.now();
  context.update(last ? Math.min(0.1, (now - last) / 1000) * 60 : 1);  // Effekseer counts in 60ths of a second.
  last = now;
  context.setProjectionMatrix(camera.projectionMatrix.elements as unknown as Float32Array);
  context.setCameraMatrix(camera.matrixWorldInverse.elements as unknown as Float32Array);
  context.draw();
  renderer.resetState();
}
