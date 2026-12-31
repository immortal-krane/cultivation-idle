// Every FAIL and every hung or unfinished run in a folder of results, by name: node docs/world-plan/finish/fails.mjs [folder] [--since "2026-12-31 00:00"]
// The number the play scripts print counts the game's log only; what a check found stands in its own text files. Ends with 1 if there is any.
import fs from 'node:fs'
import path from 'node:path'
const args = process.argv.slice(2), i = args.indexOf('--since'), since = i < 0 ? 0 : new Date(args.splice(i, 2)[1]).getTime(), root = args[0] ?? 'unity/out/e6'
let runs = 0, all = 0; const empty = []
for (const d of fs.readdirSync(root, { withFileTypes: true })) {
  if (!d.isDirectory() || /(^|-)acc(-|$)|^overhaul$/.test(d.name)) continue
  const dir = path.join(root, d.name), files = fs.readdirSync(dir).filter(f => f.endsWith('.txt') && f !== 'log.txt' && fs.statSync(path.join(dir, f)).mtimeMs >= since)
  if (!files.length) { if (fs.statSync(dir).mtimeMs >= since) empty.push(d.name); continue }
  runs++; const bad = new Set(files.flatMap(f => fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).filter(l => /^FAIL/.test(l)))); all += bad.size
  if (bad.size) { console.log(`${d.name}: ${bad.size}`); for (const l of bad) console.log('  ' + l.slice(0, 260)) }
}
console.log(`${runs} runs, ${all} FAIL${empty.length ? '; no result in: ' + empty.join(', ') : ''}`); process.exit(all ? 1 : 0)
