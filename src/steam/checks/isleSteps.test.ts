import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The sea fort on its headland and the temple on the rock face: each stair ends at the height of what it leads to.
type Mound = { at: [number, number]; radius: number; level: number; ease: number }
type Stair = { id: string; points: [number, number, number][] }
type Place = { id: string; near: [number, number]; size: number[]; y?: number }
const plan = JSON.parse(readFileSync('unity/AscendantDaoSteam/Assets/World/Regions/thousandIsles.json', 'utf8')) as { mounds: Mound[]; stairs: Stair[]; places: Place[]; roads: { list: { id: string; points: number[][] }[] } }
const stair = (id: string) => plan.stairs.find((s) => s.id === id)!.points
const place = (id: string) => plan.places.find((p) => p.id === id)!
const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
const climb = (p: [number, number, number][]) => (p[1][2] - p[0][2]) / far(p[0], p[1])

const spots = JSON.parse(readFileSync('shared/world/spots/thousandIsles.json', 'utf8')) as unknown

describe('the isles’ new stairs', () => {
  it('the fort lane meets the fort stair, and the stair ends on the fort’s own level ground', () => {
    const fort = place('seaFort'), up = stair('fortStair'), under = plan.mounds.find((m) => far(m.at, fort.near) < 1)!, lane = plan.roads.list.find((r) => r.id === 'fortLane')!.points
    expect(far(lane[lane.length - 1], up[0])).toBeLessThan(3)
    expect(up[1][2]).toBe(under.level)
    expect(far(up[1], under.at)).toBeLessThan(under.radius + under.ease)
    expect(climb(up)).toBeLessThan(0.65)
  })
  it('the temple stair ends level with the deck, beside its open end', () => {
    const temple = place('hangingTemple'), up = stair('templeStair'), shelf = plan.mounds.find((m) => far(m.at, up[1]) < m.radius)!
    expect(up[1][2]).toBe(temple.y)
    expect(shelf.level).toBe(temple.y)
    expect(far(up[0], stair('cliffStair')[1])).toBeLessThan(10)
    expect(far(shelf.at, [temple.near[0], temple.near[1] + temple.size[0] / 2])).toBeLessThan(shelf.radius + 1)
    expect(climb(up)).toBeLessThan(0.65)
  })
})

describe('the pirates’ rock', () => {
  it('has its village on it, and a bar of sand from the cove to its ledge', () => {
    const more = plan as unknown as { posts: { id?: string; model: string; at: number[] }[]; stands: { things: { what: string; at: number[]; on?: string }[] }[] }
    const rock = more.posts.find((p) => p.model === 'pirateRock')!, village = more.stands.flatMap((s) => s.things).find((t) => t.what === 'pirateVillage')!
    expect(village.at).toEqual(rock.at)
    const bar = plan.mounds.filter((m) => m.at[0] > 8405 && m.at[0] < 8425 && m.at[1] < -2755 && m.at[1] > -2800).sort((a, b) => b.at[1] - a.at[1])
    expect(bar.length).toBeGreaterThan(2)
    for (let i = 1; i < bar.length; i++) expect(far(bar[i].at, bar[i - 1].at)).toBeLessThan(bar[i].radius + bar[i - 1].radius + bar[i].ease)
    expect(far(bar[bar.length - 1].at, [8414, -2796])).toBeLessThan(4)
  })
})

/** The ledges of the rock as art/blender/steamkit/cove.py builds them: west, far, east, near and how high over the water. */
const LEDGES = [
  [-17.2, -15.2, -3.4, -9, 0.6], [4, -15.2, 17.2, -9, 0.6], [-17.2, -6, -10, 8, 3.4], [-10, 9, 8, 15.2, 6.2], [10, -5, 17.2, 9, 9], [-6, -15.2, 5, -11.4, 8.4],
]
/** What takes up room on them: the counter, the houses, the looking glass and the lantern posts. */
const FULL = [
  [-12.2, -12.5, -8, -11.9], [-17.1, -4.9, -12.8, -0.6], [-17.1, 2, -12.8, 6.2], [-7.6, 11.6, 0.4, 15.1], [12.7, -0.2, 17.1, 6.2], [-3.9, -14.3, -3.3, -13.7],
  [-10.4, -5.8, -10.2, -5.6], [10.2, -4.8, 10.4, -4.6], [11.6, 5.2, 11.8, 5.4], [4.5, -11.9, 4.7, -11.7],
]

describe('who lives in the rock', () => {
  const run = (spots as { places: Record<string, { run: { sea?: boolean; people: { id: string; day: { hours: number[]; at: number[]; up: number }[] }[] } }> }).places.hollowRock.run
  it('stands on a ledge of it, clear of walls and posts, at every hour', () => {
    expect(run.sea).toBe(true)
    expect(run.people.map((p) => p.id)).toEqual(['keeper', 'mender', 'cook', 'lookout', 'oldHand', 'captain'])
    for (const p of run.people) {
      expect(p.day.reduce((n, d) => n + ((d.hours[1] - d.hours[0] + 24) % 24 || 24), 0), p.id).toBe(24)
      for (const d of p.day) {
        const x = 8410 - d.at[0], y = -2826 - d.at[1]
        expect(LEDGES.some(([a, b, c, e, up]) => x > a + 0.5 && x < c - 0.5 && y > b + 0.5 && y < e - 0.5 && up === d.up), `${p.id} at ${x}, ${y}`).toBe(true)
        expect(FULL.filter(([a, b, c, e]) => x > a - 0.35 && x < c + 0.35 && y > b - 0.35 && y < e + 0.35), p.id).toEqual([])
      }
    }
  })
})
