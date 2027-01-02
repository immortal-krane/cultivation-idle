import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// A landing stage has its boards at its own zero, and the builder sets that zero at the water: without "up" only its rails are seen.
const DRY = new Set(['saltFrogFarm']) // this one stands on the bank, not in water
describe('landing stages', () => {
  it.each(['venomJungle', 'leviathanCoast', 'thousandIsles', 'redDust'])('stand clear of the water in %s', (land) => {
    const { places } = JSON.parse(readFileSync(`shared/world/spots/${land}.json`, 'utf8')) as { places: Record<string, { entries?: { posts?: { model: string; up?: number }[] } }> }
    const stages = Object.entries(places).filter(([id]) => !DRY.has(id)).flatMap(([id, p]) => (p.entries?.posts ?? []).filter((s) => s.model === 'landingStage').map((s) => [id, s.up ?? 0] as const))
    expect(stages.length).toBeGreaterThan(0)
    expect(stages.filter(([, up]) => up < 0.3)).toEqual([])
  })
})
