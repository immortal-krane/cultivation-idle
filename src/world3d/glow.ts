import * as THREE from 'three';

/** Things drawn in the picture but kept out of the ink's depth (InkPass): cards, sprites, weather. */
export const NO_INK_LAYER = 1;

/**
 * Things that shine (qi, sparks, spell light, lightning, lanterns, motes): drawn once more, alone,
 * blurred and laid over the frame as a soft glow. Only these glow, so the painting stays a painting.
 */
export const GLOW_LAYER = 2;

/** Layers for a shining thing kept out of the ink (a bolt, a mote, an array's light), for a `layers` prop. */
export const SHINING = (() => {
  const l = new THREE.Layers();
  l.set(NO_INK_LAYER);
  l.enable(GLOW_LAYER);
  return l;
})();

/** Layers for a shining thing that keeps its ink (a mote over a gathering spot). */
export const SHINING_SOLID = (() => {
  const l = new THREE.Layers();
  l.enable(GLOW_LAYER);
  return l;
})();

/**
 * Puts a light on the glow's layer as well, for a walk of the scene (`scene.traverse(seenByGlow)`).
 *
 * three.js counts a drawing's lights the way it picks what to draw, by the camera's layers, and the
 * glow's drawing looks only at this layer (InkPass.tsx). A light it could not see was a light gone:
 * the lights "changed" twice a frame, and every lit material in the walk had its program looked up
 * again each frame for it (88 of the 490 draws in Cloudrest's market, found 2026-11-28). Everything
 * that shines is drawn unlit, so the lights being there changes nothing in the glow's picture.
 */
export function seenByGlow(o: THREE.Object3D): void {
  if ((o as THREE.Light).isLight) o.layers.enable(GLOW_LAYER);
}

/** Marks an object (and everything in it) as one that shines. It is still drawn as before. */
export function glowing(o: THREE.Object3D): void {
  o.traverse((c) => c.layers.enable(GLOW_LAYER));
}

/**
 * Compiles shining things as the glow's drawing will draw them (InkPass.tsx): off screen, with no
 * fog. That is a second shader beside the one the picture uses, and the first blow of a fight, or the
 * first lantern to come into view, waited on it (Blackwind Marsh, 2026-12-04).
 */
export function compileForGlow(gl: THREE.WebGLRenderer, objects: readonly THREE.Object3D[], camera: THREE.Camera, scene: THREE.Scene): void {
  if (!objects.length) return;
  const target = new THREE.WebGLRenderTarget(1, 1);
  const before = gl.getRenderTarget();
  const fog = scene.fog;
  scene.fog = null;
  gl.setRenderTarget(target);
  try {
    for (const o of objects) gl.compile(o, camera, scene);
  } finally {
    gl.setRenderTarget(before);
    scene.fog = fog;
    target.dispose();
  }
}
