// node unity/tools/stories.mjs [--words <file>] : reads the side stories as they are written (Stories.Book.cs, SmallA, SmallB) without Unity.
//   Every beat's name is its own; whatever `after` and `bar` name is there; every kept place, seat, elder and named person exists; every
//   point lies in its land; every small thing lies in its land and names beats that are there. With --words: each line of the small stories is
//   word for word in the owner's own answers (a local file, never in the repository). It ends with 1 when something is wrong.
import fs from 'node:fs';
const G = 'unity/AscendantDaoSteam/Assets/Scripts/Game/', R = 'unity/out/', at = process.argv.indexOf('--words'), said = at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8').replace(/\r/g, '') : null;
const wrong = [], beats = new Map(), stories = [], str = (s, k) => { const m = s.match(new RegExp('[ {]' + k + ' = "((?:[^"\\\\]|\\\\.)*)"')); return m ? m[1].replace(/\\"/g, '"') : ''; };
const props = new Map(), bodies = new Set(), people = [], others = [], names = (list) => list.split(',').map((n) => n.trim()).filter(Boolean);
for (const f of ['Stories.Book.cs', 'Stories.SmallA.cs', 'Stories.SmallB.cs']) {
  if (!fs.existsSync(G + f)) { console.log('no ' + f + ' yet'); continue; } let story = null, small = f !== 'Stories.Book.cs';
  for (const line of fs.readFileSync(G + f, 'utf8').split(/\r?\n/)) {
    if (/new Story \{/.test(line)) { story = { id: str(line, 'id'), land: str(line, 'land'), title: str(line, 'title'), waits: str(line, 'things'), small, n: 0 }; if (stories.some((s) => s.id === story.id)) wrong.push('two stories are called ' + story.id); stories.push(story); }
    if (/new Prop \{/.test(line)) { const id = str(line, 'id'), en = line.match(/en = (?:new Vector2|At)\((-?[\d.]+)f?, (-?[\d.]+)f?\)/); if (props.has(id)) wrong.push('two things are called ' + id); props.set(id, { land: str(line, 'land'), model: str(line, 'model'), bar: str(line, 'bar'), after: str(line, 'after'), en: en && [+en[1], +en[2]], cave: / room = "/.test(line), made: / id = "[^"]*" \+| en = (?!new Vector2\(|At\()/.test(line) }); others.push([id, str(line, 'after'), str(line, 'bar')]); }
    if (/new Body \{/.test(line)) { const id = str(line, 'id'); bodies.add(id); const en = line.match(/en = (?:new Vector2|At)\((-?[\d.]+)f?, (-?[\d.]+)f?\)/); if (en) people.push([id, str(line, 'land'), +en[1], +en[2]]); others.push([id, str(line, 'after'), str(line, 'bar')]); }
    if (!/new Beat \{/.test(line)) continue; story.n++;
    const b = { story, key: story.id + '/' + str(line, 'name'), land: str(line, 'on') || story.land, line: str(line, 'line'), waits: story.waits || str(line, 'prop') || str(line, 'body') }; for (const k of ['site', 'seat', 'spoke', 'needs', 'unless', 'after', 'bar', 'found', 'verb', 'ask', 'prop', 'body', 'cast']) b[k] = str(line, k);
    const en = line.match(/en = (?:new Vector2|At)\((-?[\d.]+)f?, (-?[\d.]+)f?\)/); b.en = en && [+en[1], +en[2]]; if (beats.has(b.key)) wrong.push('two beats are called ' + b.key); beats.set(b.key, b);
  }
}
const folk = fs.readFileSync(G + 'Folk.cs', 'utf8'), stand = Object.fromEntries([...folk.matchAll(/\{ "(\w+)", new Stand\("(\w+)"/g)].map((m) => [m[1], m[2]])), kept = {}, everywhere = new Set();
for (const f of fs.readdirSync(R).filter((f) => f.endsWith('-report.txt'))) { const l = f.replace('-report.txt', ''), k = kept[l] = { ids: new Set(), seats: new Set(), box: [1e9, -1e9, 1e9, -1e9] };
  for (const m of fs.readFileSync(R + f, 'utf8').matchAll(/^ +(\w+): (.+?) \((\w+)\) at (-?\d+) E, (-?\d+) N/gm)) { k.ids.add(m[3]); everywhere.add(m[3]); if (m[1] === 'seat') k.seats.add(m[2].toLowerCase()); k.box = [Math.min(k.box[0], +m[4]), Math.max(k.box[1], +m[4]), Math.min(k.box[2], +m[5]), Math.max(k.box[3], +m[5])]; } }
for (const [id, p] of props) { if (p.cave || p.made) continue; const k = kept[p.land]; if (!p.model || !p.en || !k || p.en[0] < k.box[0] - 700 || p.en[0] > k.box[1] + 700 || p.en[1] < k.box[2] - 700 || p.en[1] > k.box[3] + 700) wrong.push('the thing ' + id + ' has no model or lies outside ' + p.land); }
for (const [id, after, bar] of others) { const at = id.split('/')[0]; if (!stories.some((s) => s.id === at)) wrong.push(id + ' belongs to no story'); for (const n of [...names(after), ...names(bar)]) if (!beats.has(n.includes('/') ? n : at + '/' + n)) wrong.push(id + ' names no beat: ' + n); }
for (const [id, land, e, n] of people) { const k = kept[land]; if (!k || e < k.box[0] - 700 || e > k.box[1] + 700 || n < k.box[2] - 700 || n > k.box[3] + 700) wrong.push(id + ' stands outside ' + land); }
const none = []; let words = 0, open = 0;
for (const b of beats.values()) {
  const say = (t) => wrong.push(b.key + ': ' + t), full = (n) => (n.includes('/') ? n : b.story.id + '/' + n), k = kept[b.land];
  for (const n of [...names(b.after), ...names(b.bar)]) if (!beats.has(full(n))) say('no beat ' + full(n));
  if (b.prop && props.get(b.prop)?.land !== b.land && ![...props].some(([id, p]) => p.made && p.land === b.land && b.prop.startsWith(id))) say('its thing ' + b.prop + ' is not in ' + b.land); if (b.body && !bodies.has(b.body)) none.push(b.key + ' (' + b.body + ')');
  if (b.verb && !b.ask) say('asks the key and has no words beside it'); if (b.verb && b.spoke) say('is spoken and asks the key');
  if (said && b.story.small && b.line) { words++; if (!said.includes(b.line)) say('is not word for word in the answers: ' + b.line); }
  const held = !!b.waits; if (!held) open++; if (!k) { if (b.land) say('no report of ' + b.land); continue; }
  if (names(b.story.waits).some((t) => !t.startsWith('sound') && !props.has(b.story.id + '/' + t))) continue; // its place is not built yet, so it is not looked for
  for (const s of [b.site, b.found].filter(Boolean)) if (!k.ids.has(s)) say('no kept place ' + s + ' in ' + b.land);
  if (b.seat && !b.seat.startsWith('seat_cavern') && !k.seats.has(b.seat.toLowerCase())) say('no seat "' + b.seat + '" in ' + b.land);
  for (const n of [...b.needs.split(','), ...b.unless.split(',')].filter(Boolean)) { const [kind, id] = n.split('|'); if (kind === 'cast' ? !stand[id] : !everywhere.has(id)) say('nothing in the world is ' + n); }
  if (/^(cast|elder)\|/.test(b.spoke) && stand[b.spoke.split('|')[1]] !== b.land) say(b.spoke + ' stands in ' + stand[b.spoke.split('|')[1]] + ', not in ' + b.land);
  if (b.en && (b.en[0] < k.box[0] - 700 || b.en[0] > k.box[1] + 700 || b.en[1] < k.box[2] - 700 || b.en[1] > k.box[3] + 700)) say('its point lies outside ' + b.land);
}
for (const s of stories.filter((s) => s.small && said && !stories.some((o) => !o.small && o.title === s.title))) if (!said.includes('\n' + s.title + ' [')) wrong.push(s.id + ': no such title in the answers: ' + s.title);
console.log(stories.length + ' stories, ' + beats.size + ' beats; small ones: ' + stories.filter((s) => s.small).length + '; ' + open + ' beats need nothing built, ' + (beats.size - open) + ' stand by a thing, a person or a sound; ' + props.size + ' things' + (said ? '; ' + words + ' lines held against the answers' : ''));
if (none.length) console.log('shut, nobody stands there yet: ' + none.join(', '));
for (const w of wrong) console.log('WRONG ' + w); process.exitCode = wrong.length ? 1 : 0;
