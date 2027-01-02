#!/usr/bin/env node
// The planned new places (shared/world/places.json), checked before anybody builds from them: every id, land, model, look,
// item, service and link must be one that exists, every place must stand on ground of the land that builds it, and no unread
// word may ship. It also says what waits, for which model or which system, and writes docs/world-plan/places-to-build.md.
//
//   node scripts/check-world.mjs            check, and count what waits
//   node scripts/check-world.mjs --write    the same, and write the list of what can be built
//
// Reads the repo only. No Unity, no build, no dependencies.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { landAt } from './world-tiles.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LIST = 'docs/world-plan/places-to-build.md';

/** The five groups of overview.md, Phase 6, by the land that builds the ground. */
export const GROUPS = [
  ['soulValley', 'frostpeak', 'cloudpiercer'],
  ['venomJungle', 'blackwindMarsh', 'ghostlightFens'],
  ['willowmere', 'azureFoothills', 'redDust'],
  ['kunlun', 'fallenBattlefield', 'southernWilds'],
  ['emberWastes', 'leviathanCoast', 'mirageSands', 'thousandIsles'],
];

/**
 * What can be done at a place, and how much of it there is.
 * works: the Steam game does it today, wherever the person, seat or bench stands.
 * line:  the system exists; each place needs its own line of data or text in it (the website's data first).
 * door:  the website's engine has it and the Steam game has no page for it yet.
 */
export const SERVICES = {
  talk: ['works', 'speak with who stands there'], seat: ['works', 'a quiet seat'], fish: ['works', 'a fishing bank'], bench: ['works', 'a craft bench'],
  market: ['works', 'the town’s market'], teahouse: ['works', 'the town’s teahouse'], restaurant: ['works', 'the town’s kitchen'], auction: ['works', 'the town’s auction'],
  board: ['works', 'the request board'], union: ['works', 'the craft unions'], merchant: ['works', 'the travelling merchants'], feast: ['works', 'the festivals'],
  sect: ['works', 'an elder of a sect'], read: ['works', 'books'], sit: ['works', 'seclusion and meridians'], fight: ['works', 'the martial stage'],
  body: ['works', 'the body road'], soul: ['works', 'the soul road'], beast: ['works', 'your beasts'], bag: ['works', 'your ring'], tribulation: ['works', 'a breakthrough'],
  gather: ['line', 'a gathering spot'], hunt: ['line', 'a hunting ground'], landmark: ['line', 'a landmark'], secret: ['line', 'a cache'], hidden: ['line', 'a hidden place'],
  story: ['line', 'something to read, look at or ring'], meet: ['line', 'a wandering encounter'], ferry: ['line', 'a ferry'],
  dungeon: ['door', 'a dungeon'], realm: ['door', 'a secret realm'], vein: ['door', 'a spirit vein'], master: ['door', 'a hidden master'], gu: ['door', 'gu keeping'],
};
const TOWN = ['market', 'teahouse', 'restaurant', 'auction'];
const TOWN_ANY = ['board', 'union', 'merchant', 'feast'];
/** The benches src/steam/places.ts knows how to open. */
const BENCHES = ['alchemy', 'forging', 'cuisine', 'talismans', 'formations', 'enchanting', 'puppetry', 'beastTaming', 'divination', 'farming'];

/** Things to do that no system does. Each is one piece of work that serves every place naming it. */
export const NEW = {
  chore: 'help with somebody’s work', choice: 'a choice that is remembered', carry: 'carry a thing to somebody', puzzle: 'a puzzle that opens something', visits: 'somebody who remembers your visits',
  course: 'a timed course to run, climb or fly', game: 'a small game', night: 'a bed for the night', track: 'follow tracks or a sign', herd: 'animals watched, not hunted', trade: 'a counter with its own goods',
  event: 'a thing that comes on its own day', boat: 'a small boat to steer', walk: 'walk with somebody', stealth: 'go unseen', ride: 'be carried by lift, sled or boat', lesson: 'a lesson from somebody',
  join: 'an order one can join, outside the six sects', tide: 'water that rises and falls', spar: 'a bout with somebody of the place', dive: 'diving', heal: 'healing outside a town',
  counter: 'a town’s door in a land with no such town',
};
/** What a place may need made before it can stand. */
const NEEDS = { model: 'a new model', cavern: 'an inside under the ground', ground: 'its ground raised or cut', creature: 'a new creature', figure: 'a new figure', effect: 'a new effect', art: 'a picture by the owner' };
/** How a place is entered. The game can ask the first line today; the second needs a system. */
const GATES = ['hour', 'weather', 'realm', 'rank', 'opening', 'fee', 'flight'];
const NEW_GATES = { tide: 'low water', favour: 'somebody’s good word', puzzle: 'a puzzle solved', thing: 'a thing carried', boat: 'a boat', season: 'a season' };
const KNOWN = ['common', 'heard', 'rumoured', 'found', 'never'];
const WATER = ['sea', 'lake', 'river', 'marsh'];
/** Two places nearer than this are one place, or a mistake. */
const NEAREST = 60;

const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** Everything the check compares with, from the repo. */
export function loadKnown(root = ROOT) {
  const text = (f) => readFileSync(join(root, f), 'utf8'), json = (f) => JSON.parse(text(f));
  const idsIn = (f) => new Set([...text(f).matchAll(/\bid: ['"]([A-Za-z0-9_]+)['"]/g)].map((m) => m[1]));
  const ids = json('shared/content/ids.json'), sites = json('shared/world/world-sites.json');
  const lands = Object.fromEntries(sites.regions.map((r) => [r.id, { name: r.name, realm: r.realmReq, venues: r.towns.flatMap((t) => t.venues) }]));
  // Every id the world uses today, as "land:id", and where the walked places stand.
  const today = new Map(), spots = [], laid = new Map();
  const note = (land, id, at) => { const k = id.includes(':') ? id : `${land}:${id}`; if (!today.has(k)) today.set(k, at ?? null); if (at && !/^seat/.test(id)) spots.push([k, at]); }; // a quiet seat may lie inside a place
  for (const r of sites.regions) for (const k of ['towns', 'landmarks', 'secrets', 'hunts', 'hidden', 'terrors']) for (const s of r[k]) note(r.id, s.id);
  const plans = 'unity/AscendantDaoSteam/Assets/World/Regions';
  for (const f of readdirSync(join(root, plans)).filter((n) => n.endsWith('.json'))) {
    const plan = json(`${plans}/${f}`);
    if (!plan.land) continue;
    if (plan.mineName) note(plan.land, 'mine');
    // A place laid by hand (a school) has its own site in the plan: that is the place itself, and no other thing that stands there today.
    const own = plan.run?.school;
    if (own) laid.set(`${plan.land}:${own}`, plan.sites.find((s) => s.id === own)?.at ?? null);
    // "near" is where the builder starts to look for a spot, so only "at" says where a thing stands.
    // So is a rock or a house set down by hand that people live in now ("lived").
    (function walk(v) { if (Array.isArray(v)) v.forEach(walk); else if (isObject(v)) { if (typeof v.id === 'string' && v.id !== own && !v.lived) note(plan.land, v.id, Array.isArray(v.at) && typeof v.at[0] === 'number' ? v.at : null); Object.values(v).forEach(walk); } })(plan);
  }
  // Ids the builder writes in code, for whichever land it is building.
  const editor = 'unity/AscendantDaoSteam/Assets/Editor', coded = new Set();
  for (const f of readdirSync(join(root, editor)).filter((n) => n.endsWith('.cs'))) for (const m of text(`${editor}/${f}`).matchAll(/\bid = "([A-Za-z0-9_]+)"/g)) coded.add(m[1]);
  const looks = [...text(`${editor}/FoothillsPeople.cs`).split('PersonHeight =')[1].split('};')[0].matchAll(/\{ "([A-Za-z]+)"/g)].map((m) => m[1]);
  const people = new Set(['companions', 'rivals', 'sectElders', 'terrors', 'encounters', 'lore', 'tales', 'wanderers', 'cast', 'npcs'].filter((n) => existsSync(join(root, `src/data/${n}.ts`))).flatMap((n) => [...idsIn(`src/data/${n}.ts`)]));
  return {
    more: new Set(morePlaces(root).map((p) => p.id)), lands, today, spots, laid, coded, people, looks: new Set(looks),
    tiles: json('shared/world/land-tiles.json'),
    // What a set has built is a file here first; kit.json lists it after the next build of the whole kit.
    kit: new Set([...json('art/models/steam/kit/kit.json').variants.map((v) => v.name), ...readdirSync(join(ROOT, 'art/models/steam/kit')).filter((n) => n.endsWith('.glb')).map((n) => n.slice(0, -4))]),
    items: new Set(ids.items.map((i) => i.id)), realms: ids.realms, actions: new Set(ids.skillActions.map((a) => a.id)),
    beasts: idsIn('src/data/combat.ts'), sects: idsIn('src/data/sects.ts'), dungeons: idsIn('src/data/dungeons.ts'), secretRealms: idsIn('src/data/secretRealms.ts'), veins: idsIn('src/data/veins.ts'),
    held: new Set([...text('src/data/map.ts').matchAll(/id: '([A-Za-z]+)'[\s\S]*?(?=\n {2}\{|\n\];)/g)].filter((m) => /heldBy: '/.test(m[0])).map((m) => m[1])),
    masters: new Set([...text('src/data/finds.ts').split('HIDDEN_MASTERS')[1].split('\n];')[0].matchAll(/regionId: '([A-Za-z]+)'/g)].map((m) => m[1])),
    lore: new Set([...text('docs/world-plan/LORE-TO-READ.md').matchAll(/^## ((?:lamp|order|book)\.[a-z.]+)$/gm)].map((m) => m[1])),
  };
}

const newGates = (p) => (p.access?.is === 'open' ? [] : (p.access?.by ?? []).filter((g) => NEW_GATES[g]));
/** now: everything named exists. part: it can stand and something can be done, and more comes later. model or service: it waits. */
export function stateOf(p) {
  if (p.needs.length) return 'model';
  const has = p.do.filter((d) => SERVICES[d.service] && SERVICES[d.service][0] !== 'door' && d.service !== 'talk');
  if (!has.length) return 'service';
  return newGates(p).length || p.do.some((d) => d.service === 'new' || SERVICES[d.service]?.[0] === 'door') ? 'part' : 'now';
}

/** Every fault, in words that say which place and what to do. */
export function faults({ places, words, leftOut }, known) {
  const out = [], seen = new Map();
  const ids = new Set(places.map((p) => p.id)), gone = new Set(leftOut.map((p) => p.name));
  const bad = (p, why) => out.push(`${p.id ?? '(no id)'}: ${why}`);
  const link = (l) => {
    if (l === 'lamp' || ids.has(l) || known.today.has(l) || known.more?.has(l)) return true;
    const [kind, id] = l.split(':');
    const set = { land: Object.keys(known.lands), sect: known.sects, person: known.people, dungeon: known.dungeons, realm: known.secretRealms, vein: known.veins }[kind];
    return kind === 'order' ? known.lore.has(`order.${id}`) : !!set && [...set].includes(id);
  };
  for (const [i, p] of places.entries()) {
    const [half, name, more] = String(p.id).split(':');
    if (!known.lands[p.land]) { bad(p, `there is no land "${p.land}"`); continue; }
    if (half !== p.land || more !== undefined || !/^[a-z][A-Za-z0-9]+$/.test(name ?? '')) bad(p, `an id is "${p.land}:" and one word that starts small, since a save keeps it under the land that builds it`);
    if (known.more?.has(p.id)) bad(p, `the id is used for a place in ${MORE.join(' or ')}`);
    if (seen.has(p.id)) bad(p, 'the id is used twice'); seen.set(p.id, p);
    if (!p.built && (known.today.has(p.id) || known.coded.has(name))) bad(p, 'the id is used in the world today, so a save may hold it already');
    if (p.planned !== undefined && !known.lands[p.planned]) bad(p, `there is no land "${p.planned}"`);
    if (p.group !== GROUPS.findIndex((g) => g.includes(p.land)) + 1) bad(p, `${p.land} is not built in group ${p.group}`);

    const at = p.at;
    if (!Array.isArray(at) || at.length !== 2 || !at.every(Number.isFinite)) bad(p, 'its position is not two numbers');
    else {
      const land = landAt(known.tiles, at[0], at[1]);
      if (land !== p.land && !(land === null && p.water === 'sea')) bad(p, land ? `it stands on the ground of ${land}, which builds it: the land and the id must say ${land}` : 'it stands where no ground is built; at sea, say "water": "sea" and what ground it needs');
      if (land === null && !p.needs.some((n) => n.kind === 'ground')) bad(p, 'it stands at sea and needs ground, which it does not say');
      for (const q of places.slice(i + 1)) if (Math.hypot(q.at?.[0] - at[0], q.at?.[1] - at[1]) < NEAREST) bad(p, `it stands within ${NEAREST} m of ${q.id}`);
      if (!p.built) for (const [k, s] of known.spots) if (Math.hypot(s[0] - at[0], s[1] - at[1]) < NEAREST) { bad(p, `it stands within ${NEAREST} m of ${k}, which is there today`); break; }
      const own = known.laid?.get(p.id);
      if (own && Math.hypot(own[0] - at[0], own[1] - at[1]) > NEAREST) bad(p, `the plan of its land lays it ${Math.round(Math.hypot(own[0] - at[0], own[1] - at[1]))} m from its spot`);
    }
    if (p.water !== undefined && !WATER.includes(p.water)) bad(p, `water is one of ${WATER.join(', ')}`);
    if (!(p.reach > 0)) bad(p, 'it has no reach');
    if (!known.realms.some((r) => r.index === p.realm)) bad(p, `there is no realm ${p.realm}`);
    if (![1, 2, 3, 4].includes(p.map?.depth) || !KNOWN.includes(p.map?.known)) bad(p, `the map wants a depth from 1 to 4 and one of ${KNOWN.join(', ')}`);
    if (!['open', 'hidden', 'gated'].includes(p.access?.is)) bad(p, 'access is open, hidden or gated');
    if (p.access?.is === 'gated' && !p.access.by?.length) bad(p, 'it is gated and does not say by what');
    if (p.access?.is === 'hidden' && p.map?.known !== 'found' && p.map?.known !== 'never') bad(p, 'a hidden place is never on the map before it is found');
    for (const g of p.access?.by ?? []) if (!GATES.includes(g) && !NEW_GATES[g]) bad(p, `there is no gate "${g}"`);

    for (const [k, n] of Object.entries(p.buildings)) if (!known.kit.has(k)) bad(p, `the kit has no "${k}"`); else if (!(n > 0)) bad(p, `${k} wants a number`);
    for (const [k, n] of Object.entries(p.people)) if (!known.looks.has(k)) bad(p, `nobody looks like "${k}"`); else if (!(n > 0)) bad(p, `${k} wants a number`);
    for (const k of Object.keys(p.beasts ?? {})) if (!known.beasts.has(k)) bad(p, `there is no creature "${k}"`);
    for (const k of p.named ?? []) if (!known.people.has(k)) bad(p, `there is nobody called "${k}"`);
    for (const n of [...p.needs, ...(p.wants ?? [])]) if (!NEEDS[n.kind] || !n.what) bad(p, `a need is one of ${Object.keys(NEEDS).join(', ')}, and says what`);
    for (const i of p.resources) if (!known.items.has(i)) bad(p, `there is no item "${i}"`);
    for (const l of p.links) if (l === p.id || !link(l)) bad(p, `the link "${l}" leads nowhere`);
    if (p.lore !== undefined && !known.lore.has(p.lore)) bad(p, `LORE-TO-READ.md has no entry "${p.lore}"`);

    const venues = known.lands[p.land].venues;
    for (const d of p.do) {
      if (d.service === 'new') { if (!NEW[d.kind] || !d.what) bad(p, `new work is one of ${Object.keys(NEW).join(', ')}, and says what`); continue; }
      if (!SERVICES[d.service]) { bad(p, `there is no service "${d.service}": if no system does it, say new`); continue; }
      if (TOWN.includes(d.service) && !venues.includes(d.service)) bad(p, `${p.land} has no ${d.service} to open here: say new, counter`);
      if (TOWN_ANY.includes(d.service) && !venues.length) bad(p, `${p.land} has no town, so nobody can open its ${d.service} here: say new, counter`);
      if (d.service === 'sect' && !known.held.has(p.land)) bad(p, `no sect holds ${p.land}`);
      if (d.service === 'master' && !known.masters.has(p.land)) bad(p, `no hidden master lives in ${p.land}`);
      if (d.service === 'bench' && !BENCHES.includes(d.of)) bad(p, `there is no bench "${d.of}"`);
      if (d.service === 'gather') { if (!d.of?.length) bad(p, 'it does not say what is gathered'); for (const a of d.of ?? []) if (!known.actions.has(a)) bad(p, `nobody can gather "${a}"`); }
      const set = { dungeon: known.dungeons, realm: known.secretRealms, vein: known.veins }[d.service];
      if (set && !set.has(d.of)) bad(p, `there is no ${d.service} "${d.of}"`);
    }
    const w = words[p.id];
    if (!w) bad(p, 'it has no entry in places-words.json');
    else {
      if (typeof w.read !== 'boolean' || !w.name) bad(p, 'its words need a name, and read as true or false');
      if (gone.has(w.name)) bad(p, `"${w.name}" was left out, and is here`);
      if (p.built && w.read !== true) bad(p, 'it is built and its words are not read');
    }
  }
  for (const id of Object.keys(words)) if (!ids.has(id)) out.push(`${id}: words for a place that is not in places.json`);
  for (const p of leftOut) if (!p.reason) out.push(`${p.name}: left out without a reason`);
  return out.concat(blame(places, words));
}

/** The night the old soul sect died is nobody's in words or in links (the owner, 2026-12-24): not named, hinted at or blamed. */
const NIGHT = /massacre|the night the (?:old )?sect|killed the old|destroyed the old|old sect/i;
const ACCUSED = /blood moon|nine star|empty armour|azure cloud|hundred pills|heavenly thunder|myriad beast|earned its enem|who (?:did it|killed|destroyed|relit|sent)|to blame|guilty/i;
function blame(places, words) {
  const out = [];
  for (const p of places) {
    const all = Object.entries(words[p.id] ?? {}).filter(([k]) => k !== 'care').map(([, v]) => v).join('\n');
    if ((p.land === 'soulValley' || p.planned === 'soulValley') && NIGHT.test(all) && ACCUSED.test(all)) out.push(`${p.id}: its words speak of the old sect's night and point at somebody ("${all.match(ACCUSED)[0]}")`);
    if (p.land === 'soulValley' && (p.links.includes('sect:bloodMoon') || /blood moon|who relit/i.test(all))) out.push(`${p.id}: nothing in the valley may lead to the Blood Moon Palace`);
  }
  return out;
}

// ── Unread words in what ships ───────────────────────────
const SHIPS = ['src', 'public', 'unity/AscendantDaoSteam/Assets/Scripts', 'unity/AscendantDaoSteam/Assets/Editor', 'unity/AscendantDaoSteam/Assets/World', 'unity/AscendantDaoSteam/Assets/Resources', 'unity/AscendantDaoSteam/Assets/StreamingAssets'];
const TEXT = /\.(ts|tsx|cs|json|txt|html|md)$/;
/** Shorter runs than this are also in what the plan quotes from the game. */
const WINDOW = 48;
/** What is for the builder and no player reads. The reasons also quote what the game already says. */
const NOTES = ['name', 'care', 'why', 'realm', 'access', 'links', 'resources', 'size'];

/** What the writers have left for the owner to read. No build holds it: src/steam/spots/gate.test.ts proves that. */
const DRAFTS = /^src\/steam\/((spots|tasks)\/lands|living\/drafts)\//;
/** The places of these drafts the owner has said yes to since: one line each in src/steam/spots/list.ts. */
export function approved(root = ROOT) {
  const list = /APPROVED: string\[\] = \[([\s\S]*?)\];/.exec(readFileSync(join(root, 'src/steam/spots/list.ts'), 'utf8'));
  if (!list) throw new Error('src/steam/spots/list.ts has no list called APPROVED');
  return [...list[1].replace(/\/\/.*/g, '').matchAll(/['"]([\w:]+)['"]/g)].map((m) => m[1]);
}

/** The game's own text, file by file. Built ground and imported models hold none, and a test is in no build. */
export function shipped(root = ROOT) {
  const files = [];
  function walk(dir) {
    if (!existsSync(dir)) return;
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, f.name);
      if (f.isDirectory()) { if (!['Built', 'art', 'models', 'node_modules'].includes(f.name)) walk(path); } else if (TEXT.test(f.name) && !/\.test\.tsx?$/.test(f.name)) files.push({ path: path.slice(root.length + 1).replaceAll('\\', '/'), text: readFileSync(path, 'utf8') });
    }
  }
  for (const dir of SHIPS) walk(join(root, dir));
  return files.filter((f) => !DRAFTS.test(f.path));
}

/** Which shipped file holds the start of an unread text, an unread place's id, or reads the words' file at all. */
export function leaks(places, words, files, yes = approved()) {
  const out = [], starts = new Map(), B = 131, M = 2 ** 31 - 1, plain = (s) => s.replace(/[’‘]/g, "'");
  const hash = (s, i) => { let h = 0; for (let k = 0; k < WINDOW; k++) h = (h * B + s.charCodeAt(i + k)) % M; return h; };
  let top = 1; for (let k = 1; k < WINDOW; k++) top = (top * B) % M;
  for (const p of places) {
    const w = words[p.id];
    if (!w || w.read === true || yes.includes(p.id)) continue;
    for (const [k, v] of Object.entries(w)) if (typeof v === 'string' && !NOTES.includes(k) && v.length >= WINDOW) starts.set(hash(plain(v), 0), [p.id, k, plain(v).slice(0, WINDOW)]);
  }
  const unread = places.filter((p) => words[p.id]?.read !== true && !yes.includes(p.id)).map((p) => p.id);
  for (const { path, text } of files) {
    if (text.includes('places-words')) out.push(`${path} reads places-words.json: only read words may ship, so copy them where they belong`);
    for (const id of unread) if (text.includes(id)) out.push(`${path} uses ${id}, whose words the owner has not read`);
    const s = plain(text);
    if (s.length < WINDOW) continue;
    let h = hash(s, 0);
    for (let i = 0; ; i++) {
      const hit = starts.get(h);
      if (hit && s.startsWith(hit[2], i)) out.push(`${path} holds unread words of ${hit[0]} (${hit[1]})`);
      if (i + WINDOW >= s.length) break;
      h = ((h + M - ((s.charCodeAt(i) * top) % M)) * B + s.charCodeAt(i + WINDOW)) % M;
    }
  }
  return out;
}

// ── What waits ───────────────────────────────────────────
const tally = (list) => { const m = new Map(); for (const k of list) m.set(k, (m.get(k) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
const inWords = (t) => t.map(([k, n]) => `${k} ${n}`).join(', ');

export function waits(places, known) {
  const each = (f) => tally(places.flatMap((p) => [...new Set(f(p))]));
  return {
    states: places.map(stateOf).reduce((m, s) => ({ ...m, [s]: (m[s] ?? 0) + 1 }), { now: 0, part: 0, model: 0, service: 0 }),
    needs: each((p) => p.needs.map((n) => n.kind)),
    wants: each((p) => (p.wants ?? []).map((n) => n.kind)),
    fresh: each((p) => p.do.filter((d) => d.service === 'new').map((d) => d.kind)),
    doors: each((p) => p.do.filter((d) => SERVICES[d.service]?.[0] === 'door').map((d) => d.service)),
    lines: each((p) => p.do.filter((d) => SERVICES[d.service]?.[0] === 'line').map((d) => d.service)),
    gates: each(newGates),
    low: places.filter((p) => p.realm < known.lands[p.land].realm).length,
    noItem: tally(places.flatMap((p) => p.noItem ?? [])),
  };
}

/** The list for whoever builds: one table a group. */
export function list(places, words, known) {
  const w = waits(places, known), S = { now: 'yes', part: 'in part', model: 'no', service: 'no' }, order = { now: 0, part: 1, model: 2, service: 3 };
  const cell = (s) => s.replaceAll('|', '/');
  const later = (p) => {
    const kinds = [...new Set(p.do.flatMap((d) => (d.service === 'new' ? [d.kind] : SERVICES[d.service][0] === 'door' ? [`${d.service} page`] : [])))];
    return [p.needs.length ? `**Make:** ${p.needs.map((n) => n.what).join('; ')}` : '', [...kinds, ...newGates(p).map((g) => `gate: ${g}`)].join(', ')].filter(Boolean).join('. ');
  };
  const out = [
    '# Places to build', '',
    'Written by `node scripts/check-world.mjs --write` from `shared/world/places.json`. Do not edit it by hand.', '',
    `${places.length} places. **Yes** (${w.states.now}): all of it can be built with today’s kit and systems. **In part** (${w.states.part}): it can stand and has something to do, and the last column comes later. **No** (${w.states.model + w.states.service}): ${w.states.model} need something made first (**Make**), ${w.states.service} have nothing to do until a system exists.`, '',
    'Every place’s words are drafts until the owner has read them (`read` in `shared/world/places-words.json`), so none may ship before that. "Yes" still means a line of data or text for each seat, spot and thing to read.', '',
    '| What waits | Places |', '| --- | --- |',
    ...w.needs.map(([k, n]) => `| ${NEEDS[k]} | ${n} |`), ...w.fresh.map(([k, n]) => `| new system, ${k}: ${NEW[k]} | ${n} |`), ...w.doors.map(([k, n]) => `| a Steam page for ${SERVICES[k][1]} | ${n} |`), ...w.gates.map(([k, n]) => `| new gate, ${k}: ${NEW_GATES[k]} | ${n} |`),
  ];
  GROUPS.forEach((lands, g) => {
    const of = places.filter((p) => p.group === g + 1), c = of.map(stateOf), n = (s) => c.filter((x) => x === s).length;
    out.push('', `## Group ${g + 1}: ${lands.map((l) => known.lands[l].name).join(', ')}`, '', `${of.length} places: ${n('now')} yes, ${n('part')} in part, ${n('model') + n('service')} no.`, '', '| Place | Land | East, north | Today | Waits for |', '| --- | --- | --- | --- | --- |');
    for (const p of of.sort((a, b) => lands.indexOf(a.land) - lands.indexOf(b.land) || order[stateOf(a)] - order[stateOf(b)] || a.id.localeCompare(b.id))) out.push(`| ${cell(words[p.id].name)} | ${cell(known.lands[p.land].name)} | ${p.at.join(', ')} | ${S[stateOf(p)]} | ${cell(later(p))} |`);
  });
  return `${out.join('\n')}\n`;
}

/** Files beside places.json that name more places: the sects' districts, the places inside the towns and the small orders. Each may not be there yet. */
const MORE = ['sect-districts.json', 'town-spots.json', 'order-spots.json'];
/**
 * The places those files name, for whoever checks what is written at them. Whatever shape a file has, a place in it is a thing
 * with an id of its land and one word ("azureFoothills:cloudrestLoft"). `do` and `realm` as places.json has them, when it says.
 */
export function morePlaces(root = ROOT) {
  const out = new Map();
  for (const f of MORE) {
    const path = join(root, 'shared/world', f);
    if (!existsSync(path)) continue;
    (function walk(v) {
      if (Array.isArray(v)) v.forEach(walk);
      else if (isObject(v)) {
        const m = typeof v.id === 'string' && /^([a-z][A-Za-z]*):([a-z][A-Za-z0-9]+)$/.exec(v.id);
        if (m && !out.has(v.id)) out.set(v.id, { id: v.id, land: m[1], realm: Number.isInteger(v.realm) ? v.realm : 0, do: Array.isArray(v.do) ? v.do : [], ...(typeof v.name === 'string' && { name: v.name }), from: f });
        Object.values(v).forEach(walk);
      }
    })(JSON.parse(readFileSync(path, 'utf8')));
  }
  return [...out.values()];
}

export const readWorld = (root = ROOT) => {
  const json = (f) => JSON.parse(readFileSync(join(root, 'shared/world', f), 'utf8'));
  return { places: json('places.json').places, words: json('places-words.json').words, leftOut: json('places-left-out.json').places };
};

function main() {
  const world = readWorld(), known = loadKnown(), found = faults(world, known).concat(leaks(world.places, world.words, shipped()));
  const w = waits(world.places, known), text = list(world.places, world.words, known), path = join(ROOT, LIST);
  if (process.argv.includes('--write')) writeFileSync(path, text); // the list is written with faults too, and they are still told
  if (found.length) { console.error(found.map((f) => `  ${f}`).join('\n')); console.error(`check-world: ${found.length} faults`); process.exit(1); }
  if (!existsSync(path) || readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== text) { console.error(`check-world: ${LIST} is out of date: node scripts/check-world.mjs --write`); process.exit(1); }
  const unread = Object.values(world.words).filter((x) => !x.read).length;
  console.log(`check-world: ${world.places.length} places, no faults. ${GROUPS.map((_, g) => `group ${g + 1}: ${world.places.filter((p) => p.group === g + 1).length}`).join(', ')}. Left out: ${world.leftOut.length}`);
  console.log(`  can be built today: ${w.states.now} whole, ${w.states.part} in part. Waits: ${w.states.model} for something made, ${w.states.service} for a system`);
  console.log(`  to make (places): ${inWords(w.needs)}. Would be better with: ${inWords(w.wants)}`);
  console.log(`  no system yet (places): ${inWords(w.fresh)}`);
  console.log(`  no Steam page yet: ${inWords(w.doors)}. New gates: ${inWords(w.gates)}`);
  console.log(`  needs its own line of data: ${inWords(w.lines)}`);
  console.log(`  words the owner has not read: ${unread}. Things with no item: ${w.noItem.length}. Places that ask a lower realm than their land: ${w.low}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
