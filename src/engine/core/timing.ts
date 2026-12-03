/**
 * Frame time, made regular. The browser gives a frame time that wobbles by a fraction of a millisecond even on a steady display (16.4, 16.9, 16.6 ...). With a fixed step of
 * 16.667 ms and no correction, a frame of 16.4 ms runs no step and the next, at 16.9, runs two: at a perfectly steady 60 frames a second the game would now and then stand still
 * for a frame and then jump: a hitch nobody can explain. So a frame time that is within half a millisecond of a whole number of steps, or of a whole fraction of a step (a 120 Hz screen
 * has two frames to a step, a 240 Hz screen four), is taken as exactly that: the steps then come on a beat that never slips.
 * A display that does not fit (144 Hz: 2.4 frames to a step) is left as it is; it needs the picture to be interpolated between steps.
 */
export function snapFrameTime(dt: number, step: number, tolerance = 0.0005): number {
  if (!(dt > 0)) return dt;
  const frames = Math.round(step / dt);                                            // frames to a step, for a fast screen
  if (frames >= 1 && frames <= 8) { const exact = step / frames; if (Math.abs(dt - exact) < tolerance) return exact; }
  const steps = Math.round(dt / step);                                             // steps to a frame, for a slow one
  if (steps >= 1 && Math.abs(dt - steps * step) < tolerance) return steps * step;
  return dt;
}
