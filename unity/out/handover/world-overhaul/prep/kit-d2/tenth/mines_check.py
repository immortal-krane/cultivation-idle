"""The five lands' mines beside the shared one as it was at the commit before (OLD: its caverns.py), with stand-ins for Blender. Asks: the same rock to the last corner, the same spots;
nothing that stops one on a way or at a spot; every seam and cart as the game looks for them (lumps of 56 faces and 30 corners, and no other piece that would pass for
one); how many lamps, and the darkest place of each way. SPOIL=1 moves a column onto a way, to see that this is found."""
import importlib.util
import math
import os
from collections import Counter

import numpy as np

from d_kit import V, build, mesh, ns
from dry import draw, grid, png
import caverns
import mines

SRC = open(os.environ['COPY'] + '/build.py', encoding='utf8').read()
CAVE = eval(SRC[SRC.index('CAVE = {') + 7:SRC.index('}', SRC.index('CAVE = {')) + 1])


def lumps(m):
    """As MineOre.Lumps: pieces that hang together by position, of 56 triangles and 30 corners, outside the cave rock."""
    root = {}

    def find(a):
        while root[a] != a:
            root[a] = root[root[a]]; a = root[a]
        return a
    tris = []
    for f in m.bm.faces:
        n = m.mats[f.material_index].name
        if n in CAVE:
            continue
        q = [tuple(round(x, 5) for x in v.co) for v in f.verts]
        for a in q:
            root.setdefault(a, a)
        for k in range(1, len(q) - 1):
            tris.append((q[0], q[k], q[k + 1]))
        for a in q[1:]:
            root[find(q[0])] = find(a)
    t, c = Counter(find(q[0]) for q in tris), {}
    for a in root:
        c.setdefault(find(a), []).append(a)
    return sorted(tuple(np.round(np.mean(c[k], 0), 2)) for k in t if t[k] == 56 and len(c[k]) == 30)


spec = importlib.util.spec_from_file_location('caverns_old', os.environ['OLD'])
old = importlib.util.module_from_spec(spec); spec.loader.exec_module(old)
seed = sum(ord(ch) * (i + 1) for i, ch in enumerate('cavernMine'))
o_m, o = old.cavern({'name': 'cavernMine', 'seed': seed, 'cavern': 'mine'})
s_spec = {'name': 'cavernMine', 'seed': seed, 'cavern': 'mine'}
s_m, s = caverns.cavern(s_spec)
o_spec = {'name': 'x', 'seed': seed, 'cavern': 'mine'}; old.cavern(o_spec)
print('shared mine: lights', len(o['lights']), '->', len(s['lights']), ' spots the same', o['spots'] == s['spots'], ' boxes the same', o['boxes'] == s['boxes'], ' lumps', len(lumps(o_m)), len(lumps(s_m)))
base = lumps(o_m)
way = [(np.array(q), k) for k, w in enumerate(mines.WAYS) for q in ([tuple(p) for p, _, _ in mines.along(w, 0.4)])]
bad, pics = 0, []
for v in V:
    if v[0] != 'cavern' or v[1] == 'cavernMother':
        continue
    vs = dict(v[6])
    if os.environ.get('SPOIL'):
        d = mines.LANDS['emberWastes'][1]
        mines.LANDS['emberWastes'] = (mines.LANDS['emberWastes'][0], lambda c, rnd: (d(c, rnd), c.cols.append([-0.4, 9.6, 0, 0.4, 10.4, 1.2])))
        caverns.PLANS['mine_emberWastes'] = mines._plan('emberWastes')
    sp = dict({'name': v[1], 'seed': seed}, **vs)
    m, k = caverns.cavern(sp)
    faults = []
    if k['spots'] != o['spots']: faults.append('a spot has moved')
    if sp['shell'] != o_spec['shell']: faults.append('the rock is another')
    T = mesh(m)
    if not np.isfinite(T[0]).all(): faults.append('a point is no number')
    L = lumps(m)
    if len(L) != len(base): faults.append(f'{len(L)} lumps for {len(base)}')
    boxes = [[b[q] for q in ('x0', 'y0', 'z0', 'x1', 'y1', 'z1')] for b in k['boxes']]
    olds = [[b[q] for q in ('x0', 'y0', 'z0', 'x1', 'y1', 'z1')] for b in o['boxes']]
    for b in boxes:
        if b in olds: continue
        mid = ((b[0] + b[3]) / 2, (b[1] + b[4]) / 2)
        if any(math.hypot((a[0] + a[3]) / 2 - mid[0], (a[1] + a[4]) / 2 - mid[1]) < 0.4 for a in olds): continue  # a post where a post stood
        for q, _ in way:
            dx, dy = max(b[0] - q[0], q[0] - b[3], 0), max(b[1] - q[1], q[1] - b[4], 0)
            if math.hypot(dx, dy) < 0.8 and b[2] < q[2] + 1.8 and b[5] > q[2] + 0.3:
                faults.append(f'a box {mid[0]:.1f},{mid[1]:.1f} is {math.hypot(dx, dy):.2f} m from a way'); break
        for q in k['spots']:
            dx, dy = max(b[0] - q['x'], q['x'] - b[3], 0), max(b[1] - q['y'], q['y'] - b[4], 0)
            if math.hypot(dx, dy) < 0.45 and abs(q['z'] - b[2]) < 1.5: faults.append(f"a box at the spot {q['act']} {q['x']},{q['y']}")
    dim = lambda lights, q: sum(max(0, 1 - np.linalg.norm(q + (0, 0, 1) - (l['x'], l['y'], l['z'])) / l['reach']) ** 2 for l in lights)
    dark0, dark1 = min((dim(o['lights'], q), w) for q, w in way), min((dim(k['lights'], q), w) for q, w in way)
    bad += bool(faults)
    print(f"{v[1]:26}{len(T[0]):7} triangles  lamps {len(k['lights'])}  darkest {dark0[0]:.3f} (way {dark0[1]}) -> {dark1[0]:.3f} (way {dark1[1]})  {'; '.join(faults[:4])}", flush=True)
    lamp = [(l['x'], l['y'], l['z'], l['reach'], (1, .82, .6), 1.6) for l in k['lights']]
    for eye, to in (((0, 1.5, 1.95), (0, 9, 1.0)), ((21.9, 45.4, -4.1), (12, 50.6, -5.4)), ((3.5, 23.5, 1.9), (-5, 31, 1.0))):
        pics.append(draw(T, np.array(eye, float), np.array(to, float), W=560, H=350, lens=24, ground=None, sunp=0, lights=lamp, ambient=(.3, .3, .32), ss=2))
m, k = caverns.cavern({'name': 'cavernMother', 'seed': sum(ord(ch) * (i + 1) for i, ch in enumerate('cavernMother')), 'cavern': 'mother', 'rough': 0.3})
T = mesh(m); low = [b for b in k['boxes'] if b['x0'] < 0.4 and b['x1'] > -0.4 and b['y1'] < 16]
print('cavernMother', len(T[0]), 'triangles  lamps', len(k['lights']), ' spots', [(s['act'], s['x'], s['y'], s['z']) for s in k['spots']], ' on the way in:', low, ' finite', np.isfinite(T[0]).all())
bad += bool([b for b in low if b['y0'] > 1])
lamp = [(l['x'], l['y'], l['z'], l['reach'], (1, .82, .6), 1.8) for l in k['lights']]
for eye, to in (((0, 1.4, 1.9), (0.5, 7, 0.4)), ((-0.4, 12.4, -0.1), (0.3, 19, -0.3)), ((-3.6, 15.6, 0.2), (1.8, 20, -1.6))):
    pics.append(draw(T, np.array(eye, float), np.array(to, float), W=560, H=350, lens=24, ground=None, sunp=0, lights=lamp, ambient=(.3, .3, .32), ss=2))
for names in (('rootDoor',), ('rootDoor', 'rootDoorShut')):
    ms = [mesh(build(next(v for v in V if v[1] == n))[0]) for n in names]
    A = tuple(np.concatenate(q) for q in zip(*ms)); print(names[-1], len(ms[-1][0]), 'triangles')
    pics.append(draw(A, np.array((1.4, -5.2, 1.8)), np.array((0, 0, 1.2)), W=560, H=350, lens=38, ground=0.0, ss=2))
if os.environ.get('TREE'):  # the root door where the plan sets it, before the Mother Tree: the prop stands at x, y of the tree's own frame
    import wildwood
    w = wildwood.mother_tree({'name': 'motherTree', 'w': 74.0, 'd': 46.0, 'land': 'motherTree', 'seed': sum(ord(c) * (i + 1) for i, c in enumerate('motherTree'))}, 0)
    tree = mesh(w[0] if isinstance(w, tuple) else w); at = np.array([float(q) for q in os.environ['TREE'].split(',')] + [0.0])
    for names in (('rootDoorShut', 'rootDoor'), ('rootDoor',)):
        ms = [mesh(build(next(v for v in V if v[1] == n))[0]) for n in names]
        A = tuple(np.concatenate(q) for q in zip(tree, *[(m[0] + at, *m[1:]) for m in ms]))
        pics.append(draw(A, at + np.array((1.6, -7.5, 1.9)), at + np.array((0, 0, 1.6)), W=560, H=350, lens=30, ground=0.0, ss=2))
        pics.append(draw(A, at + np.array((-6.0, -17, 2.4)), at + np.array((0, 0, 3.5)), W=560, H=350, lens=26, ground=0.0, ss=2))
print(bad, 'with a fault')
png('mines.png', grid(pics, 3))
