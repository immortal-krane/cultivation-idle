"""Walks from every door of every built house to the ground before it, on what is solid: python doors.py <kit> <part of parts> [name...]"""
import sys, json, os
import numpy as np
import measure as M
kit, part = sys.argv[1:3]
k, of = map(int, part.split('/'))
J = json.load(open(kit + '/kit.json', encoding='utf8'))
V = [v for v in J['variants'] if (v.get('sockets') or {}).get('doors') and 'Room' not in v['name'] and (not sys.argv[3:] or v['name'] in sys.argv[3:])]
for v in V[k::of]:
    f = kit + '/' + v['name'] + '.glb'
    if not os.path.exists(f):
        continue
    d, s = M.load(f)
    D = M.Field(np.concatenate([t for _, t in d])); H = M.Field(np.concatenate([t for _, t in s])) if s else None
    for q in v['sockets']['doors']:
        for tag, F in (('solid', H), ('drawn', D)):
            if F is None:
                print(v['name'], 'has nothing solid'); break
            x, y, z = q['x'], q['y'], q['z']
            if y > 0:  # a door at the back or side is measured by hand
                print(v['name'], 'door not at the front', q); break
            got, big, at, lost = z, 0.0, None, None
            for i in range(1, 80):
                g = max(F.floor(x + o, y - i * 0.05, got + 0.3) for o in (-0.15, 0.0, 0.15))
                if g < -3:
                    g = 0.0 if got <= 0.32 else None
                if g is None:
                    lost = (round(got, 2), round(i * 0.05, 2)); break
                if got - g > big:
                    big, at = got - g, (round(got, 2), round(g, 2), round(i * 0.05, 2))
                got = g
            if lost or big > 0.31 or big > 0.24 and tag == 'drawn':
                print(v['name'], tag, 'door %.2f' % z, 'falls from %.2f at %.2f m out' % lost if lost else 'a drop of %.2f (%.2f to %.2f, %.2f m out)' % (big, *at))
print(len(V[k::of]), 'looked at')
