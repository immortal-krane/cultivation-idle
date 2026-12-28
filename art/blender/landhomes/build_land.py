"""Build one land's own houses, shops, barn and shed (art/blender/homes-<land>/land.py) the way the kit builds a region's set
(steamkit/build.py --set), into a folder of their own, without touching the kit:

    blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land frostpeak

Writes to art/blender/out/homes-<land>/:
  <name>.glb          each house, shop, barn and shed: <name>_LOD0, _LOD1, _LOD2 and COL_* boxes, as the kit's are
  <name>Open.glb      the same house with a real doorway (and stair), and <name>Room<i>.glb, its rooms
  steamKit_<set>.png  the set's own sheet (material steamKit_<set>; near faces wear the mm_ materials by name, as the kit's do)
  <set>.json          what steamkit/build.py writes to art/models/steam/kit/sets/<set>.json for a set
  previews/           each closed model from the front and the back, for the contact sheet (art/blender/sheet.mjs)
With `--only TallHouse,ShopTall` just those houses and their open ones, on the sheet the kit has now, into art/blender/out/homes-<land>-only/.
"""
import importlib.util
import json
import math
import os
import sys
import tempfile
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
BL = os.path.dirname(HERE)
sys.path[:0] = [os.path.join(BL, 'steamkit'), BL, HERE]  # the kit's own first, as in its build.py: both folders have a granary.py and a fens.py
import kit  # noqa: E402
import atlas  # noqa: E402
import kits  # noqa: E402
import market  # noqa: E402
import landmarks  # noqa: E402
import country  # noqa: E402,F401
import rooms  # noqa: E402
# The kit has a homes.py of its own by now (rooms.py has just read it): this folder's, by its path, and under that name for land.py.
_own = importlib.util.spec_from_file_location('homes', os.path.join(HERE, 'homes.py'))
homes = sys.modules['homes'] = importlib.util.module_from_spec(_own)
_own.loader.exec_module(homes)

kits.PROPS.update(market.PROPS)
# A room wears materials the whole kit makes before it (furniture.py mat refuses any other). This set is built alone, so the ones
# a room asks for and no house here has made are made as the kit makes them, by their names.
import furniture  # noqa: E402
P = kits.P
_kit_mat = furniture.mat
SPECIAL = {'caveFloor': lambda: P.flat('#57503f', name='caveFloor'), 'candle': lambda: P.flat('#a83a2a', name='candle'), 'scroll': lambda: P.flat('#d8cdb2', name='scroll'),
           'slitDark': lambda: P.flat('#2b2826', name='slitDark'), 'vatWater': lambda: P.flat('#2e3b40', name='vatWater'),
           'kitBronze': lambda: kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5), 'kitLattice': lambda: kits.Look(1).window}


def room_mat(name):
    m = bpy.data.materials.get(name)
    if m is not None:
        return m
    h = lambda at: '#' + name[at:at + 6]
    if name in SPECIAL:
        return SPECIAL[name]()
    if name.startswith('flat'):
        return P.flat(h(4), bands=name.endswith('b') and len(name) == 11)
    if name.startswith('jar'):
        return kit.painted(name, h(3), scale=6, depth=0.14, rough=0.5)
    if name.startswith('kitCloth'):
        return kit.painted(name, h(8), scale=3, depth=0.08)
    if name.startswith('planked'):
        return P.planked(h(7), float(name.split('_')[1]))
    if name.startswith('stone'):
        _, wide, row, rr = name.split('_')
        return P.stone(float(wide), float(row), hexcol=h(5), round_radius=float(rr) or None)
    if name.startswith('timber') and name[-1] in 'XYZ':
        return P.timber(h(6))[name[-1]]
    if name.startswith('lanternPaper'):
        return kit.painted(name, h(12), scale=7, depth=0.05)
    if name.startswith('potGlaze'):
        return kit.painted(name, h(8), scale=5, depth=0.14, rough=0.35)
    if name.startswith('vat'):
        return kit.painted(name, h(3), scale=5, depth=0.14, rough=0.5)
    if name.startswith('vegLeaf'):
        return kit.painted(name, h(7), scale=6, depth=0.18)
    tail = name[-6:]
    if len(name) > 6 and all(c in '0123456789abcdef' for c in tail):  # any other plain colour named by its hex
        return kit.painted(name, '#' + tail, scale=5, depth=0.12)
    return _kit_mat(name)


for mod in list(sys.modules.values()):
    if getattr(mod, 'mat', None) is _kit_mat:
        mod.mat = room_mat

ARGS = sys.argv[sys.argv.index('--') + 1:]
LAND = ARGS[ARGS.index('--land') + 1]
src = importlib.util.spec_from_file_location('land', os.path.join(BL, 'homes-' + LAND, 'land.py'))
land = importlib.util.module_from_spec(src)
src.loader.exec_module(land)
SET, SHEET = land.SET, 'steamKit_' + land.SET
ONLY = ARGS[ARGS.index('--only') + 1].split(',') if '--only' in ARGS else None
KIT = os.path.join(os.path.dirname(os.path.dirname(BL)), 'art', 'models', 'steam', 'kit')
OUT = os.path.join(BL, 'out', 'homes-' + LAND + ('-only' if ONLY else ''))
PREVIEW = os.path.join(OUT, 'previews')
os.makedirs(PREVIEW, exist_ok=True)

closed = [(k, n, w, d, st, wl, dict(x, roof=r)) for n, k, w, d, st, wl, r, x, _ in land.HOUSES]
lands = [('land', n, w, d, 1, 0, x) for n, w, d, x in land.BARNS]
opened = []
for n, k, w, d, st, wl, r, x, inside_ in land.HOUSES:  # as rooms.variants() makes them
    of = dict(x, open=True, roof=r)
    opened.append((k, n + 'Open', w, d, st, wl, dict(of, base=n)))
    opened += [('room', f'{n}Room{i}', w, d, st, wl, dict(h, kind=k, room='kit', base=n, of=of)) for i, h in enumerate(inside_)]
if '--closed' in ARGS:  # a quick look: no open houses and no rooms
    opened = []
VARIANTS = closed + lands + opened
if ONLY:
    VARIANTS = [v for v in VARIANTS if v[0] != 'room' and v[1].removesuffix('Open').endswith(tuple(ONLY))]
RECIPES = {'res': kits.residence, 'shop': kits.shop, 'land': homes.land, 'room': rooms.inside}

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)


def far_lantern(m, at, r=0.26, paper='#efe2c0', wood=kits.P.WOOD_DARK):
    M = kits.Matrix.Translation(at)
    glow, dark = kit.painted('lanternPaper' + paper.lstrip('#'), paper, scale=7, depth=0.05), kit.painted('lanternCap' + wood.lstrip('#'), wood, scale=5, depth=0.1)
    m.lathe([(r * 0.45, -0.22), (r, -0.26 - r * 0.6), (r, -0.26 - r * 1.2), (r * 0.45, -0.3 - r * 1.8)], glow, n=6, M=M, hint=lambda c, o=M.translation: kits.Vector((c.x - o.x, c.y - o.y, 0)))
    m.lathe([(0, -0.02), (r * 0.5, -0.24)], dark, n=4, smooth=False, M=M, hint=(0, 0, 1))


near_lantern = kits.P.lantern
t0 = time.perf_counter()
built = []
for kind, name, w, d, storeys, wealth, extra in VARIANTS:
    extra = dict(extra)
    roof = extra.pop('roof', None) if kind != 'land' else extra.get('roof')
    spec = dict({'name': name, 'w': w, 'd': d, 'storeys': storeys, 'wealth': wealth, 'roof': roof}, **extra)
    spec['seed'] = sum(ord(c) * (i + 1) for i, c in enumerate(spec.get('base', name)))
    objs, tris, sockets = {}, {}, None
    for lod in ((0,) if kind == 'room' else (0, 1, 2)):
        kits.P.lantern = far_lantern if lod else near_lantern
        res = RECIPES[kind](spec, lod)
        m, sk = res if isinstance(res, tuple) else (res, None)
        sockets = sockets or sk
        obj, n = m.finish(collection_name='kit')
        obj.name = f'{name}_LOD{lod}'
        objs[lod], tris[lod] = obj, n
    built.append((kind, spec, objs, sockets, tris))
kits.P.lantern = near_lantern
t_build = time.perf_counter() - t0

REF = {'plaster': 'e6dfcd', 'darkTimber': '6f4827', 'redLacquer': '9c3027', 'roofTiles': '48525e'}
AXES = {'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}
LAND_STONE = {landmarks.FACING.lstrip('#'): 2.4, landmarks.BASE.lstrip('#'): 3.1, landmarks.DRESSED.lstrip('#'): 2.8, landmarks.WHITE.lstrip('#'): 2.8, landmarks.WHITE_FACE.lstrip('#'): 2.4, '8a6a58': 1.5}


def _tinted(base, hexcol, size, axis=None):
    return ('mm_' + base if hexcol == REF.get(base) else 'mm_' + base + '_' + hexcol, size, axis)


def material_target(name):
    """steamkit/build.py's own, as it is for a set, and one more: a land's plain wall colours (homes.paint) wear the plaster, tinted."""
    if name == 'flate6dfcd':
        return ('mm_plaster', 3.0, None)
    if name == 'flatb39268b':
        return _tinted('plaster', 'b39268', 3.0)
    if name in homes.PLASTERED:
        return _tinted('plaster', name[4:10], 3.0)
    if name.startswith('timber') and name[-1] in AXES:
        hexcol = name[6:12]
        return _tinted('redLacquer' if hexcol == '9c3027' else 'darkTimber', hexcol, 1.0, AXES[name[-1]])
    for pre in ('roofFascia', 'roofUnder'):
        if name.startswith(pre):
            hexcol = name[len(pre):len(pre) + 6]
            return _tinted('redLacquer' if hexcol in ('9c3027', '80271f') else 'darkTimber', hexcol, 1.0)
    for pre in ('tilePan', 'tile'):
        if name.startswith(pre) and not name.startswith('tileCap'):
            return _tinted('roofTiles', name[len(pre):len(pre) + 6], 2.0)
    if name in ('pondWater', 'grassBlade', 'caveSky'):
        return ('own_' + name, 1.0, None)
    if name.startswith('lanternPaper'):
        return ('glow_' + name[12:18], 1.0, None)
    if name[5:11] in LAND_STONE and name.startswith('stone'):
        return ('mm_stoneFoundation_' + name[5:11], LAND_STONE[name[5:11]], None)
    if name.startswith('stone') and name[5:11] != kits.P.STONE.lstrip('#'):
        wide = float(name.split('_')[1])
        return ('mm_stoneFoundation_' + name[5:11], 2.0 if wide < 0.85 else 2.4 if wide < 1.1 else 3.0, None)
    if name.startswith('stone'):
        return ('mm_stoneFoundation', 2.0, None)
    if name in ('kitDoor', 'kitDoorPoor', 'kitShutter'):
        return ('mm_doorsShutters', 2.0, None)
    for pre in ('kitClothEdge', 'kitCloth'):
        if name.startswith(pre):
            return ('mm_canopyFabric_' + name[len(pre):len(pre) + 6], 0.9, None)
    return None


all_objs = [o for _, _, objs, _, _ in built for o in objs.values()]
near_objs = [objs[0] for _, _, objs, _, _ in built]
share = {}
for o in near_objs:
    cover = atlas.areas([o])
    for m, v in cover.items():
        share[m] = max(share.get(m, 0), v / sum(cover.values()))
slots = atlas.allocate(atlas.areas(all_objs), small_sheet=True, far={m for o in all_objs for m in o.data.materials if material_target(m.name)},
                       share={m: share.get(m, 0) for o in all_objs for m in o.data.materials})
t1 = time.perf_counter()
atlas_png = os.path.join(OUT, SHEET + '.png')
if ONLY:  # the sheet stays as it is: every colour in its place on it
    with open(os.path.join(KIT, 'sets', SET + '.json')) as f:
        last = json.load(f)
    slots = {m: tuple(last['materials'][m.name]) for m in slots}
    atlas.SIZE, atlas_png, replaced = last['size'], os.path.join(KIT, last['atlas']), last['materialMakerOverrides']
else:
    replaced = atlas.bake(slots, atlas_png)
t_bake = time.perf_counter() - t1

shared, nt, bsdf = kit._tree(SHEET, '#888888')
tex = kit._node(nt, 'ShaderNodeTexImage', image=bpy.data.images.load(atlas_png))
nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])


def metric_uvs(obj):
    from mathutils import Vector
    up_z = Vector((0, 0, 1))
    me, out = obj.data, {}
    for p in me.polygons:
        mat = me.materials[p.material_index]
        hit = material_target(mat.name) if mat is not None else None
        if hit is None:
            continue
        target, size, axis = hit
        nrm = p.normal.normalized()
        if axis is not None and nrm.cross(Vector(axis)).length > 0.3:
            u_dir = Vector(axis)
            v_dir = nrm.cross(u_dir).normalized()
        else:
            u_dir = nrm.cross(up_z)
            u_dir = u_dir.normalized() if u_dir.length > 1e-4 else Vector((1, 0, 0))
            v_dir = nrm.cross(u_dir).normalized()
        uvs = []
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uvs.append((co.dot(u_dir) / size, co.dot(v_dir) / size))
        out[p.index] = (target, uvs)
    return out


mm_faces = {o.name: metric_uvs(o) for o in near_objs}
for o in all_objs:
    atlas.remap(o, slots, shared)
mm_mats = {}
for o in near_objs:
    me = o.data
    uv = me.uv_layers['UVMap']
    for idx, (target, uvs) in mm_faces[o.name].items():
        if target not in mm_mats:
            mm_mats[target] = bpy.data.materials.get(target) or bpy.data.materials.new(target)
        if me.materials.find(target) < 0:
            me.materials.append(mm_mats[target])
        p = me.polygons[idx]
        p.material_index = me.materials.find(target)
        for li, (u, v) in zip(p.loop_indices, uvs):
            uv.data[li].uv = (u, v)


def col_box(name, lo, hi, ramp=None):
    """A box to bump into; `ramp`: a slope instead (steamkit/build.py col_box, as it is)."""
    name += '_RAMP' if ramp else ''
    me = bpy.data.meshes.new(name)
    x0, y0, z0 = lo
    x1, y1, z1 = hi
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    if ramp:
        if ramp[-1] == '-':
            v = [(x, y0 + y1 - y, z) if ramp == 'ramp-' else (x0 + x1 - x, y, z) for x, y, z in v]
        me.from_pydata([v[0], v[3], v[2], v[1], v[5], v[6]] if ramp.startswith('rampx') else [*v[:4], v[7], v[6]], [], [(0, 3, 2, 1), (0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)])
    else:
        me.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    o = bpy.data.objects.new(name, me)
    bpy.data.collections['kit'].objects.link(o)
    return o


atlas_link = tex.outputs['Color'].links[0]
nt.links.remove(atlas_link)  # the sheet stays out of the files: Unity puts its own material on by the name
manifest = {'atlas': os.path.basename(atlas_png), 'atlasSlots': len(slots), 'materialMakerOverrides': replaced,
            'materials': {m.name: list(v) for m, v in slots.items()},
            'dimensions': {'bay': kits.BAY, 'storey': kits.STOREY, 'plinth': kits.PLINTH, 'doorSingle': [1.1, 2.3], 'doorDouble': [1.8, 2.5]},
            'variants': []}
t2 = time.perf_counter()
for kind, spec, objs, sockets, tris in built:
    w, d = spec['w'], spec['d']
    if kind == 'land':
        cols = [col_box(f'COL_{i}', *c) for i, c in enumerate(sockets.pop('cols'))]
    elif kind == 'room':
        cols = []
    elif spec.get('open'):
        cols = [col_box(f'COL_{i}', *c) for i, c in enumerate(rooms.structure(spec, sockets, kind))]
    else:
        ph = kits.PLINTH[spec['wealth']] * (0.7 if kind == 'shop' else 1)
        top = ph + spec['storeys'] * kits.STOREY
        cols = [col_box('COL_0', (-w / 2 - 0.35, -d / 2 - (1.3 if kind == 'shop' else 0.35), 0), (w / 2 + 0.35, d / 2 + 0.35, ph)),
                col_box('COL_1', (-w / 2, -d / 2 + (0.8 if kind == 'shop' else 0), ph), (w / 2, d / 2, top))]
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in list(objs.values()) + cols:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    path = os.path.join(OUT, spec['name'] + '.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_materials='EXPORT', export_cameras=False, export_lights=False, export_animations=False)
    for o in cols:
        bpy.data.objects.remove(o, do_unlink=True)
    manifest['variants'].append({'name': spec['name'], 'kit': kind, 'w': w, 'd': d, 'storeys': spec['storeys'], 'wealth': spec['wealth'],
                                 'triangles': {f'LOD{k}': v for k, v in tris.items()}, 'sockets': sockets,
                                 'materials': {t: sum(1 for v in mm_faces[objs[0].name].values() if v[0] == t) for t in sorted({v[0] for v in mm_faces[objs[0].name].values()})},
                                 'bytes': os.path.getsize(path)})
t_export = time.perf_counter() - t2
manifest['mmMaterials'] = sorted(mm_mats)
manifest['seconds'] = {'build': round(t_build, 1), 'atlasBake': round(t_bake, 1), 'export': round(t_export, 1)}
manifest.update(sheet=SHEET, size=atlas.SIZE)
with open(os.path.join(OUT, SET + '.json'), 'w') as f:
    json.dump(manifest, f, indent=1)

# The pictures: the sheet back on, and each near material in its own colour (in Unity they wear the Material Maker textures, tinted so).
nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
PLAIN = {'mm_plaster': 'e6dfcd', 'mm_darkTimber': '6f4827', 'mm_redLacquer': '9c3027', 'mm_roofTiles': '48525e', 'mm_stoneFoundation': '8d8a80', 'mm_doorsShutters': '6b4f38'}
for name in mm_mats:
    tail = name.rsplit('_', 1)[-1]
    hexcol = PLAIN.get(name) or (tail if len(tail) == 6 and all(c in '0123456789abcdef' for c in tail) else '888888')
    kit.material(name, '#' + hexcol)
for kind, spec, objs, _, _ in built:
    if ONLY and not spec.get('open'):
        for lod, o in objs.items():
            kit.preview(os.path.join(PREVIEW, f"{spec['name']}_LOD{lod}.png"), o, az=-35, el=16, res=420)
    elif kind != 'room' and not spec.get('open'):
        for az in (-35, 145):
            kit.preview(os.path.join(PREVIEW, f"{spec['name']}_{'front' if az < 0 else 'back'}.png"), objs[0], az=az, el=13, res=560)
        if spec['name'].endswith(('HouseA', 'Barn')):  # one far model and one middle one, to see they hold the shape
            kit.preview(os.path.join(PREVIEW, f"{spec['name']}_lod1.png"), objs[1], az=-35, el=13, res=560)
            kit.preview(os.path.join(PREVIEW, f"{spec['name']}_lod2.png"), objs[2], az=-35, el=13, res=560)
    elif spec.get('open') and spec['name'].endswith('HouseAOpen'):
        kit.preview(os.path.join(PREVIEW, spec['name'] + '.png'), objs[0], az=-20, el=10, res=560)
print('LANDBUILD', LAND, SET, json.dumps(manifest['seconds']), len(slots), 'slots, sheet', atlas.SIZE, ',', len(built), 'models,',
      round(sum(v['bytes'] for v in manifest['variants']) / 1e6, 1), 'MB')
