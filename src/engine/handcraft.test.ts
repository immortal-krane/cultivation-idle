import { describe, expect, it } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { deserialize } from './save';
import { HAND_DOUBLE_MAX, HAND_QUALITY_MAX, handBlocker, handDouble, handQuality, takeHand } from './systems/handcraft';
import { addItem, itemCount } from './systems/inventory';
import { completeAction } from './systems/skills';

// Crafting by hand (systems/handcraft.ts): a batch worked at its station comes out better (or, for a
// craft with no grades, now and then twice over), never faster, and only the batch that was worked.

const firstPill = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level === 1)!;
const anotherPill = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.id !== firstPill.id)!;

function brewing() {
  const game = newSimGame(5);
  for (const i of firstPill.inputs) addItem(game.state, i.itemId, i.qty * 10);
  game.startSkill(firstPill.id);
  return game;
}

describe('crafting by hand', () => {
  it('adds nothing for a poor hand and most of a grade for a perfect one', () => {
    expect(handQuality(0)).toBe(0);
    expect(handQuality(0.2)).toBe(0);
    expect(handQuality(1)).toBe(HAND_QUALITY_MAX);
    expect(handQuality(0.6)).toBeGreaterThan(handQuality(0.4));
    expect(handQuality(2)).toBe(HAND_QUALITY_MAX);
  });

  it('works only the batch you are making, and only once', () => {
    const idle = newSimGame(5);
    expect(handBlocker(idle.state, 'alchemy')).toMatch(/Start a recipe/);
    const game = brewing();
    expect(game.state.action).toMatchObject({ type: 'skill', actionId: firstPill.id });
    expect(game.tendByHand('alchemy', 1)).toEqual({ quality: HAND_QUALITY_MAX, double: 0 });
    expect(game.tendByHand('alchemy', 1), 'tended twice').toBeNull();
    expect(handBlocker(game.state, 'forging')).toMatch(/Start a recipe/);
  });

  it('is spent as the batch comes out, and on no other recipe', () => {
    const game = brewing();
    game.tendByHand('alchemy', 0.9);
    expect(takeHand(game.state, anotherPill)).toEqual({ quality: 0, double: 0, worked: false, pushed: false });
    expect(game.state.crafting.hand?.actionId).toBe(firstPill.id);
    expect(completeAction(game, firstPill)).toBe(true);
    expect(game.state.crafting.hand).toBeNull();
    // The next batch is yours to tend again.
    expect(handBlocker(game.state, 'alchemy')).toBeNull();
  });

  it('raises the grade the batch comes out at', () => {
    const graded = (hand: boolean) => {
      let total = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const game = newSimGame(seed);
        for (const i of firstPill.inputs) addItem(game.state, i.itemId, i.qty * 2);
        game.startSkill(firstPill.id);
        if (hand) game.tendByHand('alchemy', 1);
        completeAction(game, firstPill);
        for (let t = 0; t <= 4; t++) total += t * (game.state.stats[`quality_alchemy_${t}`] ?? 0);
      }
      return total;
    };
    expect(graded(true)).toBeGreaterThan(graded(false));
  });

  it('keeps a tended batch through a save', () => {
    const game = brewing();
    game.tendByHand('alchemy', 1);
    expect(deserialize(JSON.stringify(game.state)).crafting.hand).toEqual({ actionId: firstPill.id, quality: HAND_QUALITY_MAX, double: 0 });
  });
});

describe('crafting by hand, where there are no grades', () => {
  const talisman = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'talismans' && a.level === 1)!;

  it('gives a chance of the batch coming out twice instead of quality', () => {
    expect(handDouble(0.1)).toBe(0);
    expect(handDouble(1)).toBe(HAND_DOUBLE_MAX);
    const game = newSimGame(5);
    for (const i of talisman.inputs) addItem(game.state, i.itemId, i.qty * 10);
    game.startSkill(talisman.id);
    expect(game.tendByHand('talismans', 1)).toEqual({ quality: 0, double: HAND_DOUBLE_MAX });
  });

  it('comes out twice about as often as promised, and only the batch worked', () => {
    const out = talisman.outputs.find((o) => o.chance === undefined)!;
    let twice = 0;
    const runs = 120;
    for (let seed = 1; seed <= runs; seed++) {
      const game = newSimGame(seed);
      for (const i of talisman.inputs) addItem(game.state, i.itemId, i.qty * 4);
      game.startSkill(talisman.id);
      game.tendByHand('talismans', 1);
      const before = itemCount(game.state, out.itemId);
      completeAction(game, talisman);
      const made = itemCount(game.state, out.itemId) - before;
      if (made >= out.qty * 2) twice++;
      // The next batch, not worked, comes out once.
      const after = itemCount(game.state, out.itemId);
      completeAction(game, talisman);
      expect(itemCount(game.state, out.itemId) - after).toBeLessThan(out.qty * 2);
    }
    expect(twice / runs).toBeGreaterThan(HAND_DOUBLE_MAX - 0.15);
    expect(twice / runs).toBeLessThan(HAND_DOUBLE_MAX + 0.15);
  });
});
