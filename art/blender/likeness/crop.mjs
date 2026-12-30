// node crop.mjs <in> <x,y,w,h> <width> <out>
import sharp from 'sharp'; const [,, i, r, w, o] = process.argv, [x, y, a, b] = r.split(',').map(Number); await sharp(i).extract({ left: x, top: y, width: a, height: b }).resize(+w, null, { kernel: 'nearest' }).jpeg({ quality: 90 }).toFile(o)
