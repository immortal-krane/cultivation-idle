// node unity/tools/character-report.mjs unity/out/character-check
// Compare a completed Windows run to the imports themselves, so omissions,
// duplicate clip names and stale frames cannot disappear in a summary.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const directory = process.argv[2];
if (!directory) throw new Error('Pass the folder from -character-check -out');
const models = fileURLToPath(new URL('../AscendantDaoSteam/Assets/Models/', import.meta.url));
const expected = new Set();
for (const file of readdirSync(models, { recursive: true })) {
  if (!file.endsWith('.gltf')) continue;
  const gltf = JSON.parse(readFileSync(join(models, file), 'utf8'));
  for (const clip of gltf.animations ?? []) {
    const id = file.slice(0, -5).replaceAll(/[\\/]/g, '-') + '_' + clip.name;
    assert(!expected.has(id), 'Duplicate import ' + id);
    expected.add(id);
  }
}

if (process.argv.includes('--transitions')) {
  const pairs = new Set(), pictures = [];
  let returns = 0, transfers = 0;
  for (const id of expected) {
    const model = id.slice(0, id.indexOf('_')), from = id.slice(model.length + 1);
    const player = model.startsWith('player-');
    for (const gear of player ? ['belt', 'drawn'] : ['none']) {
      for (const target of expected) {
        if (target.startsWith(model + '_')) pairs.add([model, gear, from, target.slice(model.length + 1)].join(','));
      }
      if (!player) continue;
      returns += 4;
      if (from === 'SwordDraw') transfers += 4 * 4;
      const name = [model, gear, from].join('_');
      assert(/^[\w-]+$/.test(name));
      const stats = await sharp(join(directory, name + '.png')).stats();
      assert(stats.channels.some(c => c.stdev > 2), 'Blank capture ' + name);
      pictures.push(name);
    }
  }
  const total = pairs.size;
  for (const row of readFileSync(join(directory, 'transitions.csv'), 'utf8').trim().split(/\r?\n/).slice(1)) {
    const [model, gear, from, to, mid, end] = row.split(',');
    assert(pairs.delete([model, gear, from, to].join(',')), 'Unexpected blend ' + row);
    assert.equal(+mid, from === to ? 1 : .5);
    assert.equal(+end, 1);
  }
  assert.equal(pairs.size, 0, 'Missing transitions ' + [...pairs].slice(0, 5));
  const status = readFileSync(join(directory, 'result.txt'), 'utf8').trim();
  assert.equal(status, total + ' blends, ' + returns + ' returns, ' + transfers + ' transfers, 0 failures');
  const page = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Ascendant Dao · Equipment</title>
<style>body{margin:3vw;background:rgb(24 29 29);color:ivory;font:16px system-ui}a{color:ivory}
main{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr))}
figure{margin:0}img{width:100%;height:auto}p{max-width:76ch;line-height:1.5}</style>
<h1>Equipment and transitions</h1><p>${status}</p>
<p><a href="transitions.csv">All ordered pairs and mixer weights</a> · <a href="player.log">Player log</a></p>
<p>Each pair was sampled at six points in a blend. The images show each player clip at 60% with each equipment state held fixed, including combinations outside normal play. Live handoffs were tested separately.</p>
<main>${pictures.map(n => '<figure><a href="' + n + '.png"><img loading="lazy" width="320" height="384" src="' + n + '.png" alt="' + n + '"></a><figcaption>' + n.replaceAll('_', ' · ') + '</figcaption></figure>').join('')}</main></html>`;
  writeFileSync(join(directory, 'index.html'), page);
  console.log(status, pictures.length + ' captures');
  process.exit(0);
}

const summary = readFileSync(join(directory, 'result.txt'), 'utf8').trim();
assert.match(summary, /, 0 failures$/);
const frames = new Map(), rows = [], actors = new Set();
let samples = 0;
for (const line of readFileSync(join(directory, 'clips.csv'), 'utf8').trim().split(/\r?\n/).slice(1)) {
  const [model, clip, ...values] = line.split(',');
  const [seconds, count, lower, upper, motion, phase] = values.map(Number);
  const id = model + '_' + clip;
  assert(expected.delete(id), 'Unexpected or repeated clip ' + id);
  assert(/^[\w-]+$/.test(id), 'Invalid frame name ' + id);
  assert(values.length === 6 && values.map(Number).every(Number.isFinite), 'Invalid metrics ' + id);
  assert(seconds > 0 && count >= seconds * 30 && motion > 0 && phase >= 0 && phase <= 1, 'Invalid samples ' + id);
  const file = id + '.png';
  const bytes = readFileSync(join(directory, file));
  const digest = createHash('sha256').update(bytes).digest('hex');
  assert(!frames.has(digest) || frames.get(digest) === model, 'Frame reused by another model ' + id);
  frames.set(digest, model);
  const stats = await sharp(bytes).stats();
  assert(stats.channels.some(c => c.stdev > 2), 'Blank capture ' + id);
  samples += count;
  actors.add(model);
  rows.push({ model, clip, seconds, count, lower, upper, phase, file });
}
assert.equal(expected.size, 0, 'Missing ' + [...expected].join(', '));
assert.equal(summary, actors.size + ' models, ' + rows.length + ' clips, 0 failures');
const title = 'Ascendant Dao · Character review';
const page = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>
body{background:rgb(24 29 29);color:ivory;margin:3vw;font:16px system-ui}h1{font:normal 34px Georgia}
p{max-width:76ch;line-height:1.5}nav{background:rgb(24 29 29);padding:12px 0;position:sticky;top:0;display:flex;gap:12px;flex-wrap:wrap;align-items:center}
select,input{font:inherit;background:ivory;color:black;padding:7px;max-width:48vw}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(225px,100%),1fr));gap:24px 14px}
figure{margin:0}img{display:block;width:100%;height:auto}figcaption{line-height:1.5;margin-top:5px}small{color:rgb(193 211 205)}
</style><h1>${title}</h1>
<p>Windows standalone · ${actors.size} imports · ${rows.length} clips · ${samples.toLocaleString('en-US')} samples</p>
<p>Each image shows the frame where a mesh edge lengthened most. The two percentages show the largest increases below and above the waist, relative to model height. Use them to find poses worth inspecting. They do not measure how much of the outfit stretches.</p>
<nav><select aria-label="Character" id="model"><option value="">All characters</option>${[...actors].map(a => '<option>' + a + '</option>').join('')}</select>
<input type="search" id="query" aria-label="Find animation" placeholder="Find animation">
<select aria-label="Order" id="order"><option value="">By character</option><option value="lower">Lower body first</option><option value="upper">Upper body first</option></select><output id="total"></output></nav>
<main></main><script>
const data = ${JSON.stringify(rows)};
const model = document.querySelector('#model'), query = document.querySelector('#query'), order = document.querySelector('#order');
function show() {
 const hits = data.filter(r => (!model.value || r.model === model.value) && r.clip.toLowerCase().includes(query.value.toLowerCase()));
 if(order.value) hits.sort((a,b) => b[order.value]-a[order.value]);
 document.querySelector('#total').textContent = hits.length + ' clips';
 document.querySelector('main').innerHTML = hits.map(r => '<figure><a href="'+r.file+'"><img loading="lazy" width="320" height="384" src="'+r.file+'" alt="'+r.model+' '+r.clip+'"></a><figcaption>'+r.model+' · <b>'+r.clip+'</b><br><small>'+r.seconds.toFixed(2)+' s · '+r.count+' samples<br>Lower '+r.lower.toFixed(1)+'% · Upper '+r.upper.toFixed(1)+'%</small></figcaption></figure>').join('');
}
document.querySelector('nav').oninput = show;
show();
</script></html>`;
writeFileSync(join(directory, 'index.html'), page);
console.log(summary + ', ' + samples + ' samples checked');
