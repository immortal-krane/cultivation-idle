import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { effectiveLifespan } from './systems/legacy';

// Players keep their progress through every change of this session's passes (saves 45 to 49):
// a well-advanced cultivator saved before them loads with everything they had, and plays on.

/** A cultivator well into the game, saved the way version 45 saved them. */
function oldSave(realm: number, ageYears: number): string {
  const g = new Game(createInitialState(123, 0), 'test');
  g.createCharacter({
    name: 'Old Hand',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 70 }, { element: 'fire', purity: 60 }] },
    physique: null,
    luck: 55,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  const s = g.state;
  s.player.realm = realm;
  s.player.stage = 2;
  s.player.ageYears = ageYears;
  s.player.lifespanBonus = 12;
  s.player.title = null;
  s.spiritStones = 987_654_321;
  s.bank = { ...s.bank, star_iron_sword_fine: 2, leviathan_scale_robe: 1, minor_healing_pill: 40, longevity_pill: 3, hg_9_pill: 2, beast_core_5: 17 };
  s.equipment = { weapon: 'star_iron_sword', robe: 'cloud_silk_robe', treasure: 'jade_pendant' };
  s.refinement = { weapon: 7, robe: 4, treasure: 2 };
  s.daos.sword.level = 6;
  s.daos.fire.level = 3;
  s.player.learnedTechniques.push('swordQiCrescent');
  s.player.learnedManuals.push('blazingSunArt');
  s.treasures.owned.push({ uid: 900, defId: 'fallen_heart_flame', subdued: true, devourPoints: 1, devoured: 1, foundAt: 0, temperedDay: -1 });
  s.treasures.attuned[0] = 900;
  s.opportunities.inbox.push({ uid: 77, id: 'dyingSenior', foundAt: 1, realm: 1 });
  s.legacy.achievements.firstBreakthrough = 1;
  const raw = JSON.parse(serialize(s));
  raw.version = 45;
  // What version 45 had not got yet.
  delete raw.player.gearByPath;
  delete raw.opportunities.record;
  delete raw.opportunities.pending;
  delete raw.treasures.leads;
  delete raw.supreme;
  raw.treasures.attuned = raw.treasures.attuned.slice(0, 6);
  return JSON.stringify(raw);
}

describe('an old save', () => {
  it('loads with everything its cultivator had', () => {
    const s = deserialize(oldSave(9, 120));
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.player.name).toBe('Old Hand');
    expect(s.player.realm).toBe(9);
    expect(s.player.stage).toBe(2);
    expect(s.spiritStones).toBe(987_654_321);
    expect(s.bank).toMatchObject({ star_iron_sword_fine: 2, leviathan_scale_robe: 1, minor_healing_pill: 40, longevity_pill: 3, hg_9_pill: 2, beast_core_5: 17 });
    expect(s.equipment).toEqual({ weapon: 'star_iron_sword', robe: 'cloud_silk_robe', treasure: 'jade_pendant' });
    expect(s.refinement).toEqual({ weapon: 7, robe: 4, treasure: 2 });
    expect(s.daos.sword.level).toBe(6);
    expect(s.player.learnedTechniques).toContain('swordQiCrescent');
    expect(s.player.learnedManuals).toContain('blazingSunArt');
    expect(s.treasures.owned.find((t) => t.uid === 900)).toMatchObject({ defId: 'fallen_heart_flame', subdued: true, devoured: 1 });
    expect(s.treasures.attuned[0]).toBe(900);
    expect(s.treasures.attuned.length).toBeGreaterThanOrEqual(8);
    expect(s.opportunities.inbox.map((o) => o.id)).toEqual(['dyingSenior']);
    expect(s.legacy.achievements.firstBreakthrough).toBe(1);
    expect(s.player.lifespanBonus).toBe(12);
  });

  it('gives the new parts their empty starts', () => {
    const s = deserialize(oldSave(9, 120));
    expect(s.player.gearByPath).toEqual({});
    expect(s.opportunities).toMatchObject({ record: {}, pending: [] });
    expect(s.treasures.leads).toEqual([]);
    expect(s.supreme).toEqual({ owned: {}, belted: null, trials: {} });
  });

  it('plays on: an hour of fighting and meditating raises nothing in error', () => {
    const g = new Game(deserialize(oldSave(9, 120)), 'test');
    g.meditate();
    expect(() => g.simulate(3600, 1)).not.toThrow();
    expect(g.state.legacy.ending).toBeNull();
  });

  it('never wakes a long life at the edge of the new, shorter lifespans', () => {
    for (const realm of [2, 6, 9, 13, 17]) {
      // Older than this realm now allows: lifespans used to run to millions.
      const age = REALMS[realm].lifespan + 400;
      const s = deserialize(oldSave(realm, age));
      const g = new Game(s, 'test');
      expect(effectiveLifespan(s, g.mods()) - s.player.ageYears, REALMS[realm].name).toBeGreaterThanOrEqual(30);
      g.meditate();
      g.simulate(600, 1);
      expect(g.state.legacy.ending, REALMS[realm].name).toBeNull();
    }
  });
});
