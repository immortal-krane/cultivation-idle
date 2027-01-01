// Makes e6-stands-main.txt and e6-stands-second.txt: one or two pictures of each thing that has stood in its land since World-e4 (steam-lore,
// patches/land2-README.md and the lands' reports) and that nobody has judged for its row. Run: node e6-stands.mjs
import { writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url), n = x => +x.toFixed(1);
// before a thing: `far` metres out from its front (compass `face`), `off` degrees round it, looking back at it
const at = (e, no, face, far, up = 2.4, pitch = 4, off = 0, more = '') => { const a = (face + off) * Math.PI / 180; return `eye ${n(e + far * Math.sin(a))} ${n(no + far * Math.cos(a))} ${up} ${(face + off + 180) % 360} ${pitch} 0 hour=11${more}`; };
const eye = (e, no, up, yaw, pitch, more = '') => `eye ${e} ${no} ${up} ${yaw} ${pitch} 0 hour=11${more}`;
const MAIN = [
  ['L1786', 'a merchants\' guild: one large house with board, scales and banners', 'redDust', { 'guild-near': at(2424, -1275, 330, 16), 'guild-far': at(2424, -1275, 330, 38, 5, 6, 20) }],
  ['L2926', 'a white crane laid in stones, plain from the air, not from the ground', 'redDust', { 'crane-air': eye(2849, -110, 150, 0, 52), 'crane-high': eye(2849, -190, 260, 0, 54), 'crane-ground': eye(2849, -75, 2, 0, 2) }],
  ['L5375', 'the bridge\'s end rests on rubble or bank, no wedge in the air', 'redDust', { 'bridge-end-a': eye(3790, -345, 3, 160, 6), 'bridge-end-b': eye(3830, -395, 3, 300, 6) }],
  ['L1327', 'loose stone at the foot of steep ground', 'redDust', { 'scree': eye(3819, -330, 2.4, 160, 14) }],
  ['L1856', 'the outer fields: dark cracked or burnt ground, not a plain field with spikes, no chessboard', 'emberWastes', { 'outer-a': eye(6300, -1300, 2.4, 90, 6), 'outer-b': eye(6300, -1300, 2.4, 270, 6), 'outer-air': eye(6300, -1300, 60, 45, 30) }],
  ['L1891', 'open sheds with herbs drying', 'emberWastes', { 'dry-shed': at(6456, -1630, 225, 11), 'dry-yard': at(6440, -1600, 180, 30, 4, 7) }],
  ['L1858', 'black glassy ground at the feet of the glass, so that it grows out of the land', 'emberWastes', { 'glass-field-foot': eye(5450, -1925, 2, 345, 10), 'glass-crater-foot': eye(7345, -665, 2, 20, 10) }],
  ['L3372', 'a study with a wall of books that is a door, and the room behind it', 'kunlun', { 'book-front': at(7449, 1626, 250, 14), 'book-side': at(7449, 1626, 250, 12, 2.4, 4, 60) }],
  ['L4327', 'a broken formation with what is left of those who stood in it', 'kunlun', { 'broken-circle': at(6312, 1425, 180, 11, 3, 14), 'broken-circle-near': at(6312, 1425, 180, 6, 2, 16, 40) }],
  ['L4327', 'a meal left standing', 'soulValley', { 'meal-left': at(-2391, 1533, 300, 5, 1.9, 18), 'meal-left-far': at(-2391, 1533, 300, 14) }],
  ['L1244', 'the sect\'s practice floor: a puppet, a formation and living fire', 'venomJungle', { 'tamers-floor': at(4628, -5177, 170, 12, 3, 12), 'tamers-floor-side': at(4628, -5177, 170, 12, 3, 12, 60) }],
  ['L1334', 'dark bare ground under close trees, not lawn', 'venomJungle', { 'wood-floor-a': eye(4900, -5300, 2.4, 0, 12), 'wood-floor-b': eye(4900, -5300, 2.4, 180, 12) }],
  ['L1323', 'patches of bare earth on slopes and by a village', 'azureFoothills', { 'soil-a': eye(-529, -270, 6, 0, 14), 'soil-b': eye(532, 480, 8, 30, 14) }],
  ['L1506', 'an apothecaries\' lane: trays of herbs and jars before the shops', 'azureFoothills', { 'herb-lane-a': eye(48, 60, 2.2, 0, 8), 'herb-lane-b': eye(82, 57, 2.2, 275, 6) }],
  ['L5443', 'rice steps that read as steps from their foot', 'azureFoothills', { 'rice-foot-a': eye(-106, -590, 2.2, 0, 0), 'rice-foot-b': eye(-160, -537, 2.2, 90, 0) }],
  ['L2215', 'a shipyard: an open shed with wood by a slip, a hull or boat at work', 'leviathanCoast', { 'slip-shed': at(10653, 1414, 180, 16), 'slip-shed-far': at(10653, 1414, 180, 40, 6, 8, -30) }],
  ['L2202', 'goods on the quay by day, a fire on the harbour towers by night', 'leviathanCoast', { 'quay-goods': eye(10620, 1400, 4, 90, 8), 'quay-night': eye(10620, 1400, 4, 90, 0).replace('hour=11', 'hour=22') }],
];
const SECOND = [
  ['L4186', 'a village on a cliff: six houses on three shelves, no gap between its rock and the hill', 'cloudpiercer', { 'hamlet-foot': eye(9015, 3015, 2.4, 150, -8), 'hamlet-far': at(9031, 2987, 330, 70, 10, 0), 'hamlet-side': at(9031, 2987, 330, 50, 8, 2, 50) }],
  ['L2754', 'a mouth under the Well Into the Sky, with light on the pool inside', 'cloudpiercer', { 'grotto-mouth': eye(8885, 3180, 2, 90, 2), 'grotto-in': eye(8899, 3180, 2, 90, 6) }],
  ['L1594 L1655 F058', 'a ferry half under water, known for a ferry at once, nothing floating', 'willowmere', { 'ferry-bank': eye(-2449, -1040, 2.4, 180, 8), 'ferry-left': eye(-2464, -1046, 3, 140, 8), 'ferry-right': eye(-2434, -1046, 3, 220, 8) }],
  ['L5443', 'rice steps that read as steps from their foot', 'willowmere', { 'rice-foot-a': eye(-1906, -350, 2.2, 0, 0), 'rice-foot-b': eye(-1960, -299, 2.2, 90, 0) }],
  ['L5443', 'rice steps that read as steps from their foot', 'blackwindMarsh', { 'rice-foot': eye(-917.5, -2830, 2.2, 25, 0) }],
  ['L4327', 'a sword left beside a grave', 'blackwindMarsh', { 'sword-grave': at(-321, -4689, 180, 5, 1.9, 16) }],
  ['L2542', 'by day too a pool one stops at: lamps afloat in rings, lily pads, the pale tree', 'ghostlightFens', { 'pool-day': eye(-3108, -5478, 3, 0, 8), 'pool-air': eye(-3108, -5490, 14, 0, 22), 'pool-dusk': eye(-3108, -5478, 3, 0, 8).replace('hour=11', 'hour=19') }],
  ['L2800', 'an old wood of broad trees; it is not the Venom Jungle', 'southernWilds', { 'wood-a': eye(8300, -6200, 2.4, 0, 4), 'wood-b': eye(8300, -6200, 2.4, 180, 4), 'wood-air': eye(8300, -6200, 50, 45, 18) }],
  ['L2813', 'a boulder grown over with moss', 'southernWilds', { 'boulder-c': at(9236, -4955, 247, 9, 2, 4), 'boulder-a': at(8038, -5909, 251, 9, 2, 4) }],
  ['L2112', 'single stones in the colour of the sand, few, not a scatter of dark spots', 'mirageSands', { 'stones-a': eye(6300, -3000, 3, 90, 5), 'stones-b': eye(6300, -3000, 40, 0, 24) }],
  ['F138.5', 'a caravan yard: walls, arch, loads', 'mirageSands', { 'yard': at(6200, -3451, 120, 28, 4, 5), 'yard-air': at(6200, -3451, 120, 40, 18, 22) }],
  ['L1974', 'posts with a rope on the outer side of the way, from post to post, not across it', 'frostpeak', { 'rope-bell-a': eye(4118, 2930, 2, 320, 6), 'rope-bell-b': eye(4085, 2888, 2, 80, 6), 'rope-bell-c': eye(4140, 2905, 2, 60, 6), 'rope-pass-a': eye(3167, 2638, 3, 60, 8), 'rope-pass-b': eye(3167, 2638, 3, 240, 8) }],
  ['L5488', 'an even slope, no pit (the lake, the storm and the boards of that row are other parts)', 'frostpeak', { 'slope-pit': eye(3903, 2935, 5, 0, 14) }],
  ['L1210 L1277 L1214.1', 'the whole bell in its hall, seen from the ground, no cliff in the way', 'frostpeak', { 'bell-level': eye(4172, 2945, 1.8, 304, 0), 'bell-far': eye(4185, 2946, 2.2, 292, 0) }],
  ['L1214.2', 'the path ends between the two lanterns and leads up to the bell', 'frostpeak', { 'bell-path': eye(4196, 2938, 3, 300, 8) }],
];
for (const [name, list] of [['main', MAIN], ['second', SECOND]]) {
  const out = [`# E6-STANDS, ${name} PC: made by e6-stands.mjs, do not edit. -savecheck views -views <this file>. About 8 seconds a view.`, '# Good on World-e4 and every later pack. Above each view: its rows, and what must be plain to see. Not seen plainly: the row stays open.'];
  let land = '', count = 0;
  for (const [rows, what, l, views] of list) { if (l !== land) out.push(`# == ${land = l}`); out.push(`# ${rows}: ${what}`); for (const [v, line] of Object.entries(views)) { out.push(`${l}-e6-${v} ${line}`); count++; } }
  writeFileSync(new URL(`e6-stands-${name}.txt`, here), out.join('\n') + '\n'); console.log(name, count, 'views,', new Set(list.flatMap(x => x[0].split(' '))).size, 'rows');
}
