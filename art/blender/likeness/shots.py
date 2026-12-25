"""shots.py <sex> <set> [res] [samples]: renders from the saved master. set = six | sil | near | head"""
import sys; from lib import *; from views import *; from body import SHEET; import numpy as np, json, types
a = sys.argv[sys.argv.index('--') + 1:]; sex, what = a[:2]; res = int(a[2]) if len(a) > 2 else 640; sam = int(a[3]) if len(a) > 3 else 12; S = SCRATCH
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/{sex}/{STAGE}/{sex}-{STAGE}.blend'); sc = bpy.context.scene; gpu(sc, sam)
if STAGE != 'mortal':      # the shared skeleton takes the arms and feet of this sheet, and its own framing
    import early, views, cut_mid, cut_high; C_ = (dict(mid=cut_mid.CUT_M, high=cut_high.CUT_H).get(STAGE) or early.CUT_E)[sex]; SHEET[sex].update(mm=C_['mm'], sole=C_['sole']); PANEL[sex] = [(n, C_['yaw'].get(n, y), *C_['sheet'][n]) for n, y, _, _ in PANEL[sex]]; fit = json.load(open(f'{OUT}/{sex}/{STAGE}/{sex}-fit.json')); early.Pose(types.SimpleNamespace(J={n: np.array(v) for n, v in fit['joints'].items()}), C_['pose']).stand(bpy.data.objects['skeleton'])
mm = SHEET[sex]['mm']; z = lambda y: (SHEET[sex]['sole'] - y) * mm / 1000
if what == 'six': six(sc, sex, mm, f'{S}/dr_{sex}', res)
if what == 'sil': sc.cycles.use_denoising = False; six(sc, sex, mm, f'{S}/sl_{sex}', 512, transparent=True)
if what == 'near':
    for n, yaw, y, w in (('chest', 0, 135, 150), ('belt', 0, 235, 150), ('feet', 0, 440, 130), ('side', 90, 135, 150), ('foot', 90, 440, 130), ('hem', 180, 280, 150)) if STAGE == 'mortal' else (('chest', 0, 135, 150), ('belt', 0, 235, 150), ('hem', 0, 335, 130), ('feet', 0, 445, 130), ('side', 90, 135, 150), ('foot', 90, 445, 130), ('back', 180, 135, 150), ('rear', 180, 330, 150), ('slit', 90, 310, 150), ('cuff', 0, 195, 60)): shoot(sc, camera(sc, yaw, (0 if n != 'cuff' else -.1 * mm, 0, z(y)), w * mm / 1000, (res, res)), f'{S}/dn_{sex}_{n}.png', (res, res))
if what == 'head':
    for n, yaw in (('f', 0), ('q', 33), ('p', 90), ('b', 180)): shoot(sc, camera(sc, yaw, (0, 0, z(58)), 110 * mm / 1000, (res, res)), f'{S}/hh_{sex}_{n}.png', (res, res))
if what == 'yaw':
    sc.cycles.use_denoising = False
    from views import PANEL
    for o in bpy.data.objects:
        for x in getattr(o, 'modifiers', []):
            if x.type == 'SUBSURF': x.show_render = False
    for nm, ys in (('front34', (24, 34, 39, 45)), ('rear34', (-154, -140, -132, -126))):
        for y0 in ys: PANEL[sex] = [(a, y0 if a == nm else b, c, d) for a, b, c, d in PANEL[sex]]; six(sc, sex, mm, f'{S}/yw_{sex}_{abs(y0)}', 512, names=[nm], transparent=True)
if what == 'face':
    import face; F = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]; cam = camera(sc, float(a[4]) if len(a) > 4 else 12, (0, 0, z(64)), 74 * mm / 1000, (res, res))
    for q in list(face.MOOD): face.pose(F, None); face.pose(F, q); shoot(sc, cam, f'{S}/fx_{sex}_{q}.png', (res, res))
