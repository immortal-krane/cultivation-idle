import { expect, it } from 'vitest';
import { AnimationClip, AnimationMixer, NumberKeyframeTrack, Object3D } from 'three';
import { pickClips } from './playerModel';
import { playFor, playLoop, playOnce } from './riggedModel';

it('keeps the bind pose out of first frames, interrupted blends and repeated gestures', () => {
  const root = new Object3D();
  const mixer = new AnimationMixer(root);
  const names = ['Stand', 'Walk', 'Talk', 'Lift'];
  const actions = Object.fromEntries(names.map(name => [name, mixer.clipAction(
    new AnimationClip(name, 1, [new NumberKeyframeTrack('.position[y]', [0, 1], [1, 1])]),
  )]));
  const model = { root, mixer, actions, clips: pickClips(names), bend: null };
  const playing = { current: null };
  const started = { current: '' };
  playFor(model, playing, 0, false, 0);
  expect(root.position.y).toBeCloseTo(1);
  playFor(model, playing, 4, false, .05);
  playLoop(model, playing, 'Talk', .03);
  expect(root.position.y).toBeCloseTo(1);
  for (const key of ['first', 'second']) {
    playOnce(model, playing, started, key, 'Lift', 1, .01);
    expect(root.position.y).toBeCloseTo(1);
  }
});
