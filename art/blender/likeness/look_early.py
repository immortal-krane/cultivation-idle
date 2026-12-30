"""look_early.py <what> <sex> [pieces]: the clothes alone on the plain body in the sheet's pose. what = six | near | a comma list of near views"""
import sys, time; from body import *; import views; import early
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/early'; a_ = sys.argv[sys.argv.index('--') + 1:]; what, sex = a_[:2]; only = a_[2].split(',') if len(a_) > 2 and a_[2] != 'all' else None; clean(); t = time.time(); f = shape(sex); s = early.dress(f, only, rest=False); f.body = mesh('body', f.d, f.V); m = bpy.data.materials.new('c'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.5, .30, .21, 1); f.body.data.materials.append(m); early.cover(s); print('TIME dress', round(time.time() - t, 1)); sc = bpy.context.scene; gpu(sc, 12); studio(sc, 1.85); c = s.c; mm = c['mm'] / 1000
if what in ('six', 'both'): views.PANEL[sex] = [(n, c['yaw'].get(n, y), *c['sheet'][n]) for n, y, _, _ in views.PANEL[sex]]; views.six(sc, sex, c['mm'], f'{S}/dr_{sex}', 640)
if what in ('sil', 'both', 'quick'): sc.cycles.use_denoising = False; sc.cycles.samples = 4; views.PANEL[sex] = [(n, c['yaw'].get(n, y), *c['sheet'][n]) for n, y, _, _ in views.PANEL[sex]]; views.six(sc, sex, c['mm'], f'{S}/sl_{sex}', 512, transparent=True); sc.cycles.samples = 12; sc.cycles.use_denoising = True
if what not in ('six', 'sil'):
    for n, a, y, w in (('chest', 0, 135, 150), ('belt', 0, 235, 150), ('hem', 0, 335, 130), ('feet', 0, 445, 130), ('side', 90, 135, 150), ('foot', 90, 445, 130), ('back', 180, 135, 150), ('rear', 180, 330, 150), ('slit', 90, 310, 150), ('cuff', 0, 195, 60), ('hip', 60, 215, 70)):
        if what not in ('near', 'both', 'quick') and n not in what.split(','): continue
        shoot(sc, camera(sc, a, (0 if n != 'cuff' else -s.c['mm'] * .1, 0, s.Z(y)), w * mm, (640, 640)), f'{S}/dn_{sex}_{n}.png', (640, 640))
print('TIME all', round(time.time() - t, 1))
