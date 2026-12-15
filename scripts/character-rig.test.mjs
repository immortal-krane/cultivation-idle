import { test, vi } from 'vitest';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { Matrix4, Quaternion, Ray, Vector3 } from 'three';
import { prepareCharacter } from './character-rig.mjs';

// Every model in the cast is read and posed: longer than a unit test's five seconds on a busy machine.
vi.setConfig({ testTimeout: 120_000 });

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

test('crowd rigs stand upright on level shoes and finish each stride in the starting pose', async () => {
  for (const folder of ['cast', 'townsfolk', 'children']) {
    for (const file of readdirSync('art/models/' + folder).filter(f => f.endsWith('.glb'))) {
      const name = folder + '/' + file.slice(0, -4);
      const doc = await io.read('art/models/' + name + '.glb');
      const root = doc.getRoot();
      const skin = root.listSkins()[0], joints = skin.listJoints();
      const rest = joints.map(j => j.getRotation().slice());
      prepareCharacter(doc, name);
      assert.deepEqual(joints.map(j => j.getRotation()), rest, name);
      const clips = new Map(root.listAnimations().map(c => [c.getName(), c]));
      for (const c of clips.get('Stand').listChannels()) {
        if (c.getTargetPath() === 'rotation') c.getTargetNode().setRotation(c.getSampler().getOutput().getElement(0, []));
      }
      for (const joint of ['Head', ...(clips.has('Stroll') ? ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'] : [])]) {
        const bone = joints.find(j => j.getName() === joint);
        const bind = new Matrix4().fromArray(skin.getInverseBindMatrices().getElement(joints.indexOf(bone), []));
        const pose = new Matrix4().fromArray(bone.getWorldMatrix()).multiply(bind);
        assert.ok(new Vector3(0, 1, 0).transformDirection(pose).y > .999, name + ' ' + joint);
      }
      for (const gait of ['Walk', 'Run']) for (const channel of clips.get(gait).listChannels()) {
        const data = channel.getSampler().getOutput();
        const start = data.getElement(0, []), end = data.getElement(data.getCount() - 1, []);
        const gap = channel.getTargetPath() === 'rotation'
          ? new Quaternion(...start).normalize().angleTo(new Quaternion(...end).normalize())
          : new Vector3(...start).distanceTo(new Vector3(...end));
        assert.ok(gap < .002, name + ' ' + gait + ' ' + channel.getTargetNode().getName());
      }
    }
  }
});

test('the yeti keeps its painted fur without emitting the same texture as light', async () => {
  const doc = await io.read('art/models/monsters/yetiElder.glb');
  prepareCharacter(doc, 'monsters/yetiElder');
  const material = doc.getRoot().listMaterials()[0];
  assert.ok(material.getBaseColorTexture());
  assert.equal(material.getMetallicFactor(), 0);
  assert.equal(material.getEmissiveTexture(), null);
});

test('a running robe shares the stride without pulling one edge across the legs', async () => {
  for (const name of ['player-male', 'player-female', 'townsfolk/oldWoman', 'townsfolk/sectElder', 'townsfolk/teaMaster']) {
    const doc = await io.read('art/models/' + name + '.glb');
    const root = doc.getRoot();
    const skin = root.listSkins()[0], bones = skin.listJoints();
    const run = root.listAnimations().find(a => a.getName() === 'Run');
    const bind = bones.map((_, i) => new Matrix4().fromArray(skin.getInverseBindMatrices().getElement(i, [])));
    const part = root.listMeshes()[0].listPrimitives()[0];
    const position = part.getAttribute('POSITION'), index = part.getIndices().getArray();
    const floor = position.getMin([])[1], height = position.getMax([])[1] - floor;
    const rest = Array.from({ length: position.getCount() }, (_, i) => new Vector3().fromArray(position.getElement(i, [])));
    const posed = rest.map(() => new Vector3());
    prepareCharacter(doc, name);
    const js = rest.map((_, i) => part.getAttribute('JOINTS_0').getElement(i, []));
    const ws = rest.map((_, i) => part.getAttribute('WEIGHTS_0').getElement(i, []));
    for (const weights of ws) {
      assert.ok(weights.every(w => w >= 0) && Math.abs(weights.reduce((a, b) => a + b) - 1) < .001, name);
    }
    const temp = new Vector3();
    let peak = 0, stride = 0;
    const foot = bones.find(b => b.getName() === 'LeftFoot');
    const phases = Array.from({ length: 17 }, (_, i) => i / 16);
    if (name === 'player-female') phases.push(.6);
    for (const phase of phases) {
      for (const c of run.listChannels()) {
        const data = c.getSampler().getOutput();
        const v = data.getElement(Math.round((data.getCount() - 1) * phase), []);
        if (c.getTargetPath() === 'rotation') c.getTargetNode().setRotation(v);
        if (c.getTargetPath() === 'translation') c.getTargetNode().setTranslation(v);
      }
      const pose = bones.map((b, i) => new Matrix4().fromArray(b.getWorldMatrix()).multiply(bind[i]));
      stride = Math.max(stride, Math.abs(foot.getWorldTranslation()[2]) / height);
      for (let i = 0; i < rest.length; i++) {
        posed[i].set(0, 0, 0);
        for (let k = 0; k < 4; k++) if (ws[i][k]) {
          posed[i].addScaledVector(temp.copy(rest[i]).applyMatrix4(pose[js[i][k]]), ws[i][k]);
        }
      }
      if (phase === .6) {
        // Look through the patch in the standalone Run capture. The first
        // surface must be the outer panel, not the back of the bent calf.
        const direction = new Vector3(.42, -.05, -1).normalize();
        for (const x of [.128, .139, .15]) {
          const ray = new Ray(new Vector3(x, -.27, .22).sub(direction), direction);
          let closest = Infinity, front = false;
          for (let i = 0; i < index.length; i += 3) {
            const a = index[i], b = index[i + 1], c = index[i + 2];
            if (!ray.intersectTriangle(posed[a], posed[b], posed[c], false, temp)) continue;
            const distance = temp.distanceTo(ray.origin);
            if (distance >= closest) continue;
            closest = distance;
            front = rest[a].z > .1 && rest[b].z > .1 && rest[c].z > .1;
          }
          assert.ok(front, 'calf visible through robe at ' + x);
        }
      }
      for (let i = 0; i < index.length; i++) {
        const a = index[i], b = index[i % 3 === 2 ? i - 2 : i + 1];
        if (rest[a].y > floor + height * .52) continue;
        peak = Math.max(peak, (posed[a].distanceTo(posed[b]) - rest[a].distanceTo(rest[b])) / height);
      }
    }
    assert.ok(stride > .12, name + ' lost its stride');
    assert.ok(peak < .10, name + ' overstretched edge ' + peak);
  }
});

test('each youth breathes in Stand with a stationary lower body', async () => {
  for (const name of ['childBoy', 'childGirl', 'youthMale', 'youthFemale']) {
    const doc = await io.read('art/models/children/' + name + '.glb');
    prepareCharacter(doc, 'children/' + name);
    const stand = doc.getRoot().listAnimations().find(a => a.getName() === 'Stand');
    const rotations = new Map(stand.listChannels().filter(c => c.getTargetPath() === 'rotation')
      .map(c => [c.getTargetNode().getName(), c.getSampler().getOutput()]));
    for (const bone of ['Spine', 'LeftFoot', 'RightFoot']) {
      const keys = rotations.get(bone);
      const first = keys.getElement(0, []);
      const end = keys.getElement(keys.getCount() - 1, []);
      const middle = keys.getElement(Math.floor(keys.getCount() / 2), []);
      assert.deepEqual(first, end);
      if (bone === 'Spine') assert.notDeepEqual(first, middle);
      else assert.deepEqual(first, middle);
    }
  }
});

test('both front panels clear the knee without moving boots, torso or centre seam', async () => {
  for (const name of ['player-female', 'player-male']) {
    const doc = await io.read('art/models/' + name + '.glb');
    const pos = doc.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('POSITION');
    const original = pos.getArray().slice();
    prepareCharacter(doc, name);
    const clearance = [0, 0];
    for (let i = 0; i < pos.getCount(); i++) {
      const [x, y, z] = pos.getElement(i, []);
      const change = z - original[3 * i + 2];
      if (!change) continue;
      assert.ok(change > 0 && change < .03 && y > -.6 && y < -.09 && z > .1);
      if (Math.abs(x) < .01) assert.ok(change < .003);
      const side = x > 0 ? 0 : 1;
      clearance[side] = Math.max(clearance[side], change);
    }
    assert.ok(clearance.every(gap => gap > .02), name + ' needs clearance on both knees');
  }
});

test('shoulders stay beside the chest through the cast, townsfolk and player motions', async () => {
  const names = ['player-male', 'player-female'];
  for (const folder of ['cast', 'townsfolk', 'children']) {
    for (const file of readdirSync('art/models/' + folder).filter(f => f.endsWith('.glb')))
      names.push(folder + '/' + file.slice(0, -4));
  }
  for (const name of names) {
    const doc = await io.read('art/models/' + name + '.glb');
    prepareCharacter(doc, name);
    const root = doc.getRoot(), joints = root.listSkins()[0].listJoints();
    for (const side of ['Left', 'Right']) {
      const arm = joints.find(j => j.getName() === side + 'Arm');
      const socket = arm.getParentNode();
      const chest = new Quaternion().fromArray(socket.getParentNode().getWorldRotation());
      const axis = new Vector3().fromArray(arm.getTranslation()).normalize();
      for (const clip of root.listAnimations()) {
        const channel = clip.listChannels().find(c => c.getTargetNode() === socket && c.getTargetPath() === 'rotation');
        if (!channel) continue;
        const keys = channel.getSampler().getOutput();
        for (let i = 0; i < keys.getCount(); i++) {
          const q = new Quaternion().fromArray(keys.getElement(i, []));
          const dir = axis.clone().applyQuaternion(q).applyQuaternion(chest);
          const label = [name, side, clip.getName(), i].join(' ');
          assert.ok(dir.z > -.32, label + ' shoulder pulled back ' + dir.z);
          if (clip.getName() === 'Stand') {
            assert.ok((side === 'Left' ? dir.x : -dir.x) > .75, label + ' folded inward');
          }
        }
      }
    }
  }
});
