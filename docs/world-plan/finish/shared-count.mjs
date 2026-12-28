// What the shared requirements of the expansion count: how many of each system there are, in how many lands, in what ships.
// It reads the shipped data and the last land reports, and changes nothing. From the root of the checkout:
//   node docs/world-plan/finish/shared-count.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'vite';

const vite = await createServer({ root: process.cwd(), configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
const load = (f) => vite.ssrLoadModule('/src/steam/' + f);
const [{ SHIPPED_SPOTS: spots, SHIPPED_TASKS: tasks }, { SHIPPED_DEFS: defs }, { SHIPPED_ROOMS: rooms }, living, { CALLED }] = await Promise.all(['spots/shipped.ts', 'works/shipped.ts', 'rooms/shipped.ts', 'living/shipped.ts', 'rooms/run.ts'].map(load));
await vite.close();

const landOf = (id) => id.slice(0, Math.max(0, id.indexOf(':'))) || 'houses';
const say = (head, map) => { console.log('\n# ' + head); for (const [k, v] of [...map].sort((a, b) => b[1].n - a[1].n)) console.log(k.padEnd(26), String(v.n).padStart(5), `in ${v.in.size} lands`); };
const add = (map, k, land, n = 1) => { const x = map.get(k) ?? { n: 0, in: new Set() }; x.n += n; x.in.add(land); map.set(k, x); };

console.log('places', spots.length, 'people', spots.flatMap((x) => x.people).length, 'things', spots.flatMap((x) => x.things).length, 'tasks', tasks.length, 'kinds of house', rooms.length);
const works = new Map(), asks = new Map(), serves = new Map(), changed = new Map(), shape = new Map(), gives = new Map(), roomWorks = new Map();
const each = (x, land) => {
  if (Array.isArray(x)) for (const y of x) each(y, land);
  else if (x && typeof x === 'object') { for (const k of ['when', 'until', 'seen', 'needs']) if (Array.isArray(x[k])) for (const a of x[k]) if (a && typeof a === 'object') add(asks, Object.keys(a)[0], land); for (const v of Object.values(x)) each(v, land); }
};
for (const p of spots) {
  const land = landOf(p.id);
  for (const w of [...p.people, ...p.things]) { for (const k of w.works ?? []) add(works, k.is, land); for (const k of w.serves ?? []) add(serves, k, land); }
  for (const c of p.changed ?? []) add(changed, 'changed', land);
  if (p.standing) add(changed, 'standing', land);
  each(p, land);
}
const taskKeys = new Map();
for (const t of tasks) { const land = landOf(t.id); for (const k of Object.keys(t)) add(taskKeys, k, land); for (const k of Object.keys(t.gives ?? {})) add(gives, k, land); add(shape, 'again: ' + (typeof t.again === 'object' ? Object.keys(t.again)[0] : t.again), land); if (t.course) add(shape, `course by ${t.course.by}${t.course.hand ? ', hand ' + t.course.hand : ''}`, land); each(t, land); }
for (const r of rooms) for (const t of r.things) for (const a of t.does ?? []) add(roomWorks, a.is === 'use' && a.work ? a.work.is : a.is, r.id);
say('works of places', works); say('services of places', serves); say('asks', asks); say('changes', changed); say('fields of tasks', taskKeys); say('tasks again', shape); say('what tasks give', gives); say('works of houses, by kind of house', roomWorks);

const lists = new Map(), more = new Map();
for (const [k, all] of Object.entries(defs)) for (const d of all) {
  add(lists, k, landOf(d.place || d.id)); if (k === 'grounds') add(more, 'ground ' + d.kind, landOf(d.place || d.id)); if (k === 'grounds') add(more, 'dao ' + d.dao, landOf(d.place || d.id));
  if (k === 'eyes' && d.skill) add(more, 'eye ' + d.skill, landOf(d.place || d.id)); if (k === 'writings') add(more, 'book ' + d.kind, landOf(d.place || d.id)); if (k === 'contests') add(more, 'contest ' + Object.keys(d.by)[0], landOf(d.place || d.id));
}
say('definitions', lists); say('and of these', more);
console.log('\n# living', Object.fromEntries(Object.entries(living).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v])));

const word = new Map(Object.entries(CALLED).flatMap(([k, v]) => [k, ...v].map((x) => [x.toLowerCase(), k]))), dealt = new Map(Object.keys(CALLED).map((k) => [k, { n: 0, in: new Set() }]));
if (existsSync('unity/out')) for (const f of readdirSync('unity/out').filter((x) => x.endsWith('-report.txt'))) for (const l of readFileSync('unity/out/' + f, 'utf8').split(/\r?\n/)) {
  const m = l.match(/houses: .*deals in: (.*)$/); if (m) for (const p of m[1].trim().split(', ')) { const [w, n] = p.split(' '); add(dealt, word.get(w.toLowerCase()) ?? '?' + w, f.replace('-report.txt', ''), Number(n)); }
}
say('trades dealt to the houses of today’s lands (a kind at 0 is either a building of its own, or stands nowhere)', dealt);
const hk = JSON.parse(readFileSync('shared/world/house-kinds.json', 'utf8'));
console.log(`\nhouses that become something else: ${hk.approved.length} let in of ${hk.proposed.length} proposed`);
