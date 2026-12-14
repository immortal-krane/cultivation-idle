"""Geometry Nodes against the Python kit, on the same job: a 12 m by 5 m roof slope of round tiles.

Run:  blender --background --factory-startup --python art/blender/steamkit/gn_test.py
Writes art/blender/steamkit/out/gn_test.json (times, triangles) and gn_test.glb (the node version, realised).
"""
import json
import math
import os
import sys
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import kit  # noqa: E402
import parts as P  # noqa: E402

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

result = {}

# -- 1. The Python kit: the house roof function, one slope, real tiles ------------------------------
t0 = time.perf_counter()
m = kit.Model('pyRoof')
P.roof(m, (6.0, 2.5), (5.0, 0), 3.0, 5.0, P.tile_mats(), sides='F', lift=0.3)
obj, tris = m.finish()
result['python'] = {'seconds': round(time.perf_counter() - t0, 3), 'triangles': tris}


# -- 2. Geometry Nodes: a curved slope, a tile instanced on a grid of points, realised --------------
def gn_roof(width, run, rise, curve, row_gap, tile_len, tile_r):
    t0 = time.perf_counter()
    # The tile: half a cylinder, as the kit's round tile.
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=tile_r, depth=tile_len * 1.05)
    tile = bpy.context.object
    tile.name = 'gnTile'
    tile.rotation_euler = (math.pi / 2, 0, 0)
    bpy.ops.object.transform_apply(rotation=True)

    bpy.ops.mesh.primitive_plane_add()
    host = bpy.context.object
    host.name = 'gnRoof'
    mod = host.modifiers.new('roof', 'NODES')
    tree = bpy.data.node_groups.new('roofTiles', 'GeometryNodeTree')
    mod.node_group = tree
    tree.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    tree.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    N = tree.nodes
    L = tree.links
    out = N.new('NodeGroupOutput')

    cols = int(width / row_gap)
    rows = int(math.hypot(run, rise) / tile_len)
    grid = N.new('GeometryNodeMeshGrid')
    grid.inputs['Size X'].default_value = width
    grid.inputs['Size Y'].default_value = run
    grid.inputs['Vertices X'].default_value = cols
    grid.inputs['Vertices Y'].default_value = rows
    pts = N.new('GeometryNodeMeshToPoints')
    L.new(grid.outputs['Mesh'], pts.inputs['Mesh'])

    # Bend the grid into the roof's curve: z = rise * (1 - t)^curve, t from eave (0) to ridge (1).
    pos = N.new('GeometryNodeInputPosition')
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(pos.outputs[0], sep.inputs[0])
    t = N.new('ShaderNodeMapRange')
    t.inputs['From Min'].default_value = -run / 2
    t.inputs['From Max'].default_value = run / 2
    L.new(sep.outputs['Y'], t.inputs['Value'])
    one_minus = N.new('ShaderNodeMath')
    one_minus.operation = 'SUBTRACT'
    one_minus.inputs[0].default_value = 1.0
    L.new(t.outputs['Result'], one_minus.inputs[1])
    powr = N.new('ShaderNodeMath')
    powr.operation = 'POWER'
    powr.inputs[1].default_value = curve
    L.new(one_minus.outputs[0], powr.inputs[0])
    z = N.new('ShaderNodeMath')
    z.operation = 'MULTIPLY'
    z.inputs[1].default_value = rise
    L.new(powr.outputs[0], z.inputs[0])
    comb = N.new('ShaderNodeCombineXYZ')
    L.new(z.outputs[0], comb.inputs['Z'])
    setp = N.new('GeometryNodeSetPosition')
    L.new(pts.outputs['Points'], setp.inputs['Geometry'])
    L.new(comb.outputs[0], setp.inputs['Offset'])

    # Each tile follows the slope: pitch from the curve's gradient (a fixed average here).
    inst = N.new('GeometryNodeInstanceOnPoints')
    obj_info = N.new('GeometryNodeObjectInfo')
    obj_info.inputs['Object'].default_value = tile
    L.new(setp.outputs['Geometry'], inst.inputs['Points'])
    L.new(obj_info.outputs['Geometry'], inst.inputs['Instance'])
    pitch = math.atan2(rise, run)
    euler = N.new('FunctionNodeEulerToRotation') if hasattr(bpy.types, 'FunctionNodeEulerToRotation') else None
    if euler is not None:
        euler.inputs[0].default_value = (pitch, 0, 0)
        L.new(euler.outputs[0], inst.inputs['Rotation'])
    else:
        inst.inputs['Rotation'].default_value = (pitch, 0, 0)
    real = N.new('GeometryNodeRealizeInstances')
    L.new(inst.outputs['Instances'], real.inputs['Geometry'])
    L.new(real.outputs['Geometry'], out.inputs['Geometry'])

    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = host.evaluated_get(dg)
    me = ev.to_mesh()
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    ev.to_mesh_clear()
    return host, tile, round(time.perf_counter() - t0, 3), tris


host, tile, secs, tris = gn_roof(12.0, 5.0, 2.0, 1.4, 0.36, 0.5, 0.09)
result['geometryNodes'] = {'seconds': secs, 'triangles': tris}

# Re-evaluate with other settings, as a person dragging a slider would: the node version's strength.
t0 = time.perf_counter()
mod = host.modifiers['roof']
grid = next(n for n in mod.node_group.nodes if n.bl_idname == 'GeometryNodeMeshGrid')
for cols in (20, 30, 40, 33):
    grid.inputs['Vertices X'].default_value = cols
    bpy.context.view_layer.update()
    bpy.context.evaluated_depsgraph_get()
result['geometryNodesRetune4x'] = round(time.perf_counter() - t0, 3)

# Export: the glTF exporter applies the modifier (realises the nodes) on its own.
tile.hide_set(True)
for o in bpy.context.scene.objects:
    o.select_set(o == host)
bpy.context.view_layer.objects.active = host
t0 = time.perf_counter()
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'gn_test.glb'), use_selection=True, export_apply=True)
result['geometryNodesExportSeconds'] = round(time.perf_counter() - t0, 3)
result['blender'] = bpy.app.version_string
with open(os.path.join(OUT, 'gn_test.json'), 'w') as f:
    json.dump(result, f, indent=2)
print('GNTEST', json.dumps(result))
