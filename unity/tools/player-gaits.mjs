// Steam only: the player's walk and run, fitted to the speeds the game moves them at, so that a planted foot stays
// where it was put. Called by sync-models.mjs on the copy for Unity. The masters in art/models, and the website, which
// reads the same masters, keep their own clips.
//
//   Run   the townsfolk's jog (Quaternius' Jog_Fwd_Loop, CC0), in place of the sprint, which was made for 9.7 m/s
//   Walk  the player's own walk (Walk_Loop of the same library) with a longer step, so it need not patter
//
// In both, each foot is then planted: while it is down it moves exactly as the ground does, and the knees follow.
//
// The disciple's figure carries the jog and also the same library walk as the player. Both were fitted by the same rule
// (retarget.py: a bone turns in the world as the library's bone does), so the walk they share gives the fixed turn between
// each pair of bones, and shows how true it is. No clip is touched by hand and no number here belongs to one body: the
// foot's speed is measured on the figure given, so a new body gets its own timing.
import { Matrix4, Quaternion, Vector3 } from 'three';

/** The speeds of Walker.cs. The clips are timed for a figure at its own size; the game allows for the scale it is shown at. */
export const GAME = { walk: 2.4, run: 6.2 };
/** How much longer the walk's step is than the library's stroll. */
const LONGER = 1.3;
const BACK = 0.05; // the feet this much further behind the hips: a brisk walker leans into it
const REACH = 0.978; // of the whole leg's length
const KEYS = 48; // in one loop of either
const NAMES = { Spine: 'Spine02', Spine1: 'Spine01', Spine2: 'Spine', Neck: 'neck' };
const quat = (a) => new Quaternion().fromArray(a);
const vec = (a) => new Vector3().fromArray(a);

/** A clip as a function of the time: every node's local turn and place. */
function reader(root, name) {
  const clip = root.listAnimations().find((a) => a.getName() === name);
  if (!clip) throw new Error(`player-gaits: no clip ${name}`);
  let length = 0;
  const tracks = clip.listChannels().map((c) => {
    const s = c.getSampler(), times = Array.from(s.getInput().getArray()), keys = s.getOutput();
    length = Math.max(length, times.at(-1));
    return { node: c.getTargetNode(), path: c.getTargetPath(), times, keys };
  });
  const at = (seconds) => {
    const pose = new Map();
    for (const { node, path, times, keys } of tracks) {
      let i = 0;
      while (i < times.length - 2 && times[i + 1] < seconds) i++;
      const j = Math.min(i + 1, times.length - 1);
      const f = j === i ? 0 : Math.max(0, Math.min(1, (seconds - times[i]) / (times[j] - times[i])));
      if (!pose.has(node)) pose.set(node, {});
      pose.get(node)[path] = path === 'rotation'
        ? quat(keys.getElement(i, [])).slerp(quat(keys.getElement(j, [])), f)
        : vec(keys.getElement(i, [])).lerp(vec(keys.getElement(j, [])), f);
    }
    return pose;
  };
  return { clip, length, at };
}

/** Where every node is in the figure's own space, for one pose. */
export function placed(root, pose) {
  const out = new Map();
  const visit = (node, above) => {
    const p = pose.get(node) ?? {};
    const m = above.clone().multiply(new Matrix4().compose(p.translation ?? vec(node.getTranslation()), p.rotation ?? quat(node.getRotation()), p.scale ?? vec(node.getScale())));
    out.set(node.getName(), m);
    for (const c of node.listChildren()) visit(c, m);
  };
  for (const scene of root.listScenes()) for (const n of scene.listChildren()) visit(n, new Matrix4());
  return out;
}
const turnOf = (m) => new Quaternion().setFromRotationMatrix(new Matrix4().extractRotation(m));
const placeOf = (m) => new Vector3().setFromMatrixPosition(m);


/** The heel of each boot, in the foot's own frame: under the ankle, level with the ball when the figure stands. */
function heels(root) {
  const stand = placed(root, reader(root, 'Idle').at(0)), out = {};
  for (const side of ['Left', 'Right']) {
    const foot = stand.get(side + 'Foot'), a = placeOf(foot);
    out[side] = new Vector3(a.x, placeOf(stand.get(side + 'ToeBase')).y, a.z).applyMatrix4(foot.clone().invert());
  }
  return out;
}

/** The ball and the heel of each boot through a loop, in the figure's own space. */
export function steps(root, at, length, n = 240) {
  const feet = { Left: [], Right: [] }, heel = heels(root);
  for (let i = 0; i <= n; i++) {
    const m = placed(root, at(length * i / n));
    for (const side of ['Left', 'Right']) feet[side].push([placeOf(m.get(side + 'ToeBase')), heel[side].clone().applyMatrix4(m.get(side + 'Foot'))]);
  }
  return feet;
}

/** How fast the ground must pass for a planted foot to stand still, in the figure's own units a second. */
export function pace(root, at, length) {
  const n = 240, feet = steps(root, at, length, n), speeds = [];
  for (const side of ['Left', 'Right']) {
    const low = Math.min(...feet[side].flat().map((p) => p.y));
    for (let i = 1; i <= n; i++) {
      const now = feet[side][i], was = feet[side][i - 1], k = now[0].y <= now[1].y ? 0 : 1;
      if (now[k].y < low + 0.025 && was[k].y < low + 0.025) speeds.push((was[k].z - now[k].z) * n / length);
    }
  }
  speeds.sort((a, b) => a - b);
  return speeds[speeds.length >> 1];
}

/** The donor's clip on the player's bones: a function of the time, as a reader is. */
function carry(root, donor, name) {
  const mine = reader(root, 'Walk'), theirs = reader(donor, 'Walk'), clip = reader(donor, name);
  const joints = root.listSkins()[0].listJoints(), theirNames = new Set(donor.listSkins()[0].listJoints().map((j) => j.getName()));
  const pairs = joints.map((j) => j.getName()).filter((n) => theirNames.has(NAMES[n] ?? n) && !(n === 'Spine' && !theirNames.has('Spine02')));
  const n = 24, turn = new Map(), sum = { mine: [], theirs: [] };
  let worst = 0, where = '';
  const samples = [];
  for (let i = 0; i < n; i++) samples.push([placed(root, mine.at(mine.length * i / n)), placed(donor, theirs.at(theirs.length * i / n))]);
  for (const b of pairs) {
    const each = samples.map(([a, d]) => turnOf(d.get(NAMES[b] ?? b)).invert().multiply(turnOf(a.get(b))));
    const mean = each[0].clone();
    for (let i = 1; i < n; i++) mean.slerp(each[i], 1 / (i + 1));
    const off = Math.max(...each.map((q) => q.angleTo(mean) * 180 / Math.PI));
    if (off > worst) { worst = off; where = b; }
    turn.set(b, mean);
  }
  for (const [a, d] of samples) { sum.mine.push(placeOf(a.get('Hips'))); sum.theirs.push(placeOf(d.get('Hips'))); }
  const mid = (list) => list.reduce((s, v) => s.add(v), new Vector3()).divideScalar(list.length);
  const m0 = mid(sum.mine), d0 = mid(sum.theirs);
  let up = 0, down = 0;
  for (let i = 0; i < n; i++) { const a = sum.mine[i].y - m0.y, d = sum.theirs[i].y - d0.y; up += a * d; down += d * d; }
  const scale = up / down;
  const at = (seconds) => {
    const from = placed(donor, clip.at(seconds)), pose = mine.at(0), world = new Map();
    const visit = (node, above) => {
      const name_ = node.getName(), p = { ...(pose.get(node) ?? {}) };
      const parent = turnOf(above);
      if (turn.has(name_)) p.rotation = parent.clone().invert().multiply(turnOf(from.get(NAMES[name_] ?? name_))).multiply(turn.get(name_)).normalize();
      if (name_ === 'Hips') p.translation = m0.clone().addScaledVector(placeOf(from.get('Hips')).sub(d0), scale).applyMatrix4(above.clone().invert());
      const m = above.clone().multiply(new Matrix4().compose(p.translation ?? vec(node.getTranslation()), p.rotation ?? quat(node.getRotation()), p.scale ?? vec(node.getScale())));
      world.set(node, p);
      for (const c of node.listChildren()) visit(c, m);
    };
    for (const scene of root.listScenes()) for (const x of scene.listChildren()) visit(x, new Matrix4());
    return world;
  };
  return { at, length: clip.length, worst, where, scale };
}

/** Rewrite a clip's keys from the poses of one loop, in its own channels, without touching what other clips share. */
function write(root, name, loop, length) {
  const keys = loop.length;
  const clip = root.listAnimations().find((a) => a.getName() === name), first = clip.listSamplers()[0];
  const times = first.getInput().clone().setArray(Float32Array.from({ length: keys + 1 }, (_, i) => length * i / keys));
  const poses = Array.from({ length: keys + 1 }, (_, i) => loop[i % keys]); // the last key is the first: no seam
  for (const c of clip.listChannels()) {
    const s = c.getSampler(), node = c.getTargetNode(), path = c.getTargetPath(), was = s.getOutput(), size = was.getElementSize();
    const out = was.clone().setArray(new Float32Array((keys + 1) * size)); let last = null;
    poses.forEach((p, i) => {
      const v = p.get(node)?.[path];
      let a = v ? v.toArray() : was.getElement(0, []);
      if (path === 'rotation' && last && a.reduce((t, x, k) => t + x * last[k], 0) < 0) a = a.map((x) => -x);
      out.setElement(i, a); last = a;
    });
    const input = s.getInput();
    s.setInput(times).setOutput(out);
    for (const old of [was, input]) if (old.listParents().every((p) => p.propertyType === 'Root')) old.dispose();
  }
}

const SIDES = ['Left', 'Right'];
/** Smooth over a loop: nothing jumps where the end meets the beginning. */
const soften = (list, wide) => list.map((_, i) => {
  let sum = 0, all = 0;
  for (let k = -wide; k <= wide; k++) { const w = 1 + Math.cos(Math.PI * k / (wide + 1)); sum += w * list[(i + k + 2 * list.length) % list.length]; all += w; }
  return sum / all;
});

/**
 * The step made longer by `longer` about the hips, and each foot planted: from the moment it is down until it leaves,
 * the part of the boot that touches moves back at one speed. The feet keep their own turn and height, the knees their
 * own plane, and the hips sink only as far as the legs need. Returns the poses and how far the ground passes in a loop.
 */
function plant(root, at, longer, n) {
  const poses = Array.from({ length: n }, (_, i) => at(i / n)), where = poses.map((p) => placed(root, p));
  const travel = pace(root, (t) => at(t % 1), 1) * longer;
  const heel = heels(root), legs = {};
  let floor = Infinity;
  for (const side of SIDES) {
    legs[side] = where.map((m) => {
      const ankle = placeOf(m.get(side + 'Foot'));
      return { ankle, hip: placeOf(m.get(side + 'UpLeg')), knee: placeOf(m.get(side + 'Leg')), roll: 0, touch: [placeOf(m.get(side + 'ToeBase')).sub(ankle), heel[side].clone().applyMatrix4(m.get(side + 'Foot')).sub(ankle)] };
    });
    for (const f of legs[side]) for (const t of f.touch) floor = Math.min(floor, f.ankle.y + t.y);
  }
  const goal = {}, planted = {};
  for (const side of SIDES) {
    const f = legs[side], z = f.map((x) => { const mid = x.hip.z - BACK; return mid + (x.ankle.z - mid) * longer; });
    const low = f.map((x) => Math.min(x.touch[0].y, x.touch[1].y) + x.ankle.y - floor < 0.03);
    // The longest time on the ground, round the seam of the loop.
    let from = 0, most = 0;
    for (let i = 0; i < n; i++) { if (!low[i] || low[(i + n - 1) % n]) continue; let k = 0; while (k < n && low[(i + k) % n]) k++; if (k > most) { most = k; from = i; } }
    const off = new Array(n).fill(0); let was = 0;
    for (let k = 1; k < most; k++) {
      const a = (from + k - 1) % n, b = (from + k) % n, t = f[b].touch[0].y <= f[b].touch[1].y ? 0 : 1;
      was += -travel / n - (z[b] + f[b].touch[t].z - z[a] - f[a].touch[t].z);
      off[b] = was;
    }
    const mean = Array.from({ length: most }, (_, k) => off[(from + k) % n]).reduce((a, b) => a + b, 0) / Math.max(1, most);
    for (let k = 0; k < most; k++) off[(from + k) % n] -= mean;
    const end = off[(from + most - 1) % n], start = off[from], air = n - most;
    for (let k = 1; k <= air; k++) { const t = k / (air + 1), e = t * t * (3 - 2 * t); off[(from + most - 1 + k) % n] = end + (start - end) * e; }
    planted[side] = f.map((_, i) => (i - from + n) % n < most);
    goal[side] = f.map((x, i) => new Vector3(x.ankle.x, x.ankle.y, z[i] + off[i]));
  }
  // A foot far behind comes up on its ball, as a walker's does, before the hips have to sink for it.
  const tip = (v, by) => v.clone().applyAxisAngle(new Vector3(1, 0, 0), by);
  const short = (f, g) => g.distanceTo(f.hip) - (f.hip.distanceTo(f.knee) + f.knee.distanceTo(f.ankle)) * 0.985;
  for (const side of SIDES) {
    const roll = legs[side].map((f, i) => {
      const ball = goal[side][i].clone().add(f.touch[0]); let by = 0;
      if (f.touch[0].y > f.touch[1].y + 0.01 || goal[side][i].z > f.hip.z) return 0;
      while (by < 0.5 && short(f, ball.clone().sub(tip(f.touch[0], by))) > 0) by += 0.02;
      return by;
    });
    soften(roll, Math.round(n / 16)).forEach((by, i) => {
      const f = legs[side][i], ball = goal[side][i].clone().add(f.touch[0]);
      f.roll = by; goal[side][i] = ball.sub(tip(f.touch[0], by));
    });
  }
  // How far the hips must sink for the foot that is down to be reached, with the knee never quite straight.
  const reachOf = (f) => (f.hip.distanceTo(f.knee) + f.knee.distanceTo(f.ankle)) * REACH;
  const sink = Array.from({ length: n }, (_, i) => Math.max(0, ...SIDES.map((side) => {
    if (!planted[side][i]) return 0;
    const f = legs[side][i], g = goal[side][i], reach = reachOf(f), flat = (g.x - f.hip.x) ** 2 + (g.z - f.hip.z) ** 2, up = f.hip.y - g.y;
    return up - Math.sqrt(Math.max(0.01, reach * reach - flat));
  })));
  const wide = Math.round(n / 14), held = sink.map((_, i) => Math.max(...Array.from({ length: 2 * wide + 1 }, (_, k) => sink[(i + k - wide + n) % n]))), drop = soften(held, wide);
  // The foot in the air goes no further out than the leg does, and comes in to land without a snatch at the knee.
  for (const side of SIDES) {
    const z = goal[side].map((g, i) => {
      const f = legs[side][i], up = f.hip.y - drop[i] - g.y, most = Math.sqrt(Math.max(0.01, reachOf(f) ** 2 - up * up - (g.x - f.hip.x) ** 2));
      return planted[side][i] ? g.z : Math.max(f.hip.z - most, Math.min(f.hip.z + most, g.z));
    });
    const eased = soften(z, 2);
    goal[side].forEach((g, i) => { g.z = planted[side][i] ? g.z : eased[i]; });
  }
  const nodes = new Map(root.listNodes().map((x) => [x.getName(), x]));
  poses.forEach((pose, i) => {
    const m = where[i], above = m.get(nodes.get('Hips').getParentNode().getName()), hips = nodes.get('Hips');
    pose.get(hips).translation = placeOf(m.get('Hips')).add(new Vector3(0, -drop[i], 0)).applyMatrix4(above.clone().invert());
    for (const side of SIDES) {
      const f = legs[side][i], hip = f.hip.clone().add(new Vector3(0, -drop[i], 0)), g = goal[side][i], a = f.hip.distanceTo(f.knee), b = f.knee.distanceTo(f.ankle);
      const way = g.clone().sub(hip), far = Math.min(way.length(), (a + b) * 0.9995); way.normalize();
      const along = (a * a - b * b + far * far) / (2 * far), out = Math.sqrt(Math.max(0, a * a - along * along));
      // The knee bends the way it did; a leg that was all but straight says little, so where the toes point has a word too.
      const pole = f.knee.clone().sub(f.hip).addScaledVector(new Vector3(f.touch[0].x, 0, f.touch[0].z).normalize(), 0.08); pole.addScaledVector(way, -pole.dot(way)).normalize();
      const knee = hip.clone().addScaledVector(way, along).addScaledVector(pole, out), end = hip.clone().addScaledVector(way, far);
      const swing = (p, q, r, s_) => new Quaternion().setFromUnitVectors(q.clone().sub(p).normalize(), s_.clone().sub(r).normalize());
      const T = swing(f.hip, f.knee, hip, knee).multiply(turnOf(m.get(side + 'UpLeg'))), S = swing(f.knee, f.ankle, knee, end).multiply(turnOf(m.get(side + 'Leg'))), F = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), f.roll).multiply(turnOf(m.get(side + 'Foot')));
      pose.get(nodes.get(side + 'UpLeg')).rotation = turnOf(m.get('Hips')).invert().multiply(T).normalize();
      pose.get(nodes.get(side + 'Leg')).rotation = T.clone().invert().multiply(S).normalize();
      pose.get(nodes.get(side + 'Foot')).rotation = S.clone().invert().multiply(F).normalize();
    }
  });
  return { poses, travel, sink: Math.max(...drop) };
}

/** Give a player its walk and run for the game. The donor is a disciple's figure, as it lies in art/models. */
export function fitGaits(doc, donorDoc, game = GAME, longer = LONGER) {
  const root = doc.getRoot(), donor = donorDoc.getRoot();
  const walk = reader(root, 'Walk'), jog = carry(root, donor, 'Run');
  if (jog.worst > 3) throw new Error(`player-gaits: the two figures do not share their walk (${jog.where} is ${jog.worst.toFixed(1)} degrees off)`);
  const w = plant(root, (phase) => walk.at(phase * walk.length), longer, KEYS), r = plant(root, (phase) => jog.at(phase * jog.length), 1, KEYS);
  const lengths = { walk: w.travel / game.walk, run: r.travel / game.run };
  write(root, 'Walk', w.poses, lengths.walk);
  write(root, 'Run', r.poses, lengths.run);
  return { ...lengths, worst: jog.worst, where: jog.where, scale: jog.scale, sink: [w.sink, r.sink] };
}
