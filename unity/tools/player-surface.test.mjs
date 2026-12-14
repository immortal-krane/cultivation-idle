import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { fileURLToPath } from 'node:url';
import { preparePlayer } from './player-surface.mjs';
import { Quaternion, Vector3 } from 'three';

for (const sex of ['male', 'female']) {
  test(sex + ' standing posture keeps the head over the body and shoulders beside the neck', async () => {
    const path = fileURLToPath(new URL('../../art/models/player-' + sex + '.glb', import.meta.url));
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
    const doc = await io.read(path);
    const original = (await io.read(path)).getRoot();
    const root = doc.getRoot();
    const bones = new Map(root.listSkins()[0].listJoints().map(j => [j.getName(), j]));
    const depth = name => bones.get(name).getWorldTranslation()[2];
    const offset = () => depth('Head') - depth('Spine');
    const neutral = offset();
    preparePlayer(doc);
    for (const name of ['Idle', 'Stand', 'Walk', 'Run']) {
      function feetAt(model, phase) {
        const clip = model.listAnimations().find(a => a.getName() === name);
        for (const channel of clip.listChannels()) {
          const data = channel.getSampler().getOutput();
          const value = data.getElement(Math.round((data.getCount() - 1) * phase), []);
          const node = channel.getTargetNode();
          if (channel.getTargetPath() === 'rotation') node.setRotation(value);
          if (channel.getTargetPath() === 'translation') node.setTranslation(value);
        }
        return model.listSkins()[0].listJoints().filter(j => j.getName().endsWith('Foot'))
          .flatMap(j => j.getWorldTranslation());
      }
      const socket = root.listNodes().find(n => n.getName() === 'SwordHip');
      const count = root.listAnimations().find(a => a.getName() === name).listChannels()
        .find(c => c.getTargetNode().getName() === 'Hips' && c.getTargetPath() === 'rotation')
        .getSampler().getInput().getCount();
      for (let key = 0; key < count; key++) {
        const phase = key / (count - 1);
        const before = feetAt(original, phase);
        const after = feetAt(root, phase);
        assert.equal(after.length, 6);
        assert.ok(after.every((x, i) => Math.abs(x - before[i]) < .0001), name + ' foot moved');
        const axis = new Vector3(0, 1, 0).applyQuaternion(new Quaternion().fromArray(socket.getWorldRotation()));
        const band = new Vector3().fromArray(socket.getWorldTranslation()).addScaledVector(axis, .23);
        const hips = new Vector3().fromArray(bones.get('Hips').getWorldTranslation());
        assert.ok(band.y > hips.y + .04 && band.y < hips.y + .23, name + ' belt height at ' + key);
        assert.ok(axis.z < -.86 && axis.y < 0, name + ' scabbard must trail the player at ' + key);
        assert.ok(band.x > hips.x + .09 && band.x < hips.x + .24, name + ' belt side at ' + key);
        for (const side of ['Left', 'Right']) {
          const finger = bones.get(side + 'Index2');
          assert.ok(Math.abs(finger.getRotation()[0]) < .45, name + ' tightly curled finger');
        }
        if (name === 'Walk' || name === 'Run') continue;
        const grip = root.listNodes().find(n => n.getName() === 'SwordHand');
        assert.ok(grip.getWorldTranslation()[0] < hips.x - .205, name + ' hand overlaps the robe at ' + key);
        const shoulders = (depth('LeftArm') + depth('RightArm')) / 2 - depth('Neck');
        assert.ok(Math.abs(shoulders) < .03, name + ' shoulder depth offset ' + shoulders);
        assert.ok(Math.abs(offset() - neutral) < .055, name + ' excess head lean ' + (offset() - neutral));
      }
    }
  });
}
