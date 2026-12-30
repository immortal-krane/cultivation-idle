// node pairzoom.mjs out.jpg k x y w h : drawing left, model right, same place on the sheet, for both players (x y w h in sheet px)
import sharp from 'sharp'
const S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/' + (process.env.STAGE || 'mid'), P = '../../../ModelReferences/PlayerConcepts/Stages', N = ['front', 'front34', 'right', 'back', 'rear34', 'left']
const [,, out, k, ...L] = process.argv; const C = []; let X = 0, H = 0
for (const l of L) { const [s, v, x, y, w, h, pre = 'dr'] = l.split(','), i = N.indexOf(v), K = +k, W = Math.round(w * K), Hh = Math.round(h * K)
  C.push({ input: await sharp(`${P}/${s}-${{ mid: '03-mid', high: '04-high' }[process.env.STAGE || 'mid']}.png`).extract({ left: (i % 3) * 512 + +x, top: (i / 3 | 0) * 512 + +y, width: +w, height: +h }).resize(W, Hh, { kernel: 'cubic' }).toBuffer(), left: X, top: 0 }); X += W + 3
  const m = sharp(`${S}/${pre}_${s}_${v}.png`), q = (await m.metadata()).width / 512; C.push({ input: await m.extract({ left: Math.round(x * q), top: Math.round(y * q), width: Math.round(w * q), height: Math.round(h * q) }).resize(W, Hh, { kernel: 'cubic' }).removeAlpha().toBuffer(), left: X, top: 0 }); X += W + 12; H = Math.max(H, Hh) }
await sharp({ create: { width: X, height: H, channels: 3, background: '#000' } }).composite(C).jpeg({ quality: 90 }).toFile(out)
