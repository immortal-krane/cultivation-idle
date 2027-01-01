// Cuts the ground round each place of eight lands out of the main PC's tiles: node ground-patches.mjs <checkout with the built lands> <lore with shared/world/spots> <file to write>
import fs from 'node:fs'
const [checkout, lore, to] = process.argv.slice(2), S = 29, N = 257, out = { side: S }, SIG = Buffer.from('0000000000000000000001000000550100000000', 'hex')
for (const land of ['blackwindMarsh', 'southernWilds', 'mirageSands', 'ghostlightFens', 'thousandIsles', 'cloudpiercer', 'frostpeak', 'willowmere']) {
  const t = fs.readFileSync(`${checkout}/unity/out/${land}-report.txt`, 'utf8').match(/heights kept from (-?[\d.]+) over ([\d.]+) m/), mem = {}
  const tile = (a, b) => mem[a + '_' + b] ??= (() => { const f = `${checkout}/unity/AscendantDaoSteam/Assets/World/Built/${land}/Tiles/Ground ${a}_${b}.asset`; if (!fs.existsSync(f)) return []; const d = fs.readFileSync(f), k = Buffer.alloc(4); k.writeInt32LE(N * N)
    for (let p = 0; (p = d.indexOf(k, p)) >= 0; p++) { const e = p + 4 + N * N * 2; if (e + SIG.length <= d.length && d.subarray(e, e + SIG.length).equals(SIG)) return new Int16Array(Uint8Array.from(d.subarray(p + 4, e)).buffer) } throw new Error('no heights in ' + f) })()
  const patches = []
  for (const [id, spot] of Object.entries(JSON.parse(fs.readFileSync(`${lore}/shared/world/spots/${land}.json`, 'utf8')).places)) {
    const things = Object.values(spot.run?.things ?? {}).map((x) => x.at).filter(Array.isArray), all = things.length ? things : [spot.at] // as views-inside.mjs
    const near = (q) => all.filter((x) => Math.hypot(x[0] - q[0], x[1] - q[1]) < 12).length, mid = all.reduce((a, b) => (near(b) > near(a) ? b : a))
    const x0 = Math.round(-mid[0]) - 14, z0 = Math.round(-mid[1]) - 14, v = new Int16Array(S * S); let gone = false
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = x0 + i, z = z0 + j, a = Math.floor(x / 256), b = Math.floor(z / 256), h = tile(a, b)[(z - b * 256) * N + x - a * 256]; if (h === undefined) gone = true; v[j * S + i] = h ?? -32768 } // no tile there
    if (gone) console.log('part of it has no ground:', land, id); patches.push([x0, z0, Buffer.from(v.buffer).toString('base64')])
  }
  out[land] = { base: +t[1], range: +t[2], patches }; console.log(land, patches.length)
}
fs.writeFileSync(to, JSON.stringify(out) + '\n')
