#!/usr/bin/env node
// Writes docs/world-plan/read/<land>.md for the owner to read: every new place of a land, with what its people say, what can be
// looked at and what is done there, in the order somebody would meet it, and a line for a yes or changes at each place.
//
//   node scripts/spots-to-read.mjs            every land that has a file
//   node scripts/spots-to-read.mjs redDust    only that one
//   node scripts/spots-to-read.mjs rooms      what the things in ordinary buildings answer (src/steam/rooms/uses.ts)
//
// It never writes over an answer: a page with a tick or a written change in it is left as it is. The page of the two first
// lands' activities (TWO-LANDS-TO-READ.md) is tasks-to-read.mjs's, and is not touched here.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defsPage, moreAsk, moreWork } from './more-to-read.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'docs/world-plan/read';

/** An answer is a tick anywhere, or anything written after "changes:". */
export const answered = (page) => /\[\s*[^\s\]]+\s*\](?!\()|^(?:Owner|Whole land|All of them):.*changes:[^\S\n]*\S/m.test(page.replace(/\r/g, ''));

const clock = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const hours = (h) => `${clock(h[0])} to ${clock(h[1])}`;
const capital = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const small = (x) => x.replace(/^(The |An? (?=[a-z]))/, (t) => t.toLowerCase());
const dot = (x) => (/[.!?”]$/.test(x) ? x : `${x}.`);
const STANDING = ['a stranger', 'a known face', 'welcome', 'trusted', 'one of them'];
const RANKS = ['nobody', 'Helper', 'Apprentice', 'Hand', 'Trusted Hand'];
const SERVES = {
  market: 'the market', restaurant: 'the kitchen', teahouse: 'the teahouse', board: 'the request board', doctor: 'the doctor', union: 'the trade union', merchant: 'the travelling merchant',
  feast: 'the feast', auction: 'the auction', bed: 'a bed for the night', ferry: 'the boats', master: 'the hidden master', realm: 'a secret realm', dungeon: 'a dungeon', vein: 'a spirit vein', tribulation: 'the breakthrough', gu: 'Gu',
};

/** One land's page. `names`: what the game calls its items, arts, realms and Daos. */
export function landPage({ title, spots, tasks, places, words, names }) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const item = (id) => names.items[id] ?? id, realm = (n) => names.realms[n] ?? `realm ${n}`;
  const called = (id) => (byId.has(id) ? `“${byId.get(id).title}”` : id.includes(':') ? `something at ${words[id.slice(0, id.lastIndexOf('.'))]?.name ?? id}` : `“${id}”`);
  const things = (list) => list.map((x) => `${x.qty} ${item(x.itemId)}`).join(', ');

  const find = names.find ?? (() => undefined);
  const ask = (a, at) => {
    const spot = at.whole ?? at;
    const person = (id) => small(spot.people.find((p) => p.id === id)?.name ?? id);
    if ('met' in a) return a.days === 1 ? `once ${person(a.met)} knows you` : `after ${a.days} days of speaking with ${person(a.met)}`;
    if ('did' in a) return `after ${called(a.did)}`;
    if ('chose' in a) { const o = byId.get(a.chose)?.parts.findLast((p) => p.is === 'choose')?.options.find((x) => x.id === a.as); return `if you chose “${o?.label ?? a.as}” in ${called(a.chose)}`; }
    if ('read' in a) return `once you have looked at ${small(spot.things.find((x) => x.id === a.read)?.name ?? a.read)}`;
    if ('realm' in a) return `from ${realm(a.realm)}`;
    if ('sense' in a) return 'with a keen enough spiritual sense';
    if ('has' in a) return `with ${item(a.has)} in your ring`;
    if ('sect' in a) return `if you are of the ${names.sects?.[a.sect] ?? a.sect}`;
    if ('sectRank' in a) return `from ${names.ranks?.[a.sectRank] ?? `rank ${a.sectRank}`} in your sect`;
    if ('craft' in a) return `once you are ${RANKS[a.rank]} in ${a.craft}`;
    if ('made' in a) return `once you have made or done “${names.pieces?.[a.made] ?? a.made}”`;
    if ('owns' in a) return `once a ${a.owns} here is yours`;
    if ('used' in a) return `once you have brought out what you kept from ${called(a.used)}`;
    if ('set' in a) return `with ${a.of} keepsakes of one set`;
    const more = moreAsk(a, find, { ...names, tasks: (id) => byId.get(id) }, person);
    if (more) return more;
    return `when you are ${STANDING[a.standing]} here`;
  };
  const when = (l, spot) => [...(l.when ?? []).map((a) => ask(a, spot)), l.hours ? hours(l.hours) : '', l.sky ? `when it is ${l.sky.join(' or ')}` : ''].filter(Boolean).join(', ');
  const serves = (x) => (x.serves ?? []).map((k) => (k === 'trade' ? `a counter with ${(x.goods ?? []).map(item).join(', ')}` : SERVES[k] ?? k)).join('; ');

  const RAW = { blueClay: 'dig blue clay', thinCane: 'cut thin cane', lakeReed: 'cut reeds', mountainPlum: 'pick plums', pineResin: 'gather resin', spiritClay: 'dig humming clay' };
  const LEAVE = { hive: 'keep a hive', kiln: 'fire a kiln', jar: 'leave a jar of wine to age', pot: 'let down a crab pot' };
  const work = (w) => (w.is === 'craft' ? `${w.teaches ? 'learn and work at' : 'work at'} ${w.craft}` : w.is === 'leave' ? LEAVE[w.kind] : w.is === 'raw' ? RAW[w.raw] : { water: 'fill the stone cup', blessing: 'be blessed for an hour’s fishing', house: 'your own small house', boat: 'your own boat' }[w.is] ?? moreWork(w, find, names)) || w.is;
  /** What can be worked, left or kept there, with the words of a teacher. */
  const works = (x, spot) => (x.works ?? []).flatMap((w) => { const c = when(w, spot); return [`*You can:* ${w.label ? `${w.label} (${work(w)})` : work(w)}${c ? ` *(${c})*` : ''}.${w.says ? ` ${w.says}` : ''}`, '']; });
  const use = (u) => (u.is === 'thing' ? 'it is the thing itself, and you are given it' : u.is === 'show' ? `shown to ${u.to}: ${u.says}` : u.is === 'opens' ? `used at ${u.at}: ${u.says}` : u.is === 'shelf' ? `stands on your shelf at home: ${u.line}` : u.is === 'map' ? `marks ${u.name} on your map` : 'one of a set');

  const gains = (g) => [
    g.insight ? `a little insight into the ${names.daos[g.insight] ?? g.insight}` : '', g.body ? 'a body lesson' : '', g.art ? `the art ${names.arts[g.art] ?? g.art}` : '',
    g.item ? `${item(g.item)}, to keep` : '', g.karma ? `karma, ${g.karma > 0 ? '+' : '−'}${Math.abs(g.karma)}` : '', g.skill ? `a lesson in ${(names.skills?.[g.skill] ?? g.skill).toLowerCase()}` : '', g.recipe ? 'a recipe' : '', g.craft ? `a teacher in the craft of ${g.craft}` : '',
    g.topic ? `you know “${find('topics', g.topic)?.name ?? g.topic}” from then on` : '', g.piece ? 'a deed for the craft’s next rank' : '', g.blessing ? `a blessing for ${g.blessing}` : '',
  ].filter(Boolean);

  function task(t) {
    const w = t.when ?? {};
    const open = [
      w.realm ? `from ${realm(w.realm)}` : '', w.hours ? hours(w.hours) : '', w.sky ? `when it is ${w.sky.join(' or ')}` : '', w.every ? `every ${w.every.days} days` : '', w.sect ? `for the ${names.sects?.[w.sect] ?? w.sect}` : '', w.sectRank ? `from ${names.ranks?.[w.sectRank] ?? `rank ${w.sectRank}`} in your sect` : '', w.craft ? `for ${RANKS[w.craft.rank]} in ${w.craft.is}` : '',
      ...(w.done ?? []).map((id) => `after ${called(id)}`), w.unless ? `not after the answer “${w.unless.as}” in ${called(w.unless.chose)}` : '', t.again ? 'once a day' : 'only once',
    ].filter(Boolean).join(', ');
    const out = [`**${t.title}** (${open})`, '', ...t.asks.flatMap((x) => [x, ''])];
    const lines = t.parts.flatMap((p, i) => {
      const head = `${t.parts.length > 1 ? `${i + 1}. ` : ''}${p.nextDay ? '(another day) ' : ''}${p.says ?? ''}`.trim();
      const wrong = (x) => `   - *If it goes wrong:* ${x}`;
      if (p.is === 'marks') {
        const told = [...p.marks.filter((m) => m.says).map((m) => `   - ${m.says}`), ...[...new Set(Object.values(p.spoilt ?? {}))].map(wrong)];
        return p.says || p.within || told.length ? [`${head}${p.within ? ` (within ${p.within} seconds)` : ''}`.trim(), ...told] : [];
      }
      if (p.is === 'choose') return [head, ...p.options.map((o) => `   - **${dot(o.label)}** ${o.says ?? ''}`.trimEnd())];
      if (p.is === 'solve') return [head, `   - *The answer:* ${p.right.map((r) => p.turns.find((x) => x.id === r)?.label.toLowerCase()).join(', ')}.`, wrong(p.wrong)];
      if (p.is === 'guess') return [`${head} (${p.tries} ${p.tries === 1 ? 'try' : 'tries'}, another answer each day)`.trim(), ...p.among.map((x) => `   - **${x.label}${x.tell ? ':**' : '**'} ${x.tell ?? ''}`.trimEnd()), wrong(p.wrong)];
      return [`${head} (it takes ${p.gives.map(things).join(', or ')})`.trim()];
    }).filter(Boolean);
    if (lines.length) out.push(...lines, '');
    if (t.course) out.push(t.course.by === 'time' ? '*Run again and again; your best time is written down.*' : '*Again and again; how far you came is written down, and coming down is no failure.*', '', ...t.course.tiers.map((x) => `- **${x.name}:** ${t.course.by === 'time' ? `within ${x.within} seconds` : `${x.marks} of ${t.parts[0].marks.length}`}${x.gives ? `, once: ${gains(x.gives).join('; ')}` : ''}.`), '');
    if (t.end) out.push(`*At the end:* ${t.end}`, '');
    if (t.later?.asks) out.push(`*From the second time on, first:* ${t.later.asks.join(' ')}`, '');
    if (t.later?.ends) out.push(`*And at the end, by the day:* ${t.later.ends.map((x) => x || '(only the pay)').join(' / ')}`, '');
    const get = [
      t.order ? `the pay of a delivery${t.order.wants ? `, for ${things(t.order.wants)} of your own` : ''}` : '', t.owns ? `a ${t.owns} of your own` : '',
      t.pay ? ('stones' in t.pay ? `${t.pay.stones} spirit stones` : `1 ${item(t.pay.itemId)}`) : '', ...gains(t.gives ?? {}),
      ...Object.entries(t.givesBy ?? {}).map(([k, g]) => `for “${t.parts.findLast((p) => p.is === 'choose')?.options.find((o) => o.id === k)?.label ?? k}”, ${gains(g).join(' and ')}`),
    ].filter(Boolean);
    if (get.length) out.push(`*Gives:* ${get.join('; ')}.`, '');
    if (t.keep) out.push(`*Kept:* ${typeof t.keep === 'string' ? t.keep : [...new Set(Object.values(t.keep))].join('; or ')}.`, '');
    if (t.use) out.push(...(typeof t.use.is === 'string' ? [t.use] : Object.values(t.use)).flatMap((u) => [`*It is good for something:* ${dot(use(u))}`, '']));
    return out;
  }

  const out = [
    `# ${title}: to read`, '',
    `${spots.length} ${spots.length === 1 ? 'place' : 'places'} and ${tasks.length} things to do. These are drafts: none of it is in the game, and nothing goes in until you say yes.`, '',
    'At each place write an x in `yes`, or what you want different after `changes:`. A place left blank stays out. If you like the whole land, tick only the line below.', '',
    'Whole land: [ ] yes  [ ] changes:', '',
  ];
  const order = new Map(places.map((p, i) => [p.id, i]));
  for (const spot of [...spots].sort((a, b) => (order.get(a.id) ?? 1e4) - (order.get(b.id) ?? 1e4))) {
    const w = words[spot.id] ?? {};
    const told = new Set();
    const offered = (x) => (x.offers ?? []).filter((id) => byId.has(id) && !told.has(id)).flatMap((id) => { told.add(id); return task(byId.get(id)); });
    out.push(`## ${w.name ?? spot.id}`, '', [w.size, w.realm].filter(Boolean).map((x) => dot(capital(x))).join(' '), '');
    for (const p of spot.people) {
      const there = [p.hours ? hours(p.hours) : '', p.comes ? (p.comes.with ? `comes with ${small(spot.people.find((x) => x.id === p.comes.with)?.name ?? p.comes.with)}` : `comes one day in ${p.comes.oneIn}`) : ''].filter(Boolean).join(', ');
      out.push(`### ${p.name}`, '', `${dot(p.who)}${there ? ` *${capital(there)}.*` : ''}`, '');
      out.push(...p.lines.map((l, i) => { const c = when(l, spot); return `- ${c ? `*${capital(c)}:*` : i ? '*Otherwise:*' : '*First:*'} ${l.says}`; }));
      out.push(...(p.asks ?? []).map((q) => { const c = when(q, spot); return `- **${dot(q.ask)}**${c ? ` *(${c})*` : ''} ${q.says}`; }), '');
      if (serves(p)) out.push(`*Opens:* ${serves(p)}.`, '');
      out.push(...works(p, spot), ...offered(p));
    }
    for (const x of spot.things) {
      out.push(`### ${x.name}`, '', `*${dot(x.use)}*${x.hidden ? ` *Hidden: seen ${x.hidden.until.map((a) => ask(a, spot)).join(', ')}.*` : ''}`, '');
      if (x.hidden?.hint) out.push(`- *Before that:* ${x.hidden.hint}`);
      for (const t of x.text) { const c = when(t, spot); out.push(`- ${c ? `*${capital(c)}:* ` : ''}${t.says.join(' / ')}`); }
      if (x.seat) out.push(`- *Sitting here:* ${x.seat}`);
      out.push('');
      if (serves(x)) out.push(`*Opens:* ${serves(x)}.`, '');
      out.push(...works(x, spot), ...offered(x));
    }
    if (spot.defs) out.push(defsPage(spot.defs, { find, names, ask: (a) => ask(a, spot), gain: gains }), '');
    const rest = tasks.filter((t) => t.id.startsWith(`${spot.id}.`) && !told.has(t.id));
    if (rest.length) out.push('### Also here', '', ...rest.flatMap(task));
    if (spot.standing) out.push('**Being known here**', '', ...spot.standing.map((asks, i) => `- ${capital(STANDING[i + 1])}: ${asks.map((a) => ask(a, spot)).join(', ')}.`), '');
    out.push('Owner: [ ] yes  [ ] changes:', '');
  }
  const homes = new Set(spots.map((x) => x.id));
  const waiting = [...new Set(tasks.map((t) => t.id.slice(0, t.id.lastIndexOf('.'))))].filter((id) => !homes.has(id));
  if (waiting.length) out.push('## Not finished yet', '', `Things to do are written at ${waiting.map((id) => words[id]?.name ?? id).join(', ')}, and not yet who stands there.`, '');
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}

const ACTS = {
  market: 'the town’s market', restaurant: 'the town’s kitchen', teahouse: 'the town’s teahouse', auction: 'the town’s auction', board: 'the request board', union: 'the trade union', merchant: 'the travelling merchant',
  feast: 'the feast', bed: 'a bed for the night, for the price of an inn', sect: 'the sect’s missions', wall: 'facing the wall, for whoever has karma to clear', water: 'the stone cup is filled', dug: 'where this land’s rarest ore is mined, and what the market says to it', roams: 'the land’s hunting grounds, and what roams them', cart: 'the cart of whichever travelling merchant is in this land today', viewing: 'the lots of the running sale, looked at before one bids; how much is told goes by the eye you have trained here', heal: 'wounds seen to, for what the town’s doctor asks',
};
const OWN = { bag: 'your own ring', home: 'your own home', beast: 'your own beasts', boat: 'your own boat' };
/** The page of what the things in ordinary buildings answer, one kind of building after another. */
export function roomsPage(kinds, names = null, defsOf = () => ({})) {
  const land = (x) => names?.lands?.[x] ?? x;
  // A house of a kind may be called by several words; those the code knows are split into words for the page.
  const only = (l) => [l.uses ? `only in ${l.uses.map((x) => x.replace(/([A-Z])/g, ' $1').toLowerCase()).join(', ')}` : '', l.lands ? `only in ${l.lands.map(land).join(', ')}` : ''];
  const wants = (w) => (w ? ` *Needs ${[w.member !== undefined ? `a place in the sect that holds the land${w.member ? `, ${names?.ranks[w.member] ?? w.member} or higher` : ''}` : '', w.realm ? `the realm ${names?.realms?.[w.realm] ?? w.realm}` : '', w.known ? `that this town has known you for ${w.known} days` : ''].filter(Boolean).join(' and ')}. Until then:* ${w.not}` : '');
  const goods = (g) => g.map(([id, n]) => `${n} ${names?.items[id] ?? id}`).join(' and ');
  const when = (l) => [...only(l), l.known ? `once this town has known you for ${l.known} days` : '', l.hours ? hours(l.hours) : '', l.seasons ? `in ${l.seasons.join(' and ')}` : ''].filter(Boolean).join(', ');
  const act = (a) => {
    const [first, ...rest] = bare(a), o = only(a).filter(Boolean).join(', ');
    return [`${first}${o ? ` *(${o})*` : ''}${wants(a.wants)}`, ...rest];
  };
  const bare = (a) => {
    const named = (x) => (a.label ? `**${a.label}:** ${x}` : capital(x));
    if (a.is === 'use') return [`- ${a.label ? `**${a.label}:** ` : ''}${names ? moreWork(a.work, names.find, names) : a.work.is}`];
    if (a.is === 'sit') return [`- ${named(`you sit down and cultivate. ${a.says}`)}`];
    if (a.is === 'bench') return [`- ${named(`the page of ${(names?.skills[a.craft] ?? a.craft).toLowerCase()}`)}`];
    if (a.is === 'hire') return [`- ${named(`the page of ${(names?.skills[a.craft] ?? a.craft).toLowerCase()} until tomorrow, for the price of ${a.beds} beds; free once this town has known you for ${a.until} days`)}`];
    if (a.is === 'look') return [`- ${named(a.text)}`];
    if (a.is === 'meal') return [`- ${named(`they ask you to stay and eat, ${hours(a.hours)}, once a day in a town. One of these is said:`)}`, ...a.says.map((x) => `   - ${x}`), `   - *Too early or too late:* ${a.early}`, `   - *A second time that day:* ${a.had}`];
    if (a.is === 'play') return [`- ${named('the piece on the stage, another in each season, act by act:')}`, ...Object.entries(a.plays).flatMap(([season, p]) => [`   - **${capital(season)}: ${p.title}**`, ...p.acts.map((x) => `      - ${x}`)])];
    if (a.is === 'books') return [`- ${named(a.book ? 'opens one of the game’s own books' : 'opens a shelf of the game’s own books')}`];
    if (a.is === 'work') return [`- ${named(a.says)}`, ...a.among.map((x) => `   - **${x.label}:** ${x.tell}`), `   - *If it is wrong:* ${a.wrong}`, `   - *If it is right:* ${a.end}`];
    if (a.is === 'own') return [`- ${named(OWN[a.page])}`];
    if (a.is === 'slip') return [`- ${named('one slip a day, one of these:')}`, ...a.slips.map((x) => `   - ${x}`)];
    if (a.is === 'bless') return [`- ${named(`${a.name}. ${a.says}`)}`, `   - *Afterwards:* ${a.end}`];
    if (a.is === 'offer') return [`- ${named(`leave ${goods(a.goods)}, once a day. ${a.says}`)}`, `   - *Afterwards:* ${a.end}${a.gives && names ? ` *Gives:* ${names.gain(a.gives).join('; ')}.` : ''}`];
    if (!ACTS[a.is]) throw new Error(`the page has no words for “${a.is}”`);
    return [`- ${named(ACTS[a.is])}`];
  };
  const out = [
    '# The insides of ordinary buildings: to read', '',
    `${kinds.length} kinds of building, in every town and village. One page serves every inn, and which of its lines is said goes by the house and the week. These are drafts: none of it is in the game until you say yes.`, '',
    'At each kind write an x in `yes`, or what you want different after `changes:`. A kind left blank stays out. If you like all of them, tick only the line below.', '',
    'All of them: [ ] yes  [ ] changes:', '',
  ];
  for (const k of kinds) {
    out.push(`## ${k.name}`, '');
    for (const x of k.things) {
      const o = only(x).filter(Boolean).join(', ');
      out.push(`### ${x.name}`, '', `*${dot(x.use)}${o ? ` ${capital(o)}.` : ''}*`, '');
      if (x.leave) out.push(`- *Until the town has known you for ${x.leave.days} days:* ${x.leave.not}`);
      for (const l of x.says) { const c = when(l); out.push(`- ${c ? `*${capital(c)}:* ` : ''}${l.says}`); }
      out.push('');
      if (x.does?.length) out.push('*You can:*', '', ...x.does.flatMap(act), '');
    }
    if (names) out.push(defsPage(defsOf(k), { find: names.find, names, ask: names.ask, gain: names.gain }), '');
    if (k.stories?.length) out.push('### Small stories', '', 'One house in twelve has one, told at its door to somebody the town knows.', '', ...k.stories.map((x) => `- ${x}`), '');
    out.push('Owner: [ ] yes  [ ] changes:', '');
  }
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { readDrafts } = await import('./ship-spots.mjs');
  const { morePlaces } = await import('./check-world.mjs');
  const only = process.argv.slice(2);
  /** A file that is no land's own (lands/towns.ts) says at each place which land it is in. */
  const MANY = { towns: 'The towns and villages' };
  const [drafts, , { ITEMS }, { REALMS }, { DAOS }, { TECHNIQUES }, { REGIONS }, { SECTS, SECT_RANKS }, { ROOM_KINDS }] = await readDrafts(['src/steam/spots/list.ts', 'src/data/items.ts', 'src/data/realms.ts', 'src/data/daos.ts', 'src/data/combat.ts', 'src/data/combat.ts', 'src/data/sects.ts', 'src/steam/rooms/uses.ts']);
  const json = (f) => JSON.parse(readFileSync(join(ROOT, 'shared/world', f), 'utf8'));
  const more = morePlaces();
  const places = [...json('places.json').places, ...more], words = { ...Object.fromEntries(more.filter((p) => p.name).map((p) => [p.id, { name: p.name }])), ...json('places-words.json').words };
  const nameOf = (all) => Object.fromEntries(Object.entries(all).map(([k, x]) => [k, x.name]));
  const names = { items: nameOf(ITEMS), realms: REALMS.map((r) => r.name), daos: nameOf(DAOS), arts: nameOf(TECHNIQUES), sects: Object.fromEntries(SECTS.map((x) => [x.id, x.name])), ranks: SECT_RANKS.map((r) => r.name) };
  mkdirSync(join(ROOT, OUT), { recursive: true });
  let left = 0;
  for (const d of drafts.filter((x) => !only.length || only.includes(x.land))) {
    const file = `${OUT}/${d.land}.md`;
    if (d.broken.length) { left++; console.error(`${d.land} was not written: ${d.broken.map((x) => x.split('\n')[0]).join('; ')}`); continue; }
    if (existsSync(join(ROOT, file)) && answered(readFileSync(join(ROOT, file), 'utf8'))) { left++; console.error(`${file} has answers in it, and was left as it is.`); continue; }
    const inLand = MANY[d.land] ? Object.fromEntries(d.spots.map(({ id }) => [id, { size: `In ${small(REGIONS.find((r) => r.id === id.split(':')[0])?.name ?? id)}`, ...words[id] }])) : {};
    const page = landPage({ title: REGIONS.find((r) => r.id === d.land)?.name ?? MANY[d.land] ?? d.land, spots: d.spots, tasks: d.tasks, places, words: { ...words, ...inLand }, names });
    writeFileSync(join(ROOT, file), page);
    console.log(`${file}: ${d.spots.length} places, ${d.tasks.length} things to do, ${page.split(/\s+/).length} words`);
  }
  if (!only.length || only.includes('rooms')) {
    const file = `${OUT}/rooms.md`;
    if (existsSync(join(ROOT, file)) && answered(readFileSync(join(ROOT, file), 'utf8'))) { left++; console.error(`${file} has answers in it, and was left as it is.`); }
    else { const page = roomsPage(ROOM_KINDS); writeFileSync(join(ROOT, file), page); console.log(`${file}: ${ROOM_KINDS.length} kinds of building, ${page.split(/\s+/).length} words`); }
  }
  process.exit(left ? 1 : 0);
}
