// L2926: a white crane, wings spread, that is read only from the air. Prints the places of its `paleSlabs` for a land's plan.
// node crane.mjs <east> <north> <turn, degrees clockwise: where its head points, 0 = north> [scale]
const [e0, n0, turn = 0, scale = 1] = process.argv.slice(2).map(Number)
const wing = [[3, 11], [22, 21], [44, 15], [61, -3], [50, -1], [47, -10], [39, -3], [34, -14], [27, -6], [20, -15], [14, -7], [4, -9]]
const lines = [[[0, 50], [0.6, 40], [-1.2, 28], [0, 14]], wing, wing.map(([x, y]) => [-x, y]), [[1.6, -12], [1.8, -44]], [[-1.6, -12], [-1.8, -44]], [[0, 50], [2.4, 57]]]
const out = [], step = 6.9, r = (turn * Math.PI) / 180
for (const line of lines)
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], long = Math.hypot(bx - ax, by - ay) * scale, n = Math.max(1, Math.round(long / step))
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = (ax + (bx - ax) * t) * scale, y = (ay + (by - ay) * t) * scale, dx = bx - ax, dy = by - ay
      const E = e0 + x * Math.cos(r) + y * Math.sin(r), N = n0 - x * Math.sin(r) + y * Math.cos(r)
      const along = (Math.atan2(dx, dy) * 180) / Math.PI + turn // the way the row runs, clockwise from north; its long side is its width, so it faces a quarter further
      out.push({ what: 'paleSlabs', at: [+E.toFixed(1), +N.toFixed(1)], face: Math.round((((along + 90) % 360) + 360) % 360) })
    }
  }
console.error(out.length + ' rows of stones, ' + Math.round(122 * scale) + ' x ' + Math.round(101 * scale) + ' m')
console.log(JSON.stringify(out))
