// The Steam engine script, run in a bare JavaScript context with nothing of a page in it: the nearest
// thing to Unity's embedded V8 that needs no Unity. Prints what the packaged game must print too
// (Scripts/Game/EngineCheck.cs; unity/tools/save-check.py compares the two).
//
//   node unity/tools/engine-check.mjs
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const t0 = performance.now();
const ctx = createContext({});
runInContext(`${read('unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js')}\n;globalThis.AscendantEngine = AscendantEngine;`, ctx);
const e = ctx.AscendantEngine;
console.error(`loaded in ${Math.round(performance.now() - t0)} ms`);
console.log(`save version ${e.saveVersion()}`);
console.log(e.selfCheck(read('shared/vectors/engine.json')));
for (const name of ['late-game-two-lives', 'older-save-158']) {
  const data = JSON.parse(read(`shared/fixtures/${name}.json`)).data;
  const t1 = performance.now();
  console.log(`${name}, version ${data.version}, 3 h away: ${e.replay(JSON.stringify(data), 3)}`);
  console.error(`in ${Math.round(performance.now() - t1)} ms`);
}
const said = e.takeSaid();
if (said) console.log(`FAIL the engine complained: ${said}`);
