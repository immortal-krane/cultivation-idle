import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GLOW_LAYER, NO_INK_LAYER, SHINING, seenByGlow } from './glow';

/**
 * The glow's layer (glow.ts). The ink pass draws the shining things once more with a camera that
 * looks only at that layer (InkPass.tsx), and three.js counts a frame's lights the same way it
 * picks what to draw: by the camera's layers.
 */

/** The camera as the glow's drawing sets it, and as the picture's drawing does. */
function cameras() {
  const glow = new THREE.PerspectiveCamera();
  glow.layers.set(GLOW_LAYER);
  const picture = new THREE.PerspectiveCamera();
  picture.layers.enable(NO_INK_LAYER);
  return { glow, picture };
}

describe('the lights and the glow', () => {
  it('lets the glow see every light the picture sees', () => {
    // Unseen by the glow's drawing, the lights were gone and back again every frame as far as
    // three.js could tell, and every lit material in the walk had its program looked up again
    // each frame for it: 88 of the market's 490 draws (found 2026-11-28).
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight();
    const sky = new THREE.HemisphereLight();
    const lantern = new THREE.PointLight();
    const stall = new THREE.Group();
    stall.add(lantern);
    scene.add(sun, sky, stall);
    const { glow, picture } = cameras();
    for (const light of [sun, sky, lantern]) expect(light.layers.test(glow.layers)).toBe(false);
    scene.traverse(seenByGlow);
    for (const light of [sun, sky, lantern]) {
      expect(light.layers.test(glow.layers)).toBe(true);
      expect(light.layers.test(picture.layers)).toBe(true);
    }
  });

  it('leaves everything that is not a light as it was', () => {
    const scene = new THREE.Scene();
    const wall = new THREE.Mesh();
    const mote = new THREE.Mesh();
    mote.layers.mask = SHINING.mask;
    const card = new THREE.Sprite();
    card.layers.set(NO_INK_LAYER);
    scene.add(wall, mote, card);
    const before = [wall, mote, card].map((o) => o.layers.mask);
    scene.traverse(seenByGlow);
    expect([wall, mote, card].map((o) => o.layers.mask)).toEqual(before);
    // So the glow still draws only what shines.
    const { glow } = cameras();
    expect(wall.layers.test(glow.layers)).toBe(false);
    expect(card.layers.test(glow.layers)).toBe(false);
    expect(mote.layers.test(glow.layers)).toBe(true);
  });
});
