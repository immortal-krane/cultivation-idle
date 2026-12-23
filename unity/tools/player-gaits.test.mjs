// node --test unity/tools/player-gaits.test.mjs
// The player's walk and run for the Steam game: a planted foot stays where it was put, the loops have no seam, the sword
// stays at the belt, and the masters (which the website reads) are not touched. ART_MODELS: another folder of masters.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Quaternion, Vector3 } from 'three';
import { prepareCharacter } from '../../scripts/character-rig.mjs';
import { GAME, fitGaits, placed, steps } from './player-gaits.mjs';

const models = process.env.ART_MODELS ?? fileURLToPath(new URL('../../art/models', import.meta.url));
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const donor = await io.read(join(models, 'townsfolk/discipleMale.glb'));
const print = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');

function reader(root, name) {
  const clip = root.listAnimations().find((a) => a.getName() === name);
  const tracks = clip.listChannels().map((c) => [c.getTargetNode(), c.getTargetPath(), c.getSampler().getInput().getArray(), c.getSampler().getOutput()]);
  const length = Math.max(...tracks.map((t) => t[2].at(-1)));
  const at = (time) => {
    const pose = new Map();
    for (const [node, path, times, keys] of tracks) {
      let i = 0; while (i < times.length - 2 && times[i + 1] < time) i++;
      const j = Math.min(i + 1, times.length - 1), f = i === j ? 0 : Math.min(1, Math.max(0, (time - times[i]) / (times[j] - times[i])));
      const a = keys.getElement(i, []), b = keys.getElement(j, []);
      if (!pose.has(node)) pose.set(node, {});
      pose.get(node)[path] = path === 'rotation' ? new Quaternion().fromArray(a).slerp(new Quaternion().fromArray(b), f) : new Vector3().fromArray(a).lerp(new Vector3().fromArray(b), f);
    }
    return pose;
  };
  return { clip, tracks, length, at };
}

/** Mean slide of the planted foot, in the figure's own units a second, over ground that passes at `speed`. */
function slide(root, gait, speed, n = 240) {
  const feet = steps(root, gait.at, gait.length, n), dt = gait.length / n;
  let slid = 0, down = 0;
  for (const side of ['Left', 'Right']) {
    const floor = Math.min(...feet[side].flat().map((p) => p.y));
    for (let i = 1; i <= n; i++) {
      const k = feet[side][i][0].y <= feet[side][i][1].y ? 0 : 1, a = feet[side][i - 1][k], b = feet[side][i][k];
      if (a.y < floor + 0.03 && b.y < floor + 0.03) { slid += Math.abs((b.z - a.z) / dt + speed) * dt; down += dt; }
    }
  }
  return slid / down;
}

for (const sex of ['male', 'female']) {
  test(sex + ': a planted foot stays where it was put, in the walk and the run', async () => {
    const path = join(models, `player-${sex}.glb`), was = print(path);
    const doc = await io.read(path), root = doc.getRoot();
    const names = root.listAnimations().map((a) => a.getName());
    const others = new Map(root.listAnimations().filter((a) => !['Walk', 'Run'].includes(a.getName())).map((a) => [a.getName(), a.listSamplers().map((s) => Array.from(s.getOutput().getArray()).join())]));
    const before = { Walk: slide(root, reader(root, 'Walk'), GAME.walk / 0.9), Run: slide(root, reader(root, 'Run'), GAME.run / 0.9) };
    fitGaits(doc, donor);
    assert.deepEqual(root.listAnimations().map((a) => a.getName()), names);
    for (const a of root.listAnimations()) if (others.has(a.getName())) assert.deepEqual(a.listSamplers().map((s) => Array.from(s.getOutput().getArray()).join()), others.get(a.getName()), a.getName() + ' was changed');
    prepareCharacter(doc, 'player-' + sex);
    const socket = root.listNodes().find((x) => x.getName() === 'SwordHip');
    const beltAt = (gait, part) => {
      const m = placed(root, gait.at(gait.length * part)), hip = m.get('SwordHip'), hips = new Vector3().setFromMatrixPosition(m.get('Hips'));
      const axis = new Vector3(0, 1, 0).transformDirection(hip);
      return { axis, off: new Vector3().setFromMatrixPosition(hip).addScaledVector(axis, 0.23).sub(hips) };
    };
    const standing = beltAt(reader(root, 'Idle'), 0).off; // where this body wears it
    for (const [name, speed, most] of [['Walk', GAME.walk, 0.2], ['Run', GAME.run, 0.35]]) {
      const gait = reader(root, name), now = slide(root, gait, speed);
      console.log(`${sex} ${name}: ${before[name].toFixed(2)} before, ${now.toFixed(2)} after, loop ${gait.length.toFixed(2)} s`);
      assert.ok(now < most, `${name} slides ${now}`);
      for (const [node, path_, , keys] of gait.tracks) {
        const a = keys.getElement(0, []), b = keys.getElement(keys.getCount() - 1, []);
        const off = path_ === 'rotation' ? new Quaternion().fromArray(a).angleTo(new Quaternion().fromArray(b)) : new Vector3().fromArray(a).distanceTo(new Vector3().fromArray(b));
        assert.ok(off < 0.002, `${name} has a seam at ${node.getName()}`);
      }
      let jump = 0;
      for (const [node, path_, , keys] of gait.tracks) if (path_ === 'rotation' && /Leg|Foot|Hips|Spine|Arm/.test(node.getName()))
        for (let i = 1; i < keys.getCount(); i++) jump = Math.max(jump, new Quaternion().fromArray(keys.getElement(i, [])).angleTo(new Quaternion().fromArray(keys.getElement(i - 1, []))) * 180 / Math.PI);
      assert.ok(jump < 40, `${name} jumps ${jump} degrees between two keys`);
      for (let i = 0; i < 48; i++) {
        const { axis, off } = beltAt(gait, i / 48);
        assert.ok(Math.abs(off.y - standing.y) < 0.045, `${name} belt height at ${i}: ${off.y - standing.y} from standing`);
        assert.ok(axis.z < -0.86 && axis.y < 0, `${name} the scabbard must trail at ${i}: ${axis.toArray()}`);
        assert.ok(off.x > 0.09 && off.x < 0.24, `${name} belt side at ${i}: ${off.x}`);
      }
    }
    assert.ok(socket);
    assert.equal(print(path), was, 'the master was changed');
  });
}
