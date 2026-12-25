"""Skin. The face takes its colouring from the owner's own close-up (front and right profile), with stray hairs cleaned off and the
painted light evened out, laid over the fitted head; everywhere else is the same tone with natural variation, pores and light under the skin."""
import bpy, numpy as np, os
from lib import HERE, ROOT, BASE
from refs import REF
CX = dict(male=341, female=351)
TONE = dict(male=(.455, .268, .183), female=(.545, .338, .250))
def img(path):
    i = bpy.data.images.load(path); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); a = a.reshape(h, w, 4)[::-1, :, :3]; return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def blur(a, s):
    r = int(3 * s) + 1; k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    for ax in (0, 1): p = [(0, 0)] * a.ndim; p[ax] = (r, r); b = np.pad(a, p, mode='edge'); c = np.zeros_like(a); [c.__iadd__(k[i] * np.take(b, np.arange(i, i + a.shape[ax]), ax)) for i in range(2 * r + 1)]; a = c
    return a
def poly(P, w, h, o=(0, 0)):
    y, x = np.mgrid[0:h, 0:w]; x = x + o[0]; y = y + o[1]; c = np.zeros((h, w), bool); j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]; m = ((a[1] > y) != (b[1] > y)); c ^= m & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] + 1e-9) + a[0]); j = i
    return c
def clean(sex, view):
    """-> colour (linear), cover 0..1; the picture's own pixel grid"""
    f = f'{BASE}/cache/skin_{sex}_{view}.npz'; r = REF[sex]; A = img(f'{ROOT}/ModelReferences/PlayerConcepts/Details/{sex}.png'); cx = CX[sex]; ox, oy = (cx - 125 if view == 'f' else 780), 90; A = A[oy:oy + 335, ox:ox + (250 if view == 'f' else 300)]; h, w, _ = A.shape; y, x = np.mgrid[0:h, 0:w]; y += oy; x += ox; lum = A @ [.3, .6, .1]
    if view == 'f':
        c = np.array(r['contour']); c = np.c_[c[:, 0], np.minimum(c[:, 1] - 3, np.interp(c[:, 0], [230, 262, 300, 340], [72, 74, 86, 99]) if sex == 'female' else 99) + 3]; L = [(cx + s * (hw - 3), yy) for s in (1,) for yy, hw in c] + [(cx + 14, c[-1][0] + 6), (cx - 14, c[-1][0] + 6)] + [(cx - (hw - 3), yy) for yy, hw in c[::-1]]
        top = [(-76, 224), (-60, 200), (-46, 176), (-28, 166), (0, 176), (28, 166), (46, 176), (60, 200), (76, 224)] if sex == 'male' else [(-70, 214), (-60, 190), (-48, 172), (-30, 160), (0, 157), (30, 160), (48, 172), (60, 190), (70, 214)]
        M = poly(L + [(cx + a, b) for a, b in top], w, h, (ox, oy)); hw = np.abs(x - cx); u = np.array(r['upper']); l = np.array(r['lower']); eye = np.zeros_like(M)
        for s in (1, -1): X = lambda q: cx + s * (r['inner'] + q * (r['outer'] - r['inner'])); eye |= poly([(X(q), v + .5) for q, v in u] + [(X(q), v - .5) for q, v in l[::-1]], w, h, (ox, oy))
        zone = (hw > (54 if sex == 'male' else 50)) & ~((np.abs(y - r['eye_y']) < 16) & (hw < 74)) & ~((y > 208) & (y < 236) & (hw < 82)) & ((y < 330) | (hw > 60)); bad = eye.copy()
    else:
        ear = r['ear']; P = r['prof']; line = [P[q] for q in ('f1', 'f2', 'f3', 'glab', 'nasion', 'b1', 'b2', 'b3', 'tip', 'infra', 'subn', 'phil', 'uplip', 'stom', 'lowlip', 'mental', 'pog', 'men0', 'menton')]
        inn = [(a - 2.5, b) for a, b in line]; ex, ey = ear['lobe']; tail = [(P['under2'][0], P['under2'][1] - 8), (r['gonion'][0], r['gonion'][1] + 12), (ex + 6, ey + 16), (ex - 8, ey), (ear['back'][0] + 3, ear['back'][1] + 22), (ear['back'][0] + 2, ear['back'][1]), (ear['top'][0] - 12, ear['top'][1] + 10), (ear['top'][0], ear['top'][1] + 3), (ear['front'][0], ear['front'][1] - 8)]
        top = [(870, 250), (905, 215), (928, 195), (945, 160)] if sex == 'male' else [(890, 300), (935, 300), (952, 262), (962, 236), (985, 200), (1003, 165)]
        M = poly(inn + tail + top, w, h, (ox, oy)); E = r['cornea']; eye = poly([(E - 46, 240), (E - 30, 231), (E - 8, 229), (E + 3, 232), (E + 3, 263), (E - 14, 264), (E - 40, 256)], w, h, (ox, oy)); BR = [(925, 224), (945, 212), (962, 207), (985, 212), (997, 224), (994, 240), (978, 238), (955, 227)] if sex == 'male' else [(955, 222), (975, 209), (1000, 203), (1022, 210), (1024, 222), (1005, 220), (985, 218)]; bad = eye | poly(BR, w, h, (ox, oy))
        zone = ~((x > E - 36) & (y > 208) & (y < 262)) & ~((x > r['alarF'] - 12) & (y > 285) & (y < 325)) & ~((x > r['cornerF'] - 8) & (y > 325)) & ~((x < ear['front'][0] + 8) & (y < ey + 2) & (x > ear['back'][0]))
    n = blur(M.astype(float), 9).clip(1e-3); loc = blur(np.where(M, lum, 0), 9) / n; zs = blur(zone.astype(float), 4.); dark = M & (lum < (.84 if sex == 'male' else .90) * zs * np.maximum(loc, np.quantile(lum[M], .45))); dark = blur(dark.astype(float), 1.0) > .12; bad = bad | dark; ok = (M & ~bad).astype(float)[..., None]
    fill = None
    for s in (24, 9, 3.5, 1.6):
        q = blur(ok, s); v = blur(A * ok, s) / q.clip(1e-5); fill = v if fill is None else np.where(q > .12, v, fill)
    C = np.where(ok > 0, A, fill); soft = blur(ok, .8); C = C * soft + fill * (1 - soft); L_ = blur(C * M[..., None], 26) / blur(M.astype(float), 26).clip(1e-3)[..., None]; mean = np.median(C[M], 0); print('SKIN', sex, view, 'median linear colour', mean.round(3))
    g_ = ((mean / L_.clip(.02)) @ [.3, .6, .1])[..., None]; C = C * (g_ ** .5) * (mean / L_.clip(.02)) ** .35; C = C * np.array(TONE[sex]) * [.985, .93, .91] / np.median(C[M], 0); cover = blur(blur(M.astype(float), 1) > .98, 4) if False else np.clip(blur(M.astype(float), 5) * 2 - 1, 0, 1); g = f'{HERE}/calib/{sex}_{view}.npy'; C = C * np.exp(np.load(g)) if os.path.exists(g) else C; return C.clip(0, .95), cover, (ox, oy)
def store(name, C, a):
    h, w, _ = C.shape; i = bpy.data.images.new(name, w, h, alpha=True, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; i.pixels.foreach_set(np.dstack([C, a])[::-1].astype(np.float32).ravel()); i.update(); i.pack(); return i
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def dress(f):
    sex = f.sex; b = f.body; me = b.data; r = REF[sex]; i = f.info; k = i['k']; W, N = f.W, f.N; cz = (r['eye_y'] - r['prof']['menton'][1]) * k; hd = ss(cz - 12, cz + 4, W[:, 2]) * (.84 if sex == 'female' else .94); ims = {}; U = {}
    for v in 'fp': C, a, o_ = clean(sex, v); size = C.shape; ims[v] = store(f'face_{v}', C, a); U[v] = (o_, size)
    py = r['eye_y'] - W[:, 2] / k
    U = {'uv' + v: np.c_[((CX[sex] + W[:, 0] / k if v == 'f' else i['p0'] - W[:, 1] / k) - o_[0] + .5) / sz[1], 1 - (py - o_[1] + .5) / sz[0], 0 * py] for v, (o_, sz) in U.items()}; wt = dict(wf=ss(.28, .62, -N[:, 1]) * hd, wp=ss(.30, .62, np.abs(N[:, 0])) * hd)
    for n, v in U.items(): me.attributes.new(n, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.astype(np.float32).ravel())
    for n, v in wt.items(): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', v.astype(np.float32))
    me.attributes.new('hairline', 'FLOAT', 'POINT'); lipy = (W[:, 2] / k * -1 + r['eye_y']); fr_ = r['front']; lx = np.abs(W[:, 0]) / k; cnr = fr_['corner']; up_ = np.interp(lx, [0, fr_['peak'][0], fr_['uplip'][0], fr_['uplip2'][0], cnr[0]], [fr_['cupid'][1], fr_['peak'][1], fr_['uplip'][1], fr_['uplip2'][1], cnr[1]]); lo_ = np.interp(lx, [0, fr_['lowlip2'][0], fr_['lowlip3'][0], cnr[0]], [fr_['lowlip'][1], fr_['lowlip2'][1], fr_['lowlip3'][1], cnr[1]]); lip = ss(-1.2, 1.6, np.minimum(lipy - up_, lo_ - lipy)) * ss(cnr[0] + .5, cnr[0] - 5, lx) * ss(-10, -13, W[:, 1]) * wt['wf']; me.attributes.new('lip', 'FLOAT', 'POINT').data.foreach_set('value', lip.astype(np.float32))
    qx = ((lx - r['inner']) / (r['outer'] - r['inner'])); from person import curve
    yu = curve(r['upper'], qx.clip(0, 1)); yl = curve(r['lower'], qx.clip(0, 1)); span = ss(-.04, .10, qx) * ss(1.24, 1.06, qx) * ss(8, -2, W[:, 1]); rim = np.clip(np.exp(-((lipy - yu + .4) / 1.7) ** 2) * (.55 + .45 * qx.clip(0, 1)) + .35 * np.exp(-((lipy - yl) / 1.2) ** 2) * qx.clip(0, 1) + (.42 if sex == 'female' else .30) * np.exp(-((lipy - yu + 3.2 + 2.6 * np.sin(np.pi * qx.clip(0, 1)) ** .8) / .9) ** 2), 0, 1) * span; me.attributes.new('lidrim', 'FLOAT', 'POINT').data.foreach_set('value', rim.astype(np.float32))
    m = bpy.data.materials.new('skin'); m.use_nodes = True; t = m.node_tree; L = t.links; t.nodes.clear()
    def n(kind, **q):
        x = t.nodes.new(kind)
        for z, v in q.items(): setattr(x, z, v)
        return x
    at = lambda q: n('ShaderNodeAttribute', attribute_name=q)
    def mix(fac, a, c, **q):
        x = n('ShaderNodeMix', data_type='RGBA', **q)
        for s, v in ((0, fac), (6, a), (7, c)):
            if isinstance(v, bpy.types.NodeSocket): L.new(v, x.inputs[s])
            else: x.inputs[s].default_value = v
        return x.outputs[2]
    def mul(a, c): x = n('ShaderNodeMath', operation='MULTIPLY'); L.new(a, x.inputs[0]); L.new(c, x.inputs[1]); return x.outputs[0]
    geo = n('ShaderNodeTexCoord'); T = TONE[sex]; nz = n('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 26; nz.inputs['Detail'].default_value = 5; L.new(geo.outputs['Object'], nz.inputs['Vector']); mr = n('ShaderNodeMapRange'); L.new(nz.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = .32; mr.inputs[2].default_value = .72
    c = mix(mr.outputs[0], (*T, 1), (T[0] * .97, T[1] * .86, T[2] * .82, 1))
    arm = ss(.24, .40, np.abs(f.V[:, 0])); me.attributes.new('arm', 'FLOAT', 'POINT').data.foreach_set('value', arm.astype(np.float32)); c = mix(at('arm').outputs['Fac'], c, mix(1., c, (1.72, 1.80, 2.02, 1), blend_type='MULTIPLY'))
    for v in 'pf':
        x = n('ShaderNodeTexImage', interpolation='Cubic'); x.image = ims[v]; x.extension = 'EXTEND'; L.new(at('uv' + v).outputs['Vector'], x.inputs[0]); c = mix(mul(at('w' + v).outputs['Fac'], x.outputs[1]), c, x.outputs[0])
    c = mix(at('lip').outputs['Fac'], c, mix(1., c, ((.76, .64, .62, 1) if sex == 'male' else (.74, .52, .54, 1)), blend_type='MULTIPLY'))
    c = mix(at('lidrim').outputs['Fac'], c, mix(1., c, ((.34, .26, .24, 1) if sex == 'male' else (.26, .18, .17, 1)), blend_type='MULTIPLY'))
    c = mix(at('hairline').outputs['Fac'], c, (.022, .017, .015, 1)); p = n('ShaderNodeBsdfPrincipled'); L.new(c, p.inputs['Base Color'])
    p.inputs['Subsurface Weight'].default_value = .22; p.inputs['Subsurface Radius'].default_value = (1, .42, .24); p.inputs['Subsurface Scale'].default_value = .004; rg = n('ShaderNodeMapRange'); L.new(at('lip').outputs['Fac'], rg.inputs[0]); rg.inputs[3].default_value = .50; rg.inputs[4].default_value = .36; L.new(rg.outputs[0], p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .18
    vo = n('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 1100; L.new(geo.outputs['Object'], vo.inputs['Vector']); fi = n('ShaderNodeTexNoise'); fi.inputs['Scale'].default_value = 380; fi.inputs['Detail'].default_value = 4; L.new(geo.outputs['Object'], fi.inputs['Vector']); ad = n('ShaderNodeMath', operation='ADD'); L.new(vo.outputs['Distance'], ad.inputs[0]); L.new(fi.outputs[0], ad.inputs[1])
    bu = n('ShaderNodeBump'); bu.inputs['Strength'].default_value = .22 if sex == 'male' else .13; bu.inputs['Distance'].default_value = .0004; L.new(ad.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], p.inputs['Normal']); L.new(p.outputs[0], n('ShaderNodeOutputMaterial').inputs[0]); me.materials.clear(); me.materials.append(m)
