// A test cultivator between two sittings of the tour that plays (patches/tour-goes-round). Only for the folders of our own runs.
//   node docs/world-plan/finish/test-account.mjs <account folder> ready <land>
//        gives them what that land's tasks ask for: its sect and a high rank in it, the crafts, a beast to ride, the goods that are handed over
//   node docs/world-plan/finish/test-account.mjs <account folder> stock <land>
//        for the tour that uses pages (-use, -asks): every craft at level 30 or more, and 60 of what orders, benches and beds ask for. Before it, 72 of the pages
//        of World-e4 could only be looked at, because a bed wanted Farming 6 or an order wanted rope.
//   node docs/world-plan/finish/test-account.mjs <account folder> words <land>
//        for the check of the new words (-only newwords), whichever land is named: what the account has borrowed is brought back, for the game lends three things and
//        no more; the tasks after which Heronwatch, Reed Landing and the Borrowers' Market lend anything are given; and Azure's town has known them for six days
//   node docs/world-plan/finish/test-account.mjs <account folder> next <land> [days, 30] [--engine <engine.js>]
//        "they were away since": looks up to 30 days of the game ahead, takes the day on which most of what is left is offered, and puts the save's last
//        moment back by that much. The game itself lets the time go by when it opens the save (at most 60 days). Says 0 when nothing is left to wait for.
//   node docs/world-plan/finish/test-account.mjs <account folder> festivals <land>
//        changes nothing: the dates to give the tour as -wallday (patches/tour-on-a-festival), and what is only there then
// It touches nobody's cultivator but one called "(test)", keeps the save as it was beside it (slot0.before.json), and marks the save as edited, as it is:
// such a save is never ranked.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { pathToFileURL } from 'node:url'
import { PIECES, PIECES_A_RANK } from '../../../src/data/steamCrafts.ts'
import { xpForLevel } from '../../../src/engine/xp.ts'

const DAY = 1440, HOURS = [6.5, 9.5, 12.5, 15.5, 18.5, 21.5, 0.5, 3.5, 4.5, 7.5, 17.5, 20.5, 22.5] // seconds of a day of the walk; the hours at which the tour comes by
const SECT = { azureFoothills: 'azureCloud', blackwindMarsh: 'bloodMoon', emberWastes: 'hundredPills', frostpeak: 'heavenlyThunder', soulValley: 'nineStar', venomJungle: 'myriadBeast' }
const text = fs.readFileSync(new URL('../../../src/steam/spots/shipped.ts', import.meta.url), 'utf8')
const part = (n) => { const i = text.indexOf('export const ' + n), a = text.indexOf('String.raw`', i) + 11; return JSON.parse(text.slice(a, text.indexOf('`)', a))) }
export const TASKS = part('SHIPPED_TASKS')
export const isDone = (steps, t) => (steps[t.id] ?? 0) >= t.parts.length

const SPOTS = new Map(part('SHIPPED_SPOTS').map((s) => [s.id, s]))

/** What the land's tasks ask of somebody, given to them. */
export function ready(s, land) {
  const mine = TASKS.filter((t) => t.id.startsWith(land + ':')), said = [], own = (id) => id.startsWith(land + ':')
  // What this land waits for in another: that task as done, that talk as heard. They are no proof of anything, so they are handed back by name (plain.json, `given`).
  const given = []
  for (const t of mine) for (const id of t.when?.done ?? []) { const o = !own(id) && TASKS.find((x) => x.id === id); if (o && !isDone(s.known.steps, o)) { s.known.steps[id] = o.parts.length; given.push(id) } }
  for (const x of SPOTS.values()) if (own(x.id)) for (const y of [...x.people, ...x.things]) for (const u of y.hidden?.until ?? []) if (u.knows && !own(u.knows) && !s.kept.world.topics.includes(u.knows)) s.kept.world.topics.push(u.knows)
  if (given.length) said.push(`done elsewhere: ${given.join(' ')}`)
  if (SECT[land]) { s.sect.id = SECT[land]; s.sect.rank = 5; said.push(`of ${SECT[land]}, rank 5`) }
  for (const c of new Set(TASKS.map((t) => t.when?.craft?.is).filter(Boolean))) {
    s.known.steps[`craft.${c}`] = 1
    for (const p of PIECES.filter((x) => x.craft === c).slice(0, 3 * PIECES_A_RANK)) s.known.steps[`made.${p.id}`] = 1
  }
  const goods = new Set()
  for (const t of mine) for (const g of [...t.parts.flatMap((p) => (p.is === 'give' ? p.gives.flat() : [])), ...(t.order?.wants ?? [])]) { s.bank[g.itemId] = Math.max(s.bank[g.itemId] ?? 0, 60); goods.add(g.itemId) }
  // What is lent elsewhere and wanted here: a lamp for the hole, a coat for the high track.
  const works = fs.readFileSync(new URL('../../../src/steam/works/shipped.ts', import.meta.url), 'utf8'), day = Math.floor(s.time.worldSec / DAY)
  for (const x of SPOTS.values()) if (x.id.startsWith(land + ':')) for (const y of [...x.people, ...x.things]) for (const u of y.hidden?.until ?? []) if (u.lent && !s.kept.world.loans.some((l) => l.thing === u.lent)) {
    const head = works.slice(0, works.indexOf(`"id":"${u.lent}"`)), lender = head.slice(head.lastIndexOf('"things":')- 4000).match(/"id":"([^"]+)"(?=[^{}]*"things":\[)/g)?.at(-1)?.slice(6, -1)
    if (lender) { s.kept.world.loans.push({ lender, thing: u.lent, day }); said.push(`lent: ${u.lent}`) }
  }
  said.push(`${goods.size} kinds of goods, 60 of each`)
  s.edited = true
  return { said: said.join('; '), given }
}

/** What the pages of World-e4 asked for and the readied cultivators did not have (places-uses.txt, "you have"). */
const STOCK = ('spirit_grass dew_lotus beeswax spirit_thread spirit_wood spirit_rice blue_clay thin_cane bloodvine iron_ore beast_meat pale_honey jade wolf_pelt jade_ginseng copper_ore twisted_rope forge_ash frost_orchid '
  + 'rabbit_fur lake_reed pine_resin rice_vinegar willow_perch ironwood xuan_sheet cinnabar spirit_ink flame_lily iron_ingot pine_soot_inkstick array_flag purple_bamboo serpent_gall spider_silk copper_ingot spirit_stone_shard '
  + 'spirit_clay blood_essence beast_core_1 thunderwood_bark toad_venom venom_extract soul_calming_orchid clear_honey pitch talisman_paper spring_silt').split(' ')
export function stock(s) {
  let raised = 0
  for (const k of Object.values(s.skills)) if (k.xp < xpForLevel(30)) { k.xp = xpForLevel(30); raised++ }
  for (const id of STOCK) s.bank[id] = Math.max(s.bank[id] ?? 0, 60)
  s.edited = true
  return `${raised} crafts raised to level 30; 60 each of ${STOCK.length} goods`
}

/** What -only newwords wants of an account. The tasks are no proof of anything, so they are handed back by name (plain.json, `given`). */
const LENDS_AFTER = ['willowmere:heronwatch.nets', 'willowmere:townReedLanding.eels', 'soulValley:borrowersMarket.loan'], HOMES = 'azureFoothills:room.azureFoothills.homes'
export function words(s) {
  const had = s.kept.world.loans.length, given = [], day = Math.floor(s.time.worldSec / DAY)
  s.kept.world.loans = []
  for (const id of LENDS_AFTER) { const t = TASKS.find((x) => x.id === id); if (!isDone(s.known.steps, t)) { s.known.steps[id] = t.parts.length; given.push(id) } }
  if ((s.known.people[HOMES]?.met ?? 0) < 6) s.known.people[HOMES] = { met: 6, day: day - 1 }
  s.edited = true
  return { said: `${had} borrowed things brought back; done: ${given.join(' ') || 'nothing more'}; known in Azure's town`, given }
}

/** The pack's own engine, on a clock that can be put on. */
export function engineAt(file) {
  let on = 0
  const D = class extends Date { constructor(...a) { if (a.length) super(...a); else super(Date.now() + on) } static now() { return Date.now() + on } }
  const c = vm.createContext({ console, Date: D, TextEncoder, TextDecoder, URL, crypto, structuredClone }); c.globalThis = c
  vm.runInContext(fs.readFileSync(file, 'utf8') + '\n;globalThis.E=AscendantEngine', c)
  return { E: c.E, put: (ms) => { on = ms } }
}
/** The land's open tasks that somebody or something offers at one of the tour's hours, and that can be taken up then, by the engine's own word. */
function openNow(E, land) {
  const steps = JSON.parse(E.stateJson()).known.steps, out = new Set()
  for (const h of HOURS) for (const p of JSON.parse(E.changed(land, h)).places) {
    const s = SPOTS.get(p.id), there = new Set([...p.people.map((x) => x.id), ...p.things])
    for (const x of [...s.people, ...s.things]) if (there.has(x.id)) for (const id of x.offers ?? []) {
      const t = TASKS.find((y) => y.id === id); if (t && !out.has(id) && !isDone(steps, t) && !JSON.parse(E.beside('task', `${id}@${h}`))?.under) out.add(id)
    }
  }
  return [...out]
}
export function next(s, land, most, file) {
  const { E } = engineAt(file); let raw = JSON.stringify(s), best = { days: 0, open: [] }
  for (let d = 1; d <= most; d++) { // one day at a time, each from the one before
    const x = JSON.parse(raw); x.lastUpdate = Date.now() - (DAY + (d === 1 ? 60 : 0)) * 1000
    E.open(JSON.stringify(x)); while (E.catchUp(1000) < 1); raw = E.stateJson()
    const open = openNow(E, land); if (open.length > best.open.length) best = { days: d, open }
  }
  if (best.days) { s.lastUpdate = Date.now() - (best.days * DAY + 60) * 1000; s.edited = true }
  return best
}

/** The festivals of the real calendar on which the land has something that is there on no other day, with the next date of each (data/festivals.ts). */
export function festivals(land, from = Date.now()) {
  const living = fs.readFileSync(new URL('../../../src/steam/living/shipped.ts', import.meta.url), 'utf8'), dates = fs.readFileSync(new URL('../../../src/data/festivals.ts', import.meta.url), 'utf8')
  const on = new Map([...living.matchAll(/"id":"(\w+)"[^{}]*?"on":\{"festival":"(\w+)"/g)].map((m) => [m[1], m[2]])), out = {}
  for (const s of SPOTS.values()) if (s.id.startsWith(land + ':')) for (const x of [...s.people, ...s.things]) for (const u of x.hidden?.until ?? []) if (on.has(u.event)) (out[on.get(u.event)] ??= []).push(...(x.offers ?? []))
  const day = (f) => { for (const m of dates.matchAll(/^ {2}(20\d\d): \{(.*)\}/gm)) { const q = new RegExp(`${f}: \\[(\\d+), (\\d+)\\]`).exec(m[2]); const d = q && `${m[1]}-${q[1].padStart(2, '0')}-${q[2].padStart(2, '0')}`; if (d && Date.parse(d) > from) return d } }
  return Object.entries(out).filter(([, v]) => v.length).map(([f, v]) => ({ festival: f, day: day(f), tasks: v })).sort((a, b) => a.day < b.day ? -1 : 1)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [dir, how, land, n] = process.argv.slice(2), file = path.join(dir ?? '', 'slot0.json')
  const row = JSON.parse(fs.readFileSync(file, 'utf8')), s = row.data
  if (!/\(test\)$/.test(s?.player?.name ?? '')) throw new Error('This is not the test cultivator. Nothing was changed.')
  if (!TASKS.some((t) => t.id.startsWith(land + ':'))) throw new Error(`No land is called ${land}.`)
  fs.writeFileSync(path.join(dir, 'slot0.before.json'), JSON.stringify(row))
  // What was finished before anything was given: only that shows that a player gets there (close-from-saves.mjs keeps the two apart).
  if (!s.edited && how !== 'festivals') fs.writeFileSync(path.join(dir, 'plain.json'), JSON.stringify({ done: TASKS.filter((t) => isDone(s.known.steps, t)).map((t) => t.id) }))
  const i = process.argv.indexOf('--engine')
  if (how === 'ready' || how === 'words') { const r = how === 'words' ? words(s) : ready(s, land), f = path.join(dir, 'plain.json'), p = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { done: [] }; p.given = [...new Set([...(p.given ?? []), ...r.given])]; fs.writeFileSync(f, JSON.stringify(p)); console.log(r.said) }
  else if (how === 'stock') console.log(stock(s))
  else if (how === 'next') {
    const b = next(s, land, /^\d+$/.test(n ?? '') ? +n : 30, i > 0 ? process.argv[i + 1] : 'F:/AscendantDao-expansion/Builds/World-e2/AscendantDao_Data/StreamingAssets/engine/engine.js')
    console.log(b.days, b.days ? `days away; ${b.open.length} tasks can be taken up then` : 'nothing left that another day would open')
  } else if (how === 'festivals') { for (const f of festivals(land)) console.log(f.day, f.festival, f.tasks.join(' ')); process.exit() } else throw new Error('ready, stock, words, next or festivals?')
  delete s.csum // it was right for the save as it was; the mark "edited" says the rest
  fs.writeFileSync(file, JSON.stringify(row))
}
