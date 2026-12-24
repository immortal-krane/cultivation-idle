// Compiles the client's map rules without Unity and puts every place of shared/world through them (Program.cs):
//
//   node unity/tools/map-check/run.mjs
//
// It needs the compiler that comes with the editor's files; the editor itself is not started.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { readMap } from '../../../scripts/ship-map.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../../..'), SCRIPTS = join(ROOT, 'unity/AscendantDaoSteam/Assets/Scripts');
const SDK = join(process.env.UNITY_EDITOR ?? 'C:/Program Files/Unity/Hub/Editor/6000.6.7f1/Editor', 'Data/DotNetSdk'), only = (p) => join(p, readdirSync(p)[0]);
const out = mkdtempSync(join(tmpdir(), 'map-check-'));
const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
let code = 1;
try {
  const { factsOf } = await vite.ssrLoadModule('/src/steam/mapFacts.ts');
  const world = readMap(), rank = { town: 1, village: 2, sect: 2, hall: 5, place: 4, wild: 4 };
  const rows = Object.entries(factsOf(world)).filter(([, f]) => !f.never).map(([id, f]) => {
    const [land, key] = id.split(':'), at = f.mouth && f.under ? f.mouth : f.at, name = world.places.find((p) => p.id === id)?.name ?? key;
    return [land, key, at[0], at[1], f.kind, f.zoom, rank[f.kind] ?? 3, name].join('\t');
  });
  writeFileSync(join(out, 'places.tsv'), rows.join('\n'));
  const ref = join(only(join(SDK, 'packs/Microsoft.NETCore.App.Ref')), 'ref/net8.0'), dotnet = join(SDK, 'dotnet.exe');
  const files = [join(HERE, 'Program.cs'), join(SCRIPTS, 'Core/MapRules.cs'), join(SCRIPTS, 'Game/MapPlan.cs')];
  writeFileSync(join(out, 'c.rsp'), ['-nologo', '-langversion:9.0', '-nostdlib', `-out:"${join(out, 'check.dll')}"`, ...readdirSync(ref).filter((f) => f.endsWith('.dll')).map((f) => `-r:"${join(ref, f)}"`), ...files.map((f) => `"${f}"`)].join('\n'));
  execFileSync(dotnet, ['exec', join(only(join(SDK, 'sdk')), 'Roslyn/bincore/csc.dll'), `@${join(out, 'c.rsp')}`], { stdio: 'inherit' });
  writeFileSync(join(out, 'check.runtimeconfig.json'), JSON.stringify({ runtimeOptions: { tfm: 'net8.0', framework: { name: 'Microsoft.NETCore.App', version: '8.0.0' } } }));
  code = spawnSync(dotnet, ['exec', join(out, 'check.dll'), join(out, 'places.tsv'), String(rows.length)], { stdio: 'inherit' }).status ?? 1;
} finally { await vite.close(); rmSync(out, { recursive: true, force: true }); }
process.exit(code);
