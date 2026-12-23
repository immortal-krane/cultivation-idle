"""lamps-hang.py [--set <set>] [names ...]: does every paper lantern hang on something, and does none stand in a roof?
Builds the kit's models on paper (no Blender, no Unity) and FAILS (exit 1) on: a lantern whose cord, hook and caps touch nothing that
holds them; a lantern that goes through a roof or a bough; a cord that goes
through one on its way up. Without names it
goes through every model of the shared kit, or of the set. Run it in a copy made as `lamps-hang.sh` does (COPY: the kit's code to look at)."""
import re, sys, time
ARGS = sys.argv[1:]
SET = ARGS[ARGS.index('--set') + 1] if '--set' in ARGS else None
ARGS = [a for a in ARGS if a not in ('--set', SET)]
_src = open('d_kit.py', encoding='utf8').read().split("if __name__")[0]
exec(_src.replace("sys.argv=['x']", "sys.argv=['x']" + (f"+['--set','{SET}']" if SET else '')))

_far = open(COPY + '/build.py', encoding='utf8').read()
_far = _far[_far.index('def far_lantern'):_far.index('near_lantern =')]
exec(_far, dict(kits=kits, kit=kit), _got := {})
FAR = _got['far_lantern']
NEAR, SOFT = 0.03, ('woodLeaf', 'woodVine', 'kitLeaf')        # what counts as touching (m); leaves and flowers may brush a lantern
ROOF = ('tile', 'roof', 'ridge', 'thatch', 'woodBark')        # what no lantern may stand in: a roof, or a bough of a tree
PARTS = []
_add = kit.Model.add


def add(self, verts, faces, mat, *a, **k):
    M = k.get('M') or (a[2] if len(a) > 2 else None)
    v = np.array([tuple((M @ Vector(q)) if M else q)[:3] for q in verts], float)
    t = [(f[0], f[i], f[i + 1]) for f in faces for i in range(1, len(f) - 1)]
    if len(v) and t:
        PARTS.append((mat.name, v[np.array(t)], v.min(0), v.max(0), v))
    return _add(self, verts, faces, mat, *a, **k)


kit.Model.add = add


def near(p, T):
    """The least distance from any of the points `p` to any of the triangles `T`."""
    best = 9.0
    a, ab, ac = T[:, 0], T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
    for q in p:
        w = q - a
        d00, d01, d11, d20, d21 = (ab * ab).sum(1), (ab * ac).sum(1), (ac * ac).sum(1), (w * ab).sum(1), (w * ac).sum(1)
        den = d00 * d11 - d01 * d01
        ok = den > 1e-14
        den = np.where(ok, den, 1)
        s, t = (d11 * d20 - d01 * d21) / den, (d00 * d21 - d01 * d20) / den
        flat = np.where(ok & (s >= 0) & (t >= 0) & (s + t <= 1), np.linalg.norm(w - s[:, None] * ab - t[:, None] * ac, axis=1), 9.0)
        best = min(best, flat.min())
        for o, e in ((T[:, 0], ab), (T[:, 0], ac), (T[:, 1], T[:, 2] - T[:, 1])):
            u = np.clip(((q - o) * e).sum(1) / np.maximum((e * e).sum(1), 1e-12), 0, 1)
            best = min(best, np.linalg.norm(q - o - u[:, None] * e, axis=1).min())
        if best < NEAR:
            break
    return best


def crosses(S, T):
    """Whether any edge of the triangles `S` goes through a triangle of `T`."""
    e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
    for i in range(3):
        for o, d in zip(S[:, i], S[:, (i + 1) % 3] - S[:, i]):
            h = np.cross(d, e2)
            det = (e1 * h).sum(1)
            ok = abs(det) > 1e-12
            f = 1 / np.where(ok, det, 1)
            s = o - T[:, 0]
            u, q = f * (s * h).sum(1), np.cross(s, e1)
            v, t = f * (q @ d), f * (e2 * q).sum(1)
            if (ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t >= 0) & (t <= 1)).any():
                return True
    return False


def close(p, q, by=NEAR):
    return (p[2] <= q[3] + by).all() and (q[2] <= p[3] + by).all()


def touch(p, q):
    if not close(p, q):
        return False
    line = np.linspace((p[2] + p[3]) / 2 * (1, 1, 0) + p[2] * (0, 0, 1), (p[2] + p[3]) / 2 * (1, 1, 0) + p[3] * (0, 0, 1), max(2, int((p[3][2] - p[2][2]) / 0.02)))
    line = line[(line >= q[2] - NEAR).all(1) & (line <= q[3] + NEAR).all(1)] if thin(p) else p[4][:0]
    if near(np.concatenate([p[4], line]), q[1]) < NEAR or len(q[4]) < 400 and near(q[4], p[1]) < NEAR:
        return True
    return crosses(p[1], q[1]) or crosses(q[1], p[1])      # a post that runs up into the lantern it carries


def thin(p):
    """A cord, a hook or a cap."""
    w = p[3] - p[2]
    return max(w[:2]) < 0.13 or p[0].startswith('lanternCap')


def over(p, parts):
    """How far over the point `p` the next thing is, and what."""
    best = (99.0, 'nothing')
    for q in parts:
        if thin(q) or q[3][2] < p[2] or not (q[2][:2] <= p[:2]).all() or not (q[3][:2] >= p[:2]).all():
            continue
        a, b, c = q[1][:, 0], q[1][:, 1], q[1][:, 2]
        d = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
        ok = abs(d) > 1e-10
        d = np.where(ok, d, 1)
        u = ((p[0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (p[1] - a[:, 1])) / d
        v = ((b[:, 0] - a[:, 0]) * (p[1] - a[:, 1]) - (p[0] - a[:, 0]) * (b[:, 1] - a[:, 1])) / d
        z = a[:, 2] + u * (b[:, 2] - a[:, 2]) + v * (c[:, 2] - a[:, 2]) - p[2]
        k = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (z > 0)
        if k.any() and z[k].min() < best[0]:
            best = (float(z[k].min()), q[0])
    return best


def look(parts):
    """(how many lanterns, what is wrong)."""
    caps = [p for p in parts if p[0].startswith('lanternCap')]
    # what has a lantern's cap: flames, ore and glowing glass wear the same paper
    bad, lamps = [], [p for p in parts if re.fullmatch('lanternPaper[0-9a-f]{6}', p[0]) and any(touch(p, q) for q in caps)]
    for lamp in lamps:
        chain, todo, held = [lamp], [lamp], []
        while todo:
            p = todo.pop()
            for q in parts:
                if any(q is c for c in chain) or any(q is c for c in held) or not touch(p, q):
                    continue
                if thin(q) or q[0].startswith('lanternPaper'):
                    chain.append(q)
                    todo.append(q)
                    if q[2][2] < 0.15 and not q[0].startswith('lantern'):
                        held.append(q)                     # a thin post on the ground
                elif not q[0].startswith(SOFT) or p is not lamp:
                    held.append(q)
        at = [round(float(c), 1) for c in (lamp[2] + lamp[3]) / 2]
        held = [q for q in held if not q[0].startswith(SOFT)]
        if not held:
            top = max(chain, key=lambda c: c[3][2])
            gap, what = over(np.array([*((top[2] + top[3]) / 2)[:2] + (0.003, 0.004), top[3][2]]), parts)
            bad.append((at, f'hangs on nothing: {gap:.2f} m under {what}' if gap < 99 else 'hangs on nothing, and nothing is over it'))
        for q in parts:
            if any(q is c for c in chain) or not q[0].startswith(ROOF):
                continue
            if close(lamp, q, 0) and (crosses(lamp[1], q[1]) or crosses(q[1], lamp[1])):
                bad.append((at, 'stands in ' + q[0]))
            for c in chain[1:]:
                if c[3][2] - c[2][2] < 1.0 or not close(c, q, 0):
                    continue
                w = (c[2] + c[3]) / 2                      # a cord: what does its middle line go through, below its last 0.12 m?
                s = np.array([[(w[0], w[1], c[2][2]), (w[0], w[1], c[3][2] - 0.12), (w[0], w[1], c[2][2])]])
                if crosses(s, q[1]):
                    bad.append((at, 'its cord goes through ' + q[0]))
    return len(lamps), bad


if __name__ == '__main__':
    near_lantern = kits.P.lantern
    names, total, wrong, t = [a for a in ARGS if not a.startswith('--')], 0, 0, time.time()
    for v in V:
        if names and v[1] not in names or v[0] in ('cavern', 'leaf'):
            continue
        for lod in (0, 1):
            if lod and v[0] in ('prop', 'room'):
                continue
            PARTS.clear()
            kits.P.lantern = FAR if SET and lod else near_lantern  # as build.py does
            try:
                build(v, lod)
            except Exception as e:
                print('NOT BUILT', v[1], lod, repr(e)[:100])
                wrong += not lod
                continue
            n, bad = look(PARTS)
            total += n
            wrong += len(bad)
            if bad or names:
                print(('FAIL ' if bad else 'ok   ') + v[1], 'LOD', lod, '|', n, 'lanterns |', '; '.join(f'{a} {w}' for a, w in bad), flush=True)
    print('lanterns looked at', total, '| wrong', wrong, '|', round(time.time() - t), 's')
    sys.exit(1 if wrong or not total else 0)
