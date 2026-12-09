"""The sword clips, as poses over time (anim.py). Each clip is a function `clip(fig)` returning
(frames, pose_of_frame, events). Events are frame numbers the game needs: when the hand takes the
hilt (`grip`, the sword changes from the hip socket to the hand), when it lets go (`release`), when
a cut is at its fullest (`hit`), when a lunge starts and stops (`lunge`).

Positions are in the figure's frame (anim.py), scaled by its height, so every swordsman's clips
come from the same recipe.
"""
import math
from mathutils import Vector, Matrix
from anim import wrist_blend, sword_frame, ease, ease_in, ease_out, lerp, blend, catmull, slerp_path, norm

FPS = 24


class Stage:
    """Landmarks of one figure, so a recipe can say 'in front of the chest' and mean it for anyone."""

    def __init__(self, fig):
        self.fig = fig
        self.k = fig.height / 1.70
        sh = fig.shoulder
        self.rsh = sh['Right']
        self.lsh = sh['Left']
        self.chest = (sh['Right'] + sh['Left']) / 2 - Vector((0, 0, 0.12 * self.k))
        self.rfoot = fig.idle_foot['Right'].translation.copy()
        self.lfoot = fig.idle_foot['Left'].translation.copy()

    def at(self, x, y, z):
        """A point given in metres for a 1.70 m figure, measured from the floor under its middle."""
        return Vector((x * self.k, y * self.k, z * self.k))

    def foot(self, side, dx=0.0, dy=0.0, yaw=0.0, lift=0.0):
        base = self.rfoot if side == 'R' else self.lfoot
        return (base.x + dx * self.k, base.y + dy * self.k, yaw, lift * self.k)


def ready_sword(st, sway=0.0):
    """The ready stance's sword: held before the right hip-chest, the point forward and up, aimed
    at the throat of someone in front."""
    return sword_frame(st.at(-0.10, -0.34, 1.02 + sway), (0.18, -0.80, 0.42), (0.1, 0.0, -1.0))


READY = dict(
    hips=(0, 0.02, -0.04, -0.12, 0.04, 0),
    spine=(0.10, 0.10, 0),
    head=(0.02, -0.05),
    rgrip=1.0,
    relbow=None,
    lfoot=None, rfoot=None,
)


def ready_pose(st, sway=0.0):
    p = dict(READY)
    p['sword'] = ('hand', ready_sword(st, sway))
    p['rhand'] = ('grip',)
    # The free hand hangs at the side, closed.
    p['lhand'] = ('side', 1.0, None)
    p['lgrip'] = LEFT_FIST
    p['rfoot'] = st.foot('R', dx=-0.02, dy=-0.16, yaw=-0.2)
    p['lfoot'] = st.foot('L', dx=0.02, dy=0.10, yaw=0.35)
    p['relbow'] = st.at(-0.45, 0.10, 0.85)
    p['lelbow'] = None
    return p


# How closed the free left hand is while the sword is out: a fist.
LEFT_FIST = 0.95
# How far the left hand closes round the scabbard while it holds it (1 is the fitted grip).
SCABBARD_FIST = 1.0


def left_guard(st):
    """The left hand raised before the chest, palm out, fingers up: the off hand on guard."""
    fig = st.fig
    L0 = fig.idle_hand['Left']
    pos = st.at(0.16, -0.24, 1.22)
    # Turned from the idle so the fingers point up and the palm faces forward.
    R = Matrix.Rotation(math.radians(-80), 4, 'X') @ Matrix.Rotation(math.radians(70), 4, 'Y')
    return Matrix.Translation(pos) @ (R @ L0.to_3x3().to_4x4())


def mix(a, b, t):
    """Blends two pose dicts. Frames and matrices blend as frames, numbers and tuples by lerp."""
    out = {}
    for key in set(a) | set(b):
        va, vb = a.get(key), b.get(key)
        if va is None or vb is None:
            out[key] = vb if t >= 0.5 else va
            if out[key] is None:
                out[key] = va if va is not None else vb
            continue
        if key == 'sword':
            Sa = va[1] if va[0] == 'hand' else None
            Sb = vb[1] if vb[0] == 'hand' else None
            if Sa is not None and Sb is not None:
                out[key] = ('hand', blend(Sa, Sb, t))
            else:
                out[key] = vb if t >= 0.5 else va
        elif key in ('rhand', 'lhand'):
            if va[0] == 'free' and vb[0] == 'free':
                out[key] = ('free', blend(va[1], vb[1], t))
            elif va[0] == 'free' and vb[0] == 'side':
                out[key] = ('side', t, va[1])
            elif va[0] == 'side' and vb[0] == 'free':
                out[key] = ('side', 1 - t, vb[1])
            elif va[0] == 'side' and vb[0] == 'side':
                out[key] = ('side', 1.0, None)
            elif va[0] == vb[0] and len(va) > 1 and isinstance(va[1], (int, float)):
                out[key] = (va[0], lerp(va[1], vb[1], t)) + tuple(va[2:])
            else:
                out[key] = vb if t >= 0.5 else va
        elif isinstance(va, Vector):
            out[key] = va.lerp(vb, t)
        elif isinstance(va, (int, float)):
            out[key] = lerp(va, vb, t)
        elif isinstance(va, tuple) and all(isinstance(x, (int, float)) for x in va) and len(va) == len(vb):
            out[key] = lerp(va, vb, t)
        else:
            out[key] = vb if t >= 0.5 else va
    return out


def keyed(keys, f, curve=ease):
    """Between key poses: keys is [(frame, pose)], eased from one to the next."""
    for (fa, pa), (fb, pb) in zip(keys, keys[1:]):
        if fa <= f <= fb:
            return mix(pa, pb, curve((f - fa) / max(1e-6, fb - fa)))
    return keys[-1][1] if f > keys[-1][0] else keys[0][1]


# ── Draw ─────────────────────────────────────────────────────────────────────────────────────────
#
# From the idle: a glance down to the hilt and a little turn toward it, the right hand across with
# its fingers open, the left hand to the scabbard. The fingers close round the grip, and it rests
# there a beat. Then the blade comes out along the scabbard's line while the left hand turns the
# scabbard back and the body turns right; once the point is clear, into the ready stance.

PULL = 0.80          # how far the sword travels out before the point clears the mouth
# reach: the hand across and beside the hilt, open; grip: the palm on the handle, the fingers still
# open; closed: the fingers round it; pull: a beat later, the blade starts to move.
DRAW = dict(reach=8, grip=11, closed=13, pull=15, clear=24, ready=31)


# Where the blade comes out toward: from the left hip up across the chest to the space in front of
# the right shoulder. The arms of these figures reach about half a metre, so the whole line has to
# pass within reach of the right shoulder; the left hand turns the scabbard at the belt to aim it.
DRAW_AIM = Vector((-0.69, -0.40, 0.60))


# The body as the point clears: square again, a little lower, chest still turned a touch left so the
# right shoulder stays near the line.
PULL_HIPS = (0, 0, -0.03, 0.0, 0, 0)
PULL_SPINE = (0.06, 0.04, 0.0)


def best_aim(fig):
    """The draw's line for this figure: of the ways the scabbard could be aimed (up and across the
    chest), the one whose whole pull keeps the right wrist within the arm's reach of the shoulder
    and the blade in front of the body. Worked out once a figure, as it stands posed to pull."""
    if getattr(fig, 'draw_aim', None) is not None:
        return fig.draw_aim
    fig.pose(dict(hips=PULL_HIPS, spine=PULL_SPINE, rhand=('grip',), lhand=('scabbard', 1.0)))
    Sh = fig.world('SwordHip')
    sh = fig.world('RightArm').translation
    a = (fig.world('RightForeArm').translation - sh).length
    b = (fig.world('RightHand').translation - fig.world('RightForeArm').translation).length
    R = a + b - 0.015
    chest_front = fig.world('Spine01').translation.y - 0.16 * fig.height / 1.7
    best = None
    for slide_m in [x * fig.height / 1.7 for x in (SLIDE, SLIDE + 0.06, SLIDE + 0.12, SLIDE + 0.18, SLIDE + 0.24, SLIDE + 0.30, SLIDE + 0.36)]:
        for yaw_deg in range(180, 270, 5):
            for up_deg in range(5, 76, 5):
                yaw, up = math.radians(yaw_deg), math.radians(up_deg)
                d = Vector((math.cos(yaw) * math.cos(up), math.sin(yaw) * math.cos(up), math.sin(up)))
                q = (-(Sh.to_3x3().col[1])).rotation_difference(d)
                S0 = Matrix.Translation(Sh.translation) @ q.to_matrix().to_4x4() @ Matrix.Translation(-Sh.translation) @ Sh
                worst = 0.0
                bent = 0.0
                for i in range(17):
                    t = PULL * i / 16
                    # The left hand draws the scabbard back as the blade comes out (scabbard_tilt).
                    slide = -fig_present(fig) + (slide_m + fig_present(fig)) * (t / PULL)
                    S = Matrix.Translation(S0.to_3x3().col[1] * slide) @ S0 @ Matrix.Translation((0, -t, 0))
                    Hs = S @ fig.socket_hand
                    w = Hs.translation
                    worst = max(worst, (w - sh).length - R)
                    # The straightest the wrist can be here: the forearm keeps a fixed angle to the
                    # shoulder-to-hand line (the elbow only swings round it), so the hand can lie no
                    # nearer the forearm's line than its own angle to that line, less that.
                    D = min((w - sh).length, a + b - 1e-4)
                    cb = max(-1.0, min(1.0, (D * D + b * b - a * a) / (2 * D * b)))
                    off = (w - sh).angle(Hs.to_3x3().col[1]) - math.acos(cb)
                    bent = max(bent, math.degrees(max(0.0, off)))
                    # The blade's line in front of the chest: grip and the mouth both ahead of the robe.
                    g = S.translation
                    if 0.85 < g.z < 1.6 and abs(g.x) < 0.22 and g.y > chest_front:
                        worst = max(worst, g.y - chest_front)
                # Prefer a line that does not swing the scabbard far from where it hangs.
                # And a diagonal across the chest over a draw straight up over the head.
                # And as little sliding as will do.
                # And a line along which the hand can stay in line with the forearm the whole way.
                score = max(worst, 0) + 0.004 * max(0.0, bent - 30) + 0.02 * q.angle + 0.12 * max(0.0, up - math.radians(48)) + 0.05 * (slide_m - SLIDE * fig.height / 1.7)
                if best is None or score < best[0]:
                    best = (score, d, worst, slide_m, bent)
    fig.draw_aim = best[1]
    fig.slide_m = best[3]
    fig.draw_aim_short = best[2]
    print('AIM', [round(x, 3) for x in best[1]], 'short', round(best[2], 3), 'slide', round(best[3], 3), 'wrist at best', round(best[4]))
    return fig.draw_aim


# How far the left hand draws the scabbard back along its line as the right hand draws the blade
# (the scabbard stays on its cord at the belt).
SLIDE = 0.12


def scabbard_tilt(k, fig):
    """The left hand turns the scabbard, aiming its mouth up across the chest, and draws it back,
    as the blade comes out (from where it presented the hilt, present())."""
    h = fig.height / 1.7
    return ('aim', best_aim(fig), k, lerp(-fig_present(fig), fig_slide(fig), k))


def fig_slide(fig):
    """How far this figure's left hand draws the scabbard back during the pull (chosen with the line)."""
    best_aim(fig)
    return fig.slide_m


def fig_present(fig):
    """How far the left hand must push the scabbard up along its line for the right hand to reach
    the hilt with the body as it leans to take it (0 for a figure whose hilt is in reach)."""
    if getattr(fig, 'present_m', None) is not None:
        return fig.present_m
    fig.present_m = 0.0
    look = look_pose(fig)
    best = (10.0, 0.0)
    for i in range(-6, 23):
        s = i * 0.01
        fig.pose(dict(look, rhand=('grip',), lhand=('scabbard', 1.0), scabbard=('aim', Vector((0, 0, 1)), 0.0, -s)))
        if fig.reach_short + abs(s) * 0.02 < best[0]:
            best = (fig.reach_short + abs(s) * 0.02, s)
    fig.present_m = best[1]
    print('PRESENT', round(fig.present_m, 3))
    return fig.present_m


# How far the figure may lean in to take the hilt (1 was a deep bow).
MAX_LEAN = 0.3


def look_pose(fig):
    """Glancing down at the hilt and turned a little toward it, leaning in as far as this figure
    needs for the right hand to reach it (fig.lean, 0 to 1, found once a figure)."""
    def at(lean):
        return dict(head=(0.40, 0.32), spine=(0.12 + 0.35 * lean, 0.10 + 0.22 * lean, 0.0), hips=(0, 0, -0.02 - 0.07 * lean, 0.06 + 0.12 * lean, 0, 0))
    if getattr(fig, 'lean', None) is None:
        # Upright, as a swordsman stands to draw: at most a little lean. A hilt still out of reach
        # is brought to the hand by the left hand pushing the scabbard up (fig_present).
        fig.lean = MAX_LEAN
        for i in range(int(MAX_LEAN * 10) + 1):
            fig.pose(dict(at(i / 10), rhand=('grip',), lhand=('scabbard', 1.0)))
            if fig.reach_short < 0.004:
                fig.lean = i / 10
                break
        print('LEAN', fig.lean, 'short', round(fig.reach_short, 3))
    return at(fig.lean)


def present(fig, k):
    """The scabbard as the left hand presents the hilt, k of the way."""
    return ('aim', best_aim(fig), 0.0, -fig_present(fig) * k)


def draw_clip(fig):
    st = Stage(fig)
    T = DRAW
    idle = dict(rgrip=0.0, lgrip=0.0, sword=('hip', 0.0), rhand=('idle', 0.0), lhand=('idle', 0.0))
    look = look_pose(fig)

    def pose(f):
        if f <= T['reach']:
            # A glance to the hilt; the right hand across, opening; the left to the scabbard,
            # pushing the hilt up toward the right hand if this figure needs it (present).
            k = ease(f / T['reach'])
            p = mix(idle, look, k)
            p['rhand'] = ('reach', k)
            p['square'] = k
            p['scabbard'] = present(fig, k)
            p['rgrip'] = -0.35 * ease((f - 2) / 5)
            p['lhand'] = ('scabbard', ease(f / (T['reach'] + 1)))
            p['lgrip'] = SCABBARD_FIST * ease((f - 3) / 4)
            p['relbow'] = st.at(-0.40, 0.18, 0.95)
            return p
        p = dict(look)
        p['lhand'] = ('scabbard', 1.0)
        p['lgrip'] = SCABBARD_FIST
        p['relbow'] = st.at(-0.40, 0.18, 0.95)
        p['scabbard'] = present(fig, 1.0)
        if f <= T['grip']:
            # The palm onto the handle, the back of the hand to the front, the fingers still open.
            k = ease((f - T['reach']) / (T['grip'] - T['reach']))
            p['rhand'] = ('approach', k)
            p['rgrip'] = lerp(-0.35, -0.1, k)
            p['sword'] = ('hip', 0.0)
            return p
        p['rhand'] = ('grip',)
        p['sword'] = ('hip', 0.0)
        if f <= T['closed']:
            # Then the fingers close round it.
            p['rgrip'] = lerp(-0.1, 1.0, ease((f - T['grip']) / (T['closed'] - T['grip'])))
            return p
        p['rgrip'] = 1.0
        if f <= T['pull']:
            # The grip held a beat, before anything moves.
            return p
        if f <= T['clear']:
            k = (f - T['pull']) / (T['clear'] - T['pull'])
            e = ease(k)
            p['sword'] = ('hip', PULL * ease_in(k) * 0.35 + PULL * e * 0.65)
            p['scabbard'] = scabbard_tilt(e, fig)
            p['head'] = lerp(look['head'], (0.05, 0.0), e)
            p['spine'] = lerp(look['spine'], PULL_SPINE, e)
            p['hips'] = lerp(look['hips'], PULL_HIPS, e)
            p['relbow'] = st.at(-0.55, 0.0, 1.05)
            return p
        # Clear: to the ready stance, the scabbard let go back to where it hangs.
        k = ease((f - T['clear']) / (T['ready'] - T['clear']))
        fig.pose(dict(p, sword=('hip', PULL), scabbard=scabbard_tilt(1, fig), hips=PULL_HIPS, spine=PULL_SPINE, head=(0.05, 0.0)))
        S_out = fig.sheath_frame(PULL)
        start = dict(hips=PULL_HIPS, spine=PULL_SPINE, head=(0.05, 0.0), sword=('hand', S_out), rhand=('grip',), rgrip=1.0,
                     lhand=('free', fig.scabbard_hold()), lgrip=SCABBARD_FIST, relbow=st.at(-0.55, 0.0, 1.05), lelbow=None,
                     rfoot=st.foot('R'), lfoot=st.foot('L'))
        end = ready_pose(st)
        out = mix(start, end, k)
        out['scabbard'] = ('aim', best_aim(fig), 1 - k, fig_slide(fig) * (1 - k))
        # The wrist blends from how it holds the blade at the mouth to the ready stance's (forms.Clip).
        if getattr(fig, 'draw_wrists', None) is None:
            fig.held_sword(dict(start), exact=True)
            w0 = fig.held_wrist
            fig.held_sword(dict(end))
            fig.draw_wrists = (w0, fig.held_wrist)
        (qa, ta), (qb, tb) = fig.draw_wrists
        out['rhand'] = ('wrist', fig.hand_for(out['sword'][1]).translation, wrist_blend(qa, qb, fig.wrist_axis, k), lerp(ta, tb, k))
        return out

    return T['ready'], pose, dict(grip=T['grip'], clear=T['clear'])


def ready_clip(fig):
    """The ready stance, breathing: two seconds that loop."""
    st = Stage(fig)
    n = 48

    def pose(f):
        s = math.sin(2 * math.pi * f / n)
        p = ready_pose(st, sway=0.012 * s)
        p['hips'] = (0, 0.02, -0.04 + 0.006 * s, -0.12, 0.04, 0)
        return p
    return n, pose, {}


CLIPS = {
    'SwordDraw': draw_clip,
    'SwordReady': ready_clip,
}
