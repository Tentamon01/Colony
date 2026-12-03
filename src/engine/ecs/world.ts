/**
 * The entity system: entities are numbers, components are plain data kept in sparse sets (one store for each kind of component), systems are
 * the code that runs over them. Nothing here knows about drawing, sound or the network.
 */
export type Entity = number;

let nextTypeId = 0;

/** The kind of a component: `const Health = defineComponent('Health', () => ({ hp: 10, max: 10 }))`. */
export class ComponentType<T> {
  readonly id = nextTypeId++;
  constructor(readonly name: string, readonly create: () => T) {}
}
export const defineComponent = <T>(name: string, create: () => T): ComponentType<T> => new ComponentType<T>(name, create);

class Store<T> {
  readonly entities: Entity[] = [];
  readonly data: T[] = [];
  private readonly index = new Map<Entity, number>();

  has(e: Entity): boolean { return this.index.has(e); }
  get(e: Entity): T | undefined { const i = this.index.get(e); return i === undefined ? undefined : this.data[i]; }
  set(e: Entity, value: T): void {
    const i = this.index.get(e);
    if (i !== undefined) { this.data[i] = value; return; }
    this.index.set(e, this.entities.length); this.entities.push(e); this.data.push(value);
  }
  remove(e: Entity): boolean {
    const i = this.index.get(e); if (i === undefined) return false;
    const last = this.entities.length - 1;
    if (i !== last) { const moved = this.entities[last]!; this.entities[i] = moved; this.data[i] = this.data[last]!; this.index.set(moved, i); }
    this.entities.pop(); this.data.pop(); this.index.delete(e);
    return true;
  }
  get size(): number { return this.entities.length; }
}

type ComponentOf<C> = C extends ComponentType<infer U> ? U : never;
type Components<T extends readonly ComponentType<unknown>[]> = { [K in keyof T]: ComponentOf<T[K]> };

export type WorldEvents = { entityCreated: Entity; entityDestroyed: Entity };

export class World {
  private nextEntity = 1;
  private readonly alive = new Set<Entity>();
  private readonly stores = new Map<number, Store<unknown>>();
  private readonly listeners: { [K in keyof WorldEvents]: Set<(e: WorldEvents[K]) => void> } = { entityCreated: new Set(), entityDestroyed: new Set() };
  private readonly doomed = new Set<Entity>();

  on<K extends keyof WorldEvents>(type: K, fn: (e: WorldEvents[K]) => void): () => void {
    this.listeners[type].add(fn);
    return () => { this.listeners[type].delete(fn); };
  }

  create(): Entity {
    const e = this.nextEntity++;
    this.alive.add(e);
    for (const fn of this.listeners.entityCreated) fn(e);
    return e;
  }

  /** Makes an entity and gives it components at once: `world.spawn([Transform, { position: [0, 0, 0] }], [Health])`. */
  spawn(...parts: readonly (ComponentType<any> | readonly [ComponentType<any>, Record<string, unknown>])[]): Entity {
    const e = this.create();
    for (const p of parts) {
      if (Array.isArray(p)) this.add(e, p[0] as ComponentType<any>, p[1] as Record<string, unknown>);
      else this.add(e, p as ComponentType<any>);
    }
    return e;
  }

  isAlive(e: Entity): boolean { return this.alive.has(e); }
  get count(): number { return this.alive.size; }

  /** Removes an entity at the end of the frame (systems can go on iterating safely) or at once with `now`. */
  destroy(e: Entity, now = false): void {
    if (!this.alive.has(e)) return;
    if (!now) { this.doomed.add(e); return; }
    this.doomed.delete(e);
    for (const fn of this.listeners.entityDestroyed) fn(e);
    for (const store of this.stores.values()) store.remove(e);
    this.alive.delete(e);
  }
  /** Called by the engine once a frame. */
  flush(): void { if (this.doomed.size) for (const e of [...this.doomed]) this.destroy(e, true); }

  private store<T>(type: ComponentType<T>): Store<T> {
    let s = this.stores.get(type.id);
    if (!s) { s = new Store<unknown>(); this.stores.set(type.id, s); }
    return s as Store<T>;
  }

  add<T>(e: Entity, type: ComponentType<T>, init?: Partial<T>): T {
    const base = type.create();
    const value = (init ? Object.assign(base as object, init) : base) as T;
    this.store(type).set(e, value);
    return value;
  }
  get<T>(e: Entity, type: ComponentType<T>): T | undefined { return this.store(type).get(e); }
  /** Like `get`, but the component must be there. */
  need<T>(e: Entity, type: ComponentType<T>): T {
    const v = this.store(type).get(e);
    if (v === undefined) throw new Error(`Entity ${e} has no ${type.name}`);
    return v;
  }
  has(e: Entity, type: ComponentType<unknown>): boolean { return this.store(type).has(e); }
  remove(e: Entity, type: ComponentType<unknown>): boolean { return this.store(type).remove(e); }

  /** Lists of entities for `each` to walk over (one for each level of nesting), kept between calls so that a loop over thousands of entities makes no garbage. */
  private readonly snapshots: Entity[][] = [];
  private depth = 0;

  /**
   * Runs `fn` for every entity that has all of the components, starting from the smallest store. This is the way to loop in code that runs every
   * frame: it allocates nothing per entity (a system may add or remove components while it runs; the loop walks a copy of the list).
   */
  each<T extends readonly ComponentType<any>[]>(types: readonly [...T], fn: (e: Entity, ...components: Components<T>) => void): void {
    const n = types.length; if (!n) return;
    const s0 = this.store(types[0] as ComponentType<unknown>);
    const s1 = n > 1 ? this.store(types[1] as ComponentType<unknown>) : s0;
    const s2 = n > 2 ? this.store(types[2] as ComponentType<unknown>) : s0;
    const s3 = n > 3 ? this.store(types[3] as ComponentType<unknown>) : s0;
    const rest = n > 4 ? types.slice(4).map((t) => this.store(t as ComponentType<unknown>)) : null;
    let lead = s0;
    if (s1.size < lead.size) lead = s1; if (n > 2 && s2.size < lead.size) lead = s2; if (n > 3 && s3.size < lead.size) lead = s3;
    if (rest) for (const s of rest) if (s.size < lead.size) lead = s;

    const level = this.depth++;
    const snap = this.snapshots[level] ?? (this.snapshots[level] = []);
    const len = lead.entities.length;
    for (let i = 0; i < len; i++) snap[i] = lead.entities[i]!;
    try {
      const call = fn as (e: Entity, ...c: unknown[]) => void;
      for (let i = 0; i < len; i++) {
        const e = snap[i]!;
        if (!this.alive.has(e)) continue;
        const c0 = s0.get(e); if (c0 === undefined) continue;
        if (n === 1) { call(e, c0); continue; }
        const c1 = s1.get(e); if (c1 === undefined) continue;
        if (n === 2) { call(e, c0, c1); continue; }
        const c2 = s2.get(e); if (c2 === undefined) continue;
        if (n === 3) { call(e, c0, c1, c2); continue; }
        const c3 = s3.get(e); if (c3 === undefined) continue;
        if (n === 4) { call(e, c0, c1, c2, c3); continue; }
        const more: unknown[] = []; let ok = true;                                   // (five or more components: rare, allocates)
        for (const s of rest!) { const c = s.get(e); if (c === undefined) { ok = false; break; } more.push(c); }
        if (ok) call(e, c0, c1, c2, c3, ...more);
      }
    } finally { this.depth--; }
  }

  /**
   * The entities that have all of the components, with them: `for (const [e, t, m] of world.query([Transform, Mesh]))`. Handy in code that runs
   * now and then (setting a scene up, a click); it makes a small array for every entity, so in a loop that runs every frame use `each`.
   */
  *query<T extends readonly ComponentType<any>[]>(types: readonly [...T]): Generator<[Entity, ...Components<T>]> {
    if (!types.length) return;
    const stores = types.map((t) => this.store(t as ComponentType<unknown>));
    let lead = stores[0]!;
    for (const s of stores) if (s.size < lead.size) lead = s;
    const list = lead.entities.slice();
    for (const e of list) {
      const comps: unknown[] = [];
      let ok = true;
      for (const s of stores) { const c = s.get(e); if (c === undefined) { ok = false; break; } comps.push(c); }
      if (ok && this.alive.has(e)) yield [e, ...comps] as unknown as [Entity, ...Components<T>];
    }
  }

  /** The first entity that has the component (a camera, the player): handy for one-of-a-kind things. */
  first<T>(type: ComponentType<T>): [Entity, T] | undefined {
    const s = this.store(type);
    return s.size ? [s.entities[0]!, s.data[0]!] : undefined;
  }

  clear(): void {
    for (const e of [...this.alive]) this.destroy(e, true);
    this.doomed.clear();
  }
}
