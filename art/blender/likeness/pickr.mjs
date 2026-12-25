// node pickr.mjs <img> x,y,w,h ...  linear average of patches given as fractions of the picture
import sharp from 'sharp'
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }, m = await sharp(process.argv[2]).metadata()
for (const r of process.argv.slice(3)) { const [x, y, w, h] = r.split(',').map(Number), d = await sharp(process.argv[2]).removeAlpha().extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(w * m.width), height: Math.round(h * m.height) }).raw().toBuffer(), s = [0, 0, 0]; for (let i = 0; i < d.length; i++) s[i % 3] += lin(d[i]) * 3 / d.length; console.log(r, s.map(v => v.toFixed(4)).join(' ')) }
