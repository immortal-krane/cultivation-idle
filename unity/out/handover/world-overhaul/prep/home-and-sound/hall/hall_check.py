"""The hall on paper: is the website's room left free for furniture, can one walk in and out, and is there nowhere to look out of the rock?
Runs without Blender, on the pickle that try.sh here makes: hall_check.py now.pkl
Each rule is also tried on a hall spoiled on purpose, which has to fail."""
import pickle
import sys

import numpy as np

W, D, HIGH = 7.0, 5.0, 2.5
(T, _, _, _), K = pickle.load(open(sys.argv[1], 'rb'))
BOX = np.array([[b[a + n] for n in '01' for a in 'xyz'] for b in K['boxes']])


def reaches_in(T):
    """Triangles with a part inside the room the furniture may use: each cut down by the room's six sides."""
    out = 0
    for t in T[(T.min(1) < (W, D, HIGH)).all(1) & (T.max(1) > (-W, -D, 0.001)).all(1)]:
        poly = [np.array(p, float) for p in t]
        for k, edge, s in ((0, W, 1), (0, -W, -1), (1, D, 1), (1, -D, -1), (2, HIGH, 1), (2, 0.001, -1)):
            cut = []
            for p, q in zip(poly, poly[1:] + poly[:1]):
                a, b = s * (edge - p[k]), s * (edge - q[k])
                if a > 1e-6:
                    cut.append(p)
                if (a > 1e-6) != (b > 1e-6):
                    cut.append(p + (q - p) * a / (a - b))
            poly = cut
            if not poly:
                break
        out += bool(poly)
    return out


def solids_in(B):
    return int(((B[:, 0] < W) & (B[:, 3] > -W) & (B[:, 1] < D) & (B[:, 4] > -D) & (B[:, 2] < HIGH) & (B[:, 5] > 0.001)).sum())


def way(B, body=0.4):
    """Nothing solid within a body's width of the line from where one arrives to where one leaves."""
    a, b = [next(s for s in K['spots'] if s['act'] == q) for q in ('arrive', 'leave')]
    for t in np.linspace(0, 1, 60):
        p = np.array([a['x'] + (b['x'] - a['x']) * t, a['y'] + (b['y'] - a['y']) * t])
        for q in B[(B[:, 5] > 0.1) & (B[:, 2] < 1.8)]:
            if np.hypot(*(p - np.clip(p, q[:2], q[3:5]))) < body:
                return False
    return True


def leaks(T, n=350):
    """Looks from many places in every direction: rays that meet nothing, or the back of a face, which is not drawn."""
    rng = np.random.default_rng(7)
    eyes = [(x, y, z) for x in (-6.7, -3, 0, 3, 6.7) for y in (-4.7, -1.5, 1.5, 4.7) for z in (0.3, 1.6, 2.9)] + [(0, y, z) for y in (-6.2, -7.7, -8.9) for z in (0.4, 1.6, 2.4)]
    a, e1, e2 = T[:, 0], T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
    nor, none, back, worst = np.cross(e1, e2), 0, 0, {}
    for e in eyes:
        d = rng.normal(size=(n, 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        s = np.array(e) - a
        q = np.cross(s, e1)
        for r in d:
            h = np.cross(r, e2)
            det = (e1 * h).sum(1)
            f = 1 / np.where(np.abs(det) < 1e-12, np.inf, det)
            u, v, t = f * (s * h).sum(1), f * (q @ r), f * (e2 * q).sum(1)
            ok = (np.abs(det) >= 1e-12) & (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > 1e-4)
            if not ok.any():
                none += 1
                continue
            i = np.where(ok, t, np.inf).argmin()
            if nor[i] @ r > 1e-9 and (nor[ok & (t < t[i] + 1e-3)] @ r > 0).all():
                back += 1
                k = tuple(np.round(np.array(e) + r * t[i], 1))
                worst[k] = worst.get(k, 0) + 1
    return none, back, sorted(worst, key=worst.get)[-8:]


bad = 0


def say(ok, words):
    global bad
    bad += not ok
    print('PASS' if ok else 'FAIL', words)


n = reaches_in(T)
say(n == 0, f'nothing drawn stands in the 14 by 10 m below {HIGH} m ({n} faces)')
say(solids_in(BOX) == 0, 'and nothing solid')
say(way(BOX), 'the way in and out is free')
none, back, where = leaks(T)
say(none == 0 and back == 0, f'nowhere to look out of the rock ({none} looks met nothing, {back} the back of a face {where})')
post = T.copy()
post[:, :, 0] *= 0.98
say(reaches_in(post) > 0, 'spoiled: walls drawn 14 cm in are found')
say(solids_in(np.vstack([BOX, [6.8, 0, 0, 7.2, 1, 2]])) > 0, 'spoiled: a solid thing by the wall is found')
say(not way(np.vstack([BOX, [0.2, -6.4, 0, 1, -6, 2]])), 'spoiled: a thing in the doorway is found')
say(sum(leaks(T[T[:, :, 0].min(1) < 7.0], 120)[:2]) > 0, 'spoiled: a missing wall is found')
sys.exit(bad)
