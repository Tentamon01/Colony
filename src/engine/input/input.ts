/**
 * Input: the keyboard, the mouse and the first gamepad, read once a frame. Keys are the `code` of the key ('KeyW', 'Space'), so they mean the
 * same thing on every keyboard layout. Actions give the keys a name of the game's own: `input.bind('north', ['KeyW', 'ArrowUp'])`.
 */
export class Input {
  private readonly down = new Set<string>();
  private readonly pressed = new Set<string>();
  private readonly released = new Set<string>();
  private readonly actions = new Map<string, string[]>();
  private wheel = 0;
  private padState: { axes: readonly number[]; buttons: boolean[] } = { axes: [], buttons: [] };
  private prevPad: boolean[] = [];

  /** The pointer, in CSS pixels from the top left of the canvas. */
  readonly pointer = { x: 0, y: 0, inside: false };
  /** The buttons of the mouse that are down, and those that went down or up this frame ('Mouse0' left, 'Mouse1' middle, 'Mouse2' right). */
  readonly mouse = { moved: false, dx: 0, dy: 0 };

  private target: HTMLElement | null = null;
  private readonly cleanups: (() => void)[] = [];

  /**
   * Starts listening. The keyboard is read from the window; the pointer and the wheel from `target` (the canvas). With no target, or `pointer: false`, only the
   * keyboard is read (the page belongs to somebody else's interface, which must keep its mouse and wheel), and `preventKeys: false` leaves the keys' own actions alone.
   */
  attach(target: HTMLElement | null, opts: { pointer?: boolean; preventKeys?: boolean } = {}): void {
    this.detach();
    this.target = target;
    const on = <K extends keyof WindowEventMap>(el: Window | HTMLElement, type: string, fn: (e: never) => void, listenerOpts?: AddEventListenerOptions) => {
      el.addEventListener(type, fn as EventListener, listenerOpts);
      this.cleanups.push(() => el.removeEventListener(type, fn as EventListener, listenerOpts));
    };
    const preventKeys = opts.preventKeys ?? true;
    on(window, 'keydown', ((e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (!e.repeat) { this.down.add(e.code); this.pressed.add(e.code); }
      if (preventKeys && (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab')) e.preventDefault();
    }) as never);
    on(window, 'keyup', ((e: KeyboardEvent) => { this.down.delete(e.code); this.released.add(e.code); }) as never);
    on(window, 'blur', (() => { this.down.clear(); }) as never);
    if (!target || opts.pointer === false) return;
    on(target, 'pointermove', ((e: PointerEvent) => {
      const r = target.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      this.mouse.dx += x - this.pointer.x; this.mouse.dy += y - this.pointer.y; this.mouse.moved = true;
      this.pointer.x = x; this.pointer.y = y; this.pointer.inside = true;
    }) as never);
    on(target, 'pointerleave', (() => { this.pointer.inside = false; }) as never);
    on(target, 'pointerdown', ((e: PointerEvent) => { target.focus(); const c = `Mouse${e.button}`; this.down.add(c); this.pressed.add(c); }) as never);
    on(window, 'pointerup', ((e: PointerEvent) => { const c = `Mouse${e.button}`; this.down.delete(c); this.released.add(c); }) as never);
    on(target, 'wheel', ((e: WheelEvent) => { this.wheel += Math.sign(e.deltaY); e.preventDefault(); }) as never, { passive: false });
    on(target, 'contextmenu', ((e: Event) => e.preventDefault()) as never);
  }

  detach(): void { for (const c of this.cleanups.splice(0)) c(); this.target = null; }

  /** Gives a name to keys: `bind('north', ['KeyW', 'ArrowUp'])`. */
  bind(action: string, codes: string[]): void { this.actions.set(action, codes); }

  isDown(code: string): boolean { return this.down.has(code); }
  wasPressed(code: string): boolean { return this.pressed.has(code); }
  wasReleased(code: string): boolean { return this.released.has(code); }

  action(name: string): boolean { return (this.actions.get(name) ?? []).some((c) => this.down.has(c)); }
  actionPressed(name: string): boolean { return (this.actions.get(name) ?? []).some((c) => this.pressed.has(c)); }

  /** -1, 0 or 1 from a pair of actions. */
  axis(negative: string, positive: string): number { return (this.action(positive) ? 1 : 0) - (this.action(negative) ? 1 : 0); }

  /** The wheel since the last frame: negative is forward (zoom in), positive is back. */
  get wheelDelta(): number { return this.wheel; }

  gamepadAxis(i: number): number { const v = this.padState.axes[i] ?? 0; return Math.abs(v) < 0.15 ? 0 : v; }
  gamepadDown(i: number): boolean { return !!this.padState.buttons[i]; }
  gamepadPressed(i: number): boolean { return !!this.padState.buttons[i] && !this.prevPad[i]; }

  /** Called by the engine at the start of a frame. */
  poll(): void {
    this.prevPad = this.padState.buttons;
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads.find((p): p is Gamepad => !!p);
    this.padState = pad ? { axes: pad.axes, buttons: pad.buttons.map((b) => b.pressed) } : { axes: [], buttons: [] };
  }

  /** Called by the engine at the end of a frame: what was 'pressed' this frame is not any more. */
  endFrame(): void {
    this.pressed.clear(); this.released.clear(); this.wheel = 0; this.mouse.dx = 0; this.mouse.dy = 0; this.mouse.moved = false;
  }

  get attachedTo(): HTMLElement | null { return this.target; }
}
