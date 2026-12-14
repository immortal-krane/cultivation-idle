import { Euler, Matrix4, Quaternion, Vector3 } from 'three';

// The two Warrior masters share a 1.9 m, Y-up rest pose and one painted
// material for skin, hair and clothing. glTF defaults to solid metal.
export function preparePlayer(doc) {
  const root = doc.getRoot();
  for (const material of root.listMaterials()) {
    material.setMetallicFactor(0).setRoughnessFactor(0.8);
  }
  for (const mesh of root.listMeshes()) {
    for (const part of mesh.listPrimitives()) {
      if (part.getMaterial()?.getName() === 'Warrior1_matmat') mendFrontPanel(part);
    }
  }
  correctPosture(root);
  for (const clip of root.listAnimations()) {
    fitShoulders(root, clip);
    if (['SwordDraw', 'SwordSheathe'].includes(clip.getName())) fitContact(root, clip);
  }
}

// The belt can pivot while the hand is on it. Key the belt socket in
// pelvis space over the short contact interval, preserving the hand motion.
function fitContact(root, clip) {
  const channels = clip.listChannels();
  const track = (name, path) => channels.find(c => c.getTargetNode().getName() === name &&
    c.getTargetPath() === path)?.getSampler();
  const hand = root.listNodes().find(n => n.getName() === 'SwordHand');
  const hip = root.listNodes().find(n => n.getName() === 'SwordHip');
  const time = track('Hips', 'rotation')?.getInput();
  const position = track('SwordHip', 'translation'), rotation = track('SwordHip', 'rotation');
  if (!hand || !hip || !time || !position || !rotation) return;
  const count = time.getCount();
  const p = position.getOutput(), q = rotation.getOutput();
  if (p.getCount() !== 2 || q.getCount() !== 2) return;
  const positions = p.clone().setArray(new Float32Array(count * 3));
  const rotations = q.clone().setArray(new Float32Array(count * 4));
  const chain = [];
  for (let n = hand; n !== hip.getParentNode(); n = n.getParentNode()) {
    if (!n) return;
    chain.unshift(n);
  }
  const draw = clip.getName() === 'SwordDraw';
  const female = root.listMaterials().some(m => m.getName() === 'Warrior2_matmat');
  const contact = draw ? .35 : female ? .70 : .76;
  for (let i = 0; i < count; i++) {
    const pose = new Matrix4();
    for (const n of chain) {
      const key = (path, rest) => {
        const data = track(n.getName(), path)?.getOutput();
        return data ? data.getElement(data.getCount() === count ? i : 0, []) : rest;
      };
      pose.multiply(new Matrix4().compose(new Vector3().fromArray(key('translation', n.getTranslation())),
        new Quaternion().fromArray(key('rotation', n.getRotation())), new Vector3().fromArray(n.getScale())));
    }
    const at = new Vector3().fromArray(p.getElement(0, []));
    const angle = new Quaternion().fromArray(q.getElement(0, []));
    const grip = new Vector3().setFromMatrixPosition(pose);
    const phase = i / (count - 1);
    const t = Math.max(0, 1 - Math.abs(phase - contact) / .085);
    const blend = t * t * (3 - 2 * t) * Math.min(1, .13 / Math.max(.001, grip.distanceTo(at)));
    positions.setElement(i, at.lerp(grip, blend).toArray());
    rotations.setElement(i, angle.slerp(new Quaternion().setFromRotationMatrix(pose), blend).normalize().toArray());
  }
  position.setInput(time).setOutput(positions);
  rotation.setInput(time).setOutput(rotations);
}

// Several clips share the same source keys. Edit a private copy and drop
// the old accessor only after its last sampler releases it.
function transformKeys(sampler, transform) {
  const source = sampler.getOutput();
  const output = source.clone().setArray(source.getArray().slice());
  for (let i = 0; i < output.getCount(); i++) {
    output.setElement(i, transform(source.getElement(i, []), i).toArray());
  }
  sampler.setOutput(output);
  if (source.listParents().every(p => p.propertyType === 'Root')) source.dispose();
}

function rotations(clip) {
  return new Map(clip.listChannels().filter(c => c.getTargetPath() === 'rotation')
    .map(c => [c.getTargetNode().getName(), c.getSampler()]));
}

// Some gestures still use the source skeleton's retracted shoulders. Ease
// the clavicle forward in chest space without rotating the arm with it.
export function fitShoulders(root, clip) {
  const tracks = rotations(clip);
  const joints = root.listSkins()[0].listJoints();
  for (const side of ['Left', 'Right']) {
    const arm = tracks.get(side + 'Arm'), shoulder = tracks.get(side + 'Shoulder');
    if (!arm || !shoulder) continue;
    const joint = joints.find(b => b.getName() === side + 'Arm');
    const chest = new Quaternion().fromArray(joint.getParentNode().getParentNode().getWorldRotation());
    const axis = new Vector3().fromArray(joint.getTranslation()).normalize();
    const correction = [];
    const keys = shoulder.getOutput();
    for (let i = 0; i < keys.getCount(); i++) {
      const q = new Quaternion().fromArray(keys.getElement(i, []));
      const before = axis.clone().applyQuaternion(q).applyQuaternion(chest);
      const after = before.clone();
      if (before.z < -.16) {
        after.z = 0;
        after.normalize();
        after.z = -.16 - .13 * Math.tanh((-before.z - .16) / .13);
        after.normalize();
      }
      const adjust = new Quaternion().setFromUnitVectors(before, after);
      correction.push(chest.clone().invert().multiply(adjust).multiply(chest));
    }
    if (correction.every(q => Math.abs(q.w) > .999999)) continue;
    transformKeys(shoulder, (v, i) => new Quaternion().fromArray(v).premultiply(correction[i]).normalize());
    // Constant tracks can have only two samples even on a long clip.
    const times = shoulder.getInput();
    let k = 0;
    transformKeys(arm, (v, i) => {
      const t = arm.getInput().getScalar(i);
      while (k + 1 < correction.length - 1 && times.getScalar(k + 1) < t) k++;
      const q = correction[k].clone();
      if (k + 1 < correction.length) {
        const f = (t - times.getScalar(k)) / (times.getScalar(k + 1) - times.getScalar(k));
        q.slerp(correction[k + 1], Math.max(0, Math.min(1, f)));
      }
      return q.invert().multiply(new Quaternion().fromArray(v)).normalize();
    });
  }
}

// Measure the mismatch once against this skeleton's own rest pose. Apply
// constant local rotations so breathing, turns and arm swing survive.
function correctPosture(root) {
  const bones = new Map(root.listSkins()[0].listJoints().map(j => [j.getName(), j]));
  const hips = bones.get('Hips');
  const sashWidth = root.listMaterials().some(m => m.getName() === 'Warrior2_matmat') ? .175 : .165;
  const waist = new Vector3(sashWidth, .208, 0).sub(new Vector3().fromArray(hips.getWorldTranslation()));
  const parent = new Quaternion().fromArray(hips.getParentNode().getWorldRotation());
  const idle = rotations(root.listAnimations().find(a => a.getName() === 'Idle'));
  const rest = name => new Quaternion().fromArray(bones.get(name).getRotation());
  // Snapshot before processing Idle itself so clip order cannot affect the offsets.
  const reference = new Map([...idle].map(([name, sampler]) => [name, sampler.getOutput().getElement(0, [])]));
  const start = name => new Quaternion().fromArray(reference.get(name));
  const offsets = new Map();
  function aim(name, target) {
    offsets.set(name, target.multiply(start(name).invert()));
  }

  // Remove the tilt while retaining the stance's turn.
  const pelvis = rest('Hips').invert().multiply(start('Hips'));
  const heading = new Euler().setFromQuaternion(pelvis, 'YXZ').y;
  const upright = new Quaternion().setFromEuler(new Euler(.035, heading, 0, 'YXZ'));
  const level = rest('Hips').multiply(upright);
  const tilt = start('Hips').invert().multiply(level);
  aim('Spine', rest('Spine'));
  for (const name of ['Spine1', 'Spine2', 'Neck']) aim(name, rest(name));

  function alignArm(side, angle) {
    const shoulder = side + 'Shoulder';
    const arm = side + 'Arm';
    // Reset the clavicle, then bring the upper arm down from the A-pose.
    const drop = new Quaternion().setFromEuler(new Euler(.28, 0, side === 'Left' ? -angle : angle));
    const socket = rest(shoulder);
    aim(shoulder, socket.clone());
    aim(arm, socket.clone().invert().multiply(drop).multiply(socket).multiply(rest(arm)));
  }

  for (const clip of root.listAnimations()) {
    const gesture = ['Talk', 'Kneel', 'Lift', 'Flinch'].includes(clip.getName());
    if (!gesture && !['Idle', 'Stand', 'Walk', 'Run'].includes(clip.getName())) continue;
    const tracks = rotations(clip);
    // Leave room for the authored lean and recoil in gestures. Cancel
    // the pelvis change on both sockets to keep the feet in place.
    const adjust = gesture ? new Quaternion().slerp(tilt, .48) : tilt;
    const undo = adjust.clone().invert();
    transformKeys(tracks.get('Hips'), v => new Quaternion().fromArray(v).multiply(adjust).normalize());
    for (const side of ['Left', 'Right']) {
      const leg = side + 'UpLeg';
      const socket = clip.listChannels().find(c =>
        c.getTargetNode().getName() === leg && c.getTargetPath() === 'translation');
      transformKeys(socket.getSampler(), v => new Vector3().fromArray(v).applyQuaternion(undo));
      transformKeys(tracks.get(leg), v => new Quaternion().fromArray(v).premultiply(undo).normalize());
    }
    if (gesture) continue;
    for (const [name, sampler] of tracks) {
      if (/^(Left|Right)(Index|Middle|Ring|Pinky|Thumb)[123]$/.test(name)) {
        transformKeys(sampler, v => new Quaternion().fromArray(v).slerp(rest(name), .68));
      }
    }
    for (const side of ['Left', 'Right']) {
      // Leave room for the trailing hand to clear the flared robe.
      const left = side === 'Left';
      const drop = { Walk: left ? .105 : .08, Run: left ? .18 : .37 };
      alignArm(side, drop[clip.getName()] ?? (left ? .25 : .105));
    }
    fitBelt(clip, tracks, waist, parent);
    for (const [name, correction] of offsets) {
      transformKeys(tracks.get(name), v => new Quaternion().fromArray(v).premultiply(correction).normalize());
    }
  }
}

// The first band is 23 cm from the grip. Keep it at the sash while the
// pelvis pitches forward during a sprint. Preserve the turn of the waist.
function fitBelt(clip, tracks, waist, parent) {
  const hips = tracks.get('Hips');
  const position = clip.listChannels().find(c =>
    c.getTargetNode().getName() === 'SwordHip' && c.getTargetPath() === 'translation').getSampler();
  const rotation = tracks.get('SwordHip');
  const keys = hips.getOutput();
  const positions = position.getOutput().clone().setArray(new Float32Array(keys.getCount() * 3));
  const rotations = rotation.getOutput().clone().setArray(new Float32Array(keys.getCount() * 4));
  const carry = new Quaternion().setFromEuler(new Euler(-Math.PI / 2 - .23, -.14, 0, 'YXZ'));
  for (let i = 0; i < keys.getCount(); i++) {
    const pose = new Quaternion().fromArray(keys.getElement(i, [])).premultiply(parent);
    const yaw = new Euler().setFromQuaternion(pose, 'YXZ').y;
    const local = pose.invert().multiply(new Quaternion().setFromEuler(new Euler(0, yaw, 0))).multiply(carry);
    const band = waist.clone().sub(new Vector3(0, .23, 0).applyQuaternion(local));
    positions.setElement(i, band.toArray());
    rotations.setElement(i, local.normalize().toArray());
  }
  position.setInput(hips.getInput()).setOutput(positions);
  rotation.setInput(hips.getInput()).setOutput(rotations);
}

// A triangle on the male under-robe samples the green outer layer. Reuse
// the white panel's UVs at its three coincident seam vertices. Match by
// rest position and UV island so unrelated folds and replacement meshes stay intact.
function mendFrontPanel(part) {
  const pos = part.getAttribute('POSITION');
  const uv = part.getAttribute('TEXCOORD_0');
  const normals = part.getAttribute('NORMAL');
  const panel = new Map();
  const seam = new Map();
  for (let i = 0; i < pos.getCount(); i++) {
    const xyz = pos.getElement(i, []);
    const [x, y, z] = xyz;
    if (z < .13 || x < -.065 || x > .01) continue;
    if (y > -.16 && y < -.1 && x < 0) {
      // Flatten the isolated inverted highlight along the central fold.
      const normal = new Vector3().fromArray(normals.getElement(i, []));
      normal.lerp(new Vector3(0, 0, 1), .8).normalize();
      normals.setElement(i, normal.toArray());
    }
    if (y < -.01 || y > .04) continue;
    const [u,v] = uv.getElement(i, []);
    if (u > .74 && u < .76 && v > .34 && v < .36) panel.set(xyz.join(), i);
    if (u > .32 && u < .34 && v > .54 && v < .55) seam.set(i, xyz.join());
  }
  const indices = part.getIndices().getArray();
  for (let i = 0; i < indices.length; i += 3) {
    if (!seam.has(indices[i])) continue;
    const corners = [0, 1, 2].map(k => panel.get(seam.get(indices[i + k])));
    if (corners.every(index => index !== undefined)) indices.set(corners, i);
  }
}
