// node unity/tools/gameplay-report.mjs unity/out/ride-test
// Review the Foothills player's -gameplay-check output, including the
// equipped live camera, streamed ground and gamepad-triggered actions.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
const read = file => readFileSync(join(dir, file), 'utf8').trim();
assert.equal(read('result.txt'), '0 failures');
const frames = read('play.csv').split(/\r?\n/).slice(1).map(line => line.split(','));
const clips = {
  idle: 'Idle', walk: 'Walk', run: 'Run', stop: 'Idle', draw: 'SwordDraw',
  strike: 'SwordCut1', recover: 'Idle', sheathe: 'SwordSheathe',
  mount: 'Idle', mountedIdle: 'Idle', trot: 'Idle', gallop: 'Idle', halt: 'Idle',
  mountedDraw: 'SwordDraw', mountedStrike: 'SwordCut1', mountedSheathe: 'SwordSheathe',
  dismount: 'Idle', resume: 'Walk',
};
const cards = [];
for (const actor of ['male', 'female']) {
  let mounted = false, drawn = false;
  for (const [action, expected] of Object.entries(clips)) {
    const rows = frames.filter(r => r[0] === actor && r[1] === action);
    const name = actor + ' ' + action;
    assert(rows.some(r => r[3] === expected), name + ' missing ' + expected);
    if (action === 'mount' || action === 'dismount') mounted = action === 'mount';
    if (/draw$/i.test(action)) drawn = true;
    if (/sheathe$/i.test(action)) drawn = false;
    const end = rows.at(-1);
    assert.equal(end[4], drawn ? 'True' : 'False', name + ' carry state');
    assert.equal(end[5], mounted ? 'True' : 'False', name + ' mount state');
    for (const [i, r] of rows.entries()) {
      assert(+r[2] === i && r.slice(6).every(n => Number.isFinite(+n)), name + ' invalid frame');
      if (i !== 3 && i !== Math.floor(rows.length / 2) && i !== rows.length - 1) continue;
      const file = actor + '_' + action + '_' + String(i).padStart(2, '0') + '.png';
      const stats = await sharp(join(dir, file)).stats();
      assert(stats.channels.some(c => c.stdev > 3), 'Blank ' + file);
      const label = name + ' · frame ' + i + ' · ' + (mounted ? 'mounted' : 'on foot');
      cards.push(`<figure><a href="${file}"><img loading="lazy" width="960" height="600" src="${file}" alt="${label}"></a><figcaption>${label}</figcaption></figure>`);
    }
  }
}
const summary = frames.length + ' frames · ' + cards.length + ' captures';
writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Foothills gameplay</title>
<style>body{background:rgb(24 29 29);color:ivory;font:16px system-ui;margin:3vw}a{color:ivory}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(390px,100%),1fr));gap:24px}
figure{margin:0}img{width:100%;height:auto}</style><h1>Foothills gameplay</h1>
<p>${summary} · <a href="play.csv">Frame measurements</a></p><main>${cards.join('')}</main></html>`);
console.log(summary);
