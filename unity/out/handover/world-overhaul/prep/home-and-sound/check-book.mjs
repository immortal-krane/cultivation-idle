// node check-book.mjs : reads the list of sounds and says what is wrong with it. Run it after changing book.txt.
import { readFileSync, readdirSync, statSync } from 'fs';
const here = new URL('./', import.meta.url), S = new URL('sounds/Assets/Sounds/Resources/Sounds/', here), text = (u) => readFileSync(u, 'utf8');
let bad = 0;
const no = (m) => { bad++; console.log('NO ', m); };

const book = {};
for (const l of text(new URL('book.txt', S)).split('\n')) {
  if (!l.trim() || l[0] === '#') continue;
  const p = l.split('|').map((x) => x.trim());
  if (book[p[0]]) no('twice: ' + p[0]);
  book[p[0]] = { takes: p[1].split(' '), loud: +p[2], pitch: +p[3], reach: +p[4] };
}

// Every line has its recordings, every recording a line and a source.
const files = readdirSync(S).filter((f) => f.endsWith('.wav')).map((f) => f.slice(0, -4)), have = new Set(files);
const used = new Set(Object.values(book).flatMap((r) => r.takes)), src = text(new URL('sounds/SOURCES.csv', here));
for (const t of used) if (!have.has(t)) no('no recording ' + t);
for (const f of files) { if (!used.has(f)) no('used by nothing: ' + f); if (!src.includes('\n' + f + '.wav,')) no('no source: ' + f); }

// Beasts and named people can be told apart.
const under = (w) => [...new Set(Object.keys(book).filter((n) => n.startsWith(w + '.')).map((n) => n.split('.')[1]))];
const near = (a, b, by) => Math.max(a, b) / Math.min(a, b) < by;
const alike = (w, all, events, by) => {
  for (const e of events) all.forEach((k, i) => {
    const a = book[`${w}.${k}.${e}`]; if (!a) return no(k + ' has no ' + e);
    for (const o of all.slice(i + 1)) { const b = book[`${w}.${o}.${e}`]; if (b && near(a.pitch, b.pitch, by) && a.takes.some((t) => b.takes.includes(t))) no(`${e}: ${k} and ${o} sound alike`); }
  });
};
const events = ['idle', 'warn', 'attack', 'hurt', 'die'], kinds = under('monster'), cast = under('cast');
alike('monster', kinds, events, 1.1); alike('cast', cast, ['greet', 'laugh'], 1.03);
const who = {};
for (const [n, r] of Object.entries(book)) for (const t of r.takes) (who[t] ??= new Set()).add(/^(monster|cast)\./.test(n) ? n.split('.').slice(0, 2).join('.') : n);
for (const k of kinds) if (k.startsWith('terror_')) for (const e of events) for (const t of book[`monster.${k}.${e}`]?.takes ?? []) if (who[t].size > 1) no(`${k} shares ${t}`);

// The techniques' words, and what the code asks for by name.
const arts = text(new URL('arts.txt', S)).split('\n').filter((l) => l.includes('|') && l[0] !== '#');
for (const l of arts) if (!book['art.' + l.split('|')[0].trim()]) no('no line for art.' + l.split('|')[0]);
const code = readdirSync(here).filter((f) => /^sound-[2-5].*patch$/.test(f)).map((f) => text(new URL(f, here))).join('\n');
for (const m of code.matchAll(/"((?:act|door|cave|town|wings)\.[a-z.]*[a-z])"/g)) if (!book[m[1]]) no('the code asks for ' + m[1]);

const mb = files.reduce((n, f) => n + statSync(new URL(f + '.wav', S)).size, 0) / 1e6; if (mb > 40) no('over 40 MB');
console.log(`${Object.keys(book).length} lines, ${files.length} recordings, ${mb.toFixed(1)} MB, ${kinds.length} kinds, ${cast.length} named people, ${arts.reduce((n, l) => n + l.split(';').length, 0)} techniques, ${bad} wrong`);
