// Puts the owner's yes into the lists that let new words into the game.
//
//   node docs/world-plan/finish/say-yes.mjs 1-5,8,27 priceInSilk            say what would change
//   node docs/world-plan/finish/say-yes.mjs 1-5,8,27 priceInSilk --write    change the lists; then node scripts/ship-spots.mjs
//
// Numbers are those of TO-READ-EXPANSION.md, names those of the WORDS sheets. Starred numbers are taken only if they are named one by
// one (15, not 1-20): a yes to "all but 7" does not cover them. Nothing is guessed: what is not named stays out.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2), write = args.includes('--write'), LIST = 'docs/world-plan/finish/TO-READ-EXPANSION.md';
const read = (f) => readFileSync(f, 'utf8'), stop = (why) => { console.error(why); process.exit(1); };
const sheet = new Map([...read(LIST).matchAll(/^### (\d+)\. .*?(★)? ?<sub>(\w+)<\/sub>/gm)].map((m) => [Number(m[1]), { id: m[3], star: !!m[2] }]));
if (!sheet.size) stop(`${LIST}: no numbers found`);
const ids = (f) => [...read(f).matchAll(/^\s*\{?\s*id: '(\w+)'/gm)].map((m) => m[1]);
const dir = 'src/steam/spots/more/waiting/', waiting = readdirSync(dir).filter((f) => f.startsWith('lands') && !f.includes('.test')).flatMap((f) => ids(dir + f));
const added = ['src/steam/rooms/waiting.ts', 'src/steam/rooms/waitingMore.ts'].filter((f) => existsSync(f)).flatMap(ids);
const LISTS = [
  ['src/steam/rooms/waiting.ts', 'APPROVED_ADDED', (id) => added.includes(id)],
  ['src/steam/spots/list.ts', 'APPROVED_WAITING', (id) => waiting.includes(id)],
  ['src/steam/works/read.ts', 'READ', (id) => id === 'takeBack' || id === 'pledges'],
];

const yes = [], stars = [];
for (const a of args.filter((x) => !x.startsWith('--')).flatMap((x) => x.split(',')).filter(Boolean)) {
  const m = /^(\d+)(?:-(\d+))?$/.exec(a);
  if (!m) { yes.push(a); continue; }
  for (let n = Number(m[1]); n <= Number(m[2] ?? m[1]); n++) {
    const s = sheet.get(n) ?? stop(`there is no number ${n}`);
    if (s.star && m[2]) stars.push(`${n} ${s.id}`); else yes.push(s.id);
  }
}
if (!yes.length) stop('say which: numbers or names');
const lost = yes.filter((id) => id !== 'friendlyBout' && !LISTS.some(([, , has]) => has(id)));
if (lost.length) stop(`no list knows: ${lost.join(', ')}`);
for (const [file, name, has] of LISTS) {
  const text = read(file), at = new RegExp(`(export const ${name}: string\\[\\] = \\[)([^\\]]*)(\\];)`), m = at.exec(text) ?? stop(`${file} has no ${name}`);
  const old = [...m[2].matchAll(/'(\w+)'/g)].map((x) => x[1]), now = [...new Set([...old, ...yes.filter(has)])];
  console.log(`${name} (${file}): ${now.length - old.length} new${now.length > old.length ? `: ${now.slice(old.length).join(', ')}` : ''}`);
  if (write && now.length > old.length) writeFileSync(file, text.replace(at, (_, a, _b, c) => `${a}${now.map((id) => `'${id}'`).join(', ')}${c}`));
}
if (yes.includes('friendlyBout')) console.log('friendlyBout: its lines stand in FriendlyBout.cs already, no list');
const held = stars.filter((s) => !yes.includes(s.split(' ')[1]));
if (held.length) console.log(`STARRED, left out until they are named: ${held.join(', ')}`);
console.log(write ? 'Written. Now: node scripts/ship-spots.mjs' : 'Nothing written (--write).');
