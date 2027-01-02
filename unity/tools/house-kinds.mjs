// node unity/tools/house-kinds.mjs          : does the Unity game know every kind of house of the engine, and tell it which house it is?
// node unity/tools/house-kinds.mjs --rooms  : for every kind too, in how many rooms of the kit each of its things finds its place
// node unity/tools/house-kinds.mjs --models : the models still to be made, and what stands in for each until then
//
// It reads the kinds, their things and their words from the engine itself (src/steam/rooms), the kit from art/models/steam/kit/kit.json, the wares
// from the kit's own sources and the rules from the client's Core (HouseKinds.cs, HouseTrades.cs), compiled with the compiler that comes with Unity.
// Unity stays shut. It ends with 1 when a thing has no row, a word is sent by nobody, a stand-in is not in the kit or a town is dealt badly.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url)), at = (p) => join(root, p), text = (p) => readFileSync(at(p), 'utf8');
const { runnerImport } = await import(pathToFileURL(at('node_modules/vite/dist/node/index.js')));
const load = async (p) => (await runnerImport(at(p), { root, configFile: false, logLevel: 'error' })).module;
const { ROOM_KINDS } = await load('src/steam/rooms/uses.ts'), { CALLED, ROOM_BY_ID, roomAt } = await load('src/steam/rooms/run.ts');
const lines = [], put = (...p) => lines.push(p.join('\t')), wrong = [];

for (const k of ROOM_KINDS) { put('kind', k.id, CALLED[k.id].join(' ')); for (const t of k.things) put('thing', k.id, t.id, (t.uses ?? []).join(' ')); }
for (const id of Object.keys(CALLED)) if (!ROOM_KINDS.some((k) => k.id === id)) wrong.push(`CALLED has the kind ${id}, which nobody has written`);

// With every kind let in, as after the owner's yes: the ids the client makes are read, whichever word it sends.
const inGame = ROOM_BY_ID.size; for (const k of ROOM_KINDS) ROOM_BY_ID.set(k.id, k);
for (const k of ROOM_KINDS) for (const word of [k.id, ...CALLED[k.id]]) for (const t of k.things) if ((!t.uses || t.uses.includes(word)) && !roomAt(`${t.lands?.[0] ?? 'azureFoothills'}/riverside/${word}/${t.id}@14.5#3071`)) wrong.push(`the engine does not read ${word}/${t.id}`);

// ---- The kit
// A set that is made and not yet joined into kit.json (art/blender/steamkit/build.py) counts too, and is named: the world builder reads kit.json alone.
const kit = JSON.parse(text('art/models/steam/kit/kit.json')).variants, joined = new Set(kit.map((v) => v.name)), seen = new Set();
for (const f of readdirSync(at('art/models/steam/kit/sets'))) for (const v of JSON.parse(text(`art/models/steam/kit/sets/${f}`)).variants ?? []) if (!joined.has(v.name)) kit.push({ ...v, set: f.replace('.json', '') });
for (const v of kit) {
  if (seen.has(v.name)) continue; seen.add(v.name); if (v.set) put('waits', v.name, v.set); put('model', v.name, v.kit, v.w, v.d, v.sockets?.roofTop || 1.6);
  if (v.kit !== 'room' && v.kit !== 'cavern') continue;
  put('room', v.name, v.kit, v.w, v.d, v.sockets.use ?? '');
  for (const b of v.sockets.boxes ?? []) put('box', -b.x1, b.z0, -b.y1, -b.x0, b.z1, -b.y0); // as the world builder turns them: (x, y, z) is (-x, z, -y)
  for (const s of v.sockets.spots ?? []) put('spot', s.act, s.look ?? '', -s.x, s.z, -s.y, ...(s.way ?? []).map((n) => -n));
  for (const t of v.sockets.things ?? []) { const p = t.stand ?? t.at; if (p?.length > 2) put('spot', 'use', t.id, -p[0], p[2], -p[1]); }
}
// Rooms the kit's scripts make for one use and kit.json has not got yet (the academy's kitchen and its pupils' room).
for (const m of text('art/blender/steamkit/watertown.py').matchAll(/'household': '(schoolKitchen|pupils)'/g)) put('use', m[1]);
// What lies on a shop's shelves and on a stall, from the scripts that make them.
for (const m of (text('art/blender/steamkit/rooms.py') + text('art/blender/steamkit/watertown.py')).matchAll(/^\s+\('(\w+)', 'shop'.*?(\[\{'trade'.*\])/gm)) put('shop', m[1], [...m[2].matchAll(/'trade': '(\w+)'/g)].map((x) => x[1]).join(' '));
for (const m of text('art/blender/landhomes/homes.py').matchAll(/^\s+'(Shop\w+)': \('shop'.*\[(.*?)\]\),/gm)) put('shop', `hmFrost${m[1]}`, m[2].replace(/[', ]+/g, ' ').trim());
for (const m of text('art/blender/steamkit/market.py').matchAll(/^\s+\('(stall[A-Z])'.*?wares='(\w+)'/gm)) put('stall', m[1], m[2]);

// ---- The new kinds the owner is asked about, and which of them the build may use
const asked = JSON.parse(text('shared/world/house-kinds.json')), towns = JSON.parse(text('shared/world/town-spots.json')), ids = new Set();
const townList = towns.places, plans = Object.fromEntries(readdirSync(at('unity/AscendantDaoSteam/Assets/World/Regions')).filter((f) => f.endsWith('.json')).map((f) => { const p = JSON.parse(text(`unity/AscendantDaoSteam/Assets/World/Regions/${f}`)); return [p.land, p]; }));
for (const p of asked.proposed) {
  put('asked', p.id, p.word);
  if (ids.has(p.id)) wrong.push(`${p.id} is there twice`); ids.add(p.id);
  const plan = plans[p.land]; if (!plan) { wrong.push(`${p.id}: no land ${p.land}`); continue; }
  if (p.town && !townList.some((t) => t.land === p.land && t.site === p.town)) wrong.push(`${p.id}: ${p.land} has no town ${p.town}`);
  if (p.place && ![...(plan.places ?? []), ...(plan.posts ?? [])].some((q) => q.id === p.place)) wrong.push(`${p.id}: ${p.land} has no place ${p.place}`);
  if (!p.town === !p.place) wrong.push(`${p.id}: a town or a place, one of them`);
  if (p.town && !p.of) wrong.push(`${p.id}: which house of the town (of)?`);
}
for (const id of asked.approved) if (!ids.has(id)) wrong.push(`approved, and nobody proposed it: ${id}`);

// The figures there are, and those of them a household can have (Household.cs)
for (const m of text('unity/AscendantDaoSteam/Assets/Editor/Cast.cs').matchAll(/\{ "(\w+)", 1\.\d+f \}/g)) put('figure', m[1]);
put('stay', ...[...text('unity/AscendantDaoSteam/Assets/Scripts/Game/Household.cs').match(/string\[\] Stay = \{(.*?)\}/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]));

// ---- The rules, with the compiler that comes with Unity
const hub = 'C:/Program Files/Unity/Hub/Editor', first = (dir, begins = '') => { const f = existsSync(dir) ? readdirSync(dir).filter((x) => x.startsWith(begins)).sort().pop() : null; return f ? join(dir, f) : null; };
const sdk = readdirSync(hub).map((v) => join(hub, v, 'Editor/Data/DotNetSdk')).filter((d) => first(join(d, 'shared/Microsoft.NETCore.App'), '8.')).pop(), run = join(sdk, 'dotnet.exe'), csc = join(first(join(sdk, 'sdk')), 'Roslyn/bincore/csc.dll'), lib = first(join(sdk, 'shared/Microsoft.NETCore.App'), '8.'), out = mkdtempSync(join(tmpdir(), 'house-kinds-'));
let end = 0;
try {
  const core = at('unity/AscendantDaoSteam/Assets/Scripts/Core');
  execFileSync(run, ['exec', csc, '-nologo', '-nostdlib', '-noconfig', '-langversion:9.0', `-out:${join(out, 'check.dll')}`, ...['System.Runtime', 'System.Collections', 'System.Linq', 'System.Console', 'System.Private.CoreLib', 'System.Runtime.Extensions'].map((n) => `-r:${join(lib, `${n}.dll`)}`), at('unity/tools/HouseKindsCheck.cs'), join(core, 'HouseKinds.cs'), ...['HouseTrades.cs', 'HouseWork.cs', 'DayPlan.cs', 'SectDay.cs', 'UpperFloors.cs'].map((f) => join(core, f))], { stdio: 'inherit' });
  writeFileSync(join(out, 'check.runtimeconfig.json'), JSON.stringify({ runtimeOptions: { tfm: 'net8.0', framework: { name: 'Microsoft.NETCore.App', version: lib.split(/[\\/]/).pop() } } })); writeFileSync(join(out, 'kinds.txt'), lines.join('\n'));
  execFileSync(run, ['exec', join(out, 'check.dll'), join(out, 'kinds.txt'), ...process.argv.slice(2)], { stdio: 'inherit' });
} catch { end = 1; } finally { rmSync(out, { recursive: true, force: true }); }
for (const w of wrong) console.log(`WRONG ${w}`);
console.log(`In the game now: ${inGame} of ${ROOM_KINDS.length} kinds. New houses asked about: ${asked.proposed.length}, approved: ${asked.approved.length}.`);
process.exit(end || (wrong.length ? 1 : 0));
