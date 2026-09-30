import { describe, expect, it } from 'vitest';
import { CAPPED_XP_RATE } from '../data/skills';
import { Game } from './game';
import { createInitialState } from './state';
import { gainSkillXp, isSkillCapped, skillCap, skillLevel } from './systems/skills';
import { xpForLevel } from './xp';

// M16. See docs/SPEC.md (M16).

function newGame(seed = 5): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Test',
    gender: 'male',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian',
  });
  return game;
}

describe('a capped skill banks at a hundredth', () => {
  it('earns in full while there is still room under the ceiling', () => {
    const game = newGame();
    expect(isSkillCapped(game.state, 'mining')).toBe(false);
    gainSkillXp(game, 'mining', 1_000);
    expect(game.state.skills.mining.xp).toBe(1_000);
  });

  it('earns a hundredth once the realm ceiling is reached', () => {
    const game = newGame();
    const cap = skillCap(game.state);
    // Park the skill at the ceiling.
    game.state.skills.mining.xp = xpForLevel(cap) + 50;
    expect(isSkillCapped(game.state, 'mining')).toBe(true);

    const before = game.state.skills.mining.xp;
    gainSkillXp(game, 'mining', 1_000);
    expect(game.state.skills.mining.xp - before).toBe(1_000 * CAPPED_XP_RATE);
  });

  it('does not tax the grant that carries you over the line', () => {
    const game = newGame();
    const cap = skillCap(game.state);
    // One xp short of the ceiling, then a grant large enough to pass it.
    game.state.skills.mining.xp = xpForLevel(cap) - 1;
    expect(isSkillCapped(game.state, 'mining')).toBe(false);

    const before = game.state.skills.mining.xp;
    gainSkillXp(game, 'mining', 5_000);
    expect(game.state.skills.mining.xp - before).toBe(5_000);
    expect(isSkillCapped(game.state, 'mining')).toBe(true);
  });

  it('the bank is still paid out when a breakthrough raises the ceiling', () => {
    const game = newGame();
    const cap = skillCap(game.state);
    game.state.skills.mining.xp = xpForLevel(cap) + 10;
    gainSkillXp(game, 'mining', 100_000);
    const banked = game.state.skills.mining.xp;
    expect(skillLevel(game.state, 'mining')).toBe(cap);

    game.state.player.realm = 2;
    expect(skillCap(game.state)).toBeGreaterThan(cap);
    // Nothing was thrown away: the level it buys is computed from the same banked total.
    expect(game.state.skills.mining.xp).toBe(banked);
    expect(skillLevel(game.state, 'mining')).toBeGreaterThan(cap);
  });

  it('the rate is a real reduction, not a rounding', () => {
    expect(CAPPED_XP_RATE).toBeGreaterThan(0);
    expect(CAPPED_XP_RATE).toBeLessThan(1);
  });
});
