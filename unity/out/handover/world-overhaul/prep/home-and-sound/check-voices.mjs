// Measures the code-made land voices and checks the table of lands, without Unity and without hearing anything.
//   node check-voices.mjs <folder with LandVoice.cs and LandSound.cs> <folder of the land plans (Assets/World/Regions)>
// The sums are read out of LandVoice.cs itself and run here (plain arithmetic, the same in both). It proves a voice is
// finite, loud enough, still at its ends and free of a seam. It cannot prove that it sounds good: only an ear can.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [from, plans] = process.argv.slice(2);
let bad = 0;
const say = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'BAD '} ${what}`); };

let s = readFileSync(join(from, 'LandVoice.cs'), 'utf8').replace(/\r/g, '');
s = s.slice(s.indexOf('double seed'), s.lastIndexOf('}', s.lastIndexOf('}') - 1)).replace(/\/\/\/.*$/gm, '');
s = s
  .replace('double seed = 1;', 'seed = 1;')
  .replace(/(?:public )?double(?:\[\])? (\w+)\(([^)]*)\)\s*\{/g, (_, n, p) => `${n}(${p.replace(/(?:double\[\]|double|string|bool|int) /g, '')}) {`)
  .replace(/new double\[((?:[^[\]]|\[[^\]]*\])*)\]/g, 'new Float64Array($1)')
  .replace(/\(int\)Math\.Floor/g, 'Math.floor')
  .replace(/\b(?:double\[\]|double|int) (?=\w+ ?[=;,])/g, 'let ')
  .replace(/Math\.([A-Z])(\w*)/g, (_, a, b) => (a + b === 'PI' ? 'Math.PI' : `Math.${a.toLowerCase()}${b}`))
  .replace(/\.Length/g, '.length').replace(/\.EndsWith/g, '.endsWith').replace(/\bRate\b/g, '22050')
  .replace(/(?<![.\w])(Noise|Level|Round|Frog|Drip|Hammer|Creak|Struck|Crack|Vent|Knock|Hush|Call|Insects|Surf|Far)\((?![^)]*\) \{\n?)/g, 'this.$1(')
  .replace(/(?<![.\w])seed(?= ?=|\s\*|\s\/)/g, (m, at, all) => (all.slice(0, at).trim() === '' ? 'seed' : 'this.seed'));
// Methods written on one line: their own names must not be called on `this`.
s = s.replace(/^(\s*)this\.(\w+)\(([^;]*?)\) \{/gm, '$1$2($3) {');
const LandVoice = new Function(`return class { ${s} }`)();

const voices = [...readFileSync(join(from, 'LandVoice.cs'), 'utf8').matchAll(/case "([\w-]+)"/g)].map((m) => m[1]).concat('surf-loop');
for (const v of voices) {
  const t0 = performance.now();
  const d = new LandVoice().Make(v);
  const ms = performance.now() - t0;
  const loop = v.endsWith('-loop');
  let top = 0, sum = 0, mean = 0, step = 0, cross = 0;
  for (let i = 0; i < d.length; i++) { top = Math.max(top, Math.abs(d[i])); sum += d[i] * d[i]; mean += d[i]; if (i) { step = Math.max(step, Math.abs(d[i] - d[i - 1])); if (d[i] > 0 !== d[i - 1] > 0) cross++; } }
  mean /= d.length;
  const rms = Math.sqrt(sum / d.length), sec = d.length / 22050;
  const ends = loop ? Math.abs(d[0] - d[d.length - 1]) <= step : Math.abs(d[0]) < 0.001 && Math.abs(d[d.length - 1]) < 0.001;
  say(Number.isFinite(sum) && top > 0.85 && top <= 0.9001 && rms > 0.015 && Math.abs(mean) < 0.03 && ends,
    `${v.padEnd(13)} ${sec.toFixed(1)} s, loudest ${top.toFixed(2)}, power ${rms.toFixed(3)}, offset ${mean.toFixed(4)}, about ${(cross / 2 / sec).toFixed(0)} Hz, ${loop ? 'seam' : 'ends'} ${ends ? 'clean' : 'NOT clean'}, made in ${ms.toFixed(0)} ms`);
}

const table = readFileSync(join(from, 'LandSound.cs'), 'utf8');
const rows = [...table.matchAll(/^\s*\{ "(\w+)", A\((.*)\) \},$/gm)].map((m) => ({ id: m[1], head: m[2].split(',').slice(0, 7).map((x) => x.trim()), calls: [...m[2].matchAll(/C\("(\w+)", Where\.(\w+), (.*?)\)/g)].map((c) => ({ voice: c[1], where: c[2], n: c[3].split(',').map((x) => parseFloat(x)) })) }));
const ids = readdirSync(plans).filter((f) => f.endsWith('.json') && f !== 'foothills.json').map((f) => f.slice(0, -5));
say(ids.length === 16 && ids.every((i) => rows.some((r) => r.id === i)) && rows.length === 16, `the table has all ${ids.length} lands, by their own ids`);
for (const r of rows) for (const c of r.calls) {
  const [a, b, least, most, loud, low, high] = c.n;
  if (!voices.includes(c.voice) || !(a >= 0 && b <= 24 && a !== b && least >= 4 && most > least && loud > 0 && loud <= 0.3 && low <= high && low >= 0.5 && high <= 1.7)) say(false, `${r.id}: ${c.voice} ${c.n}`);
}
say(rows.every((r) => r.calls.length > 0), 'every land has at least one call of its own');
const dry = [...table.match(/ Dry = [^{]*\{([^}]*)\}/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
say(dry.length > 0 && dry.every((d) => ids.includes(d)), `caves are dry in ${dry.join(', ')}`);
const same = rows.map((r) => r.head.join() + r.calls.map((c) => c.voice + c.n).join());
say(new Set(same).size === rows.length, 'no two lands are alike');
console.log(bad ? `${bad} BAD` : 'all good, and nobody has heard any of it');
process.exit(bad ? 1 : 0);
