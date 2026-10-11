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

/** Marks an object (and everything in it) as one that shines. It is still drawn as before. */
export function glowing(o: THREE.Object3D): void {
  o.traverse((c) => c.layers.enable(GLOW_LAYER));
}
