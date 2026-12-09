"""The sword forms, written as key poses (moves.py has the draw and the ready stance).

A clip is a list of keys, each a frame and the fields it changes; a field a key leaves out carries
on from the key before. Between keys every number eases from one to the next, the hilt travels a
smooth path through all the keys' hilts, and the blade turns by the shortest way.

Hilt positions are in the figure's frame (it faces -Y, its left +X), in metres for a figure 1.70 m
tall, and scaled to the figure. A sword key is (grip, blade, edge): where the hand holds it, which
way the point goes, and which way the leading edge faces.

The forms (docs/3D-WORLD-PLAN.md; the game side is src/world3d/swordClips.ts):

- Four Currents Sword, the Strike combo: a downward chop, a horizontal cut right to left, a rising
  slash from low left to a high finish over the right shoulder, and a straight thrust. Each cut
  starts from the last one's finish; each finish has its own way back to ready.
- Drawing Moon: from the sheath, poised low, the hand closes on the hilt and the draw itself is one
  broad sweep left to right. From the ready stance the sword is brought back to the left hip first.
- Cloud-Piercing Thrust: a gather, a long low lunge with the blade level, and back.
- Returning Mirror: a guard with the blade upright before you, its flat to the foe; a parry that
  turns a blow outward; a riposte cutting down from the high left.
- Sheathe: the point back to the mouth, home along the scabbard's line, the hand lets go.
"""
import math
from mathutils import Vector, Matrix
from anim import wrist_blend, sword_frame, ease, ease_in, ease_out, lerp, blend, catmull
import moves
from moves import Stage, ready_pose, left_guard, LEFT_FIST, SCABBARD_FIST, PULL, best_aim, scabbard_tilt, PULL_HIPS, PULL_SPINE, present, fig_present

SIDE_HAND = ('guard', 'chest', 'back', 'forward')

CURVES = {'io': ease, 'in': ease_in, 'out': ease_out, 'lin': lambda t: max(0.0, min(1.0, t))}


def K(f, **kw):
    kw['f'] = f
    return kw


class Clip:
    def __init__(self, fig, keys, events):
        self.fig = fig
        self.st = Stage(fig)
        self.events = events
        full = []
        cur = {}
        for k in keys:
            cur = {**cur, **k}
            full.append(dict(cur))
        self.keys = full
        self.frames = full[-1]['f']
        # Each key's sword as a frame in the world.
        self.S = [self.sword(k) for k in full]
        # Each key's blade turned to where the joint limits let the hand hold it (its hilt stays), so
        # the frames between run from one pose the arm can make to the next, instead of the limits
        # catching up on an unreachable key in a frame or two.
        # And each key's wrist and elbow as the arm makes them: between keys those are what blend, so
        # the wrist never passes through a turn it cannot make on the way from one key to the next.
        self.W = [None] * len(full)
        for j, k in enumerate(full):
            if self.S[j] is not None:
                # A key given as a frame (on the hilt at the mouth, the ready stance) is held exactly.
                H = fig.held_sword(self.pose(k['f']), exact=isinstance(k.get('sw'), Matrix))
                if not isinstance(k.get('sw'), Matrix):
                    self.S[j] = Matrix.Translation(self.S[j].translation) @ H.to_quaternion().to_matrix().to_4x4()
                self.W[j] = fig.held_wrist

    def sword(self, k):
        st = self.st
        sw = k.get('sw')
        if sw is None:
            return None
        if isinstance(sw, Matrix):
            return sw
        g, b, e = sw
        return sword_frame(self.reach(st.at(*g)), b, e)

    # The sword arm reaches further: every key's hilt is moved out from the shoulder by REACH, held
    # short of a straight arm (REACH_CAP of the arm's full length, hand and grip included).
    REACH = 1.15
    REACH_CAP = 0.93

    def reach(self, G):
        fig = self.fig
        W = fig.idle_world
        sh = W['RightArm'].translation
        full = (W['RightForeArm'].translation - sh).length + (W['RightHand'].translation - W['RightForeArm'].translation).length + fig.hand_socket.translation.length
        v = G - sh
        d = v.length
        if d < 1e-6:
            return G
        # Full on the far keys (the strikes' ends), none on those held close (chambers, guards).
        w = max(0.0, min(1.0, (d / full - 0.50) / 0.20))
        d2 = min(d * (1 + (self.REACH - 1) * w), max(d, self.REACH_CAP * full))
        return sh + v * (d2 / d)

    def left(self, k):
        st, fig = self.st, self.fig
        lh = k.get('lh', 'guard')
        if isinstance(lh, Matrix):
            return lh
        L0 = fig.idle_hand['Left'].to_3x3().to_4x4()
        # Once the sword is out the free hand hangs at the side, closed (None: resolved with the hips,
        # anim.pose 'side'). 'guard', 'chest', 'back' and 'forward' were the raised off-hand poses.
        if lh in SIDE_HAND:
            return None
        if lh == 'idle':
            return fig.idle_hand['Left']
        if lh == 'back':
            # Thrown back and out for balance, palm down.
            return Matrix.Translation(st.at(0.42, 0.30, 1.10)) @ Matrix.Rotation(math.radians(30), 4, 'Z') @ L0
        if lh == 'forward':
            # Reaching ahead, fingers to the foe: the 'sword fingers' that aim a thrust.
            return Matrix.Translation(st.at(0.12, -0.40, 1.28)) @ Matrix.Rotation(math.radians(-85), 4, 'X') @ L0
        if lh == 'chest':
            return Matrix.Translation(st.at(0.06, -0.22, 1.20)) @ Matrix.Rotation(math.radians(-70), 4, 'X') @ Matrix.Rotation(math.radians(60), 4, 'Y') @ L0
        if lh == 'hip':
            # Resting at the left hip, on the scabbard's mouth.
            return Matrix.Translation(st.at(0.20, -0.08, 1.00)) @ L0
        raise ValueError(lh)

    def foot(self, side, v):
        return self.st.foot(side, *v) if v is not None else None

    def pose(self, f):
        keys = self.keys
        i = 0
        while i < len(keys) - 2 and f > keys[i + 1]['f']:
            i += 1
        a, b = keys[i], keys[i + 1]
        t = (f - a['f']) / max(1e-6, b['f'] - a['f'])
        e = CURVES[b.get('ease', 'io')](t)
        st = self.st
        p = {}
        for field in ('hips', 'spine', 'head'):
            if field in a or field in b:
                p[field] = lerp(a.get(field, b.get(field)), b.get(field, a.get(field)), e)
        for field in ('rgrip', 'lgrip'):
            ga = a.get(field, 1.0 if field == 'rgrip' else 0.35)
            gb = b.get(field, 1.0 if field == 'rgrip' else 0.35)
            if field == 'lgrip':
                ga = LEFT_FIST if self.left(a) is None else ga
                gb = LEFT_FIST if self.left(b) is None else gb
            p[field] = lerp(ga, gb, e)
        for side, field in (('R', 'rf'), ('L', 'lf')):
            va, vb = a.get(field), b.get(field)
            if va is not None or vb is not None:
                va = va if va is not None else (0, 0, 0, 0)
                vb = vb if vb is not None else (0, 0, 0, 0)
                v = lerp(tuple(va) + (0,) * (4 - len(va)), tuple(vb) + (0,) * (4 - len(vb)), e)
                p['rfoot' if side == 'R' else 'lfoot'] = st.foot(side, *v)
        for field, out in (('relbow', 'relbow'), ('lelbow', 'lelbow')):
            va, vb = a.get(field), b.get(field)
            if va is not None and vb is not None:
                p[out] = st.at(*lerp(va, vb, e))
        # The sword: the hilt along a smooth path through every key's, the blade turning between.
        Sa, Sb = self.S[i], self.S[i + 1]
        if Sa is not None and Sb is not None:
            run_lo = i
            while run_lo > 0 and self.S[run_lo - 1] is not None:
                run_lo -= 1
            run_hi = i + 1
            while run_hi < len(self.S) - 1 and self.S[run_hi + 1] is not None:
                run_hi += 1
            pts = [self.S[j].translation for j in range(run_lo, run_hi + 1)]
            u = (i - run_lo + e) / max(1, run_hi - run_lo)
            pos = catmull(pts, u) if len(pts) > 2 else Sa.translation.lerp(Sb.translation, e)
            rot = Sa.to_quaternion().slerp(Sb.to_quaternion(), e)
            p['sword'] = ('hand', Matrix.Translation(pos) @ rot.to_matrix().to_4x4())
            p['rhand'] = ('grip',)
            Wa, Wb = getattr(self, 'W', [None] * len(self.S))[i], getattr(self, 'W', [None] * len(self.S))[i + 1]
            if Wa is not None and Wb is not None:
                hand = self.fig.hand_for(p['sword'][1]).translation
                p['rhand'] = ('wrist', hand, wrist_blend(Wa[0], Wb[0], self.fig.wrist_axis, e), lerp(Wa[1], Wb[1], e))
        # The left hand.
        La, Lb = self.left(a), self.left(b)
        if La is None and Lb is None:
            p['lhand'] = ('side', 1.0, None)
        elif La is None:
            p['lhand'] = ('side', 1 - e, Lb)
        elif Lb is None:
            p['lhand'] = ('side', e, La)
        else:
            p['lhand'] = ('free', blend(La, Lb, e))
        if p['lhand'][0] == 'side':
            p.pop('lelbow', None)
        return p


def clip(fig, keys, events):
    c = Clip(fig, keys, events)
    return c.frames, c.pose, events


# ── Shared poses ─────────────────────────────────────────────────────────────────────────────────

def READY(fig, f, **over):
    """The ready stance as a key (the same as moves.ready_pose)."""
    st = Stage(fig)
    rp = ready_pose(st)
    k = dict(f=f, hips=rp['hips'], spine=rp['spine'], head=rp['head'], sw=rp['sword'][1], lh='guard', lgrip=0.35, rgrip=1.0,
             rf=(-0.02, -0.16, -0.2), lf=(0.02, 0.10, 0.35), relbow=(-0.45, 0.10, 0.85))
    k.update(over)
    return k


# The finishes of the four cuts: where each one ends, and the next begins.
def FIN1(f, **o):
    """The chop's finish: low before you, the point forward and down, weight forward."""
    k = K(f, hips=(0, -0.06, -0.10, -0.05, 0.10, 0), spine=(0.0, 0.28, 0), head=(0, 0.10),
          sw=((-0.04, -0.42, 0.98), (0.0, -0.80, -0.60), (0, -0.4, -1)), rf=(0.0, -0.30, -0.1), lf=(0.02, 0.12, 0.35),
          relbow=(-0.30, -0.05, 0.85), lh='chest', lgrip=0.35)
    k.update(o)
    return k


def FIN2(f, **o):
    """The horizontal cut's finish: carried through to the left, body turned with it."""
    k = K(f, hips=(0, -0.04, -0.08, 0.30, 0.05, 0), spine=(0.40, 0.12, 0), head=(-0.30, 0.0),
          sw=((0.28, -0.32, 1.18), (0.85, -0.50, 0.0), (0.5, 0.85, 0.0)), rf=(0.02, -0.22, 0.2), lf=(0.04, 0.12, 0.6),
          relbow=(0.05, -0.30, 1.00), lh='back', lgrip=0.2)
    k.update(o)
    return k


def FIN3(f, **o):
    """The rising slash's finish: high over the right shoulder, the point to the sky."""
    k = K(f, hips=(0, 0.0, 0.0, -0.30, -0.05, 0), spine=(-0.35, -0.12, 0), head=(0.15, -0.20),
          sw=((-0.22, -0.18, 1.66), (-0.15, -0.25, 1.0), (-0.6, -0.2, -0.2)), rf=(-0.02, -0.18, -0.25), lf=(0.04, 0.12, 0.3),
          relbow=(-0.55, 0.05, 1.40), lh='forward', lgrip=0.2)
    k.update(o)
    return k


def FIN4(f, **o):
    """The thrust's finish: arm long, the blade level at the chest of whatever is ahead."""
    k = K(f, hips=(0, -0.12, -0.12, 0.05, 0.12, 0), spine=(0.05, 0.18, 0), head=(0, 0.0),
          sw=((-0.06, -0.60, 1.20), (0.0, -1.0, 0.04), (1.0, 0.0, 0.0)), rf=(0.0, -0.42, -0.05), lf=(0.03, 0.18, 0.4),
          relbow=(-0.35, 0.10, 1.10), lh='back', lgrip=0.2)
    k.update(o)
    return k


# ── Four Currents Sword ──────────────────────────────────────────────────────────────────────────

def cut1(fig):
    """The chop: up over the head, then down through the middle."""
    return clip(fig, [
        READY(fig, 0),
        K(4, hips=(0, 0.04, -0.02, -0.08, -0.04, 0), spine=(0.05, -0.12, 0), head=(0, -0.08),
          sw=((-0.06, -0.10, 1.66), (0.0, 0.55, 0.83), (0, -1, 0.3)), relbow=(-0.40, 0.10, 1.45), lh='chest', ease='out'),
        K(7, sw=((-0.05, -0.38, 1.38), (0.0, -0.75, 0.66), (0, -0.6, -0.7)), ease='in'),
        FIN1(10, ease='out'),
    ], dict(hit=7))


def cut2(fig):
    """The horizontal cut: chambered at the right shoulder, carried right to left through the middle."""
    return clip(fig, [
        FIN1(0),
        K(4, hips=(0, 0.02, -0.06, -0.30, 0.02, 0), spine=(-0.45, 0.05, 0), head=(0.25, 0.0),
          sw=((-0.36, -0.05, 1.30), (-0.55, 0.80, 0.10), (0.0, -1.0, 0.0)), relbow=(-0.55, 0.15, 1.10), lh='chest', rf=(0.0, -0.24, -0.2), ease='io'),
        K(7, hips=(0, 0.0, -0.08, 0.0, 0.05, 0), spine=(0.0, 0.10, 0), head=(0.0, 0.0),
          sw=((-0.06, -0.46, 1.22), (0.0, -1.0, 0.0), (1.0, 0.0, 0.0)), relbow=(-0.40, 0.0, 1.05), ease='in'),
        FIN2(10, ease='out'),
    ], dict(hit=7))


def cut3(fig):
    """The rising slash: dropped low on the left, then up across to a high finish on the right."""
    return clip(fig, [
        FIN2(0),
        K(4, hips=(0, 0.0, -0.12, 0.25, 0.10, 0), spine=(0.30, 0.25, 0), head=(-0.15, 0.15),
          sw=((0.16, -0.30, 0.80), (0.45, -0.20, -0.87), (0.0, -0.3, 1.0)), relbow=(-0.05, -0.15, 0.80), lh='back', ease='io'),
        K(7, hips=(0, 0.0, -0.06, 0.0, 0.0, 0), spine=(0.0, 0.0, 0), head=(0.0, -0.05),
          sw=((-0.08, -0.44, 1.18), (-0.15, -0.75, 0.65), (-0.2, 0.4, 1.0)), relbow=(-0.40, -0.05, 1.05), ease='in'),
        FIN3(11, ease='out'),
    ], dict(hit=7))


def cut4(fig):
    """The thrust: down from high to a chamber at the right ribs, then straight out with a step."""
    return clip(fig, [
        FIN3(0),
        K(5, hips=(0, 0.06, -0.08, -0.25, 0.0, 0), spine=(-0.25, 0.0, 0), head=(0.1, 0.0),
          sw=((-0.24, -0.02, 1.12), (0.0, -1.0, 0.06), (1.0, 0.0, 0.0)), relbow=(-0.45, 0.25, 0.95), lh='forward', rf=(-0.02, -0.12, -0.2), ease='io'),
        K(7, sw=((-0.12, -0.40, 1.17), (0.0, -1.0, 0.05), (1.0, 0.0, 0.0)), ease='in'),
        FIN4(9, ease='out'),
    ], dict(hit=8))


def recover(fin):
    def make(fig):
        return clip(fig, [fin(0), READY(fig, 10, ease='io')], {})
    return make


# ── A Strike from the sheath: the draw and the chop in one ───────────────────────────────────────

def draw_cut(fig):
    """The hand to the hilt, closed, a short beat, the blade out along the draw's line up over the
    right shoulder, and straight on down into the chop's finish: the combo's first cut."""
    st = Stage(fig)
    T = dict(reach=4, grip=6, pull=9, clear=14, raised=16, fin=20)
    after = Clip(fig, [
        K(0, sw=None),
        K(T['raised'], hips=(0, 0.04, -0.02, -0.08, -0.04, 0), spine=(0.05, -0.12, 0), head=(0, -0.08),
          sw=((-0.06, -0.10, 1.66), (0.0, 0.55, 0.83), (0, -1, 0.3)), relbow=(-0.40, 0.10, 1.45), lh='chest', lgrip=0.35, rgrip=1.0,
          rf=(-0.02, -0.16, -0.2), lf=(0.02, 0.10, 0.35)),
        K(T['raised'] + 2, sw=((-0.05, -0.38, 1.38), (0.0, -0.75, 0.66), (0, -0.6, -0.7)), ease='in'),
        FIN1(T['fin'], ease='out'),
    ], {})
    look = moves.look_pose(fig)

    def pose(f):
        p = dict(look)
        p['relbow'] = st.at(-0.40, 0.18, 0.95)
        if f <= T['reach']:
            k = ease(f / T['reach'])
            p = moves.mix(dict(rgrip=0.0, lgrip=0.0, sword=('hip', 0.0)), dict(p), k)
            p['rhand'] = ('reach', k)
            p['square'] = k
            p['scabbard'] = present(fig, k)
            p['rgrip'] = -0.35 * k
            p['lhand'] = ('scabbard', k)
            p['lgrip'] = SCABBARD_FIST * k
            p['relbow'] = st.at(-0.40, 0.18, 0.95)
            return p
        p['lhand'] = ('scabbard', 1.0)
        p['lgrip'] = SCABBARD_FIST
        if f <= T['grip']:
            # The palm onto the handle, the fingers still open.
            k = ease((f - T['reach']) / (T['grip'] - T['reach']))
            p['rhand'] = ('approach', k)
            p['scabbard'] = present(fig, 1.0)
            p['rgrip'] = lerp(-0.35, -0.1, k)
            return p
        p['rhand'] = ('grip',)
        p['scabbard'] = present(fig, 1.0)
        # The fingers close, and only then does the blade move.
        p['rgrip'] = lerp(-0.1, 1.0, ease((f - T['grip']) / (T['pull'] - T['grip'] - 0.5)))
        if f <= T['pull']:
            return p
        p['rgrip'] = 1.0
        if f <= T['clear']:
            k = (f - T['pull']) / (T['clear'] - T['pull'])
            e = ease_in(k) * 0.5 + ease(k) * 0.5
            p['sword'] = ('hip', PULL * e)
            p['scabbard'] = scabbard_tilt(ease(k), fig)
            p['head'] = lerp(look['head'], (0.0, 0.0), e)
            p['spine'] = lerp(look['spine'], PULL_SPINE, e)
            p['hips'] = lerp(look['hips'], PULL_HIPS, e)
            p['relbow'] = st.at(-0.55, 0.0, 1.05)
            return p
        # Out: on up and over into the chop, the left hand letting the scabbard go.
        fig.pose(dict(p, sword=('hip', PULL), scabbard=scabbard_tilt(1, fig), hips=PULL_HIPS, spine=PULL_SPINE, head=(0, 0)))
        S_out = fig.sheath_frame(PULL)
        L_out = fig.scabbard_hold()
        start = Clip(fig, [K(0, hips=PULL_HIPS, spine=PULL_SPINE, head=(0, 0), sw=S_out, lh=L_out, lgrip=SCABBARD_FIST, relbow=(-0.55, 0.0, 1.05), rf=(0, 0, 0), lf=(0, 0, 0)),
                           *[{**k, 'f': k['f'] - T['clear']} for k in after.keys[1:]]], {})
        q = start.pose(f - T['clear'])
        sc_k = 1 - ease((f - T['clear']) / 4)
        q['scabbard'] = ('aim', best_aim(fig), sc_k, moves.fig_slide(fig) * sc_k)
        return q

    return T['fin'], pose, dict(grip=T['grip'], clear=T['clear'], hit=T['raised'] + 3)


# ── Drawing Moon ─────────────────────────────────────────────────────────────────────────────────

def moon_sweep(slant):
    """The sweep's keys, left to right through the front: hilt height rises by `slant` metres from
    the start to the finish (0 for the level sweep)."""
    h = 1.14
    return [
        dict(sw=((0.16, -0.40, h - slant * 0.5), (0.50, -0.86, -0.05 - slant * 0.3), (-0.3, -0.2, 0.0))),
        dict(sw=((-0.10, -0.50, h), (0.05, -1.0, -slant * 0.2), (-1.0, 0.0, 0.0))),
        dict(sw=((-0.44, -0.30, h + slant * 0.5), (-0.80, -0.60, slant * 0.4), (-0.6, 0.8, 0.0))),
        dict(sw=((-0.52, -0.06, h + slant * 0.6), (-0.95, 0.25, slant * 0.4), (-0.2, 1.0, 0.0))),
    ]


MOON_FIN = dict(hips=(0, -0.04, -0.12, -0.55, 0.06, 0), spine=(-0.40, 0.10, 0), head=(0.35, 0.0), relbow=(-0.70, 0.10, 1.15), lh='back', lgrip=0.2,
                rf=(-0.04, -0.32, -0.45), lf=(0.06, 0.18, 0.2))


def drawing_moon(slant=0.0):
    """From the sheath: poised low with the hand closed on the hilt, then the draw as one broad sweep."""
    def make(fig):
        st = Stage(fig)
        T = dict(poise=6, grip=9, hold=11, pull=14, front=16, fin=19, rest=23, ready=31)
        moves.look_pose(fig)
        lean = fig.lean
        poise = dict(hips=(0, 0.04, -0.12 - 0.05 * lean, 0.30 + 0.10 * lean, 0.10, 0), spine=(0.20 + 0.30 * lean, 0.18 + 0.18 * lean, 0.0), head=(-0.15, 0.10), rf=(0.0, -0.28, -0.15), lf=(0.04, 0.14, 0.45))
        sweep = moon_sweep(slant)

        def stance(p, k):
            for key, v in poise.items():
                if key in ('rf', 'lf'):
                    p['rfoot' if key == 'rf' else 'lfoot'] = st.foot('R' if key == 'rf' else 'L', *lerp((0, 0, 0), v, k))
                else:
                    base = (0,) * len(v)
                    p[key] = lerp(base, v, k)
            return p

        def pose(f):
            if f <= T['poise']:
                k = ease(f / T['poise'])
                p = stance(dict(sword=('hip', 0.0)), k)
                p['rhand'] = ('reach', k)
                p['square'] = k
                p['scabbard'] = present(fig, k)
                p['rgrip'] = -0.35 * k
                p['lhand'] = ('scabbard', k)
                p['lgrip'] = SCABBARD_FIST * k
                p['relbow'] = st.at(-0.40, 0.18, 0.95)
                return p
            p = stance(dict(sword=('hip', 0.0)), 1.0)
            p['lhand'] = ('scabbard', 1.0)
            p['lgrip'] = SCABBARD_FIST
            p['relbow'] = st.at(-0.40, 0.18, 0.95)
            if f <= T['grip']:
                # The palm onto the handle, the fingers still open.
                k = ease((f - T['poise']) / (T['grip'] - T['poise']))
                p['rhand'] = ('approach', k)
                p['scabbard'] = present(fig, 1.0)
                p['rgrip'] = lerp(-0.35, -0.1, k)
                return p
            p['rhand'] = ('grip',)
            p['scabbard'] = present(fig, 1.0)
            # The fingers close round it, held poised a moment.
            p['rgrip'] = lerp(-0.1, 1.0, ease((f - T['grip']) / (T['hold'] - T['grip'])))
            if f <= T['hold']:
                return p
            p['rgrip'] = 1.0
            if f <= T['pull']:
                k = (f - T['hold']) / (T['pull'] - T['hold'])
                e = ease_in(k)
                p['sword'] = ('hip', PULL * e)
                p['scabbard'] = scabbard_tilt(ease(k), fig)
                p['hips'] = lerp(poise['hips'], (0, 0.0, -0.12, 0.10, 0.08, 0), e)
                p['spine'] = lerp(poise['spine'], (0.10, 0.12, 0.0), e)
                p['head'] = lerp(poise['head'], (0.0, 0.05), e)
                p['relbow'] = st.at(-0.55, 0.0, 1.05)
                return p
            # Out of the mouth and straight on round in one sweep, then into the ready stance.
            fig.pose(dict(p, sword=('hip', PULL), scabbard=scabbard_tilt(1, fig), hips=(0, 0.0, -0.12, 0.10, 0.08, 0), spine=(0.10, 0.12, 0.0)))
            S_out = fig.sheath_frame(PULL)
            L_out = fig.scabbard_hold()
            keys = [K(0, hips=(0, 0.0, -0.12, 0.10, 0.08, 0), spine=(0.10, 0.12, 0.0), head=(0.0, 0.05), sw=S_out, lh=L_out, lgrip=SCABBARD_FIST, relbow=(-0.55, 0.0, 1.05),
                      rf=poise['rf'], lf=poise['lf']),
                    K(T['front'] - T['pull'], hips=(0, -0.02, -0.12, -0.15, 0.08, 0), spine=(-0.10, 0.10, 0), head=(0.1, 0.0), lh='chest', relbow=(-0.45, -0.10, 1.10), ease='in', **sweep[1]),
                    K(T['fin'] - T['pull'] - 1, ease='lin', **sweep[2]),
                    K(T['fin'] - T['pull'], ease='out', **{**MOON_FIN, **sweep[3]}),
                    K(T['rest'] - T['pull']),
                    READY(fig, T['ready'] - T['pull'], ease='io')]
            q = Clip(fig, keys, {}).pose(f - T['pull'])
            sc_k = 1 - ease((f - T['pull']) / 4)
            q['scabbard'] = ('aim', best_aim(fig), sc_k, moves.fig_slide(fig) * sc_k)
            return q

        return T['ready'], pose, dict(grip=T['grip'], clear=T['pull'], hit=T['front'], fin=T['fin'])
    return make


def drawing_moon_drawn(slant=0.0):
    """From the ready stance: the sword brought back to the left hip as if sheathed, then the sweep."""
    def make(fig):
        sweep = moon_sweep(slant)
        return clip(fig, [
            READY(fig, 0),
            # Back to the hip by frame 4, leaving three frames to turn the blade end for end into the
            # sweep: in two the hand would have to roll over faster than a forearm turns.
            K(4, hips=(0, 0.04, -0.12, 0.30, 0.10, 0), spine=(0.30, 0.18, 0), head=(-0.15, 0.08),
              sw=((0.20, -0.20, 1.02), (-0.30, 0.95, -0.05), (0.2, 0.0, 1.0)), lh='hip', lgrip=0.5, relbow=(-0.30, 0.10, 0.90),
              rf=(0.0, -0.28, -0.15), lf=(0.04, 0.14, 0.45), ease='io'),
            K(7, hips=(0, 0.02, -0.12, 0.15, 0.08, 0), spine=(0.12, 0.12, 0), head=(0.0, 0.05), relbow=(-0.40, -0.05, 1.05), ease='lin', **sweep[0]),
            K(8, hips=(0, -0.02, -0.12, -0.15, 0.08, 0), spine=(-0.10, 0.10, 0), head=(0.1, 0.0), lh='chest', ease='lin', **sweep[1]),
            K(10, ease='lin', **sweep[2]),
            K(11, ease='out', **{**MOON_FIN, **sweep[3]}),
            K(15),
            READY(fig, 23, ease='io'),
        ], dict(hit=8, fin=11))
    return make


# ── Cloud-Piercing Thrust ────────────────────────────────────────────────────────────────────────

THRUST = dict(gather=6, lunge=12, hold=15, ready=24)
# The game's lunge (swordForms.ts, FORM_LOOK.thrust.lunge) in its units, and the height it draws a
# figure (playerModel.ts, fitToHeight): the clip's feet are placed against exactly that travel.
LUNGE_GAME = 1.6
FIGURE_GAME = 2.35


def thrust(fig):
    """Gathered back on the right foot, then a long low lunge with the blade level, and back. The
    game carries the figure forward during the lunge (lunge_from to lunge_to), so the body here does
    not travel; the feet do what feet do under that travel: the back foot holds its ground while it
    can, the front foot leaves at once, both are off the ground for the last of the leap, and they
    land together as it ends. Then the back foot steps up to the ready stance."""
    T = THRUST
    st = Stage(fig)
    travel = LUNGE_GAME * fig.model_height / FIGURE_GAME
    keyed_ = Clip(fig, _thrust_keys(fig), {})
    back0 = keyed_.keys[1]['lf']        # the stance at the end of the gather
    front0 = keyed_.keys[1]['rf']
    back1 = (0.04, 0.30, 0.5)            # the lunge stance, against the body
    front1 = (0.0, -0.50, -0.05)
    ready_l = (0.02, 0.10, 0.35)
    k = st.k

    def done(f):
        return min(1.0, max(0.0, (f - T['gather']) / (T['lunge'] - T['gather'])))

    def lift(t, h):
        return h * math.sin(math.pi * min(1.0, max(0.0, t)))

    def pose(f):
        p = keyed_.pose(f)
        moved = travel * done(f) / k        # in the recipe's metres for a 1.70 m figure
        # The front foot: away at the lunge's start, carried through the air, down as it ends.
        if f <= T['gather']:
            rf = front0
            lifted_r = 0.0
        elif f <= T['lunge']:
            t = done(f)
            rf = lerp(tuple(front0[:3]), front1, ease(t))
            # In the air its body-relative place is free; on the ground it must not slide.
            lifted_r = lift(t, 0.10)
        else:
            rf = front1 if f <= T['hold'] else lerp(front1, (-0.02, -0.16, -0.2), ease((f - T['hold']) / (T['ready'] - T['hold'])))
            lifted_r = 0.0
        # The back foot: planted (sliding back against the body exactly as the body goes forward)
        # until it would be past its reach, then up and through the air to its landing.
        plant_until = 0.4
        if f <= T['gather']:
            lf = back0
            lifted_l = 0.0
        elif done(f) <= plant_until:
            lf = (back0[0], back0[1] + moved, back0[2])
            lifted_l = 0.0
        elif f <= T['lunge']:
            u = (done(f) - plant_until) / (1 - plant_until)
            start = (back0[0], back0[1] + travel * plant_until / k, back0[2])
            lf = lerp(start, back1, ease(u))
            lifted_l = lift(u, 0.08)
        elif f <= T['hold']:
            lf = back1
            lifted_l = 0.0
        else:
            u = (f - T['hold']) / (T['ready'] - T['hold'])
            lf = lerp(back1, ready_l, ease(u))
            lifted_l = lift(u, 0.06)
        p['rfoot'] = st.foot('R', rf[0], rf[1], rf[2], lifted_r)
        p['lfoot'] = st.foot('L', lf[0], lf[1], lf[2], lifted_l)
        return p

    return T['ready'], pose, dict(lunge_from=T['gather'], lunge_to=T['lunge'], hit=T['lunge'] - 1)


def _thrust_keys(fig):
    T = THRUST
    return [
        READY(fig, 0),
        K(T['gather'], hips=(0, 0.05, -0.10, -0.35, -0.04, 0), spine=(-0.25, -0.05, 0), head=(0.25, 0.0),
          sw=((-0.26, 0.04, 1.16), (0.02, -1.0, 0.03), (1.0, 0.0, 0.0)), relbow=(-0.45, 0.30, 1.0), lh='forward', lgrip=0.2,
          rf=(-0.02, -0.08, -0.25), lf=(0.03, 0.18, 0.5), ease='io'),
        K(T['lunge'], hips=(0, 0.0, -0.16, 0.08, 0.16, 0), spine=(0.08, 0.24, 0), head=(0.0, -0.05),
          sw=((-0.05, -0.62, 1.16), (0.0, -1.0, 0.02), (1.0, 0.0, 0.0)), relbow=(-0.32, 0.0, 1.10), lh='back', lgrip=0.2,
          rf=(0.0, -0.62, -0.05), lf=(0.04, 0.24, 0.5), ease='out'),
        K(T['hold']),
        READY(fig, T['ready'], ease='io'),
    ]


# ── Returning Mirror ─────────────────────────────────────────────────────────────────────────────

def GUARD(f, **o):
    """The guard: the blade upright before the right of the chest, its flat to the foe, the left
    palm behind the flat."""
    k = K(f, hips=(0, 0.04, -0.08, -0.10, 0.02, 0), spine=(0.0, 0.06, 0), head=(0.0, -0.02),
          sw=((-0.10, -0.34, 1.02), (0.04, -0.18, 1.0), (1.0, 0.0, 0.0)), relbow=(-0.45, 0.10, 0.80), lh='chest', lgrip=0.0,
          rf=(-0.02, -0.18, -0.2), lf=(0.02, 0.12, 0.4), rgrip=1.0)
    k.update(o)
    return k


def guard(fig):
    return clip(fig, [READY(fig, 0), GUARD(5, ease='out')], dict(set=5))


def guard_end(fig):
    return clip(fig, [GUARD(0), READY(fig, 6, ease='io')], {})


def parry(fig):
    """A short hard turn of the blade outward to the right and forward, meeting the blow, and back."""
    return clip(fig, [
        GUARD(0),
        K(3, sw=((-0.20, -0.42, 1.08), (-0.55, -0.40, 0.73), (0.7, -0.6, 0.0)), spine=(-0.18, 0.06, 0), hips=(0, 0.02, -0.10, -0.20, 0.02, 0), ease='out'),
        K(5),
        GUARD(10, ease='io'),
    ], dict(contact=3))


def riposte(fig):
    """From the guard: up over the left shoulder and a diagonal cut down to the low right, stepping
    in; then back to ready."""
    return clip(fig, [
        GUARD(0),
        K(4, hips=(0, 0.04, -0.06, 0.30, -0.02, 0), spine=(0.40, -0.08, 0), head=(-0.15, -0.05),
          sw=((0.10, -0.18, 1.50), (0.45, 0.45, 0.77), (-0.5, -0.5, 0.5)), relbow=(0.0, -0.15, 1.50), lh='back', ease='out'),
        K(7, hips=(0, -0.04, -0.10, 0.0, 0.10, 0), spine=(0.0, 0.18, 0), head=(0.0, 0.05),
          sw=((-0.08, -0.46, 1.20), (-0.30, -0.75, 0.30), (-0.5, 0.0, -0.8)), relbow=(-0.40, -0.05, 1.05), rf=(0.0, -0.36, -0.1), ease='in'),
        K(10, hips=(0, -0.08, -0.14, -0.35, 0.14, 0), spine=(-0.35, 0.22, 0), head=(0.20, 0.10),
          sw=((-0.32, -0.36, 0.92), (-0.60, -0.55, -0.55), (-0.3, 0.3, -1.0)), relbow=(-0.55, -0.05, 0.85), lh='chest', ease='out'),
        K(13),
        READY(fig, 21, ease='io'),
    ], dict(hit=7))


# ── Sheathe ──────────────────────────────────────────────────────────────────────────────────────

SHEATHE = dict(mouth=9, seat=19, release=22, idle=31)


def sheathe(fig):
    """The point brought back to the mouth (the left hand aiming the scabbard as for the draw), home
    along its line, a beat seated, the hand opens and both hands go back to rest."""
    st = Stage(fig)
    T = SHEATHE
    look = moves.look_pose(fig)

    def pose(f):
        if f <= T['mouth']:
            # From ready to the point at the mouth, the left hand coming to the scabbard and aiming it.
            k = ease(f / T['mouth'])
            fig.pose(dict(look, sword=('hip', PULL), scabbard=scabbard_tilt(1, fig), hips=PULL_HIPS, spine=PULL_SPINE))
            S_mouth = fig.sheath_frame(PULL)
            q = Clip(fig, [READY(fig, 0), K(T['mouth'], hips=PULL_HIPS, spine=PULL_SPINE, head=(0.25, 0.20), sw=S_mouth, lh='hip', lgrip=SCABBARD_FIST,
                                               relbow=(-0.55, 0.0, 1.05), rf=(0, 0, 0), lf=(0, 0, 0), ease='io')], {}).pose(f)
            # From where the ready stance holds the left hand (on guard), not from its rest at the side:
            # the sheathe begins where the ready stance ends, so the hand does not jump as it fades in.
            q['lhand'] = ('scabbard', ease(f / T['mouth']), q['lhand'][1] if q['lhand'][0] == 'free' else None)
            q['scabbard'] = scabbard_tilt(k, fig)
            return q
        p = dict(lhand=('scabbard', 1.0), lgrip=SCABBARD_FIST, rgrip=1.0, rhand=('grip',), relbow=st.at(-0.55, 0.0, 1.05))
        if f <= T['seat']:
            k = ease((f - T['mouth']) / (T['seat'] - T['mouth']))
            p['sword'] = ('hip', PULL * (1 - k))
            p['scabbard'] = scabbard_tilt(1 - k, fig)
            p['hips'] = lerp(PULL_HIPS, look['hips'], k)
            p['spine'] = lerp(PULL_SPINE, look['spine'], k)
            p['head'] = lerp((0.25, 0.20), look['head'], k)
            p['relbow'] = st.at(*lerp((-0.55, 0.0, 1.05), (-0.40, 0.18, 0.95), k))
            return p
        p.update(look)
        p['sword'] = ('hip', 0.0)
        p['relbow'] = st.at(-0.40, 0.18, 0.95)
        p['scabbard'] = present(fig, 1.0)
        if f <= T['release']:
            return p
        # The fingers open on the seated hilt, the hand lifts off it, then both go back to rest.
        k = ease((f - T['release']) / (T['idle'] - T['release']))
        opened, lifted = T['release'] + 2, T['release'] + 4
        if f <= opened:
            p['rhand'] = ('grip',)
            p['rgrip'] = lerp(1.0, -0.2, ease((f - T['release']) / 2))
        elif f <= lifted:
            p['rhand'] = ('approach', 1 - ease((f - opened) / 2))
            p['rgrip'] = -0.2
        else:
            p['rhand'] = ('reach', 1 - ease((f - lifted) / (T['idle'] - lifted)))
            p['rgrip'] = lerp(-0.2, 0.0, ease((f - lifted) / (T['idle'] - lifted)))
        p['scabbard'] = present(fig, 1 - k)
        p['lhand'] = ('scabbard', 1 - k)
        p['lgrip'] = SCABBARD_FIST * (1 - k)
        p['square'] = 1 - k
        for key in ('head', 'spine', 'hips'):
            p[key] = lerp(look[key], (0,) * len(look[key]), k)
        return p

    return T['idle'], pose, dict(release=T['seat'], seat=T['seat'], mouth=T['mouth'])


CLIPS = {
    **moves.CLIPS,
    'SwordSheathe': sheathe,
    'SwordDrawCut': draw_cut,
    'SwordCut1': cut1,
    'SwordCut2': cut2,
    'SwordCut3': cut3,
    'SwordCut4': cut4,
    'SwordRecover1': recover(FIN1),
    'SwordRecover2': recover(FIN2),
    'SwordRecover3': recover(FIN3),
    'SwordRecover4': recover(FIN4),
    'SwordMoon': drawing_moon(0.0),
    'SwordMoonDrawn': drawing_moon_drawn(0.0),
    'SwordMoonSlant': drawing_moon(0.32),
    'SwordMoonSlantDrawn': drawing_moon_drawn(0.32),
    'SwordThrust': thrust,
    'SwordGuard': guard,
    'SwordGuardEnd': guard_end,
    'SwordParry': parry,
    'SwordRiposte': riposte,
}
