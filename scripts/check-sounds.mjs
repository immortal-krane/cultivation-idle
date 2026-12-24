// node scripts/check-sounds.mjs            : what is wrong with the sounds of the Unity game, measured from the files
// node scripts/check-sounds.mjs --all      : every line of the list too, with who plays it, how loud and how often
// node scripts/check-sounds.mjs --loops    : the measures of every loop
//   --with <folder> : look there too for recordings that are not here (the 25 of the Park Service are kept out of git)
//   --rules         : only try the rules in Core/SoundRules.cs, with the compiler that comes with Unity (Unity itself stays shut)
//   --prove         : first measure sounds with known faults, to show that the measures find them
//
// It reads the list (Assets/Sounds/Resources/Sounds/book.txt), the recordings beside it and the client's code, and opens neither
// Unity nor a sound card. It says what can be counted. Whether a sound is the right one, only an ear can say.
// It ends with 1 when something is broken (a name nobody knows, a line nobody plays, a file that cannot be read); a measure that
// is only odd is listed under "To listen to" and breaks nothing.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const SOUNDS = join(root, 'unity/AscendantDaoSteam/Assets/Sounds/Resources/Sounds');
const CODE = join(root, 'unity/AscendantDaoSteam/Assets/Scripts');
const WEB = join(root, 'src/assets/sfx');
const extra = process.argv.includes('--with') ? process.argv[process.argv.indexOf('--with') + 1] : null;
const say = process.argv.includes('--all'), sayLoops = process.argv.includes('--loops');
if (process.argv.includes('--rules')) {
  const hub = 'C:/Program Files/Unity/Hub/Editor', first = (dir, begins = '') => { const f = existsSync(dir) ? readdirSync(dir).filter((x) => x.startsWith(begins)).sort().pop() : null; return f ? join(dir, f) : null; };
  const sdk = readdirSync(hub).map((v) => join(hub, v, 'Editor/Data/DotNetSdk')).filter((d) => first(join(d, 'shared/Microsoft.NETCore.App'), '8.')).pop(), run = join(sdk, 'dotnet.exe'), csc = join(first(join(sdk, 'sdk')), 'Roslyn/bincore/csc.dll'), lib = first(join(sdk, 'shared/Microsoft.NETCore.App'), '8.'), out = mkdtempSync(join(tmpdir(), 'sound-rules-'));
  let end = 0;
  try {
    execFileSync(run, ['exec', csc, '-nologo', '-nostdlib', '-noconfig', '-langversion:9.0', `-out:${join(out, 'check.dll')}`, ...['System.Runtime', 'System.Collections', 'System.Linq', 'System.Console', 'System.Private.CoreLib'].map((n) => `-r:${join(lib, `${n}.dll`)}`), join(root, 'unity/tools/SoundRulesCheck.cs'), join(CODE, 'Core/SoundRules.cs')], { stdio: 'inherit' });
    writeFileSync(join(out, 'check.runtimeconfig.json'), JSON.stringify({ runtimeOptions: { tfm: 'net8.0', framework: { name: 'Microsoft.NETCore.App', version: lib.split(/[\\/]/).pop() } } }));
    execFileSync(run, ['exec', join(out, 'check.dll')], { stdio: 'inherit' });
  } catch { end = 1; } finally { rmSync(out, { recursive: true, force: true }); }
  process.exit(end);
}
const text = (p) => readFileSync(p, 'utf8');
const broken = [], odd = [];

// ------------------------------------------------------------ the list

const book = new Map();
for (const [i, raw] of text(join(SOUNDS, 'book.txt')).split(/\r?\n/).entries()) {
  const line = raw.trim();
  if (!line || line[0] === '#') continue;
  const p = line.split('|').map((x) => x.trim());
  if (p.length < 5) { broken.push(`line ${i + 1} is too short: ${line}`); continue; }
  const e = { name: p[0], takes: p[1].split(/\s+/).filter(Boolean), loud: +p[2], pitch: +p[3], reach: +p[4], more: p[5] ?? '' };
  if (book.has(e.name)) broken.push(`twice in the list: ${e.name}`);
  if (![e.loud, e.pitch, e.reach].every(Number.isFinite)) broken.push(`a number that is none: ${e.name}`);
  if (e.loud <= 0 || e.loud > 1) broken.push(`${e.name}: loudness ${e.loud} is not between 0 and 1`);
  if (e.pitch < 0.3 || e.pitch > 2.5) broken.push(`${e.name}: height ${e.pitch} is outside what the code allows`);
  book.set(e.name, e);
}

// ------------------------------------------------------------ the code that plays it

const code = new Map();
(function go(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) go(join(dir, f.name));
    else if (f.name.endsWith('.cs')) code.set(f.name, text(join(dir, f.name)));
  }
})(CODE);
const every = [...code.values()].join('\n');
const inCode = (s) => every.includes(`"${s}"`);
/** The files that name a thing, for the table. */
const where = (s) => [...code].filter(([, t]) => t.includes(s)).map(([n]) => n.replace('.cs', '')).slice(0, 4).join(', ');

/** Which strokes each craft's scene asks for: its own body and those it is made from. */
const scenes = new Map();
for (const t of code.values()) for (const m of t.matchAll(/class (\w+)Scene : (\w+)/g)) {
  const from = m.index, next = t.slice(from + 10).search(/\n {4}public (?:abstract |sealed )?class /), body = t.slice(from, next < 0 ? undefined : from + 10 + next);
  scenes.set(m[1], { base: m[2].replace(/Scene$/, ''), of: new Set([...body.matchAll(/Of\.(\w+)/g)].map((x) => x[1])) });
}
const strokes = (craft) => { const s = scenes.get(craft); return s ? new Set([...s.of, ...strokes(s.base)]) : new Set(); };
const crafts = new Map([...scenes.keys()].map((c) => [c, strokes(c)]));
for (const m of (code.get('SoundBook.cs') ?? '').matchAll(/craft = "(\w+)";.*?\/\/ a kind of (\w+)/g)) crafts.set(m[1], strokes(m[2])); // a scene that is two crafts

const breeds = new Set([...text(join(root, 'src/data/hunt.ts')).matchAll(/'(\w+)'/g), ...text(join(root, 'src/data/combat.ts')).matchAll(/id: '(\w+)'/g), ...text(join(root, 'src/data/terrors.ts')).matchAll(/'?(\w+)'?/g)].map((m) => m[1]));
const terror = (id) => breeds.has(id) || breeds.has(id.replace(/^terror_/, ''));
const people = new Set([...(code.get('Folk.cs') ?? '').matchAll(/\{ "(\w+)", new Stand\(/g)].map((m) => m[1])); // who has a place of their own in this world
const lands = new Set([...(code.get('LandSound.cs') ?? '').matchAll(/\{ "(\w+)", A\(/g)].map((m) => m[1]));
const arts = new Map();
for (const l of text(join(SOUNDS, 'arts.txt')).split(/\r?\n/)) if (l.includes('|') && l[0] !== '#') arts.set(l.split('|')[0].trim(), l.split('|')[1].split(';').filter((x) => x.trim()).length);
const doing = (name, words) => new RegExp(words).test(code.get(name) ?? '');

/** Who plays a line, or null when nobody does. */
function player(e) {
  const p = e.name.split('.');
  switch (p[0]) {
    case 'hand': {
      const of = p[p.length - 1];
      if (p.length === 2) return new RegExp(`Of\\.${of}\\b`).test(every) ? 'the work of the hands' : null;
      return crafts.get(p[1])?.has(of) ? `the ${p[1]} work` : null;
    }
    case 'art': return p[1] === 'none' ? 'a technique nobody has sorted' : arts.has(p[1]) ? `${arts.get(p[1])} techniques` : null;
    case 'monster': return terror(p.slice(1, -1).join('.')) && doing('SoundBeasts.cs', `"${p[p.length - 1]}"`) ? 'SoundBeasts' : null;
    case 'folk': return doing('SoundFolk.cs', `"${p[1]}"`) && doing('SoundFolk.cs', `"${p[2]}"`) ? 'SoundFolk' : null;
    case 'cast': return people.has(p[1]) && doing('SoundFolk.cs', `"${p[2]}"`) ? 'SoundFolk' : null;
    case 'place': return lands.has(p[1]) ? 'SoundPlaces' : null;
    case 'land': return new RegExp(`(?:C\\(|Made\\()"${p[1]}"`).test(every) ? 'LandSound' : null;
    case 'room': return doing('SoundRooms.cs', `"${p[1]}"`) || inCode(e.name) ? 'SoundRooms' : null;
    default: return inCode(e.name) ? where(`"${e.name}"`) : null;
  }
}

// What the code asks for by its full name, and is not in the list.
for (const m of every.matchAll(/"((?:act|door|cave|town|wings|birds|qi|work|water)\.[a-z.]*[a-z])"/g)) if (!book.has(m[1])) broken.push(`the code asks for ${m[1]}, which is not in the list`);

// ------------------------------------------------------------ measuring

/** A WAV's samples, one channel, -1 to 1. */
function wav(file) {
  const b = readFileSync(file);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') throw new Error('no WAV');
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) {
    const id = b.toString('latin1', at, at + 4), size = b.readUInt32LE(at + 4), from = at + 8;
    if (id === 'fmt ') fmt = { kind: b.readUInt16LE(from), channels: b.readUInt16LE(from + 2), rate: b.readUInt32LE(from + 4), bits: b.readUInt16LE(from + 14) };
    if (id === 'data') data = b.subarray(from, Math.min(b.length, from + size));
    at = from + size + (size & 1);
  }
  if (!fmt || !data) throw new Error('no sound in it');
  const step = fmt.bits / 8, n = Math.floor(data.length / step / fmt.channels), x = new Float32Array(n);
  const one = fmt.kind === 3 ? (o) => data.readFloatLE(o) : fmt.bits === 16 ? (o) => data.readInt16LE(o) / 32768 : fmt.bits === 24 ? (o) => data.readIntLE(o, 3) / 8388608 : fmt.bits === 32 ? (o) => data.readInt32LE(o) / 2147483648 : (o) => (data[o] - 128) / 128;
  let clipped = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.channels; c++) { const v = one((i * fmt.channels + c) * step); if (Math.abs(v) >= 0.9995) clipped++; s += v; } x[i] = s / fmt.channels; }
  return { x, rate: fmt.rate, channels: fmt.channels, bits: fmt.bits, clipped };
}

const dB = (p) => (p > 1e-12 ? 10 * Math.log10(p) : -120);
/** One filter of the second order over a copy. */
function filter(x, [b0, b1, b2, a1, a2]) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
/** The ear's weighting of ITU-R BS.1770, worked out for any rate. */
function weigh(x, rate) {
  let K = Math.tan((Math.PI * 1681.974) / rate), Q = 0.7071752, V = 10 ** (3.99984 / 20), Vb = V ** 0.4996667, a = 1 + K / Q + K * K;
  const y = filter(x, [(V + (Vb * K) / Q + K * K) / a, (2 * (K * K - V)) / a, (V - (Vb * K) / Q + K * K) / a, (2 * (K * K - 1)) / a, (1 - K / Q + K * K) / a]);
  K = Math.tan((Math.PI * 38.13547) / rate); Q = 0.5003270; a = 1 + K / Q + K * K;
  return filter(y, [1, -2, 1, (2 * (K * K - 1)) / a, (1 - K / Q + K * K) / a]);
}
const power = (x, a, b) => { let s = 0; a = Math.max(0, a | 0); b = Math.min(x.length, b | 0); for (let i = a; i < b; i++) s += x[i] * x[i]; return s / Math.max(1, b - a); };

/** How loud to the ear: the parts of 0.1 s that are not silence, together. */
function loudness(x, rate) {
  const y = weigh(x, rate), w = Math.max(1, (rate * 0.1) | 0), parts = [];
  for (let i = 0; i < y.length; i += w) parts.push(power(y, i, i + w));
  const top = Math.max(...parts), kept = parts.filter((p) => p > top * 0.03); // within 15 dB of its loudest
  return dB(kept.reduce((a, b) => a + b, 0) / Math.max(1, kept.length)) - 0.691;
}

/** Where the sound lies, in five bands, in dB. */
function bands(x, rate, from, to) {
  const part = x.subarray(Math.max(0, from | 0), Math.min(x.length, to | 0));
  return [150, 500, 1500, 4500, 9000].map((f) => { const w = 2 * Math.PI * Math.min(f, rate * 0.45) / rate, al = Math.sin(w) / 1.4, a = 1 + al; return dB(power(filter(part, [al / a, 0, -al / a, (-2 * Math.cos(w)) / a, (1 - al) / a]), 0, part.length)); });
}

function measure({ x, rate, channels, bits, clipped }) {
  const n = x.length;
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(x[i]));
  const still = Math.max(0.001, peak * 0.01); let a = 0, b = n - 1; while (a < n && Math.abs(x[a]) < still) a++; while (b > a && Math.abs(x[b]) < still) b--;
  return { x, rate, channels, bits, clipped, seconds: n / rate, peak, before: a / rate, after: (n - 1 - b) / rate, loud: loudness(x, rate), ends: Math.abs(x[n - 1]) };
}

/** How a loop meets itself: the step from its last sample to its first against its usual steps, and how the last and the first half second differ. */
function join_(m) {
  const { x, rate } = m, n = x.length; let sum = 0; for (let i = 1; i < n; i++) sum += (x[i] - x[i - 1]) ** 2;
  const usual = Math.sqrt(sum / n), step = Math.abs(x[0] - x[n - 1]) / Math.max(1e-6, usual), half = Math.min(n / 2, rate * 0.5);
  const start = bands(x, rate, 0, half), end = bands(x, rate, n - half, n), level = dB(power(x, 0, half)) - dB(power(x, n - half, n));
  // The same measure between neighbours all through it: a sound that always changes may change at its join too.
  const usualLevel = []; for (let i = half; i + half < n; i += half) usualLevel.push(Math.abs(dB(power(x, i, i + half)) - dB(power(x, i - half, i)))); usualLevel.sort((p, q) => p - q);
  const own = usualLevel[Math.floor(usualLevel.length * 0.9)] ?? 0, colour = Math.max(...start.map((s, i) => (Math.max(s, end[i]) > -75 ? Math.abs(s - end[i]) : 0)));
  // A dip: 40 ms at either side of the join against the whole.
  const whole = dB(power(x, 0, n)), dip = whole - dB((power(x, 0, rate * 0.04) + power(x, n - rate * 0.04, n)) / 2);
  // What one would know it by: how far its loudest quarter second stands over the usual one, and when it comes.
  const parts = [], q = (rate * 0.25) | 0; for (let i = 0; i + q <= n; i += q) parts.push(dB(power(x, i, i + q))); const mid = [...parts].sort((p, r) => p - r)[parts.length >> 1], top = Math.max(...parts);
  return { step, level, own, colour, dip, stands: top - mid, when: parts.indexOf(top) * 0.25, bad: step > 6 || Math.abs(level) > Math.max(3, own + 1) || dip > 10 };
}

if (process.argv.includes('--prove')) {
  const rate = 44100, of = (s, f) => Float32Array.from({ length: (s * rate) | 0 }, (_, i) => f(i / rate, i)), tone = (t) => 0.3 * Math.sin(2 * Math.PI * 440 * t), as = (x) => measure({ x, rate, channels: 1, bits: 16, clipped: 0 });
  let seed = 7; const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741824 - 1) * 0.2;
  const even = as(of(10, noise)), whole = as(of(10, tone)), cut = as(of(10.0007, tone)), sinks = as(of(10, (t) => noise() * (1 - 0.08 * t))), hole = as(of(10, (t) => (t < 0.05 || t > 9.95 ? 0 : noise()))), late = as(of(2, (t) => (t < 0.5 || t > 1 ? 0 : tone(t)))), soft = as(of(2, (t) => tone(t) / 10));
  const must = [['even noise meets itself', !join_(even).bad], ['a whole tone meets itself', !join_(whole).bad], ['a tone cut in mid swing does not', join_(cut).step > 6], ['noise that sinks does not', join_(sinks).bad], ['noise with a hole at its join does not', join_(hole).bad], ['half a second of silence before is found', Math.abs(late.before - 0.5) < 0.01], ['a second of silence after is found', Math.abs(late.after - 1) < 0.01], ['ten times softer is 20 dB softer', Math.abs(whole.loud - soft.loud - 20) < 0.1]];
  for (const [what, ok] of must) { console.log((ok ? 'ok    ' : 'WRONG ') + what); if (!ok) process.exitCode = 1; }
  if (process.exitCode) { console.log(join_(even), join_(whole), join_(cut), join_(sinks), join_(hole)); process.exit(1); } console.log('');
}

const files = readdirSync(SOUNDS).filter((f) => /\.(wav|ogg|mp3)$/i.test(f)), have = new Map(files.map((f) => [f.replace(/\.\w+$/, ''), join(SOUNDS, f)])), got = new Map();
if (extra) for (const f of readdirSync(extra)) if (f.endsWith('.wav') && !have.has(f.slice(0, -4))) have.set(f.slice(0, -4), join(extra, f));
for (const [name, f] of have) try { if (f.endsWith('.wav')) got.set(name, measure(wav(f))); else odd.push(`${f}: only its header can be read here, so it is not measured`); } catch (e) { broken.push(`${f} cannot be read: ${e.message}`); }

// ------------------------------------------------------------ what is wrong

const used = new Map();
for (const e of book.values()) for (const t of e.takes) { if (!used.has(t)) used.set(t, []); used.get(t).push(e); }
const known = existsSync(join(root, 'unity/out/handover/world-overhaul/prep/home-and-sound/sounds/SOURCES.csv')) ? text(join(root, 'unity/out/handover/world-overhaul/prep/home-and-sound/sounds/SOURCES.csv')) : '';
const away = new Set(), none = [];
for (const [t, by] of used) if (!have.has(t)) { if (t.startsWith('nps-') && known.includes(`\n${t}.wav,`)) away.add(t); else none.push(`${t} (${by.map((e) => e.name).join(', ')})`); }
for (const n of none) broken.push(`no recording: ${n}`);
const spare = [...have.keys()].filter((t) => !used.has(t));
const nobody = [...book.values()].filter((e) => !player(e));
for (const e of nobody) broken.push(`no code plays ${e.name}`);
const mute = [...book.values()].filter((e) => e.takes.every((t) => !have.has(t)));

/** A line's group, whose members should be about as loud as each other. */
const group = (e) => { const p = e.name.split('.'); return p[0] === 'monster' ? `monster ${p[p.length - 1]}` : p[0] === 'place' || p[0] === 'land' || p[0] === 'cave' || p[0] === 'town' ? (/\bloop\b/.test(e.more) ? 'loops of places' : 'calls of places') : p[0] === 'folk' || p[0] === 'cast' ? `voices, ${p[p.length - 1]}` : p[0] === 'act' ? null : p[0]; };
/** What the code makes of a line's loudness: a land's call has one of its own (LandSound.cs), the surf half. */
const calls = new Map(); for (const m of (code.get('LandSound.cs') ?? '').matchAll(/C\("(\w+)", Where\.\w+, [\d., ]*?([\d.]+)f, [\d.]+f, [\d.]+f[,)]/g)) { if (!calls.has(m[1])) calls.set(m[1], []); calls.get(m[1]).push(+m[2]); }
const share = (e) => { const v = e.name.startsWith('land.') ? e.name.slice(5) : ''; const all = calls.get(v); return v === 'surf-loop' ? 0.5 : all ? all.reduce((a, b) => a + b, 0) / all.length : 1; };
const heard = (e) => { const all = e.takes.filter((t) => got.has(t)).map((t) => got.get(t).loud); return all.length ? all.reduce((a, b) => a + b, 0) / all.length + 20 * Math.log10(e.loud * share(e)) : null; };
const groups = new Map();
for (const e of book.values()) { const g = group(e), l = heard(e); if (g && l !== null) { if (!groups.has(g)) groups.set(g, []); groups.get(g).push([e, l]); } }
const middle = (a) => [...a].sort((p, q) => p - q)[a.length >> 1];
for (const [g, all] of groups) { const m = middle(all.map(([, l]) => l)), far = g.startsWith('monster') ? 12 : 10; for (const [e, l] of all) if (Math.abs(l - m) > far) odd.push(`${e.name} is ${Math.abs(l - m).toFixed(0)} dB ${l > m ? 'louder' : 'softer'} than the middle of its group (${g})`); }
for (const e of book.values()) { const l = e.takes.filter((t) => got.has(t)).map((t) => [t, got.get(t).loud]); if (l.length > 1) { l.sort((a, b) => a[1] - b[1]); const d = l[l.length - 1][1] - l[0][1]; if (d > 12) odd.push(`${e.name}: ${l[l.length - 1][0]} is ${d.toFixed(0)} dB louder than ${l[0][0]}, its other take`); } }

/** Every loop goes through SoundLoop.cs, which never plays a recording's own join. A source that loops by itself would. */
const passes = doing('SoundLoop.cs', 'SoundRules\\.Pass\\('), bare = ['Soundscape.cs', 'SoundPlaces.cs', 'SoundRooms.cs', 'SoundWorks.cs', 'LandSound.cs'].filter((f) => /\.loop = true/.test(code.get(f) ?? ''));
for (const f of bare) broken.push(`${f} loops a recording end to end, and not through SoundLoop.cs`);
const loopTakes = new Map();
for (const e of book.values()) if (/\bloop\b/.test(e.more)) for (const t of e.takes) if (got.has(t)) loopTakes.set(t, e.name);
const loops = [...loopTakes].map(([t, name]) => ({ t, name, m: got.get(t), j: join_(got.get(t)) }));
for (const { t, name, m, j } of loops) {
  if (j.bad && !passes) odd.push(`${t} (${name}) does not meet itself: a step of ${j.step.toFixed(1)} times its usual one, ${j.level.toFixed(1)} dB from end to start (its own changes: ${j.own.toFixed(1)}), ${j.dip.toFixed(0)} dB of a dip`);
  if (j.stands > 12) odd.push(`${t} (${name}) has one moment ${j.stands.toFixed(0)} dB over the rest at ${j.when.toFixed(1)} s, which comes again ${passes ? 'in most rounds, at no fixed beat' : `every ${m.seconds.toFixed(0)} s`}`);
  if (m.seconds < 8 && !passes) odd.push(`${t} (${name}) comes round every ${m.seconds.toFixed(1)} s`);
}
for (const [t, m] of got) {
  const by = used.get(t); if (!by) continue; const loop = loopTakes.has(t), who = `${t} (${by.slice(0, 3).map((e) => e.name).join(', ')}${by.length > 3 ? ` and ${by.length - 3} more` : ''})`;
  if (m.clipped > 8) odd.push(`${who}: ${m.clipped} samples cut off at the top`);
  if (m.peak < 0.05) odd.push(`${who}: hardly anything in it, loudest ${m.peak.toFixed(3)}`);
  if (loop) continue;
  if (m.before > 0.15) odd.push(`${who}: ${m.before.toFixed(2)} s of silence before it begins`);
  if (m.after > 0.6) odd.push(`${who}: ${m.after.toFixed(2)} s of silence after it`);
  if (m.seconds < 0.04) odd.push(`${who}: only ${(m.seconds * 1000).toFixed(0)} ms long`);
  if (m.seconds > 15) odd.push(`${who}: ${m.seconds.toFixed(0)} s long, for something heard once`);
  if (m.ends > 0.1) odd.push(`${who}: breaks off at ${m.ends.toFixed(2)}, a click`);
}

// The eight that belong to one place each: the table of SoundLandmarks.cs against the code that makes them.
const marks = [...(code.get('SoundLandmarks.cs') ?? '').matchAll(/name = "([^"]+)", voice = "([^"]+)", place = "(\w*)", near = ([\d.]+)f, reach = ([\d.]+)f/g)], wonders = code.get('Wonders.cs') ?? '', rings = code.get('BlowRings.cs') ?? '';
if (marks.length !== 8) broken.push(`SoundLandmarks.cs has ${marks.length} landmark sounds and not eight`);
for (const [, name, voice, place, near, reach] of marks) {
  const m = voice === 'growl' ? /minDistance = ([\d.]+)f; \S*maxDistance = ([\d.]+)f/.exec(rings) : new RegExp(`Voice\\(Tone\\.\\w+\\("${voice}"[^;]*?\\), ([\\d.]+)f, ([\\d.]+)f, (?:true|false)\\)`).exec(wonders);
  if (!m) broken.push(`${name}: the code makes no ${voice}`); else if (+m[1] !== +near || +m[2] !== +reach) broken.push(`${name}: ${near} to ${reach} m in the table, ${m[1]} to ${m[2]} m in the code`);
  if (place && !wonders.includes(`{ "${place}",`)) broken.push(`${name}: no wonder stands at ${place}`);
}

// The website's own, which are heard first (Soundscape.cs): there is no reader of OGG here, so only their length is known.
const web = existsSync(WEB) ? readdirSync(WEB).filter((f) => f.endsWith('.ogg')) : [];
const length = (f) => { const b = readFileSync(join(WEB, f)), at = b.lastIndexOf('OggS'), id = b.indexOf('\x01vorbis'); return id < 0 || at < 0 ? null : Number(b.readBigInt64LE(at + 6)) / b.readUInt32LE(id + 12); };
const webNames = web.map((f) => f.slice(0, -4)), webUnused = [...new Set(webNames.map((n) => n.replace(/-\d+$/, '')))].filter((n) => !inCode(n) && !(n.startsWith('step-') && inCode('step-')));

// ------------------------------------------------------------ told

const kinds = new Map(); for (const e of book.values()) { const k = e.name.split('.')[0]; kinds.set(k, (kinds.get(k) ?? 0) + 1); }
if (say) {
  console.log('line | recordings | played by | loud | height | metres | when\n--- | --- | --- | --- | --- | --- | ---');
  for (const e of book.values()) console.log(`${e.name} | ${e.takes.map((t) => (have.has(t) ? t : `${t} (none)`)).join(' ')} | ${player(e) ?? 'NOBODY'} | ${e.loud}${heard(e) === null ? '' : ` (${heard(e).toFixed(0)} dB)`} | ${e.pitch} | ${e.reach || 'their own'} | ${e.more}`);
  console.log('');
}
if (sayLoops) for (const { t, name, m, j } of loops) console.log(`loop ${t} (${name}): ${m.seconds.toFixed(1)} s, ${m.loud.toFixed(0)} dB, step ${j.step.toFixed(1)}, end to start ${j.level.toFixed(1)} dB (its own ${j.own.toFixed(1)}), colour ${j.colour.toFixed(1)} dB, dip ${j.dip.toFixed(1)} dB, its loudest moment ${j.stands.toFixed(0)} dB over the usual at ${j.when.toFixed(1)} s`);
console.log(`${book.size} lines: ${[...kinds].map(([k, n]) => `${n} ${k}`).join(', ')}.`);
console.log(`${files.length} recordings, ${got.size} measured. ${web.length} of the website's, ${web.filter((f) => length(f) !== null).length} with a length.`);
if (away.size) console.log(`Not on this disk, kept out of git on purpose: ${[...away].sort().join(' ')}. Silent until they are put in: ${mute.map((e) => e.name).join(' ')}.`);
console.log(spare.length ? `Recordings no line uses: ${spare.join(' ')}.` : 'No recording is without a line.');
console.log(`${marks.length} landmark sounds held against the code.`);
if (webUnused.length) console.log(`The website's own that no code plays: ${webUnused.join(' ')}.`);
console.log(`\nTo listen to (${odd.length}):`); for (const o of odd) console.log('  ' + o);
console.log(`\nBroken (${broken.length}):`); for (const o of broken) console.log('  ' + o);
process.exit(broken.length ? 1 : 0);
