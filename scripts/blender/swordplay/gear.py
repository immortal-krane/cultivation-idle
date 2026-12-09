"""The jian and its scabbard, built in Blender by code, as two models of their own.

Each is made in the sword's own frame, which is also the frame of the socket bones every swordsman
carries (rig.py, SwordHand and SwordHip):

- origin: the middle of the grip, where the hand closes;
- +Y: along the blade, toward the tip;
- +X: toward one edge; +Z: out of the flat.

So the sword sits in the hand when its frame is the SwordHand bone's, and sits in the scabbard when
its frame is the scabbard's: the scabbard's origin is where the grip rests when it is sheathed, and
it hangs from the SwordHip bone. Another sword or scabbard made the same way swaps in for these.
"""
import bpy, bmesh, math
from mathutils import Vector, Matrix

# Sizes, in metres. A little longer than the old cut-out sword (0.66 m of blade), which read short
# beside the robes; still a one-handed jian.
GRIP_HALF = 0.062      # grip from the middle to the guard and to the pommel
GUARD_Y = 0.074        # where the guard starts
GUARD_H = 0.022        # its thickness along the blade
BLADE_Y0 = GUARD_Y + GUARD_H
BLADE_LEN = 0.50        # short enough to come clear of the scabbard with the wrist straight (2026-12-09)
TIP_Y = BLADE_Y0 + BLADE_LEN
POMMEL_Y = -0.082

STEEL = '#cdd5da'
EDGE = '#eef2f4'
GRIP = '#2a2220'
BRONZE = '#b38b48'
JADE = '#4f9a7a'
LACQUER = '#221917'


def hexc(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def material(name, colour, metal=0.0, rough=0.55):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*[pow(c, 2.2) for c in hexc(colour)], 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    return m


class Builder:
    def __init__(self, name):
        self.bm = bmesh.new()
        self.name = name
        self.mats = []

    def slot(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def rings(self, stations, mat, cap0=True, cap1=True, smooth=True):
        """A tube along Y through `stations`: each (y, [(x, z), ...]) a ring of the same count."""
        idx = self.slot(mat)
        rings = [[self.bm.verts.new((x, y, z)) for (x, z) in ring] for y, ring in stations]
        n = len(rings[0])
        for a, b in zip(rings, rings[1:]):
            for k in range(n):
                f = self.bm.faces.new([a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]])
                f.material_index = idx
                f.smooth = smooth
        if cap0:
            f = self.bm.faces.new(list(reversed(rings[0]))); f.material_index = idx
        if cap1:
            f = self.bm.faces.new(rings[-1]); f.material_index = idx
        return rings

    def sweep_x(self, path, mat, n=8):
        """A tube along a path running mostly along X: each (centre, ry, rz) a ring in the YZ plane."""
        idx = self.slot(mat)
        rings = []
        for c, ry, rz in path:
            rings.append([self.bm.verts.new((c.x, c.y + math.cos(2 * math.pi * k / n) * ry, c.z + math.sin(2 * math.pi * k / n) * rz)) for k in range(n)])
        for a, b in zip(rings, rings[1:]):
            for k in range(n):
                f = self.bm.faces.new([a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]]); f.material_index = idx; f.smooth = True
        for r in (rings[0], list(reversed(rings[-1]))):
            f = self.bm.faces.new(r); f.material_index = idx

    def box(self, lo, hi, mat):
        idx = self.slot(mat)
        res = bmesh.ops.create_cube(self.bm, size=1.0)
        c = (Vector(lo) + Vector(hi)) / 2
        s = Vector(hi) - Vector(lo)
        for v in res['verts']:
            v.co = Vector((c.x + v.co.x * s.x, c.y + v.co.y * s.y, c.z + v.co.z * s.z))
        for f in {f for v in res['verts'] for f in v.link_faces}:
            f.material_index = idx

    def finish(self):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        return me


def ellipse(rx, rz, n=8, rot=0.0):
    return [(math.cos(rot + 2 * math.pi * k / n) * rx, math.sin(rot + 2 * math.pi * k / n) * rz) for k in range(n)]


def jian_mesh():
    b = Builder('Jian')
    steel = material('Steel', STEEL, 0.6, 0.35)
    grip = material('Grip', GRIP, 0.0, 0.8)
    bronze = material('Bronze', BRONZE, 0.7, 0.45)
    jade = material('Jade', JADE, 0.0, 0.3)

    # Blade: a flattened diamond (edges on X, ridge on Z), tapering, then a point.
    def diamond(w, t):
        return [(w / 2, 0), (0, t / 2), (-w / 2, 0), (0, -t / 2)]
    stations = []
    for k in range(7):
        f = k / 6
        y = BLADE_Y0 + (BLADE_LEN - 0.07) * f
        w = 0.034 - 0.008 * f
        stations.append((y, diamond(w, 0.0075 - 0.0015 * f)))
    stations.append((TIP_Y - 0.03, diamond(0.019, 0.0055)))
    stations.append((TIP_Y - 0.004, diamond(0.004, 0.002)))
    b.rings(stations, steel, cap1=True, smooth=False)

    # Guard: a bronze bar swept across the blade, full in the middle, its tips curling up toward the
    # blade like the ends of a cloud.
    path = []
    for k in range(13):
        u = -1 + 2 * k / 12
        x = u * 0.043
        y = GUARD_Y + GUARD_H * 0.45 + 0.016 * abs(u) ** 3
        ry = GUARD_H * 0.55 * (1 - 0.45 * u * u)
        rz = 0.0165 * (1 - 0.5 * u * u)
        path.append((Vector((x, y, 0)), ry, rz))
    b.sweep_x(path, bronze)
    # Jade set in both faces of the guard.
    b.rings([(GUARD_Y + 0.006, ellipse(0.007, 0.0185, 8, math.pi / 8)), (GUARD_Y + 0.016, ellipse(0.007, 0.0185, 8, math.pi / 8))], jade)

    # Grip: wrapped cord, a ring of ridges.
    st = []
    n = 12
    for k in range(n + 1):
        y = -GRIP_HALF + 2 * GRIP_HALF * k / n
        r = 0.0135 if k % 2 == 0 else 0.0118
        st.append((y, ellipse(r * 1.12, r * 0.92, 8)))
    b.rings(st, grip)
    # Ferrules either end.
    b.rings([(GRIP_HALF - 0.004, ellipse(0.0155, 0.013, 8)), (GUARD_Y + 0.001, ellipse(0.0155, 0.013, 8))], bronze)
    b.rings([(POMMEL_Y + 0.018, ellipse(0.0155, 0.013, 8)), (-GRIP_HALF + 0.004, ellipse(0.0155, 0.013, 8))], bronze)
    # Pommel: a bronze cap holding a jade bead.
    b.rings([(POMMEL_Y, ellipse(0.011, 0.009, 8)), (POMMEL_Y + 0.006, ellipse(0.019, 0.015, 8)), (POMMEL_Y + 0.018, ellipse(0.016, 0.013, 8))], bronze)
    bead = [(POMMEL_Y - 0.016 + 0.016 * (1 - math.cos(a)), ellipse(0.011 * math.sin(a) + 0.001, 0.011 * math.sin(a) + 0.001, 8)) for a in [math.pi * k / 6 for k in range(7)]]
    b.rings(bead, jade)
    return b.finish()


def scabbard_mesh():
    """In the sword's frame, the sword sheathed at its origin: from just below the guard past the tip."""
    b = Builder('Scabbard')
    lac = material('Lacquer', LACQUER, 0.0, 0.35)
    bronze = material('Bronze', BRONZE, 0.7, 0.45)
    jade = material('Jade', JADE, 0.0, 0.3)
    y0 = GUARD_Y + GUARD_H + 0.002
    y1 = TIP_Y + 0.03
    w0, t0 = 0.026, 0.0135

    def ring(y, grow=1.0):
        f = (y - y0) / (y1 - y0)
        k = (1 - 0.28 * f) * grow
        return ellipse(w0 * k, t0 * k, 10)
    lacquer_from, lacquer_to = y0 + 0.05, y1 - 0.085
    # The body, lacquered.
    b.rings([(lacquer_from + (lacquer_to - lacquer_from) * k / 6, ring(lacquer_from + (lacquer_to - lacquer_from) * k / 6)) for k in range(7)], lac, cap0=False, cap1=False)
    # Bronze mouth, a jade band below it, two hanging bands with loops, the chape at the end.
    b.rings([(y0, ring(y0, 1.08)), (y0 + 0.012, ring(y0 + 0.012, 1.1)), (y0 + 0.045, ring(y0 + 0.045, 1.06)), (lacquer_from + 0.002, ring(lacquer_from + 0.002, 1.02))], bronze, cap0=True, cap1=False)
    for yb, mat, g in ((y0 + 0.065, jade, 1.06), (y0 + 0.13, bronze, 1.07), (y0 + 0.30, bronze, 1.07)):
        b.rings([(yb, ring(yb, g)), (yb + 0.018, ring(yb + 0.018, g))], mat)
    for yb in (y0 + 0.139, y0 + 0.309):
        # A loop on the outer face (+Z) for the cord to the belt.
        b.box((-0.006, yb - 0.004, t0 * 0.9), (0.006, yb + 0.004, t0 * 0.9 + 0.012), bronze)
    b.rings([(lacquer_to - 0.002, ring(lacquer_to - 0.002, 1.02)), (y1 - 0.03, ring(y1 - 0.03, 1.05)), (y1 - 0.006, ring(y1 - 0.006, 0.9)), (y1, ring(y1, 0.55))], bronze, cap0=False, cap1=True)
    return b.finish()


def export(obj, path):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_animations=False, export_materials='EXPORT')


def build(outdir):
    """Makes both, exports `jian.glb` and `scabbard.glb` into `outdir`, and returns their meshes."""
    jm, sm = jian_mesh(), scabbard_mesh()
    for me, file in ((jm, 'jian'), (sm, 'scabbard')):
        o = bpy.data.objects.new(me.name, me)
        bpy.context.scene.collection.objects.link(o)
        export(o, f'{outdir}/{file}.glb')
        bpy.data.objects.remove(o)
    return jm, sm
