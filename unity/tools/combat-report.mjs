// node unity/tools/combat-report.mjs unity/out/combat-final
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
const read = file => readFileSync(join(dir, file), 'utf8').trim();
const rows = read('combat.csv').split(/\r?\n/).slice(1).map(line => line.split(','));
const bouts = new Set(rows.map(r => r[0]));
const sections = [];
let captures = 0, dealt = 0, received = 0;
for (const actor of ['male', 'female']) for (const mount of ['foot', 'mounted']) for (const result of ['win', 'loss']) {
  const id = [actor, mount, result].join('-');
  assert(bouts.delete(id), 'Missing ' + id);
  const frames = rows.filter(r => r[0] === id);
  const cards = [];
  let hero = 100, rival = 100, ending = null, missed = false, evaded = false;
  let lastHeroHit = -1, lastRivalHit = -1;
  for (const [i, [, frame, state, h, r, motion, other, riding, distance, shot, playerPhase, rivalPhase]] of frames.entries()) {
    const at = id + ' frame ' + i;
    assert.equal(+frame, i, at);
    assert(+distance > 0 && +distance < 16, at);
    const active = state === 'Fighting';
    if (active) assert.equal(riding === 'True', mount === 'mounted', at);
    if (i < 24) assert(motion !== 'SwordCut1' && +r === 100, 'Strike while sheathed ' + at);
    if (motion === 'SwordCut1' && +playerPhase >= .68 && +distance > 2.8) {
      assert.equal(+r, rival, 'Out-of-range hit ' + at);
      missed = true;
    }
    if (other === 'SwordCut1' && +rivalPhase >= .68 && +distance > 2.8) {
      assert.equal(+h, hero, 'Out-of-range rival hit ' + at);
      evaded = true;
    }
    if (ending !== null) {
      assert.equal(+h, hero, at);
      assert.equal(+r, rival, at);
    }
    if (['Victory', 'Defeat'].includes(state)) ending ??= i;
    if (+r !== rival) {
      assert(+distance <= 2.8 && motion === 'SwordCut1' && missed, at);
      assert(+playerPhase >= .68 && +playerPhase < .75, 'Player hit outside sweep ' + at);
      assert.equal(+r, Math.max(0, rival - 34), at);
      assert(frames.slice(lastHeroHit + 1, i).some(f => f[5] !== 'SwordCut1'), 'Repeated hit ' + at);
      lastHeroHit = i;
      dealt++;
    }
    if (+h !== hero) {
      assert(+distance <= 2.8 && other === 'SwordCut1', at);
      assert(+rivalPhase >= .68 && +rivalPhase < .75, 'Rival hit outside sweep ' + at);
      assert.equal(+h, Math.max(0, hero - 25), at);
      assert(frames.slice(lastRivalHit + 1, i).some(f => f[6] !== 'SwordCut1'), 'Repeated hit ' + at);
      lastRivalHit = i;
      received++;
    }
    if (shot) {
      assert.equal(shot, id + '-' + frame);
      const stats = await sharp(join(dir, shot + '.png')).stats();
      assert(stats.channels.some(c => c.stdev > 3), 'Blank camera ' + at);
      const label = 'Frame ' + frame + ' · You ' + h + ' HP · Rival ' + r + ' HP · ' + state;
      cards.push(`<figure><a href="${shot}.png"><img loading="lazy" width="960" height="600" src="${shot}.png" alt="${label}"></a><figcaption>${label}</figcaption></figure>`);
      captures++;
    }
    hero = +h;
    rival = +r;
  }
  assert(missed && lastRivalHit > 0 && ending !== null && frames.length - ending >= 40, id);
  if (result === 'win') assert(evaded, 'No evasion ' + id);
  assert.equal(frames.at(-1)[2], result === 'win' ? 'Victory' : 'Defeat', id);
  assert(result === 'win' ? hero > 0 && rival === 0 : hero === 0 && rival === 100, id);
  assert(frames.some(f => f[5] === 'Flinch'), 'Missing hit reaction ' + id);
  assert(frames.some(f => f[result === 'win' ? 6 : 5] === 'Kneel'), 'Missing defeat pose ' + id);
  sections.push(`<h2>${actor} · ${mount === 'foot' ? 'on foot' : mount} · ${result}</h2><section>${cards.join('')}</section>`);
}
assert.equal(bouts.size, 0);
assert.equal(read('result.txt'), '8 bouts, 0 failures');
const summary = `8 bouts · ${rows.length} frames · ${dealt} hits dealt · ${received} taken · ${captures} captures`;
writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Foothills sparring</title>
<style>body{background:rgb(24 29 29);color:ivory;font:16px system-ui;margin:3vw}a{color:ivory}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(390px,100%),1fr));gap:24px}
figure{margin:0}img{width:100%;height:auto}h2{text-transform:capitalize;margin-top:2em}</style>
<h1>Foothills sparring</h1><p>${summary} · <a href="combat.csv">Frame log</a></p>
<p>Local practice rules. Each round starts at 100 HP. A player hit deals 34 and a rival hit deals 25. No account progress changes.</p>${sections.join('')}</html>`);
console.log(summary);
