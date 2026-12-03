import { EventBus } from '../core/events';

/**
 * Assets: everything the game loads (pictures, sounds, models, data) goes through here, so that it is loaded once, kept, counted and can be
 * shown as progress. A kind of asset has a loader; the renderer and the audio register theirs (glTF models, decoded sounds...).
 */
export type Loader<T> = (url: string, assets: Assets) => Promise<T>;
export type AssetEvents = { progress: { loaded: number; total: number; url: string }; error: { url: string; error: unknown } };

export class Assets {
  readonly events = new EventBus<AssetEvents>();
  private readonly loaders = new Map<string, Loader<unknown>>();
  private readonly cache = new Map<string, Promise<unknown>>();
  private readonly ready = new Map<string, unknown>();
  private loaded = 0;
  private total = 0;

  constructor() {
    this.register<unknown>('json', async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });
    this.register<string>('text', async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); });
    this.register<ArrayBuffer>('binary', async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.arrayBuffer(); });
    this.register<ImageBitmap>('image', async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return createImageBitmap(await r.blob()); });
  }

  register<T>(kind: string, loader: Loader<T>): void { this.loaders.set(kind, loader as Loader<unknown>); }

  /** Loads an asset once; asking again gives the same one. */
  load<T>(kind: string, url: string): Promise<T> {
    const key = `${kind}:${url}`;
    const hit = this.cache.get(key);
    if (hit) return hit as Promise<T>;
    const loader = this.loaders.get(kind);
    if (!loader) return Promise.reject(new Error(`No loader for '${kind}'`));
    this.total++;
    const p = loader(url, this).then((v) => {
      this.ready.set(key, v); this.loaded++;
      this.events.emit('progress', { loaded: this.loaded, total: this.total, url });
      return v;
    }, (error: unknown) => {
      this.cache.delete(key); this.loaded++;
      this.events.emit('error', { url, error });
      throw error;
    });
    this.cache.set(key, p);
    return p as Promise<T>;
  }

  /** An asset that is already loaded (or undefined). */
  get<T>(kind: string, url: string): T | undefined { return this.ready.get(`${kind}:${url}`) as T | undefined; }

  /** Loads a list at once: `[['json', 'data/items.json'], ['image', 'img/a.png']]`. */
  async preload(list: readonly (readonly [kind: string, url: string])[]): Promise<void> { await Promise.all(list.map(([k, u]) => this.load(k, u))); }

  /** Forgets an asset (a map that is left, a sound that is not needed any more). */
  unload(kind: string, url: string): void { const key = `${kind}:${url}`; this.cache.delete(key); this.ready.delete(key); }

  get progress(): { loaded: number; total: number } { return { loaded: this.loaded, total: this.total }; }
}
