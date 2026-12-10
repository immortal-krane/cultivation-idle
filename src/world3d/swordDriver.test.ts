import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Loaded } from './riggedModel';
import { NEEDED } from './swordClips';
import { SEAT_SEC, SwordRig } from './swordDriver';
import type { Want } from './swordPlay';

/** A stand-in swordsman: a hand socket 10 cm off the belt's, as the male player lets go of the hilt. */
function figure() {
  const root = new THREE.Group();
  const hand = new THREE.Object3D();
  hand.name = 'SwordHand';
  hand.position.set(0.1, 1, 0);
  const hip = new THREE.Object3D();
  hip.name = 'SwordHip';
  hip.position.set(0, 1, 0);
  root.add(hand, hip);
  const mixer = new THREE.AnimationMixer(root);
  const actions = Object.fromEntries(NEEDED.map((c) => [c, mixer.clipAction(new THREE.AnimationClip(c, 1, []))]));
  const loaded = { root, mixer, actions, clips: {}, bend: null } as unknown as Loaded;
  const rig = new SwordRig(loaded, { jian: new THREE.Object3D(), scabbard: new THREE.Object3D() });
  root.add(rig.gear);
  return { rig, jian: rig.gear.children[0] };
}

// The rig lists itself on the page in development builds (swordDriver.ts): a bare one stands in.
(globalThis as { window?: object }).window ??= {};

const want = (held: boolean): Want => ({ body: { clip: 'SwordReady', t: 0 }, key: 'ready', fade: 0.1, held });

describe('the jian going home', () => {
  it('slides from the hand into the scabbard over a moment, not in one hop', () => {
    const { rig, jian } = figure();
    rig.play(want(true), 0, 1 / 60);
    rig.place(true, true);
    expect(jian.position.x).toBeCloseTo(0.1, 5);
    // Let go: the first frame is still where the hand had it, and each after nearer the belt.
    const seen: number[] = [];
    for (let t = 0; t < SEAT_SEC + 0.1; t += 1 / 60) {
      rig.play(want(false), 0, 1 / 60);
      rig.place(false, true);
      seen.push(jian.position.x);
    }
    expect(seen[0]).toBeCloseTo(0.1, 5);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeLessThanOrEqual(seen[i - 1] + 1e-9);
    // No step of the slide jumps more than a third of the way.
    for (let i = 1; i < seen.length; i++) expect(seen[i - 1] - seen[i]).toBeLessThan(0.034);
    expect(seen.at(-1)).toBeCloseTo(0, 5);
  });

  it('is taken straight into the hand on the draw', () => {
    const { rig, jian } = figure();
    rig.play(want(false), 0, 1 / 60);
    rig.place(false, true);
    rig.play(want(true), 0, 1 / 60);
    rig.place(true, true);
    expect(jian.position.x).toBeCloseTo(0.1, 5);
  });
});
