// git show <branch>:docs/world-plan/finish/proof-views.txt | node one-land.mjs <land>: the views of that land, each with the rows it is for above it
import fs from 'node:fs'
const land = process.argv[2]; let rows = []
for (const l of fs.readFileSync(0, 'utf8').split(/\r?\n/)) { if (/^# [A-Z]+\d/.test(l)) rows.push(l); else if (/^\w+-/.test(l)) { if (l.startsWith(land + '-')) console.log([...rows, l].join('\n')); rows = [] } }
