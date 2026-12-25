"""python calib.py <sex>  after look_head.py: compares the bare head render with the owner's close-up, px for px, and keeps the soft part of the
difference as a correction of the skin colour (skin.py lays it over the projected colour). It only ever changes colour, never the shape."""
import sys, os, numpy as np
from lib import HERE
from skin import img, blur, CX
from refs import REF
from lib import ROOT
sex = sys.argv[-1]; S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad'; A = img(f'{ROOT}/ModelReferences/PlayerConcepts/Details/{sex}.png'); os.makedirs(f'{HERE}/calib', exist_ok=True)
for v in 'fp':
    R = img(f'{S}/h_{sex}_{v}.png'); H, W, _ = R.shape; ox, oy, w = (CX[sex] - 125, 90, 250) if v == 'f' else (780, 90, 300); h = 335; mid = CX[sex] if v == 'f' else (840 if sex == 'male' else 850); k = W / 400
    y, x = np.mgrid[0:h, 0:w]; X = ((x + ox + .5 - mid) * k + W / 2); Y = ((y + oy + .5 - 215) * k + H / 2); R = blur(R, .8); i = X.astype(int).clip(0, W - 1); j = Y.astype(int).clip(0, H - 1); B = R[j, i]; a = A[oy:oy + h, ox:ox + w]; L = np.array([.3, .6, .1]); la, lb = a @ L, B @ L
    skin = lambda q, l: (l > .07) & (q[..., 0] > q[..., 2] * 1.35); ok = skin(a, la) & skin(B, lb); ok = blur(ok.astype(float), 1.5) > .93; ok = (blur(ok.astype(float), 3.) > .90)[..., None] * 1.; n = blur(ok, 4.); big = blur(ok, 16.)
    r = lambda s, n: np.log(blur(a * ok, s) / n.clip(1e-4) + 1e-3) - np.log(blur(B * ok, s) / n.clip(1e-4) + 1e-3); near, far = r(4., n), r(16., big); t = np.clip((n - .25) / .4, 0, 1) * (np.clip((84 - np.abs(x + ox - mid)) / 20, 0, 1)[..., None] if v == 'f' else 0); far = far * np.clip(big / .15, 0, 1); d = far * (1 - t) + near * t; g = d.mean(-1, keepdims=True); d = g + (d - g).clip(-.10, .10); f = f'{HERE}/calib/{sex}_{v}.npy'; old = np.load(f) if os.path.exists(f) else 0; new = old + .8 * d; g = new.mean(-1, keepdims=True); new = g.clip(-.34, .30) + (new - g).clip(-.09, .09); new = new if v == 'f' else new.clip(-.12, .12); np.save(f, new.astype(np.float32)); e = np.abs(d)[ok[..., 0] > 0]; print('CALIB', sex, v, 'mean colour difference %.1f%%, worst tenth over %.1f%%' % (100 * e.mean(), 100 * np.quantile(e, .9)))
