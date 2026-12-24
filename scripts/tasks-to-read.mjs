// Writes docs/world-plan/TWO-LANDS-TO-READ.md: each new place of the two first lands with what is done there, for the owner to
// tick. From shared/world/places-words.json, places.json and src/steam/tasks/drafts.ts. It never writes over an answer.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DRAFTS } from '../src/steam/tasks/drafts.ts';

const OUT = 'docs/world-plan/TWO-LANDS-TO-READ.md';
/** An answer is a tick anywhere, or anything written after "change:". */
if (existsSync(OUT) && /\[\s*[^\s\]]+\s*\](?!\()|^(?:Owner|Whole land):.*change:[^\S\n]*\S/m.test(readFileSync(OUT, 'utf8').replace(/\r/g, ''))) {
  console.error(`${OUT} has answers in it. Nothing was written.`);
  process.exit(1);
}
const { places } = JSON.parse(readFileSync('shared/world/places.json', 'utf8'));
const { words } = JSON.parse(readFileSync('shared/world/places-words.json', 'utf8'));
const LANDS = { azureFoothills: 'Azure Cloud Foothills', willowmere: 'Willowmere' };
const REALM = ['', 'Qi Refining', 'Foundation Establishment'];
const clock = (h) => `${String(h % 24).padStart(2, '0')}:00`;
const capital = (x) => x[0].toUpperCase() + x.slice(1);
const titleOf = (id) => DRAFTS.find((t) => t.id === id)?.title ?? id;

/** When it can be done, in a few words. */
function when(t) {
  const w = t.when ?? {};
  const scenes = w.done?.length === 6 ? ['after the other six'] : (w.done ?? []).map((id) => `after “${titleOf(id)}”`);
  const all = [
    w.realm ? `from ${REALM[w.realm]}` : '', w.hours ? `${clock(w.hours[0])} to ${clock(w.hours[1])}` : '', w.sky ? `when the sky is ${w.sky.join(' or ').replace('rain', 'raining')}` : '',
    w.every ? `every ${w.every.days} days` : '', ...scenes, t.again ? 'once a day' : 'only once',
  ].filter(Boolean).join(', ');
  return capital(all);
}
/** One part of it: what is asked, and what is told of it. `alone`: the task is nothing else, so its marks need no line. */
function part(p, i, n) {
  const head = `${n > 1 ? `${i + 1}. ` : ''}${p.nextDay ? '(another day) ' : ''}${p.says ?? ''}`.trim();
  const lines = [];
  if (p.is === 'marks') {
    const spoken = p.marks.filter((m) => m.says).map((m) => `   - ${m.says}`);
    const clockIn = p.within ? ` (${p.within} seconds)` : '';
    if (n > 1 || p.says || clockIn) lines.push(`${head}${clockIn}`.trim());
    lines.push(...spoken, ...Object.values(p.spoilt ?? {}).map((x) => `   - *If it goes wrong:* ${x}`));
  }
  if (p.is === 'choose') lines.push(head, ...p.options.map((o) => `   - **${o.label}.** ${o.says}`));
  if (p.is === 'solve') lines.push(head, `   - *The answer:* ${p.right.map((r) => p.turns.find((x) => x.id === r).label.toLowerCase()).join(', ')}.`, `   - *A wrong one:* ${p.wrong}`);
  if (p.is === 'guess') lines.push(`${head} (${p.tries} tries, another answer each day)`, ...p.among.map((x) => `   - **${x.label}:** ${x.tell}`), `   - *A wrong one:* ${p.wrong}`);
  return lines.filter(Boolean);
}
const out = [
  '# Two lands to read: Azure Cloud Foothills and Willowmere', '',
  `Draft of 2026-12-24. ${places.filter((p) => LANDS[p.land]).length} places and ${DRAFTS.length} things to do at them. None of it is in the game, and nothing here goes in until you say yes.`, '',
  '**How to read it:** under each place write an x in `yes`, or what to change after `change:`. A place left blank stays out. If you like a whole land, tick only the line under its name.', '',
  'What stands in quotation marks is said by somebody. *If it goes wrong* is told when the player drops the load, falls or walks off; they begin that part again and lose nothing else.', '',
  '## One question first', '',
  'The places promise small things: coins for a day’s work, honey, a chest, a feather. **These activities give nothing yet.** Should they?', '',
  '- **Small things, once a day (my pick):** a few coins or one ingredient for work, never enough to be worth doing for the pay. Keepsakes once.',
  '- **Keepsakes only:** the bowl, the jar, the flute and the chest, each once. No coins and no ingredients.',
  '- **Nothing:** the story is the pay, as with the soul sect’s errands.', '',
  'Rewards: [ ] small things [ ] keepsakes only [ ] nothing', '',
];
for (const [land, name] of Object.entries(LANDS)) {
  out.push(`## ${name}`, '', 'Whole land: [ ] yes  [ ] change:', '');
  for (const p of places.filter((x) => x.land === land)) {
    const w = words[p.id];
    const tasks = DRAFTS.filter((t) => t.id.startsWith(`${p.id}.`));
    out.push(`### ${w.name}`, '', `*${capital(w.size)}. ${w.realm}.* ${w.people}.`.replace(/\.\./g, '.'), '', `**You get:** ${w.reward ?? w.get}.`.replace(/\.\.$/, '.'), '');
    if (!tasks.length) out.push('Nothing new to do here: it uses what the game has already.', '');
    for (const t of tasks) {
      out.push(`**${t.title}** (${when(t)})`, '', ...t.asks, '');
      const parts = t.parts.flatMap((x, i) => part(x, i, t.parts.length));
      if (parts.length) out.push(...parts, '');
      if (t.end) out.push(`*At the end:* ${t.end}`, '');
    }
    out.push('Owner: [ ] yes  [ ] change:', '');
  }
}
writeFileSync(OUT, `${out.join('\n').trimEnd()}\n`);
console.log(`${OUT}: ${DRAFTS.length} things to do, ${out.join(' ').split(/\s+/).length} words`);
