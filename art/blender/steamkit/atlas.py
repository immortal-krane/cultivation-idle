"""One shared texture for every kit building: each material the kits use gets a square on the sheet,
painted once (the same procedural paint the town models use, kit.py), and every building's faces point
into those squares. A street of a hundred buildings then needs one material and one texture, and the
Unity world builder can merge a whole tile into one draw.

Squares are 256 px (small parts and the door, window and sign pictures, a 1.5 m patch) or 512 px (the
largest surfaces: walls, roofs, stone, a 3 m patch, about 170 px a metre), as many as fit. The plain colours of small
things take less, so the sheet has room for every region: 128 px for a flat, a dye or a jar, 64 px for a `dot`
(gathering.py). A face larger than its patch
is squeezed into it, which stretches the brushwork a little on long walls and beams.

A later region's own sheet (build.py --set) holds that region's pieces alone and is as small as they allow: 1024, 2048 or 4096.

Material Maker: a PNG at art/steam-materials/<material name>.png replaces that material's baked paint
(exported from Material Maker's own window; its command-line export crashes on this machine, 1.8).
"""
import math
import os

import bpy
import numpy as np

import kit

SIZE = 4096  # 16 x 16 squares of 256 px (2048 filled up at 64 materials, 2026-12-12)
CELL = 256
UNIT = 64  # the smallest square
SMALL = {'flat': 128, 'dye': 128, 'jar': 128, 'sack': 128, 'vegLeaf': 128, 'goStone': 128, 'dot': 64}  # by a material's first letters
KEEP = 0.6  # of a colour's share of the kits' faces (percent): one that covers this much is a wall, and keeps its square
SHEETS = (1024, 2048, 4096)  # a set's own sheet: the smallest that holds it
SET_KEEP = 0.04  # of a piece: less is a small thing, and takes 128 px
BROAD = 12  # the largest surfaces keep 512 px however full the sheet gets
MARGIN = 6  # pixels kept clear inside each square, so mipmaps don't bleed between squares
BIG_M, SMALL_M = 3.0, 1.5


def is_decal(mat):
    return any(n.type == 'UVMAP' and n.uv_map == 'detail' for n in mat.node_tree.nodes)


def grain(mat):
    for n in mat.node_tree.nodes:
        if n.type == 'MAPPING':
            s = n.inputs['Scale'].default_value
            if abs(s[1] - 0.4) < 1e-3 and s[0] > 5:
                return 'Y'
    return None


def areas(objs):
    """Each material's total face area over all the given objects."""
    out = {}
    for o in objs:
        me = o.data
        for p in me.polygons:
            mat = me.materials[p.material_index]
            out[mat] = out.get(mat, 0.0) + p.area
    return out


def make_room(surfaces, size):
    """Halve the squares of the surfaces least seen until everything fits: all the 256 px ones that need it, then the
    128 px ones. Pictures and the broadest surfaces are never touched."""
    over = sum(n * n for n in size.values()) - SIZE * SIZE
    halved = 0
    for px in (CELL, CELL // 2):
        for m in reversed(surfaces):
            if over <= 0:
                break
            if size[m] == px:
                size[m] = px // 2
                over -= px * px * 3 // 4
                halved += 1
    if over > 0:
        raise RuntimeError('the atlas is full: even the smallest squares do not fit')
    if halved:
        print('ATLAS no room for all at full size:', halved, 'of the least seen colours halved')


def allocate(area, small_sheet=False, far=(), share=None):
    """Give each material a square: as many of the largest surfaces as fit 512 px, small plain colours 128 or 64 px,
    the rest 256 px. On a set's own sheet, the colours in `far` (near by, Material Maker covers them) take 128 px,
    and so does one that is no large part of any piece (`share`: the most of one piece that each covers)."""
    mats = sorted(area, key=lambda m: -area[m])
    whole = sum(area.values())

    def small(m):
        if small_sheet:
            return UNIT if m.name.startswith('dot') else CELL // 2 if m in far or share[m] < SET_KEEP else CELL
        if area[m] > whole * KEEP / 100:
            return CELL
        return next((px for pre, px in SMALL.items() if m.name.startswith(pre)), CELL)

    size = {m: CELL if is_decal(m) else small(m) for m in mats}
    print('ATLAS', len(mats), 'materials,', sum(1 for m in mats if is_decal(m)), 'pictures')
    global SIZE
    if small_sheet:
        need = sum(n * n for n in size.values())
        SIZE = next(s for s in SHEETS if s * s * 1.1 >= need + (12 * CELL * CELL if s < 2048 else 0))  # 1024 only with room for four broad ones; a little over, and the colours least seen give way (make_room)
    surfaces = [m for m in mats if not is_decal(m) and not (small_sheet and m in far)]
    free = (SIZE * SIZE - sum(n * n for n in size.values())) // (CELL * CELL)
    if small_sheet:  # what room is left goes to the surfaces most seen, then to what is only seen far off
        left = SIZE * SIZE - sum(n * n for n in size.values())
        for px in (CELL, CELL // 2):
            for m in mats:
                if size[m] == px and not is_decal(m) and left >= 3 * px * px:
                    size[m], left = 2 * px, left - 3 * px * px
    else:
        for m in surfaces[:max(BROAD, free // 3)]:
            size[m] = 2 * CELL
    make_room(surfaces, size)
    grid = SIZE // UNIT
    used = np.zeros((grid, grid), bool)
    slots = {}

    def place(mat):
        n = size[mat] // UNIT
        for j in range(0, grid, n):
            for i in range(0, grid, n):
                if not used[j:j + n, i:i + n].any():
                    used[j:j + n, i:i + n] = True
                    slots[mat] = (i * UNIT, j * UNIT, n * UNIT)
                    return
        raise RuntimeError(f'the atlas is full: no room for {mat.name}')

    for mat in sorted(mats, key=lambda m: -size[m]):  # largest first: the small fill what is left
        place(mat)
    count = {px: sum(1 for n in size.values() if n == px) for px in (512, 256, 128, 64)}
    print('ATLAS squares', count, 'free', round(100 * (1 - used.mean()), 1), '%')
    return slots


def bake(slots, path):
    """Paint every material onto its square of one picture, as the town models' paint is baked."""
    me = bpy.data.meshes.new('kitAtlasSheet')
    verts, faces, mats = [], [], []
    for k, (mat, (px, py, n)) in enumerate(slots.items()):
        size = BIG_M if n > CELL else SMALL_M
        ox = (k % 12) * 4.0
        oz = (k // 12) * 4.0
        if grain(mat) == 'Y':
            q = [(0, ox, oz), (0, ox + size, oz), (0, ox + size, oz + size), (0, ox, oz + size)]
        else:
            q = [(ox, 0, oz), (ox + size, 0, oz), (ox + size, 0, oz + size), (ox, 0, oz + size)]
        b = len(verts)
        verts += q
        faces.append((b, b + 1, b + 2, b + 3))
        mats.append(mat)
    me.from_pydata(verts, [], faces)
    atlas = me.uv_layers.new(name='atlas')
    detail = me.uv_layers.new(name='detail')
    for k, (mat, (px, py, n)) in enumerate(slots.items()):
        u0, v0, u1, v1 = px / SIZE, py / SIZE, (px + n) / SIZE, (py + n) / SIZE
        for loop_i, (u, v) in zip(me.polygons[k].loop_indices, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
            atlas.data[loop_i].uv = (u, v)
        for loop_i, uv in zip(me.polygons[k].loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))):
            detail.data[loop_i].uv = uv
    for mat in slots:
        me.materials.append(mat)
    for k, p in enumerate(me.polygons):
        p.material_index = k
    # Each quad faces the camera side the paint expects: -Y for most, +X for timber grained along Y.
    me.update()
    for k, p in enumerate(me.polygons):
        want = (1, 0, 0) if grain(mats[k]) == 'Y' else (0, -1, 0)
        if sum(a * b for a, b in zip(p.normal, want)) < 0:
            p.flip()
    me.update()
    obj = bpy.data.objects.new('kitAtlasSheet', me)
    bpy.context.scene.collection.objects.link(obj)
    me.uv_layers.active = atlas
    atlas.active_render = True

    scn = bpy.context.scene
    scn.render.engine = 'CYCLES'
    scn.cycles.device = 'CPU'
    img = bpy.data.images.new('kitAtlas', SIZE, SIZE, alpha=False, float_buffer=True)
    for mat in slots:
        nt = mat.node_tree
        node = nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage')
        node.name = 'BAKE'
        node.image = img
        nt.nodes.active = node
    scn.cycles.samples = 4
    for o in scn.objects:
        o.select_set(o == obj)
        if o.type == 'MESH':
            o.hide_render = o != obj
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=MARGIN, use_clear=True)
    px = np.empty(SIZE * SIZE * 4, np.float32)
    img.pixels.foreach_get(px)
    lin = px.reshape(SIZE, SIZE, 4)[..., :3]
    out = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.clip(lin, 0.0031308, None) ** (1 / 2.4) - 0.055)

    # Material Maker overrides: a PNG named after the material replaces its square.
    own = os.path.join(os.path.dirname(os.path.dirname(kit.__file__)), 'steam-materials')
    replaced = []
    if os.path.isdir(own):
        for mat, (sx, sy, n) in slots.items():
            f = os.path.join(own, mat.name + '.png')
            if os.path.exists(f):
                src = bpy.data.images.load(f)
                src.scale(n, n)
                a = np.empty(n * n * 4, np.float32)
                src.pixels.foreach_get(a)
                out[sy:sy + n, sx:sx + n] = a.reshape(n, n, 4)[..., :3]
                replaced.append(mat.name)
    pic = kit.picture('kitAtlas_paint', out)
    pic.filepath_raw = path
    pic.file_format = 'PNG'
    pic.save()
    bpy.data.objects.remove(obj, do_unlink=True)
    for mat in slots:
        n = mat.node_tree.nodes.get('BAKE')
        if n:
            mat.node_tree.nodes.remove(n)
    return replaced


def remap(obj, slots, shared):
    """Point every face of `obj` into its material's square, then give it the one shared material."""
    me = obj.data
    atlas = me.uv_layers['atlas']
    detail = me.uv_layers.get('detail')
    for p in me.polygons:
        mat = me.materials[p.material_index]
        sx, sy, n = slots[mat]
        inner = n - 2 * MARGIN
        loops = list(p.loop_indices)
        if is_decal(mat) and detail:
            uvs = [tuple(detail.data[i].uv) for i in loops]
        else:
            patch = BIG_M if n > CELL else SMALL_M
            raw = [tuple(atlas.data[i].uv) for i in loops]
            uvs = []
            us, vs = [r[0] for r in raw], [r[1] for r in raw]
            spans = []
            for vals in (us, vs):
                lo, hi = min(vals), max(vals)
                span = hi - lo
                if span <= patch:
                    base = math.floor(lo / patch) * patch
                    if hi - base > patch:
                        base = lo
                    spans.append((base, patch))
                else:
                    spans.append((lo, span))
            for u, v in raw:
                uvs.append(((u - spans[0][0]) / spans[0][1], (v - spans[1][0]) / spans[1][1]))
        for i, (u, v) in zip(loops, uvs):
            u = min(max(u, 0.0), 1.0)
            v = min(max(v, 0.0), 1.0)
            atlas.data[i].uv = ((sx + MARGIN + u * inner) / SIZE, (sy + MARGIN + v * inner) / SIZE)
    atlas.name = 'UVMap'
    if me.uv_layers.get('detail'):
        me.uv_layers.remove(me.uv_layers['detail'])
    me.materials.clear()
    me.materials.append(shared)
    for p in me.polygons:
        p.material_index = 0
    me.update()
