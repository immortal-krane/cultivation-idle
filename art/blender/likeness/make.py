"""make.py <sex>: the whole figure at one stage (STAGE=mortal, early, mid or high), saved as the editable master"""
import sys, time, os, json; from body import *; import mortal, groom, face, rig, early, early_hair, mid, mid_hair, high, high_hair
def skeleton(f, s):
    """the game's bone names in the sheet's own pose; everything follows it, nothing moves until a bone is turned"""
    a = rig.armature('skeleton', f.J, f.P); names, I, W = f.wt; o = f.body; M = np.zeros((len(f.V), len(names)), np.float32); np.put_along_axis(M, I.astype(int), W.astype(np.float32), 1)
    for j in np.where(M.max(0) > .01)[0]:
        g = o.vertex_groups.new(name=names[j]); r = np.round(M[:, j], 2)
        for q in np.unique(r[r > .009]): g.add(np.where(r == q)[0].tolist(), float(q), 'REPLACE')
    for q in [o] + list(s.parts.values()): m = q.modifiers.new('skeleton', 'ARMATURE'); m.object = a; q.parent = a; q.modifiers.move(len(q.modifiers) - 1, 0)
    bpy.context.view_layer.update(); b = a.data.bones['Head']; inv = (a.matrix_world @ b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted()
    for q in f.eyes + f.mouth + list(f.hair.values()) + ([f.cord] if getattr(f, 'cord', None) else []) + getattr(f, 'extra', []): q.parent = a; q.parent_type = 'BONE'; q.parent_bone = 'Head'; q.matrix_parent_inverse = inv
    a.hide_render = True; a.show_in_front = True; return a
EARLY = (('Robe', ('coat_', 'emb_')), ('Inner shirt', ('shirt_',)), ('Wrist wraps', ('wrist_',)), ('Skirt panels', ('skirt_',)), ('Trousers', ('trousers_',)), ('Belt and clasp', ('belt', 'clasp_')), ('Boots', ('boot_', 'sole_')))
MID = (('Vest and robe', ('coat_', 'robe_', 'emb_')), ('Inner shirt', ('shirt_',)), ('Shoulder capes', ('cape_', 'tassel_')), ('Bracers', ('bracer', 'wrist_', 'cuff_')), ('Gauze veils', ('veil_',)), ('Skirt panels', ('skirt_', 'pep')), ('Trousers', ('trousers_',)), ('Belt, buckle and pendant', ('belt', 'buckle', 'pendant_')), ('Boots', ('boot_', 'sole_')))
HIGH = (('Robe', ('coat_', 'robe_', 'emb_')), ('Inner shirt', ('shirt_',)), ('Shoulder pieces', ('plate_', 'tassel_')), ('Feathers', ('feather',)), ('Bracers', ('bracer', 'wrist_', 'cuff_')), ('Gauze', ('veil_',)), ('Skirt panels', ('skirt_',)), ('Trousers', ('trousers_',)), ('Belt, buckle and pendants', ('belt', 'buckle', 'pendant_')), ('Boots', ('boot_', 'sole_')))
def shelves(f, s, a):
    """one named collection for each thing that can be swapped"""
    sc = bpy.context.scene
    def put(name, objs, under=None):
        c = bpy.data.collections.new(name); (under or sc.collection).children.link(c)
        for o in objs: [k.objects.unlink(o) for k in list(o.users_collection)]; c.objects.link(o)
        return c
    put('Skeleton', [a]); b = put('Body', [f.body]); put('Eyes', f.eyes, b); put('Mouth', f.mouth, b); put('Brows and lashes', [f.hair['brows'], f.hair['lashes']], b); T_ = STAGE.capitalize(); put(f'Hair ({T_})', [o for n, o in f.hair.items() if n not in ('brows', 'lashes')] + ([f.cord] if getattr(f, 'cord', None) else []) + getattr(f, 'extra', [])); m = put(f'Clothing ({T_})', []); P = s.parts
    for n, k in EARLY if STAGE == 'early' else MID if STAGE == 'mid' else HIGH if STAGE == 'high' else (('Wrap top', ('wrap_', 'sleeves', 'cuff_', 'collar')), ('Under shirt', ('shirt_collar',)), ('Skirt panels', ('skirt_', 'hem_')), ('Trousers', ('trousers_',)), ('Leg bindings', ('binding_', 'strips_')), ('Belt and rope', ('belt', 'rope_')), ('Shoes', ('shoe_', 'sole_'))): put(n, [o for q, o in P.items() if q.startswith(k)], m)
    left = [q for q, o in P.items() if o.name in sc.collection.objects]; print('NOT SHELVED', left); [put(q, [P[q]], m) for q in left]
    put('Studio', [o for o in sc.collection.objects])
if __name__ == '__main__':
    from mathutils import Matrix
    sex = sys.argv[-1]; clean(); t = time.time(); f = build(sex); f.HN = f.N; print('TIME body', round(time.time() - t, 1)); groom.groom(f, early_hair.Early(f) if STAGE == 'early' else mid_hair.Mid(f) if STAGE == 'mid' else high_hair.High(f) if STAGE == 'high' else None); print('TIME groom', round(time.time() - t, 1)); face.finish(f); print('TIME face', round(time.time() - t, 1)); s = dict(early=early, mid=mid, high=high).get(STAGE, mortal).dress(f); print('TIME dress', round(time.time() - t, 1)); sc = bpy.context.scene; gpu(sc, 64); studio(sc, 1.85); a = skeleton(f, s); shelves(f, s, a)
    d = f'{OUT}/{sex}/{STAGE}'; os.makedirs(d, exist_ok=True); i = f.info; json.dump(dict(sex=sex, joints={n: [float(x) for x in v] for n, v in f.J.items()}, parents=f.P, head=dict(T=[float(x) for x in f.T], g=float(f.g)), strands=f.counts, lips=[f.fc.lipx.tolist(), f.fc.lipz.tolist(), f.fc.slit], info=dict(eye=[float(x) for x in i['eye']], R=float(i['R']), k=float(i['k']), p0=float(i['p0']))), open(f'{d}/{sex}-fit.json', 'w'), indent=1)
    bpy.ops.file.pack_all(); bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=f'{d}/{sex}-{STAGE}.blend', compress=True); print('TIME saved', round(time.time() - t, 1), round(os.path.getsize(f'{d}/{sex}-{STAGE}.blend') / 1e6, 1), 'MB')
