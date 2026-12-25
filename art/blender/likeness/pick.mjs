// node pick.mjs <sheet.png> name:x,y,w,h ...   linear average colour of small patches
import sharp from 'sharp'
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }
for (const a of process.argv.slice(3)) { const [n, r] = a.split(':'), [x, y, w, h] = r.split(',').map(Number), { data } = await sharp(process.argv[2]).removeAlpha().extract({ left: x, top: y, width: w, height: h }).raw().toBuffer({ resolveWithObject: true }), m = [0, 0, 0]; for (let i = 0; i < data.length; i++) m[i % 3] += lin(data[i]) * 3 / data.length; console.log(n, m.map(v => v.toFixed(4)).join(' ')) }
