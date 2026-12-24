#!/usr/bin/env node
// Prints what the writers have given each land's places, as JSON, for scripts/spots-layout.py: { "<land>": { spots, tasks, events, from } }.
// A land with no file yet has empty lists; its tasks then come from src/steam/tasks/drafts.ts where that has some.
//
//   node scripts/spots-read.mjs [land ...]
//
// Vite reads the TypeScript (as the game's own build does), so an import without its ending works. Nothing is written.
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const load = async (file) => (await runnerImport(join(ROOT, file), { root: ROOT, configFile: false, logLevel: 'silent' })).module;
const lists = (m) => Object.values(m).filter(Array.isArray).flat().filter((x) => x && typeof x === 'object' && typeof x.id === 'string');
const names = (dir) => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts')).map((n) => n.slice(0, -3)) : []);

const LANDS = ['azureFoothills', 'blackwindMarsh', 'cloudpiercer', 'emberWastes', 'fallenBattlefield', 'frostpeak', 'ghostlightFens', 'kunlun', 'leviathanCoast', 'mirageSands', 'redDust', 'soulValley', 'southernWilds', 'thousandIsles', 'venomJungle', 'willowmere'];
const SPOTS = 'src/steam/spots/lands', TASKS = 'src/steam/tasks/lands';
const wanted = process.argv.slice(2), lands = wanted.length ? wanted : [...new Set([...names(SPOTS), ...names(TASKS), 'azureFoothills', 'willowmere'])].filter((n) => LANDS.includes(n));
const out = {}, broken = [];
const read = async (file) => { try { return lists(await load(file)); } catch (e) { broken.push(`${file}: ${String(e.message ?? e).split('\n')[0]}`); return null; } };
const drafts = (await read('src/steam/tasks/drafts.ts')) ?? [];
// The days on which something is on at one of the places (docs/world-plan/night/LIVING.md): laid out beside those who are always there.
const days = existsSync(join(ROOT, 'src/steam/living/drafts/events.ts')) ? ((await read('src/steam/living/drafts/events.ts')) ?? []).filter((e) => typeof e.place === 'string') : [];
// A file that is no land's (towns.ts, the sects') goes to the lands its ids begin with.
const shared = async (dir) => (await Promise.all(names(dir).filter((n) => !LANDS.includes(n)).map((n) => read(`${dir}/${n}.ts`)))).flatMap((x) => x ?? []);
const moreSpots = await shared(SPOTS), moreTasks = await shared(TASKS), of = (land) => (x) => x.id.startsWith(`${land}:`);
for (const land of lands) {
  const spots = existsSync(join(ROOT, SPOTS, `${land}.ts`)) ? await read(`${SPOTS}/${land}.ts`) : null;
  const own = existsSync(join(ROOT, TASKS, `${land}.ts`)) ? await read(`${TASKS}/${land}.ts`) : null;
  const seen = new Set((own ?? []).map((t) => t.id));
  const tasks = [...(own ?? []), ...moreTasks.filter(of(land)).filter((t) => !seen.has(t.id)), ...drafts.filter((t) => t.id.startsWith(`${land}:`) && !seen.has(t.id))];
  out[land] = { events: days.filter((e) => e.place.startsWith(`${land}:`)), spots: [...(spots ?? []), ...moreSpots.filter(of(land))], tasks, from: [spots && 'spots', own && 'tasks', tasks.length > (own?.length ?? 0) && 'drafts'].filter(Boolean) };
}
if (broken.length) out.broken = broken;
process.stdout.write(JSON.stringify(out));
