"""Animation by poses: each clip is a function of time that says where the body, the blade and the
hands are, and this solves the arms and legs for it with IK, frame by frame, and bakes the result
into an ordinary action of bone keys the game plays like any other clip.

Frames are the figure's own: it stands at the origin facing -Y, its left +X, up +Z (Blender's
front view). Everything a pose names is in metres in that frame.

A pose is a dict; anything it leaves out stays as the figure's idle (the first frame of its Idle
clip), so a clip starts from and ends in the idle unless it says otherwise:

- hips: (dx, dy, dz, yaw, pitch, roll) moves and turns the hips (and all above them).
- spine: (yaw, pitch, roll) shared up the three spine bones. Yaw turns toward the figure's left.
- head: (yaw, pitch) shared by neck and head.
- sword: ('hip', pull, tilt) sheathed, drawn out `pull` metres along its own line, the scabbard
  tilted about the belt by `tilt` = (about X, about Z) radians; or ('hand', frame) a 4x4 in the
  world. The right hand holds it when `grip` says so.
- rgrip / lgrip: 0 open, 1 closed round a grip (fingers and thumb).
- rhand: where the right hand goes when it is not holding: ('near', offset) beside the hilt, or
  ('free', position, matrix). lhand: ('scabbard', k) at the scabbard's mouth, ('free', pos, rot) or
  ('idle', k, M) k of the way from the idle toward M.
- relbow / lelbow: where the elbows point (pole positions).
- lfoot / rfoot: (x, y, yaw) on the ground. Feet left out stay where idle has them.
- scabbard: (about X, about Z) radians: the scabbard turned about the belt (the left hand tilting it).
"""
import bpy, math, copy
from mathutils import Vector, Matrix, Quaternion, Euler

FPS = 24
SPINE = (('Spine02', 0.4), ('Spine01', 0.35), ('Spine', 0.25))
NECK = (('neck', 0.45), ('Head', 0.55))


def norm(M):
    loc, rot, _ = M.decompose()
    return Matrix.Translation(loc) @ rot.to_matrix().to_4x4()


def sword_frame(grip, blade, edge):
    """A sword frame: grip at `grip`, blade toward `blade`, the leading edge toward `edge`."""
    Y = Vector(blade).normalized()
    e = Vector(edge)
    X = (e - Y * e.dot(Y)).normalized()
    Z = X.cross(Y)
    M = Matrix((X, Y, Z)).transposed().to_4x4()
    M.translation = Vector(grip)
    return M


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ease_in(t):
    t = max(0.0, min(1.0, t))
    return t * t


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) * (1 - t)


def lerp(a, b, t):
    if isinstance(a, (int, float)):
        return a + (b - a) * t
    return type(a)(x + (y - x) * t for x, y in zip(a, b))


def catmull(points, t):
    """A smooth path through `points` (Vectors), t from 0 to 1."""
    n = len(points) - 1
    if n == 0:
        return points[0].copy()
    u = max(0.0, min(1.0, t)) * n
    i = min(int(u), n - 1)
    f = u - i
    p0 = points[max(0, i - 1)]; p1 = points[i]; p2 = points[i + 1]; p3 = points[min(n, i + 2)]
    return 0.5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f)


def slerp_path(quats, t):
    n = len(quats) - 1
    if n == 0:
        return quats[0].copy()
    u = max(0.0, min(1.0, t)) * n
    i = min(int(u), n - 1)
    return quats[i].slerp(quats[i + 1], u - i)


class Figure:
    """A readied figure (rig.py) with its IK set up and its idle measured."""

    def __init__(self, arm, body, info, idle_action='Idle', idle_frame=0):
        self.arm, self.body, self.info = arm, body, info
        self.A = arm.matrix_world.copy()
        self.Ai = self.A.inverted()
        arm.data.pose_position = 'POSE'
        for pb in arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'
        # The idle's first frame: every bone's basis.
        arm.animation_data_create()
        act = bpy.data.actions.get(idle_action) or next(a for a in bpy.data.actions if 'idle' in a.name.lower() or 'stand' in a.name.lower())
        self.assign(act)
        bpy.context.scene.frame_set(idle_frame)
        bpy.context.view_layer.update()
        self.idle = {pb.name: (pb.location.copy(), pb.rotation_quaternion.copy()) for pb in arm.pose.bones}
        # The fingers as the idle holds them (the library's idle rests them a little curled; a figure
        # without finger keys, straight): a grip of 0 is that rest, 1 closed, below 0 opened (curl).
        self.finger_idle = {}
        for side in ('Right', 'Left'):
            for n in [f'{f}{k}' for f in ('Index', 'Middle', 'Ring', 'Pinky') for k in (1, 2, 3)] + ['Thumb1', 'Thumb2']:
                if side + n in self.idle:
                    self.finger_idle[side + n] = self.idle[side + n][1].copy()
                self.idle[side + n] = (Vector(), Quaternion())
        for n in ('SwordHand', 'SwordHip', 'GripLeft'):
            self.idle[n] = (Vector(), Quaternion())
        self.assign(None)
        self.reset()
        self.update()
        # Landmarks in the idle.
        self.idle_world = {pb.name: norm(self.A @ pb.matrix) for pb in arm.pose.bones}
        # Each arm's idle upper-arm and forearm directions and its elbow's hinge (for solve2).
        self.hinge0 = {}
        for s_ in ('Left', 'Right'):
            W_ = self.idle_world
            sh_, el_, wr_ = (W_[f'{s_}{x}'].translation for x in ('Arm', 'ForeArm', 'Hand'))
            u0, l0 = (el_ - sh_).normalized(), (wr_ - el_).normalized()
            hx = u0.cross(l0)
            self.hinge0[f'{s_}Arm'] = (u0, l0, hx.normalized())
        self.hand_socket = self.idle_world['RightHand'].inverted() @ self.idle_world['SwordHand']
        self.socket_hand = self.hand_socket.inverted()
        self.left_grip_rel = self.idle_world['LeftHand'].inverted() @ self.idle_world['GripLeft']
        self.height = (self.A @ arm.data.bones['head_end'].head_local).z if 'head_end' in arm.data.bones else 1.7
        self.make_ik()

    def assign(self, action):
        ad = self.arm.animation_data
        ad.action = action
        if action is not None and hasattr(ad, 'action_slot') and action.slots:
            ad.action_slot = action.slots[0]

    def update(self):
        bpy.context.view_layer.update()

    def reset(self):
        for pb in self.arm.pose.bones:
            loc, rot = self.idle[pb.name]
            pb.location = loc
            pb.rotation_quaternion = rot
            pb.scale = (1, 1, 1)

    def world(self, name):
        return norm(self.A @ self.arm.pose.bones[name].matrix)

    def set_world(self, name, M):
        """Sets a bone's pose so its frame in the world is M (no scale)."""
        pb = self.arm.pose.bones[name]
        cur = self.A @ pb.matrix
        _, _, sc = cur.decompose()
        S = Matrix.Diagonal((*sc, 1))
        pb.matrix = self.Ai @ (M @ S)
        self.update()

    def turn_world(self, name, rot, pivot=None):
        """Turns a bone about its head (or `pivot`) by `rot` (a Quaternion in the world)."""
        M = self.world(name)
        c = M.translation if pivot is None else Vector(pivot)
        R = rot.to_matrix().to_4x4()
        self.set_world(name, Matrix.Translation(c) @ R @ Matrix.Translation(-c) @ M)

    # ── IK ───────────────────────────────────────────────────────────────────────────────────────
    def make_ik(self):
        """The idle's hands, feet, elbows and knees, for the solver (solve2) and the recipes."""
        self.reset(); self.update()
        self.idle_hand = {s: self.world(f'{s}Hand') for s in ('Right', 'Left')}
        self.idle_foot = {s: self.world(f'{s}Foot') for s in ('Right', 'Left')}
        self.idle_elbow = {s: self.world(f'{s}ForeArm').translation.copy() for s in ('Right', 'Left')}
        self.idle_knee = {s: self.world(f'{s}Leg').translation.copy() for s in ('Right', 'Left')}
        self.shoulder = {s: self.world(f'{s}Arm').translation.copy() for s in ('Right', 'Left')}
        # How far the idle stands turned (the library's idle rests with the shoulders a little to one
        # side): the sword poses are written for a figure square to the front, so pose() turns the
        # hips back by this, `square` of the way (1 unless a pose says otherwise: those blending to or
        # from the idle itself).
        v = self.shoulder['Left'] - self.shoulder['Right']
        self.square_yaw = math.atan2(v.y, v.x)
        print('SQUARE', round(math.degrees(self.square_yaw), 1))
        self.reach_short = 0.0
        # How each hand sits on its forearm at rest, to tell a wrist's twist from it.
        self.rest_rel = {f'{s}Hand': self.world(f'{s}ForeArm').to_quaternion().inverted() @ self.world(f'{s}Hand').to_quaternion() for s in ('Right', 'Left')}
        self.wrist_twist = {}
        self.wrist_bend = {}
        self.wrist_clamped = {}
        self.wrist_excess = {}
        self.exact = {}
        self.prev_twist = {}
        self.last_twist = {}
        self.prev_turn = {}
        self.prev_swing_axis = {}
        self.last_swing_axis = {}
        self.prev_delta = {}
        self.last_delta = {}
        self.prev_bend = {}
        self.last_bend = {}
        self.settle = 1.0
        self.plan_step = math.pi
        self.prev_sword = None
        self.elbow_turn = {}
        # The free left hand at the side, closed: where it hangs in the idle, a little out from the
        # thigh, kept relative to the hips so it goes where they go.
        hips = self.world('Hips')
        self.side_rel = hips.inverted() @ Matrix.Translation((0.03 * self.height / 1.70, 0.0, 0.01)) @ self.idle_hand['Left']
        # How tall the figure stands, as the game measures it to fit it to 2.35 units (playerModel.ts, fitToHeight).
        zs = [(self.body.matrix_world @ v.co).z for v in self.body.data.vertices]
        self.model_height = max(zs) - min(zs)

    def ik_on(self, on):
        """Kept for the callers: the solver is ours (solve2), there are no constraints to switch."""

    def remove_ik(self):
        pass

    def solve2(self, upper, lower, end, target, pole, turn, given=None):
        """Two-bone IK by the joints themselves (Meshy's bone tails point anywhere, so Blender's IK,
        which pulls a tail, cannot be used): turns `upper` and `lower` so `end`'s head is at
        `target`, bending toward `pole`, then turns `end` to the frame `turn` (rotation only).
        Returns how far short of the target the reach fell (0 when it got there)."""
        s = self.world(upper).translation
        e = self.world(lower).translation
        w = self.world(end).translation
        a = (e - s).length
        b = (w - e).length
        to = target - s
        dist = to.length
        d = min(max(dist, abs(a - b) + 1e-4), a + b - 1e-4)
        dirv = to.normalized()
        cos_a = (a * a + d * d - b * b) / (2 * a * d)
        sin_a = math.sqrt(max(0.0, 1 - cos_a * cos_a))
        pp = pole - s
        n = pp - dirv * pp.dot(dirv)
        # Which way the elbow points, steadied: when the pole lies nearly on the line from shoulder
        # to hand its side is ill-defined, so it leans toward last frame's side instead of flipping.
        sure = min(1.0, n.length / max(pp.length * 0.35, 1e-6))
        n = n.normalized() if n.length > 1e-6 else dirv.orthogonal().normalized()
        pn = self.prev_bend.get(upper)
        if pn is not None and upper in self.hinge0:
            pn = pn - dirv * pn.dot(dirv)
            if pn.length > 1e-6:
                pn = pn.normalized()
                if n.dot(pn) < 0:
                    sure = min(sure, 0.5)
                n2 = n * sure + pn * (1 - sure)
                n = n2.normalized() if n2.length > 1e-6 else pn
        self.last_bend[upper] = n.copy()
        elbow = s + dirv * (a * cos_a) + n * (a * sin_a)
        reach = s + dirv * d
        h0 = self.hinge0.get(upper)
        if h0 is not None:
            # An elbow is a hinge: the upper arm and forearm are set from their idle frames by the
            # turn that carries the idle bone and hinge onto the new bone and hinge (the hinge
            # square to the plane of shoulder, elbow and hand). The arm's roll then follows where
            # the elbow points, instead of the shortest turn from idle, which flips the whole arm
            # over when it swings across the body.
            h = n.cross(dirv).normalized()
            for bone, d0, frm, to in ((upper, h0[0], s, elbow), (lower, h0[1], elbow, reach)):
                v = (to - frm).normalized()
                F0 = Matrix((d0, h0[2], d0.cross(h0[2]))).transposed()
                F1 = Matrix((v, h, v.cross(h))).transposed()
                R = F1 @ F0.transposed()
                I = self.idle_world[bone]
                M = self.world(bone)
                self.set_world(bone, Matrix.Translation(M.translation) @ (R @ I.to_3x3()).to_4x4())
        else:
            self.turn_world(upper, (e - s).rotation_difference(elbow - s))
            e2 = self.world(lower).translation
            w2 = self.world(end).translation
            self.turn_world(lower, (w2 - e2).rotation_difference(reach - e2))
        W = self.world(end)
        R = turn.to_3x3().normalized().to_4x4()
        self.set_world(end, Matrix.Translation(W.translation) @ R)
        if end in self.rest_rel:
            # The hand against how it sits on the forearm at rest, split into its turn about the
            # forearm (twist) and its bend (swing), each held inside what a real arm can do: a
            # forearm turns about 90 degrees either way and a wrist bends about 60, so a hand is
            # never wrung or folded past that, whatever the blade asked for. Most of the twist is
            # given to the forearm, which turns along its length; the wrist itself barely does.
            F = self.world(lower)
            Fq = F.to_quaternion()
            along = (self.world(end).translation - F.translation).normalized()
            delta = (Fq.inverted() @ self.world(end).to_quaternion()) @ self.rest_rel[end].inverted()
            if delta.w < 0:
                delta = -delta
            a = Fq.inverted() @ along
            v = Vector((delta.x, delta.y, delta.z))
            tq = Quaternion((delta.w, *(a * v.dot(a)))).normalized()
            twist = 2 * math.atan2(v.dot(a), delta.w)
            if twist > math.pi:
                twist -= 2 * math.pi
            if twist < -math.pi:
                twist += 2 * math.pi
            # The turn nearest last frame's, so a hand turned past half a circle keeps turning the
            # same way instead of the forearm flipping to the other side between two frames.
            prev = self.prev_twist.get(end)
            if prev is not None:
                while twist - prev > math.pi:
                    twist -= 2 * math.pi
                while twist - prev < -math.pi:
                    twist += 2 * math.pi
            self.last_twist[end] = twist
            swing = delta @ tq.inverted()
            sw_angle = swing.angle if swing.angle <= math.pi else 2 * math.pi - swing.angle
            # How far past its limits the wrist was asked to go (for the elbow search in pose()).
            self.wrist_excess[end] = max(0.0, abs(twist) - self.TWIST_MAX) + max(0.0, sw_angle - self.SWING_MAX) + 0.05 * (abs(twist) + sw_angle)
            # On the hilt of the sheathed sword the hand must sit exactly on it (the sword moves from
            # the belt to the hand there), so the limits are left to the elbow search alone.
            lim_t, lim_s = (math.inf, math.pi) if self.exact.get(end) else (self.TWIST_MAX, self.SWING_MAX)
            tw = max(-lim_t, min(lim_t, twist))
            # Bent past the limit, the hand bends the limit's way along the same line. Asked to fold
            # nearly back on the forearm, that line is ill-defined and flips between frames, so it
            # leans toward last frame's line the closer the fold comes to a half circle.
            sq = -swing if swing.w < 0 else swing
            ax = Vector((sq.x, sq.y, sq.z))
            ax = ax.normalized() if ax.length > 1e-6 else None
            pa = self.prev_swing_axis.get(end)
            if pa is not None and (ax is None or sw_angle > 2.0):
                w = 1.0 if ax is None else min(1.0, (sw_angle - 2.0) / (math.pi - 2.0))
                ax = (ax * (1 - w) if ax is not None else Vector()) + pa * w
                ax = (ax - a * ax.dot(a))
                ax = ax.normalized() if ax.length > 1e-6 else pa
            if ax is not None:
                self.last_swing_axis[end] = ax
            if sw_angle > lim_s and ax is not None:
                swing = Quaternion(ax, lim_s)
            delta_c = swing @ Quaternion(a, tw)
            # And it turns against the forearm at most a little faster than the planned blade turns
            # this frame, so the limits never snap the hand from one side to the other.
            pd = self.prev_delta.get(end)
            if pd is not None and not self.exact.get(end):
                if pd.dot(delta_c) < 0:
                    delta_c = -delta_c
                step = pd.rotation_difference(delta_c).angle
                step = min(step, 2 * math.pi - step)
                cap = (self.plan_step + math.radians(45)) / max(self.settle, 1e-3)
                if step > cap:
                    delta_c = pd.slerp(delta_c, cap / step)
                    dv = Vector((delta_c.x, delta_c.y, delta_c.z))
                    tw = 2 * math.atan2(dv.dot(a), delta_c.w)
                    if tw > math.pi:
                        tw -= 2 * math.pi
                    if tw < -math.pi:
                        tw += 2 * math.pi
            if given is not None:
                # The wrist as given (blended between poses the arm can make), not worked out from a blade.
                delta_c = given.copy()
                dv = Vector((delta_c.x, delta_c.y, delta_c.z))
                tw = 2 * math.atan2(dv.dot(a), delta_c.w)
                pt = self.prev_twist.get(end)
                if pt is not None:
                    while tw - pt > math.pi:
                        tw -= 2 * math.pi
                    while tw - pt < -math.pi:
                        tw += 2 * math.pi
                self.last_twist[end] = tw
            self.last_delta[end] = delta_c.copy()
            self.wrist_axis = a.copy()
            H = Fq @ delta_c @ self.rest_rel[end]
            share = self.FOREARM_SHARE
            self.turn_world(lower, Quaternion(along, tw * share))
            W = self.world(end)
            self.set_world(end, Matrix.Translation(W.translation) @ H.to_matrix().to_4x4())
            self.wrist_twist[end] = abs(tw * (1 - share))
            self.wrist_bend[end] = min(sw_angle, self.SWING_MAX)
            self.wrist_clamped[end] = abs(twist) > self.TWIST_MAX or sw_angle > self.SWING_MAX
        return max(0.0, dist - d)

    # How far ahead of the chest's middle a swordsman's shoulder joints are carried (metres, 1.70 m).
    SHOULDER_AHEAD = 0.03

    # The joints' limits (radians): the forearm's turn either way, the wrist's bend, and how much of
    # a hand's turn the forearm takes (the rest is the wrist's own, at most 18 degrees).
    TWIST_MAX = math.radians(90)
    SWING_MAX = math.radians(60)
    FOREARM_SHARE = 0.8

    # ── Posing one frame ─────────────────────────────────────────────────────────────────────────
    def curl(self, side, k, spread=0.0):
        """Fingers and thumb: 0 as the hand rests, 1 closed round its grip (fitted to this hand,
        rig.fit_grip), below 0 opened out past the rest."""
        for name, (axis, angle) in self.info['grip'][side].items():
            a = angle * k if k >= 0 else angle * k * (0.5 if 'Thumb' in name else 0.35)
            rest = self.finger_idle.get(name, Quaternion()).slerp(Quaternion(), min(1.0, abs(k)))
            self.arm.pose.bones[name].rotation_quaternion = Quaternion(axis, a) @ rest

    def sheath_frame(self, pull=0.0):
        """The sword in the scabbard (or `pull` metres out along its line), as the hips stand now."""
        return self.world('SwordHip') @ Matrix.Translation((0, -pull, 0))

    # Beside the hilt before taking it: back from the grip and a little out (metres, 1.70 m figure).
    NEAR = Vector((-0.03, -0.06, 0.05))

    def near(self):
        G = self.hand_for(self.sheath_frame(0.0))
        return Matrix.Translation(self.NEAR * (self.height / 1.70)) @ G

    def held_sword(self, p, exact=False):
        """The sword as the hand can really hold it in pose `p`, solved fresh (no last frame to follow):
        where the joint limits leave the blade. The figure's frame-to-frame state is kept."""
        names = ('prev_twist', 'prev_turn', 'prev_swing_axis', 'prev_delta', 'prev_bend', 'prev_sword', 'settle',
                 'plan_step', 'last_twist', 'last_swing_axis', 'last_delta', 'last_bend', 'elbow_turn', 'exact', 'sword')
        keep = {n: copy.copy(getattr(self, n, None)) for n in names}
        self.prev_twist, self.prev_turn, self.prev_swing_axis, self.prev_delta, self.prev_bend = {}, {}, {}, {}, {}
        self.prev_sword, self.settle = None, 1.0
        self.force_exact = exact
        self.pose(p)
        self.force_exact = False
        H = self.world('SwordHand')
        self.held_wrist = (self.last_delta['RightHand'].copy(), self.elbow_turn.get('Right', 0.0))
        for n, v in keep.items():
            setattr(self, n, v)
        return H

    def hand_for(self, S):
        """Where the right hand must be for its socket to be the sword frame S."""
        return S @ self.socket_hand

    # Where on the scabbard the left hand holds: metres below the grip's rest point, and how far
    # round the scabbard it comes (radians about the scabbard's line).
    HOLD_AT = 0.14
    HOLD_ROUND = math.radians(200)

    def scabbard_hold(self, round_=None, at=None, flip=None, Sh=None):
        """Where the left hand goes to hold the scabbard as it stands now: `at` metres down it from
        the grip's rest point, from `round_` radians round it, the thumb toward the mouth (or with
        `flip`, toward the tip). fit_left_hold picks this figure's."""
        Sh = Sh if Sh is not None else self.world('SwordHip')
        r = round_ if round_ is not None else getattr(self, 'hold_round', self.HOLD_ROUND)
        at = at if at is not None else getattr(self, 'hold_at', self.HOLD_AT)
        flip = flip if flip is not None else getattr(self, 'hold_flip', False)
        G = Sh @ Matrix.Translation((0, at, 0)) @ Matrix.Rotation(r, 4, 'Y') @ Matrix.Rotation(0.0 if flip else math.pi, 4, 'X')
        return G @ self.left_grip_rel.inverted()

    def fit_left_hold(self, aim, slide):
        """Where the left hand takes the scabbard: of the places down it, the sides round it and the
        two ways round (thumb to the mouth or to the tip), the one whose worst wrist, with the scabbard
        hanging and with it aimed up for the pull (moves.best_aim), is straightest; near the given
        hold if that does about as well."""
        self.pose(dict(rhand=('grip',), sword=('hip', 0.0), lhand=('scabbard', 1.0), square=1.0))
        Sh = self.world('SwordHip')
        o = Sh.translation.copy()
        q = (-(Sh.to_3x3().col[1])).rotation_difference(Vector(aim).normalized())
        Sa = Matrix.Translation(o) @ q.to_matrix().to_4x4() @ Matrix.Translation(-o) @ Sh
        Sa = Matrix.Translation(Sa.to_3x3().col[1] * slide) @ Sa
        h = self.height / 1.70
        tried = []
        for flip in (False, True):
            for at in (0.08, 0.14, 0.20, 0.26):
                for k in range(36):
                    r = math.radians(k * 10)
                    worst = max(self.best_elbow(norm(self.scabbard_hold(r, at * h, flip, S)), 'Left')[1] for S in (Sh, Sa))
                    d = abs((math.degrees(r - self.HOLD_ROUND) + 180) % 360 - 180)
                    tried.append((worst + 0.03 * d + (5 if flip else 0) + 20 * abs(at - self.HOLD_AT), worst, r, at * h, flip))
        was = max(self.best_elbow(norm(self.scabbard_hold(self.HOLD_ROUND, self.HOLD_AT * h, False, S)), 'Left')[1] for S in (Sh, Sa))
        _, worst, self.hold_round, self.hold_at, self.hold_flip = min(tried)
        print('LEFT HOLD %.0f deg round, %.2f m down, thumb to the %s: wrist at worst %.0f deg (was %.0f)' % (
            math.degrees(self.hold_round), self.hold_at, 'tip' if self.hold_flip else 'mouth', worst, was))

    def pose(self, p):
        """Poses the figure for the pose dict `p` (see the module's notes)."""
        self.reset()
        self.update()
        c = p.get('square', 1.0) * getattr(self, 'square_yaw', 0.0)
        if abs(c) > 1e-5:
            M = self.world('Hips')
            o = M.translation.copy()
            self.set_world('Hips', Matrix.Translation(o) @ Matrix.Rotation(-c, 4, 'Z') @ Matrix.Translation(-o) @ M)
            self.update()
            # And the shoulders brought forward from the idle's rolled-back rest, to where a
            # swordsman carries them: the shoulder joint a little ahead of the chest's middle.
            k_ = p.get('square', 1.0)
            mid = self.world('Spine02').translation
            for side in ('Right', 'Left'):
                joint = self.world(f'{side}Arm').translation
                ahead = joint.y - mid.y
                want = -self.SHOULDER_AHEAD * self.height / 1.70
                if ahead > want:
                    root = self.world(f'{side}Shoulder').translation
                    r0 = joint - root
                    r1 = r0 + Vector((0, (want - ahead) * k_, 0))
                    self.turn_world(f'{side}Shoulder', r0.rotation_difference(r1), pivot=root)
            self.update()
        hips = p.get('hips')
        if hips:
            dx, dy, dz, yaw, pitch, roll = hips
            M = self.world('Hips')
            R = (Euler((pitch, roll, yaw), 'ZXY')).to_quaternion()
            c = M.translation
            self.set_world('Hips', Matrix.Translation(c + Vector((dx, dy, dz))) @ R.to_matrix().to_4x4() @ Matrix.Translation(-c) @ M)
        for key, chain in (('spine', SPINE), ('head', NECK)):
            v = p.get(key)
            if not v:
                continue
            yaw, pitch = v[0], v[1]
            roll = v[2] if len(v) > 2 else 0.0
            for name, share in chain:
                q = Euler((pitch * share, roll * share, yaw * share), 'ZXY').to_quaternion()
                self.turn_world(name, q)
        sc = p.get('scabbard')
        if sc:
            # ('aim', direction, k): the scabbard turned about the belt so the way the sword comes
            # out (its -Y) points along `direction`, k of the way there.
            if sc[0] == 'aim':
                cur = -(self.world('SwordHip').to_3x3().col[1])
                q = Quaternion().slerp(cur.rotation_difference(Vector(sc[1]).normalized()), sc[2])
            else:
                q = Euler((sc[0], 0, sc[1]), 'ZXY').to_quaternion()
            self.turn_world('SwordHip', q)
            # (..., slide): and drawn back along its own line by the left hand, `slide` metres.
            if sc[0] == 'aim' and len(sc) > 3 and sc[3]:
                M = self.world('SwordHip')
                self.set_world('SwordHip', Matrix.Translation(M.to_3x3().col[1] * sc[3]) @ M)
        self.curl('Right', p.get('rgrip', 0.0))
        self.curl('Left', p.get('lgrip', 0.0))
        self.update()

        # Targets.
        sw = p.get('sword', ('hip', 0.0))
        S = self.sheath_frame(sw[1]) if sw[0] == 'hip' else sw[1]
        self.sword = S
        if self.prev_sword is not None:
            d = self.prev_sword.rotation_difference(S.to_quaternion()).angle
            self.plan_step = min(d, 2 * math.pi - d)
        else:
            self.plan_step = math.pi
        self.exact = {'RightHand': getattr(self, 'force_exact', False) or (sw[0] == 'hip' and p.get('rhand', ('grip',))[0] in ('grip', 'approach'))}
        rh = p.get('rhand', ('grip',))
        if rh[0] == 'grip':
            H = self.hand_for(S)
        elif rh[0] == 'near':
            # Beside the hilt, open, about to take it: the gripping hand moved back by `offset`.
            G = self.hand_for(self.sheath_frame(0.0))
            H = Matrix.Translation(Vector(rh[1])) @ G
        elif rh[0] == 'reach':
            # From the idle toward beside the hilt, open, `k` of the way.
            H = blend(self.idle_hand['Right'], self.near(), rh[1])
        elif rh[0] == 'approach':
            # From beside the hilt onto it, `k` of the way.
            H = blend(self.near(), self.hand_for(self.sheath_frame(0.0)), rh[1])
        elif rh[0] == 'wrist':
            # ('wrist', hand position, wrist turn against the forearm, elbow turn): see forms.Clip.
            H = Matrix.Translation(rh[1])
        elif rh[0] == 'idle':
            # ('idle', k, M): from the idle hand toward M, k of the way.
            H = blend(self.idle_hand['Right'], rh[2], rh[1]) if len(rh) > 2 else self.idle_hand['Right']
        else:
            H = rh[1]
        lh = p.get('lhand', ('idle', 0.0))
        if lh[0] == 'scabbard':
            # The left hand round the scabbard just below its mouth, thumb toward the mouth: held
            # the way the right hand holds the grip (the GripLeft socket), `lh[1]` of the way there.
            start = lh[2] if len(lh) > 2 and lh[2] is not None else self.idle_hand['Left']
            L = blend(start, self.scabbard_hold(), lh[1])
        elif lh[0] == 'side':
            # ('side', k, M): from M toward the hand hanging at the side (with the hips), k of the way.
            side = self.world('Hips') @ self.side_rel
            L = blend(lh[2], side, lh[1]) if len(lh) > 2 and lh[2] is not None else side
        elif lh[0] == 'idle':
            L = blend(self.idle_hand['Left'], lh[2], lh[1]) if len(lh) > 2 else self.idle_hand['Left']
        else:
            L = lh[1]
        out = {'Right': 1, 'Left': -1}
        # Legs first (they move nothing above them), then the arms.
        for s, key in (('Left', 'lfoot'), ('Right', 'rfoot')):
            F = self.idle_foot[s]
            f = p.get(key)
            if f:
                x, y, yaw = f[:3]
                M = Matrix.Translation((x, y, F.translation.z + (f[3] if len(f) > 3 else 0.0))) @ Matrix.Rotation(yaw, 4, 'Z') @ F.to_3x3().to_4x4()
                knee = Vector((x, y, 0.55)) + Matrix.Rotation(yaw, 3, 'Z') @ Vector((-0.05 * out[s], -0.7, 0))
            else:
                M = F
                knee = self.idle_knee[s] + Vector((-0.05 * out[s], -0.6, 0))
            self.solve2(f'{s}UpLeg', f'{s}Leg', f'{s}Foot', M.translation, knee, M)
        short = 0.0
        for s, Mh, key in (('Right', H, 'relbow'), ('Left', L, 'lelbow')):
            pole = Vector(p[key]) if p.get(key) is not None else self.idle_elbow[s] + Vector((-0.3 * out[s], 0.25, -0.1))
            Mh = norm(Mh)
            if s == 'Right':
                pole = self.hilt_elbow(Mh, pole)
            elif lh[0] == 'scabbard' and getattr(self, 'hilt_ready', False):
                # The left elbow carried where its forearm runs on into the hand on the scabbard.
                pole = pole.lerp(self.best_elbow(Mh, 'Left')[0], lh[1])
            if s == 'Right' and rh[0] == 'wrist':
                sh_ = self.world('RightArm').translation
                ax_ = (Mh.translation - sh_).normalized()
                pole2 = sh_ + Quaternion(ax_, math.radians(rh[3])) @ (pole - sh_)
                got = self.solve2('RightArm', 'RightForeArm', 'RightHand', Mh.translation, pole2, Mh, given=rh[2])
                self.elbow_turn[s] = rh[3]
                short = got
                continue
            got = self.solve2(f'{s}Arm', f'{s}ForeArm', f'{s}Hand', Mh.translation, pole, Mh)
            last = self.prev_turn.get(s, 0.0)
            on_hilt = s == 'Right' and self.exact.get('RightHand')
            if on_hilt:
                # On the sheathed hilt the arm keeps the recipe's elbow (it hands on to the free blade).
                self.elbow_turn[s] = 0.0
            elif self.wrist_excess.get(f'{s}Hand', 0.0) > 0.05 * 2.2:
                got = self.better_elbow(s, Mh, pole, got)
            elif abs(last) > 4 or (last and self.settle < 1):
                # The wrist is comfortable again: the elbow eases back to where the recipe puts it.
                got = self.turned_elbow(s, Mh, pole, last * 0.45 * self.settle)
            else:
                self.elbow_turn[s] = 0.0
            if s == 'Right':
                short = got
        self.reach_short = short

    # How far the hilt travels from the belt as the sword is drawn (moves.PULL, metres, 1.70 m figure),
    # and how far from that line the right hand must be before its elbow is its own again.
    HILT_RUN = 0.80
    HILT_NEAR = (0.06, 0.32)

    def on_sheath(self, t):
        """The right hand on the sheathed sword's grip, the sword drawn t metres along its line."""
        return self.hand_for(self.sheath_frame(t))

    def hilt_elbow(self, Mh, pole):
        """The right elbow while the hand is at the hilt, taking it, or drawing the sword along the
        scabbard's line: carried where the forearm runs straight on into the hand on the grip
        (best_elbow), so the hand meets the hilt and pulls the blade with the wrist near straight,
        not folded back on the forearm. Blended in as the hand comes within reach of that line, so
        every clip meets the hilt the same way and leaves it smoothly."""
        if not getattr(self, 'hilt_ready', False):
            return pole
        run = self.HILT_RUN * self.height / 1.70
        a = self.on_sheath(0.0).translation
        b = self.on_sheath(run).translation
        ab = b - a
        t = max(0.0, min(1.0, (Mh.translation - a).dot(ab) / max(1e-9, ab.length_squared)))
        G = self.on_sheath(run * t)
        d = (Mh.translation - G.translation).length
        lo, hi = (x * self.height / 1.70 for x in self.HILT_NEAR)
        u = max(0.0, min(1.0, (d - lo) / (hi - lo)))
        w = 1.0 - u * u * (3 - 2 * u)
        if w <= 0.0:
            return pole
        # Kept low on the seated hilt, free to rise as the blade is drawn up out of the mouth.
        lift = self.ELBOW_LIFT + 70.0 * t * t * (3 - 2 * t)
        return pole.lerp(self.best_elbow(norm(G), lift=lift)[0], w)

    ELBOW_LIFT = 65.0

    def best_elbow(self, G, side='Right', lift=None):
        """For the right hand at G (its frame): round the line from the shoulder to the hand, the
        elbow where the forearm best runs on into the hand (its turn along its length is the
        forearm's own, which it has plenty of), never behind the back nor across into the chest.
        Returns (a pole beyond that elbow, the forearm-to-hand angle in degrees)."""
        sh = self.world(f'{side}Arm').translation
        Lu, Lf = self.arm_len[side]
        wr = G.translation
        # The hand's line as it is seen, wrist to the knuckles (not quite the hand bone's own axis).
        along = (G.to_3x3() @ self.knuckle_dir[side]).normalized()
        axis = wr - sh
        D = max(1e-6, min(axis.length, Lu + Lf - 1e-4))
        axis.normalize()
        x = (D * D + Lu * Lu - Lf * Lf) / (2 * D)
        r = math.sqrt(max(0.0, Lu * Lu - x * x))
        C = sh + axis * x
        u = axis.orthogonal().normalized()
        v = axis.cross(u)
        chest = self.world('Spine02').translation
        best = None
        for k in range(72):
            th = math.radians(k * 5)
            E = C + (u * math.cos(th) + v * math.sin(th)) * r
            f = (wr - E).normalized()
            bend = math.degrees(f.angle(along))
            # Never inside the body: an oval round the chest, as wide as the shoulders and as deep as
            # the ribs (more than the elbow's own thickness from it).
            h = self.height / 1.70
            dx = (E.x - chest.x) / (abs(sh.x - chest.x) + 0.02 * h)
            dy = (E.y - chest.y) / (0.16 * h)
            inside = max(0.0, 1.0 - math.hypot(dx, dy)) * 200
            # Nor winged up at the shoulder: past ELBOW_LIFT from hanging, each degree the upper arm
            # lifts costs as much as a degree of wrist (a lifted elbow crumples the shoulder's cloth).
            raised = math.degrees((E - sh).angle(Vector((0, 0, -1))))
            winged = max(0.0, raised - (lift if lift is not None else self.ELBOW_LIFT))
            if best is None or bend + inside + winged < best[0]:
                best = (bend + inside + winged, E, bend)
        E = best[1]
        out = (E - C).normalized() if r > 1e-4 else u
        return E + out * 0.3 * self.height / 1.70, best[2]

    def find_hilt_elbow(self):
        """Readies best_elbow (the arm's lengths) and reports the elbow on the sheathed hilt."""
        self.hilt_ready = False
        self.pose(dict(rhand=('grip',), sword=('hip', 0.0), lhand=('scabbard', 1.0), square=1.0, rgrip=1.0))
        self.arm_len = {}
        self.knuckle_dir = {}
        for side in ('Right', 'Left'):
            sh = self.world(f'{side}Arm').translation
            el = self.world(f'{side}ForeArm').translation
            wr = self.world(f'{side}Hand').translation
            self.arm_len[side] = ((el - sh).length, (wr - el).length)
            k = (self.world(f'{side}Index1').translation + self.world(f'{side}Pinky1').translation) / 2
            self.knuckle_dir[side] = (norm(self.world(f'{side}Hand')).to_3x3().inverted() @ (k - wr)).normalized()
        P, bend = self.best_elbow(norm(self.on_sheath(0.0)))
        self.hilt_ready = True
        print('HILT ELBOW right forearm-to-hand %.0f deg' % bend)

    def turned_elbow(self, s, Mh, pole, deg):
        names = (f'{s}Arm', f'{s}ForeArm', f'{s}Hand')
        sh = self.world(names[0]).translation
        axis = (Mh.translation - sh).normalized()
        self.elbow_turn[s] = deg
        return self.solve2(*names, Mh.translation, sh + Quaternion(axis, math.radians(deg)) @ (pole - sh), Mh)

    def better_elbow(self, s, Mh, pole, got):
        """When the wrist would be bent or wrung past its limits, the elbow is swung round the line
        from shoulder to hand (the upper arm and forearm turning with it) to the place that asks the
        least of the wrist, preferring the place the recipe gave. What is still past the limits is
        then held at them by solve2."""
        names = (f'{s}Arm', f'{s}ForeArm', f'{s}Hand')
        keep = {n: self.arm.pose.bones[n].rotation_quaternion.copy() for n in names}
        sh = self.world(names[0]).translation
        axis = (Mh.translation - sh).normalized()
        last = self.prev_turn.get(s, 0.0)
        best = (self.wrist_excess[names[2]] + (0.008 * abs(last) if abs(last) <= 25 else 99.0), 0.0)
        # At most 25 degrees from last frame's elbow, so the arm cannot swap sides between frames.
        lim = 100.0 * self.settle
        for deg in sorted({max(-lim, min(lim, last + d)) for d in (-25, -15, -8, -3, 0, 3, 8, 15, 25)} - {0.0}):
            for n in names:
                self.arm.pose.bones[n].rotation_quaternion = keep[n]
            self.update()
            p2 = sh + Quaternion(axis, math.radians(deg)) @ (pole - sh)
            self.solve2(*names, Mh.translation, p2, Mh)
            # Least asked of the wrist, near the recipe's elbow, and near last frame's elbow.
            score = self.wrist_excess[names[2]] + 0.0015 * abs(deg) + 0.008 * abs(deg - last)
            if score < best[0]:
                best = (score, deg)
        for n in names:
            self.arm.pose.bones[n].rotation_quaternion = keep[n]
        self.update()
        p2 = sh + Quaternion(axis, math.radians(best[1])) @ (pole - sh)
        self.elbow_turn[s] = best[1]
        return self.solve2(*names, Mh.translation, p2, Mh)

    def see_wrist(self, f):
        """The right wrist as the player will see it: the angle between the forearm's line (elbow to
        wrist) and the hand's (wrist to the knuckles), whatever the limits were asked or held to. The
        clip's worst [degrees, frame] goes in seen_wrist."""
        e = self.world('RightForeArm').translation
        w = self.world('RightHand').translation
        k = (self.world('RightIndex1').translation + self.world('RightPinky1').translation) / 2
        a = round(math.degrees((w - e).angle(k - w)))
        if a > self.seen_wrist[0]:
            self.seen_wrist = [a, f]

    def record(self):
        """The basis of every bone as the figure stands now."""
        return {pb.name: (pb.location.copy(), pb.rotation_quaternion.copy().normalized()) for pb in self.arm.pose.bones}

    def bake(self, name, frames, fn):
        """A clip `name` of `frames` frames, posed by fn(frame) -> pose dict. Returns the action."""
        recs = []
        swords = []
        self.shortfall = 0.0
        self.short_frames = []
        self.worst_twist = 0.0
        self.worst_bend = 0.0
        self.clamped = 0
        self.blade_off = []
        self.hand_q = []
        self.prev_twist, self.prev_turn, self.prev_swing_axis, self.prev_delta, self.prev_bend = {}, {}, {}, {}, {}
        self.prev_sword = None
        self.exact_frames = []
        self.seen_wrist = [0, 0]
        for f in range(frames + 1):
            # Over the last four frames the limits' corrections fade out, so a clip ends exactly on
            # its planned pose (the next clip starts from it).
            self.settle = min(1.0, (frames - f) / 4.0)
            self.pose(fn(f))
            self.see_wrist(f)
            self.prev_twist = dict(self.last_twist)
            self.prev_turn = dict(self.elbow_turn)
            self.prev_swing_axis = dict(self.last_swing_axis)
            self.prev_delta = dict(self.last_delta)
            self.prev_bend = dict(self.last_bend)
            self.prev_sword = self.sword.to_quaternion()
            recs.append(self.record())
            self.exact_frames.append(bool(self.exact.get('RightHand')))
            swords.append(self.sword.copy())
            self.shortfall = max(self.shortfall, self.reach_short)
            self.worst_twist = max([self.worst_twist, *self.wrist_twist.values()])
            self.worst_bend = max([self.worst_bend, *self.wrist_bend.values()])
            self.clamped += 1 if self.wrist_clamped.get('RightHand') else 0
            held = self.world('SwordHand')
            self.hand_q.append(held.to_quaternion())
            self.blade_off.append(round(math.degrees(self.sword.to_quaternion().rotation_difference(held.to_quaternion()).angle) % 360, 1))
            if self.reach_short > 0.01:
                self.short_frames.append((f, round(self.reach_short, 3)))
        self.smooth_hand(recs, swords)
        return self.write(name, recs), swords

    def smooth_hand(self, recs, swords, slack=math.radians(35)):
        """Where the limits leave the sword hand turning far faster than the planned blade between
        two frames (a move asking for a wrist no arm has, the nearest one it can have changing
        side), that turn is spread over the frames round it. The first and last frames and the
        hand on the sheathed hilt are kept as solved. Then measures the hand again."""
        n = len(recs)
        plan = [0.0] + [min(d, 2 * math.pi - d) for d in (swords[i].to_quaternion().rotation_difference(swords[i + 1].to_quaternion()).angle for i in range(n - 1))]
        keep = {0, n - 1} | {i for i, e in enumerate(self.exact_frames) if e}
        for bone in ('RightArm', 'RightForeArm', 'RightHand'):
            for _ in range(30):
                q = [r[bone][1] for r in recs]
                for i in range(1, n):
                    if q[i].dot(q[i - 1]) < 0:
                        q[i] = -q[i]
                changed = False
                for i in range(1, n - 1):
                    if i in keep:
                        continue
                    a_ = q[i - 1].rotation_difference(q[i]).angle
                    b_ = q[i].rotation_difference(q[i + 1]).angle
                    if max(a_, b_) > max(plan[i], plan[i + 1]) + slack:
                        mid = q[i - 1].slerp(q[i + 1], 0.5)
                        q[i] = mid.slerp(q[i], 0.15)
                        recs[i][bone] = (recs[i][bone][0], q[i].normalized())
                        changed = True
                if not changed:
                    break
        self.hand_q = []
        for rec in recs:
            for bname, (loc, rot) in rec.items():
                pb = self.arm.pose.bones[bname]
                pb.location = loc
                pb.rotation_quaternion = rot
            self.update()
            self.hand_q.append(self.world('SwordHand').to_quaternion())

    def write(self, name, recs):
        self.ik_on(False)
        act = bpy.data.actions.new(name)
        act.use_fake_user = True
        self.assign(act)
        for f, rec in enumerate(recs):
            prev = recs[f - 1] if f else None
            for bname, (loc, rot) in rec.items():
                pb = self.arm.pose.bones[bname]
                if prev and rot.dot(prev[bname][1]) < 0:
                    rot = -rot
                    rec[bname] = (loc, rot)
                pb.location = loc
                pb.rotation_quaternion = rot
                pb.keyframe_insert('location', frame=f, group=bname)
                pb.keyframe_insert('rotation_quaternion', frame=f, group=bname)
        self.assign(None)
        return act


def wrist_blend(qa, qb, a, t):
    """Between two wrists (turns of the hand against the forearm): the forearm's turn about its own
    line `a` by angle, straight through (a hand rolls over through the middle, never a shortcut
    sideways through the wrist), and the wrist's bend by the shorter way."""
    def split(q):
        q = -q if q.w < 0 else q
        v = Vector((q.x, q.y, q.z))
        tw = 2 * math.atan2(v.dot(a), q.w)
        if tw > math.pi:
            tw -= 2 * math.pi
        return q @ Quaternion(a, tw).inverted(), tw
    sa, ta = split(qa)
    sb, tb = split(qb)
    if sa.dot(sb) < 0:
        sb = -sb
    return sa.slerp(sb, t) @ Quaternion(a, ta + (tb - ta) * t)


def blend(A, B, k):
    """Between two frames (no scale): position by lerp, turn by slerp."""
    la, ra, _ = A.decompose()
    lb, rb, _ = B.decompose()
    return Matrix.Translation(la.lerp(lb, k)) @ ra.slerp(rb, k).to_matrix().to_4x4()
