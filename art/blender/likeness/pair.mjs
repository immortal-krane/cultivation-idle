// node pair.mjs <sheet.png> <sex> <out.jpg>  the close views (shots.py near) beside the same crop of the owner's sheet
import sharp from 'sharp'
const [sheet, sex, S, out] = process.argv.slice(2), high = sheet.includes('-high'), so = high ? (sex === 'male' ? 489.5 : 491) : sheet.includes('-mid') ? (sex === 'male' ? 489.3 : 491.5) : sheet.includes('early') ? 490.5 : sex === 'male' ? 495 : 492, mid = sheet.includes('-mid') || high, early = sheet.includes('early') || mid, EV = [['chest', 0, 135, 150], ['belt', 0, 235, 150], ['hem', 0, 335, 130], ['feet', 0, 445, 130], ['side', 1, 135, 150], ['slit', 1, 310, 150], ['foot', 1, 445, 130], ['back', 2, 135, 150], ['rear', 2, 330, 150]], ax = high ? (sex === 'male' ? [253.5, 1261.3, 255, 1001.5] : [255, 1265.4, 256, 1003]) : mid ? (sex === 'male' ? [262, 1280, 262, 1001] : [280.5, 1257, 281, 996]) : early ? (sex === 'male' ? [255.5, 1262.5, 255.5, 1002] : [256, 1266.5, 255.5, 1002]) : sex === 'male' ? [257, 1246, 256.5, 1003] : [255, 1246, 255, 1001]
const V = [['chest', 0, 135, 150], ['belt', 0, 235, 150], ['feet', 0, 440, 130], ['side', 1, 135, 150], ['hem', 2, 280, 150], ['foot', 1, 440, 130]], R = 480, L = []
const L_ = early ? EV : V, H_ = Math.ceil(L_.length / 3); for (const [i, [n, p, y, w]] of L_.entries()) {
  const cx = p === 2 ? ax[2] : p ? ax[1] : ax[0], cy = p === 2 ? y + ax[3] - so : y, top = Math.round(cy - w / 2), a = { left: Math.round(cx - w / 2), top: Math.max(0, top), width: w, height: w }
  const m = await sharp(sheet).metadata(); a.height = Math.min(w, m.height - a.top)
  L.push({ input: await sharp(sheet).extract(a).resize(R, Math.round(R * a.height / w), { kernel: 'cubic' }).toBuffer(), left: (i % 3) * R * 2, top: (i / 3 | 0) * R })
  L.push({ input: await sharp(`${S}/dn_${sex}_${n}.png`).resize(R, R).toBuffer(), left: (i % 3) * R * 2 + R, top: (i / 3 | 0) * R })
}
await sharp({ create: { width: R * 6, height: R * H_, channels: 3, background: '#9e918c' } }).composite(L).jpeg({ quality: 88 }).toFile(out)
