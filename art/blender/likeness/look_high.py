"""look_high.py <what,what> <sex> [pieces|keep]: the clothes alone on the plain body in the sheet's pose; keep = render the last dressed figure again. what: six | sil | names of near views"""
import sys, time, os; from body import *; import views; from cut_high import CUT_H
R_ = 480; S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/high'; a_ = sys.argv[sys.argv.index('--') + 1:]; what, sex = a_[0].split(','), a_[1]; t = time.time(); c = CUT_H[sex]; mm = c['mm'] / 1000; keep = len(a_) > 2 and a_[2] == 'keep'; Z = lambda y: (c['sole'] - y) * mm
if keep: bpy.ops.wm.open_mainfile(filepath=f'{S}/dressed_{sex}.blend')
else:
    import high; only = a_[2].split(',') if len(a_) > 2 and a_[2] != 'all' else None; clean(); f = shape(sex); s = high.dress(f, only, rest=False); f.body = mesh('body', f.d, f.V); m = bpy.data.materials.new('c'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.5, .30, .21, 1); f.body.data.materials.append(m); high.cover(s); print('TIME dress', round(time.time() - t, 1)); bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=f'{S}/dressed_{sex}.blend')
sc = bpy.context.scene; gpu(sc, 12); studio(sc, 1.85) if not [o for o in bpy.data.objects if o.type == 'LIGHT'] else None; views.PANEL[sex] = [(n, c['yaw'].get(n, y), *c['sheet'][n]) for n, y, _, _ in views.PANEL[sex]]
if 'six' in what: views.six(sc, sex, c['mm'], f'{S}/dr_{sex}', 640)
for n_ in what:
    if n_.startswith('v:'): views.six(sc, sex, c['mm'], f'{S}/dr_{sex}', 640, names=n_[2:].split('+'))
if 'sil' in what: sc.cycles.use_denoising = False; sc.cycles.samples = 4; views.six(sc, sex, c['mm'], f'{S}/sl_{sex}', 512, transparent=True); sc.cycles.samples = 12; sc.cycles.use_denoising = True; sc.render.film_transparent = False
for n, a, y, w in (('chest', 0, 135, 150), ('belt', 0, 235, 150), ('hem', 0, 335, 130), ('feet', 0, 445, 130), ('side', 90, 135, 150), ('foot', 90, 445, 130), ('back', 180, 135, 150), ('rear', 180, 330, 170), ('slit', 90, 330, 170), ('buckle', 0, 200, 62), ('wing', 35, 125, 90), ('arm', 90, 180, 110), ('veil', 90, 330, 190), ('boot', 25, 450, 70)):
    if n in what: shoot(sc, camera(sc, a, (0, 0, Z(y)), w * mm, (R_, R_)), f'{S}/dn_{sex}_{n}.png', (R_, R_))
print('TIME all', round(time.time() - t, 1))
