import { describe, expect, it } from 'vitest';
import { enemySectFor } from '../data/sectWar';
import { ELDERS } from '../data/sectElders';
import { MORTAL_SECTS, SECT_BY_ID, UPPER_ENTRANCE_RANK, UPPER_SECTS } from '../data/sects';
import { UPPER_MAP, UPPER_OPENS } from '../data/upperMap';
import { Game } from './game';
import { createInitialState } from './state';
import { elderCultivation } from './systems/elders';
import { joinRequirements, leavesWithBlessing } from './systems/sect';

// ElOP, 2026-11-03: new sects in the Upper Lands, so the world past the long stair has paths of its own.

function cultivator(realm: number): Game {
  const g = new Game(createInitialState(61, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'mixed', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.karma = 0;
  return g;
}

describe('the sects of the Upper Lands', () => {
  it('each has its seat on the upper map, and opens only to those who have come up', () => {
    for (const sect of UPPER_SECTS) {
      expect(UPPER_MAP.filter((r) => r.heldBy === sect.id), sect.id).toHaveLength(1);
      expect(sect.realmReq).toBeGreaterThanOrEqual(UPPER_OPENS);
      const below = joinRequirements(cultivator(sect.realmReq! - 1).state, sect);
      expect(below.find((r) => r.label.startsWith('Come up'))?.met, sect.id).toBe(false);
    }
  });

  it('take in an ascended cultivator as no servant, whatever their root', () => {
    const g = cultivator(8);
    const sect = UPPER_SECTS.find((s) => s.alignment === 'neutral')!;
    g.joinSect(sect.id);
    expect(g.state.sect.id).toBe(sect.id);
    expect(g.state.sect.rank).toBe(UPPER_ENTRANCE_RANK);
  });

  it('their elders stand above a cultivator who has just come up', () => {
    const g = cultivator(UPPER_OPENS);
    for (const e of ELDERS.filter((x) => SECT_BY_ID[x.sect]?.realmReq)) expect(elderCultivation(g.state, e).realm, e.id).toBeGreaterThan(UPPER_OPENS);
  });

  it('fight their wars among themselves, and the old six among theirs', () => {
    for (let week = 0; week < 6; week++) {
      for (const s of UPPER_SECTS) expect(SECT_BY_ID[enemySectFor(s.id, week)].realmReq, s.id).toBeDefined();
      for (const s of MORTAL_SECTS) expect(SECT_BY_ID[enemySectFor(s.id, week)].realmReq, s.id).toBeUndefined();
    }
  });
});

describe('leaving an old sect once you have come up', () => {
  it('is an ascent with its blessing: no karma lost', () => {
    const g = cultivator(UPPER_OPENS);
    g.joinSect('hundredPills');
    expect(g.state.sect.id).toBe('hundredPills');
    expect(leavesWithBlessing(g.state)).toBe(true);
    const karma = g.state.player.karma;
    g.leaveSect();
    expect(g.state.player.karma).toBe(karma);
    expect(g.state.sect.left).toContain('hundredPills');
  });

  it('is still a betrayal below the Upper Lands', () => {
    const g = cultivator(UPPER_OPENS - 1);
    g.joinSect('hundredPills');
    expect(g.state.sect.id).toBe('hundredPills');
    expect(leavesWithBlessing(g.state)).toBe(false);
    const karma = g.state.player.karma;
    g.leaveSect();
    expect(g.state.player.karma).toBeLessThan(karma);
  });
});
