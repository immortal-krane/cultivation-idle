import sys, time; from body import *; from views import *; import mortal
# look_dress.py <what> <sex>: what = six | near
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad'; a_ = sys.argv[sys.argv.index('--') + 1:]; what, sex = a_[:2]; only = a_[2].split(',') if len(a_) > 2 else None; views = a_[3].split(',') if len(a_) > 3 else None; clean(); t = time.time(); f = shape(sex); f.body = mesh('body', f.d, f.V); m = bpy.data.materials.new('c'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.5, .30, .21, 1); f.body.data.materials.append(m)
s = mortal.dress(f, only); print('TIME dress', round(time.time() - t, 1)); sc = bpy.context.scene; gpu(sc, 10 if what == 'six' else 16); studio(sc, 1.85); mm = SHEET[sex]['mm'] / 1000
if what == 'six': six(sc, sex, mm * 1000, f'{S}/dr_{sex}', 640)
else:
    for n, a, y, w in (('chest', 0, 135, 150), ('belt', 0, 235, 150), ('feet', 0, 440, 150), ('side', 90, 135, 150), ('foot', 90, 440, 150), ('hem', 180, 280, 150), ('back', 180, 135, 150)):
        if views and n not in views: continue
        shoot(sc, camera(sc, a, (0, 0, s.Z(y)), w * mm, (640, 640)), f'{S}/dn_{sex}_{n}.png', (640, 640))
print('TIME all', round(time.time() - t, 1))
