import sys; from lib import *
sex = sys.argv[-1]
clean(); H, T, O, R = mpfb()
d = T.get_default_macro_info_dict(); print('MACRO', d)
d.update(gender=1.0 if sex == 'male' else 0.0, age=0.5, muscle=0.62 if sex == 'male' else 0.5, weight=0.45, height=0.62 if sex == 'male' else 0.55, proportions=0.85)
d['race'] = dict(asian=0.85, caucasian=0.15, african=0.0)
b = H.create_human(macro_detail_dict=d)
for kind, f in (('Eyes', 'eyes/high-poly/high-poly.mhclo'), ('Teeth', 'teeth/teeth_base/teeth_base.mhclo'), ('Tongue', 'tongue/tongue01/tongue01.mhclo'), ('Eyelashes', 'eyelashes/eyelashes01/eyelashes01.mhclo')):
    H.add_mhclo_asset(MH + '/' + f, b, asset_type=kind, subdiv_levels=1)
import glob
H.set_character_skin(glob.glob(f'{MH}/skins/young_asian_{sex}/*.mhmat')[0], b)
print('DIM', [round(x, 3) for x in b.dimensions], [m.type for m in b.modifiers], [g.name for g in b.vertex_groups if not g.name.startswith('joint')][:80])
print('MATS', [(m.name, [n.type for n in m.node_tree.nodes][:12]) for m in b.data.materials])
b.modifiers.new('sub', 'SUBSURF').render_levels = 2
s = bpy.context.scene; gpu(s, 48); studio(s, 1.7)
ev = b.evaluated_get(bpy.context.evaluated_depsgraph_get()); zs = [ (ev.matrix_world @ v.co).z for v in ev.data.vertices]; top = max(zs); print('TOP', top)
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad'
shoot(s, camera(s, 0, (0, 0, top - .14), .34, (700, 800)), f'{S}/b_{sex}_front.png', (700, 800))
shoot(s, camera(s, 90, (0, 0.0, top - .14), .34, (700, 800)), f'{S}/b_{sex}_prof.png', (700, 800))
shoot(s, camera(s, 0, (0, 0, top / 2), 1.0, (500, 950)), f'{S}/b_{sex}_body.png', (500, 950))
