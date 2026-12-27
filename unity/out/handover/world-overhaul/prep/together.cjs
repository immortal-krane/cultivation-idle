// Do the waiting pack-only drafts go on together, compile, and come out one by one? Everything happens in a copy outside the repo;
// Unity is not needed and no working file is touched. Shaders and pictures cannot be proven here.
//   node unity/out/handover/world-overhaul/prep/together.cjs <empty folder outside the repo> <draft> <draft> ...
// The table of the last run: PACK-ONLY-TOGETHER.md. A draft is a path under prep/ without ".patch", in the order they go on. Three compiles for each case, with Unity's own compiler and
// its own last lists: the game as the editor has it, the editor's code, and the game as it is packed.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const prep = __dirname, repo = path.resolve(prep, '../../../../..'), project = path.join(repo, 'unity/AscendantDaoSteam');
const [where, ...drafts] = process.argv.slice(2), out = path.resolve(where || '.'), slash = p => p.replace(/\\/g, '/');
const rel = path.relative(repo, out); if (!where || !drafts.length || !(rel.startsWith('..') || path.isAbsolute(rel))) { console.log('name a folder outside the repo, then the drafts'); process.exit(1); }
if (fs.existsSync(out) && fs.readdirSync(out).length) { console.log('the folder is not empty: ' + out); process.exit(1); }
const kept = ['unity/AscendantDaoSteam/Assets/Editor', 'unity/AscendantDaoSteam/Assets/Scripts', 'unity/AscendantDaoSteam/Assets/Shaders', 'unity/AscendantDaoSteam/Assets/Resources', 'src/steam'];
const text = /\.(cs|shader|hlsl|ts|tsx|meta|json|asmdef|mjs|txt)$/;
function copy(from, to) {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { copy(a, b); continue; } if (!text.test(e.name) || fs.statSync(a).size > 4e6) continue;
    fs.mkdirSync(to, { recursive: true }); fs.writeFileSync(b, fs.readFileSync(a, 'latin1').replace(/\r\n/g, '\n'), 'latin1');
  }
}
const base = path.join(out, 'today'); for (const k of kept) copy(path.join(repo, k), path.join(base, k));
fs.mkdirSync(path.join(out, 'patches'));
const patch = {}; drafts.forEach((d, i) => { patch[d] = path.join(out, 'patches', i + '.patch'); fs.writeFileSync(patch[d], fs.readFileSync(path.join(prep, d + '.patch'), 'latin1').replace(/\r\n/g, '\n'), 'latin1'); });
// Files a draft changes that lie elsewhere (a tool, the ignore list) come along too.
const extra = [...new Set(drafts.flatMap(d => [...fs.readFileSync(patch[d], 'latin1').matchAll(/^--- a\/([^\t\r\n]+)/gm)].map(m => m[1])))].filter(p => !kept.some(k => p.startsWith(k + '/')) && fs.existsSync(path.join(repo, p)));
for (const p of extra) { fs.mkdirSync(path.dirname(path.join(base, p)), { recursive: true }); fs.writeFileSync(path.join(base, p), fs.readFileSync(path.join(repo, p), 'latin1').replace(/\r\n/g, '\n'), 'latin1'); }
function put(dir, d, back) { const r = spawnSync('git', ['apply', '--whitespace=nowarn', ...(back ? ['-R'] : []), patch[d]], { cwd: dir, encoding: 'utf8' }); if (r.status !== 0) console.log('   ' + r.stderr.trim()); return r.status === 0; }
function fresh(name, from) { const dir = path.join(out, name); fs.cpSync(from, dir, { recursive: true }); if (!fs.existsSync(path.join(dir, '.git'))) { spawnSync('git', ['init', '-q'], { cwd: dir }); spawnSync('git', ['config', 'core.autocrlf', 'false'], { cwd: dir }); } return dir; }

const version = /m_EditorVersion: (\S+)/.exec(fs.readFileSync(path.join(project, 'ProjectSettings/ProjectVersion.txt'), 'utf8'))[1], sdk = 'C:/Program Files/Unity/Hub/Editor/' + version + '/Editor/Data/DotNetSdk';
const csc = path.join(sdk, 'sdk', fs.readdirSync(sdk + '/sdk')[0], 'Roslyn/bincore/csc.dll'), bee = path.join(project, 'Library/Bee/artifacts');
function list(kind, name) { // the newest list Unity itself made: E for the editor, P for the pack
  const all = fs.readdirSync(bee).filter(d => d.endsWith(kind + '.dag')).map(d => path.join(bee, d, 'AscendantDao.' + name + '.rsp')).filter(f => fs.existsSync(f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return fs.readFileSync(all[0], 'utf8').split(/\r?\n/);
}
function scripts(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? scripts(path.join(dir, e.name)) : e.name.endsWith('.cs') ? [slash(path.join(dir, e.name))] : []); }
function wait() { let said = false; while (os.freemem() < 5e9) { if (!said) console.log('   waiting: only ' + (os.freemem() / 1e9).toFixed(1) + ' GB free'); said = true; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15000); } }
function compile(dir, label) {
  let good = true;
  for (const [what, kind, name, sub] of [['game', 'E', 'Game', 'Scripts/Game'], ['editor', 'E', 'Editor', 'Editor'], ['pack', 'P', 'Game', 'Scripts/Game']]) {
    const dll = slash(path.join(dir, what)); let lines = [];
    for (const l of list(kind, name)) {
      const q = l.trim().replace(/^"|"$/g, ''); if (/^Assets\/.*\.cs$/.test(q)) continue;
      if (/^[-/]out:/.test(l)) lines.push('-out:"' + dll + '.dll"'); else if (/^[-/]refout:/.test(l)) lines.push('-refout:"' + dll + '.ref.dll"');
      else if (what === 'editor' && /AscendantDao\.Game\.ref\.dll/.test(l)) lines.push('-r:"' + slash(path.join(dir, 'game.ref.dll')) + '"'); else lines.push(l);
    }
    const files = scripts(path.join(dir, 'unity/AscendantDaoSteam/Assets', sub)); lines = lines.concat(files.map(f => '"' + f + '"')); fs.writeFileSync(dll + '.rsp', lines.join('\n')); wait();
    const r = spawnSync(sdk + '/dotnet.exe', [csc, '-noconfig', '@' + dll + '.rsp'], { cwd: project, encoding: 'utf8', maxBuffer: 1e8 }), errors = [...new Set((r.stdout + r.stderr).split(/\r?\n/).filter(l => /\berror\b/i.test(l)))];
    const made = fs.existsSync(dll + '.dll'), ok = r.status === 0 && !errors.length && made; good = good && ok;
    console.log('   ' + what + ': ' + files.length + ' files, ' + (ok ? '0 errors' : 'FAIL, ' + errors.length + ' errors' + (made ? '' : ', nothing made'))); errors.slice(0, 8).forEach(e => console.log('      ' + e.slice(0, 300)));
  }
  console.log((good ? 'PASS ' : 'FAIL ') + label); return good;
}
function same(a, b) { const names = d => kept.flatMap(k => { const all = []; (function go(x) { for (const e of fs.readdirSync(x, { withFileTypes: true })) e.isDirectory() ? go(path.join(x, e.name)) : all.push(slash(path.relative(d, path.join(x, e.name)))); })(path.join(d, k)); return all; }).concat(extra).sort(); const x = names(a), y = names(b); return x.join() === y.join() && x.every(f => fs.readFileSync(path.join(a, f)).equals(fs.readFileSync(path.join(b, f)))); }

let all = compile(fresh('case-today', base), "today's files as they are");
const bad = fresh('case-broken', base); fs.appendFileSync(path.join(bad, 'unity/AscendantDaoSteam/Assets/Scripts/Game/Hearths.cs'), '\nclass Broken { NoSuchThing x; }\n');
console.log('a broken copy, which must fail:'); if (compile(bad, 'the broken copy')) { console.log('THIS CHECK SEES NOTHING'); process.exit(1); }
const full = fresh('full', base); let on = [];
for (const d of drafts) { const ok = put(full, d); console.log((ok ? 'PASS ' : 'FAIL ') + d + ' goes on after ' + (on.join(', ') || 'nothing')); if (ok) on.push(d); else all = false; }
all = compile(fresh('case-all', full), 'all together: ' + on.join(', ')) && all;
for (const d of on) { const dir = fresh('case-without-' + d.replace(/\W/g, '_'), full), off = put(dir, d, true); if (!off) { console.log('FAIL ' + d + ' does not come out alone'); all = false; continue; } all = compile(dir, d + ' taken out alone, the others in') && all; }
const back = fresh('back', full); for (const d of [...on].reverse()) all = put(back, d, true) && all; const clean = same(base, back); console.log((clean ? 'PASS ' : 'FAIL ') + "all taken out again: today's files, byte for byte"); all = all && clean;
console.log(all ? 'ALL PASS' : 'SOMETHING FAILED'); process.exit(all ? 0 : 1);
