// Stands in the second PC's lore for docs/world-plan/improve/tools/ground.mjs, whose ground tiles are only on the main PC (4 GB, not in git).
// It knows the same heights, but only within 14 m of the things of each place, in six lands (ground-patches.json, made by ground-patches.mjs): all that views-inside.mjs asks for. Elsewhere it says NaN.
import fs from 'node:fs'
export const HERE = '', MAIN = ''
const all = JSON.parse(fs.readFileSync(new URL('./ground-patches.json', import.meta.url), 'utf8')), mem = {}
export function height(which, land, E, Nn) {
  const l = all[land]; if (!l) return NaN
  const m = mem[land] ??= l.patches.map(([x, z, b]) => [x, z, new Int16Array(Uint8Array.from(Buffer.from(b, 'base64')).buffer)]), S = all.side
  const i = Math.round(-E), j = Math.round(-Nn), p = m.find(([x, z]) => i >= x && j >= z && i < x + S && j < z + S)
  const v = p?.[2][(j - p[1]) * S + i - p[0]] ?? -32768; return v === -32768 ? NaN : l.base + v / 32766 * l.range
}
