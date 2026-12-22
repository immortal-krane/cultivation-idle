import { describe, expect, it } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { addItem, itemCount } from './systems/inventory';
import { gradedItemId, ITEMS } from '../data/items';
import { QUALITY_SKILLS } from '../data/crafting';
import { xpForLevel } from './xp';
import { HAND_QUALITY_MAX } from './systems/handcraft';
import { callPillStorm, isOmen, MASTERPIECE_CHANCE, MASTERPIECE_CHANCE_PUSHED, MASTERPIECE_LEVEL, MASTERPIECE_TIER, masterpieceChance, masterpieceNeeds, pillStormGift, PUSH_QUALITY, pushBlocker, standPillStorm } from './systems/fineCraft';
import { deserialize, serialize } from './save';
import { gatherToolBonus } from './systems/enchanting';
import { growthRate } from './systems/farming';
import { BONUS_CAP, bonusChance, completeAction, effectiveInterval, overflowChance } from './systems/skills';

// Roadmap stage 58, Release 1: the work of your hands.

const firstHerb = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level === 1 && a.inputs.length === 0)!;

/** A game whose gathering bonus is pushed to `yieldPct` points. */
function gathererAt(seed: number, yieldPct: number) {
  const game = newSimGame(seed);
  const base = game.mods.bind(game);
  game.mods = () => ({ ...base(), gatherYieldPct: yieldPct });
  return game;
}

describe('a double haul past its cap', () => {
  it('keeps the double at 80% and turns half of the rest into a triple', () => {
    expect(overflowChance(gathererAt(1, 0), firstHerb)).toBe(0);
    const at120 = gathererAt(1, 120);
    expect(bonusChance(at120, firstHerb)).toBe(BONUS_CAP);
    expect(overflowChance(at120, firstHerb)).toBeGreaterThanOrEqual(0.2);
    expect(overflowChance(gathererAt(1, 1000), firstHerb), 'never past the cap itself').toBe(BONUS_CAP);
  });

  it('gives triple hauls at about the chance the page shows', () => {
    const out = firstHerb.outputs.find((o) => o.chance === undefined)!;
    let triples = 0;
    let runs = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const game = gathererAt(seed, 160);
      for (let n = 0; n < 20; n++) {
        const before = itemCount(game.state, out.itemId);
        completeAction(game, firstHerb);
        if (itemCount(game.state, out.itemId) - before === out.qty * 3) triples++;
        runs++;
      }
    }
    const shown = overflowChance(gathererAt(1, 160), firstHerb);
    expect(shown).toBeGreaterThanOrEqual(0.4);
    expect(Math.abs(triples / runs - shown)).toBeLessThan(0.1);
  });
});

describe('tools for divination, spirit farming and enchanting', () => {
  it('are forged at the anvil like the axe', () => {
    for (const id of ['forge_iron_board', 'forge_iron_hoe', 'forge_iron_stylus']) expect(SKILL_ACTIONS[id]?.skill, id).toBe('forging');
  });

  it('the spirit hoe grows fields faster and fuller', () => {
    const bare = newSimGame(3);
    const hoe = newSimGame(3);
    hoe.state.crafting.hoe = 'iron_hoe';
    expect(growthRate(hoe)).toBeGreaterThan(growthRate(bare));
    expect(gatherToolBonus(hoe.state, 'farming').yieldPct).toBeGreaterThan(0);
  });

  it('the divining board reads the stars sooner', () => {
    const reading = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'divination')!;
    const bare = newSimGame(3);
    const board = newSimGame(3);
    board.state.crafting.board = 'iron_board';
    expect(effectiveInterval(board, reading)).toBeLessThan(effectiveInterval(bare, reading));
  });

  it('a save from before has no new tools and empty sockets', () => {
    const game = newSimGame(2);
    const raw = JSON.parse(serialize(game.state));
    raw.version = 147;
    delete raw.crafting.board;
    delete raw.enchantments.stylus;
    const back = deserialize(JSON.stringify(raw));
    expect(back.crafting.board).toBeNull();
    expect(back.enchantments.stylus).toEqual([]);
  });
});

describe('a fine craft', () => {
  const firstPill = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level === 1)!;
  function brewing(seed: number) {
    const game = newSimGame(seed);
    for (const i of firstPill.inputs) addItem(game.state, i.itemId, i.qty * 10);
    game.startSkill(firstPill.id);
    return game;
  }

  it('shows an omen far above the usual grade, never for an ordinary batch', () => {
    expect(isOmen(0, 0)).toBe(false);
    expect(isOmen(1, 0)).toBe(false);
    expect(isOmen(2, 0)).toBe(true);
    expect(isOmen(3, 3)).toBe(true);
  });

  it('pushes only a batch worked by hand, once, and a burst loses only that batch', () => {
    const game = brewing(4);
    expect(pushBlocker(game.state, 'alchemy')).toMatch(/by hand first/);
    game.tendByHand('alchemy', 1);
    expect(game.pushHand('alchemy')).toBe(true);
    expect(game.pushHand('alchemy'), 'pushed twice').toBe(false);
    expect(game.state.crafting.hand?.quality).toBe(HAND_QUALITY_MAX + PUSH_QUALITY);
    // Over many pushed batches some burst and the rest come out; nothing but the batch is ever lost.
    let burst = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = brewing(seed);
      g.tendByHand('alchemy', 1);
      g.pushHand('alchemy');
      const dregs = itemCount(g.state, 'pill_dregs');
      completeAction(g, firstPill);
      if ((g.state.stats.burstBatches ?? 0) > 0) {
        burst++;
        expect(itemCount(g.state, 'pill_dregs'), 'a burst leaves no dregs').toBe(dregs);
      }
    }
    expect(burst).toBeGreaterThan(4);
    expect(burst).toBeLessThan(24);
  });

  it('a pill storm stood gives more, lost costs one, and passed costs nothing', () => {
    const pill = 'qi_gathering_pill_heaven';
    expect(ITEMS[pill], 'a heaven-grade pill to test with').toBeTruthy();
    const pass = newSimGame(1);
    addItem(pass.state, pill, 2);
    callPillStorm(pass, pill, 2);
    pass.answerPillStorm(false);
    expect(itemCount(pass.state, pill)).toBe(2);
    expect(pass.state.crafting.pillStorm).toBeNull();
    let stood = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const g = newSimGame(seed);
      addItem(g.state, pill, 2);
      callPillStorm(g, pill, 2);
      const how = standPillStorm(g);
      expect(itemCount(g.state, pill)).toBe(how === 'stood' ? 2 + pillStormGift(2) : 1);
      if (how === 'stood') stood++;
    }
    expect(stood).toBeGreaterThan(10);
  });

  it('a masterpiece waits on the level, the finest tool and the room', () => {
    const game = newSimGame(1);
    expect(masterpieceNeeds(game.state, 'alchemy').length).toBe(3);
    expect(masterpieceChance(game, 'alchemy')).toBe(0);
    expect(masterpieceNeeds(game.state, 'enchanting')).toEqual(['This craft has no grades']);
    expect(gradedItemId(firstPill.outputs[0].itemId, MASTERPIECE_TIER)).toMatch(/_masterpiece$/);
    expect(ITEMS[gradedItemId(firstPill.outputs[0].itemId, MASTERPIECE_TIER)]).toBeTruthy();
  });

  it('a pushed batch that holds is likelier to give a masterpiece, and only for a master', () => {
    const game = newSimGame(1);
    expect(masterpieceChance(game, 'talismans', true), 'not a master yet').toBe(0);
    const s = game.state;
    s.player.realm = 12;
    s.skills.talismans.xp = xpForLevel(MASTERPIECE_LEVEL);
    const finest = Object.values(ITEMS).filter((i) => i.tool?.kind === QUALITY_SKILLS.talismans).sort((a, b) => b.tool!.quality - a.tool!.quality)[0];
    s.crafting[finest.tool!.kind] = finest.id;
    expect(masterpieceNeeds(s, 'talismans')).toEqual([]);
    expect(masterpieceChance(game, 'talismans', true) / masterpieceChance(game, 'talismans')).toBeCloseTo(MASTERPIECE_CHANCE_PUSHED / MASTERPIECE_CHANCE);
  });
});
