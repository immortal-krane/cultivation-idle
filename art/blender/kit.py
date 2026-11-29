"""Shared parts for the models built in Blender for Ascendant Dao.

Everything is in metres, Z up, and a model's front faces -Y (which the glTF export turns into the
game's +Z). A model is one mesh; each part is added to it with a material, and the materials are
baked into one painted texture before export.
"""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

UP = Vector((0, 0, 1))


def srgb(hexcol):
    """A hex colour as Blender's linear RGBA."""
    h = hexcol.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c], 1.0)


def material(name, hexcol, rough=0.9):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if bsdf:
        bsdf.inputs['Base Color'].default_value = srgb(hexcol)
        bsdf.inputs['Roughness'].default_value = rough
        bsdf.inputs['Metallic'].default_value = 0
    m.diffuse_color = srgb(hexcol)
    return m


def _tree(name, hexcol, rough=0.9):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = 0
    nt.links.new(bsdf.outputs[0], out.inputs[0])
    m.diffuse_color = srgb(hexcol)
    return m, nt, bsdf


def _node(nt, kind, **props):
    n = nt.nodes.new(kind)
    for k, v in props.items():
        setattr(n, k, v)
    return n


def _brushed(nt, bsdf, colour, scale, depth, stretch):
    """Feed the surface a colour whose lightness wanders like brushwork. `colour` is a socket or a
    hex colour; `stretch` pulls the brush marks out along an axis (the grain of a timber)."""
    coord = _node(nt, 'ShaderNodeTexCoord')
    mapping = _node(nt, 'ShaderNodeMapping')
    mapping.inputs['Scale'].default_value = stretch
    noise = _node(nt, 'ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = scale
    noise.inputs['Detail'].default_value = 3
    rng = _node(nt, 'ShaderNodeMapRange')
    rng.inputs['From Min'].default_value = 0.28
    rng.inputs['From Max'].default_value = 0.72
    rng.inputs['To Min'].default_value = 1 - depth
    rng.inputs['To Max'].default_value = 1 + depth * 0.7
    hsv = _node(nt, 'ShaderNodeHueSaturation')
    nt.links.new(coord.outputs['Object'], mapping.inputs['Vector'])
    nt.links.new(mapping.outputs[0], noise.inputs['Vector'])
    nt.links.new(noise.outputs[0], rng.inputs['Value'])
    nt.links.new(rng.outputs[0], hsv.inputs['Value'])
    if isinstance(colour, str):
        hsv.inputs['Color'].default_value = srgb(colour)
    else:
        nt.links.new(colour, hsv.inputs['Color'])
    nt.links.new(hsv.outputs[0], bsdf.inputs['Base Color'])


def painted(name, hexcol, scale=2.5, depth=0.1, grain=None, rough=0.9):
    """A colour laid on with a brush. `grain` ('X', 'Y' or 'Z') runs the marks along a timber."""
    m, nt, bsdf = _tree(name, hexcol, rough)
    stretch = [1.0, 1.0, 1.0]
    if grain:
        stretch = [14.0, 14.0, 14.0]
        stretch['XYZ'.index(grain)] = 0.4
    _brushed(nt, bsdf, hexcol, scale, depth, stretch)
    return m


def picture(name, pixels):
    """A small picture drawn in code (rows of sRGB colours, bottom row first), kept in the file."""
    h, w = pixels.shape[:2]
    img = bpy.data.images.get(name)
    if img and (img.size[0] != w or img.size[1] != h):
        bpy.data.images.remove(img)
        img = None
    img = img or bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.ones((h, w, 4), np.float32)
    rgba[..., :3] = np.clip(pixels[..., :3], 0, 1)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def rosette(hexcol, size=256):
    """The moulded flower on the round end of a roof tile."""
    h = hexcol.lstrip('#')
    base = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
    y, x = np.mgrid[0:size, 0:size]
    u, v = (x + 0.5) / size - 0.5, (y + 0.5) / size - 0.5
    r, th = np.hypot(u, v) * 2, np.arctan2(v, u)
    val = np.full(r.shape, 0.84, np.float32)
    petal = 0.3 + 0.32 * np.abs(np.cos(3 * th)) ** 0.7
    val[r < petal] = 1.1
    val[np.abs(r - petal) < 0.04] = 0.68
    val[r < 0.22] = 0.68
    val[r < 0.16] = 1.14
    val[r > 0.7] = 0.66
    val[r > 0.79] = 1.1
    val[r > 0.95] = 0.78
    return base[None, None, :] * val[..., None]


def decal(name, hexcol, pixels, depth=0.06):
    """A material that shows a drawn picture on the faces given `detail` coordinates."""
    m, nt, bsdf = _tree(name, hexcol)
    uv = _node(nt, 'ShaderNodeUVMap', uv_map='detail')
    tex = _node(nt, 'ShaderNodeTexImage', image=picture(name + '_picture', pixels))
    nt.links.new(uv.outputs[0], tex.inputs['Vector'])
    _brushed(nt, bsdf, tex.outputs['Color'], 5, depth, (1, 1, 1))
    return m


def stone_blocks(name, hexcol, joint, width=0.8, row=0.3, round_radius=None, depth=0.1, top_row=None):
    """Dressed stone with its joints drawn in, whichever way a face looks. With `round_radius` the
    blocks run round a well or a tower standing on the model's middle."""
    m, nt, bsdf = _tree(name, hexcol)
    coord = _node(nt, 'ShaderNodeTexCoord')
    pos = _node(nt, 'ShaderNodeSeparateXYZ')
    nt.links.new(coord.outputs['Object'], pos.inputs[0])
    geo = _node(nt, 'ShaderNodeNewGeometry')
    nrm = _node(nt, 'ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Normal'], nrm.inputs[0])
    base = srgb(hexcol)
    second = tuple(c * 0.86 for c in base[:3]) + (1.0,)

    def bricks(a, b, w=width, h=row):
        vec = _node(nt, 'ShaderNodeCombineXYZ')
        nt.links.new(a, vec.inputs[0])
        nt.links.new(b, vec.inputs[1])
        tex = _node(nt, 'ShaderNodeTexBrick')
        tex.inputs['Color1'].default_value = base
        tex.inputs['Color2'].default_value = second
        tex.inputs['Mortar'].default_value = srgb(joint)
        tex.inputs['Scale'].default_value = 1.0
        tex.inputs['Mortar Size'].default_value = 0.014
        tex.inputs['Mortar Smooth'].default_value = 0.2
        tex.inputs['Brick Width'].default_value = w
        tex.inputs['Row Height'].default_value = h
        nt.links.new(vec.outputs[0], tex.inputs['Vector'])
        return tex.outputs['Color']

    def facing(axis):
        a = _node(nt, 'ShaderNodeMath', operation='ABSOLUTE')
        nt.links.new(nrm.outputs[axis], a.inputs[0])
        g = _node(nt, 'ShaderNodeMath', operation='GREATER_THAN')
        nt.links.new(a.outputs[0], g.inputs[0])
        g.inputs[1].default_value = 0.6
        return g.outputs[0]

    def pick(fac, a, b):
        mix = _node(nt, 'ShaderNodeMix', data_type='RGBA')
        nt.links.new(fac, mix.inputs[0])
        nt.links.new(a, mix.inputs[6])
        nt.links.new(b, mix.inputs[7])
        return mix.outputs[2]

    if round_radius:
        ang = _node(nt, 'ShaderNodeMath', operation='ARCTAN2')
        nt.links.new(pos.outputs[1], ang.inputs[0])
        nt.links.new(pos.outputs[0], ang.inputs[1])
        arc = _node(nt, 'ShaderNodeMath', operation='MULTIPLY')
        nt.links.new(ang.outputs[0], arc.inputs[0])
        arc.inputs[1].default_value = round_radius
        flat = _node(nt, 'ShaderNodeCombineXYZ')
        nt.links.new(pos.outputs[0], flat.inputs[0])
        nt.links.new(pos.outputs[1], flat.inputs[1])
        out_from = _node(nt, 'ShaderNodeVectorMath', operation='LENGTH')
        nt.links.new(flat.outputs[0], out_from.inputs[0])
        colour = pick(facing(2), bricks(arc.outputs[0], pos.outputs[2]), bricks(arc.outputs[0], out_from.outputs[1], h=4.0))
    else:
        walls = pick(facing(0), bricks(pos.outputs[0], pos.outputs[2]), bricks(pos.outputs[1], pos.outputs[2]))
        colour = pick(facing(2), walls, bricks(pos.outputs[0], pos.outputs[1], h=top_row or width * 0.66))
    _brushed(nt, bsdf, colour, 2.2, depth, (1, 1, 1))
    return m


def rot_z(deg):
    return Matrix.Rotation(math.radians(deg), 4, 'Z')


class Model:
    """One mesh, built part by part."""

    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.mats = []
        # Where each face lies on the model's one painted picture, in metres until it is packed.
        self.atlas = self.bm.loops.layers.uv.new('atlas')
        # Where a face shows a drawn picture (`decal`), its place on that picture.
        self.detail = self.bm.loops.layers.uv.new('detail')

    def _slot(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def add(self, verts, faces, mat, smooth=True, hint=None, M=None, sharp=(), detail=None, uv=None, face_uv=None):
        """Add a part. A closed part finds its own outside; an open sheet needs `hint`, the way its
        faces should look (a vector for the whole part, or a function of each face's centre).

        Its place on the painted picture is laid out in metres, so every part gets the same sharpness:
        `uv` gives each point one place (the part stays in one piece), `face_uv` gives each face's
        corners their own (so a tube can be slit open and unrolled). With neither, each face lies flat
        on its own. `detail` gives each point its place on a drawn picture, for a `decal` material."""
        bm = self.bm
        vs = [bm.verts.new((M @ Vector(v)) if M else Vector(v)) for v in verts]
        slot = self._slot(mat)
        new = []
        loose = []
        for fi, f in enumerate(faces):
            corners, seen = [], set()
            for ci, i in enumerate(f):
                if i not in seen:
                    seen.add(i)
                    corners.append((i, ci))
            if len(corners) < 3:
                continue
            try:
                face = bm.faces.new([vs[i] for i, _ in corners])
            except ValueError:
                continue
            face.material_index = slot
            face.smooth = smooth
            for loop, (i, ci) in zip(face.loops, corners):
                if face_uv:
                    loop[self.atlas].uv = face_uv[fi][ci]
                elif uv:
                    loop[self.atlas].uv = uv[i]
                if detail:
                    loop[self.detail].uv = detail[i]
            if not face_uv and not uv:
                loose.append(face)
            new.append(face)
        for face in loose:
            face.normal_update()
            nrm = face.normal
            side = nrm.cross(UP)
            side = side.normalized() if side.length > 1e-4 else Vector((1, 0, 0))
            up = nrm.cross(side)
            for loop in face.loops:
                loop[self.atlas].uv = (loop.vert.co.dot(side), loop.vert.co.dot(up))
        for a, b in sharp:
            e = bm.edges.get((vs[a], vs[b]))
            if e:
                e.smooth = False
        if hint is None:
            bmesh.ops.recalc_face_normals(bm, faces=new)
        elif callable(hint):
            for f in new:
                f.normal_update()
                if f.normal.dot(hint(f.calc_center_median())) < 0:
                    f.normal_flip()
        else:
            h = (M.to_3x3() @ Vector(hint)) if M else Vector(hint)
            for f in new:
                f.normal_update()
            if sum(f.normal.dot(h) * f.calc_area() for f in new) < 0:
                for f in new:
                    f.normal_flip()
        return new

    # -- simple solids ---------------------------------------------------------------------------

    def _boxed(self, v, size0, size1, height, mat, M, skip):
        """The six faces of a box or a tapered box: the four sides unrolled as one strip, the top and
        the bottom each on its own. `skip` leaves out faces nobody will see ('top', 'bottom')."""
        s = M.to_scale()[0] if M else 1.0
        (w0, d0), (w1, d1) = size0, size1
        w, d, h = max(w0, w1) * s, max(d0, d1) * s, height * s
        runs = [0, w, w + d, 2 * w + d, 2 * w + 2 * d]
        f, fu = [], []
        if 'bottom' not in skip:
            f.append((0, 1, 2, 3))
            fu.append([(0, -d - 1), (w, -d - 1), (w, -1), (0, -1)])
        if 'top' not in skip:
            f.append((4, 5, 6, 7))
            fu.append([(0, h + 1), (w, h + 1), (w, h + 1 + d), (0, h + 1 + d)])
        for k, quad in enumerate(((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))):
            f.append(quad)
            fu.append([(runs[k], 0), (runs[k + 1], 0), (runs[k + 1], h), (runs[k], h)])
        return self.add(v, f, mat, smooth=False, M=M, face_uv=fu)

    def box(self, lo, hi, mat, M=None, skip=()):
        x0, y0, z0 = lo
        x1, y1, z1 = hi
        v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        size = (x1 - x0, y1 - y0)
        return self._boxed(v, size, size, z1 - z0, mat, M, skip)

    def taper(self, centre, z0, z1, size0, size1, mat, M=None, skip=()):
        """A box whose top is a different size from its bottom."""
        cx, cy = centre
        v = []
        for (w, d), z in ((size0, z0), (size1, z1)):
            v += [(cx - w / 2, cy - d / 2, z), (cx + w / 2, cy - d / 2, z), (cx + w / 2, cy + d / 2, z), (cx - w / 2, cy + d / 2, z)]
        return self._boxed(v, size0, size1, z1 - z0, mat, M, skip)

    def strut(self, p0, p1, w, d, mat):
        """A square timber from one point to another."""
        p0, p1 = Vector(p0), Vector(p1)
        axis = p1 - p0
        M = Matrix.Translation(p0) @ axis.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        return self.box((-w / 2, -d / 2, 0), (w / 2, d / 2, axis.length), mat, M=M)

    def lathe(self, profile, mat, n=12, M=None, smooth=True, sharp_rings=False, loop=False, hint=None):
        """Spin a profile of (radius, height) points about Z. A radius of 0 closes to a point.
        `sharp_rings` keeps a hard edge at every profile point (or at the listed ones). On the
        painted picture it is slit down one side and unrolled into a strip."""
        s = M.to_scale()[0] if M else 1.0
        verts, rings = [], []
        for r, z in profile:
            if r <= 1e-6:
                rings.append([len(verts)])
                verts.append((0, 0, z))
            else:
                ring = []
                for i in range(n):
                    a = 2 * math.pi * i / n
                    ring.append(len(verts))
                    verts.append((r * math.cos(a), r * math.sin(a), z))
                rings.append(ring)
        order = list(range(len(rings))) + ([0] if loop else [])
        along = [0.0]
        for a, b in zip(order, order[1:]):
            (r0, z0), (r1, z1) = profile[a], profile[b]
            along.append(along[-1] + math.hypot(r1 - r0, z1 - z0) * s)
        du = 2 * math.pi * max(r for r, _ in profile) * s / n
        faces, fu = [], []
        for k, (ia, ib) in enumerate(zip(order, order[1:])):
            a, b = rings[ia], rings[ib]
            va, vb = along[k], along[k + 1]
            if len(a) == 1 and len(b) == 1:
                continue
            for i in range(n):
                j = (i + 1) % n
                u0, u1 = i * du, (i + 1) * du
                if len(a) == 1:
                    faces.append((a[0], b[i], b[j]))
                    fu.append([((u0 + u1) / 2, va), (u0, vb), (u1, vb)])
                elif len(b) == 1:
                    faces.append((a[i], a[j], b[0]))
                    fu.append([(u0, va), (u1, va), ((u0 + u1) / 2, vb)])
                else:
                    faces.append((a[i], a[j], b[j], b[i]))
                    fu.append([(u0, va), (u1, va), (u1, vb), (u0, vb)])
        sharp = []
        for k, ring in enumerate(rings):
            if len(ring) > 1 and (sharp_rings is True or (sharp_rings and k in sharp_rings)):
                sharp += [(ring[i], ring[(i + 1) % n]) for i in range(n)]
        return self.add(verts, faces, mat, smooth=smooth, M=M, sharp=sharp, hint=hint, face_uv=fu)

    def tube(self, stations, mat, n=6, half=False, cap_start=False, cap_end=False, smooth=True, side_ref=UP, sharp_rings=False):
        """Sweep a round (or half-round, open underneath) section along (point, radius) stations.
        Two stations at one point with different radii make a step, as where one tile laps the next."""
        pts = [Vector(p) for p, _ in stations]
        m = len(pts)
        verts, rings = [], []
        for i, (_, rad) in enumerate(stations):
            a = i
            while a > 0 and (pts[i] - pts[a]).length < 1e-6:
                a -= 1
            b = i
            while b < m - 1 and (pts[b] - pts[i]).length < 1e-6:
                b += 1
            T = (pts[b] - pts[a]).normalized()
            X = T.cross(Vector(side_ref))
            X = X.normalized() if X.length > 1e-4 else Vector((1, 0, 0))
            N = X.cross(T).normalized()
            ring = []
            count = n + 1 if half else n
            for j in range(count):
                th = math.pi * j / n if half else 2 * math.pi * j / n
                ring.append(len(verts))
                verts.append(pts[i] + rad * (math.cos(th) * X + math.sin(th) * N))
            rings.append(ring)
        # On the painted picture: slit along its length and unrolled, a step taking as much room as
        # it is deep; an end cap lies flat beside it.
        widest = max(rad for _, rad in stations)
        du = (math.pi if half else 2 * math.pi) * widest / n
        along = [0.0]
        for i in range(1, m):
            along.append(along[-1] + max((pts[i] - pts[i - 1]).length, abs(stations[i][1] - stations[i - 1][1])))
        faces, fu, sharp = [], [], []
        for i, (a, b) in enumerate(zip(rings, rings[1:])):
            count = len(a)
            for j in range(count - 1 if half else count):
                k = (j + 1) % count
                faces.append((a[j], a[k], b[k], b[j]))
                fu.append([(j * du, along[i]), ((j + 1) * du, along[i]), ((j + 1) * du, along[i + 1]), (j * du, along[i + 1])])
        for ring, on, side in ((rings[0], cap_start, -1), (rings[-1], cap_end, 1)):
            if on:
                rad = stations[0 if side < 0 else -1][1]
                faces.append(tuple(ring))
                fu.append([(-2 * widest + rad * math.cos(2 * math.pi * j / n), side * (2 * widest + along[-1]) + rad * math.sin(2 * math.pi * j / n)) for j in range(n)])
        if sharp_rings:
            for ring in rings:
                last = len(ring) - 1 if half else len(ring)
                sharp += [(ring[j], ring[(j + 1) % len(ring)]) for j in range(last)]
        for cap, on in ((rings[0], cap_start), (rings[-1], cap_end)):
            if on:
                sharp += [(cap[j], cap[(j + 1) % len(cap)]) for j in range(len(cap))]
        return self.add(verts, faces, mat, smooth=smooth, hint=UP if half else None, sharp=sharp, face_uv=fu)

    # -- finishing -------------------------------------------------------------------------------

    def finish(self, collection_name=None):
        """Turn the parts into an object in its own collection, replacing an earlier build."""
        name = self.name
        loose = [v for v in self.bm.verts if not v.link_faces]
        bmesh.ops.delete(self.bm, geom=loose, context='VERTS')
        old = bpy.data.objects.get(name)
        if old:
            data = old.data
            bpy.data.objects.remove(old, do_unlink=True)
            if data and data.users == 0:
                bpy.data.meshes.remove(data)
        mesh = bpy.data.meshes.new(name)
        self.bm.to_mesh(mesh)
        tris = sum(len(f.verts) - 2 for f in self.bm.faces)
        self.bm.free()
        for m in self.mats:
            mesh.materials.append(m)
        obj = bpy.data.objects.new(name, mesh)
        cname = collection_name or name
        col = bpy.data.collections.get(cname)
        if not col:
            col = bpy.data.collections.new(cname)
            bpy.context.scene.collection.children.link(col)
        col.objects.link(obj)
        return obj, tris


def _only(obj):
    for o in bpy.context.view_layer.objects:
        o.select_set(o == obj)
    bpy.context.view_layer.objects.active = obj


def _edge_material():
    """Lights up the outside edges of everything, for the worn highlight a painter leaves on them."""
    m, nt, bsdf = _tree('bakeEdges', '#000000')
    bevel = _node(nt, 'ShaderNodeBevel', samples=8)
    bevel.inputs['Radius'].default_value = 0.035
    geo = _node(nt, 'ShaderNodeNewGeometry')
    dot = _node(nt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT')
    nt.links.new(bevel.outputs[0], dot.inputs[0])
    nt.links.new(geo.outputs['Normal'], dot.inputs[1])
    inv = _node(nt, 'ShaderNodeMath', operation='SUBTRACT')
    inv.inputs[0].default_value = 1.0
    nt.links.new(dot.outputs['Value'], inv.inputs[1])
    gain = _node(nt, 'ShaderNodeMath', operation='MULTIPLY', use_clamp=True)
    nt.links.new(inv.outputs[0], gain.inputs[0])
    gain.inputs[1].default_value = 3.4
    emit = _node(nt, 'ShaderNodeEmission')
    nt.links.new(gain.outputs[0], emit.inputs['Color'])
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    nt.links.new(emit.outputs[0], out.inputs[0])
    return m


def _bake_into(obj, name, size, kind, samples):
    """Bake one kind of picture of the model's surface, and hand back its pixels."""
    scn = bpy.context.scene
    img = bpy.data.images.get(name)
    if img and img.size[0] != size:
        bpy.data.images.remove(img)
        img = None
    img = img or bpy.data.images.new(name, size, size, alpha=False, float_buffer=True)
    for mat in obj.data.materials:
        nt = mat.node_tree
        node = nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage')
        node.name = 'BAKE'
        node.image = img
        nt.nodes.active = node
    scn.cycles.samples = samples
    _only(obj)
    if kind == 'DIFFUSE':
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=8, use_clear=True)
    else:
        bpy.ops.object.bake(type=kind, margin=8, use_clear=True)
    px = np.empty(size * size * 4, np.float32)
    img.pixels.foreach_get(px)
    return px.reshape(size, size, 4)[..., :3]


def bake(obj, path, size=2048, shade=0.4, edges=0.22):
    """Lay the model's surface out flat and paint every material onto one picture: the colours, a
    soft shadow where parts meet (`shade`) and a lighter touch on outside edges (`edges`).
    Returns a copy of the model that wears the picture as its only material, ready to export."""
    scn = bpy.context.scene
    game_name = obj.name + '_game'
    old = bpy.data.objects.get(game_name)
    if old:
        data = old.data
        bpy.data.objects.remove(old, do_unlink=True)
        if data.users == 0:
            bpy.data.meshes.remove(data)
    me = obj.data
    atlas = me.uv_layers['atlas']
    me.uv_layers.active = atlas
    atlas.active_render = True
    _only(obj)
    # Every part was laid out in metres as it was built; fit them all on the one picture, keeping
    # their sizes in step, with a gap between them that survives the picture being halved.
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, rotate_method='CARDINAL', scale=True, merge_overlap=False, margin_method='FRACTION', margin=0.004, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')

    engine = scn.render.engine
    scn.render.engine = 'CYCLES'
    scn.cycles.device = 'CPU'
    scn.world.light_settings.distance = 1.0
    for o in scn.objects:
        if o.type == 'MESH':
            o.hide_render = o != obj
    colour = _bake_into(obj, 'bakeColour', size, 'DIFFUSE', 8)
    ao = _bake_into(obj, 'bakeShade', size, 'AO', 64)[..., :1]
    own = list(me.materials)
    edge_mat = _edge_material()
    for i in range(len(own)):
        me.materials[i] = edge_mat
    edge = _bake_into(obj, 'bakeEdge', size, 'EMIT', 12)[..., :1]
    for i, m in enumerate(own):
        me.materials[i] = m
    scn.render.engine = engine

    lit = colour * (1 - shade * (1 - ao)) * (1 + edges * edge * ao * ao)
    # Spread each part's paint out into the bare gaps round it, and give what is still bare the
    # model's middling colour, so no black creeps in at a seam when the game shrinks the picture.
    done = colour.sum(axis=2) > 1e-6
    for _ in range(24):
        if done.all():
            break
        grown = done.copy()
        for axis, step in ((0, 1), (0, -1), (1, 1), (1, -1)):
            take = np.roll(done, step, axis=axis) & ~grown
            lit[take] = np.roll(lit, step, axis=axis)[take]
            grown |= take
        done = grown
    if done.any() and not done.all():
        lit[~done] = lit[done].mean(axis=0)
    out = np.where(lit <= 0.0031308, lit * 12.92, 1.055 * np.clip(lit, 0.0031308, None) ** (1 / 2.4) - 0.055)
    paint = picture(obj.name + '_paint', out)
    paint.filepath_raw = path
    paint.file_format = 'PNG'
    paint.save()

    game = obj.copy()
    game.data = me.copy()
    game.name = game_name
    for col in obj.users_collection:
        col.objects.link(game)
    detail = game.data.uv_layers.get('detail')
    if detail:
        game.data.uv_layers.remove(detail)
    mat, nt, bsdf = _tree(obj.name + '_paint', '#888888')
    tex = _node(nt, 'ShaderNodeTexImage', image=paint)
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    game.data.materials.clear()
    game.data.materials.append(mat)
    game.data.polygons.foreach_set('material_index', [0] * len(game.data.polygons))
    game.data.update()
    obj.hide_render = True
    obj.hide_set(True)
    return game


def export_glb(obj, path):
    """Write the model as the game reads it: one mesh, one material, one picture, Y up."""
    _only(obj)
    obj.location = (0, 0, 0)
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_cameras=False, export_lights=False, export_animations=False, export_image_format='JPEG', export_image_quality=92)
    return path


def preview(path, obj, az=-30, el=12, res=800, lens=60):
    """Render the model on plain grey from a three-quarter view, the way the reference is drawn."""
    scn = bpy.context.scene
    cam = bpy.data.objects.get('PreviewCam')
    if not cam:
        cam = bpy.data.objects.new('PreviewCam', bpy.data.cameras.new('PreviewCam'))
        scn.collection.objects.link(cam)
    sun = bpy.data.objects.get('PreviewSun')
    if not sun:
        sun = bpy.data.objects.new('PreviewSun', bpy.data.lights.new('PreviewSun', 'SUN'))
        scn.collection.objects.link(sun)
    sun.data.energy = 4.0
    sun.data.angle = math.radians(6)
    sun.rotation_euler = (math.radians(52), 0, math.radians(az - 38))
    world = scn.world or bpy.data.worlds.new('World')
    scn.world = world
    world.use_nodes = True
    bg = next((n for n in world.node_tree.nodes if n.type == 'BACKGROUND'), None)
    if bg:
        bg.inputs[0].default_value = (0.62, 0.62, 0.63, 1)
        bg.inputs[1].default_value = 0.55

    corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    lo = Vector((min(c[i] for c in corners) for i in range(3)))
    hi = Vector((max(c[i] for c in corners) for i in range(3)))
    centre = (lo + hi) / 2
    radius = (hi - lo).length / 2
    cam.data.lens = lens
    fov = 2 * math.atan(cam.data.sensor_width / 2 / lens)
    dist = radius / math.sin(fov / 2) * 0.8
    a, e = math.radians(az), math.radians(el)
    direction = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam.location = centre + direction * dist
    cam.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
    scn.camera = cam
    scn.render.engine = 'BLENDER_EEVEE'
    scn.render.resolution_x = scn.render.resolution_y = res
    scn.render.resolution_percentage = 100
    scn.render.film_transparent = False
    scn.view_settings.view_transform = 'Standard'
    scn.render.image_settings.file_format = 'PNG'
    scn.render.filepath = path
    for o in scn.objects:
        if o.type in {'MESH', 'LIGHT'}:
            o.hide_render = not (o == obj or o == sun)
    bpy.ops.render.render(write_still=True)
    return path
