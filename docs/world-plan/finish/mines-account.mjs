// A test cultivator for the check of the three mines (-savecheck lastlands -only mines, mines-again, mines-later). Only for the folders of our own runs.
//   node docs/world-plan/finish/mines-account.mjs <account folder> ready <kunlun | fallenBattlefield | soulValley>
//        before the first visit: the save counts them in that land, and their mining is at level 30 (black iron asks for 25, spirit jade for 16)
//   node docs/world-plan/finish/mines-account.mjs <account folder> later <land>
//        after mines-again: "they were away for three days": puts the save's last moment back by three days of the game and a minute, and the game itself
//        lets that time go by when it opens the save. Says which veins were picked, and stops if none was: then there is nothing to grow back.
// It touches nobody's cultivator but one called "(test)", keeps the save as it was beside it (slot0.before-mines.json), and marks the save as edited.
import fs from 'node:fs'
import path from 'node:path'
import { xpForLevel } from '../../../src/engine/xp.ts'

const DAY = 1440, DAYS = 3, LEVEL = 30, MINES = ['kunlun', 'fallenBattlefield', 'soulValley'] // seconds of a day of the walk; days until a vein is whole (explore.ts)
const [dir, how, land] = process.argv.slice(2), file = path.join(dir ?? '', 'slot0.json')
if (!MINES.includes(land)) throw new Error(`Which mine? ${MINES.join(', ')}.`)
const row = JSON.parse(fs.readFileSync(file, 'utf8')), s = row.data
if (!/\(test\)$/.test(s?.player?.name ?? '')) throw new Error('This is not the test cultivator. Nothing was changed.')
const picked = Object.entries(s.walk.picked).map(([k, day]) => `${k} on day ${day}`).join(', ')
if (how === 'ready') {
  if (picked) throw new Error(`Some veins are picked already (${picked}): the first visit wants an account that has worked none. Nothing was changed.`)
  Object.assign(s.map, { regionId: land, travellingTo: null, arrivesOnDay: -1 }); if (!s.map.visited.includes(land)) s.map.visited.push(land)
  s.skills.mining.xp = Math.max(s.skills.mining.xp, xpForLevel(LEVEL))
} else if (how === 'later') {
  if (!picked) throw new Error('No vein is picked in this save, so nothing can grow back. Nothing was changed.')
  if (s.map.regionId !== land) throw new Error(`The save counts them in ${s.map.regionId}. Nothing was changed.`)
  s.lastUpdate = Date.now() - (DAYS * DAY + 60) * 1000
} else throw new Error('ready or later?')
fs.copyFileSync(file, path.join(dir, 'slot0.before-mines.json'))
s.edited = true; delete s.csum // it was right for the save as it was
fs.writeFileSync(file, JSON.stringify(row))
console.log(how === 'ready' ? `${s.player.name}: in ${land}, mining level ${LEVEL} (${s.skills.mining.xp} experience)` : `${s.player.name}: ${DAYS} days on; picked: ${picked}`)
