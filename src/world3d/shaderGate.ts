import * as THREE from 'three';

/**
 * Nothing is drawn until its shaders are ready (2026-12-04).
 *
 * Entering a town, every building, figure and tree arrives over a few seconds, and the first frame
 * that draws each one had to stop and wait for the graphics driver to finish building its shaders:
 * about a second of waiting in all, in frames of 100 to 450 ms, so the first seconds stuttered.
 *
 * The gate sits on the renderer's one draw call. The first time a material is drawn in a pass (the
 * screen, the water's mirror, the ink's glow), that draw is skipped and the material is queued; at
 * the start of the next frame the queue is compiled with the browser's parallel compiler
 * (KHR_parallel_shader_compile, through compileAsync), in the same pass's setting, and the draws
 * come back once the driver says the shaders are done. A new thing appears a frame or a few later
 * than it would have, instead of freezing the whole picture. Shadows are not gated: their few
 * depth shaders are shared by everything.
 *
 * A built shader has one more wait in it. The first time three uses one it asks the graphics card about
 * it (its errors, its inputs), and the answer comes only when the card has cleared its queue: 20 to
 * 40 ms, in the frame the thing comes into view. Two beasts together held Willowmere for
 * 100 ms (2026-12-22). So each is asked as soon as it is built, a few milliseconds' worth a frame.
 */

/** The ways one material is drawn, as its shaders differ: the target, the fog and the object's kind. */
export function passKey(targetId: number, fogless: boolean, object: { isInstancedMesh?: boolean; isSkinnedMesh?: boolean }): number {
  return ((targetId * 2 + (fogless ? 1 : 0)) * 4) + (object.isInstancedMesh ? 1 : 0) + (object.isSkinnedMesh ? 2 : 0);
}

export const Gate = { Waiting: 1, Ready: 2 } as const;
export type Gate = (typeof Gate)[keyof typeof Gate];

/** What the gate knows of each material: per pass, waiting or ready. Unknown means not yet seen. */
export class GateBook {
  private book = new WeakMap<object, Map<number, Gate>>();
  get(material: object, key: number): Gate | undefined {
    return this.book.get(material)?.get(key);
  }
  set(material: object, key: number, state: Gate): void {
    let m = this.book.get(material);
    if (!m) this.book.set(material, (m = new Map()));
    m.set(key, state);
  }
}

interface Waiting {
  target: THREE.WebGLRenderTarget | null;
  fogless: boolean;
  objects: THREE.Object3D[];
  entries: [THREE.Material, number][];
}

/** How long a material may wait before it is drawn anyway (a driver that never says done). */
const GIVE_UP_MS = 3000;
/** What three keeps of a material's current program (its renderer's properties). */
interface Built {
  currentProgram?: { isReady?: () => boolean };
  /** Every program built for it so far, one for each way it is drawn. */
  programs?: Map<string, { isReady?: () => boolean }>;
  __version?: number;
  outputColorSpace?: string;
  toneMapping?: number;
  fog?: unknown;
  instancing?: boolean;
  skinning?: boolean;
}

/** How often a changed material waits again before it is let through as it changes. */
const REGATES = 3;
/** How many objects are started together, and how long a frame may spend starting them. */
const CHUNK = 6;
const FLUSH_BUDGET_MS = 6;
/** How long a frame may spend asking after built shaders. One question can take longer; no second follows it. */
const ASK_BUDGET_MS = 4;
/** A shader program as three keeps it: its first use is asking it for its parts. */
interface Program {
  isReady?: () => boolean;
  getUniforms: () => unknown;
  getAttributes: () => unknown;
}

/**
 * Puts the gate on a renderer. Returns `flush`, to call once a frame before the scene is drawn
 * (it compiles what the last frame queued), and `remove`, to take the gate off.
 */
export function gateShaders(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: () => THREE.Camera): { flush: () => void; remove: () => void; waiting: () => number } {
  const book = new GateBook();
  // Materials held back, queued or being built: the walk is not shown while any are (entry.ts).
  let held = 0;
  const ids = new WeakMap<object, number>();
  let nextId = 1;
  const targetId = (t: THREE.WebGLRenderTarget | null) => {
    if (!t) return 0;
    let id = ids.get(t);
    if (!id) ids.set(t, (id = nextId++));
    return id;
  };
  // Every way these are drawn, built. compileAsync asks only after the program each material was given
  // last: the figure's drawing for the mirror was let through as soon as the one for the screen was done,
  // and the first steps of every walk stood still for the rest of it (2026-12-22).
  const allBuilt = (entries: [THREE.Material, number][]) =>
    new Promise<void>((resolve) => {
      const look = () => {
        for (const [m] of entries) for (const p of props.get(m).programs?.values() ?? []) if (p.isReady && !p.isReady()) return void setTimeout(look, 10);
        resolve();
      };
      look();
    });
  // Queued this frame, by pass.
  const queue = new Map<string, Waiting>();
  const own = gl.renderBufferDirect;
  const real = own.bind(gl);
  const props = (gl as unknown as { properties: { get: (m: THREE.Material) => Built } }).properties;
  // The version of each material when it was let through: changed since (a map arriving, a
  // setting switched), its shaders may be new, and it waits again, a few times at most, so a
  // material changed every frame is not hidden for good.
  const seenAt = new WeakMap<THREE.Material, { version: number; again: number }>();

  gl.renderBufferDirect = function (cam, sc, geometry, material, object, group) {
    // Shadows (no scene), and a material drawn in place of the object's own (an override), pass.
    if (!sc || (object as THREE.Mesh).material !== material && !(Array.isArray((object as THREE.Mesh).material) && ((object as THREE.Mesh).material as THREE.Material[]).includes(material))) {
      return real(cam, sc, geometry, material, object, group);
    }
    const target = gl.getRenderTarget();
    const fogless = !(sc as THREE.Scene).fog;
    const key = passKey(targetId(target), fogless, object as THREE.Mesh & { isInstancedMesh?: boolean; isSkinnedMesh?: boolean });
    let state = book.get(material, key);
    if (state === Gate.Ready) {
      const at = seenAt.get(material);
      if (!at || at.version === material.version || at.again >= REGATES) {
        if (at) at.version = material.version;
        return real(cam, sc, geometry, material, object, group);
      }
      at.again++;
      at.version = material.version;
      state = undefined;
    }
    if (state === Gate.Waiting) return;
    // First sight in this pass. A material whose program for just this pass is built and ready
    // (built before the gate was on, or warmed on purpose, as the fight's sparks are) goes through.
    const mp = props.get(material);
    if (target === null && mp.currentProgram?.isReady?.() && mp.__version === material.version && mp.outputColorSpace === gl.outputColorSpace && mp.toneMapping === gl.toneMapping && (mp.fog ?? null) === ((sc as THREE.Scene).fog ?? null) && !!mp.instancing === !!(object as THREE.InstancedMesh).isInstancedMesh && !!mp.skinning === !!(object as THREE.SkinnedMesh).isSkinnedMesh) {
      book.set(material, key, Gate.Ready);
      if (!seenAt.has(material)) seenAt.set(material, { version: material.version, again: 0 });
      return real(cam, sc, geometry, material, object, group);
    }
    if (!seenAt.has(material)) seenAt.set(material, { version: material.version, again: 0 });
    book.set(material, key, Gate.Waiting);
    held++;
    const k = `${targetId(target)}|${fogless ? 1 : 0}`;
    let w = queue.get(k);
    if (!w) queue.set(k, (w = { target, fogless, objects: [], entries: [] }));
    w.objects.push(object);
    w.entries.push([material, key]);
  };

  const askedOf = new WeakSet<Program>();
  let unasked = 0;
  const ask = () => {
    const start = performance.now();
    unasked = 0;
    for (const p of (gl.info?.programs ?? []) as unknown as Program[]) {
      if (askedOf.has(p) || (p.isReady && !p.isReady())) continue;
      if (performance.now() - start > ASK_BUDGET_MS) {
        unasked++;
        continue;
      }
      askedOf.add(p);
      p.getUniforms();
      p.getAttributes();
    }
  };

  const flush = () => {
    ask();
    if (!queue.size) return;
    const before = gl.getRenderTarget();
    const fog = scene.fog;
    const start = performance.now();
    // A few at a time, and no more than a slice of the frame: arriving in a town queues a hundred
    // materials at once, and starting all their shaders in one frame held it for most of a second.
    for (const [k, w] of queue) {
      while (w.objects.length) {
        if (performance.now() - start > FLUSH_BUDGET_MS) return;
        const objects = w.objects.splice(0, CHUNK);
        const entries = w.entries.splice(0, CHUNK);
        // A stand-in for a scene holding only these objects: compile walks it for materials, and
        // takes the lights and fog from the real scene.
        const only = { traverse: (f: (o: THREE.Object3D) => void) => objects.forEach(f), traverseVisible: () => {} } as unknown as THREE.Object3D;
        const done = () => {
          for (const [m, key] of entries) book.set(m, key, Gate.Ready);
          held -= entries.length;
        };
        gl.setRenderTarget(w.target);
        scene.fog = w.fogless ? null : fog;
        let p: Promise<unknown>;
        try {
          p = gl.compileAsync(only, camera(), scene);
        } catch {
          p = Promise.resolve();
        } finally {
          scene.fog = fog;
          gl.setRenderTarget(before);
        }
        const giveUp = new Promise((r) => setTimeout(r, GIVE_UP_MS));
        void Promise.race([p.catch(() => {}).then(() => allBuilt(entries)), giveUp]).then(done);
      }
      queue.delete(k);
    }
  };

  return {
    flush,
    waiting: () => Math.max(0, held) + unasked,
    remove: () => {
      gl.renderBufferDirect = own;
      queue.clear();
      held = 0;
    },
  };
}
