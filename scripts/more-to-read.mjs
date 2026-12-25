// The second layer of a place (src/steam/spots/more/, docs/world-plan/improve/HOW.md) as pages for the owner to read: whatever a
// player may read of it is on the page, and nothing is called by a name only the code knows. Used by places-reader.mjs and by
// spots-to-read.mjs for the houses. `names` as there, with `skills`, `pieces` and `places` besides.
const dot = (x) => (/[.!?”]$/.test(x) ? x : `${x}.`);
const BONDS = ['a stranger', 'an acquaintance', 'a friend', 'a trusted friend', 'a close friend', 'family'];
const WAYS = { force: 'force', speed: 'speed', patience: 'patience', guard: 'a good guard' };
const BY = { ferry: 'by ferry', cart: 'by cart', lift: 'by lift', sled: 'by sled', raft: 'by raft', boat: 'by boat', camel: 'by camel', basket: 'by basket', ship: 'by ship', barrow: 'by barrow' };
const EVENTS = { 0: '' };

/** What each work of the second layer is, in the words of the page. `find`: a definition by its list and id. */
export function moreWork(w, find, names) {
  const n = (list, id) => find(list, id)?.name ?? id;
  switch (w.is) {
    case 'bench': return `work at ${(names.skills[w.craft] ?? w.craft).toLowerCase()} yourself`;
    case 'spar': return `a friendly bout (${n('ladders', w.ladder)})`;
    case 'order': return `have something made (${n('makers', w.maker)})`;
    case 'library': return `go among the books (${n('libraries', w.library)})`;
    case 'grow': return `a bed of earth of your own${w.crops ? ` for ${w.crops.map((c) => names.crops?.[c] ?? c).join(', ')}` : ''}`;
    case 'care': return `look after ${n('beasts', w.beast)}`;
    case 'dwell': return `sit there (${n('grounds', w.ground)})`;
    case 'judge': return `try your eye (${n('eyes', w.eye)})`;
    case 'borrow': return `borrow something (${n('lenders', w.lender)})`;
    case 'contest': return `take part (${n('contests', w.contest)})`;
    case 'board': return `play chess (${n('boards', w.board)}${w.who ? `, with ${find('boards', w.board)?.players.find((x) => x.id === w.who)?.name ?? w.who}` : ''})`;
    case 'ride': return `be taken somewhere (${n('rides', w.line)})`;
    case 'rooms': return `take a room (${n('inns', w.inn)})`;
    case 'pool': return `bathe (${n('pools', w.pool)})`;
    case 'supply': return `bring goods (${n('supplies', w.house)})`;
    case 'records': return 'the board with your own best on it';
    case 'gift': return `give them something: ${w.likes.map((i) => names.items[i] ?? i).join(', ')}. “${w.says}”`;
    default: return '';
  }
}
/** An ask of the second layer in words, or empty when it is none of them. */
export function moreAsk(a, find, names, person) {
  if ('bond' in a) return `once you are ${BONDS[a.of]} to ${find('beasts', a.bond)?.name ?? person(a.bond)}`;
  if ('knows' in a) return `once you know “${find('topics', a.knows)?.name ?? a.knows}”`;
  if ('course' in a) return `once you have reached “${names.tasks?.(a.course)?.course?.tiers[a.tier - 1]?.name ?? a.tier}” in “${names.tasks?.(a.course)?.title ?? a.course}”`;
  if ('rung' in a) return `once you have beaten ${a.of} of ${find('ladders', a.rung)?.name ?? a.rung}`;
  if ('depth' in a) return `once you have understood ${find('grounds', a.depth)?.name ?? a.depth} as far as “${find('grounds', a.depth)?.depths[a.of - 1]?.name ?? a.of}”`;
  if ('eye' in a) return `once you are “${find('eyes', a.eye)?.ranks[a.of - 1] ?? a.of}” at ${find('eyes', a.eye)?.name ?? a.eye}`;
  if ('board' in a) return `once you have beaten ${a.who ? `${find('boards', a.board)?.players.find((x) => x.id === a.who)?.name ?? a.who}${a.of > 1 ? ` ${a.of} times` : ''}` : `${a.of} of those who play at ${find('boards', a.board)?.name ?? a.board}`}`;
  if ('lent' in a) return `while you have ${find('lent', a.lent)?.name ?? a.lent} on loan`;
  if ('studied' in a) return `once you have studied “${find('writings', a.studied)?.title ?? a.studied}”`;
  if ('won' in a) return `once you have won ${find('contests', a.won)?.name ?? a.won}`;
  if ('supplied' in a) return `once you are “${find('supplies', a.supplied)?.ranks[a.of - 1] ?? a.of}” to ${find('supplies', a.supplied)?.name ?? a.supplied}`;
  if ('season' in a) return `in ${a.season}`;
  if ('stop' in a) return `while ${find('roams', a.stop)?.name ?? a.stop} stands ${find('roams', a.stop)?.stops.find((s) => s.id === a.at)?.near ?? a.at}`;
  if ('event' in a) return `on the day of “${names.events?.[a.event] ?? a.event}”`;
  return EVENTS[0];
}

/** All definitions of one place or one kind of house. `ask(a)` words one condition, `gain(g)` what is given. */
export function defsPage(defs, { find, names, ask, gain }) {
  const out = [], head = (t, sub) => out.push(`### ${t}`, '', ...(sub ? [`*${dot(sub)}*`, ''] : []));
  const p = (...x) => { for (const t of x) if (t) out.push(t, ''); };
  const li = (x) => out.push(`- ${x}`), end = () => out.push('');
  const goods = (g) => g.map(([id, n]) => `${n} ${names.items[id] ?? id}`).join(', ');
  const when = (all) => (all?.length ? ` *(${all.map(ask).join(', ')})*` : '');
  const gives = (g) => (g && gain(g).length ? ` *Gives:* ${gain(g).join('; ')}.` : '');
  const each = (k, one) => { for (const d of defs[k] ?? []) one(d); };
  each('libraries', (d) => {
    head(d.name, `A library${d.lends ? ' that lends' : ''}`); p(d.says);
    for (const f of d.floors) li(`**${dot(f.name)}**${when(f.when)} ${[...f.books.map((b) => `“${find('writings', b)?.title ?? b}”`), ...(f.shelves?.length ? ['the game’s own books on this'] : [])].join(', ')}.${f.shut ? ` *Until then:* ${f.shut}` : ''}`);
    end();
  });
  each('writings', (d) => {
    head(`“${d.title}”`, `A book${d.by ? ` by ${d.by}` : ''}${d.chained ? ', which may not leave the house' : ''}`);
    p(...d.pages.map((t, i) => `*Page ${i + 1}${d.damaged?.pages.includes(i) ? ', which cannot be read before the book is mended' : ''}.* ${t}`));
    if (d.damaged) p(`*Mended with ${goods(d.damaged.mend)}:* ${d.damaged.says}`);
    if (d.study) p(`*Studied for ${d.study.hours} hours:* ${d.study.says}${gives({ ...d.study.gives, ...(d.study.topic && { topic: d.study.topic }) })}`);
  });
  each('ladders', (d) => {
    head(d.name, 'Bouts among friends, one opponent after another'); p(d.says);
    for (const r of d.rungs) li(`**${dot(r.name)}** ${r.who} *Before the bout:* ${r.tell} *Beaten best by ${WAYS[r.right]}.* *Won:* ${r.wins} *Lost:* ${r.loses}${gives(r.gives)}`);
    li(`*At the top:* ${d.top}`); end();
  });
  each('makers', (d) => { head(d.name, 'Made to order, from your own materials and for a price'); p(d.says); for (const m of d.makes) li(`**${m.n > 1 ? `${m.n} ` : ''}${dot(names.items[m.what] ?? m.what)}** ${goods(m.uses)}, ${m.hours} hours${m.bond ? `, for ${BONDS[m.bond]}` : ''}.`); li(`*When it is ready:* ${d.done}`); end(); });
  each('grounds', (d) => {
    head(d.name, `A ground to sit at, for the ${names.daos[d.dao] ?? d.dao}. One step deeper a day at the most, over all grounds`); p(d.says);
    d.depths.forEach((x, i) => li(`**${i + 1}. ${dot(x.name)}**${when(x.when)} *(${x.minutes} minutes)* ${x.says} *Before that:* ${x.hint}${x.topic ? gives({ topic: x.topic }) : ''}`)); end();
  });
  each('eyes', (d) => {
    head(d.name, 'Telling one thing from another, three a day'); p(d.says);
    for (const l of d.lots) li(`${l.says} **${dot(d.answers.find((a) => a.id === l.right)?.label ?? l.right)}** ${l.why}`);
    d.ranks.forEach((r, i) => li(`*After ${[3, 10, 25][i]} right:* you are “${r}”.${gives(d.gives?.[i])}`)); end();
  });
  each('beasts', (d) => {
    head(d.name, d.kind); for (const x of d.says) li(`*${x.of ? `Once you are ${BONDS[x.of]}` : 'At first'}:* ${x.says}`);
    li(`*Fed (${d.eats.map((i) => names.items[i] ?? i).join(', ')}):* ${d.does.feed}`); if (d.does.groom) li(`*Groomed:* ${d.does.groom}`); if (d.does.sit) li(`*Sat with:* ${d.does.sit}`);
    for (const g of d.gives ?? []) li(`*Once you are ${BONDS[g.of]}:*${gives(g.gain)}`); end();
  });
  each('lenders', (d) => { head(d.name, 'Lent, and brought back'); p(d.says); for (const t of d.things) li(`**${dot(t.name)}** ${t.says} *For ${t.days} days. Brought back:* ${t.back}`); li(`*Late:* ${d.late}`); end(); });
  each('contests', (d) => {
    head(d.name, `A contest, ${'event' in d.on ? `on the day of “${names.events?.[d.on.event] ?? d.on.event}”` : `one day in ${d.on.every}`}`); p(d.says);
    for (const t of d.turns) { li(t.says); for (const o of t.options) out.push(`   - **${dot(o.label)}** ${o.says}`); }
    for (const r of d.rivals) li(`*${r.name}:* ${r.says}`); li(`*Won:* ${d.won}${gives(d.gives)}`); li(`*Placed:* ${d.placed}`); li(`*Last:* ${d.last}`); end();
  });
  each('boards', (d) => {
    const SAID = { open: 'As a game begins', take: 'Taking something', lose: 'Losing something', check: 'Giving check', checked: 'In check', slip: 'When you have made a mistake', wins: 'Winning', loses: 'Losing the game', drawn: 'A draw', refuse: 'Asked for a draw, and not willing', back: 'When you come back to the game' };
    const HANDS = { even: 'nothing', horse: 'a horse', cannon: 'a cannon', wagon: 'a wagon', horses: 'both horses' };
    head(d.name, 'Chess, played out on a board'); p(d.says);
    for (const x of d.players) {
      li(`**${dot(x.name)}**${when(x.when)} ${x.who} ${x.tell}${x.gives?.length ? ` *Offers to play without ${x.gives.map((h) => HANDS[h]).join(' or ')}.*` : ''}${gives(x.first)}${x.shut ? ` *Until then:* ${x.shut}` : ''}`);
      for (const [k, v] of Object.entries(x.says)) out.push(`   - *${SAID[k]}:* ${v.join(' / ')}`);
    }
    for (const x of d.studies ?? []) li(`*A game left standing, “${x.name}”:* ${x.says} *${'mate' in x.goal ? `To be won in ${x.goal.mate}` : `To be held for ${x.goal.hold} moves`}.* *Done:* ${x.done} *Not done:* ${x.again}`);
    if (d.day) { li(`**${dot(d.day.name)}** ${d.day.says} *She plays without ${HANDS[d.day.without]}. One’s place is by how many moves one lasts.*`.replace('She plays', 'They play')); for (const r of d.day.rivals) out.push(`   - *${r.name}, ${r.lasts} moves:* ${r.says}`); li(`*First:* ${d.day.won}${gives(d.day.first)}`); li(`*Placed:* ${d.day.placed}`); li(`*Last:* ${d.day.last}`); }
    li(`*What they call you there:* ${d.names.map((x) => `“${x.name}” after ${x.beaten} beaten with nothing given`).join(', ')}.`); end();
  });
  each('rides', (d) => { head(d.name, `${BY[d.by] ?? 'A ride'}${d.fare ? `, for ${d.fare} spirit stone${d.fare > 1 ? 's' : ''}` : ', for nothing'}`.replace(/^b/, 'B')); p(d.says); for (const s of d.stops) li(`**${dot(s.name)}** To ${names.places?.(s.place) ?? s.place}${when(s.when)}.${s.shut ? ` *Until then:* ${s.shut}` : ''}`); for (const t of d.talk) li(`*On the way:* ${t}`); end(); });
  each('inns', (d) => { head(d.name, 'Rooms to let'); for (const r of d.rooms) li(`**${dot(r.name)}**${when(r.when)} ${r.says} *${r.price === 1 ? 'The price of a bed' : `${r.price} times the price of a bed`}${r.quiet ? ', and quiet enough to cultivate in' : ''}.*`); for (const t of d.book) li(`*In the guest book:* ${t}`); end(); });
  each('pools', (d) => { head(d.name, 'Baths'); p(d.says); for (const x of d.pools) li(`**${dot(x.name)}**${when(x.when)} ${x.says}${x.herbs ? ` *With ${goods(x.herbs)}: the day’s body lesson.*` : ''}${x.shut ? ` *Until then:* ${x.shut}` : ''}`); end(); });
  each('supplies', (d) => { head(d.name, 'A house that asks for goods, as one of the land’s three requests of a week'); p(d.says); for (const w of d.wants) li(`**${goods(w.goods)}.** ${w.says}`); d.ranks.forEach((r, i) => li(`*After ${[1, 4, 10][i]}:* you are “${r}” to them. ${d.thanks[i]}`)); end(); });
  each('roams', (d) => { head(d.name, `It moves on every ${d.days} days`); for (const s of d.stops) li(`**${dot(s.near.charAt(0).toUpperCase() + s.near.slice(1))}** ${s.says}`); end(); });
  each('topics', (d) => { head(d.name, 'Something to know, and of use elsewhere'); p(d.says); });
  return out.join('\n');
}
