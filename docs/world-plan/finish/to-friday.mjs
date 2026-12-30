// Sorts every open row by what closes it: node docs/world-plan/finish/to-friday.mjs [--unclear <file>] [--write]
//   exists   saves and results that are there already      run      one run of the game (or of the tests) that closes many
//   picture  one picture of a place that is played          build    a build first: World-e6 (tonight) or a later one
//   owner    the owner's word, or a row left out on purpose
// It goes by the row's `next` first, then by row-tasks.json. What neither says stands in to-friday-hand.json, sorted by reading: { "E001.2a": ["run", "days-willowmere"] }.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { TASKS } from './test-account.mjs'
const here = path.dirname(fileURLToPath(import.meta.url)), at = (f) => path.join(here, f), json = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')), args = process.argv.slice(2)
const how = json('row-tasks.json'), place = json('entry-places.json'), hand = fs.existsSync(at('to-friday-hand.json')) ? json('to-friday-hand.json') : {}
const SECOND = 'mirageSands ghostlightFens blackwindMarsh southernWilds thousandIsles cloudpiercer frostpeak willowmere'.split(' ')
const near = spawnSync(process.execPath, [at('close-from-saves.mjs'), '--near'], { encoding: 'utf8', maxBuffer: 1e8 }).stdout, opened = new Set(), lacks = new Map(); let part = 0
for (const l of near.split(/\r?\n/)) { if (/rows hang on a page/.test(l)) part = 1; else if (/^Not closed/.test(l)) part = 2; const m = /^  (?:plain +|readied )?(\S+)  (.*)$/.exec(l); if (m) { if (part === 1) opened.add(m[1]); else if (part === 2) lacks.set(m[1], m[2]) } }
const known = JSON.parse(spawnSync(process.execPath, [at('close-from-saves.mjs'), '--done'], { encoding: 'utf8', maxBuffer: 1e8 }).stdout), isDone = new Set(known.done), isOpened = new Set(known.opened), works = new Set(Object.values(how).flatMap((w) => w.works ?? [])), ASKED = 'the asking tours of World-e5 on this PC, to be read against the row', tasks = new Set(TASKS.map((t) => t.id))
const rows = []; for (const f of fs.readdirSync(at('rows'))) for (const r of json('rows/' + f)) if (!r.later && !['done', 'context', 'same'].includes(r.state)) rows.push({ ...r, file: f })
/** An entry without a place of its own (a street, a day) belongs to the land of the entry before it: the 472 stand land by land. */
const before = (n) => { while (n > 0 && !place[n]) n--; return place[n] }
const landOf = (r) => { const w = how[r.id] ?? {}, p = (w.pages ?? w.tasks ?? [])[0] || (/^E/.test(r.id) && r.file !== 'houses.json' ? before(+/^E0*(\d+)\./.exec(r.id)[1]) : '') || /\b([a-z][a-zA-Z]+):[a-zA-Z]+\./.exec(r.evidence ?? '')?.[1] || ''; return String(p).split(':')[0] }
function sort(r) {
  if (hand[r.id]) return hand[r.id]
  const w = how[r.id] ?? {}, n = r.next ?? '', l = landOf(r), house = r.file === 'houses.json'
  if (r.state === 'held') return /^(nothing|met)|^$/i.test(n) ? ['owner', 'left out on purpose: agree to the list'] : ['owner', 'a question']
  if (/wait for the owner|question for the ow|owner's to paint|^The owner’s yes/i.test(n)) return ['owner', 'a question']
  if (/^After Thursday/i.test(n) || r.state === 'missing' || w.how === 'after' || /needs? (a|the) (build|land build)|land build|needs Blender|for (the|a) build after/i.test(n)) return ['build', 'later than World-e6']
  if (/World-e6/.test(n) && !/^walked to/.test(n)) return ['build', 'World-e6, then a look']
  if (/^walked to in World-e5/.test(n) || /^all played and seen/.test(n)) return /the walk: FAIL|coming there by|came back|there already/.test(n) ? ['run', 'places-' + l] : /not done yet/.test(n) ? ['run', 'sitting-' + l] : /under the ground/.test(n) ? ['picture', 'under the ground, ' + l] : ['picture', 'close by, ' + l]
  if (house || w.how === 'house') return ['run', 'houses']
  if (w.how === 'test') return ['run', 'tests']
  if (w.how === 'map') return ['run', 'map']
  if (w.how === 'whole') return ['run', 'places-' + l]
  if (w.how === 'press' && w.works?.length) return SECOND.includes(l) ? ['run', 'asks-' + l] : ['exists', ASKED]
  if (w.how === 'press') return opened.has(r.id) ? ['exists', 'pages opened on this PC, to be read'] : SECOND.includes(l) ? ['exists', "the second PC's uses in World-e4: its answers must be sent"] : ['run', 'uses-' + l]
  if (w.how === 'task') { const x = lacks.get(r.id) ?? ''; return /no picture/.test(x) ? ['picture', 'the place, ' + l] : /opened again/.test(x) ? ['run', 'sitting-' + l] : /still to (see|open)|still to do/.test(n) ? ['run', 'uses-' + l] : ['run', 'sitting-' + l] }
  if (w.how === 'look' && l && !/^(In World|see or hear)/.test(n)) return ['picture', 'the place, ' + l]
  // Its evidence names what stands there: a task is ended, a page is opened.
  const ids = [...new Set((r.evidence ?? '').match(/\b[a-z][a-zA-Z]+:[a-zA-Z]+\.[a-zA-Z]+/g) ?? [])], m = ids[0]?.split(':')[0]
  if (ids.length && ['more', 'play', 'look'].includes(w.how)) { const t = ids.filter((i) => tasks.has(i)), p = ids.filter((i) => !tasks.has(i)); return t.some((i) => !isDone.has(i)) ? ['run', 'sitting-' + m] : p.some((i) => works.has(i)) ? (SECOND.includes(m) ? ['run', 'asks-' + m] : ['exists', ASKED]) : p.every((i) => isOpened.has(i)) ? ['exists', 'tasks and pages done in our saves, to be read'] : SECOND.includes(m) ? ['exists', "the second PC's uses in World-e4: its answers must be sent"] : ['run', 'uses-' + m] }
  return ['unclear', w.how ?? '-']
}
const out = rows.map((r) => ({ r, l: landOf(r), s: sort(r) })), g = {}; for (const o of out) ((g[o.s[0]] ??= {})[o.s[1]] ??= []).push(o)
const size = (k) => Object.values(g[k] ?? {}).reduce((a, b) => a + b.length, 0)
console.log(rows.length, 'open:', Object.keys(g).map((k) => `${k} ${size(k)}`).join(', '))
for (const k in g) for (const [n, v] of Object.entries(g[k]).sort((a, b) => b[1].length - a[1].length)) console.log(`${k} | ${n} | ${v.length}`)
if (args.includes('--unclear')) fs.writeFileSync(args[args.indexOf('--unclear') + 1], out.filter((o) => o.s[0] === 'unclear').map((o) => [o.r.id, o.s[1], o.l || '-', o.r.ask.slice(0, 200), 'EVIDENCE ' + (o.r.evidence ?? '').slice(0, 170), 'NEXT ' + (o.r.next ?? '').slice(0, 220), how[o.r.id]?.note ?? ''].join(' | ')).join('\n'))

/** Minutes of play for a run, and whether they were measured (30 December) or guessed. */
const PLACES = {}; for (const k of Object.keys(json('play-places.json'))) PLACES[k.split(':')[0]] = (PLACES[k.split(':')[0]] ?? 0) + 1
const LATER = ['blackwindMarsh', 'southernWilds', 'soulValley'] // built again for World-e6, or freezing in World-e5
function plan(n, rows) {
  const [what, l] = [n.split('-')[0], n.slice(n.indexOf('-') + 1)], pc = SECOND.includes(l) ? 'second' : PLACES[l] ? 'this' : 'either', pack = LATER.includes(l) ? 'World-e6' : 'World-e5 or e6'
  const walked = rows.filter((o) => /^walked to/.test(o.r.next ?? '')).length
  const t = { tests: [15, 'guess; no game', 'none', 'either'], houses: [180, 'guess', 'World-e6'], map: [10, 'guess'], sitting: [6, 'measured'], uses: [3, 'measured'], asks: [6, 'measured'], places: [walked ? walked * 2 : Math.round((PLACES[l] ?? rows.length) * 2.1), 'measured: 1.6 a walk, 0.5 for its pictures'], pictures: [Math.max(3, Math.round(rows.length * 2 * 6.6 / 60)), 'measured: 6.6 s a picture'], hand: [Math.max(10, rows.length * 4), 'guess: 4 a row'], ways: [Math.max(5, rows.length * 3), 'guess: 3 a row'], festivals: [6, 'measured'], people: [30, 'guess', undefined, 'either'], trade: [Math.max(20, rows.length), 'guess: 1 a row'], sit: [Math.max(10, rows.length), 'guess: 1 a row'], fights: [Math.max(15, rows.length * 2), 'guess: 2 a row'], lasting: [20, 'guess'] }[what] ?? [rows.length * 3, 'guess: 3 a row']
  if (l === 'any' && what !== 'pictures') return { min: rows.length * 2, sure: 'guess: 2 a row, spread over many lands', pack: 'World-e6', pc: 'either' }
  return { min: t[0], sure: t[1], pack: t[2] ?? pack, pc: t[3] ?? pc }
}
/** What a picture has to show and where it stands: the thing that proof-views.txt aims at for the row, its spot from the layout, and the name of the view. */
const views = new Map(), spots = {}; { let up = []; for (const x of fs.readFileSync(at('proof-views.txt'), 'utf8').split(/\r?\n/)) { const m = /^# ([ES]\d\S*) /.exec(x), v = /^(\w+)-(\w+)-(\w+)-(\d+)-a /.exec(x); if (m) up.push(m[1]); else if (v) { for (const id of up) if (!views.has(id)) views.set(id, v); up = [] } } }
function spot(land, name, thing) {
  const w = (spots[land] ??= JSON.parse(fs.readFileSync(path.join(here, '../../../shared/world/spots/' + land + '.json'), 'utf8')).places)[name]; if (!w) return null
  const u = w.run ?? {}, of = (x) => { const d = x?.day?.find((y) => y.at || y.walk), a = x?.at ?? x?.line ?? d?.at ?? d?.walk; return Array.isArray(a?.[0]) ? a[0] : a }
  return thing === 'whole' ? w.at : of(u.things?.[thing] ?? u.marks?.[thing] ?? u.stops?.[thing] ?? ['people', 'eyes', 'beasts', 'changed', 'motions', 'rides'].flatMap((k) => u[k] ?? []).find((x) => (x.id ?? x.piece) === thing)) ?? null
}
function shows(o) {
  const v = views.get(o.r.id), w = how[o.r.id] ?? {}, named = (w.pages ?? w.tasks ?? w.works ?? [])[0], [land, name, thing] = v ? [v[1], v[2], v[3]] : named ? named.split(/[:.]/) : []
  const a = land && spots[land] !== null ? spot(land, name, thing) : null, where = a ? ` at ${a.map((n) => Math.round(n)).join('/')}` : ''
  return !thing ? 'no thing named: read the row before going there' : thing === 'whole' ? `the place ${name}${where}, by day at ${v[4]}: the thing itself is not named, so read the row before going there` : `${name}.${thing}${where}${v ? `, view ${v[0].trim().slice(0, -2)}` : ', no view made yet'}`
}
const HOW = { tests: 'one Vitest run of the files that the rows name, one worker, no build at the same time', houses: '`play.sh houses` (rooms -each -shots), then `-pages` for bench and counter', map: '`-savecheck map` at every depth', sitting: 'the next sitting: `test-account.mjs next` or `ready`, then `tasks`', uses: '`places -use` on the newest account of the land, twice', asks: '`places -use -asks -pagepics`, on the newest account of the land', places: '`play-places.mjs run <land>`, `views-inside.mjs`, then `judge`', pictures: '`views` with proof-views.txt and what stands in the rows, on the account that played the land', hand: 'by hand, or a new line in a check: no run does it yet', ways: '`road -route`, or by hand', festivals: 'the festival sitting (`-wallday`)', people: '`last-followed`, `dusk-round`, `life`', trade: '`newwords` and the asking tour, then by hand', sit: 'by hand; `last-sageseat` shows one', fights: '`last-bouts`, `FightTour`', lasting: 'with set-up saves' }
const runs = Object.entries(g.run ?? {}).map(([n, v]) => ({ n, v })), pics = {}; for (const v of Object.values(g.picture ?? {})) for (const o of v) (pics[/^old fault/.test(o.s[1]) ? 'old faults' : o.s[1].split(', ')[1] ?? 'any'] ??= []).push(o)
for (const l in pics) runs.push({ n: 'pictures-' + l, v: pics[l] })
for (const r of runs) Object.assign(r, plan(r.n, r.v), { each: 0 }), (r.each = r.v.length / r.min)
runs.sort((a, b) => b.each - a.each)
const KIND = { exists: 'Results that are only on the second PC, or here and not read yet (named below)', run: 'One run that closes many', picture: 'One picture', build: 'A build first', owner: 'The owner', unclear: 'Unclear' }, ids = (v) => v.map((o) => o.r.id).join(', ')
if (args.includes('--write')) fs.writeFileSync(at('TO-FRIDAY.md'), `# What closes each open row, until Friday 1 January, 2:00

Made by \`node docs/world-plan/finish/to-friday.mjs --write\`; do not edit. Sorted by script from each row's \`next\`; what that did not say was sorted by reading (\`to-friday-hand.json\`). It says what a row waits for, not that the run will prove it: a run can fail, a guess can go wrong, and every row is still judged one by one.

| Closed by | Rows |
| --- | --- |
${Object.keys(KIND).filter((k) => size(k)).map((k) => `| ${KIND[k]} | ${size(k)} |`).join('\n')}
| **Open together** | **${rows.length}** |

## Runs, the most rows for a minute first

The rows are the most that a run can close. A sitting ends only the tasks whose day, weather and turn have come. Soul Valley, the Marsh and the Wilds wait for World-e6.

| Run | Rows | Minutes | Rows a minute | PC | Pack | Minutes are |
| --- | --- | --- | --- | --- | --- | --- |
${runs.map((r) => `| ${r.n} | ${r.v.length} | ${r.min} | ${r.each.toFixed(1)} | ${r.pc} | ${r.pack} | ${r.sure} |`).join('\n')}

How each is played:

${Object.entries(HOW).map(([k, v]) => `- **${k}**: ${v}`).join('\n')}

## Pictures: the thing and its spot

${Object.values(g.picture ?? {}).flat().map((o) => `- ${o.r.id} (${o.r.ask.slice(0, 80)}): ${shows(o)}`).join('\n')}

## No game needed

${Object.entries(g.exists ?? {}).map(([n, v]) => `- **${n}** (${v.length}): ${ids(v)}`).join('\n')}

## Builds

New Blender pieces (to be named by Thursday, 9:00): ${rows.filter((x) => /Blender|new piece|carve|gallery at rock/i.test(x.next ?? '')).map((x) => x.id).join(', ')}. All were set down for after Thursday before.

${Object.entries(g.build ?? {}).map(([n, v]) => `**${n}** (${v.length})\n\n${v.map((o) => `- ${o.r.id}: ${o.r.ask.slice(0, 90)} | ${(o.r.next ?? '').slice(0, 170)}`).join('\n')}`).join('\n\n')}

## The owner

${Object.entries(g.owner ?? {}).map(([n, v]) => `**${n}** (${v.length})\n\n${v.map((o) => `- ${o.r.id}: ${o.r.ask.slice(0, 90)} | ${(o.r.next ?? '').slice(0, 170)}`).join('\n')}`).join('\n\n')}
${size('unclear') ? `\n## Unclear\n\n${Object.entries(g.unclear).map(([n, v]) => `- ${n}: ${ids(v)}`).join('\n')}\n` : ''}
## The rows of each run

${runs.map((r) => `- **${r.n}**: ${ids(r.v)}`).join('\n')}
`)
console.log('\nfirst runs:'); for (const r of runs.slice(0, 14)) console.log(`${r.n}: ${r.v.length} rows, ${r.min} min, ${r.pc} PC, ${r.pack}`)
export { out, g, runs }
