import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { fertiliserEffect, fishNotes, materialUses, nextHarvest } from './systems/materialUses';
import { recipeFound } from '../ui/recipeFound';
import { CROP_BY_ID } from '../data/farming';
import { SKILL_ACTIONS } from '../data/skills';
import type { SkillActionDef } from '../data/types';

// The Foundations audit, 8 Dec 2026: gathered materials, caught fish and fields say what they are for.

function newGame(): Game {
  const g = new Game(createInitialState(31, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  return g;
}

describe('what gathering, fishing and farming are for', () => {
  it('names only uses open now, and keeps unknown fish and baits unsaid', () => {
    const g = newGame();
    const s = g.state;
    const open = (a: SkillActionDef) => recipeFound(s, a);

    s.tutorial.announced.push('skill:alchemy', 'skill:fishing', 'skill:cuisine');
    // Spirit Grass: every use offered is one you can make now, the highest level first, with its recipe card.
    const uses = materialUses(s, 'spirit_grass', open);
    expect(uses.length).toBeGreaterThan(0);
    for (const u of uses) {
      expect(recipeFound(s, SKILL_ACTIONS[u.actionId])).toBe(true);
      expect(u.focus).toBe(`recipe:${u.actionId}`);
    }
    for (let i = 1; i < uses.length; i++) expect(SKILL_ACTIONS[uses[i - 1].actionId].level).toBeGreaterThanOrEqual(SKILL_ACTIONS[uses[i].actionId].level);
    // A recipe out of reach is never offered.
    s.skills.alchemy.xp = 0;
    expect(materialUses(s, 'spirit_grass', open).some((u) => SKILL_ACTIONS[u.actionId].level > 1 && SKILL_ACTIONS[u.actionId].skill === 'alchemy')).toBe(false);

    // A cast with nothing caught says nothing; a caught fish names only the baits that took it.
    const cast = 'fish_stream_bait_worms';
    expect(fishNotes(s, cast, open)).toEqual([]);
    s.fishing = { book: { [cast]: ['stream_minnow'], fish_stream_bait_dough: ['stream_minnow'] }, pond: null };
    const notes = fishNotes(s, cast, open);
    expect(notes.map((n) => n.fishId)).toEqual(['stream_minnow']);
    expect(notes[0].baits).toEqual(['Spirit Worms', 'Rice Dough Bait']);
    expect(notes[0].pond).toBe(false);
  });

  it('says what a fertiliser does and when the next field comes in', () => {
    const g = newGame();
    const s = g.state;
    expect(nextHarvest(g)).toBeNull();
    s.skills.farming.xp = 0;
    s.farming.plots[0] = { crop: 'spiritRice', growthSec: 0, fertilized: true, fertilizer: 'pill_dregs' };
    expect(fertiliserEffect(s.farming.plots[0], CROP_BY_ID.spiritRice)).toBe('+50% harvest');
    expect(fertiliserEffect({ crop: 'spiritRice', growthSec: 0, fertilized: true, fertilizer: 'forge_ash' }, CROP_BY_ID.spiritRice)).toBe('grows 50% faster');
    expect(fertiliserEffect({ crop: 'spiritRice', growthSec: 0, fertilized: false }, CROP_BY_ID.spiritRice)).toBeNull();

    const next = nextHarvest(g)!;
    expect(next.index).toBe(0);
    expect(next.itemId).toBe('spirit_rice');
    expect(next.min).toBeGreaterThanOrEqual(9); // 6 × 1.5
    expect(next.inSec).toBeGreaterThan(0);
    s.farming.plots[0].growthSec = 5 * 60;
    expect(nextHarvest(g)!.inSec).toBe(0);
  });
});
