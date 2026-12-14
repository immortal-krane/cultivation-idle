import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { fitShoulders, preparePlayer } from '../unity/tools/player-surface.mjs';

// Both importers work from the same unchanged masters, before simplification or compression.
export function prepareCharacter(doc, name) {
  const root = doc.getRoot();
  if (!root.listSkins().length) return;
  if (/^player-(male|female)$/.test(name)) preparePlayer(doc);
  else if (/^(cast|townsfolk|children)\//.test(name)) {
    fitStance(doc, name);
    // Disciples use the player's sword motions outside the crowd stance.
    for (const clip of root.listAnimations()) {
      if (clip.getName().startsWith('Sword')) fitShoulders(root, clip);
    }
  }
  if (name.startsWith('children/')) breathe(root);
  if (name === 'monsters/sandQueen') carryTrain(root);
  let longRobe = false;
  for (const node of root.listNodes()) {
    if (!node.getMesh() || !node.getSkin()) continue;
    const bones = node.getSkin().listJoints().map(b => b.getName());
    for (const part of node.getMesh().listPrimitives()) if (fitHem(part, bones, name)) longRobe = true;
  }
  if (longRobe && /^(cast|townsfolk)\//.test(name)) shortenStride(root);
  for (const m of root.listMaterials()) {
    if (m.getBaseColorTexture() && !m.getMetallicRoughnessTexture()) m.setMetallicFactor(0);
    // The yeti's fur was exported as its own full-strength light source.
    if (name === 'monsters/yetiElder' && m.getEmissiveTexture() === m.getBaseColorTexture()) {
      m.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]);
    }
  }
  for (const clip of root.listAnimations()) {
    if (/^(Walk|Run|Stroll|Idle|Stand|Wait|Talk|Sit|SitTalk|Crouch)$/.test(clip.getName())) closeLoop(clip);
  }
}

// The four youth masters store one still pose repeated for a second. Only
// animate a genuinely static Stand, so a future authored idle wins.
function breathe(root) {
  const stand = root.listAnimations().find(a => a.getName() === 'Stand');
  if (!stand || stand.listSamplers().some(s => {
    const keys = s.getOutput(), values = keys.getArray(), n = keys.getElementSize();
    return values.some((v, i) => v !== values[i % n]);
  })) return;
  const times = Float32Array.from({ length: 97 }, (_, i) => i / 30);
  const pitch = new Map([['Spine01', -.013], ['Spine', -.012], ['neck', .016]]);
  for (const c of stand.listChannels()) {
    const amount = pitch.get(c.getTargetNode().getName());
    if (!amount || c.getTargetPath() !== 'rotation') continue;
    const s = c.getSampler(), input = s.getInput(), output = s.getOutput();
    const rest = new Quaternion().fromArray(output.getElement(0, []));
    const keys = output.clone().setArray(new Float32Array(times.length * 4));
    for (let i = 0; i < times.length; i++) {
      const inhale = .5 - .5 * Math.cos(2 * Math.PI * i / (times.length - 1));
      const tilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), amount * inhale);
      keys.setElement(i, rest.clone().multiply(tilt).normalize().toArray());
    }
    s.setInput(input.clone().setArray(times)).setOutput(keys);
    for (const data of [input, output]) if (data.listParents().every(p => p.propertyType === 'Root')) data.dispose();
  }
}

// Distribute small end-to-start mismatches over the stride. Never edit shared
// keys in place, or change the timing of a gesture, landing or attack.
function closeLoop(clip) {
  for (const sampler of clip.listSamplers()) {
    const keys = sampler.getOutput(), times = sampler.getInput();
    const last = keys.getCount() - 1;
    if (last < 1 || sampler.getInterpolation() !== 'LINEAR') continue;
    const rotation = keys.getType() === 'VEC4';
    if (!rotation && keys.getType() !== 'VEC3') continue;
    const read = i => (rotation ? new Quaternion() : new Vector3()).fromArray(keys.getElement(i, []));
    const first = read(0), end = read(last);
    if (rotation ? first.angleTo(end) < .001 : first.distanceTo(end) < .0001) continue;
    const out = keys.clone().setArray(keys.getArray().slice());
    const start = times.getScalar(0), length = times.getScalar(last) - start;
    const delta = rotation ? end.invert().multiply(first) : first.sub(end);
    for (let i = 1; i <= last; i++) {
      const t = (times.getScalar(i) - start) / length;
      const value = rotation ? read(i).multiply(new Quaternion().slerp(delta, t)).normalize() : read(i).addScaledVector(delta, t);
      out.setElement(i, value.toArray());
    }
    sampler.setOutput(out);
    if (keys.listParents().every(p => p.propertyType === 'Root')) keys.dispose();
  }
}

// Measure each bone in the standing clip relative to the painted mesh. A
// rotation in bone space preserves the rest of the motion in every clip.
function fitStance(doc, name) {
  const root = doc.getRoot();
  const stand = root.listAnimations().find(a => a.getName() === 'Stand');
  const skin = root.listSkins()[0], joints = skin.listJoints();
  if (!stand || !skin.getInverseBindMatrices()) return;
  const original = new Map();
  for (const channel of stand.listChannels()) {
    if (channel.getTargetPath() !== 'rotation') continue;
    const bone = channel.getTargetNode();
    original.set(bone, bone.getRotation().slice());
    bone.setRotation(channel.getSampler().getOutput().getElement(0, []));
  }

  const corrections = new Map();
  const counter = new Map();
  function align(boneName, level) {
    const bone = joints.find(j => j.getName().split(':').pop() === boneName);
    if (!original.has(bone)) return;
    const inverse = new Matrix4().fromArray(skin.getInverseBindMatrices().getElement(joints.indexOf(bone), []));
    const bind = new Quaternion().setFromRotationMatrix(new Matrix4().extractRotation(inverse));
    const current = new Quaternion().fromArray(bone.getWorldRotation());
    const pose = current.clone().multiply(bind);
    const goal = level(new Euler().setFromQuaternion(pose, 'YXZ'), bind);
    const offset = current.invert().multiply(goal).multiply(bind.invert()).normalize();
    corrections.set(bone, offset);
    // A child (especially a toe) must be measured after its parent's correction.
    bone.setRotation(new Quaternion().fromArray(bone.getRotation()).multiply(offset).toArray());
  }

  const crowdRig = root.listAnimations().some(a => a.getName() === 'Stroll');
  if (crowdRig) {
    // Retargeting copied the same swept-back clavicles onto very different
    // chests. Fit the sockets in the bind frame, not the old animation frame.
    const aim = new Map();
    for (const bone of joints) aim.set(bone.getName(), new Quaternion().fromArray(bone.getWorldRotation()));
    let yaw;
    align('Hips', angles => {
      yaw = Math.max(-.24, Math.min(.24, angles.y));
      return new Quaternion().setFromEuler(new Euler(.035, yaw, 0, 'YXZ'));
    });
    const pelvis = joints.find(b => b.getName() === 'Hips');
    // Counter-rotate both thigh sockets so correcting the waist cannot
    // displace a planted foot or alter the authored stride.
    if (corrections.has(pelvis)) for (const child of pelvis.listChildren()) {
      if (!/^(Left|Right)UpLeg$/.test(child.getName())) continue;
      const undo = corrections.get(pelvis).clone().invert();
      counter.set(child, undo);
      child.setRotation(undo.clone().multiply(new Quaternion().fromArray(child.getRotation())).toArray());
    }
    for (const [joint, pitch] of [['Spine02', .035], ['Spine01', .05], ['Spine', .075], ['neck', .085]]) {
      align(joint, angles => {
        yaw ??= Math.max(-.24, Math.min(.24, angles.y));
        return new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'));
      });
    }
    for (const side of ['Left', 'Right']) {
      const sign = side === 'Left' ? 1 : -1;
      const heading = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw);
      function point(joint, next, direction, fromBind) {
        const bone = joints.find(b => b.getName() === side + next);
        if (!bone) return;
        align(side + joint, (_, bind) => {
          const source = fromBind ? bind.clone().invert() : aim.get(side + joint);
          const axis = new Vector3().fromArray(bone.getTranslation()).normalize().applyQuaternion(source);
          const goal = direction.normalize().applyQuaternion(heading);
          return new Quaternion().setFromUnitVectors(axis, goal).multiply(source).multiply(bind);
        });
      }
      point('Shoulder', 'Arm', new Vector3(sign, -.09, -.065), true);
      point('Arm', 'ForeArm', new Vector3(sign * .32, -1, -.06), false);
      point('ForeArm', 'Hand', new Vector3(sign * .11, -1, .33), false);
    }
  }
  align('Head', () => new Quaternion());
  // The adult crowd's retargeted stance can point the toes up by 56 degrees.
  // Keep the turn of each shoe. The children have a different gait and bind pose.
  if (crowdRig) {
    for (const side of ['Left', 'Right']) {
      for (const joint of ['Foot', 'ToeBase']) {
        align(side + joint, angles => new Quaternion().setFromEuler(new Euler(0, angles.y, 0, 'YXZ')));
      }
    }
  }
  for (const [bone, rotation] of original) bone.setRotation(rotation);
  for (const clip of root.listAnimations()) for (const channel of clip.listChannels()) {
    const undo = counter.get(channel.getTargetNode());
    const translate = undo && channel.getTargetPath() === 'translation';
    if (!translate && channel.getTargetPath() !== 'rotation') continue;
    // The disciples' authored sword clips were fitted to their own hand and belt sockets.
    if (clip.getName().startsWith('Sword') && channel.getTargetNode().getName() !== 'Head') continue;
    const offset = corrections.get(channel.getTargetNode());
    if (!offset && !undo) continue;
    const sampler = channel.getSampler(), keys = sampler.getOutput();
    if (sampler.getInterpolation() === 'CUBICSPLINE') throw new Error(name + ': unsupported cubic rotation');
    const out = keys.clone().setArray(keys.getArray().slice());
    for (let i = 0; i < keys.getCount(); i++) {
      const key = keys.getElement(i, []);
      if (translate) out.setElement(i, new Vector3().fromArray(key).applyQuaternion(undo).toArray());
      else {
        const rotation = new Quaternion().fromArray(key);
        if (undo) rotation.premultiply(undo);
        if (offset) rotation.multiply(offset);
        out.setElement(i, rotation.normalize().toArray());
      }
    }
    sampler.setOutput(out);
    if (keys.listParents().every(p => p.propertyType === 'Root')) keys.dispose();
  }
}

// Smooth the join between the legs along the cloth itself. Across a sealed
// hem retargeting can switch from one shin to the other in a single edge.
// Follow triangle neighbours, including duplicate UV seams, never through
// empty space to an unrelated boot or the other side of a split garment.
function fitHem(part, bones, name) {
  // The queen's train reaches the floor. The yeti's fur also bridges
  // forearm and shin, outside a human figure's elbow span.
  const train = name === 'monsters/sandQueen';
  const fur = name === 'monsters/yetiElder';
  const pos = part.getAttribute('POSITION'), joints = part.getAttribute('JOINTS_0');
  const weights = part.getAttribute('WEIGHTS_0'), index = part.getIndices()?.getArray();
  if (!joints || !weights || !index) return;
  const leg = bones.map(b => /^(Left|Right)(UpLeg|Leg|Foot|Toe)/.test(b));
  const side = bones.map((b, i) => leg[i] ? (b.startsWith('Left') ? 1 : -1) : 0);
  const floor = pos.getMin([])[1], height = pos.getMax([])[1] - floor;
  if (!(height > 0)) return;
  const weld = new Map(), corners = [], vertices = [];
  for (let i = 0; i < pos.getCount(); i++) {
    const xyz = pos.getElement(i, []);
    const y = (xyz[1] - floor) / height;
    if (y > .86) continue;
    const key = xyz.map(v => Math.round(v / height * 1e5)).join();
    let v = weld.get(key);
    if (!v) {
      const js = joints.getElement(i, []), ws = weights.getElement(i, []);
      const lean = ws.reduce((s, w, k) => s + w * side[js[k]], 0);
      const influence = new Float32Array(bones.length);
      js.forEach((j, k) => influence[j] += ws[k]);
      v = { y, lean, influence, xyz, copies: [], near: new Map(), distance: Infinity };
      vertices.push(v);
      weld.set(key, v);
    }
    corners[i] = v;
    v.copies.push(i);
  }

  const queue = [], seams = new Set();
  for (let i = 0; i < index.length; i++) {
    const a = corners[index[i]], b = corners[index[i % 3 === 2 ? i - 2 : i + 1]];
    if (!a || !b || a === b || a.near.has(b)) continue;
    const d = Math.hypot(...a.xyz.map((x, k) => x - b.xyz[k])) / height;
    a.near.set(b, d);
    b.near.set(a, d);
    // A single vertex pinned to the wrong bone makes a long spike at
    // elbows and knees. Limit the correction to abrupt weight changes.
    if (fur || train || (Math.min(a.y, b.y) > .08 && Math.max(Math.abs(a.xyz[0]), Math.abs(b.xyz[0])) < height * .32)) {
      let jump = 0;
      for (let k = 0; k < bones.length; k++) jump += Math.abs(a.influence[k] - b.influence[k]);
      if (jump > .50 || ((fur || train) && a.y < .55)) { seams.add(a); seams.add(b); }
    }
    if (a.lean * b.lean <= 0 && Math.abs(a.lean - b.lean) > .04 && a.y < .45) {
      for (const v of [a, b]) if (v.distance > 0) { v.distance = 0; queue.push(v); }
    }
  }
  if (!queue.length && !seams.size) return;
  for (const a of queue) for (const [b, d] of a.near) {
    const next = a.distance + d;
    if (next < .17 && next < b.distance) { b.distance = next; queue.push(b); }
  }

  const cloth = vertices.filter(v => (v.distance < .17 && v.y < .51) || seams.has(v));
  const active = bones.flatMap((_, i) => vertices.some(v => v.influence[i]) ? [i] : []);
  const hips = bones.indexOf('Hips'), left = bones.indexOf('LeftUpLeg'), right = bones.indexOf('RightUpLeg');
  if (hips < 0 || left < 0 || right < 0) return;
  for (const i of [hips, left, right]) if (!active.includes(i)) active.push(i);
  if (name.startsWith('player-')) {
    for (const v of vertices) {
      const [x, y, z] = v.xyz;
      if (v.y < .19 || v.y >= .45 || z <= .10) continue;
      // Give the knee clearance under the knee-length outer panels even
      // when the calf folds back. Keep the boots and under-robe in place.
      const bulge = Math.max(0, 1 - ((v.y - .32) / .13) ** 2);
      const edge = Math.min(1, (z - .10) / .055, Math.abs(x) / .09);
      for (const i of v.copies) pos.setElement(i, [x, y, z + .026 * bulge * bulge * edge]);
    }
  }
  for (const v of cloth) {
    // The central fold is suspended from the waist and both thighs. Let it
    // follow the knees progressively toward the outside of the robe.
    const t = Math.min(1, v.distance / .12);
    const hold = v.y >= .51 || fur ? 0 : (1 - t * t * (3 - 2 * t)) * Math.min(1, (.51 - v.y) / .09);
    for (const j of active) v.influence[j] *= 1 - hold;
    v.influence[hips] += hold * .22;
    v.influence[left] += hold * .39;
    v.influence[right] += hold * .39;
    v.original = v.influence.slice();
    v.next = v.influence.slice();
  }
  for (let pass = 0; pass < (train || fur ? 72 : 24); pass++) {
    for (const v of cloth) {
      const pin = (train || fur) && v.y < .55 ? .003 : Math.min(.14, .012 + Math.pow(v.distance / .17, 5));
      let total = 0;
      for (const j of active) v.next[j] = 0;
      for (const [n, d] of v.near) {
        const w = 1 / Math.max(.004, d);
        for (const j of active) v.next[j] += w * n.influence[j];
        total += w;
      }
      for (const j of active) v.next[j] = (v.next[j] / total + v.original[j] * pin) / (1 + pin);
    }
    for (const v of cloth) [v.influence, v.next] = [v.next, v.influence];
  }
  for (const v of cloth) {
    // The train covers both feet. Fold toe weights into the corresponding
    // shin so the four-weight limit cannot swap feet across the centreline.
    if (train && v.y < .4) {
      for (const j of active) {
        if (!/(Foot|Toe)/.test(bones[j])) continue;
        const shin = bones.indexOf(side[j] > 0 ? 'LeftLeg' : 'RightLeg');
        v.influence[shin] += v.influence[j];
        v.influence[j] = 0;
      }
      v.influence[left] += v.influence[hips] * .5;
      v.influence[right] += v.influence[hips] * .5;
      v.influence[hips] = 0;
    }
    // The players have open front panels over separate knee meshes.
    // Let the embroidered outer edge ride the near thigh while the white
    // centre fold still shares the step. Fade the correction at the sash.
    if (name.startsWith('player-')) {
      const [x, , z] = v.xyz;
      const ramp = n => Math.min(1, Math.max(0, n));
      const follow = ramp((z - .075) / .065) * ramp((Math.abs(x) - .015) / .09)
        * ramp((.48 - v.y) / .09) * ramp((v.y - .18) / .07);
      for (const j of active) v.influence[j] *= 1 - follow;
      v.influence[x > 0 ? left : right] += follow;
    }
    const js = active.slice().sort((a, b) => v.influence[b] - v.influence[a]).slice(0, 4);
    if (js.length < 4) js.push(bones.findIndex((_, i) => !js.includes(i)));
    const sum = js.reduce((s, j) => s + v.influence[j], 0);
    for (const i of v.copies) {
      joints.setElement(i, js);
      weights.setElement(i, js.map(j => v.influence[j] / sum));
    }
  }
  if (name === 'player-female') {
    // The knee pivot sits forward of the trouser mesh. On a deep bend the
    // back of the calf swings through the robe. Spread the bend toward
    // the thigh, tapering to zero above the boot and at the front seam.
    for (const side of ['Left', 'Right']) {
      const shin = bones.indexOf(side + 'Leg'), thigh = bones.indexOf(side + 'UpLeg');
      if (shin < 0 || thigh < 0) continue;
      for (const v of vertices) {
        const [, y, z] = v.xyz;
        if (y <= -.64 || z >= .025 || v.y > .5) continue;
        const blend = .28 * Math.min(1, (.025 - z) / .09) * Math.min(1, (y + .64) / .18);
        for (const i of v.copies) {
          const js = joints.getElement(i, []), ws = weights.getElement(i, []);
          const a = js.indexOf(shin);
          if (a < 0 || !ws[a]) continue;
          const b = js.includes(thigh) ? js.indexOf(thigh) : ws.indexOf(0);
          if (b < 0) continue;
          js[b] = thigh;
          ws[b] += ws[a] * blend;
          ws[a] *= 1 - blend;
          joints.setElement(i, js);
          weights.setElement(i, ws);
        }
      }
    }
  }
  return cloth.some(v => v.distance === 0 && v.y < .24 && Math.abs(v.xyz[0]) < height * .06);
}

// A closed skirt cannot follow a sprinter's split. Keep the run timing,
// ankle orientation and the lower foot's height, shortening the leg swing.
function shortenStride(root) {
  const run = root.listAnimations().find(a => a.getName() === 'Run');
  if (!run) return;
  const bones = new Map(root.listSkins()[0].listJoints().map(b => [b.getName(), b]));
  const hips = bones.get('Hips');
  const tracks = new Map(run.listChannels().map(c => [c.getTargetNode().getName() + c.getTargetPath(), c.getSampler()]));
  const position = tracks.get('Hipstranslation');
  const legs = ['Left', 'Right'].map(side => ['UpLeg', 'Leg', 'Foot'].map(part => side + part));
  const names = legs.flat();
  if (!position || !hips || !names.every(n => bones.has(n) && tracks.has(n + 'rotation'))) return;
  const count = position.getInput().getCount();
  if (!names.every(n => tracks.get(n + 'rotation').getInput().getCount() === count)) return;
  const hipKeys = tracks.get('Hipsrotation')?.getOutput();
  if (hipKeys?.getCount() !== count) return;
  const read = (n, i) => new Quaternion().fromArray(tracks.get(n + 'rotation').getOutput().getElement(i, []));
  const copies = new Map();
  for (const key of ['Hipstranslation', ...names.map(n => n + 'rotation')]) {
    const src = tracks.get(key).getOutput();
    copies.set(key, src.clone().setArray(src.getArray().slice()));
  }
  for (let i = 0; i < count; i++) {
    const pelvis = new Quaternion().fromArray(hipKeys.getElement(i, []));
    let was = Infinity, now = Infinity;
    for (const [thigh, shin, foot] of legs) {
      const a = read(thigh, i), b = read(shin, i), c = read(foot, i);
      const stride = new Quaternion().fromArray(bones.get(thigh).getRotation()).slerp(a, .64);
      const knee = new Quaternion().fromArray(bones.get(shin).getRotation()).slerp(b, .68);
      const ankle = stride.clone().multiply(knee).invert().multiply(a).multiply(b).multiply(c);
      const height = (u, v) => new Vector3().fromArray(bones.get(foot).getTranslation()).applyQuaternion(v)
        .add(new Vector3().fromArray(bones.get(shin).getTranslation())).applyQuaternion(u)
        .add(new Vector3().fromArray(bones.get(thigh).getTranslation())).applyQuaternion(pelvis).y;
      was = Math.min(was, height(a, b));
      now = Math.min(now, height(stride, knee));
      for (const [n, q] of [[thigh, stride], [shin, knee], [foot, ankle]]) copies.get(n + 'rotation').setElement(i, q.normalize().toArray());
    }
    const pos = position.getOutput().getElement(i, []);
    pos[1] += was - now;
    copies.get('Hipstranslation').setElement(i, pos);
  }
  for (const [key, copy] of copies) {
    const old = tracks.get(key).getOutput();
    tracks.get(key).setOutput(copy);
    if (old.listParents().every(p => p.propertyType === 'Root')) old.dispose();
  }
}

// The train is continuous from calf to calf. Use a shorter step within it,
// particularly on the backswing where a raised heel used to lift it to the waist.
function carryTrain(root) {
  const stand = root.listAnimations().find(a => a.getName() === 'Stand');
  if (!stand) return;
  const rest = new Map(stand.listChannels().filter(c => c.getTargetPath() === 'rotation')
    .map(c => [c.getTargetNode(), new Quaternion().fromArray(c.getSampler().getOutput().getElement(0, []))]));
  for (const clip of root.listAnimations()) {
    if (!['Walk', 'Run'].includes(clip.getName())) continue;
    for (const c of clip.listChannels()) {
      const bone = c.getTargetNode();
      if (c.getTargetPath() !== 'rotation' || !rest.has(bone) || !/(UpLeg|Leg|Foot)$/.test(bone.getName())) continue;
      const sampler = c.getSampler(), keys = sampler.getOutput();
      const copy = keys.clone().setArray(keys.getArray().slice());
      for (let i = 0; i < keys.getCount(); i++) {
        const step = new Quaternion().fromArray(keys.getElement(i, []));
        copy.setElement(i, step.slerp(rest.get(bone), .48).normalize().toArray());
      }
      sampler.setOutput(copy);
      if (keys.listParents().every(p => p.propertyType === 'Root')) keys.dispose();
    }
  }
}
