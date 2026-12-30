"""Finds every flight of steps in the built kit models and measures it: rise, tread, width, how it ends below and above, headroom, and
the shape that stops the player against the steps as drawn. No Blender. Python with numpy:
  python measure.py <kit folder> <out.json> [part of parts] [name...]
An open house is measured with its rooms in it (`XOpen` with `XRoom0`...). Lengths in metres, z up, the front toward -y."""
import glob
import json
import math
import os
import struct
import sys
import numpy as np

KIND = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}


def world(nodes, i, up):
    x = nodes[i]
    if 'matrix' in x:
        M = np.array(x['matrix'], float).reshape(4, 4).T
    else:
        M = np.eye(4)
        a, b, c, d = x.get('rotation', (0, 0, 0, 1))
        M[:3, :3] = [[1 - 2 * (b * b + c * c), 2 * (a * b - c * d), 2 * (a * c + b * d)], [2 * (a * b + c * d), 1 - 2 * (a * a + c * c), 2 * (b * c - a * d)],
                     [2 * (a * c - b * d), 2 * (b * c + a * d), 1 - 2 * (a * a + b * b)]]
        M[:3, :3] *= np.array(x.get('scale', (1, 1, 1)))
        M[:3, 3] = x.get('translation', (0, 0, 0))
    return world(nodes, up[i], up) @ M if i in up else M


def load(path):
    """The drawn triangles of the nearest look, and the solid ones, each with its name."""
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j, base = json.loads(b[20:20 + n]), 28 + n

    def arr(k):
        a = j['accessors'][k]
        v = j['bufferViews'][a['bufferView']]
        w = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        t = KIND[a['componentType']]
        o = base + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        assert v.get('byteStride') in (None, w * t().nbytes)
        return np.frombuffer(b, t, a['count'] * w, o).reshape(-1, w)
    up = {c: i for i, x in enumerate(j['nodes']) for c in x.get('children', ())}
    drawn, solid = [], []
    for i, x in enumerate(j['nodes']):
        name = x.get('name', '')
        if 'mesh' not in x or not (name.startswith('COL') or name.endswith('_LOD0')):
            continue
        M = world(j['nodes'], i, up)
        for p in j['meshes'][x['mesh']]['primitives']:
            q = arr(p['attributes']['POSITION']).astype(float) @ M[:3, :3].T + M[:3, 3]
            q = np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1)
            f = arr(p['indices']).reshape(-1, 3).astype(int) if 'indices' in p else np.arange(len(q)).reshape(-1, 3)
            if 'RAMP' in name:  # Unity makes a slope from its corners alone, so which way its faces are wound says nothing
                t = q[f]
                k = np.sum(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]) * (t.mean(1) - q.mean(0)), 1) < 0
                f = np.where(k[:, None], f[:, ::-1], f)
            (solid if name.startswith('COL') else drawn).append((name, q[f]))
    return drawn, solid


def normals(T):
    n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


class Field:
    """Triangles one can drop a plumb line through."""
    def __init__(self, T):
        n = normals(T) if len(T) else np.zeros((0, 3))
        k = np.abs(n[:, 2]) > 0.05
        self.T, self.n = T[k], n[k]
        self.lo, self.hi = (self.T.min(1), self.T.max(1)) if k.any() else (np.zeros((0, 3)),) * 2

    def near(self, lo, hi):
        """Only what lies over a patch of ground."""
        k = (self.lo[:, 0] <= hi[0]) & (self.hi[:, 0] >= lo[0]) & (self.lo[:, 1] <= hi[1]) & (self.hi[:, 1] >= lo[1])
        f = Field.__new__(Field)
        f.T, f.n, f.lo, f.hi = self.T[k], self.n[k], self.lo[k], self.hi[k]
        return f

    def at(self, x, y):
        """Every height the plumb line meets, and which way that face looks."""
        k = (self.lo[:, 0] <= x) & (self.hi[:, 0] >= x) & (self.lo[:, 1] <= y) & (self.hi[:, 1] >= y)
        T = self.T[k]
        a, b, c = T[:, 0], T[:, 1], T[:, 2]
        d = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
        u = ((x - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (y - a[:, 1])) / d
        v = ((b[:, 0] - a[:, 0]) * (y - a[:, 1]) - (x - a[:, 0]) * (b[:, 1] - a[:, 1])) / d
        ok = (u > -1e-6) & (v > -1e-6) & (u + v < 1 + 1e-6)
        return (a[:, 2] + u * (b[:, 2] - a[:, 2]) + v * (c[:, 2] - a[:, 2]))[ok], self.n[k][ok, 2]

    def floor(self, x, y, below, least=-9.0):
        z, n = self.at(x, y)
        z = z[(n > 0.5) & (z <= below)]
        return max(least, float(z.max())) if len(z) else least

    def roof(self, x, y, above):
        z, _ = self.at(x, y)
        z = z[z > above]
        return float(z.min()) if len(z) else 99.0


def flats(T):
    """The flat faces that look up, put together where their triangles share an edge: (height, centre, long axis, half length, half depth)."""
    n = normals(T)
    T = T[n[:, 2] > 0.985]
    if not len(T):
        return []
    P, ix = np.unique((T.reshape(-1, 3) * 500).round().astype(int), axis=0, return_inverse=True)
    ix = ix.reshape(-1, 3)
    root = list(range(len(T)))

    def find(i):
        while root[i] != i:
            root[i] = root[root[i]]
            i = root[i]
        return i
    seen = {}
    for i, t in enumerate(ix):
        for a, b in ((0, 1), (1, 2), (2, 0)):
            e = (min(t[a], t[b]), max(t[a], t[b]))
            if e in seen:
                root[find(i)] = find(seen[e])
            else:
                seen[e] = i
    groups = {}
    for i in range(len(T)):
        groups.setdefault(find(i), []).append(i)
    out = []
    for g in groups.values():
        q = T[g].reshape(-1, 3)
        e = np.concatenate([T[g][:, 1] - T[g][:, 0], T[g][:, 2] - T[g][:, 1], T[g][:, 0] - T[g][:, 2]])[:, :2]
        size = np.ptp(q[:, :2], axis=0)
        if max(size) < 0.45 or np.ptp(q[:, 2]) > 0.06:
            continue
        area = np.linalg.norm(np.cross(T[g][:, 1] - T[g][:, 0], T[g][:, 2] - T[g][:, 0]), axis=1).sum() / 2
        best = None
        for d in e[np.argsort(-np.linalg.norm(e, axis=1))[:16]]:  # the long axis: along one of the longest edges
            L = np.linalg.norm(d)
            if L < 1e-6:
                continue
            d = d / L
            s, t = q[:, :2] @ d, q[:, :2] @ np.array([-d[1], d[0]])
            box = np.ptp(s) * np.ptp(t)
            if best is None or box < best[0] - 1e-6:
                best = (box, d, s.min(), s.max(), t.min(), t.max())
        box, d, s0, s1, t0, t1 = best
        if box <= 0 or area < box * 0.55:
            continue
        e2 = np.array([-d[1], d[0]])
        if t1 - t0 > s1 - s0:
            d, e2, s0, s1, t0, t1 = e2, -d, t0, t1, -s1, -s0
        if s1 - s0 < 0.45 or t1 - t0 < 0.05:
            continue
        out.append((float(q[:, 2].mean()), d * (s0 + s1) / 2 + e2 * (t0 + t1) / 2, d, (s1 - s0) / 2, (t1 - t0) / 2))
    return out


def flights(F):
    """Chains of flat faces that climb evenly one way."""
    F = [f for f in F if f[4] < 1.6]
    if len(F) < 2:
        return []
    F.sort(key=lambda f: f[0])
    z = np.array([f[0] for f in F])
    c = np.array([f[1] for f in F])
    ax = np.array([f[2] for f in F])
    L = np.array([f[3] for f in F])
    D = np.array([f[4] for f in F])
    nxt = {}
    for i in range(len(F)):
        for sign in (1, -1):
            g = np.array([-ax[i][1], ax[i][0]]) * sign  # the way up
            dz = z - z[i]
            k = np.where((dz > 0.07) & (dz < 0.62))[0]
            if not len(k):
                continue
            off = (c[k] - c[i]) @ g - D[k] + D[i]  # from this one's front edge to the next one's
            side = np.abs((c[k] - c[i]) @ ax[i])
            ok = (off > 0.03) & (off < 0.75) & (side < 0.35) & (np.abs(ax[k] @ ax[i]) > 0.985) & (np.minimum(L[k], L[i]) / np.maximum(L[k], L[i]) > 0.72)
            if ok.any():
                kk = k[ok]
                b = np.argmin(dz[kk] + off[ok] * 0.6 + side[ok])
                nxt[i, sign] = (int(kk[b]), g, float(off[ok][b]))
    out, used = [], set()
    for (i, sign) in sorted(nxt):
        if (i, sign) in used:
            continue
        way = nxt[i, sign][1]
        chain, runs, k, s = [i], [], i, sign
        while (k, s) in nxt and (k, s) not in used:
            used.add((k, s))
            j, g, run = nxt[k, s]
            if g @ way < 0.95:
                break
            chain.append(j)
            runs.append(run)
            s = 1 if np.array([-ax[j][1], ax[j][0]]) @ way > 0 else -1
            k = j
        if len(chain) >= 2:
            out.append((chain, runs, way, [F[q] for q in chain]))
    return out


def climb(hv, P, o, side, way, s0, s1, last, top, foot):
    """The player's body (0.35 m, 1.8 m tall, a step of 0.3 m) sent up the flight in a straight line on what is solid. None: it gets up;
    else [how far short of the last step's edge, at what height, why]."""
    start = [q for q in (hv.floor(*P(s0 + d, o), foot + 0.05) for d in (0.0, 0.3, 0.6)) if q > -5]
    z = min(start) if start else 0.0
    z = max(z, 0.0) if z < -3 else z
    for s in np.arange(s0, s1, 0.05):
        x, y = P(s, o)
        g = hv.floor(x, y, z + 0.32)
        ahead = hv.floor(x, y, z + 1.0)
        if g < -5:
            if ahead < -5 and s < last - 0.3:
                g = z if z < 0.35 else g  # the open ground before the foot
            if g < -5:
                return None if s >= last else [round(float(last - s), 2), round(z, 2), 'nothing solid underfoot']
        if ahead > z + 0.32:
            return [round(float(last - s), 2), round(z, 2), 'a step of %.2f' % (ahead - z)]
        if g < z - 0.5 and s < last:
            return [round(float(last - s), 2), round(z, 2), 'a drop of %.2f' % (z - g)]
        z = g
        for a in (-0.3, 0.0, 0.3):
            q = P(s + (0.3 if a == 0 else 0.0), o + a)
            h, _ = hv.at(*q)
            h = h[(h > z + 0.75) & (h < z + 1.75)]
            if len(h) and s < last:
                return [round(float(last - s), 2), round(z, 2), 'something solid %.2f above the step' % (h.min() - z)]
    return None if z > top - 0.35 else [0, round(z, 2), 'still %.2f below the last step' % (top - z)]


def measure(name, drawn, solid):
    seen = np.concatenate([t for _, t in drawn])
    S = np.concatenate([t for _, t in solid]) if solid else np.zeros((0, 3, 3))
    see, hard, res = Field(seen), Field(S), []
    for chain, runs, way, tr in flights(flats(seen)):
        zs = np.array([t[0] for t in tr])
        wide = min(t[3] for t in tr) * 2
        if np.mean(runs) < 0.1 or wide < 0.5 or len(tr) < 4 and (wide < 0.85 or np.mean(runs) < 0.16):
            continue  # shelves, goods and mouldings
        rises = np.diff(zs)
        half = min(t[3] for t in tr)
        side = np.array([-way[1], way[0]])
        front = [float(t[1] @ way - t[4]) for t in tr]
        mid = float(np.mean([t[1] @ side for t in tr]))
        P = lambda s, o=0.0: way * s + side * (mid + o)
        rise, run = float(rises.mean()), float(np.mean(runs))
        a, b = front[0] - 1.2, front[-1] + max(run, 0.3) + 1.2
        q = np.array([P(s, o) for s in (a, b) for o in (-half - 0.6, half + 0.6)])
        sv, hv = see.near(q.min(0), q.max(0)), hard.near(q.min(0), q.max(0))
        foot = [sv.floor(*P(front[0] - d), zs[0] + 0.05) for d in (0.12, 0.35)]
        deep = tr[-1][4] * 2
        past = [sv.floor(*P(front[-1] + min(deep, 0.75) + d), zs[-1] + 0.75) for d in (0.06, 0.3, 0.6)]
        # the walk: what stops the player, along the middle and both sides
        lines = {}
        for tag, o in (('mid', 0.0), ('left', -max(half - 0.4, 0)), ('right', max(half - 0.4, 0))):
            hz, vz, z0 = [], [], None
            for s in np.arange(a + 0.6, b - 0.55, 0.05):
                x, y = P(s, o)
                line = float(np.interp(s, front, zs)) if s < front[-1] else zs[-1]
                hz.append(hv.floor(x, y, line + 0.65))
                vz.append(sv.floor(x, y, line + 0.65))
            hz, vz = np.array(hz), np.array(vz)
            lines[tag] = (hz, vz)
        hz, vz = lines['mid']
        on = (np.arange(a + 0.6, b - 0.55, 0.05) >= front[0]) & (np.arange(a + 0.6, b - 0.55, 0.05) <= front[-1] + run)
        gap = (vz - hz)[on[:len(vz)]]
        stop = {}
        for tag, o in (('mid', 0.0), ('left', -max(half - 0.45, 0)), ('right', max(half - 0.45, 0))):
            stop[tag] = climb(hv, P, o, side, way, front[0] - 0.9, front[-1] + max(run, 0.3) + 0.5, front[-1], float(zs[-1]), float(zs[0]))
        head = 99.0
        for t, f in zip(tr, front):
            x, y = P(f + 0.15)
            head = min(head, min(sv.roof(x, y, t[0] + 0.45), hv.roof(x, y, t[0] + 0.45)) - t[0])
        res.append(dict(model=name, n=len(tr), z0=round(float(zs[0]), 2), z1=round(float(zs[-1]), 2), rise=round(rise, 3), rmin=round(float(rises.min()), 3), rmax=round(float(rises.max()), 3),
                        run=round(run, 3), runmin=round(min(runs), 3), runmax=round(max(runs), 3), deg=round(math.degrees(math.atan2(rise, run))), width=round(half * 2, 2),
                        foot=[round(float(tr[0][0] - f), 2) for f in foot], past=[round(float(p - zs[-1]), 2) for p in past], head=round(head, 2),
                        at=[round(float(v), 2) for v in P(front[0])], up=[round(float(v), 2) for v in way],
                        sink=round(float(gap.max()), 2) if len(gap) else 0, float_=round(float(-gap.min()), 2) if len(gap) else 0,
                        stop=stop, jump=round(float(max(np.diff(hz).max(), 0)), 2), solid=bool((hz > -5).any())))
    ramps = []
    for nm, t in solid:
        if 'RAMP' in nm:
            n = normals(t)
            k = (n[:, 2] > 0.1) & (n[:, 2] < 0.999)
            if k.any():
                ramps.append([round(math.degrees(math.acos(n[k][:, 2].max()))), *t.reshape(-1, 3).min(0).round(2).tolist(), *t.reshape(-1, 3).max(0).round(2).tolist()])
    return res, ramps


if __name__ == '__main__':
    kit, out = sys.argv[1:3]
    part = sys.argv[3] if len(sys.argv) > 3 else '0/1'
    files = sorted(os.path.basename(f)[:-4] for f in glob.glob(kit + '/*.glb'))
    sets = {}
    for f in files:
        base = f.split('Room')[0] if 'Room' in f and f.split('Room')[0] + 'Open' in files else None
        sets.setdefault(base + 'Open' if base else f, []).append(f)
    names = [q for q in sys.argv[4:] if q in sets] or sorted(sets)
    k, of = map(int, part.split('/'))
    all_, sl = [], {}
    for name in names[k::of]:
        d, s = [], []
        for f in sorted(sets.get(name, [name])):
            a, b = load(kit + '/' + f + '.glb')
            d += a
            s += b
        if d:
            r, m = measure(name, d, s)
            all_ += r
            if m:
                sl[name] = m
    json.dump(dict(flights=all_, ramps=sl, looked=len(names[k::of])), open(out, 'w'), indent=0)
    print(len(names[k::of]), 'models,', len(all_), 'flights,', len(sl), 'with walking slopes')
