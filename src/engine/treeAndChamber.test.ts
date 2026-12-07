// The progression rework's cave and farming steps (docs/PROGRESSION_REWORK.md): the Meditation
// Chamber trains the soul, and the spirit tree grows past the Tree of Ages into stages that each open
// something to do.
import { describe, expect, it } from 'vitest';
import { CANOPY_PCT, DEEP_ROOTED_STAGE, ROOT_HERB_HELD, ROOT_HERB_SEC, SOULSHADE_STAGE, TREE_OF_AGES_STAGE, TREE_STAGES, WORLDROOT_STAGE } from '../data/garden';
import { Game } from './game';
import { computeTotals } from './modifiers';
import { createInitialState } from './state';
import { canopyShade, rootCrop, rootHarvestQty, rootHerbBlocker, tickGarden, treeEssenceMult, treeStage, worldrootBlocker } from './systems/garden';
import { itemCount } from './systems/inventory';
import { soulRate } from './systems/soul';
import { deserialize, serialize } from './save';

function game(): Game {
  const g = new Game(createInitialState(1, 0), 'test');
  g.save = () => {};
  g.createCharacter({ name: 'Tester', root: { grade: 'heavenly', elements: [{ element: 'wood', purity: 80 }] } as never, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.save = () => {};
  g.state.abode.rooms.herbGarden = 1;
  g.state.skills.farming.xp = 1e12;
  return g;
}

describe('Meditation Chamber: the soul sits here too', () => {
  it('+3% Soul cultivation speed a level, through the one rate every sitting uses', () => {
    const g = game();
    const before = soulRate(g.state, computeTotals(g.state));
    g.state.abode.rooms.meditation = 10;
    const after = soulRate(g.state, computeTotals(g.state));
    expect(after / before).toBeCloseTo(1.3);
    // Counted once, however often the room is looked at or decorated: it reads the room's level.
    expect(soulRate(g.state, computeTotals(g.state))).toBe(after);
  });
});

describe('the spirit tree past the Tree of Ages', () => {
  it('keeps every stage already grown, and the old top is still the Tree of Ages', () => {
    const g = game();
    g.state.legacy.spiritTree = { growth: 18000 };
    expect(treeStage(g.state)).toBe(TREE_OF_AGES_STAGE);
    const back = deserialize(serialize(g.state));
    expect(back.legacy.spiritTree?.growth).toBe(18000);
    expect(TREE_STAGES[DEEP_ROOTED_STAGE].growth).toBeGreaterThan(18000);
  });

  it('Deep-Rooted grows a medicinal crop every two hours, needs widened grounds, and keeps a day while you are away', () => {
    const g = game();
    g.state.legacy.spiritTree = { growth: TREE_STAGES[DEEP_ROOTED_STAGE].growth };
    expect(rootHerbBlocker(g.state)).toMatch(/widen your grounds/);
    g.state.abode.expansions = 2;
    expect(rootHerbBlocker(g.state)).toBeNull();
    const crop = rootCrop(g.state)!;
    const qty = rootHarvestQty(g.state);
    // A quarter more for each widening.
    expect(qty).toBe(Math.max(1, Math.round(crop.yield[0] * 1.5)));
    tickGarden(g);
    const held = itemCount(g.state, crop.harvest);
    g.state.time.worldSec += ROOT_HERB_SEC * 3;
    tickGarden(g);
    expect(itemCount(g.state, crop.harvest) - held).toBe(3 * qty);
    // A long absence pays a day's worth, not all of it.
    g.state.time.worldSec += ROOT_HERB_SEC * 100;
    const before = itemCount(g.state, crop.harvest);
    tickGarden(g);
    expect(itemCount(g.state, crop.harvest) - before).toBe(ROOT_HERB_HELD * qty);
  });

  it('the canopy turns over the fields or the chamber, and the chamber only when there is one', () => {
    const g = game();
    g.state.legacy.spiritTree = { growth: TREE_STAGES[SOULSHADE_STAGE].growth };
    expect(canopyShade(g.state)).toBe('fields');
    const fields = computeTotals(g.state).farmingSpeedPct;
    g.setTreeCanopy('chamber');
    expect(computeTotals(g.state).farmingSpeedPct).toBe(fields - CANOPY_PCT);
    expect(computeTotals(g.state).soulPacePct).toBe(5);
    g.state.abode.rooms.meditation = 1;
    g.invalidate();
    expect(computeTotals(g.state).soulPacePct).toBe(5 + CANOPY_PCT + 3);
  });

  it('the Worldroot takes one specialty a day; soul training makes Deep Contemplation a quarter cheaper', () => {
    const g = game();
    g.state.legacy.spiritTree = { growth: TREE_STAGES[WORLDROOT_STAGE].growth };
    expect(treeEssenceMult(g.state)).toBe(1);
    g.setWorldroot('soul');
    expect(treeEssenceMult(g.state)).toBe(0.75);
    expect(worldrootBlocker(g.state)).toMatch(/once today/);
    g.setWorldroot('yield');
    expect(g.state.legacy.spiritTree!.worldroot).toBe('soul');
    g.state.time.worldSec += 86400 * 2;
    expect(worldrootBlocker(g.state)).toBeNull();
    g.setWorldroot('yield');
    expect(g.state.legacy.spiritTree!.worldroot).toBe('yield');
    expect(rootHarvestQty(g.state)).toBeGreaterThan(0);
  });
});
