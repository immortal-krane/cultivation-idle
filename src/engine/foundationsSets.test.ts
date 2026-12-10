import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID } from '../data/achievements';
import { FESTIVALS } from '../data/festivals';
import { LANDMARKS } from '../data/explore';
import { HEAVENLY_COLLECTION } from '../data/treasures';
import { Game } from './game';
import { createInitialState } from './state';
import { achievementProgress } from './systems/achievements';
import { endLife, rebirthState } from './systems/legacy';
import { achievementSetRule, codexTabRuleLine, setRuleLine } from './systems/setRule';

// Every set or collection goal says which set its count is out of, and whether ever finding a member
// counts or all must be held at once (the Foundations audit, 8 Dec 2026). The words must match what
// rebirth really keeps.

function newGame(): Game {
  const game = new Game(createInitialState(21, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  game.state.action = null;
  return game;
}

describe('set and collection rules (the Foundations audit)', () => {
  it('names the set, its size and the counting rule for every collection goal, as rebirth keeps it', () => {
    const game = newGame();
    const s = game.state;

    // Every achievement that lists what is still missing is a collection, and has a rule.
    for (const a of ACHIEVEMENTS.filter((x) => x.missing)) expect(achievementSetRule(s, a.id), a.id).not.toBeNull();

    // The denominator named is the goal's own target.
    for (const id of ['treasuresUnderHeaven', 'twentyFound', 'everyRoad', 'everyFestival', 'fishBook', 'manyForms']) {
      const { value, target } = achievementProgress(s, ACHIEVEMENT_BY_ID[id]);
      expect(setRuleLine(s, id, value, target), id).toContain(`of the ${target} `);
    }
    expect(setRuleLine(s, 'treasuresUnderHeaven', 8, HEAVENLY_COLLECTION.length)).toBe(
      `Out of the ${HEAVENLY_COLLECTION.length} treasures of the Heavenly Ranking. Held at least once, in any life, counts.`,
    );
    // A Codex goal smaller than the Codex names the set without claiming its size.
    expect(setRuleLine(s, 'codex100', 40, 100)).toMatch(/^Out of 100 items in the Codex\. Obtained once, in any life, counts/);
    expect(codexTabRuleLine('monsters', 3, 90)).toBe('3 of the 90 monsters. Slain once, in any life, counts.');

    // No goal asks for a whole set held at the same time.
    for (const a of ACHIEVEMENTS) expect(achievementSetRule(s, a.id)?.hold ?? 'none', a.id).not.toBe('heldAtOnce');

    // What the words promise is what a rebirth does: treasures held stay counted, landmarks and keepsakes start again.
    s.legacy.heavenlyTreasures.push(HEAVENLY_COLLECTION[5]);
    s.walk.landmarks.push(LANDMARKS[0].id);
    s.festivals.keepsakes.push(FESTIVALS[0].id);
    expect(achievementSetRule(s, 'treasuresUnderHeaven')!.hold).toBe('everLives');
    expect(achievementSetRule(s, 'everyRoad')!.hold).toBe('everLife');
    expect(achievementSetRule(s, 'everyFestival')!.hold).toBe('everLife');
    endLife(game, 'voluntary');
    const next = rebirthState(game.state)!;
    expect(next.legacy.heavenlyTreasures).toContain(HEAVENLY_COLLECTION[5]);
    expect(next.walk.landmarks).toEqual([]);
    expect(next.festivals.keepsakes).toEqual([]);
    expect(setRuleLine(next, 'everyRoad', 0, LANDMARKS.length)).toContain('a new life starts again');
  });
});
