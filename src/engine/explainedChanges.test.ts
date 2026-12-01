import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { createInitialState } from './state';
import { daoBreakthroughPreview } from './systems/dao';
import { gatherToolBonus, gatherToolParts, inscribeGlyph } from './systems/enchanting';
import { addItem } from './systems/inventory';

// After the action as well as before it (the connections audit, 2026-11-30): change one piece, see the
// number move, see the piece named as the cause; take it away, and both go back.

function game(): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({ name: 'Lin Yuan', gender: 'male', root: { grade: 'earth', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  return g;
}

describe('a glyph on an axe', () => {
  it('raises the haul, says it was the glyph, and is gone when set over', () => {
    const g = game();
    const s = g.state;
    s.crafting.axe = 'iron_axe';
    const before = gatherToolBonus(s, 'woodcutting');
    expect(gatherToolParts(s, 'woodcutting').map((p) => p.itemId)).toEqual(['iron_axe']);
    addItem(s, 'glyph_bounty_1', 1);
    expect(inscribeGlyph(g, 'axe', 0, 'glyph_bounty_1')).toBe(true);
    const after = gatherToolBonus(s, 'woodcutting');
    expect(after.yieldPct).toBeGreaterThan(before.yieldPct);
    const glyph = gatherToolParts(s, 'woodcutting').find((p) => p.itemId === 'glyph_bounty_1')!;
    expect(glyph.label).toBe(ITEMS.glyph_bounty_1.name);
    expect(after.yieldPct - before.yieldPct).toBeCloseTo(glyph.yieldPct, 9);
    // Set a speed glyph over it: the haul goes back, and the bounty glyph is no longer named.
    addItem(s, 'glyph_swing_1', 1);
    expect(inscribeGlyph(g, 'axe', 0, 'glyph_swing_1')).toBe(true);
    expect(gatherToolBonus(s, 'woodcutting').yieldPct).toBeCloseTo(before.yieldPct, 9);
    expect(gatherToolParts(s, 'woodcutting').some((p) => p.itemId === 'glyph_bounty_1')).toBe(false);
  });

  it('a glyph for another tool does nothing here (dormant), and says nothing here', () => {
    const g = game();
    const s = g.state;
    s.crafting.axe = 'iron_axe';
    s.crafting.pickaxe = 'iron_pickaxe';
    addItem(s, 'glyph_bounty_1', 1);
    inscribeGlyph(g, 'pickaxe', 0, 'glyph_bounty_1');
    expect(gatherToolParts(s, 'woodcutting').map((p) => p.itemId)).toEqual(['iron_axe']);
    expect(gatherToolParts(s, 'mining').some((p) => p.itemId === 'glyph_bounty_1')).toBe(true);
  });
});

describe('a catalyst on a Dao breakthrough', () => {
  it('adds its own named line to the chance, and nothing once it is taken off', () => {
    const g = game();
    const tea = 'dao_enlightenment_tea';
    // Not held: offered, but not counted.
    g.state.bank[tea] = 0;
    expect(daoBreakthroughPreview(g, 'fire', [tea]).parts.some((p) => p.label === ITEMS[tea].name)).toBe(false);
    addItem(g.state, tea, 1);
    const without = daoBreakthroughPreview(g, 'fire', []);
    const withTea = daoBreakthroughPreview(g, 'fire', [tea]);
    const line = withTea.parts.find((p) => p.label === ITEMS[tea].name);
    expect(line?.value).toBe(ITEMS[tea].daoCatalyst!.bonus);
    expect(withTea.parts.length).toBe(without.parts.length + 1);
    if (!withTea.guaranteed && without.chance < 1) expect(withTea.chance).toBeGreaterThanOrEqual(without.chance);
    expect(daoBreakthroughPreview(g, 'fire', []).parts).toEqual(without.parts);
  });
});

describe('a sanctuary', () => {
  it('adds its Dao’s bonus while active, named in the breakdown, and takes it away when set aside', async () => {
    const { DAOS } = await import('../data/daos');
    const { SANCTUARY } = await import('../data/worldGrowth');
    const { breakdown, computeTotals } = await import('./modifiers');
    const { setSanctuary, sanctuaryName } = await import('./systems/sanctuaries');
    const g = game();
    const s = g.state;
    const key = DAOS.fire.perLevel[0].key;
    s.legacy.worlds.fire = { stage: SANCTUARY, progressSec: 0, paid: false, region: 'x' } as (typeof s.legacy.worlds)[string];
    const name = sanctuaryName(s, 'fire');
    const before = computeTotals(s)[key] ?? 0;
    expect(breakdown(s, key).some((l) => l.source === name)).toBe(false);
    expect(setSanctuary(g, 'fire', true)).toBe(true);
    const line = breakdown(s, key).find((l) => l.source === name);
    expect(line?.value).toBeGreaterThan(0);
    expect(computeTotals(s)[key] ?? 0).toBeGreaterThan(before);
    // A world not grown whole cannot be made one (a dormant sanctuary does nothing).
    s.legacy.worlds.water = { stage: SANCTUARY - 1, progressSec: 0, paid: false, region: 'x' } as (typeof s.legacy.worlds)[string];
    expect(setSanctuary(g, 'water', true)).toBe(false);
    expect(setSanctuary(g, 'fire', false)).toBe(true);
    expect(computeTotals(s)[key] ?? 0).toBeCloseTo(before, 9);
    expect(breakdown(s, key).some((l) => l.source === name)).toBe(false);
  });
});
