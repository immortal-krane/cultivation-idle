// What each region of the Mortal World holds, for the Steam world's builder (unity/, Editor/FoothillsSites.cs):
// its landmarks, caches, hunting grounds, hidden place, terror, towns, roads, dungeons and what grows or lies in
// its ground, all from the game's own data so the two editions cannot drift apart. Written into
// shared/world/world-sites.json, which the builder reads and the game never ships. Skipped in the normal run:
//
//   npm run sites            (vitest run scripts/export-sites.test.ts --mode sites)
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REGIONS } from '../src/data/combat';
import { GATHER_BY_REGION, LANDMARKS, SECRETS, SPOTS_PER_REGION, spotAction } from '../src/data/explore';
import { HIDDEN_PLACES } from '../src/data/hiddenPlaces';
import { HUNTING_GROUNDS } from '../src/data/hunt';
import { REGION_MAP } from '../src/data/map';
import { SETTLEMENTS } from '../src/data/settlements';
import { SKILL_ACTIONS } from '../src/data/skills';
import { TERRORS } from '../src/data/terrors';

const RUN = import.meta.env.MODE === 'sites';
const OUT = resolve(__dirname, '../shared/world/world-sites.json');

/** The land of a region, as the builder wants it: ids, names and what they are, no lore. */
function region(id: string) {
  const r = REGION_MAP.find((x) => x.id === id)!;
  return {
    id,
    name: REGIONS.find((x) => x.id === id)!.name,
    realmReq: r.realmReq,
    danger: r.danger,
    terrain: r.terrain,
    neighbours: r.neighbours,
    natives: r.natives.map((n) => n.itemId),
    towns: SETTLEMENTS.filter((s) => s.regionId === id).map((s) => ({ id: s.id, name: s.name, tier: s.tier, venues: s.venues })),
    landmarks: LANDMARKS.filter((l) => l.regionId === id).map((l) => ({ id: l.id, name: l.name, kind: l.kind, seek: l.seek ?? '', dao: l.dao })),
    secrets: SECRETS.filter((s) => s.regionId === id).map((s) => ({
      id: s.id, name: s.name, kind: s.kind, where: typeof s.where === 'string' ? s.where : 'near', near: typeof s.where === 'string' ? '' : s.where.near,
    })),
    hunts: HUNTING_GROUNDS.filter((h) => h.regionId === id).map((h) => ({ id: h.id, name: h.name, monsters: h.monsters, king: h.king ?? '' })),
    hidden: HIDDEN_PLACES.filter((h) => h.regionId === id).map((h) => ({ id: h.id, name: h.name, kind: h.kind })),
    terrors: TERRORS.filter((t) => t.regionId === id).map((t) => ({ id: `terror_${id}`, name: t.name, lair: t.lair })),
    spots: Array.from({ length: SPOTS_PER_REGION }, (_, i) => {
      const a = SKILL_ACTIONS[spotAction(id, i)!];
      return { i, action: a.id, skill: a.skill, name: a.name, level: a.level };
    }),
  };
}

describe.skipIf(!RUN)('what each region holds', () => {
  it('writes shared/world/world-sites.json', () => {
    const regions = Object.keys(GATHER_BY_REGION).map(region);
    expect(regions).toHaveLength(16);
    for (const r of regions) {
      // The Steam world reserves a place for each of these: a region with fewer would leave one empty.
      expect([r.id, r.landmarks.length, r.secrets.length, r.hunts.length, r.hidden.length, r.terrors.length]).toEqual([r.id, 3, 3, 2, 1, 1]);
    }
    writeFileSync(OUT, `${JSON.stringify({ regions }, null, 1)}\n`);
  });
});
