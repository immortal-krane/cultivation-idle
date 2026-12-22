import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// The one loader every 3D model goes through (the owner's 3D pass, 2026-11-17). `npm run art`
// ships each model meshopt-compressed with WebP textures (scripts/compress-glb.mjs). The meshopt
// decoder is WebAssembly run on the page itself, which the site's security policy allows
// ('wasm-unsafe-eval'); the pictures are decoded by the browser like any other.
//
// Never again a decoder that waits quietly. The first pass shipped KTX2 textures, whose transcoder
// builds code from text as it starts: the live site's policy forbids that, the transcoder's worker
// failed where nobody heard, and every model waited for it forever. Players saw the stand-in figures
// and the beasts' bare shadows, and nothing said why (Discord, 2026-11-17). So every load here says
// when it fails, gives up after MODEL_PATIENCE of silence instead of waiting forever, and is counted in
// `modelLoads`, which the browser tests read (e2e/models.spec.ts).

/**
 * How long a model may go with nothing arriving before the game draws its own figure instead, and
 * says so. Counted from the last thing heard of any model, not from when this one was asked for: a
 * town's models all come down the line together, and on a slow one your own figure was given up on
 * at 60 s while it was still arriving, so the walk would not open (2026-12-22).
 */
export const MODEL_PATIENCE = 60_000;

/** When any model was last heard from: a piece of one arriving, or one done. */
let heardAt = 0;
const heard = () => {
  heardAt = performance.now();
};

/** Every model load of this visit, by address: the browser tests check that none failed. */
export const modelLoads: { loaded: string[]; failed: { url: string; why: string }[] } = { loaded: [], failed: [] };
if ((import.meta.env.DEV || import.meta.env.MODE === 'a11y') && typeof window !== 'undefined') (window as unknown as { __models: typeof modelLoads }).__models = modelLoads;

/** A glTF loader that reads the game's compressed models. */
export function gltfLoader(): GLTFLoader {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}

/**
 * Loads a model, or fails out loud: a failure (or MODEL_PATIENCE gone by with nothing arriving) is
 * written to the console and counted in `modelLoads`, then the promise rejects so the caller draws
 * its own figure.
 */
export function loadGltf(url: string, patience = MODEL_PATIENCE): Promise<GLTF> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const asked = performance.now();
  const late = new Promise<never>((_, reject) => {
    const look = () => {
      const left = Math.max(asked, heardAt) + patience - performance.now();
      if (left > 0) timer = setTimeout(look, left);
      else reject(new Error(`still not loaded, with nothing arriving for ${patience / 1000} s`));
    };
    look();
  });
  return Promise.race([gltfLoader().loadAsync(url, heard), late]).then(
    (gltf) => {
      clearTimeout(timer);
      heard();
      modelLoads.loaded.push(url);
      return gltf;
    },
    (error: unknown) => {
      clearTimeout(timer);
      const why = error instanceof Error ? error.message : String(error);
      modelLoads.failed.push({ url, why });
      console.error(`[model] ${url} could not be loaded, so the game draws its own figure: ${why}`);
      throw error;
    },
  );
}

/** How far away, in the walk's units, a figure is drawn with its lighter copy (scripts/compress-glb.mjs). */
export const FAR_DISTANCE = 22;

/**
 * A model's lighter copy for distance, if it has one, and the full mesh, each with its outline hull
 * (marked `userData.hullOf` by riggedModel.ts), put in a level-of-detail switch: three.js shows one
 * pair or the other by distance every frame. Kept under the same parent with no transform of their
 * own, so a rigged figure's skin and clips work on both. Returns the switches it made.
 */
export function farSwitch(root: THREE.Object3D): THREE.LOD[] {
  const pairs: [THREE.Mesh, THREE.Mesh][] = [];
  root.traverse((o) => {
    const far = o as THREE.Mesh;
    if (!far.isMesh || !far.name.endsWith('_far')) return;
    const near = far.parent?.children.find((c) => (c as THREE.Mesh).isMesh && `${c.name}_far` === far.name) as THREE.Mesh | undefined;
    if (near) pairs.push([near, far]);
    // A copy without its pair is simply not drawn: better nothing than the same figure twice.
    else far.visible = false;
  });
  return pairs.map(([near, far]) => {
    const parent = near.parent!;
    const lod = new THREE.LOD();
    lod.name = `${near.name}_lod`;
    for (const [mesh, distance] of [[near, 0], [far, FAR_DISTANCE]] as const) {
      const level = new THREE.Group();
      level.name = mesh.name;
      for (const part of parent.children.filter((c) => c === mesh || c.userData.hullOf === mesh.uuid)) level.add(part);
      lod.addLevel(level, distance);
    }
    parent.add(lod);
    return lod;
  });
}
