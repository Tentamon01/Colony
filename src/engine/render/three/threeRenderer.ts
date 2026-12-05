import * as THREE from 'three';
import type { CameraState, Environment, Handle, LightDesc, MaterialDesc, MeshData, RenderStats, Renderer } from '../renderer';
import type { Color, Quat, Vec3 } from '../../math/math';

/**
 * The renderer on three.js. It is the only file of the engine that knows about three.js.
 *
 * It is on three.js r150 on purpose, the version of the first prototype, set up the way the prototype set it up: colours are used as they are
 * (no conversion between sRGB and linear), the lights are the 'legacy' ones (an intensity of 1 is a white surface facing the light, the falloff of a
 * point light is `(1 - d / distance) ^ decay`), soft PCF shadows, ACES tone mapping. With the same numbers in, the picture is the same. A newer three.js
 * can replace this file's version when a picture of the two matches; until then it stays.
 */
export class ThreeRenderer implements Renderer {
  protected renderer!: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
  private persp = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
  protected camera: THREE.Camera = this.ortho;
  private camState: CameraState = { kind: 'orthographic', position: [20, 20, 20], target: [0, 0, 0], size: 20, near: 0.1, far: 500 };
  private width = 1;
  private height = 1;
  private nextHandle = 1;
  private readonly geometries = new Map<Handle, THREE.BufferGeometry>();
  private readonly materials = new Map<Handle, THREE.Material>();
  private readonly objects = new Map<Handle, THREE.Object3D>();
  private readonly fog = new THREE.FogExp2(0x07080a, 0.015);
  private readonly sky = new THREE.Color(0x050506);
  private readonly ray = new THREE.Raycaster();
  private readonly tmp = new THREE.Vector3();
  private readonly ndc = new THREE.Vector2();
  private lightState = new Map<Handle, LightDesc>();

  readonly stats: RenderStats = { drawCalls: 0, triangles: 0, geometries: 0, textures: 0, programs: 0 };

  init(canvas: HTMLCanvasElement | null): void {
    if (!canvas) throw new Error('ThreeRenderer needs a canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x050506, 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.scene.fog = this.fog;
    this.scene.background = this.sky;
  }

  /**
   * Compiles the shaders and draws one frame out of sight, so that the first real frame does not have to build programs, shadow maps or buffers
   * while the player is looking. Called by the scene manager behind a loading screen. (r150 compiles in one go; a newer three.js can do it in
   * parallel with the game.)
   */
  async prepare(): Promise<void> {
    this.applyCamera();
    this.renderer.compile(this.scene, this.camera);
    this.renderer.render(this.scene, this.camera);
  }

  resize(width: number, height: number, pixelRatio: number): void {
    this.width = Math.max(1, width); this.height = Math.max(1, height);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.applyCamera();
  }

  /** Sets a colour that already exists (what runs every frame must not make new ones). Colours are used as given. */
  private paint(target: THREE.Color, c: Color): void { target.setRGB(c[0], c[1], c[2]); }
  private color(c: Color): THREE.Color { return new THREE.Color(c[0], c[1], c[2]); }
  private newHandle(): Handle { return this.nextHandle++; }

  createGeometry(data: MeshData): Handle {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    if (data.normals) g.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
    if (data.uvs) g.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2));
    if (data.colors) g.setAttribute('color', new THREE.BufferAttribute(data.colors, 3));
    if (data.indices) g.setIndex(new THREE.BufferAttribute(data.indices, 1));
    if (!data.normals) g.computeVertexNormals();
    g.computeBoundingSphere(); g.computeBoundingBox();
    const h = this.newHandle(); this.geometries.set(h, g); return h;
  }

  private makeMaterial(d: MaterialDesc): THREE.Material {
    const common = { color: this.color(d.color ?? [1, 1, 1]), vertexColors: !!d.vertexColors, opacity: d.opacity ?? 1, transparent: (d.opacity ?? 1) < 1, side: d.doubleSided ? THREE.DoubleSide : THREE.FrontSide };
    if (d.unlit) return new THREE.MeshBasicMaterial(common);
    let surface = {};
    if (d.map) {
      const map = new THREE.CanvasTexture(d.map); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 4;
      surface = { map, bumpMap: map, bumpScale: d.bumpScale ?? 0.02 };
    }
    return new THREE.MeshStandardMaterial({ ...common, ...surface, roughness: d.roughness ?? 0.9, metalness: d.metalness ?? 0, flatShading: !!d.flatShading, emissive: this.color(d.emissive ?? [0, 0, 0]), emissiveIntensity: d.emissiveIntensity ?? 1 });
  }

  createMaterial(desc: MaterialDesc): Handle { const h = this.newHandle(); this.materials.set(h, this.makeMaterial(desc)); return h; }

  updateMaterial(handle: Handle, d: MaterialDesc): void {
    const old = this.materials.get(handle); if (!old) return;
    const m = this.makeMaterial(d); this.materials.set(handle, m);
    // (the objects that use it are given the new one)
    for (const o of this.objects.values()) if ((o as THREE.Mesh).material === old) (o as THREE.Mesh).material = m;
    old.dispose();
  }

  createObject(o: { geometry: Handle; material: Handle; castShadow?: boolean; receiveShadow?: boolean }): Handle {
    const g = this.geometries.get(o.geometry), m = this.materials.get(o.material);
    if (!g || !m) throw new Error('createObject: unknown geometry or material');
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = o.castShadow ?? true; mesh.receiveShadow = o.receiveShadow ?? true; mesh.matrixAutoUpdate = true;
    const h = this.newHandle(); this.objects.set(h, mesh); this.scene.add(mesh); return h;
  }

  setGeometry(handle: Handle, geometry: Handle): void {
    const o = this.objects.get(handle) as THREE.Mesh | undefined, g = this.geometries.get(geometry);
    if (o && g && o.geometry !== g) o.geometry = g;
  }

  /**
   * r150 culls an instanced mesh by the bounding sphere of ONE copy of its geometry, at the origin, which is wrong for a forest. So each chunk gets a
   * geometry of its own that shares the buffers of the original (they are sent to the graphics card once) and has its own bounding sphere, set from the
   * copies in `setInstances`: the chunks out of view are then skipped, in the picture and in the shadow map alike.
   */
  createInstanced(o: { geometry: Handle; material: Handle; capacity: number; castShadow?: boolean; receiveShadow?: boolean }): Handle {
    const src = this.geometries.get(o.geometry), m = this.materials.get(o.material);
    if (!src || !m) throw new Error('createInstanced: unknown geometry or material');
    const g = new THREE.BufferGeometry();
    for (const name of Object.keys(src.attributes)) g.setAttribute(name, src.attributes[name]!);
    if (src.index) g.setIndex(src.index);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), src.boundingSphere ? src.boundingSphere.radius : 1);
    g.userData.radius = src.boundingSphere ? src.boundingSphere.radius : 1;
    const mesh = new THREE.InstancedMesh(g, m, Math.max(1, o.capacity));
    mesh.count = 0; mesh.castShadow = o.castShadow ?? true; mesh.receiveShadow = o.receiveShadow ?? true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const h = this.newHandle(); this.objects.set(h, mesh); this.scene.add(mesh); return h;
  }

  setInstances(handle: Handle, matrices: Float32Array, count: number): void {
    const mesh = this.objects.get(handle) as THREE.InstancedMesh | undefined; if (!mesh || !mesh.isInstancedMesh) return;
    const n = Math.max(0, Math.min(count, mesh.instanceMatrix.count));
    (mesh.instanceMatrix.array as Float32Array).set(matrices.subarray(0, n * 16));
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
    // the sphere round all the copies: the middle of their places, and far enough to hold the copy that is farthest with its own size
    const sphere = mesh.geometry.boundingSphere!; const r0 = (mesh.geometry.userData.radius as number) || 1;
    if (n === 0) { sphere.radius = 0; return; }
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity, grow = 0;
    for (let i = 0; i < n; i++) {
      const o = i * 16; const x = matrices[o + 12]!, y = matrices[o + 13]!, z = matrices[o + 14]!;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      const sx = Math.hypot(matrices[o]!, matrices[o + 1]!, matrices[o + 2]!), sy = Math.hypot(matrices[o + 4]!, matrices[o + 5]!, matrices[o + 6]!), sz = Math.hypot(matrices[o + 8]!, matrices[o + 9]!, matrices[o + 10]!);
      const s = Math.max(sx, sy, sz); if (s > grow) grow = s;
    }
    sphere.center.set((minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2);
    sphere.radius = Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) / 2 + r0 * grow;
  }

  /** `first` is true when the light is made: the shadow camera and map are set up once and left alone (changing them every frame would cost). */
  private applyLight(light: THREE.Light, d: LightDesc, first: boolean): void {
    if (d.kind === 'hemisphere') { const l = light as THREE.HemisphereLight; this.paint(l.color, d.sky); this.paint(l.groundColor, d.ground); l.intensity = d.intensity; }
    else if (d.kind === 'directional') {
      const l = light as THREE.DirectionalLight; this.paint(l.color, d.color); l.intensity = d.intensity;
      if (first) {
        l.castShadow = !!d.castShadow; const sh = d.shadow ?? {};
        const s = sh.size ?? 15; const sc = l.shadow.camera; sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.near = sh.near ?? 1; sc.far = sh.far ?? 120; sc.updateProjectionMatrix();
        l.shadow.mapSize.set(sh.mapSize ?? 2048, sh.mapSize ?? 2048); l.shadow.bias = sh.bias ?? -0.0006; l.shadow.normalBias = sh.normalBias ?? 0.03;
      }
    } else {
      const l = light as THREE.PointLight; this.paint(l.color, d.color); l.intensity = d.intensity; l.distance = d.distance; l.decay = d.decay ?? 1;
      if (first) {
        l.castShadow = !!d.castShadow; const sh = d.shadow ?? {};
        l.shadow.mapSize.set(sh.mapSize ?? 512, sh.mapSize ?? 512); l.shadow.bias = sh.bias ?? -0.002; l.shadow.radius = sh.radius ?? 1;
      }
    }
  }

  createLight(desc: LightDesc): Handle {
    const light = desc.kind === 'hemisphere' ? new THREE.HemisphereLight() : desc.kind === 'directional' ? new THREE.DirectionalLight() : new THREE.PointLight();
    this.applyLight(light, desc, true);
    const h = this.newHandle(); this.objects.set(h, light); this.lightState.set(h, desc); this.scene.add(light);
    if (desc.kind === 'directional') this.scene.add((light as THREE.DirectionalLight).target);
    return h;
  }

  updateLight(handle: Handle, desc: LightDesc): void {
    const l = this.objects.get(handle) as THREE.Light | undefined; if (!l) return;
    this.applyLight(l, desc, false); this.lightState.set(handle, desc);
  }

  setTransform(handle: Handle, position: Vec3, rotation?: Quat, scale?: Vec3): void {
    const o = this.objects.get(handle); if (!o) return;
    const d = this.lightState.get(handle);
    if (d && d.kind === 'directional') {
      const light = o as THREE.DirectionalLight; const dir = d.direction; const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
      light.target.position.set(position[0], position[1], position[2]);
      light.position.set(position[0] - (dir[0] / len) * 32, position[1] - (dir[1] / len) * 32, position[2] - (dir[2] / len) * 32);   // (32 away, as in the prototype)
      light.target.updateMatrixWorld();
      return;
    }
    o.position.set(position[0], position[1], position[2]);
    if (rotation) o.quaternion.set(rotation[0], rotation[1], rotation[2], rotation[3]);
    if (scale) o.scale.set(scale[0], scale[1], scale[2]);
  }

  setVisible(handle: Handle, visible: boolean): void { const o = this.objects.get(handle); if (o) o.visible = visible; }

  destroy(handle: Handle): void {
    const o = this.objects.get(handle); if (!o) return;
    this.scene.remove(o); this.objects.delete(handle); this.lightState.delete(handle);
    if ((o as THREE.InstancedMesh).isInstancedMesh) {
      const mesh = o as THREE.InstancedMesh; mesh.dispose();
      // (the buffers belong to the original geometry: let go of them first, or disposing this one would delete them from under everybody else)
      const g = mesh.geometry; for (const name of Object.keys(g.attributes)) g.deleteAttribute(name); g.setIndex(null); g.dispose();
    }
    if ((o as THREE.DirectionalLight).isDirectionalLight) this.scene.remove((o as THREE.DirectionalLight).target);
  }

  release(resource: Handle): void {
    const g = this.geometries.get(resource); if (g) { g.dispose(); this.geometries.delete(resource); return; }
    const m = this.materials.get(resource); if (m) { m.dispose(); this.materials.delete(resource); }
  }

  setCamera(c: CameraState): void { this.camState = c; this.applyCamera(); }

  private applyCamera(): void {
    const c = this.camState; const aspect = this.width / this.height;
    if (c.kind === 'orthographic') {
      const h = (c.size ?? 20) / 2; const cam = this.ortho;
      cam.left = -h * aspect; cam.right = h * aspect; cam.top = h; cam.bottom = -h; cam.near = c.near; cam.far = c.far; this.camera = cam;
    } else { const cam = this.persp; cam.fov = c.fov ?? 50; cam.aspect = aspect; cam.near = c.near; cam.far = c.far; this.camera = cam; }
    this.camera.position.set(c.position[0], c.position[1], c.position[2]);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.target[0], c.target[1], c.target[2]);
    (this.camera as THREE.OrthographicCamera | THREE.PerspectiveCamera).updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  setEnvironment(e: Environment): void {
    this.paint(this.sky, e.background);
    this.paint(this.fog.color, e.fogColor); this.fog.density = e.fogDensity;
    this.renderer.toneMappingExposure = e.exposure;
  }

  screenRay(x: number, y: number): { origin: Vec3; direction: Vec3 } {
    this.ray.setFromCamera(this.ndc.set((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1), this.camera);
    const r = this.ray.ray;
    return { origin: [r.origin.x, r.origin.y, r.origin.z], direction: [r.direction.x, r.direction.y, r.direction.z] };
  }

  project(p: Vec3): { x: number; y: number; visible: boolean } {
    this.tmp.set(p[0], p[1], p[2]).project(this.camera);
    return { x: (this.tmp.x * 0.5 + 0.5) * this.width, y: (-this.tmp.y * 0.5 + 0.5) * this.height, visible: this.tmp.z > -1 && this.tmp.z < 1 };
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
    const i = this.renderer.info;
    this.stats.drawCalls = i.render.calls; this.stats.triangles = i.render.triangles; this.stats.geometries = i.memory.geometries; this.stats.textures = i.memory.textures;
    this.stats.programs = i.programs ? i.programs.length : 0;
  }

  dispose(): void {
    for (const g of this.geometries.values()) g.dispose();
    for (const m of this.materials.values()) m.dispose();
    this.geometries.clear(); this.materials.clear(); this.objects.clear();
    this.renderer.dispose();
  }
}
