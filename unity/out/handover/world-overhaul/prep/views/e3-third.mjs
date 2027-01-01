// Makes e3-third.txt: what two rounds of angles did not show, aimed anew after the built tiles were read (built-index.mjs).
// Several sides of each, since a tree may stand in the way. Run: node e3-third.mjs
import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../../../../..').replace(/\\/g, '/');
const { height } = await import('file:///' + root + '/.claude/worktrees/world-save/docs/world-plan/improve/tools/ground.mjs');
const g = (l, e, n) => { for (const w of ['ours', 'main']) { try { const y = height(w, l, e, n); if (Number.isFinite(y)) return y; } catch {} } return NaN; };
const out = []; let bad = 0;
/** land, name, thing [e, n], from compass, metres off, eye over its ground, looked at so high over the thing's foot; y = foot, w = water */
const S = (l, name, [e, n], from, far, up, aim, { y, w } = {}) => {
  const a = from * Math.PI / 180, x = e + far * Math.sin(a), z = n + far * Math.cos(a);
  const fl = Math.max(g(l, x, z), w ?? -99), foot = y ?? Math.max(g(l, e, n), w ?? -99); if (!Number.isFinite(fl + foot)) bad++;
  const pitch = Math.atan2(fl + up - foot - aim, far) * 180 / Math.PI;
  out.push(`${l}-e3c-${name} eye ${x.toFixed(1)} ${z.toFixed(1)} ${up} ${(from + 180) % 360} ${Math.round(pitch)} 0 hour=11 floor=${fl.toFixed(1)}`);
};
const R = t => out.push('# ' + t), H = t => out.push('# == ' + t);
H('mirageSands'); R('L2141: water with a belt of green in the sand (the two rounds before were aimed at the Second Oasis, which is another place)');
S('mirageSands', 'lake-north', [6518, -3700], 0, 260, 24, 0); S('mirageSands', 'lake-west', [6400, -3680], 270, 300, 24, 0); S('mirageSands', 'lake-air', [6500, -3680], 20, 420, 130, 0); S('mirageSands', 'lake-from-dunes', [6500, -3680], 330, 520, 12, 0);
H('southernWilds'); R('L2814: a fallen giant: a great trunk lying by the way (the rounds before were aimed at the two over the streams)');
S('southernWilds', 'fallen-a', [8014.8, -5227.7], 185, 12, 2.4, 0.6); S('southernWilds', 'fallen-a2', [8014.8, -5227.7], 5, 12, 2.4, 0.6); S('southernWilds', 'fallen-b', [9887.4, -5021], 60, 12, 2.4, 0.6); S('southernWilds', 'fallen-b2', [9887.4, -5021], 240, 12, 2.4, 0.6); S('southernWilds', 'fallen-c', [9115.5, -5598.4], 160, 12, 2.4, 0.6); S('southernWilds', 'fallen-over', [8584, -5007], 0, 16, 12, 0);
R('L2818: a waterfall, seen from before its foot (the spray in the built tiles marks the foot; one of the angles before stood in it)');
S('southernWilds', 'fall-elder-w', [9470, -4768], 270, 36, 4, 5); S('southernWilds', 'fall-elder-nw', [9470, -4768], 310, 36, 6, 5); S('southernWilds', 'fall-gorge-e', [8842, -5005], 90, 36, 4, 5); S('southernWilds', 'fall-gorge-se', [8842, -5005], 130, 36, 6, 5); S('southernWilds', 'fall-reeds-s', [8174, -5467], 180, 36, 4, 5); S('southernWilds', 'fall-reeds-n', [8174, -5467], 0, 36, 6, 2);
R('L2812: a hollow trunk one can see into: the giants\' hollow, open and shut');
S('southernWilds', 'hollow-find-a', [9567.3, -5213.7], 100, 16, 2.4, 2); S('southernWilds', 'hollow-find-b', [9567.3, -5213.7], 280, 16, 2.4, 2);
writeFileSync(join(here, 'e3-third.txt'), ['# E3-THIRD: made by e3-third.mjs, do not edit. -savecheck views -views <this file>. About 8 seconds a view; good on World-e5 and later.', '# Above each view: its rows, and what must be plain to see. "Yes" if one of the angles shows it plainly.', ...out].join('\n') + '\n');
console.log(out.filter(x => !x.startsWith('#')).length, 'views,', bad, 'without ground');
