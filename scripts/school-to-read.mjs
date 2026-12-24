// Writes docs/world-plan/WILLOW-STAFF-HALL-TO-READ.md: everything Willow Staff Hall says and asks, for the owner to tick before it
// goes into the game. From src/steam/schools/willowStaffHall.ts and src/steam/tasks/drafts.ts. It never writes over an answer.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { HALL_TASKS, WILLOW_STAFF_HALL as H } from '../src/steam/schools/willowStaffHall.ts';
import { DRAFTS } from '../src/steam/tasks/drafts.ts';

const OUT = 'docs/world-plan/WILLOW-STAFF-HALL-TO-READ.md';
if (existsSync(OUT) && /\[\s*[^\s\]]+\s*\](?!\()|^(?:Owner|The whole hall):.*change:[^\S\n]*\S/m.test(readFileSync(OUT, 'utf8').replace(/\r/g, ''))) {
  console.error(`${OUT} has answers in it. Nothing was written.`);
  process.exit(1);
}
const ALL = [...DRAFTS.filter((t) => t.id.startsWith('willowmere:willowStaffHall.')), ...HALL_TASKS];
const task = (id) => ALL.find((t) => t.id === id);
const nameOf = (id) => H.people.find((p) => p.id === id).name;
const REALM = ['Body Tempering', 'Qi Refining', 'Foundation Establishment', 'Core Formation'];
const STANDING = ['Stranger', 'Known face', 'Welcome', 'Trusted', 'One of us'];
const clock = (h) => `${String(h % 24).padStart(2, '0')}:00`;
const answer = ['Owner: [ ] yes  [ ] change:', ''];
const lower = (x) => x[0].toLowerCase() + x.slice(1);

function want(w) {
  if ('met' in w) return w.days === 1 ? `speak with ${nameOf(w.met)}` : `speak with ${nameOf(w.met)} on ${w.days} days`;
  if ('did' in w) return `“${task(w.did).title}”`;
  if ('read' in w) return `read ${w.read} of the ${H.shelf.length} books`;
  if ('faced' in w) return `stand a bout with ${nameOf(w.faced)}, won or lost`;
  if ('beat' in w) return `win a bout with ${nameOf(w.beat)}`;
  if ('heard' in w) return `hear part ${w.heard} of why he left`;
  if ('rank' in w) return `be ${H.ranks[w.rank - 1].name}`;
  if ('realm' in w) return `reach ${REALM[w.realm]}`;
  if ('taught' in w) return `give ${nameOf(w.taught)} a lesson`;
  return `stand on ${H.day.name}`;
}
const wants = (list) => list.map(want).join(', ');

function parts(t) {
  return t.parts.flatMap((p, i) => {
    const head = `${t.parts.length > 1 ? `${i + 1}. ` : ''}${p.nextDay ? '(another day) ' : ''}${p.says ?? ''}`.trim();
    const spoilt = Object.values(p.spoilt ?? {}).map((x) => `   - *If it goes wrong:* ${x}`);
    if (p.is === 'marks') return [p.says || p.within ? `${head}${p.within ? ` (${p.within} seconds)` : ''}`.trim() : '', ...p.marks.filter((m) => m.says).map((m) => `   - ${m.says}`), ...spoilt];
    if (p.is === 'choose') return [head, ...p.options.map((o) => `   - **${o.label}.** ${o.says}`)];
    if (p.is === 'solve') return [head, `   - *The answer:* ${p.right.map((r) => lower(p.turns.find((x) => x.id === r).label)).join(', ')}.`, `   - *A wrong one:* ${p.wrong}`];
    return [`${head} (${p.tries} tries, another answer each day)`, ...p.among.map((x) => `   - **${x.label}:** ${x.tell}`), `   - *A wrong one:* ${p.wrong}`];
  }).filter(Boolean);
}
const ART = { cat_gun_travelingMonksStaff: 'Traveling Monk’s Staff', cat_gun_bambooInTheWind: 'Bamboo in the Wind' };
const gives = (g) => [g.item && 'a plain willow staff, once', g.art && `the art ${ART[g.art]}`, g.insight && 'a tenth of a level of the Dao of the Staff, once', g.body && 'the day’s body lesson, if it has not been had'].filter(Boolean).join('; ');
function shown(t) {
  const when = [t.when?.realm ? `from ${REALM[t.when.realm]}` : '', t.when?.hours ? `${clock(t.when.hours[0])} to ${clock(t.when.hours[1])}` : '', t.again ? 'once a day' : 'only once'].filter(Boolean).join(', ');
  return [`**${t.title}** (${when})`, '', ...t.asks, '', ...parts(t), '', ...(t.end ? [`*At the end:* ${t.end}`, ''] : []), ...(t.gives ? [`*Gives:* ${gives(t.gives)}.`, ''] : []), ...(t.pay ? ['*Gives:* 1 Spirit Rice, once a day.', ''] : [])];
}
const out = [
  '# Willow Staff Hall, to read', '',
  'Draft of 2026-12-24. The rules behind all of it are written and tested in code. None of it is in the game, nothing of the hall stands in the world yet, and nothing here goes in until you say yes.', '',
  '**How to read it:** under each part write an x in `yes`, or what to change after `change:`. If you like all of it, tick only the first line. What stands in quotation marks is said by somebody.', '',
  'The whole hall: [ ] yes  [ ] change:', '',
  '## What it gives', '',
  '- **A body lesson**, worth ten minutes of ordinary tempering at your own pace, for no materials. One on a real day, wherever you take it.',
  '- **Two staff arts** the game already has, taught move by move. In a next life he shows you again what you had learned.',
  '- **A tenth of a level** of the Dao of the Staff, once ever. **A plain willow staff**, as strong as the Hardwood Staff, that sells for 1 stone.',
  '- **Nothing for a bout, a rank or the yearly day.** A Ranked Ascent cultivator gets none of the gains.', '',
  '## The six ranks', '',
];
H.ranks.forEach((r, i) => {
  out.push(`### ${i + 1}. ${r.name}`, '', `*Before it:* ${wants(r.wants)}.`, '', r.tells, '');
  if ('task' in r.exam) out.push(...shown(task(r.exam.task))); else out.push(`**A bout with ${nameOf(r.exam.bout)}, before the whole hall** (once a day until it is won)`, '');
  out.push(`*When it is passed:* ${r.passed}`, '', ...answer);
});
const other = (title, list) => { out.push(`## ${title}`, '', ...list.flatMap(shown), ...answer); };
other('Joining, and the morning drill', ALL.filter((t) => /\.(week|drill)$/.test(t.id)));
other('The posts', H.posts.map(task));
other('The two staff forms', H.arts.map((a) => task(a.task)));
other('The bath house', [task('willowmere:willowStaffHall.bath')]);
out.push('## The people', '', 'How well each knows you is one of five words. No number is shown. Each step asks for different things.', '');
for (const p of H.people) {
  out.push(`### ${p.name}`, '', p.who, '', ...p.lines.map((l, i) => `- *${STANDING[i]}${i ? ` (${wants(p.standing[i - 1])})` : ''}:* “${l}”`), '');
  if (p.bout) out.push(`**A bout.** ${p.bout.tell ?? 'Stands another way each day.'}`, '', `- *You win:* ${p.bout.won}`, `- *You lose, met the right way:* ${p.bout.lost}`, `- *You lose, met the wrong way:* ${p.bout.wrong}`, '');
  out.push(...answer);
}
out.push('## How a bout goes', '', 'You see how they stand, and choose one of three ways to meet it. The right way wins about 70 to 95 times in a hundred, a wrong one 5 to 45. The stronger one holds back, so it is a real bout at every realm.', '');
for (const w of Object.keys(H.stands)) out.push(`- ${H.stands[w]} **${H.ways[w]}.**`);
out.push('', ...answer, '## Why he left', '', `*The button:* ${H.story.ask}.`, '');
H.story.parts.forEach((p, i) => out.push(`**${i + 1}** (${wants(p.wants)})`, '', ...p.text.flatMap((x) => [x, ''])));
out.push(...answer, '## The book room', '', 'Taken down one by one.', '');
H.shelf.forEach((b, i) => out.push(`**${i + 1}. ${b.title}**`, '', ...b.text.flatMap((x) => [x, ''])));
out.push(...answer, '## Your pupils', '', 'From Instructor. Each can take four lessons a year. You see what is wrong and choose what they practise. If three of the four were the right thing, they win their yearly bout and grow. After three such years there is nothing left to teach them.', '');
for (const p of H.pupils) {
  out.push(`### ${nameOf(p.id)}, as a pupil`, '');
  p.grows.forEach((y, i) => out.push(`${i + 1}. ${y.sign}`, `   - *What helps:* ${lower(H.practices.find((x) => x.id === y.needs).label)}`, `   - *They win:* ${y.won}`, `   - *They lose:* ${y.lost}`));
  out.push('', `*Afterwards:* ${p.grown}`, '', ...H.practices.map((x) => `- **${x.label}.** ${x.does[p.id]}`), '');
}
const title = H.day.name[0].toUpperCase() + H.day.name.slice(1);
out.push(...answer, `## ${title}`, '', 'Once in each year of the game, on whatever day you ask for it, so that nobody misses it. From Pupil.', '', H.day.asks, '', ...H.day.others.map((o) => `- **${o.from}** sends ${o.who}.`), '', ...H.day.won.map((x, i) => `- *${i} won:* ${x}`), '', ...answer);
out.push('## At a higher realm', '', `**He holds nothing back** (Instructor, from ${REALM[H.whole.realm]})`, '', H.whole.asks, '', 'Met the right way, you win about 16 times in 100 when Foundation Establishment begins, 42 halfway through it, and 81 when Core Formation begins. After that you have passed him.', '', `- *You win:* ${H.whole.won}`, `- *You lose, met the right way:* ${H.whole.lost}`, `- *You lose, met the wrong way:* ${H.whole.wrong}`, '');
out.push(`**${H.turned.ask}** (from ${REALM[H.turned.realm]}, after you have won that)`, '', H.turned.asks, '', ...H.turned.options.map((o) => `- **${o.label}.** ${o.says}`), '', `*On the board ever after:* ${H.turned.board}`, '', ...answer);
out.push('## The staff rack', '', H.rack.asks, '', 'Whoever has lost theirs may take one more in a life.', '', ...answer);
writeFileSync(OUT, `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`);
console.log(`${OUT}: ${out.join(' ').split(/\s+/).length} words`);
