import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// The one loader every 3D model goes through (the owner's 3D pass, 2026-11-17). `npm run art`
// ships each model meshopt-compressed with KTX2 textures (scripts/compress-glb.mjs): this loader
// can read both. The texture transcoder is three.js's own, copied to public/basis/ (kept in step
// with the installed three by scripts/basis-copy.test.ts). Both decoders are WebAssembly, which the
// site's security policy allows ('wasm-unsafe-eval', blob: workers; SECURITY.md).

let ktx2: KTX2Loader | null = null;

/**
 * Asks what compressed textures this graphics card can take of a small context of its own, so the
 * loader does not need the scene's renderer (the answer is the same for every canvas on one card).
 * The loader reads both `has` and `get` (for ASTC's profiles, which software rendering offers), so
 * the context stays alive until it has asked, then is let go.
 */
function detectTextureSupport(loader: KTX2Loader) {
  const gl = document.createElement('canvas').getContext('webgl2');
  const found = new Set(gl?.getSupportedExtensions() ?? []);
  const extensions = {
    has: (name: string) => found.has(name),
    get: (name: string) => (found.has(name) ? gl?.getExtension(name) : null),
  };
  try {
    loader.detectSupport({ extensions } as unknown as THREE.WebGLRenderer);
  } finally {
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

function ktx2Loader(): KTX2Loader {
  if (!ktx2) {
    ktx2 = new KTX2Loader().setTranscoderPath(`${import.meta.env.BASE_URL}basis/`);
    detectTextureSupport(ktx2);
  }
  return ktx2;
}

/** A glTF loader that reads the game's compressed models. */
export function gltfLoader(): GLTFLoader {
  return new GLTFLoader().setKTX2Loader(ktx2Loader()).setMeshoptDecoder(MeshoptDecoder);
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
