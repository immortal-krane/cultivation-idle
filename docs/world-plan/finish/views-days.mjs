// For views-days.sh: puts a test account's last moment back, so that the game lets the time go by until the next day of the game with day % every === on.
import fs from 'node:fs'
const [file, every, on] = process.argv.slice(2), row = JSON.parse(fs.readFileSync(file, 'utf8')), s = row.data, DAY = 1440
if (!/\(test\)$/.test(s?.player?.name ?? '')) throw new Error('This is not the test cultivator. Nothing was changed.')
let d = Math.floor(s.time.worldSec / DAY) + 1; while (d % +every !== +on) d++
s.lastUpdate = Date.now() - (d * DAY + 60 - s.time.worldSec) * 1000; s.edited = true; delete s.csum
fs.writeFileSync(file, JSON.stringify(row)); console.log(`day ${d} of the game, every ${every} on ${on}`)
