// A test cultivator between two sittings of the tour that plays (patches/tour-goes-round). Only for the folders of our own runs.
//   node docs/world-plan/finish/test-account.mjs <account folder> ready <land>
//        gives them what that land's tasks ask for: its sect and a high rank in it, the crafts, a beast to ride, the goods that are handed over
//   node docs/world-plan/finish/test-account.mjs <account folder> stock <land>
//        for the tour that uses pages (-use, -asks): every craft at level 30 or more, and 60 of what orders, benches and beds ask for. Before it, 72 of the pages
//        of World-e4 could only be looked at, because a bed wanted Farming 6 or an order wanted rope.
//   node docs/world-plan/finish/test-account.mjs <account folder> words <land>
//        for the check of the new words (-only newwords), whichever land is named: what the account has borrowed is brought back, for the game lends three things and
//        no more; the tasks after which Heronwatch, Reed Landing and the Borrowers' Market lend anything are given; and Azure's town has known them for six days
//   node docs/world-plan/finish/test-account.mjs <account folder> houses <land>
//        for the round of the houses that clicks every button (-savecheck rooms -pages -press): known 12 days in every town of the land, rank 5 in the sect that
//        holds it, a million stones and the goods, so that nothing is shut. A stranger is the same account without this.
//   node docs/world-plan/finish/test-account.mjs <account folder> deeds <land> [on]
//        for the check that does things once (-only newdeeds), whichever land is named: nothing in the making, nothing borrowed, almost a stranger in Azure's town,
//        100,000 stones and the goods for every order. The tasks it plays are put back to not done, those before them are given. Then the day on which the
//        most of it is open is chosen, and the time until then goes by as the game opens the save: start the game within a quarter of an hour.
//        "on" is for each sitting after the first: it keeps what is in the making and what was played (newdeeds-played.txt), and lets the days go by.
//   node docs/world-plan/finish/test-account.mjs <account folder> next <land> [days, 30] [--engine <engine.js>]
//        "they were away since": looks up to 30 days of the game ahead, takes the day on which most of what is left is offered, and puts the save's last
//        moment back by that much. The game itself lets the time go by when it opens the save (at most 60 days). Says 0 when nothing is left to wait for.
//        stock and next also take --fetch: what will be finished in the making when the game opens the save goes into the ring, and its place is free. The game lets
//        four things be made at a time, so without it a second run is told "You have 4 things being made already" and orders nothing. What is not finished stays,
//        and so does what was pledged. An order takes real hours (1 to 16), so right after another run nothing is finished: --fetch all takes what is unfinished
//        off the list as well, and gives nothing for it. It is no proof of fetching: a row that asks for that wants a run in which the tour fetches it.
//   node docs/world-plan/finish/test-account.mjs <account folder> festivals <land>
//        changes nothing: the dates to give the tour as -wallday (patches/tour-on-a-festival), and what is only there then
// It touches nobody's cultivator but one called "(test)", keeps the save as it was beside it (slot0.before.json), and marks the save as edited, as it is:
// such a save is never ranked.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { pathToFileURL } from 'node:url'
import { EYE_AT } from '../../../src/data/steamWorks.ts'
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
  // What only opens to somebody who can tell one thing from another (ten right at three a day is four days of looking). The tour opens that page and answers nothing,
  // so five tasks of three lands were never offered to it: the pale lotus, Old Sunken-Eye's bank, the one with your coat, the moth market's shelf, the stack of crates.
  for (const x of SPOTS.values()) if (own(x.id)) for (const y of [...x.people, ...x.things]) if (y.offers?.length) for (const u of y.hidden?.until ?? []) if (u.eye) {
    const had = s.kept.world.eyes[u.eye] ?? { right: 0, seen: 0 }, want = EYE_AT[u.of - 1]; if (had.right < want) { s.kept.world.eyes[u.eye] = { ...had, right: want, seen: had.seen + want - had.right }; given.push(`eye ${u.eye}`) }
  }
  if (given.length) said.push(`given beforehand: ${given.join(' ')}`)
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

/** What is finished by the time the game opens the save, put into the ring and off the list. One that came out fine brings one more, never a better grade. */
export function fetchMade(s, all = false) {
  const w = s.kept.world, then = s.time.worldSec + Math.max(0, Date.now() - s.lastUpdate) / 1000
  const ready = w.orders.filter((o) => o.maker !== 'house.pledges' && o.since + o.hours * 3600 <= then)
  for (const o of ready) s.bank[o.what] = (s.bank[o.what] ?? 0) + o.n + (o.fine ? 1 : 0)
  w.orders = w.orders.filter((o) => !ready.includes(o))
  const off = all ? w.orders.filter((o) => o.maker !== 'house.pledges') : []
  w.orders = w.orders.filter((o) => !off.includes(o))
  if (ready.length || off.length) s.edited = true
  return `fetched ${ready.length}: ${ready.map((o) => `${o.what} (${o.maker})`).join(', ') || 'nothing was finished'}; ${off.length} unfinished taken off; ${w.orders.length} still on the list`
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

/** What -only newdeeds plays out, by the name it writes down when it is played (LastLandsTour.NewDeeds.cs), and what has to be done before any of it is offered. */
export const DEED_TASKS = {
  slowPosts: 'azureFoothills:azureTrial.slowPosts', oddPosts: 'azureFoothills:azureTrial.oddPosts', quickPosts: 'azureFoothills:azureTrial.quickPosts', redWindfall: 'redDust:arrowOrchard.windfall', nightInTheStable: 'redDust:townCaravanRest.boarder',
  stripInTheWindow: 'redDust:townRedDustCity.strip', boxInTheVault: 'redDust:ironAbacusHall.box', lettingOut: 'frostpeak:townWarmwater.plug', fieldLunch: 'willowmere:townPaddyford.lunch', loadTheCart: 'willowmere:townPaddyford.sheaves',
  dressTheStone: 'willowmere:townMillrace.dress', eelSupper: 'willowmere:townReedLanding.supper', supperOfRazors: 'leviathanCoast:townSaltgrass.supper', atHerFeet: 'venomJungle:townSaltvine.feet', doorInLine: 'venomJungle:tombWithItsDoorOutside.line',
  throughTheDoor: 'venomJungle:beastHead.audience', lampsOfTheGuests: 'soulValley:townLanternRest.mend', shardThatSweats: 'mirageSands:townPottersShade.shard', theGoodColumn: 'blackwindMarsh:moonPiles.column', greyToWhite: 'emberWastes:townSaltash.boil',
}
const DEED_AFTER = ['blackwindMarsh:quietLoomHouse.signs', 'redDust:zhuoFamilyVinegarCourt.turn', 'leviathanCoast:townRibstead.healed', 'thousandIsles:townNetmend.hole', 'southernWilds:hallOfSharedBreath.chosen', 'soulValley:lampMirror.face']
const DEED_GOODS = ['hand_net', 'moon_koi', 'whale_bone', 'mud_eel', 'venomfin', 'ember_ginseng'], WEAVER = 'blackwindMarsh:quietLoomHouse.baosi', GROUNDS = ['teahouse.house.teaQuestion', 'sect.house.elderHour'].map((x) => `azureFoothills:room.azureFoothills.${x}`)
/** One is in one sect at a time, so each sitting has the sect of the first of these that has not been played. */
const DEED_SECTS = [['theGoodColumn', 'bloodMoon'], ['elderHour', 'azureCloud'], ['throughTheDoor', 'myriadBeast']]
/** What the round of the houses wants that clicks every button (-savecheck rooms -pages -press): nothing is shut for want of days known, rank, goods, craft or stones. */
const HOUSE_GOODS = ['candle', 'venom_extract', 'jade_ginseng', 'talisman_paper', 'spirit_ink', 'forge_ash', 'beast_feed', 'bamboo_arrow', 'wolf_pelt', 'roast_beast_meat', 'spirit_rice', 'cloud_pine', 'peach_wood', 'spirit_wood', 'spirit_thread']
export function houses(s, land) {
  const day = Math.floor(s.time.worldSec / DAY), given = [], w = s.kept.world, off = w.orders.length, lent = w.loans.length; w.orders = []; w.loans = []; stock(s); for (const k of Object.values(s.skills)) k.xp = Math.max(k.xp, xpForLevel(40)); s.spiritStones = Math.max(s.spiritStones, 1e6)
  const goods = HOUSE_GOODS; for (const id of goods) s.bank[id] = Math.max(s.bank[id] ?? 0, 60)
  // Every town and village that has a place of its own is one in which the houses ask how many days one is known.
  const towns = new Set([land, ...[...SPOTS.keys()].filter((id) => id.startsWith(land + ':town')).map((id) => id.slice(land.length + 1))]); for (const town of towns) { const id = `${land}:room.${town}.homes`; s.known.people[id] = { met: 12, day: day - 1 } }
  given.push(`known 12 days in ${towns.size} towns of ${land}`); const sect = SECT[land]; if (sect) { s.sect.id = sect; s.sect.rank = 5; given.push(`of ${sect}, rank 5`) }
  s.edited = true; return { said: `${off} orders and ${lent} borrowed things taken off; ${given.join('; ')}; 60 each of ${goods.length} goods more`, given }
}

export function deeds(s, on, played = new Set()) {
  const said = [], given = [], w = s.kept.world, day = Math.floor(s.time.worldSec / DAY), task = (id) => TASKS.find((t) => t.id === id)
  const know = (id, met) => { if ((s.known.people[id]?.met ?? 0) !== met) given.push(`known ${met} days: ${id}`); s.known.people[id] = { met, day: Math.min(day, s.known.people[id]?.day ?? day) - 1 } }
  if (!on) {
    said.push(`${w.orders.length} orders and pledges and ${w.loans.length} borrowed things taken off`); w.orders = []; w.loans = []; s.spiritStones = 1e5
    // Played before, they could not all be played again: they are put back to not done, with what was answered.
    let back = 0; for (const id of Object.values(DEED_TASKS)) { if (s.known.steps[id]) back++; for (const o of [s.known.steps, s.known.chose, s.known.people]) for (const k of Object.keys(o)) if (k === id || k.startsWith(id + '.')) delete o[k] }
    s.known.doing = null; said.push(`${back} tasks put back to not done`)
    for (const k of GROUNDS) delete w.grounds[k]
    const before = new Set([...DEED_AFTER, ...Object.values(DEED_TASKS).flatMap((id) => task(id).when?.done ?? [])])
    for (const id of before) { const t = task(id); if (!Object.values(DEED_TASKS).includes(id) && !isDone(s.known.steps, t)) { s.known.steps[id] = t.parts.length; given.push(id) } }
    stock(s); for (const id of DEED_GOODS) s.bank[id] = Math.max(s.bank[id] ?? 0, 60)
    if ((s.known.people[WEAVER]?.met ?? 0) < 2) know(WEAVER, 2)
  }
  // Fewer than six days: the furnace is for hire, the clerk already lends. From the second sitting on they are known, and may stay to supper.
  know(HOMES, on ? 6 : 4)
  delete s.known.people['ground.deeper'] // one thing becomes clear on a real day, and two sittings of the check may be on the same one
  const [, sect] = DEED_SECTS.find(([n]) => !played.has(n)) ?? DEED_SECTS[0]; if (s.sect.id !== sect || s.sect.rank < 5) { s.sect.id = sect; s.sect.rank = 5; given.push(`of ${sect}, rank 5`) } said.push(`of ${sect}, rank 5`)
  // The day on which the most is open: what comes round every so many days, what wants a season, what will be ready to fetch.
  const waits = Object.entries(DEED_TASKS).filter(([n]) => !played.has(n)).map(([, id]) => task(id)).filter((t) => t.when?.every || t.when?.season)
  const open = (t, d) => (!t.when.every || d % t.when.every.days === t.when.every.on) && (!t.when.season || ['spring', 'summer', 'autumn', 'winter'][Math.floor(((d * DAY) / 240 / 30 % 12) / 3)] === t.when.season)
  let best = { d: day + 1, n: -1 }
  for (let d = day + 1; d < day + 59; d++) { const n = waits.filter((t) => open(t, d)).length + w.orders.filter((o) => o.since + o.hours * 3600 <= d * DAY).length; if (n > best.n) best = { d, n } }
  s.lastUpdate = Date.now() - (best.d * DAY + 60 - s.time.worldSec) * 1000
  said.push(`${best.d - day} days go by, to day ${best.d}: ${waits.filter((t) => open(t, best.d)).map((t) => t.id).join(' ') || 'nothing that keeps days'} open`)
  s.edited = true
  return { said: said.join('; '), given }
}

/** What -only errands wants (errands-e8.txt): nothing ordered or borrowed yet, what the lenders and makers ask for done, the goods in the bag, and the wet shard kept and not yet shown. */
export function errands(s, sect) {
  const a = words(s), given = [...a.given], off = s.kept.world.orders.length; s.kept.world.orders = []
  for (const id of [...DEED_AFTER, 'mirageSands:townPottersShade.jar', DEED_TASKS.shardThatSweats]) { const t = TASKS.find((x) => x.id === id); if (!isDone(s.known.steps, t)) { s.known.steps[id] = t.parts.length; given.push(id) } }
  stock(s); for (const id of ['hand_net', 'whale_bone', 'spirit_rice']) s.bank[id] = Math.max(s.bank[id] ?? 0, 60); s.spiritStones = Math.max(s.spiritStones, 1e5)
  const day = Math.floor(s.time.worldSec / DAY); s.known.people[WEAVER] = { met: Math.max(4, s.known.people[WEAVER]?.met ?? 0), day: day - 1 }
  if (sect) { s.sect.id = sect; s.sect.rank = 5; given.push(`of ${sect}, rank 5`) }
  s.edited = true; return { said: `${a.said}; ${off} orders taken off; given: ${given.join(' ')}`, given }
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
  if (how === 'ready' || how === 'words' || how === 'deeds' || how === 'houses' || how === 'errands') {
    const was = path.join(dir, 'newdeeds-played.txt'), again = how === 'deeds' && n === 'on'; if (how === 'deeds' && !again) fs.rmSync(was, { force: true })
    const r = how === 'errands' ? errands(s, n) : how === 'houses' ? houses(s, land) : how === 'words' ? words(s) : how === 'deeds' ? deeds(s, again, new Set(fs.existsSync(was) ? fs.readFileSync(was, 'utf8').split(/\r?\n/).filter(Boolean) : [])) : ready(s, land), f = path.join(dir, 'plain.json'), p = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { done: [] }; p.given = [...new Set([...(p.given ?? []), ...r.given])]; fs.writeFileSync(f, JSON.stringify(p)); console.log(r.said)
  }
  else if (how === 'stock') console.log(stock(s))
  else if (how === 'next') {
    const b = next(s, land, /^\d+$/.test(n ?? '') ? +n : 30, i > 0 ? process.argv[i + 1] : 'F:/AscendantDao-expansion/Builds/World-e2/AscendantDao_Data/StreamingAssets/engine/engine.js')
    console.log(b.days, b.days ? `days away; ${b.open.length} tasks can be taken up then` : 'nothing left that another day would open')
  } else if (how === 'festivals') { for (const f of festivals(land)) console.log(f.day, f.festival, f.tasks.join(' ')); process.exit() } else throw new Error('ready, stock, words, deeds, houses, errands, next or festivals?')
  if (process.argv.includes('--fetch')) { if (how === 'stock' || how === 'next') console.log(fetchMade(s, process.argv[process.argv.indexOf('--fetch') + 1] === 'all')); else throw new Error('--fetch goes with stock or next. Nothing was changed.') }
  delete s.csum // it was right for the save as it was; the mark "edited" says the rest
  fs.writeFileSync(file, JSON.stringify(row))
}
