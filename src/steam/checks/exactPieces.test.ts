import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Pieces a land's plan sets down on one exact spot, last of all ("loose.stand" with "exact"): the builder leaves one out, without a
// word in the game, when another stands in it. Sizes are of the larger pieces; what is not named here is small (the glass crust lies over its own edges on purpose).
type Piece = { what: string; at: [number, number]; face: number; exact?: boolean }
const SIZE: Record<string, [number, number]> = {
  buriedRoofA: [13, 10], buriedRoofB: [17, 10], buriedTower: [10, 10], sunkWall: [8, 1], sunkWallCorner: [3.5, 3.5], sunkWallEnd: [7, 1.4],
  vineHall: [15.5, 13], vineCourtWall: [10, 1.6], vineCourtBreach: [10, 3.2],
}
const dir = 'unity/AscendantDaoSteam/Assets/World/Regions'
const lands = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ land: f.slice(0, -5), plan: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }))
const pieces = lands.flatMap(({ land, plan }) => ((plan.loose?.stand ?? []) as Piece[]).filter((p) => p.exact && SIZE[p.what]).map((p) => ({ ...p, land })))

/** Is this spot inside the piece, as it is turned? */
const inside = (p: Piece, e: number, n: number) => {
  const a = (p.face * Math.PI) / 180, x = e - p.at[0], y = n - p.at[1]
  return Math.abs(x * Math.cos(a) - y * Math.sin(a)) <= SIZE[p.what][0] / 2 + 0.1 && Math.abs(x * Math.sin(a) + y * Math.cos(a)) <= SIZE[p.what][1] / 2 + 0.1
}
const spots = (p: Piece) => {
  const a = (p.face * Math.PI) / 180, [w, d] = SIZE[p.what], out: [number, number][] = []
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const u = (w * i) / 10, v = (d * j) / 10; out.push([p.at[0] + Math.cos(a) * u + Math.sin(a) * v, p.at[1] - Math.sin(a) * u + Math.cos(a) * v]) }
  return out
}

describe('pieces on an exact spot', () => {
  it('stand clear of one another', () => {
    const hit = pieces.flatMap((p, i) => pieces.slice(i + 1).filter((q) => q.land === p.land && spots(p).some(([e, n]) => inside(q, e, n))).map((q) => `${p.land}: ${p.what} ${p.at} in ${q.what} ${q.at}`))
    expect(pieces.length).toBeGreaterThan(0)
    expect(hit).toEqual([])
  })
})
