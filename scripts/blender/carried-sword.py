"""Cuts the jian out of player-male and makes a scabbard: the sword at the hip and a copy in the right hand
(docs/3D-WORLD-PLAN.md, release 1; the game's side is src/world3d/sword.ts).

Run on the models from before the sword was cut out, kept in art/archive/before-sword-2026-11-20/,
then copy the two results into art/models/ and run `npm run art`:

blender --background --python build.py -- male <male.glb> <outdir>
blender --background --python build.py -- female <female.glb> <outdir>   (after male: reads outdir/parts.blend)
"""
import bpy, sys, bmesh, json, math
from collections import defaultdict
from mathutils import Vector, Matrix

mode, src, outdir = sys.argv[sys.argv.index('--') + 1:]


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    for x in list(bpy.data.objects):
        if x.type == 'MESH' and x.name != 'char1':
            bpy.data.objects.remove(x)
    arm = bpy.data.objects['Armature']
    for pb in arm.pose.bones:
        pb.custom_shape = None
    # Measured and placed in the rest pose, not whatever frame of an action the import left it in.
    arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    return arm, bpy.data.objects['char1']


def islands(o):
    me = o.data
    gname = {g.index: g.name for g in o.vertex_groups}
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    parent = list(range(len(bm.verts)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    key = {}
    for v in bm.verts:
        k = tuple(round(c, 5) for c in v.co)
        if k in key: parent[find(v.index)] = find(key[k])
        else: key[k] = v.index
    for e in bm.edges:
        a, b = e.verts; parent[find(a.index)] = find(b.index)
    groups = defaultdict(list)
    for v in bm.verts: groups[find(v.index)].append(v.index)
    isl = [vs for vs in groups.values() if len(vs) > 20 and all(all(gname[g.group] == 'Hips' for g in me.vertices[i].groups if g.weight > 0.01) for i in vs)]
    isl.sort(key=len, reverse=True)
    return isl


def hexc(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def mat(name, colour):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*[pow(c, 2.2) for c in hexc(colour)], 1)
    b.inputs['Metallic'].default_value = 0.0
    b.inputs['Roughness'].default_value = 0.6
    return m


def bone_tail_world(arm, bone):
    b = arm.data.bones[bone]
    return arm.matrix_world @ b.matrix_local @ Matrix.Translation((0, b.length, 0))


def put(arm, obj, world, bone):
    """Skinned to `bone` alone, as the body is skinned: its points baked to where it stands in the
    rest pose, in the armature's space, so it moves with that bone exactly as the old fused sword did."""
    bpy.context.scene.collection.objects.link(obj)
    obj.data = obj.data.copy()
    obj.data.transform(arm.matrix_world.inverted() @ world)
    obj.parent = arm; obj.parent_type = 'OBJECT'
    obj.matrix_parent_inverse = Matrix(); obj.matrix_basis = Matrix()
    group = obj.vertex_groups.new(name=bone)
    group.add(range(len(obj.data.vertices)), 1.0, 'REPLACE')
    obj.modifiers.new('Armature', 'ARMATURE').object = arm
    obj['carried'] = True
    bpy.context.view_layer.update()


def hand_marker(arm):
    """The sword in the right hand: grip in the palm."""
    hb = arm.data.bones['RightHand']
    H = arm.matrix_world @ hb.matrix_local
    head = arm.matrix_world @ hb.head_local
    fingers = (H.to_3x3() @ Vector((0, 1, 0))).normalized()
    palm = head + fingers * 0.075
    # A low guard: the blade forward and down toward the ground ahead, its edges up and down.
    a = math.radians(35)
    Y = Vector((0, -math.cos(a), -math.sin(a))); X = Vector((0, -math.sin(a), math.cos(a))); Z = X.cross(Y)
    G = Matrix((X, Y, Z)).transposed().to_4x4(); G.translation = palm
    return G


def finish(arm, name, at_hip, jian, scab):
    # The sword twice: at the hip and in the right hand. The game shows one or the other (sword.ts).
    put(arm, bpy.data.objects.new('Jian', jian), at_hip, 'Hips')
    put(arm, bpy.data.objects.new('JianInHand', jian), hand_marker(arm), 'RightHand')
    put(arm, bpy.data.objects.new('Scabbard', scab), at_hip, 'Hips')
    arm.data.pose_position = 'POSE'
    out = f'{outdir}/player-{name}.glb'
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_active_scene=True, export_animations=True, export_animation_mode='ACTIONS', export_yup=True, export_extras=True)
    print('WROTE', out)


if mode == 'male':
    arm, body = load(src)
    W = body.matrix_world
    me = body.data
    isl = islands(body)
    pts = lambda vs: [W @ me.vertices[i].co for i in vs]
    centre = lambda p: sum(p, Vector()) / len(p)
    blade, pommel = isl[0], isl[1]
    guard = isl[4]
    G = (centre(pts(pommel)) + centre(pts(isl[2]))) / 2
    tip = max(pts(blade), key=lambda p: (p - G).length)
    Y = (tip - G).normalized()
    bp = pts(blade)
    best = None
    t = Y.orthogonal().normalized(); u = Y.cross(t)
    for k in range(36):
        a = k * math.pi / 36
        d = (t * math.cos(a) + u * math.sin(a)).normalized()
        s = max((p - G).dot(d) for p in bp) - min((p - G).dot(d) for p in bp)
        if best is None or s > best[0]: best = (s, d)
    X = best[1]; Z = X.cross(Y).normalized(); X = Y.cross(Z).normalized()
    M = Matrix((X, Y, Z)).transposed().to_4x4(); M.translation = G
    Mi = M.inverted()
    yg = (centre(pts(guard)) - G).dot(Y); yt = (tip - G).dot(Y)
    width = best[0]
    thick = max((p - G).dot(Z) for p in bp) - min((p - G).dot(Z) for p in bp)
    print('INFO', json.dumps({'guard': yg, 'tip': yt, 'width': width, 'thick': thick}))

    # The sword in its own frame: grip at the origin, blade along +Y, in plain colours.
    bm = bmesh.new()
    slot = {'blade': 0, 'grip': 1, 'bronze': 2}
    for which, vs in [('blade', blade), ('grip', pommel), ('bronze', isl[2]), ('bronze', isl[3]), ('bronze', guard)]:
        s = set(vs); vmap = {i: bm.verts.new(Mi @ (W @ me.vertices[i].co)) for i in vs}
        for p in me.polygons:
            if p.vertices[0] in s:
                try:
                    f = bm.faces.new([vmap[i] for i in p.vertices]); f.material_index = slot[which]; f.smooth = p.use_smooth
                except ValueError:
                    pass
    jian = bpy.data.meshes.new('Jian'); bm.to_mesh(jian); bm.free()
    for n, c in (('Steel', '#c4ccd2'), ('Grip', '#2b2420'), ('Bronze', '#b08a4a')): jian.materials.append(mat(n, c))

    # The scabbard in the same frame: black lacquer from the guard past the tip, a bronze mouth and chape.
    bm = bmesh.new()
    y0 = yg + 0.004; y1 = yt + 0.03
    w0 = width * 1.5 + 0.012; t0 = max(thick * 3.2, 0.03)
    N = 10
    stations = [y0, y0 + 0.04, y0 + 0.045] + [y0 + 0.045 + (y1 - 0.08 - (y0 + 0.045)) * k / 5 for k in range(1, 6)] + [y1 - 0.075, y1 - 0.02, y1]
    rings = []
    for y in stations:
        f = (y - y0) / (y1 - y0)
        taper = (1 - 0.32 * f) * (0.75 if y >= y1 - 0.02 else 1)
        rings.append((y, [bm.verts.new(Vector((math.cos(a) * w0 / 2 * taper, y, math.sin(a) * t0 / 2 * taper))) for a in [2 * math.pi * k / N for k in range(N)]]))
    for (ya, ra), (yb, rb) in zip(rings, rings[1:]):
        m = 1 if (yb <= y0 + 0.045 or ya >= y1 - 0.075) else 0
        for k in range(N):
            f = bm.faces.new([ra[k], ra[(k + 1) % N], rb[(k + 1) % N], rb[k]]); f.material_index = m; f.smooth = True
    bm.faces.new(list(reversed(rings[0][1]))).material_index = 1
    bm.faces.new(rings[-1][1]).material_index = 1
    # Faces outward: the game draws one side only, and inward faces showed the blade through it.
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    scab = bpy.data.meshes.new('Scabbard'); bm.to_mesh(scab); bm.free()
    scab.materials.append(mat('Lacquer', '#2a1d1a')); scab.materials.append(mat('Bronze', '#b08a4a'))

    # Where it hangs, in the Hips bone's frame, for the female model.
    hips_rest = arm.matrix_world @ arm.data.bones['Hips'].matrix_local
    rel = hips_rest.inverted() @ M
    json.dump([list(r) for r in rel], open(f'{outdir}/at_hip.json', 'w'))

    # The body without the fused sword.
    drop = set(i for vs in isl for i in vs)
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in drop], context='VERTS')
    bm.to_mesh(me); bm.free()

    jian.use_fake_user = True; scab.use_fake_user = True
    bpy.data.libraries.write(f'{outdir}/parts.blend', {jian, scab})
    finish(arm, 'male', M, jian, scab)
else:
    arm, body = load(src)
    with bpy.data.libraries.load(f'{outdir}/parts.blend') as (data_from, data_to):
        data_to.meshes = ['Jian', 'Scabbard']
    jian, scab = data_to.meshes
    rel = Matrix(json.load(open(f'{outdir}/at_hip.json')))
    hips_rest = arm.matrix_world @ arm.data.bones['Hips'].matrix_local
    finish(arm, 'female', hips_rest @ rel, jian, scab)
