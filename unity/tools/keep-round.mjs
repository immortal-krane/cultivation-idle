// One throwaway save closed and opened again by whole starts of the packaged game, and handed to the website and back:
//
//   node unity/tools/keep-round.mjs [--exe <AscendantDao.exe>] [--only web|lands|cave] [--lands kunlun,frostpeak] [--shots]
//
//   web    one find, one beast and one journey in the game; the same save opened, asked for the same again, played for two minutes and
//          written back by the website's own code; opened in the game again; and its next life. Three starts, about ten minutes.
//   lands  from land to land by the map, closed and opened again in each: seventeen starts for all sixteen, about twenty-five minutes.
//   cave   saved down in a mine, and opened again (LastLandsTour.Below.cs). Two starts, about five minutes.
//
// The saves are new folders under unity/out/keepround, made from shared/fixtures. No other cultivator is touched. The game's side is
// Scripts/Game/JourneyTour.Keep.cs, the website's scripts/keep-round-web.test.ts. Everything is in unity/out/keepround/result.txt.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };
const exe = resolve(arg('--exe') ?? join(repo, 'unity/Builds/World/AscendantDao.exe'));
const only = arg('--only');
const lands = arg('--lands');
const shots = process.argv.includes('--shots') ? ['-shots'] : [];
if (only && !['web', 'lands', 'cave'].includes(only)) throw new Error(`--only takes web, lands or cave, not ${only}`);
if (!existsSync(exe)) throw new Error(`no game at ${exe}`);
const out = join(repo, 'unity/out/keepround');
mkdirSync(out, { recursive: true });
const said = [];
const say = (line) => { said.push(line); console.log(line); writeFileSync(join(out, 'result.txt'), said.join('\n') + '\n'); };

/** A new folder with the shared test cultivator in it: home in the Foothills, at rest, nothing found, the terror there dead, stones for the ways. */
function make(what) {
  const dir = mkdtempSync(join(out, `${what}-`));
  const row = JSON.parse(readFileSync(join(repo, 'shared/fixtures/late-game-two-lives.json'), 'utf8'));
  const d = row.data;
  for (const k of ['csum', 'sum', 'steam']) delete d[k];
  Object.assign(d, { action: null, activityQueue: [], lastUpdate: Date.now(), spiritStones: 1e13 });
  Object.assign(d.map, { regionId: 'azureFoothills', travellingTo: null });
  d.walk = { ...d.walk, secrets: [] };
  d.wilds = { ...d.wilds, terrors: { ...d.wilds?.terrors, azureFoothills: { tracks: 99, slain: true } } };
  writeFileSync(join(dir, 'slot0.json'), JSON.stringify({ stamp: row.stamp, slot: 0, data: d }));
  writeFileSync(join(dir, 'throwaway'), '');
  return dir;
}

/** One start of the game, and what it wrote. A start that does not come to its end is a FAIL. */
function start(name, mode, dir, more, minutes = 15) {
  const told = join(out, `savecheck-${name}.txt`);
  const log = join(out, `${name}.log`);
  rmSync(told, { force: true });
  spawnSync(exe, ['-savecheck', mode, '-name', name, ...more, ...shots, '-account', dir, '-out', out, '-logFile', log, '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0'], { timeout: minutes * 60_000 });
  const text = existsSync(told) ? readFileSync(told, 'utf8').trim() : '';
  say(`-- ${name}`);
  say(text || 'FAIL it wrote nothing');
  if (mode === 'journey' && !/(^|\n)end$/.test(text)) say(`FAIL ${name}: it did not come to its end`);
  const threw = existsSync(log) ? (readFileSync(log, 'utf8').match(/Exception/g) ?? []).length : 0;
  if (threw) say(`FAIL ${name}: ${threw} exceptions in its log`);
  return text;
}

if (!only || only === 'web') {
  const dir = make('web');
  start('once', 'journey', dir, ['-once']);
  if (!existsSync(join(dir, 'once-told.json'))) say('FAIL the find, the hunt and the journey were not all made, so the website was not asked');
  else {
    const web = spawnSync(process.execPath, [join(repo, 'node_modules/vitest/vitest.mjs'), 'run', 'scripts/keep-round-web.test.ts', '--mode', 'keepround', '--maxWorkers=1'], { cwd: repo, encoding: 'utf8', env: { ...process.env, KEEP_ROUND: dir, NO_COLOR: '1' } });
    say('-- the website');
    say(`${web.status === 0 ? 'PASS' : 'FAIL'} the website's own code on that save${web.status === 0 ? '' : `:\n${(web.stdout + web.stderr).trim().split('\n').slice(0, 60).join('\n')}`}`);
    if (existsSync(join(dir, 'web-told.json'))) start('once-again', 'journey', dir, ['-once-again']);
    if (existsSync(join(dir, 'next-life.json'))) {
      const next = mkdtempSync(join(out, 'next-'));
      copyFileSync(join(dir, 'next-life.json'), join(next, 'slot0.json'));
      copyFileSync(join(dir, 'life-told.json'), join(next, 'life-told.json'));
      start('next-life', 'journey', next, ['-next-life']);
    }
  }
}

if (!only || only === 'lands') {
  const dir = make('lands');
  let done = false;
  for (let i = 1; i <= 18 && !done; i++) {
    const text = start(`land-${String(i).padStart(2, '0')}`, 'journey', dir, ['-keepround', ...(lands ? ['-lands', lands] : [])]);
    done = /^ROUND done/m.test(text);
    if (!/(^|\n)end$/.test(text)) break; // it would only fail the same way again
  }
  if (!done) say('FAIL the round through the lands did not come to its end');
}

if (!only || only === 'cave') {
  const dir = make('cave');
  for (const part of ['below', 'below-again']) start(part, 'lastlands', dir, ['-only', part]);
}

const lines = said.flatMap((x) => x.split('\n'));
const count = (word) => lines.filter((x) => x.startsWith(word)).length;
say('-- the waits');
for (const x of lines.filter((l) => l.startsWith('TIME '))) say(`  ${x}`);
say(`${count('PASS')} PASS, ${count('FAIL')} FAIL, ${count('LOOK')} LOOK`);
process.exitCode = count('FAIL') ? 1 : 0;
