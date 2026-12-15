// The "Meditate" motion the masters do not have: kneeling upright on the heels, hands in the lap, breathing
// slowly. Built from each figure's own Sit by pointing its limbs, so it fits any height and any robe.
import { Object3D, Quaternion, Vector3 } from 'three';

const LIMBS = [
  // bone, the bone it points at, and the way it points (x outward to its own side, y up, z forward)
  ['UpLeg', 'Leg', [0.2, -0.36, 1]],
  ['Leg', 'Foot', [-0.12, -0.03, -1]],
  ['Foot', 'ToeBase', [-0.05, -0.12, -1]],
  ['Arm', 'ForeArm', [0.2, -1, 0.1]],
  ['ForeArm', 'Hand', [-0.55, -0.62, 0.55]],
];

export function addMeditate(doc) {
  const root = doc.getRoot();
  const sit = root.listAnimations().find((a) => a.getName() === 'Sit');
  const joints = root.listSkins()[0]?.listJoints() ?? [];
  if (!sit || !joints.length) return;

  // The figure as it sits, in three's own tree.
  const at = new Map();
  for (const n of root.listNodes()) {
    const o = new Object3D();
    o.position.fromArray(n.getTranslation()); o.quaternion.fromArray(n.getRotation()); o.scale.fromArray(n.getScale());
    at.set(n, o);
  }
  for (const n of root.listNodes()) for (const c of n.listChildren()) at.get(n).add(at.get(c));
  for (const c of sit.listChannels()) {
    const o = at.get(c.getTargetNode()), v = c.getSampler().getOutput().getElement(0, []);
    if (c.getTargetPath() === 'rotation') o.quaternion.fromArray(v);
    else if (c.getTargetPath() === 'translation') o.position.fromArray(v);
  }
  const bone = (name) => at.get(joints.find((j) => j.getName() === name));
  let top = bone('Hips'); while (top.parent) top = top.parent;
  const where = (o) => o.getWorldPosition(new Vector3());
  const side = Math.sign(where(bone('LeftUpLeg')).x - where(bone('RightUpLeg')).x) || 1;
  for (const s of ['Left', 'Right'])
    for (const [from, to, way] of LIMBS) {
      const a = bone(s + from), b = bone(s + to);
      if (!a || !b) continue;
      top.updateMatrixWorld(true);
      const now = where(b).sub(where(a)).normalize();
      const want = new Vector3(way[0] * (s === 'Left' ? side : -side), way[1], way[2]).normalize();
      const turn = new Quaternion().setFromUnitVectors(now, want);
      const up = a.parent.getWorldQuaternion(new Quaternion());
      a.quaternion.copy(up.clone().invert().multiply(turn).multiply(up).multiply(a.quaternion)).normalize();
    }
  // Down until the shins are on the ground.
  top.updateMatrixWorld(true);
  const hips = bone('Hips'), thigh = where(bone('LeftUpLeg')).distanceTo(where(bone('LeftLeg')));
  const low = Math.min(where(bone('LeftLeg')).y, where(bone('RightLeg')).y, where(bone('LeftFoot')).y, where(bone('RightFoot')).y);
  const p = where(hips); p.y += thigh * 0.15 - low; p.x = 0; p.z = -thigh * 0.35;
  hips.position.copy(hips.parent.worldToLocal(p));

  const clip = doc.createAnimation('Meditate'), buffer = root.listBuffers()[0], times = [0, 1.25, 2.5, 3.75, 5];
  const input = doc.createAccessor().setType('SCALAR').setArray(new Float32Array(times)).setBuffer(buffer);
  const key = (node, path, type, values) => {
    const output = doc.createAccessor().setType(type).setArray(new Float32Array(values)).setBuffer(buffer);
    const sampler = doc.createAnimationSampler().setInput(input).setOutput(output).setInterpolation('LINEAR');
    clip.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath(path).setSampler(sampler));
  };
  const breath = { Spine01: -0.014, Spine: -0.014, neck: 0.1 };
  for (const j of joints) {
    const o = at.get(j), tilt = breath[j.getName()] ?? 0, still = j.getName() === 'neck' ? 1 : 0;
    key(j, 'rotation', 'VEC4', times.flatMap((t) => {
      const k = still ? 1 + 0.12 * Math.cos((2 * Math.PI * t) / 5) : 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 5);
      return o.quaternion.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tilt * k)).normalize().toArray();
    }));
  }
  const hipsNode = joints.find((j) => j.getName() === 'Hips');
  key(hipsNode, 'translation', 'VEC3', times.flatMap(() => hips.position.toArray()));
}
