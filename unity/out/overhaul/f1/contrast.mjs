// How far words on the screen stand off what lies behind them, measured on F1's pictures: node contrast.mjs   (WCAG: 4.5 for small words, 3 for large)
// Letters: the 3% of the box farthest from its middle colour; behind: that middle colour. Thin letters are softened by their own edges, so the real number is the same or higher.
import { createRequire } from 'node:module';
const sharp = createRequire('C:/Users/keife/Project/cultivation-idle/package.json')('sharp');
const at = [ // picture, what, box in parts of the whole: left, top, wide, high
  ['f-map-pics/map-open.png', 'map: land name', 345, 193, 120, 15], ['f-map-pics/map-open.png', 'map: village (Farming)', 402, 284, 62, 10], ['f-map-pics/map-open.png', 'map: village on hills (Mining)', 508, 189, 58, 10], ['f-map-pics/map-open.png', 'map: Willowmere', 222, 342, 50, 10],
  ['f-map-pics/map-open.png', 'map: help line', 16, 423, 404, 9], ['f-map-pics/map-open.png', 'map: filter button', 56, 396, 38, 13], ['f-map-pics/map-world.png', 'world: Kunlun Highlands', 1072 - 800, 141, 102, 12], ['f-map-pics/map-world.png', 'world: Ghostlight Fens', 968 - 800, 366, 86, 12],
  ['f-map-pics/map-go.png', 'card: grey line', 1386 - 800, 940 - 900, 170, 8], ['f-map-pics/map-go.png', 'card: red title', 1386 - 800, 926 - 900, 72, 15], ['f-map-pics/map-go.png', 'card: button', 1420 - 800, 986 - 900, 142, 12], ['f-map-pics/map-go.png', 'card: plain line', 1386 - 800, 961 - 900, 98, 8],
  ['hunts-pics/hunts-fight.png', 'fight: beast name', 354, 492 - 450, 92, 13], ['hunts-pics/hunts-fight.png', 'fight: beast level', 302, 506 - 450, 194, 9], ['hunts-pics/hunts-fight.png', 'fight: vitality', 20, 812 - 450, 62, 9], ['hunts-pics/hunts-fight.png', 'fight: keys', 20, 842 - 450, 156, 8], ['hunts-pics/hunts-fight.png', 'foot line over grass', 8, 880 - 450, 204, 9],
  ['moves/moves-draws.png', 'foot line over sand', 808 - 800, 880 - 450, 128, 9], ['moves/moves-draws.png', 'realm line, top left', 816 - 800, 477 - 450, 114, 9],
];
const lin = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
for (const [f, what, x, y, w, h] of at) {
  const img = sharp(f), { width } = await img.metadata(), k = width / 800;
  const { data, info } = await img.extract({ left: Math.round(x * k), top: Math.round(y * k), width: Math.round(w * k), height: Math.round(h * k) }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = []; for (let i = 0; i < data.length; i += info.channels) px.push([data[i], data[i + 1], data[i + 2]]);
  const mid = [0, 1, 2].map(i => px.map(p => p[i]).sort((a, b) => a - b)[px.length >> 1]), far = p => Math.abs(lum(p) - lum(mid));
  const top = px.sort((a, b) => far(b) - far(a)).slice(0, Math.ceil(px.length * 0.03)), ink = [0, 1, 2].map(i => top.reduce((s, p) => s + p[i], 0) / top.length), a = lum(ink), b = lum(mid), c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  console.log(c.toFixed(1).padStart(5), c < 3 ? 'WEAK ' : c < 4.5 ? 'under' : 'good ', what, '  letters', ink.map(Math.round).join(','), ' behind', mid.join(','));
}
