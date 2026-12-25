"""Takes the changed places of single rooms (who may be where, and the steps there) into kit.json, without building the kit.

  blender --background --factory-startup --python art/blender/steamkit/roomrows.py -- <room,room...> [--do]
  blender ... roomrows.py -- <room,room...> --new [--do]     rooms whose .glb is there but which kit.json does not list yet

A place and its steps are words in kit.json, not a shape: so the room is built once more in memory and held against its row. Where its
triangles, its boxes or its lamps have changed it stops, for then the model itself is another and the kit has to be built (build.py).
Without --do it only says what would change.
With --new the room is held against its .glb instead (triangles, and how far it reaches), and its whole row is written. A room that has a
row already may be named too: nothing is written for it, but its row must come out the same, which proves the way.
"""
import ast
import json
import os
import struct
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import kits  # noqa: E402
import market  # noqa: E402
import landmarks  # noqa: E402,F401  (first: it and the city halls take each other in)
import country  # noqa: E402,F401
import furniture  # noqa: E402

KIT = os.path.join(HERE, '..', '..', 'models', 'steam', 'kit', 'kit.json')
kits.PROPS.update(market.PROPS)
furniture.mat = lambda name: bpy.data.materials.get(name) or bpy.data.materials.new(name)  # only the shape counts here
import rooms  # noqa: E402

for mod in list(sys.modules.values()):  # whoever took the old one by name
    if getattr(mod, 'mat', None) is not None and getattr(mod.mat, '__module__', '') == 'furniture' and mod is not furniture:
        mod.mat = furniture.mat

args = sys.argv[sys.argv.index('--') + 1:]
wanted = args[0].split(',')
with open(KIT, encoding='utf-8') as f:
    whole = json.load(f)
rows = {v['name']: v for v in whole['variants']}
found = {row[1]: row for row in rooms.variants() if row[0] == 'room'}
near = lambda a, b: json.dumps(json.loads(json.dumps(a), parse_float=lambda t: round(float(t), 4))) == json.dumps(json.loads(json.dumps(b), parse_float=lambda t: round(float(t), 4)))  # noqa: E731
wrong = 0


def wears():
    """build.py's own rule for what a colour becomes on a near model, taken out of it: the script itself cannot be imported."""
    keep = {'REF', 'AXES', 'LAND_STONE', '_tinted', 'material_target'}
    with open(os.path.join(HERE, 'build.py'), encoding='utf-8') as f:
        tree = ast.parse(f.read())
    tree.body = [n for n in tree.body if (n.name if isinstance(n, ast.FunctionDef) else n.targets[0].id if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) else '') in keep]
    space = {'landmarks': landmarks, 'kits': kits, 'SET': None}
    exec(compile(tree, 'build.py', 'exec'), space)
    return space['material_target']


def in_file(name):
    """The triangles of a room's .glb, and its extent in Blender's axes."""
    path = os.path.join(os.path.dirname(KIT), name + '.glb')
    with open(path, 'rb') as f:
        data = f.read()
    g = json.loads(data[20:20 + struct.unpack('<I', data[12:16])[0]])
    prims = [p for m in g['meshes'] for p in m['primitives']]
    at = [g['accessors'][p['attributes']['POSITION']] for p in prims]
    lo, hi = [min(a['min'][k] for a in at) for k in range(3)], [max(a['max'][k] for a in at) for k in range(3)]
    return sum(g['accessors'][p['indices']]['count'] for p in prims) // 3, (lo[0], -hi[2], lo[1], hi[0], -lo[2], hi[1]), len(data)


if '--new' in args:
    target, more = wears(), []
    for name in wanted:
        if name not in found:
            sys.exit(f'STOP: no room {name} in the recipes')
        _, _, w, d, storeys, wealth, extra = found[name]
        spec = dict({'name': name, 'w': w, 'd': d, 'storeys': storeys, 'wealth': wealth, 'roof': None, 'seed': 0}, **extra)
        spec['seed'] = sum(ord(c) * (i + 1) for i, c in enumerate(spec.get('base', name)))
        m, sk = rooms.inside(spec)
        obj, n = m.finish(collection_name='kit')
        tris, box, size = in_file(name)
        here = [min(v.co[k] for v in obj.data.vertices) for k in range(3)] + [max(v.co[k] for v in obj.data.vertices) for k in range(3)]
        count = {}
        for p in obj.data.polygons:
            hit = target(obj.data.materials[p.material_index].name)
            if hit:
                count[hit[0]] = count.get(hit[0], 0) + 1
        row = {'name': name, 'kit': 'room', 'w': w, 'd': d, 'storeys': storeys, 'wealth': wealth, 'triangles': {'LOD0': n}, 'sockets': sk, 'materials': dict(sorted(count.items())), 'bytes': size}
        off = max(abs(a - b) for a, b in zip(here, box))
        if n != tris or off > 0.002:
            wrong += 1
            print('NOT TAKEN', name, 'is not its file:', n, tris, 'off by', round(off, 4))
        elif name in rows:
            same = all(near(row[k], rows[name][k]) for k in row)
            wrong += not same
            print('HAS A ROW', name, 'and it comes out the same' if same else 'BUT ANOTHER: ' + str([k for k in row if not near(row[k], rows[name][k])]))
        else:
            more.append(row)
            print('NEW', name, n, 'triangles,', len(sk['spots']), 'places,', len(sk['boxes']), 'boxes')
    if '--do' in args and more and not wrong:
        last = max(i for i, v in enumerate(whole['variants']) if v['kit'] == 'room' and 'sheet' not in v)
        whole['variants'][last + 1:last + 1] = more
        whole['mmMaterials'] = sorted(set(whole['mmMaterials']) | {t for r in more for t in r['materials']})
        with open(KIT, 'w', encoding='utf-8') as f:
            json.dump(whole, f, indent=1)
        print('WRITTEN')
    sys.exit(1 if wrong else 0)

for name in wanted:
    if name not in found or name not in rows:
        sys.exit(f'STOP: no room {name} in the ' + ('recipes' if name not in found else 'kit'))
    _, _, w, d, storeys, wealth, extra = found[name]
    spec = dict({'name': name, 'w': w, 'd': d, 'storeys': storeys, 'wealth': wealth, 'roof': None, 'seed': 0}, **extra)
    spec['seed'] = sum(ord(c) * (i + 1) for i, c in enumerate(spec.get('base', name)))
    m, sk = rooms.inside(spec)
    obj, n = m.finish(collection_name='kit')
    old = rows[name]
    bad = [k for k in old['sockets'] if k != 'spots' and not near(old['sockets'][k], sk[k])] + (['triangles'] if n != old['triangles']['LOD0'] else [])
    a, b = old['sockets']['spots'], sk['spots']
    if len(a) != len(b) or any(p['act'] != q['act'] or p['look'] != q['look'] for p, q in zip(a, b)):
        bad.append('who is in it')
    if bad:
        wrong += 1
        print('NOT TAKEN', name, 'differs in', bad, n, old['triangles'])
        continue
    for p, q in zip(a, b):
        if not near(p, q):
            print('ROW', name, p['act'], [round(p[k], 2) for k in 'xyz'], '->', [round(q[k], 2) for k in 'xyz'], 'way', q['way'])
    old['sockets']['spots'] = [p if near(p, q) else q for p, q in zip(a, b)]
if '--do' in args and not wrong:
    with open(KIT, 'w', encoding='utf-8') as f:
        json.dump(whole, f, indent=1)
    print('WRITTEN')
